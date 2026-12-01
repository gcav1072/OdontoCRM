import {
  createOutboxCheck,
  createOutboxRunner,
  createPoolCheck,
  ensureDomainEventsQueue,
  type OutboxRunner,
} from '@odontocrm/db';
import type { FastifyBaseLogger, FastifyInstance } from 'fastify';
import type { PgBoss } from 'pg-boss';

import type { OdontogramConfig } from './config.js';
import type { OdontogramDatabaseHandle } from './db/client.js';
import { registerInternalRoutes } from './routes/internal-routes.js';
import { registerOdontogramRoutes } from './routes/odontogram-routes.js';
import { registerPeriodontogramRoutes } from './routes/periodontogram-routes.js';
import type { OdontogramServices } from './services.js';
import { createPatientSnapshotLookup } from './shared/patient-client.js';

export interface CreateOdontogramModuleOptions {
  config: OdontogramConfig;
  database: OdontogramDatabaseHandle;
  boss: PgBoss;
}

export const createOdontogramModule = (options: CreateOdontogramModuleOptions) => {
  const { config, database, boss } = options;
  const publicador: { kick: () => void } = { kick: () => undefined };

  const services: OdontogramServices = {
    config,
    db: database.db,
    pool: database.pool,
    patientLookup: createPatientSnapshotLookup(config),
    kickOutbox: () => publicador.kick(),
  };

  let outbox: OutboxRunner | null = null;

  return {
    name: 'odontogram' as const,
    checks: [
      createPoolCheck('database', database.pool, { max: config.DATABASE_POOL_MAX }),
      createOutboxCheck('outbox', database.pool),
    ],

    registerPublic: async (app: FastifyInstance): Promise<void> => {
      registerOdontogramRoutes(app, services);
      registerPeriodontogramRoutes(app, services);
    },

    registerInternal: async (app: FastifyInstance): Promise<void> => {
      registerInternalRoutes(app, services);
    },

    startBackground: async (logger: FastifyBaseLogger): Promise<void> => {
      await ensureDomainEventsQueue(boss);
      outbox = createOutboxRunner({
        pool: database.pool,
        boss,
        intervalMs: 500,
        onCycle: (result) =>
          logger.debug(result, 'Eventos del odontograma publicados desde el outbox'),
        onError: (error) =>
          logger.error({ err: error }, 'Falló un ciclo del publicador del outbox'),
      });
      outbox.start();
      publicador.kick = () => outbox?.kick();
    },

    stop: async (): Promise<void> => {
      await outbox?.stop();
      await database.close();
    },
  };
};
