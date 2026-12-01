#!/usr/bin/env node
/**
 * Inicialización idempotente de PostgreSQL para PaaS (una sola base multi-esquema).
 *
 * Pensado para `preDeployCommand` en Render (`node tools/paas-init.mjs`):
 *  1. Crea los 9 esquemas `odonto_<svc>`, `drizzle`, `events` y `pgboss` (sin SUPERUSER).
 *  2. Habilita `pgcrypto` y `pg_trgm` (si ya están por el proveedor, continúa).
 *  3. Ejecuta las migraciones Drizzle de los 9 servicios contra su esquema y su tabla
 *     propia de migraciones (`__drizzle_migrations_<svc>`).
 *  4. Si `odonto_identity.users` está vacía, crea la cuenta `admin` inicial con
 *     `SEED_PASSWORD_ADMIN` (obligatoria en `NODE_ENV=production`, `must_change_password=true`).
 */
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import pg from 'pg';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export const PAAS_SERVICES = [
  { name: 'identity', schema: 'odonto_identity' },
  { name: 'patients', schema: 'odonto_patients' },
  { name: 'scheduling', schema: 'odonto_scheduling' },
  { name: 'notifications', schema: 'odonto_notifications' },
  { name: 'screens', schema: 'odonto_screens' },
  { name: 'clinical', schema: 'odonto_clinical' },
  { name: 'odontogram', schema: 'odonto_odontogram' },
  { name: 'reporting', schema: 'odonto_reporting' },
  { name: 'billing', schema: 'odonto_billing' },
];

const CREATE_SCHEMAS_SQL = `
  create schema if not exists odonto_identity;
  create schema if not exists odonto_patients;
  create schema if not exists odonto_scheduling;
  create schema if not exists odonto_notifications;
  create schema if not exists odonto_screens;
  create schema if not exists odonto_clinical;
  create schema if not exists odonto_odontogram;
  create schema if not exists odonto_reporting;
  create schema if not exists odonto_billing;
  create schema if not exists drizzle;
  create schema if not exists events;
  create schema if not exists pgboss;
`;

export const initPaasDatabase = async (options = {}) => {
  const env = options.env ?? process.env;
  const databaseUrl = options.connectionString ?? env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('Falta DATABASE_URL para inicializar la base PaaS.');
  }

  const sslMode = options.sslMode ?? env.DATABASE_SSL ?? 'auto';
  const sslRejectUnauthorized =
    options.sslRejectUnauthorized ?? env.DATABASE_SSL_REJECT_UNAUTHORIZED === 'true';

  const { resolvePgSsl, runMigrations } = await import('@odontocrm/db');
  const { hashPassword } = await import('@odontocrm/kernel');

  const ssl = resolvePgSsl(databaseUrl, { sslMode, rejectUnauthorized: sslRejectUnauthorized });
  const client = new pg.Client({
    connectionString: databaseUrl,
    application_name: 'odontocrm-paas-init',
    ...(ssl === undefined ? {} : { ssl }),
  });

  await client.connect();
  try {
    await client.query(CREATE_SCHEMAS_SQL);

    try {
      await client.query('create extension if not exists pgcrypto');
      await client.query('create extension if not exists pg_trgm');
    } catch (error) {
      const { rows } = await client.query(
        `select extname from pg_extension where extname in ('pgcrypto', 'pg_trgm')`,
      );
      const installed = new Set(rows.map((r) => r.extname));
      if (!installed.has('pgcrypto') || !installed.has('pg_trgm')) {
        throw new Error(
          `No se pudieron habilitar las extensiones pgcrypto/pg_trgm: ${
            error instanceof Error ? error.message : String(error)
          }`,
          { cause: error },
        );
      }
    }
  } finally {
    await client.end().catch(() => undefined);
  }

  for (const svc of PAAS_SERVICES) {
    const migrationsFolder = resolve(ROOT, `services/${svc.name}/migrations`);
    if (!existsSync(migrationsFolder)) {
      throw new Error(`Falta carpeta de migraciones: ${migrationsFolder}`);
    }
    await runMigrations({
      connectionString: databaseUrl,
      applicationName: `odontocrm-paas-${svc.name}`,
      migrationsFolder,
      schema: svc.schema,
      migrationsSchema: 'drizzle',
      migrationsTable: `__drizzle_migrations_${svc.name}`,
      sslMode,
      sslRejectUnauthorized,
    });
  }

  // Semilla inicial solo si `odonto_identity.users` está vacía.
  const seedClient = new pg.Client({
    connectionString: databaseUrl,
    application_name: 'odontocrm-paas-seed',
    ...(ssl === undefined ? {} : { ssl }),
  });
  await seedClient.connect();
  let adminSeeded = false;
  try {
    const { rows } = await seedClient.query(
      'select count(*)::int as total from odonto_identity.users',
    );
    const total = Number(rows[0]?.total ?? 0);

    if (total === 0) {
      const isProd = (env.NODE_ENV ?? 'development') === 'production';
      const password = env.SEED_PASSWORD_ADMIN;
      if (!password || password.length < 10) {
        if (isProd) {
          throw new Error(
            'La base está vacía y falta SEED_PASSWORD_ADMIN (mínimo 10 caracteres) en producción.',
          );
        }
      }
      const effectivePassword =
        password && password.length >= 10 ? password : 'admin-odontocrm-2026';
      const passwordHash = await hashPassword(effectivePassword);

      await seedClient.query('begin');
      try {
        const inserted = await seedClient.query(
          `insert into odonto_identity.users (username, full_name, email, password_hash, must_change_password)
           values ($1, $2, $3, $4, true)
           on conflict (username) do nothing
           returning id`,
          ['admin', 'Administrador del sistema', null, passwordHash],
        );
        const userId = inserted.rows[0]?.id;
        if (userId !== undefined) {
          await seedClient.query(
            `insert into odonto_identity.user_roles (user_id, role)
             values ($1, $2)
             on conflict do nothing`,
            [userId, 'admin'],
          );
          adminSeeded = true;
        }
        await seedClient.query('commit');
      } catch (error) {
        await seedClient.query('rollback').catch(() => undefined);
        throw error;
      }
    }
  } finally {
    await seedClient.end().catch(() => undefined);
  }

  return { schemas: PAAS_SERVICES.map((s) => s.schema), adminSeeded };
};

const isDirectRun =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  initPaasDatabase()
    .then((result) => {
      console.log(
        `paas-init: ${String(result.schemas.length)} esquemas migrados` +
          (result.adminSeeded ? '; usuario admin inicial creado (debe cambiar clave).' : '.'),
      );
    })
    .catch((error) => {
      console.error(`paas-init falló: ${error instanceof Error ? error.message : String(error)}`);
      process.exit(1);
    });
}
