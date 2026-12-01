import type { InboundMessage } from '@odontocrm/contracts';
import {
  acquireAdvisoryLock,
  consumerQueueName,
  createOutboxCheck,
  createOutboxRunner,
  createPoolCheck,
  deadLetterAlert,
  ensureDomainEventsQueue,
  registerDomainEventHandler,
  startDeadLetterWatcher,
  type AdvisoryLockHandle,
  type DeadLetterWatcher,
  type OutboxRunner,
  type PgSslMode,
} from '@odontocrm/db';
import { EVENT_TOPICS } from '@odontocrm/events';
import {
  aplicarDatosDelConsultorio,
  createLetterheadLookup,
  resolveIdentityRefreshMs,
} from '@odontocrm/kernel';
import type { FastifyBaseLogger, FastifyInstance } from 'fastify';
import type { PgBoss } from 'pg-boss';

import { createAdminAlerter } from './alertas.js';
import { createChannelAdapters } from './canales/index.js';
import { createChannelCredentialsLookup } from './channels-config.js';
import {
  applyChannelCredentials,
  channelSignature,
  syncChannelFields,
  type NotificationsConfig,
} from './config.js';
import { handleDomainEvent, publishMessageEvent } from './consumer.js';
import { avisarFalloAlPaciente, handleInbound } from './core/asistente.js';
import type { NotificationsDatabaseHandle } from './db/client.js';
import { createDocumentLoader } from './documents.js';
import { createInternalClients } from './internal-client.js';
import { ensureDefaultTemplates, processQueue } from './messaging.js';
import { runAppointmentReminders } from './reminders.js';
import { registerNotificationInternalRoutes, registerNotificationPublicRoutes } from './routes.js';
import type { NotificationsServices } from './services.js';

const WHATSAPP_ADVISORY_LOCK_KEY = 741_852_963;

export interface CreateNotificationsModuleOptions {
  config: NotificationsConfig;
  database: NotificationsDatabaseHandle;
  boss: PgBoss;
  runDeadLetterWatcher?: boolean;
  identityRefreshMs?: number;
  /** En PaaS, adquiere un advisory lock antes de abrir Baileys (evita connectionReplaced). */
  useWhatsappAdvisoryLock?: boolean;
  sslMode?: PgSslMode | undefined;
  sslRejectUnauthorized?: boolean | undefined;
}

const registerRawJsonParser = (app: FastifyInstance): void => {
  app.addContentTypeParser('application/json', { parseAs: 'string' }, (request, body, done) => {
    const raw = typeof body === 'string' ? body : String(body);
    (request as { rawBody?: string }).rawBody = raw;
    if (raw.trim() === '') {
      done(null, undefined);
      return;
    }
    try {
      done(null, JSON.parse(raw));
    } catch (error) {
      done(error as Error, undefined);
    }
  });
};

