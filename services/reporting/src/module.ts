import {
  consumerQueueName,
  createOutboxCheck,
  createPoolCheck,
  ensureDomainEventsQueue,
  registerDomainEventHandler,
  startAlertingDeadLetterWatcher,
  type DeadLetterWatcher,
} from '@odontocrm/db';
import { createBrandLookup, createLetterheadLookup } from '@odontocrm/kernel';
import type { SharedChromiumBrowser } from '@odontocrm/pdf';
import type { FastifyBaseLogger, FastifyInstance } from 'fastify';
import type { PgBoss } from 'pg-boss';

import type { ReportingConfig } from './config.js';
import { handleDomainEvents } from './consumer.js';
import type { ReportingDatabaseHandle } from './db/client.js';
import { createPdfRenderer } from './pdf-renderer.js';
import {
  refreshMaterializedViews,
  scheduleNightlyRefresh,
  type NightlyRefresh,
} from './refresh.js';
import {
  registerReportInternalRoutes,
  registerReportPublicRoutes,
} from './routes/report-routes.js';
import type { ReportingServices } from './services.js';

export interface CreateReportingModuleOptions {
  config: ReportingConfig;
  database: ReportingDatabaseHandle;
  boss: PgBoss;
  sharedBrowser?: SharedChromiumBrowser | undefined;
  runDeadLetterWatcher?: boolean;
}

export const createReportingModule = (options: CreateReportingModuleOptions) => {
  const { config, database, boss } = options;

  const avisos: { marca: (motivo: string) => void; identidad: (motivo: string) => void } = {
    marca: () => undefined,
    identidad: () => undefined,
  };

  const pdf = createPdfRenderer({
    executablePath: config.PDF_CHROMIUM_PATH,
    timeoutMs: config.PDF_TIMEOUT_MS,
    sharedBrowser: options.sharedBrowser,
  });

  const services: ReportingServices = {
    config,
    db: database.db,
    pool: database.pool,
    pdf,
    letterheadLookup: createLetterheadLookup({
      ...config,
      onFallback: (motivo) => avisos.identidad(motivo),
    }),
    brandLookup: createBrandLookup({
      ...config,
      onFallback: (motivo) => avisos.marca(motivo),
    }),
    lastError: null,
  };

  let nocturno: NightlyRefresh | null = null;
  let deadLetters: DeadLetterWatcher | null = null;
  let workerId: string | null = null;

  return {
    name: 'reporting' as const,
    checks: [
      createPoolCheck('database', database.pool, { max: config.DATABASE_POOL_MAX }),
      createOutboxCheck('outbox', database.pool),
    ],

    registerPublic: async (app: FastifyInstance): Promise<void> => {
      registerReportPublicRoutes(app, services);
    },

    registerInternal: async (app: FastifyInstance): Promise<void> => {
      registerReportInternalRoutes(app, services);
    },

    startBackground: async (logger: FastifyBaseLogger): Promise<void> => {
      avisos.marca = (motivo) =>
        logger.warn({ lectura: 'marca' }, `Los reportes usan la marca del CÓDIGO: ${motivo}.`);
      avisos.identidad = (motivo) =>
        logger.warn(
          { lectura: 'identidad' },
          `Los reportes usan el membrete del CÓDIGO: ${motivo}.`,
        );

      await ensureDomainEventsQueue(boss);
      workerId = await registerDomainEventHandler(
        boss,
        async (events) => {
          try {
            const resultado = await handleDomainEvents({ db: database.db }, events);
            if (resultado.aplicados > 0) {
              logger.info(
                {
                  aplicados: resultado.aplicados,
                  duplicados: resultado.duplicados,
                  ignorados: resultado.ignorados,
                  vistas: resultado.refresh?.views ?? [],
                  lote: events.length,
                },
                'Read model actualizado',
              );
            }
            if (resultado.refresh !== null && !resultado.refresh.ok) {
              services.lastError = resultado.refresh.error;
              logger.error({ err: resultado.refresh.error }, 'No se pudieron refrescar las vistas');
            }
          } catch (error) {
            services.lastError = error instanceof Error ? error.message : String(error);
            logger.error({ err: error }, 'No se pudo aplicar el lote de eventos');
            throw error;
          }
        },
        { queue: consumerQueueName('reporting'), pollingIntervalSeconds: 1 },
      );

      nocturno = scheduleNightlyRefresh({
        hour: config.REPORTING_REFRESH_HOUR,
        run: async () => {
          const resultado = await refreshMaterializedViews(database.db, { trigger: 'nocturno' });
          if (resultado.ok) {
            logger.info({ vistas: resultado.views }, 'Vistas materializadas refrescadas');
          } else {
            services.lastError = resultado.error;
            logger.error({ err: resultado.error }, 'Falló el refresco nocturno');
          }
          return resultado;
        },
        onError: (error) => {
          services.lastError = error instanceof Error ? error.message : String(error);
          logger.error({ err: error }, 'Falló el refresco nocturno');
        },
      });
      nocturno.start();

      if (options.runDeadLetterWatcher === true) {
        deadLetters = await startAlertingDeadLetterWatcher({
          boss,
          connectionString: config.EVENTS_DATABASE_URL ?? config.DATABASE_URL,
          applicationName: 'odontocrm-reporting-dlq',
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
            source: 'reporting',
          },
        });
      }
    },

    stop: async (): Promise<void> => {
      await deadLetters?.stop();
      nocturno?.stop();
      if (workerId !== null) {
        await boss.offWork(consumerQueueName('reporting'), { id: workerId }).catch(() => undefined);
      }
      await pdf.close();
      await database.close();
    },
  };
};
