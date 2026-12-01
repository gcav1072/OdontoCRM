import { BOT_COMMANDS } from '@odontocrm/contracts';
import { describe, expect, it } from 'vitest';

import { createTelegramAdapter } from './telegram.js';
import { createSimulatedTransport, type TelegramTransport } from './telegram-api.js';
import { loadNotificationsConfig } from '../config.js';

/**
 * El menú de comandos es lo que hace usable el bot para quien no es técnico: al
 * pulsar `/` (o el botón junto al campo de texto) aparece la lista. Se registra
 * al arrancar desde el catálogo del contrato, y estas pruebas fijan las tres
 * cosas que importan: que se registre, que **no** se intente sin token, y que si
 * falla no se lleve por delante al bot.
 */

const baseEnv = {
  LOG_LEVEL: 'silent',
  DATABASE_URL: 'postgres://odonto_notifications:clave@127.0.0.1:5432/odonto_notifications',
} as const;

const configReal = () =>
  loadNotificationsConfig({
    ...baseEnv,
    TELEGRAM_MODE: 'real',
    TELEGRAM_BOT_TOKEN: '1234567890:token-de-prueba-para-el-menu',
  });

const configSimulado = () => loadNotificationsConfig({ ...baseEnv, TELEGRAM_MODE: 'simulado' });

describe('menú de comandos de Telegram', () => {
  it('se registra al arrancar, con el catálogo del contrato y en su orden', async () => {
    // Con `getUpdates` vacío y una espera corta: el bucle de sondeo no estorba.
    const transport: TelegramTransport = {
      ...createSimulatedTransport(),
      getUpdates: async () => {
        await new Promise((resolve) => setTimeout(resolve, 20));
        return [];
      },
    };
    const adapter = createTelegramAdapter({ config: configReal(), transport, retryDelayMs: 20 });

    await adapter.iniciar(async () => undefined);
    await adapter.detener();

    expect(transport.menu.map((comando) => comando.command)).toEqual(
      BOT_COMMANDS.map((comando) => comando.comando),
    );
    expect(transport.menu[0]?.description).toBe(BOT_COMMANDS[0]?.descripcion);
  });

  it('sin token (modo simulado) no se toca el menú de Telegram', async () => {
    const transport = createSimulatedTransport();
    const adapter = createTelegramAdapter({ config: configSimulado(), transport });

    await adapter.iniciar(async () => undefined);
    await adapter.detener();

    expect(transport.menu).toHaveLength(0);
  });

  it('si registrar el menú falla, el bot sigue funcionando', async () => {
    const avisos: unknown[] = [];
    const transport: TelegramTransport = {
      ...createSimulatedTransport(),
      setMyCommands: async () => {
        throw new Error('Telegram no responde');
      },
      getUpdates: async () => {
        await new Promise((resolve) => setTimeout(resolve, 20));
        return [];
      },
    };
    const adapter = createTelegramAdapter({
      config: configReal(),
      transport,
      retryDelayMs: 20,
      onError: (error) => avisos.push(error),
    });

    // No debe lanzar: el menú es una comodidad, no un requisito para atender.
    await expect(adapter.iniciar(async () => undefined)).resolves.toBeUndefined();
    await adapter.detener();

    expect(avisos).toHaveLength(1);
    expect((avisos[0] as Error).message).toBe('Telegram no responde');
  });
});

describe('transporte webhook de Telegram', () => {
  const configWebhook = () =>
    loadNotificationsConfig({
      ...baseEnv,
      TELEGRAM_MODE: 'real',
      TELEGRAM_BOT_TOKEN: '1234567890:token-de-prueba-para-webhook',
      TELEGRAM_TRANSPORT: 'webhook',
      TELEGRAM_WEBHOOK_URL: 'https://clinica.onrender.com/api/v1/notifications/webhook/telegram',
      TELEGRAM_WEBHOOK_SECRET: 'secreto-webhook-muy-seguro-2026',
    });

  it('registra setWebhook al iniciar y no inicia getUpdates', async () => {
    let webhookRegistered: { url: string; secret: string } | null = null;
    let polled = 0;

    const transport: TelegramTransport = {
      ...createSimulatedTransport(),
      setWebhook: async (url, secret) => {
        webhookRegistered = { url, secret };
      },
      getUpdates: async () => {
        polled += 1;
        return [];
      },
    };

    const adapter = createTelegramAdapter({ config: configWebhook(), transport });
    await adapter.iniciar(async () => undefined);
    await new Promise((r) => setTimeout(r, 20));
    await adapter.detener();

    expect(webhookRegistered).toEqual({
      url: 'https://clinica.onrender.com/api/v1/notifications/webhook/telegram',
      secret: 'secreto-webhook-muy-seguro-2026',
    });
    expect(polled).toBe(0);
    expect(adapter.webhook).toBeTypeOf('function');
  });

  it('valida el secreto del webhook y entrega actualizaciones al núcleo', async () => {
    const transport = createSimulatedTransport();
    const adapter = createTelegramAdapter({ config: configWebhook(), transport });
    const recibidos: unknown[] = [];
    await adapter.iniciar(async (entrante) => {
      recibidos.push(entrante);
    });

    const getRes = await adapter.webhook!({
      metodo: 'GET',
      query: {},
      headers: {},
      rawBody: '',
      json: undefined,
    });
    expect(getRes.estado).toBe(405);

    const badSecretRes = await adapter.webhook!({
      metodo: 'POST',
      query: {},
      headers: { 'x-telegram-bot-api-secret-token': 'incorrecto' },
      rawBody: '{}',
      json: { update_id: 1, message: { message_id: 10, chat: { id: 99 }, text: 'hola' } },
    });
    expect(badSecretRes.estado).toBe(403);
    expect(recibidos).toHaveLength(0);

    const okRes = await adapter.webhook!({
      metodo: 'POST',
      query: {},
      headers: { 'x-telegram-bot-api-secret-token': 'secreto-webhook-muy-seguro-2026' },
      rawBody: '{}',
      json: {
        update_id: 2,
        message: {
          message_id: 11,
          chat: { id: 99 },
          from: { id: 99, username: 'pac' },
          text: 'hola',
        },
      },
    });
    expect(okRes.estado).toBe(200);
    expect(recibidos).toHaveLength(1);
    expect(recibidos[0]).toMatchObject({ canal: 'telegram', direccion: '99', texto: 'hola' });

    await adapter.detener();
  });
});
