import { randomBytes } from 'node:crypto';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { REFRESH_COOKIE_NAME, type SystemHealthReport } from '@odontocrm/contracts';
import { generateKeyPairPem } from '@odontocrm/kernel';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { loadPaasConfig } from './config.js';
import { createPaasRuntime, type PaasRuntime } from './server.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');

const resolveAdminUrl = (): string | undefined => {
  if (process.env['PG_ADMIN_URL']) return process.env['PG_ADMIN_URL'];
  if (process.env['TEST_DATABASE_URL'] === undefined) return undefined;
  const envPath = resolve(ROOT, '.env');
  if (!existsSync(envPath)) return undefined;
  const raw = readFileSync(envPath, 'utf8');
  const match = /^PG_ADMIN_URL=(.*)$/m.exec(raw);
  return match?.[1]?.trim().replace(/^['"]|['"]$/g, '') || undefined;
};

const adminUrl = resolveAdminUrl();
const testPaasUrl = process.env['TEST_PAAS_DATABASE_URL'];
const canRun = adminUrl !== undefined || testPaasUrl !== undefined;
const describeWithPg = canRun ? describe : describe.skip;

const TEMP_DB = 'odonto_paas_prueba';
const ADMIN_PASS = 'paas-admin-prueba-2026';

describeWithPg('monolito modular PaaS (PostgreSQL multi-esquema real)', () => {
  let runtime: PaasRuntime;
  let dbUrl = '';
  let createdTempDb = false;
  let tempDir = '';

  beforeAll(async () => {
    if (testPaasUrl !== undefined) {
      dbUrl = testPaasUrl;
    } else if (adminUrl !== undefined) {
      const admin = new pg.Client({
        connectionString: adminUrl,
        application_name: 'odontocrm-paas-test-admin',
      });
      await admin.connect();
      try {
        await admin.query('drop database if exists "odonto_paas_prueba" with (force)');
        await admin.query('create database "odonto_paas_prueba"');
        createdTempDb = true;
      } finally {
        await admin.end();
      }

      const parsed = new URL(adminUrl);
      parsed.pathname = `/${TEMP_DB}`;
      dbUrl = parsed.toString();
    }

    const initMod = (await import(pathToFileURL(resolve(ROOT, 'tools/paas-init.mjs')).href)) as {
      initPaasDatabase: (opts: {
        connectionString: string;
        env: Record<string, string | undefined>;
      }) => Promise<{ schemas: string[]; adminSeeded: boolean }>;
    };

    const initRes = await initMod.initPaasDatabase({
      connectionString: dbUrl,
      env: {
        NODE_ENV: 'test',
        DATABASE_URL: dbUrl,
        SEED_PASSWORD_ADMIN: ADMIN_PASS,
      },
    });
    expect(initRes.schemas).toHaveLength(9);

    const secondInitRes = await initMod.initPaasDatabase({
      connectionString: dbUrl,
      env: {
        NODE_ENV: 'test',
        DATABASE_URL: dbUrl,
        SEED_PASSWORD_ADMIN: ADMIN_PASS,
      },
    });
    expect(secondInitRes.schemas).toHaveLength(9);
    expect(secondInitRes.adminSeeded).toBe(false);

    tempDir = mkdtempSync(joinPath(tmpdir(), 'odontocrm-paas-int-'));
    const webDir = joinPath(tempDir, 'web');
    mkdirSync(webDir, { recursive: true });
    writeFileSync(
      joinPath(webDir, 'index.html'),
      '<!doctype html><html><body>SPA OK</body></html>',
    );

    const keys = await generateKeyPairPem();
    const encKey = randomBytes(32).toString('base64url');

    const config = loadPaasConfig({
      NODE_ENV: 'test',
      LOG_LEVEL: 'silent',
      DATABASE_URL: dbUrl,
      STORAGE_DRIVER: 'disk',
      STORAGE_DIR: joinPath(tempDir, 'storage'),
      STORAGE_ENCRYPTION_KEY: encKey,
      JWT_PRIVATE_KEY_PEM: Buffer.from(keys.privatePem, 'utf8').toString('base64'),
      JWT_PUBLIC_KEY_PEM: Buffer.from(keys.publicPem, 'utf8').toString('base64'),
      COOKIE_SECURE: 'false',
      TRUST_PROXY: 'true',
      PDF_IDLE_CLOSE_MS: '0',
    });

    runtime = await createPaasRuntime({
      config,
      webDistDir: webDir,
      host: '127.0.0.1',
      port: 0,
    });
  }, 60_000);

  afterAll(async () => {
    await runtime?.close().catch(() => undefined);
    if (tempDir !== '') rmSync(tempDir, { recursive: true, force: true });
    if (createdTempDb && adminUrl !== undefined) {
      const admin = new pg.Client({
        connectionString: adminUrl,
        application_name: 'odontocrm-paas-test-cleanup',
      });
      try {
        await admin.connect();
        await admin.query('drop database if exists "odonto_paas_prueba" with (force)');
      } finally {
        await admin.end().catch(() => undefined);
      }
    }
  });

  it('expone /health y /ready, bloquea /internal/* en el borde y sirve la SPA con headers Helmet', async () => {
    const app = runtime.publicApp!;
    expect(app).not.toBeNull();

    const health = await app.inject({ method: 'GET', url: '/health' });
    expect(health.statusCode).toBe(200);

    const ready = await app.inject({ method: 'GET', url: '/ready' });
    expect(ready.statusCode).toBe(200);

    const internalBlocked = await app.inject({
      method: 'GET',
      url: '/internal/v1/identity/letterhead',
    });
    expect(internalBlocked.statusCode).toBe(404);

    const spaRes = await app.inject({ method: 'GET', url: '/agenda' });
    expect(spaRes.statusCode).toBe(200);
    expect(spaRes.body).toContain('SPA OK');
    expect(spaRes.headers['x-content-type-options']).toBe('nosniff');
    expect(spaRes.headers['x-frame-options']).toBe('SAMEORIGIN');
  });

  it('completa login, refresh, cambio de clave, health detallado (9 servicios), pacientes/auditoría y SSE', async () => {
    const app = runtime.publicApp!;

    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { username: 'admin', password: ADMIN_PASS },
    });
    expect(loginRes.statusCode).toBe(200);
    const loginBody = loginRes.json<{ accessToken: string }>();
    const refreshCookie = loginRes.cookies.find((c) => c.name === REFRESH_COOKIE_NAME);
    expect(refreshCookie?.value).toBeTruthy();

    // Cambio obligatorio de contraseña temporal.
    const newPass = 'nueva-clave-admin-2026';
    const changeRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/password/change',
      headers: { authorization: `Bearer ${loginBody.accessToken}` },
      payload: {
        currentPassword: ADMIN_PASS,
        newPassword: newPass,
        repeatPassword: newPass,
      },
    });
    expect(changeRes.statusCode).toBe(200);

    // Nuevo login tras cambiar la contraseña + rotación de refresh.
    const login2 = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { username: 'admin', password: newPass },
    });
    expect(login2.statusCode).toBe(200);
    const cookie2 = login2.cookies.find((c) => c.name === REFRESH_COOKIE_NAME)!;

    const refreshRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/refresh',
      cookies: { [REFRESH_COOKIE_NAME]: cookie2.value },
    });
    expect(refreshRes.statusCode).toBe(200);
    const token = refreshRes.json<{ accessToken: string }>().accessToken;

    // Tablero consolidado de salud: los 9 módulos en línea.
    const detailed = await app.inject({
      method: 'GET',
      url: '/api/v1/system/health/detailed',
      headers: { authorization: `Bearer ${token}` },
    });
    expect(detailed.statusCode).toBe(200);
    const report = detailed.json<SystemHealthReport>();
    expect(report.services).toHaveLength(9);
    expect(report.totals.ok).toBe(9);
    expect(report.totals.unreachable).toBe(0);

    // Alta de paciente + solicitud de cita + verificación outbox -> PgBoss -> auditoría.
    const patientRes = await app.inject({
      method: 'POST',
      url: '/api/v1/patients',
      headers: { authorization: `Bearer ${token}` },
      payload: {
        docType: 'V',
        docNumber: '12345678',
        fullName: 'Paciente Prueba PaaS',
        birthDate: '1990-05-10',
        sex: 'F',
        phone: '+584141234567',
      },
    });
    expect(patientRes.statusCode).toBe(201);
    const patient = patientRes.json<{ id: string }>();

    const requestRes = await app.inject({
      method: 'POST',
      url: '/api/v1/requests',
      headers: { authorization: `Bearer ${token}` },
      payload: {
        patientId: patient.id,
        patientName: 'Paciente Prueba PaaS',
        reason: 'Control preventivo de prueba',
      },
    });
    expect(requestRes.statusCode).toBe(201);

    let auditFound = false;
    for (let attempt = 0; attempt < 20; attempt++) {
      const auditRes = await app.inject({
        method: 'GET',
        url: '/api/v1/audit/events?pageSize=20',
        headers: { authorization: `Bearer ${token}` },
      });
      expect(auditRes.statusCode).toBe(200);
      const body = auditRes.json<{ items: Array<{ entityId?: string | null; action?: string }> }>();
      if (body.items.some((ev) => ev.entityId === patient.id)) {
        auditFound = true;
        break;
      }
      await new Promise((r) => setTimeout(r, 150));
    }
    expect(auditFound).toBe(true);

    // Flujo SSE de personal por HTTP real (AbortController para cerrar rápido).
    const controller = new AbortController();
    const sseRes = await fetch(`${runtime.publicUrl!}/api/v1/screens/staff/stream`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    });
    expect(sseRes.status).toBe(200);
    expect(sseRes.headers.get('content-type')).toContain('text/event-stream');
    const reader = sseRes.body!.getReader();
    const firstChunk = await reader.read();
    const decoded = new TextDecoder().decode(firstChunk.value);
    expect(decoded).toContain('event: staff');
    controller.abort();
    await reader.cancel().catch(() => undefined);
  });
});

function joinPath(...parts: string[]): string {
  return resolve(...parts);
}
