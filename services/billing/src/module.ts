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
import { createBrandLookup, createLetterheadLookup } from '@odontocrm/kernel';
import type { SharedChromiumBrowser } from '@odontocrm/pdf';
import type { BlobStore } from '@odontocrm/storage';
import type { FastifyBaseLogger, FastifyInstance } from 'fastify';
import type { PgBoss } from 'pg-boss';

import type { BillingConfig } from './config.js';
import { handleDomainEvents } from './consumer.js';
import type { BillingDatabaseHandle } from './db/client.js';
import { createPdfRenderer } from './pdf-renderer.js';
import { registerBillingRoutes } from './routes/billing-routes.js';
import { registerBookRoutes } from './routes/book-routes.js';
import { registerDocumentRoutes } from './routes/document-routes.js';
import { registerFormRoutes } from './routes/form-routes.js';
import { registerInternalRoutes } from './routes/internal-routes.js';
import { registerRateRoutes } from './routes/rate-routes.js';
import type { BillingServices } from './services.js';
import { createBillingPatientLookup } from './shared/patient-client.js';

export interface CreateBillingModuleOptions {
  config: BillingConfig;
  database: BillingDatabaseHandle;
  blobStore: BlobStore;
  boss: PgBoss;
  sharedBrowser?: SharedChromiumBrowser | undefined;
  runDeadLetterWatcher?: boolean;
}

export const createBillingModule = (options: CreateBillingModuleOptions) => {
  const { config, database, blobStore, boss } = options;

  const patientLookup = createBillingPatientLookup(config);
  let kick: () => void = () => undefined;
  const avisos: { marca: (motivo: string) => void; identidad: (motivo: string) => void } = {
    marca: () => undefined,
    identidad: () => undefined,
  };

  const pdf = createPdfRenderer({
    executablePath: config.PDF_CHROMIUM_PATH,
    timeoutMs: config.PDF_TIMEOUT_MS,
    sharedBrowser: options.sharedBrowser,
  });

  const services: BillingServices = {
    config,
    db: database.db,
    pool: database.pool,
    patientLookup,
    blobStore,
    pdf,
    letterheadLookup: createLetterheadLookup({
      ...config,
      onFallback: (motivo) => avisos.identidad(motivo),
    }),
    brandLookup: createBrandLookup({
      ...config,
      onFallback: (motivo) => avisos.marca(motivo),
    }),
    kickOutbox: () => kick(),
    lastError: null,
  };

  let outbox: OutboxRunner | null = null;
  let deadLetters: DeadLetterWatcher | null = null;
  let workerId: string | null = null;

  return {
    name: 'billing' as const,
    checks: [
      createPoolCheck('database', database.pool, { max: config.DATABASE_POOL_MAX }),
      createOutboxCheck('outbox', database.pool),
    ],

    registerPublic: async (app: FastifyInstance): Promise<void> => {
      registerBillingRoutes(app, services);
      registerRateRoutes(app, services);
      registerBookRoutes(app, services);
      registerDocumentRoutes(app, services);
      registerFormRoutes(app, services);
    },

    registerInternal: async (app: FastifyInstance): Promise<void> => {
      registerInternalRoutes(app, services);
    },

    startBackground: async (logger: FastifyBaseLogger): Promise<void> => {
      avisos.marca = (motivo) =>
        logger.warn(
          { lectura: 'marca' },
          `Facturas, recibos y notas usan la marca del CÓDIGO: ${motivo}.`,
        );
      avisos.identidad = (motivo) =>
        logger.warn(
          { lectura: 'identidad' },
          `Facturas, recibos y notas usan el membrete del CÓDIGO: ${motivo}.`,
        );

      await ensureDomainEventsQueue(boss);
      workerId = await registerDomainEventHandler(
        boss,
        async (events) => {
          try {
            const resultado = await handleDomainEvents({ db: database.db, patientLookup }, events);
            if (resultado.creados > 0) {
              logger.info(resultado, 'Borradores de factura creados');
            }
          } catch (error) {
            services.lastError = error instanceof Error ? error.message : String(error);
            logger.error({ err: error }, 'No se pudo crear el borrador de factura');
            throw error;
          }
        },
        { queue: consumerQueueName('billing'), pollingIntervalSeconds: 1 },
      );

      outbox = createOutboxRunner({
        pool: database.pool,
        boss,
        intervalMs: 500,
        onError: (error) => {
          services.lastError = error instanceof Error ? error.message : String(error);
          logger.error({ err: error }, 'Falló un ciclo del publicador del outbox');
        },
      });
      outbox.start();
      kick = () => outbox?.kick();

      if (options.runDeadLetterWatcher === true) {
        deadLetters = await startAlertingDeadLetterWatcher({
          boss,
          connectionString: config.EVENTS_DATABASE_URL ?? config.DATABASE_URL,
          applicationName: 'odontocrm-billing-dlq',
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
            source: 'billing',
          },
        });
      }
    },

    stop: async (): Promise<void> => {
      await deadLetters?.stop();
      await outbox?.stop();
      if (workerId !== null) {
        await boss.offWork(consumerQueueName('billing'), { id: workerId }).catch(() => undefined);
      }
      await pdf.close();
      await database.close();
    },
  };
};
