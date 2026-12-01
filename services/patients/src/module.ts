import multipart from '@fastify/multipart';
import {
  consumerQueueName,
  createOutboxCheck,
  createOutboxRunner,
  createPoolCheck,
  ensureDomainEventsQueue,
  registerDomainEventHandler,
  startAlertingDeadLetterWatcher,
  type DeadLetterWatcher,
  type OutboxRunner,
} from '@odontocrm/db';
import type { BlobStore } from '@odontocrm/storage';
import type { FastifyBaseLogger, FastifyInstance } from 'fastify';
import type { PgBoss } from 'pg-boss';

import type { PatientsConfig } from './config.js';
import { handleDomainEvents } from './consumer.js';
import type { PatientsDatabaseHandle } from './db/client.js';
import { registerFileRoutes } from './routes/file-routes.js';
import { registerInternalRoutes } from './routes/internal-routes.js';
import { registerPatientRoutes } from './routes/patient-routes.js';
import type { PatientsServices } from './services.js';

export interface CreatePatientsModuleOptions {
  config: PatientsConfig;
  database: PatientsDatabaseHandle;
  blobStore: BlobStore;
  boss: PgBoss;
  runDeadLetterWatcher?: boolean;
}

export const createPatientsModule = (options: CreatePatientsModuleOptions) => {
  const { config, database, blobStore, boss } = options;

  const services: PatientsServices = {
    config,
    db: database.db,
    pool: database.pool,
    blobStore,
  };

  let outbox: OutboxRunner | null = null;
  let deadLetters: DeadLetterWatcher | null = null;
  let workerId: string | null = null;

  return {
    name: 'patients' as const,
    checks: [
      createPoolCheck('database', database.pool, { max: config.DATABASE_POOL_MAX }),
      createOutboxCheck('outbox', database.pool),
    ],

    registerPublic: async (app: FastifyInstance): Promise<void> => {
      await app.register(multipart, {
        attachFieldsToBody: true,
        limits: {
          fileSize: config.MAX_FILE_BYTES,
          files: 1,
          fields: 10,
          fieldSize: 1024 * 8,
        },
      });
      registerPatientRoutes(app, services);
      registerFileRoutes(app, services);
    },

    registerInternal: async (app: FastifyInstance): Promise<void> => {
      registerInternalRoutes(app, services);
    },

    startBackground: async (logger: FastifyBaseLogger): Promise<void> => {
      await ensureDomainEventsQueue(boss);
      outbox = createOutboxRunner({
        pool: database.pool,
        boss,
        intervalMs: 2_000,
        onCycle: (result) => logger.debug(result, 'Eventos publicados desde el outbox'),
        onError: (error) =>
          logger.error({ err: error }, 'Falló un ciclo del publicador del outbox'),
      });
      outbox.start();

      if (options.runDeadLetterWatcher === true) {
        deadLetters = await startAlertingDeadLetterWatcher({
          boss,
          connectionString: config.EVENTS_DATABASE_URL ?? config.DATABASE_URL,
          applicationName: 'odontocrm-patients-dlq',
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
            source: 'patients',
          },
        });
      }

      workerId = await registerDomainEventHandler(
        boss,
        async (events) => {
          const resultados = await handleDomainEvents({ db: database.db }, events);
          const aplicados = resultados.filter((r) => r.estado === 'aplicado');
          if (aplicados.length > 0) {
            logger.info(
              { aplicados: aplicados.length, lote: events.length },
              'Pacientes con cita pasados a activo',
            );
          }
        },
        { queue: consumerQueueName('patients') },
      );
    },

    stop: async (): Promise<void> => {
      await deadLetters?.stop();
      await outbox?.stop();
      if (workerId !== null) {
        await boss.offWork(consumerQueueName('patients'), { id: workerId }).catch(() => undefined);
      }
      await database.close();
    },
  };
};
