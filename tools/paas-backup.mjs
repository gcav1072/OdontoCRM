#!/usr/bin/env node
/**
 * Respaldo diario cifrado de PostgreSQL hacia Object Storage (R2/S3) para PaaS.
 *
 * Pensado para ejecutarse como Render Cron Job (`node tools/paas-backup.mjs`):
 *  1. Ejecuta `pg_dump --format=custom --no-owner --no-acl` a un archivo temporal.
 *  2. Calcula `sha256` del volcado en claro y lo cifra con AES-256-GCM (`STORAGE_ENCRYPTION_KEY`).
 *  3. Sube `<S3_PREFIX>/backups/db/odontocrm-<timestamp>.dump.enc` y su manifiesto `.json`.
 *  4. Purga respaldos más antiguos que `BACKUP_RETENTION_DAYS` (por defecto 30).
 *  5. Si algo falla y existe bot admin de Telegram, envía una alerta.
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  DeleteObjectsCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { encryptBlob, parseEncryptionKey, sha256OfPlain } from '@odontocrm/storage';

const nonEmpty = (val) => (typeof val === 'string' && val.trim() !== '' ? val.trim() : undefined);

const notifyAdminFailure = async (message) => {
  const token = nonEmpty(process.env.ADMIN_TELEGRAM_BOT_TOKEN);
  const chatId = nonEmpty(process.env.ADMIN_TELEGRAM_CHAT_ID);
  if (!token || !chatId) return;
  const apiBase = nonEmpty(process.env.TELEGRAM_API_BASE) ?? 'https://api.telegram.org';
  await fetch(`${apiBase}/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: `🚨 OdontoCRM PaaS — Falló el respaldo diario:\n${message}`,
    }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => undefined);
};

const runBackup = async () => {
  const databaseUrl = nonEmpty(process.env.DATABASE_URL);
  const bucket = nonEmpty(process.env.S3_BUCKET);
  const accessKeyId = nonEmpty(process.env.S3_ACCESS_KEY_ID);
  const secretAccessKey = nonEmpty(process.env.S3_SECRET_ACCESS_KEY);
  const encryptionKey = parseEncryptionKey(nonEmpty(process.env.STORAGE_ENCRYPTION_KEY));

  const missing = [
    ...(!databaseUrl ? ['DATABASE_URL'] : []),
    ...(!bucket ? ['S3_BUCKET'] : []),
    ...(!accessKeyId ? ['S3_ACCESS_KEY_ID'] : []),
    ...(!secretAccessKey ? ['S3_SECRET_ACCESS_KEY'] : []),
    ...(!encryptionKey ? ['STORAGE_ENCRYPTION_KEY'] : []),
  ];
  if (missing.length > 0) {
    throw new Error(`Faltan variables obligatorias para paas-backup: ${missing.join(', ')}`);
  }

  const tempDir = mkdtempSync(join(tmpdir(), 'odontocrm-paas-backup-'));
  const dumpFile = join(tempDir, 'odontocrm.dump');

  try {
    const childEnv = { ...process.env };
    if (process.env.DATABASE_SSL === 'require' && !databaseUrl.includes('sslmode=')) {
      childEnv.PGSSLMODE = 'require';
    }

    const dumpResult = spawnSync(
      'pg_dump',
      ['--format=custom', '--no-owner', '--no-acl', `--file=${dumpFile}`, databaseUrl],
      { env: childEnv, encoding: 'utf8' },
    );
    if (dumpResult.status !== 0) {
      throw new Error(
        `pg_dump falló (código ${String(dumpResult.status)}): ${dumpResult.stderr?.trim() || 'sin detalle'}`,
      );
    }

    const plain = readFileSync(dumpFile);
    const sha256Plain = sha256OfPlain(plain);
    const encrypted = encryptBlob(plain, encryptionKey);

    const stamp = new Date().toISOString().replace(/[:.]/g, '-').replace('T', '_').slice(0, 19);
    const prefixBase = (nonEmpty(process.env.S3_PREFIX) ?? 'odontocrm').replace(/^\/+|\/+$/g, '');
    const backupFolder = `${prefixBase}/backups/db`;
    const dumpKey = `${backupFolder}/odontocrm-${stamp}.dump.enc`;
    const manifestKey = `${backupFolder}/odontocrm-${stamp}.json`;

    const s3 = new S3Client({
      region: nonEmpty(process.env.S3_REGION) ?? 'auto',
      ...(nonEmpty(process.env.S3_ENDPOINT) ? { endpoint: nonEmpty(process.env.S3_ENDPOINT) } : {}),
      ...(process.env.S3_FORCE_PATH_STYLE === 'true' ? { forcePathStyle: true } : {}),
      credentials: { accessKeyId, secretAccessKey },
    });

    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: dumpKey,
        Body: encrypted,
        ContentType: 'application/octet-stream',
      }),
    );

    const manifest = {
      createdAt: new Date().toISOString(),
      dumpKey,
      sha256Plain,
      plainBytes: plain.byteLength,
      encryptedBytes: encrypted.byteLength,
    };

    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: manifestKey,
        Body: Buffer.from(JSON.stringify(manifest, null, 2), 'utf8'),
        ContentType: 'application/json',
      }),
    );

    const retentionDays = Math.max(0, Number(process.env.BACKUP_RETENTION_DAYS ?? 30) || 30);
    let pruned = 0;
    if (retentionDays > 0) {
      const cutoff = Date.now() - retentionDays * 86_400_000;
      const listed = await s3.send(
        new ListObjectsV2Command({ Bucket: bucket, Prefix: `${backupFolder}/` }),
      );
      const expired = (listed.Contents ?? [])
        .filter((item) => item.Key && item.LastModified && item.LastModified.getTime() < cutoff)
        .map((item) => ({ Key: item.Key }));

      if (expired.length > 0) {
        await s3.send(
          new DeleteObjectsCommand({
            Bucket: bucket,
            Delete: { Objects: expired },
          }),
        );
        pruned = expired.length;
      }
    }

    console.log(
      `paas-backup: respaldo subido (${dumpKey}, ${String(plain.byteLength)} B en claro, ` +
        `${String(encrypted.byteLength)} B cifrado, purgados=${String(pruned)}).`,
    );
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
};

runBackup().catch(async (error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`paas-backup falló: ${message}`);
  await notifyAdminFailure(message);
  process.exit(1);
});
