import multipart from '@fastify/multipart';
import {
  createOutboxCheck,
  createOutboxRunner,
  createPoolCheck,
  ensureDomainEventsQueue,
  type OutboxRunner,
} from '@odontocrm/db';
import { createBrandLookup, createLetterheadLookup } from '@odontocrm/kernel';
import type { SharedChromiumBrowser } from '@odontocrm/pdf';
import type { BlobStore } from '@odontocrm/storage';
import type { FastifyBaseLogger, FastifyInstance } from 'fastify';
import type { PgBoss } from 'pg-boss';

import type { ClinicalConfig } from './config.js';
import type { ClinicalDatabaseHandle } from './db/client.js';
import { createPdfRenderer } from './prescriptions/pdf-renderer.js';
import { registerClinicalRoutes } from './routes/clinical-routes.js';
import { registerDossierRoutes } from './routes/dossier-routes.js';
import { registerInternalRoutes } from './routes/internal-routes.js';
import { registerPrescriptionRoutes } from './routes/prescription-routes.js';
import type { ClinicalServices } from './services.js';
import { createOdontogramChartLookup } from './shared/odontogram-client.js';
import { createPatientSnapshotLookup } from './shared/patient-client.js';

export interface CreateClinicalModuleOptions {
  config: ClinicalConfig;
  database: ClinicalDatabaseHandle;
  blobStore: BlobStore;
  boss: PgBoss;
  sharedBrowser?: SharedChromiumBrowser | undefined;
}

export const createClinicalModule = (options: CreateClinicalModuleOptions) => {
  const { config, database, blobStore, boss } = options;

  const publicador: { kick: () => void } = { kick: () => undefined };
  const avisos: { marca: (motivo: string) => void; identidad: (motivo: string) => void } = {
    marca: () => undefined,
    identidad: () => undefined,
  };

  const pdfRenderer = createPdfRenderer({
    executablePath: config.PDF_CHROMIUM_PATH,
    timeoutMs: config.PDF_TIMEOUT_MS,
    sharedBrowser: options.sharedBrowser,
  });

  const services: ClinicalServices = {
    config,
    db: database.db,
    pool: database.pool,
    patientLookup: createPatientSnapshotLookup(config),
    odontogramLookup: createOdontogramChartLookup(config),
    letterheadLookup: createLetterheadLookup({
      ...config,
      onFallback: (motivo) => avisos.identidad(motivo),
    }),
    brandLookup: createBrandLookup({
      ...config,
      onFallback: (motivo) => avisos.marca(motivo),
    }),
    blobStore,
    pdfRenderer,
    kickOutbox: () => publicador.kick(),
  };

  let outbox: OutboxRunner | null = null;

  return {
    name: 'clinical' as const,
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
      registerClinicalRoutes(app, services);
      registerPrescriptionRoutes(app, services);
      registerDossierRoutes(app, services);
    },

    registerInternal: async (app: FastifyInstance): Promise<void> => {
      registerInternalRoutes(app, services);
    },

    startBackground: async (logger: FastifyBaseLogger): Promise<void> => {
      avisos.marca = (motivo) =>
        logger.warn(
          { lectura: 'marca' },
          `Los imprimibles usan la marca del CÓDIGO (no la del panel): ${motivo}.`,
        );
      avisos.identidad = (motivo) =>
        logger.warn(
          { lectura: 'identidad' },
          `Los imprimibles usan el membrete del CÓDIGO (no el del consultorio): ${motivo}.`,
        );

      await ensureDomainEventsQueue(boss);
      outbox = createOutboxRunner({
        pool: database.pool,
        boss,
        intervalMs: 500,
        onCycle: (result) => logger.debug(result, 'Eventos clínicos publicados desde el outbox'),
        onError: (error) =>
          logger.error({ err: error }, 'Falló un ciclo del publicador del outbox'),
      });
      outbox.start();
      publicador.kick = () => outbox?.kick();
    },

    stop: async (): Promise<void> => {
      await outbox?.stop();
      await pdfRenderer.close();
      await database.close();
    },
  };
};
