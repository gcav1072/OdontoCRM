import pg from 'pg';

const { Pool } = pg;

const SCHEMA_IDENTIFIER = /^[a-z_][a-z0-9_]*$/;

export type PgSslMode = 'auto' | 'require' | 'disable';

export interface PgSslOptions {
  sslMode?: PgSslMode | undefined;
  rejectUnauthorized?: boolean | undefined;
}

export interface CreatePoolOptions {
  connectionString: string;
  /** Nombre que aparece en `pg_stat_activity` para saber quién abrió la conexión. */
  applicationName: string;
  /** Esquema de PostgreSQL para aislar el servicio dentro de una base compartida. */
  schema?: string | undefined;
  sslMode?: PgSslMode | undefined;
  sslRejectUnauthorized?: boolean | undefined;
  max?: number;
  idleTimeoutMillis?: number;
  connectionTimeoutMillis?: number;
  statementTimeoutMillis?: number;
}

/** Valida un identificador de esquema PostgreSQL para evitar inyección en `search_path`. */
export const validateSchemaName = (schema: string): string => {
  if (!SCHEMA_IDENTIFIER.test(schema)) {
    throw new Error(`Nombre de esquema PostgreSQL inválido: ${schema}`);
  }
  return schema;
};

const urlRequestsSsl = (connectionString: string): boolean => {
  try {
    const parsed = new URL(connectionString);
    const mode = parsed.searchParams.get('sslmode')?.toLowerCase();
    return mode === 'require' || mode === 'verify-ca' || mode === 'verify-full';
  } catch {
    return /sslmode=(require|verify-ca|verify-full)/i.test(connectionString);
  }
};

/**
 * Resuelve la configuración TLS para `pg`.
 *
 * - `disable`: sin TLS (local/loopback).
 * - `require`: exige TLS (`rejectUnauthorized` por defecto `false` para CAs gestionadas en PaaS).
 * - `auto` (por defecto): activa TLS solo si la cadena de conexión pide `sslmode=require|verify-ca|verify-full`.
 */
export const resolvePgSsl = (
  connectionString: string,
  options: PgSslOptions = {},
): pg.PoolConfig['ssl'] => {
  const mode = options.sslMode ?? 'auto';
  if (mode === 'disable') return undefined;
  if (mode === 'require' || urlRequestsSsl(connectionString)) {
    return { rejectUnauthorized: options.rejectUnauthorized ?? false };
  }
  return undefined;
};

/**
 * Crea el pool de conexiones del servicio. Los valores por defecto asumen un
 * consultorio pequeño (2–5 usuarios + 2 pantallas), no un clúster grande.
 */
export const createPool = (options: CreatePoolOptions): pg.Pool => {
  const schema = options.schema === undefined ? undefined : validateSchemaName(options.schema);
  const ssl = resolvePgSsl(options.connectionString, {
    sslMode: options.sslMode,
    rejectUnauthorized: options.sslRejectUnauthorized,
  });

  const pool = new Pool({
    connectionString: options.connectionString,
    application_name: options.applicationName,
    max: options.max ?? 10,
    idleTimeoutMillis: options.idleTimeoutMillis ?? 30_000,
    connectionTimeoutMillis: options.connectionTimeoutMillis ?? 5_000,
    statement_timeout: options.statementTimeoutMillis ?? 30_000,
    ...(schema === undefined ? {} : { options: `-c search_path=${schema},public` }),
    ...(ssl === undefined ? {} : { ssl }),
  });

  // Sin este manejador, un error de una conexión inactiva tumba el proceso.
  pool.on('error', (error) => {
    // eslint-disable-next-line no-console -- el pool puede fallar antes de que exista un logger
    console.error(
      JSON.stringify({
        level: 'error',
        msg: 'Error inesperado en una conexión inactiva de PostgreSQL',
        applicationName: options.applicationName,
        error: error.message,
      }),
    );
  });

  return pool;
};

/** Comprueba la conexión y devuelve la versión del servidor (sin datos sensibles). */
export const pingDatabase = async (pool: pg.Pool): Promise<string> => {
  const result = await pool.query<{ version: string }>('select version() as version');
  return result.rows[0]?.version ?? 'desconocida';
};
