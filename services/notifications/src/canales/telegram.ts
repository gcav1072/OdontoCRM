import { timingSafeEqual } from 'node:crypto';

import type {
  ChannelAdapter,
  ChannelCapabilities,
  InboundMessage,
  OutboundMessage,
  SendResult,
  WebhookRequest,
  WebhookResponse,
} from '@odontocrm/contracts';
import { toMenuCommands } from '@odontocrm/contracts';

import type { NotificationsConfig } from '../config.js';
import { telegramMode, telegramTransport } from '../config.js';
import type { TelegramUpdate } from './telegram-api.js';
import {
  createHttpTransport,
  createSimulatedTransport,
  type TelegramTransport,
} from './telegram-api.js';

/**
 * Adaptador de Telegram (ADR 0029).
 *
 * Es el único que **sondea** (`getUpdates` con long polling, ADR 0008): por dentro
 * saca las actualizaciones y las entrega ya normalizadas al núcleo. Tiene botones
 * (teclado en línea), adjuntos (el `.ics`) y comandos con barra.
 */
export interface TelegramAdapterOptions {
  config: NotificationsConfig;
  /** Transporte ya construido (real o simulado) para pruebas. */
  transport?: TelegramTransport;
  /** Cada cuánto se reintenta si el long polling falla. */
  retryDelayMs?: number;
  /**
   * Aviso de fallos que **no** deben tumbar el bot (por ejemplo, registrar el menú
   * de comandos cuando la red no está).
   */
  onError?: (error: unknown) => void;
}

const TELEGRAM_CAPABILITIES: ChannelCapabilities = {
  botones: true,
  documentos: true,
  comandos: true,
  plantillasAprobadas: false,
};

export const toInbound = (update: TelegramUpdate): InboundMessage | null => {
  const callback = update.callback_query;
  const message = update.message;
  const chatId = callback?.message?.chat.id ?? message?.chat.id;
  if (chatId === undefined) return null;

  const texto = message?.text ?? null;
  const accion = callback?.data ?? null;
  if ((texto ?? '').trim() === '' && (accion ?? '').trim() === '') return null;

  return {
    canal: 'telegram',
    direccion: String(chatId),
    usuario: callback?.from?.username ?? message?.from?.username ?? null,
    texto,
    accion,
    eventoId: String(update.update_id),
    recibidoEn: new Date().toISOString(),
  };
};

const safeSecretEquals = (left: string, right: string): boolean => {
  const a = Buffer.from(left, 'utf8');
  const b = Buffer.from(right, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
};

const headerValue = (
  headers: Readonly<Record<string, string | undefined>>,
  name: string,
): string | undefined => {
  const lower = name.toLowerCase();
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === lower) return v;
  }
  return undefined;
};

