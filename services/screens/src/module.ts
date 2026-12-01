import {
  consumerQueueName,
  createOutboxCheck,
  createPoolCheck,
  ensureDomainEventsQueue,
  registerDomainEventHandler,
  startAlertingDeadLetterWatcher,
  type DeadLetterWatcher,
} from '@odontocrm/db';
import type { DomainEvent } from '@odontocrm/events';
import {
  aplicarDatosDelConsultorio,
  createLetterheadLookup,
  resolveIdentityRefreshMs,
} from '@odontocrm/kernel';
import type { FastifyBaseLogger, FastifyInstance } from 'fastify';
import type { PgBoss } from 'pg-boss';

import type { ScreensConfig } from './config.js';
import { handleDomainEvents } from './consumer.js';
import type { ScreensDatabaseHandle } from './db/client.js';
import { createAlertLookup, createChairCatalog, createPatientLookup } from './internal-client.js';
import {
  registerScreenInternalRoutes,
  registerScreenPublicRoutes,
} from './routes/screen-routes.js';
import { createScreenBroadcaster } from './sala/broadcast.js';
import { refreshConsultorioIfNeeded } from './sala/clinical-refresh.js';
import { consultationState, lobbyState } from './sala/estado-service.js';
import { staffSignals } from './sala/staff-signal.js';
import type { ScreensServices } from './services.js';

export interface CreateScreensModuleOptions {
  config: ScreensConfig;
  database: ScreensDatabaseHandle;
  boss: PgBoss;
  runDeadLetterWatcher?: boolean;
  identityRefreshMs?: number;
}

export const createScreensModule = (options: CreateScreensModuleOptions) => {
  const { config, database, boss } = options;

  const letterheadLookup = createLetterheadLookup(config);
  const broadcast = createScreenBroadcaster();
  const patientLookup = createPatientLookup(config);
  const alertLookup = createAlertLookup(config);
  const chairCatalog = createChairCatalog(config);

  const services: ScreensServices = {
    config,
    db: database.db,
    pool: database.pool,
    broadcast,
    lastError: null,
    alertLookup,
    chairCatalog,
    clinicLookup: letterheadLookup,
  };

  let refrescoIdentidad: NodeJS.Timeout | null = null;
  let deadLetters: DeadLetterWatcher | null = null;
  let workerId: string | null = null;

  return {
    name: 'screens' as const,
    checks: [
      createPoolCheck('database', database.pool, { max: config.DATABASE_POOL_MAX }),
      createOutboxCheck('outbox', database.pool),
    ],

    registerPublic: async (app: FastifyInstance): Promise<void> => {
      registerScreenPublicRoutes(app, services);
    },

    registerInternal: async (app: FastifyInstance): Promise<void> => {
      registerScreenInternalRoutes(app, services);
    },

    startBackground: async (logger: FastifyBaseLogger): Promise<void> => {
      await aplicarDatosDelConsultorio(config, letterheadLookup);
      refrescoIdentidad = setInterval(
        () => void aplicarDatosDelConsultorio(config, letterheadLookup),
        options.identityRefreshMs ?? resolveIdentityRefreshMs(),
      );
      refrescoIdentidad.unref();

      const refrescar = async (): Promise<void> => {
        broadcast.publicar('lobby', await lobbyState(database.db, config));
        broadcast.publicar(
          'consultorio',
          await consultationState(database.db, { alertLookup, chairCatalog }),
        );
      };

      const avisarAlPersonal = (events: readonly DomainEvent[]): void => {
        for (const senal of staffSignals(events)) {
          broadcast.publicar('staff', senal);
        }
      };

      await ensureDomainEventsQueue(boss);
      workerId = await registerDomainEventHandler(
        boss,
        async (events) => {
          try {
            avisarAlPersonal(events);
            const resultados = await handleDomainEvents(
              { db: database.db, config, patientLookup, onCambio: refrescar },
              events,
            );
            await refreshConsultorioIfNeeded(
              { db: database.db, alertLookup, chairCatalog },
              events,
              (estado) => broadcast.publicar('consultorio', estado),
            );
            const aplicados = resultados.filter((r) => r.estado === 'aplicado').length;
            if (aplicados > 0) {
              logger.info(
                { aplicados, lote: events.length, pantallas: broadcast.conectadas() },
                'Estado de la sala actualizado',
              );
            }
          } catch (error) {
            services.lastError = error instanceof Error ? error.message : String(error);
            logger.error({ err: error }, 'No se pudo aplicar el lote de eventos de agenda');
            throw error;
          }
        },
        {
          queue: consumerQueueName('screens'),
          pollingIntervalSeconds: 0.5,
        },
      );

      if (options.runDeadLetterWatcher === true) {
        deadLetters = await startAlertingDeadLetterWatcher({
          boss,
          connectionString: config.EVENTS_DATABASE_URL ?? config.DATABASE_URL,
          applicationName: 'odontocrm-screens-dlq',
          onError: (error) =>
            logger.error({ err: error }, 'Falló el vigilante de la cola de descarte'),
          onRecorded: (record) =>
            logger.error(
              { cola: record.sourceQueue, evento: record.eventType, error: record.error },
              'Evento perdido: agotó sus reintentos',
            ),
          alert: {
            notificationsUrl: config.NOTIFICATIONS_URL,
            internalSecret: config.INTERNAL_SERVICE_SECRET,
            source: 'screens',
          },
        });
      }
    },

    stop: async (): Promise<void> => {
      if (refrescoIdentidad !== null) {
        clearInterval(refrescoIdentidad);
        refrescoIdentidad = null;
      }
      await deadLetters?.stop();
      if (workerId !== null) {
        await boss.offWork(consumerQueueName('screens'), { id: workerId }).catch(() => undefined);
      }
      await database.close();
    },
  };
};