export const createNotificationsModule = (options: CreateNotificationsModuleOptions) => {
  const { config, database, boss } = options;
  const clients = createInternalClients(config);
  const letterheadLookup = createLetterheadLookup(config);

  let loggerRef: FastifyBaseLogger | null = null;

  const configBase: NotificationsConfig = { ...config };
  const firmaInicial = channelSignature(configBase);
  const canalesLookup = createChannelCredentialsLookup(config);
  const resolverCanales = async (forzar = false): Promise<NotificationsConfig> => {
    if (forzar) canalesLookup.invalidar();
    const creds = await canalesLookup();
    const efectivo = applyChannelCredentials(configBase, creds);
    syncChannelFields(config, efectivo);
    return efectivo;
  };

  let adminAlerterActual = createAdminAlerter({
    config,
    onError: (error, contexto) => {
      loggerRef?.warn({ err: error, contexto }, 'Detalle del canal que no se pudo aplicar');
    },
  });
  const alertasCanales = {
    enviar: (alerta: Parameters<typeof adminAlerterActual.enviar>[0]) =>
      adminAlerterActual.enviar(alerta),
    estado: () => adminAlerterActual.estado(),
  };

  const whatsappLockProvider =
    options.useWhatsappAdvisoryLock === true
      ? (signal: AbortSignal): Promise<AdvisoryLockHandle> =>
          acquireAdvisoryLock({
            connectionString: config.EVENTS_DATABASE_URL ?? config.DATABASE_URL,
            lockKey: WHATSAPP_ADVISORY_LOCK_KEY,
            applicationName: 'odontocrm-whatsapp-lock',
            sslMode: options.sslMode,
            sslRejectUnauthorized: options.sslRejectUnauthorized,
            signal,
            onWaiting: () => {
              loggerRef?.info('Esperando liberación de sesión WhatsApp de instancia saliente…');
            },
            onError: (error) => {
              loggerRef?.warn({ err: error }, 'Error en conexión de advisory lock de WhatsApp');
            },
          })
      : undefined;

  const canales = createChannelAdapters(config, {
    db: database.db,
    alertas: alertasCanales,
    ...(whatsappLockProvider === undefined ? {} : { whatsappLockProvider }),
    onError: (error) => {
      services.lastError = error instanceof Error ? error.message : String(error);
      loggerRef?.error({ err: error }, 'Falló la entrega de un mensaje del canal');
    },
    onAviso: (error, contexto) => {
      loggerRef?.warn({ err: error, contexto }, 'Detalle del canal que no se pudo aplicar');
    },
  });

  const services: NotificationsServices = {
    config,
    db: database.db,
    pool: database.pool,
    canales,
    clients,
    adminAlerter: adminAlerterActual,
    lastError: null,
  };

  let refrescoIdentidad: NodeJS.Timeout | null = null;
  let queueTimer: NodeJS.Timeout | null = null;
  let remindersTimer: NodeJS.Timeout | null = null;
  let canalesTimer: NodeJS.Timeout | null = null;
  let outbox: OutboxRunner | null = null;
  let deadLetters: DeadLetterWatcher | null = null;
  let workerId: string | null = null;

  return {
    name: 'notifications' as const,
    checks: [
      createPoolCheck('database', database.pool, { max: config.DATABASE_POOL_MAX }),
      createOutboxCheck('outbox', database.pool),
    ],

    registerPublic: async (app: FastifyInstance): Promise<void> => {
      registerRawJsonParser(app);
      registerNotificationPublicRoutes(app, services);
    },

    registerInternal: async (app: FastifyInstance): Promise<void> => {
      registerRawJsonParser(app);
      registerNotificationInternalRoutes(app, services);
    },

    startBackground: async (logger: FastifyBaseLogger): Promise<void> => {
      loggerRef = logger;
      await aplicarDatosDelConsultorio(config, letterheadLookup);
      refrescoIdentidad = setInterval(
        () => void aplicarDatosDelConsultorio(config, letterheadLookup),
        options.identityRefreshMs ?? resolveIdentityRefreshMs(),
      );
      refrescoIdentidad.unref();

      const configCanales = await resolverCanales();
      syncChannelFields(config, configCanales);

      const seeded = await ensureDefaultTemplates(database.db);
      logger.info(
        {
          plantillasCreadas: seeded,
          canales: canales.registry.all.map((adapter) => adapter.id),
        },
        'Plantillas de mensajes listas',
      );

      await ensureDomainEventsQueue(boss);
      workerId = await registerDomainEventHandler(
        boss,
        async (events) => {
          for (const event of events) {
            try {
              const result = await handleDomainEvent(database.db, config, event, { clients });
              if (result.status === 'encolado' || result.status === 'reintentado') {
                logger.info(
                  {
                    eventType: event.eventType,
                    plantilla: result.templateKey,
                    resultado: result.status,
                  },
                  'Aviso preparado para el paciente',
                );
              }
            } catch (error) {
              services.lastError = error instanceof Error ? error.message : String(error);
              logger.error(
                { err: error, eventType: event.eventType },
                'No se pudo encolar el aviso',
              );
              throw error;
            }
          }
        },
        { queue: consumerQueueName('notifications') },
      );

      outbox = createOutboxRunner({
        pool: database.pool,
        boss,
        intervalMs: 2_000,
        onError: (error) => {
          services.lastError = error instanceof Error ? error.message : String(error);
          logger.error({ err: error }, 'Falló un ciclo del publicador del outbox');
        },
      });
      outbox.start();

      if (options.runDeadLetterWatcher !== false) {
        deadLetters = await startDeadLetterWatcher({
          boss,
          connectionString: config.EVENTS_DATABASE_URL ?? config.DATABASE_URL,
          applicationName: 'odontocrm-notifications-dlq',
          sslMode: options.sslMode,
          sslRejectUnauthorized: options.sslRejectUnauthorized,
          onDeadLetter: async (record, esNuevo) => {
            logger.error(
              { cola: record.sourceQueue, evento: record.eventType, error: record.error },
              'Evento perdido: agotó sus reintentos',
            );
            if (!esNuevo) return;
            await services.adminAlerter.enviar({
              ...deadLetterAlert(record),
              source: 'notifications',
            });
          },
          onError: (error) => {
            services.lastError = error instanceof Error ? error.message : String(error);
            logger.error({ err: error }, 'Falló el vigilante de la cola de descarte');
          },
        });
      }

      let queueRunning = false;
      const runQueue = async (): Promise<void> => {
        if (queueRunning) return;
        queueRunning = true;
        try {
          const result = await processQueue(database.db, canales.registry, config, {
            appointmentLoader: (id) => clients.getAppointment(id),
            documentLoader: createDocumentLoader(clients),
            onResult: async (info) => {
              await publishMessageEvent(database.db, {
                topic: info.ok ? EVENT_TOPICS.messageSent : EVENT_TOPICS.messageFailed,
                notificationId: info.id,
                payload: {
                  notificationId: info.id,
                  patientId: info.patientId,
                  appointmentId: info.appointmentId,
                  templateKey: info.templateKey,
                  channel: info.channel,
                  providerMessageId: info.providerMessageId ?? null,
                  error: info.error ?? null,
                  summary: info.ok
                    ? `Aviso «${info.templateKey}» enviado al paciente`
                    : `Aviso «${info.templateKey}» falló: ${info.error ?? 'sin detalle'}`,
                },
              });
            },
          });
          if (result.processed > 0) logger.info(result, 'Cola de envíos procesada');
        } catch (error) {
          services.lastError = error instanceof Error ? error.message : String(error);
          logger.error({ err: error }, 'Falló un ciclo de la cola de envíos');
        } finally {
          queueRunning = false;
        }
      };
      queueTimer = setInterval(() => void runQueue(), config.QUEUE_INTERVAL_MS);
      queueTimer.unref?.();

      let remindersRunning = false;
      const runReminders = async (): Promise<void> => {
        if (remindersRunning) return;
        remindersRunning = true;
        try {
          const resultado = await runAppointmentReminders(database.db, clients);
          if (resultado.status === 'ok' && resultado.encoladas > 0) {
            logger.info(resultado, 'Recordatorios de cita encolados');
          }
        } catch (error) {
          services.lastError = error instanceof Error ? error.message : String(error);
          logger.warn({ err: error }, 'Falló el barrido de recordatorios (se reintenta solo)');
        } finally {
          remindersRunning = false;
        }
      };
      void runReminders();
      remindersTimer = setInterval(() => void runReminders(), config.REMINDERS_INTERVAL_MS);
      remindersTimer.unref?.();

      const asistente = { db: database.db, config, canales: canales.registry, clients };
      const entregar = async (entrante: InboundMessage): Promise<void> => {
        try {
          const result = await handleInbound(asistente, entrante);
          if (result.handled) {
            logger.info(
              { canal: result.canal, accion: result.action },
              'Mensaje del asistente procesado',
            );
          }
        } catch (error) {
          services.lastError = error instanceof Error ? error.message : String(error);
          logger.error({ err: error, canal: entrante.canal }, 'Fallo al procesar un mensaje');
          try {
            await avisarFalloAlPaciente(asistente, entrante);
          } catch (falloDelAviso) {
            logger.error(
              { err: falloDelAviso, canal: entrante.canal },
              'Tampoco se pudo avisar al paciente del fallo',
            );
          }
        }
      };

      let firmaCanales = firmaInicial;
      const ejecutarRecarga = async (forzar: boolean) => {
        try {
          const efectivo = await resolverCanales(forzar);
          const firma = channelSignature(efectivo);
          if (firma === firmaCanales) {
            return {
              recargado: false,
              canales: canales.registry.all.map((adapter) => adapter.id),
              modoWhatsApp: canales.modoWhatsApp,
            };
          }
          firmaCanales = firma;

          const nuevoAlerter = createAdminAlerter({
            config: efectivo,
            onError: (error, contexto) =>
              logger.warn({ err: error, contexto }, 'Detalle del canal'),
          });
          const nuevo = createChannelAdapters(efectivo, {
            previous: canales,
            db: database.db,
            alertas: alertasCanales,
            ...(whatsappLockProvider === undefined ? {} : { whatsappLockProvider }),
            onError: (error) => {
              services.lastError = error instanceof Error ? error.message : String(error);
              logger.error({ err: error }, 'Falló la entrega de un mensaje del canal');
            },
            onAviso: (error, contexto) =>
              logger.warn({ err: error, contexto }, 'Detalle del canal que no se pudo aplicar'),
          });

          const whatsappReutilizada =
            nuevo.whatsapp !== null && nuevo.whatsapp === canales.whatsapp;
          if (whatsappReutilizada) {
            await canales.registry
              .get('telegram')
              ?.detener()
              .catch(() => undefined);
          } else {
            await canales.registry.stop().catch(() => undefined);
          }

          canales.registry = nuevo.registry;
          canales.transport = nuevo.transport;
          canales.modoTelegram = nuevo.modoTelegram;
          canales.modoTest = nuevo.modoTest;
          canales.modoWhatsApp = nuevo.modoWhatsApp;
          canales.whatsappFirma = nuevo.whatsappFirma;
          canales.whatsapp = nuevo.whatsapp;
          canales.webhooks = nuevo.webhooks;
          asistente.canales = canales.registry;
          adminAlerterActual = nuevoAlerter;
          services.adminAlerter = nuevoAlerter;
          await canales.registry.start(entregar);

          logger.info(
            { modo: canales.modoTelegram, canales: canales.registry.all.map((a) => a.id) },
            'Canales reconstruidos tras un cambio en la configuración',
          );
          return {
            recargado: true,
            canales: canales.registry.all.map((adapter) => adapter.id),
            modoWhatsApp: canales.modoWhatsApp,
          };
        } catch (error) {
          logger.error({ err: error }, 'No se pudieron recargar los canales');
          return {
            recargado: false,
            canales: canales.registry.all.map((adapter) => adapter.id),
            modoWhatsApp: canales.modoWhatsApp,
          };
        }
      };

      type ResultadoRecarga = Awaited<ReturnType<typeof ejecutarRecarga>>;
      let recargaEnCurso: { forzar: boolean; promesa: Promise<ResultadoRecarga> } | null = null;
      const recargarCanales = (opciones?: { forzar?: boolean }): Promise<ResultadoRecarga> => {
        const forzar = opciones?.forzar === true;
        if (recargaEnCurso !== null) {
          if (!forzar || recargaEnCurso.forzar) return recargaEnCurso.promesa;
          return recargaEnCurso.promesa.then(() => recargarCanales({ forzar: true }));
        }
        const promesa = ejecutarRecarga(forzar).finally(() => {
          if (recargaEnCurso?.promesa === promesa) recargaEnCurso = null;
        });
        recargaEnCurso = { forzar, promesa };
        return promesa;
      };
      services.recargarCanales = recargarCanales;

      // Aplicamos la firma inicial al arranque si en la DB ya había credenciales guardadas.
      if (channelSignature(configCanales) !== firmaInicial) {
        await recargarCanales({ forzar: true });
      } else {
        await canales.registry.start(entregar);
      }

      canalesTimer = setInterval(() => void recargarCanales(), 60_000);
      canalesTimer.unref?.();
    },

    stop: async (): Promise<void> => {
      if (refrescoIdentidad !== null) clearInterval(refrescoIdentidad);
      if (queueTimer !== null) clearInterval(queueTimer);
      if (remindersTimer !== null) clearInterval(remindersTimer);
      if (canalesTimer !== null) clearInterval(canalesTimer);
      await deadLetters?.stop();
      await canales.registry.stop();
      await outbox?.stop();
      if (workerId !== null) {
        await boss
          .offWork(consumerQueueName('notifications'), { id: workerId })
          .catch(() => undefined);
      }
      await database.close();
    },
  };
};