export const createTelegramAdapter = (options: TelegramAdapterOptions): ChannelAdapter => {
  const { config } = options;
  const transport =
    options.transport ??
    (config.TELEGRAM_BOT_TOKEN === undefined
      ? createSimulatedTransport()
      : createHttpTransport(config, config.TELEGRAM_BOT_TOKEN));

  const transportMode = telegramTransport(config);
  let entregar: ((entrante: InboundMessage) => Promise<void>) | null = null;
  let offset = 0;
  let running = false;
  let stopping = false;

  const processUpdate = async (update: TelegramUpdate): Promise<void> => {
    const inbound = toInbound(update);
    if (inbound === null) return;
    // El botón se acusa en el canal: es un detalle de Telegram, no del núcleo.
    if (update.callback_query !== undefined) {
      await transport.answerCallbackQuery(update.callback_query.id).catch(() => undefined);
    }
    // El núcleo decide si es duplicado (idempotencia por eventoId).
    if (entregar !== null) await entregar(inbound);
  };

  const cycle = async (): Promise<void> => {
    const updates = await transport.getUpdates(offset, config.TELEGRAM_POLL_TIMEOUT_SECONDS);
    for (const update of updates) {
      offset = update.update_id + 1;
      await processUpdate(update);
    }
  };

  const webhook =
    transportMode === 'webhook'
      ? async (peticion: WebhookRequest): Promise<WebhookResponse> => {
          if (peticion.metodo !== 'POST') {
            return { estado: 405, cuerpo: 'method_not_allowed', contentType: 'text/plain' };
          }
          const expectedSecret = config.TELEGRAM_WEBHOOK_SECRET;
          const providedSecret = headerValue(peticion.headers, 'x-telegram-bot-api-secret-token');
          if (
            expectedSecret === undefined ||
            providedSecret === undefined ||
            !safeSecretEquals(providedSecret, expectedSecret)
          ) {
            return { estado: 403, cuerpo: 'forbidden', contentType: 'text/plain' };
          }

          const update = peticion.json as TelegramUpdate | undefined;
          if (
            update !== undefined &&
            typeof update === 'object' &&
            typeof update.update_id === 'number'
          ) {
            await processUpdate(update);
          }
          return { estado: 200, cuerpo: 'ok', contentType: 'text/plain' };
        }
      : undefined;

  return {
    id: 'telegram',
    capacidades: TELEGRAM_CAPABILITIES,
    ...(webhook === undefined ? {} : { webhook }),

    iniciar: async (handler) => {
      entregar = handler;
      // Sin token no hay nada que sondear: el transporte simulado no tiene
      // actualizaciones y un bucle haría girar el proceso en vacío.
      if (telegramMode(config) === 'simulado') return;

      // El menú de comandos (`/` y el botón junto al campo de texto) se registra
      // antes de empezar a escuchar, con el catálogo del contrato: Telegram lo
      // guarda por bot, así que basta con hacerlo en cada arranque. Si falla (red,
      // token sin permisos) el bot sigue funcionando: solo se pierde el menú.
      try {
        await transport.setMyCommands(toMenuCommands());
        await transport.setChatMenuButton();
      } catch (error) {
        options.onError?.(error);
      }

      if (transportMode === 'webhook') {
        if (
          config.TELEGRAM_WEBHOOK_URL !== undefined &&
          config.TELEGRAM_WEBHOOK_SECRET !== undefined
        ) {
          try {
            await transport.setWebhook?.(
              config.TELEGRAM_WEBHOOK_URL,
              config.TELEGRAM_WEBHOOK_SECRET,
            );
          } catch (error) {
            options.onError?.(error);
          }
        }
        return;
      }

      if (running || stopping) return;
      running = true;

      const loop = async (): Promise<void> => {
        while (!stopping) {
          try {
            await cycle();
          } catch {
            // El long polling puede fallar por red: se espera y se sigue.
            await new Promise((resolve) => setTimeout(resolve, options.retryDelayMs ?? 5_000));
          }
        }
        running = false;
      };
      void loop();
    },

    detener: async () => {
      stopping = true;
      for (let attempt = 0; attempt < 40 && running; attempt += 1) {
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
    },

    enviar: async (saliente: OutboundMessage): Promise<SendResult> => {
      if (saliente.documento !== undefined) {
        const resultado = await transport.sendDocument(
          saliente.direccion,
          {
            filename: saliente.documento.nombre,
            content: saliente.documento.contenido,
            mime: saliente.documento.mime,
          },
          saliente.texto,
        );
        return { idMensaje: resultado.messageId };
      }

      const resultado = await transport.sendMessage(
        saliente.direccion,
        saliente.texto,
        saliente.botones === undefined || saliente.botones.length === 0
          ? {}
          : {
              buttons: saliente.botones.map((boton) => ({
                text: boton.etiqueta,
                data: boton.accion,
              })),
            },
      );
      return { idMensaje: resultado.messageId };
    },

    identidad: async () => {
      try {
        const me = await transport.getMe();
        return { nombre: me.name, usuario: me.username, conectado: me.username !== null };
      } catch {
        return { nombre: null, usuario: null, conectado: false };
      }
    },
  };
};
