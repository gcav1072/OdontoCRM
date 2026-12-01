import pg from 'pg';

import { resolvePgSsl, type PgSslMode } from './pool.js';

export interface AdvisoryLockClientLike {
  connect(): Promise<void>;
  query<TRow extends Record<string, unknown> = Record<string, unknown>>(
    sql: string,
    params?: readonly unknown[],
  ): Promise<{ rows: TRow[] }>;
  end(): Promise<void>;
  on(event: 'error', listener: (error: Error) => void): unknown;
}

export interface AdvisoryLockOptions {
  connectionString: string;
  /** Identificador numérico único del bloqueo en PostgreSQL (`bigint`). */
  lockKey: number;
  applicationName?: string;
  /** Espera entre reintentos si otra instancia aún sostiene el bloqueo (ms). */
  retryMs?: number;
  sslMode?: PgSslMode | undefined;
  sslRejectUnauthorized?: boolean | undefined;
  signal?: AbortSignal | undefined;
  onWaiting?: (() => void) | undefined;
  onError?: ((error: unknown) => void) | undefined;
  /** Fábrica inyectable para pruebas sin PostgreSQL. */
  createClient?: (() => AdvisoryLockClientLike) | undefined;
}

export interface AdvisoryLockHandle {
  release: () => Promise<void>;
  isHeld: () => boolean;
}

const esperar = (ms: number, signal?: AbortSignal): Promise<void> =>
  new Promise((resolve) => {
    if (signal?.aborted === true) {
      resolve();
      return;
    }
    const onAbort = (): void => {
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    timer.unref?.();
    signal?.addEventListener('abort', onAbort, { once: true });
  });

/**
 * Adquiere un **advisory lock de sesión** en PostgreSQL usando una conexión dedicada.
 *
 * Útil en despliegues PaaS *zero-downtime*: la instancia nueva espera a que la saliente
 * suelte el bloqueo (en `SIGTERM` o al morir su conexión) antes de abrir recursos únicos
 * como el socket de Baileys o un *poller* exclusivo.
 */
export const acquireAdvisoryLock = async (
  options: AdvisoryLockOptions,
): Promise<AdvisoryLockHandle> => {
  const retryMs = Math.max(100, options.retryMs ?? 1_000);
  const ssl = resolvePgSsl(options.connectionString, {
    sslMode: options.sslMode,
    rejectUnauthorized: options.sslRejectUnauthorized,
  });

  const makeClient =
    options.createClient ??
    (() =>
      new pg.Client({
        connectionString: options.connectionString,
        application_name: options.applicationName ?? 'odontocrm-advisory-lock',
        ...(ssl === undefined ? {} : { ssl }),
      }) as unknown as AdvisoryLockClientLike);

  const client = makeClient();
  let held = false;
  let released = false;
  let waitingNotified = false;

  client.on('error', (error) => {
    held = false;
    options.onError?.(error);
  });

  const cleanupClient = async (): Promise<void> => {
    await client.end().catch(() => undefined);
  };

  try {
    await client.connect();

    while (!released) {
      if (options.signal?.aborted === true) {
        throw new Error('Espera del bloqueo cancelada antes de adquirirlo');
      }

      const result = await client.query<{ acquired: boolean }>(
        'select pg_try_advisory_lock($1) as acquired',
        [options.lockKey],
      );
      if (result.rows[0]?.acquired === true) {
        held = true;
        break;
      }

      if (!waitingNotified) {
        waitingNotified = true;
        options.onWaiting?.();
      }
      await esperar(retryMs, options.signal);
    }
  } catch (error) {
    await cleanupClient();
    throw error;
  }

  return {
    isHeld: () => held && !released,
    release: async () => {
      if (released) return;
      released = true;
      const wasHeld = held;
      held = false;
      try {
        if (wasHeld) {
          await client
            .query('select pg_advisory_unlock($1)', [options.lockKey])
            .catch(() => undefined);
        }
      } finally {
        await cleanupClient();
      }
    },
  };
};
