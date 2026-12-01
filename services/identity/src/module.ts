import cookie from '@fastify/cookie';
import multipart from '@fastify/multipart';
import {
  consumerQueueName,
  createOutboxCheck,
  createPoolCheck,
  registerDomainEventHandler,
  startAlertingDeadLetterWatcher,
  type DeadLetterWatcher,
} from '@odontocrm/db';
import type { PrivateKey, PublicKey } from '@odontocrm/kernel';
import type { BlobStore } from '@odontocrm/storage';
import type { FastifyBaseLogger, FastifyInstance } from 'fastify';
import type { PgBoss } from 'pg-boss';

import { handleDomainEvent } from './audit/event-consumer.js';
import type { IdentityConfig } from './config.js';
import type { IdentityDatabaseHandle } from './db/client.js';
import { registerAuditRoutes } from './routes/audit-routes.js';
import { registerAuthRoutes } from './routes/auth-routes.js';
import { registerClinicRoutes } from './routes/clinic-routes.js';
import { registerDeviceRoutes } from './routes/device-routes.js';
import { registerInternalRoutes } from './routes/internal-routes.js';
import { registerLicensingRoutes } from './routes/licensing-routes.js';
import { registerSettingsRoutes } from './routes/settings-routes.js';
import { registerUserRoutes } from './routes/user-routes.js';
import type { IdentityServices } from './services.js';

const MAX_LOGO_BYTES = 2 * 1024 * 1024;

export interface CreateIdentityModuleOptions {
  config: IdentityConfig;
  database: IdentityDatabaseHandle;
  privateKey: PrivateKey;
  blobStore?: BlobStore | null;
  licensePublicKey?: PublicKey | null;
  boss: PgBoss;
  runDeadLetterWatcher?: boolean;
}

export const createIdentityModule = (options: CreateIdentityModuleOptions) => {
  const { config, database, boss } = options;

  const services: IdentityServices = {
    config,
    db: database.db,
    pool: database.pool,
    privateKey: options.privateKey,
    blobStore: options.blobStore ?? null,
    licensePublicKey: options.licensePublicKey ?? null,
  };

  let workerId: string | null = null;
  let deadLetters: DeadLetterWatcher | null = null;

  return {
    name: 'identity' as const,
    checks: [
      createPoolCheck('database', database.pool, { max: config.DATABASE_POOL_MAX }),
      createOutboxCheck('outbox', database.pool),
    ],

    registerPublic: async (app: FastifyInstance): Promise<void> => {
      await app.register(cookie);
      await app.register(multipart, {
        attachFieldsToBody: true,
        limits: { fileSize: MAX_LOGO_BYTES, files: 1, fields: 4, fieldSize: 1024 * 4 },
      });

      registerAuthRoutes(app, services);
      registerUserRoutes(app, services);
      registerClinicRoutes(app, services);
      registerSettingsRoutes(app, services);
      registerAuditRoutes(app, services);
      registerDeviceRoutes(app, services);
      registerLicensingRoutes(app, services);
    },

    registerInternal: async (app: FastifyInstance): Promise<void> => {
      registerInternalRoutes(app, services);
    },

    startBackground: async (logger: FastifyBaseLogger): Promise<void> => {
      workerId = await registerDomainEventHandler(
        boss,
        async (events) => {
          for (const event of events) {
            try {
              const summary = await handleDomainEvent(database.db, event);
              if (summary.processed) {
                logger.info(
                  { eventType: event.eventType, eventId: event.eventId },
                  'Evento convertido en registro de auditoría',
                );
              }
            } catch (error) {
              logger.error(
                { err: error, eventType: event.eventType },
                'No se pudo auditar el evento',
              );
              throw error;
            }
          }
        },
        { queue: consumerQueueName('identity') },
      );

      if (options.runDeadLetterWatcher === true) {
        deadLetters = await startAlertingDeadLetterWatcher({
          boss,
          connectionString: config.EVENTS_DATABASE_URL ?? config.DATABASE_URL,
          applicationName: 'odontocrm-identity-dlq',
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
            source: 'identity',
          },
        });
      }
    },

    stop: async (): Promise<void> => {
      await deadLetters?.stop();
      if (workerId !== null) {
        await boss.offWork(consumerQueueName('identity'), { id: workerId }).catch(() => undefined);
      }
      await database.close();
    },
  };
};
