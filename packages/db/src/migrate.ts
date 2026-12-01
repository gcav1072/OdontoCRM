import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import type pg from 'pg';

import { createPool, validateSchemaName, type PgSslMode } from './pool.js';

export interface RunMigrationsOptions {
  connectionString: string;
  applicationName: string;
  migrationsFolder: string;
  /** Nombre de la tabla de control de migraciones dentro del esquema `drizzle`. */
  migrationsTable?: string;
  /** Esquema donde vive la tabla de control de migraciones (por defecto `drizzle`). */
  migrationsSchema?: string;
  /** Esquema PostgreSQL destino (modo multi-esquema en una sola base). */
  schema?: string | undefined;
  sslMode?: PgSslMode | undefined;
  sslRejectUnauthorized?: boolean | undefined;
}

/**
 * Reescribe referencias explícitas a `"public"."<identificador>"` generadas por
 * Drizzle Kit hacia el esquema destino cuando se despliega en modo multi-esquema.
 */
export const rewritePublicSchemaForTarget = (sqlText: string, schema: string): string => {
  const valid = validateSchemaName(schema);
  if (valid === 'public') return sqlText;
  return sqlText.replace(/"public"\.(?="[a-zA-Z0-9_]+")/g, `"${valid}".`);
};

const materializeSchemaMigrations = (migrationsFolder: string, targetSchema: string): string => {
  const journalPath = join(migrationsFolder, 'meta', '_journal.json');
  if (!existsSync(journalPath)) {
    throw new Error(`Falta archivo meta/_journal.json en ${migrationsFolder}`);
  }
  const rawJournal = readFileSync(journalPath, 'utf8');
  const journal = JSON.parse(rawJournal) as { entries: Array<{ tag: string }> };

  const tempDir = mkdtempSync(join(tmpdir(), 'odontocrm-migrations-'));
  try {
    mkdirSync(join(tempDir, 'meta'), { recursive: true });
    copyFileSync(journalPath, join(tempDir, 'meta', '_journal.json'));

    for (const entry of journal.entries) {
      const sqlFile = `${entry.tag}.sql`;
      const sourceSqlPath = join(migrationsFolder, sqlFile);
      const rawSql = readFileSync(sourceSqlPath, 'utf8');
      writeFileSync(
        join(tempDir, sqlFile),
        rewritePublicSchemaForTarget(rawSql, targetSchema),
        'utf8',
      );
    }

    return tempDir;
  } catch (error) {
    rmSync(tempDir, { recursive: true, force: true });
    throw error;
  }
};

/**
 * Aplica las migraciones versionadas del servicio (`services/<svc>/migrations`).
 * Es idempotente: si ya están aplicadas, no hace nada.
 */
export const runMigrations = async (options: RunMigrationsOptions): Promise<void> => {
  const targetSchema =
    options.schema === undefined || options.schema === 'public'
      ? undefined
      : validateSchemaName(options.schema);

  const pool = createPool({
    connectionString: options.connectionString,
    applicationName: `${options.applicationName}-migrator`,
    max: 1,
    ...(targetSchema === undefined ? {} : { schema: targetSchema }),
    ...(options.sslMode === undefined ? {} : { sslMode: options.sslMode }),
    ...(options.sslRejectUnauthorized === undefined
      ? {}
      : { sslRejectUnauthorized: options.sslRejectUnauthorized }),
  });

  let tempMigrationsDir: string | undefined;
  try {
    const migrationsFolder =
      targetSchema === undefined
        ? options.migrationsFolder
        : (tempMigrationsDir = materializeSchemaMigrations(options.migrationsFolder, targetSchema));

    const db: NodePgDatabase = drizzle(pool);
    await migrate(db, {
      migrationsFolder,
      ...(options.migrationsTable === undefined
        ? {}
        : { migrationsTable: options.migrationsTable }),
      ...(options.migrationsSchema === undefined
        ? {}
        : { migrationsSchema: options.migrationsSchema }),
    });
  } finally {
    if (tempMigrationsDir !== undefined) {
      rmSync(tempMigrationsDir, { recursive: true, force: true });
    }
    await pool.end();
  }
};

/** Crea el esquema donde Drizzle guarda su tabla de control. */
export const ensureMigrationSchema = async (pool: pg.Pool): Promise<void> => {
  await pool.query('create schema if not exists drizzle');
};
