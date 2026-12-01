import {
  createOutboxCheck,
  createOutboxRunner,
  createPoolCheck,
  ensureDomainEventsQueue,
  type OutboxRunner,
} from '@odontocrm/db';
import {
  aplicarDatosDelConsultorio,
  createLetterheadLookup,
  resolveIdentityRefreshMs,
} from '@odontocrm/kernel';
import type { FastifyBaseLogger, FastifyInstance } from 'fastify';
import type { PgBoss } from 'pg-boss';

import type { SchedulingConfig } from './config.js';
import type { SchedulingDatabaseHandle } from './db/client.js';
import { registerAgendaRoutes } from './routes/agenda-routes.js';
import { registerAppointmentRoutes } from './routes/appointment-routes.js';
import { registerInternalRoutes } from './routes/internal-routes.js';
import { registerRequestRoutes } from './routes/request-routes.js';
import type { SchedulingServices } from './services.js';
import { createClinicalSessionLookup } from './shared/clinical-client.js';
import { createDentistCatalog } from './shared/identity-client.js';

export interface CreateSchedulingModuleOptions {
  config: SchedulingConfig;
  database: SchedulingDatabaseHandle;
  boss: PgBoss;
  identityRefreshMs?: number;
}

export const createSchedulingModule = (options: CreateSchedulingModuleOptions) => {
  const { config, database, boss } = options;
  const publicador: { kick: () => void } = { kick: () => undefined };

  const services: SchedulingServices = {
    config,
    db: database.db,
    pool: database.pool,
    sessionLookup: createClinicalSessionLookup(config),
    dentistCatalog: createDentistCatalog(config),
    kickOutbox: () => publicador.kick(),
  };

  let outbox: OutboxRunner | null = null;
  let refrescoIdentidad: NodeJS.Timeout | null = null;

  return {
    name: 'scheduling' as const,
    checks: [
      createPoolCheck('database', database.pool, { max: config.DATABASE_POOL_MAX }),
      createOutboxCheck('outbox', database.pool),
    ],

    registerPublic: async (app: FastifyInstance): Promise<void> => {
      registerRequestRoutes(app, services);
      registerAgendaRoutes(app, services);
      registerAppointmentRoutes(app, services);
    },

    registerInternal: async (app: FastifyInstance): Promise<void> => {
      registerInternalRoutes(app, services);
    },

    startBackground: async (logger: FastifyBaseLogger): Promise<void> => {
      const letterheadLookup = createLetterheadLookup(config);
      await aplicarDatosDelConsultorio(config, letterheadLookup);
      refrescoIdentidad = setInterval(
        () => void aplicarDatosDelConsultorio(config, letterheadLookup),
        options.identityRefreshMs ?? resolveIdentityRefreshMs(),
      );
      refrescoIdentidad.unref();

      await ensureDomainEventsQueue(boss);
      outbox = createOutboxRunner({
        pool: database.pool,
        boss,
        intervalMs: 500,
        onCycle: (result) => logger.debug(result, 'Eventos de agenda publicados desde el outbox'),
        onError: (error) =>
          logger.error({ err: error }, 'Falló un ciclo del publicador del outbox'),
      });
      outbox.start();
      publicador.kick = () => outbox?.kick();
    },

    stop: async (): Promise<void> => {
      if (refrescoIdentidad !== null) {
        clearInterval(refrescoIdentidad);
        refrescoIdentidad = null;
      }
      await outbox?.stop();
      await database.close();
    },
  };
};
