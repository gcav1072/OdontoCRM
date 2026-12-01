import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import {
  createServer as createHttpServer,
  type IncomingMessage,
  type ServerResponse,
} from 'node:http';
import type { AddressInfo } from 'node:net';

import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import fastifyStatic from '@fastify/static';
import { loadBillingConfig } from '@odontocrm/billing/config';
import { createBillingDatabase } from '@odontocrm/billing/db';
import { createBillingModule } from '@odontocrm/billing/module';
import { loadClinicalConfig } from '@odontocrm/clinical/config';
import { createClinicalDatabase } from '@odontocrm/clinical/db';
import { createClinicalModule } from '@odontocrm/clinical/module';
import type {
  HealthCheckResult,
  HealthStatus,
  SystemHealthReport,
  SystemHealthService,
} from '@odontocrm/contracts';
import { createBoss, ensureConsumerQueues, startBoss, stopBoss } from '@odontocrm/db';
import {
  buildSystemMeta,
  origenesPermitidos,
  registerAuthGuard,
  requireAdmin,
} from '@odontocrm/gateway/edge';
import { loadIdentityConfig } from '@odontocrm/identity/config';
import { createIdentityDatabase } from '@odontocrm/identity/db';
import { createIdentityModule } from '@odontocrm/identity/module';
import {
  buildServer,
  evaluateHealthChecks,
  isProduction,
  loadPrivateKeyFromEnvOrPath,
  loadPublicKey,
  loadPublicKeyFromEnvOrPath,
  NotFoundError,
  type HealthCheck,
  type PublicKey,
} from '@odontocrm/kernel';
import { loadNotificationsConfig } from '@odontocrm/notifications/config';
import { createNotificationsDatabase } from '@odontocrm/notifications/db';
import { createNotificationsModule } from '@odontocrm/notifications/module';
import { loadOdontogramConfig } from '@odontocrm/odontogram/config';
import { createOdontogramDatabase } from '@odontocrm/odontogram/db';
import { createOdontogramModule } from '@odontocrm/odontogram/module';
import { loadPatientsConfig } from '@odontocrm/patients/config';
import { createPatientsDatabase } from '@odontocrm/patients/db';
import { createPatientsModule } from '@odontocrm/patients/module';
import { createSharedChromiumBrowser } from '@odontocrm/pdf';
import { loadReportingConfig } from '@odontocrm/reporting/config';
import { createReportingDatabase } from '@odontocrm/reporting/db';
import { createReportingModule } from '@odontocrm/reporting/module';
import { loadSchedulingConfig } from '@odontocrm/scheduling/config';
import { createSchedulingDatabase } from '@odontocrm/scheduling/db';
import { createSchedulingModule } from '@odontocrm/scheduling/module';
import { loadScreensConfig } from '@odontocrm/screens/config';
import { createScreensDatabase } from '@odontocrm/screens/db';
import { createScreensModule } from '@odontocrm/screens/module';
import { createBlobStoreFromEnv, parseEncryptionKey, type S3ClientLike } from '@odontocrm/storage';
import type { FastifyInstance } from 'fastify';

import {
  effectiveCookieSecure,
  effectiveTelegramTransport,
  effectiveWebOrigin,
  paasJwtKeyPaths,
  paasLicensePublicKeyPath,
  paasStorageDir,
  paasWebDistDir,
  type PaasConfig,
} from './config.js';

export interface CreatePaasRuntimeOptions {
  config: PaasConfig;
  /** Sobrescribe la ruta del dist de la SPA (útil en pruebas). */
  webDistDir?: string | undefined;
  /** Cliente S3 inyectable para pruebas sin red. */
  s3Client?: S3ClientLike | undefined;
  /** Puerto público (por defecto `config.PORT`; `0` en pruebas). */
  port?: number | undefined;
  /** Host público (por defecto `config.HOST`). */
  host?: string | undefined;
}

export interface PaasRuntime {
  publicApp: FastifyInstance | null;
  internalApp: FastifyInstance;
  publicUrl: string | null;
  internalUrl: string;
  close: () => Promise<void>;
}

const SYSTEM_HEALTH_PATH = '/api/v1/system/health/detailed';

const buildServiceEnv = (
  config: PaasConfig,
  internalBaseUrl: string,
  internalSecret: string,
): Record<string, string | undefined> => {
  const telegramTransportMode = effectiveTelegramTransport(config);
  const telegramWebhookUrl =
    config.TELEGRAM_WEBHOOK_URL ??
    (config.PUBLIC_APP_URL === undefined
      ? undefined
      : new URL('/api/v1/notifications/webhook/telegram', config.PUBLIC_APP_URL).toString());

  const env: Record<string, string | undefined> = {
    NODE_ENV: config.NODE_ENV,
    LOG_LEVEL: config.LOG_LEVEL,
    LOG_PRETTY: config.LOG_PRETTY ? 'true' : 'false',
    TZ: config.TZ,
    TEST_MODE: config.TEST_MODE ? 'true' : 'false',
    ALLOW_TEST_MODE: config.ALLOW_TEST_MODE ? 'true' : 'false',
    SERVICE_VERSION: config.SERVICE_VERSION,
    DATABASE_URL: config.DATABASE_URL,
    EVENTS_DATABASE_URL: config.EVENTS_DATABASE_URL ?? config.DATABASE_URL,
    DATABASE_POOL_MAX: String(config.DB_POOL_MAX_PER_MODULE),
    INTERNAL_SERVICE_SECRET: internalSecret,
    WEB_ORIGIN: effectiveWebOrigin(config),
    PUBLIC_APP_URL: config.PUBLIC_APP_URL ?? effectiveWebOrigin(config),
    COOKIE_SECURE: effectiveCookieSecure(config) ? 'true' : 'false',
    COOKIE_DOMAIN: config.COOKIE_DOMAIN,
    STORAGE_ENCRYPTION_KEY: config.STORAGE_ENCRYPTION_KEY,
    MAX_FILE_BYTES: String(config.MAX_FILE_BYTES),
    PDF_CHROMIUM_PATH: config.PDF_CHROMIUM_PATH,
    PDF_TIMEOUT_MS: String(config.PDF_TIMEOUT_MS),
    REPORTING_REFRESH_HOUR: String(config.REPORTING_REFRESH_HOUR),
    DEFAULT_APPOINTMENT_MINUTES: String(config.DEFAULT_APPOINTMENT_MINUTES),
    NO_SHOW_GRACE_MINUTES: String(config.NO_SHOW_GRACE_MINUTES),
    CHAIR_LABEL: config.CHAIR_LABEL,
    SCREEN_CALLS_SHOWN: String(config.SCREEN_CALLS_SHOWN),
    SCREEN_CALL_TTL_SECONDS: String(config.SCREEN_CALL_TTL_SECONDS),
    SCREEN_KEEPALIVE_SECONDS: String(config.SCREEN_KEEPALIVE_SECONDS),
    TELEGRAM_MODE: config.TELEGRAM_MODE,
    TELEGRAM_TRANSPORT: telegramTransportMode,
    TELEGRAM_BOT_TOKEN: config.TELEGRAM_BOT_TOKEN,
    TELEGRAM_BOT_USERNAME: config.TELEGRAM_BOT_USERNAME,
    TELEGRAM_WEBHOOK_URL: telegramWebhookUrl,
    TELEGRAM_WEBHOOK_SECRET: config.TELEGRAM_WEBHOOK_SECRET,
    TELEGRAM_API_BASE: config.TELEGRAM_API_BASE,
    TELEGRAM_POLL_TIMEOUT_SECONDS:
      config.TELEGRAM_POLL_TIMEOUT_SECONDS === undefined
        ? undefined
        : String(config.TELEGRAM_POLL_TIMEOUT_SECONDS),
    ADMIN_TELEGRAM_BOT_TOKEN: config.ADMIN_TELEGRAM_BOT_TOKEN,
    ADMIN_TELEGRAM_CHAT_ID: config.ADMIN_TELEGRAM_CHAT_ID,
    QUEUE_INTERVAL_MS:
      config.QUEUE_INTERVAL_MS === undefined ? undefined : String(config.QUEUE_INTERVAL_MS),
    QUEUE_BATCH_SIZE:
      config.QUEUE_BATCH_SIZE === undefined ? undefined : String(config.QUEUE_BATCH_SIZE),
    REMINDERS_INTERVAL_MS:
      config.REMINDERS_INTERVAL_MS === undefined ? undefined : String(config.REMINDERS_INTERVAL_MS),
    WHATSAPP_ENABLED:
      config.WHATSAPP_ENABLED === undefined
        ? undefined
        : config.WHATSAPP_ENABLED
          ? 'true'
          : 'false',
    WHATSAPP_PROVIDER: config.WHATSAPP_PROVIDER,
    WHATSAPP_SESSION_ID: config.WHATSAPP_SESSION_ID,
    WHATSAPP_DEFAULT_COUNTRY_CODE: config.WHATSAPP_DEFAULT_COUNTRY_CODE,
    WHATSAPP_SEND_MIN_INTERVAL_MS:
      config.WHATSAPP_SEND_MIN_INTERVAL_MS === undefined
        ? undefined
        : String(config.WHATSAPP_SEND_MIN_INTERVAL_MS),
    WHATSAPP_SEND_MAX_INTERVAL_MS:
      config.WHATSAPP_SEND_MAX_INTERVAL_MS === undefined
        ? undefined
        : String(config.WHATSAPP_SEND_MAX_INTERVAL_MS),
    WHATSAPP_DAILY_SEND_CAP:
      config.WHATSAPP_DAILY_SEND_CAP === undefined
        ? undefined
        : String(config.WHATSAPP_DAILY_SEND_CAP),
    WHATSAPP_TYPING:
      config.WHATSAPP_TYPING === undefined ? undefined : config.WHATSAPP_TYPING ? 'true' : 'false',
    WHATSAPP_RECONNECT_MAX_DELAY_MS:
      config.WHATSAPP_RECONNECT_MAX_DELAY_MS === undefined
        ? undefined
        : String(config.WHATSAPP_RECONNECT_MAX_DELAY_MS),
    WHATSAPP_ALERT_AFTER_MINUTES:
      config.WHATSAPP_ALERT_AFTER_MINUTES === undefined
        ? undefined
        : String(config.WHATSAPP_ALERT_AFTER_MINUTES),
    WHATSAPP_LOG_LEVEL: config.WHATSAPP_LOG_LEVEL,
    WHATSAPP_TOKEN: config.WHATSAPP_TOKEN,
    WHATSAPP_PHONE_ID: config.WHATSAPP_PHONE_ID,
    WHATSAPP_VERIFY_TOKEN: config.WHATSAPP_VERIFY_TOKEN,
    WHATSAPP_APP_SECRET: config.WHATSAPP_APP_SECRET,
    WHATSAPP_API_BASE: config.WHATSAPP_API_BASE,
    IDENTITY_URL: internalBaseUrl,
    PATIENTS_URL: internalBaseUrl,
    SCHEDULING_URL: internalBaseUrl,
    NOTIFICATIONS_URL: internalBaseUrl,
    CLINICAL_URL: internalBaseUrl,
    ODONTOGRAM_URL: internalBaseUrl,
    SCREENS_URL: internalBaseUrl,
    REPORTING_URL: internalBaseUrl,
    BILLING_URL: internalBaseUrl,
  };

  return env;
};

const loadLicensePublicKeyOptional = async (path: string): Promise<PublicKey | null> => {
  if (!existsSync(path)) return null;
  try {
    return await loadPublicKey(path);
  } catch {
    return null;
  }
};

const moduleHealthStatus = (checks: readonly HealthCheckResult[]): HealthStatus =>
  checks.some((check) => check.status === 'error') ? 'error' : 'ok';

/**
 * Arranca el monolito modular PaaS:
 *  - servidor interno loopback (`127.0.0.1:0`) con todas las rutas `/internal/v1/*`,
 *  - servidor público (`0.0.0.0:$PORT`) con seguridad, JWT, SPA y rutas `/api/v1/*`,
 *  - los 9 módulos compartiendo 1 base multi-esquema, 1 `PgBoss`, 1 DLQ watcher y 1 Chromium.
 */
export const createPaasRuntime = async (
  options: CreatePaasRuntimeOptions,
): Promise<PaasRuntime> => {
  const { config } = options;
  const production = isProduction(config);

  if (production && parseEncryptionKey(config.STORAGE_ENCRYPTION_KEY) === undefined) {
    throw new Error(
      'En producción (PaaS) es obligatorio definir STORAGE_ENCRYPTION_KEY (32 bytes en base64url).',
    );
  }

  const keyPaths = paasJwtKeyPaths(config);
  const [privateKey, publicKey, licensePublicKey] = await Promise.all([
    loadPrivateKeyFromEnvOrPath({ pem: config.JWT_PRIVATE_KEY_PEM, path: keyPaths.privateKeyPath }),
    loadPublicKeyFromEnvOrPath({ pem: config.JWT_PUBLIC_KEY_PEM, path: keyPaths.publicKeyPath }),
    loadLicensePublicKeyOptional(paasLicensePublicKeyPath(config)),
  ]);

  // Pre-enlazamos un puerto loopback efímero para que los clientes HTTP internos conozcan su URL
  // antes de construir los módulos y antes de llamar a `internalApp.ready()`.
  let internalDispatch: ((req: IncomingMessage, res: ServerResponse) => void) | null = null;
  const internalHttpServer = createHttpServer((req, res) => {
    if (internalDispatch === null) {
      res.statusCode = 503;
      res.end('Internal server initializing');
      return;
    }
    internalDispatch(req, res);
  });
  await new Promise<void>((resolveListen, rejectListen) => {
    internalHttpServer.once('error', rejectListen);
    internalHttpServer.listen(0, '127.0.0.1', () => {
      internalHttpServer.removeListener('error', rejectListen);
      resolveListen();
    });
  });
  const internalAddress = internalHttpServer.address() as AddressInfo;
  const internalUrl = `http://127.0.0.1:${String(internalAddress.port)}`;

  const internalSecret = config.INTERNAL_SERVICE_SECRET ?? randomBytes(32).toString('base64url');
  const serviceEnv = buildServiceEnv(config, internalUrl, internalSecret);

  const dbOpts = {
    sslMode: config.DATABASE_SSL,
    sslRejectUnauthorized: config.DATABASE_SSL_REJECT_UNAUTHORIZED,
  };

  const sharedBrowser = createSharedChromiumBrowser({
    executablePath: config.PDF_CHROMIUM_PATH,
    idleCloseMs: config.PDF_IDLE_CLOSE_MS,
  });

  let boss: ReturnType<typeof createBoss> | null = null;
  let internalApp: FastifyInstance | null = null;
  let publicApp: FastifyInstance | null = null;
  let publicUrl: string | null = null;
  let stopModules: () => Promise<void> = async () => undefined;
  let closed = false;

  const close = async (): Promise<void> => {
    if (closed) return;
    closed = true;

    await stopModules().catch(() => undefined);
    if (publicApp !== null) {
      await publicApp.close().catch(() => undefined);
    }
    if (internalApp !== null) {
      await internalApp.close().catch(() => undefined);
    } else if (internalHttpServer.listening) {
      await new Promise<void>((resolveClose) => {
        internalHttpServer.close(() => resolveClose());
      }).catch(() => undefined);
    }
    await sharedBrowser.close().catch(() => undefined);
    if (boss !== null) {
      await stopBoss(boss).catch(() => undefined);
    }
  };

  try {
    boss = createBoss({
      connectionString: config.EVENTS_DATABASE_URL ?? config.DATABASE_URL,
      maxConnections: config.EVENTS_POOL_MAX,
      applicationName: 'odontocrm-paas-events',
      ...dbOpts,
    });
    await startBoss(boss);
    await ensureConsumerQueues(boss);

    const storageEnv = (namespace: string) => ({
      NODE_ENV: config.NODE_ENV,
      STORAGE_DRIVER: config.STORAGE_DRIVER,
      STORAGE_DIR: paasStorageDir(config, namespace),
      STORAGE_ENCRYPTION_KEY: config.STORAGE_ENCRYPTION_KEY,
      S3_ENDPOINT: config.S3_ENDPOINT,
      S3_BUCKET: config.S3_BUCKET,
      S3_REGION: config.S3_REGION,
      S3_ACCESS_KEY_ID: config.S3_ACCESS_KEY_ID,
      S3_SECRET_ACCESS_KEY: config.S3_SECRET_ACCESS_KEY,
      S3_PREFIX: config.S3_PREFIX,
      S3_FORCE_PATH_STYLE:
        config.S3_FORCE_PATH_STYLE === undefined
          ? undefined
          : config.S3_FORCE_PATH_STYLE
            ? 'true'
            : 'false',
    });

    const identityConfig = loadIdentityConfig({
      ...serviceEnv,
      STORAGE_DIR: paasStorageDir(config, 'patients'),
    });
    const patientsConfig = loadPatientsConfig({
      ...serviceEnv,
      STORAGE_DIR: paasStorageDir(config, 'patients'),
    });
    const schedulingConfig = loadSchedulingConfig(serviceEnv);
    const notificationsConfig = loadNotificationsConfig(serviceEnv);
    const screensConfig = loadScreensConfig(serviceEnv);
    const clinicalConfig = loadClinicalConfig({
      ...serviceEnv,
      STORAGE_DIR: paasStorageDir(config, 'clinical'),
    });
    const odontogramConfig = loadOdontogramConfig(serviceEnv);
    const reportingConfig = loadReportingConfig(serviceEnv);
    const billingConfig = loadBillingConfig({
      ...serviceEnv,
      STORAGE_DIR: paasStorageDir(config, 'billing'),
    });

    const identityDb = createIdentityDatabase(identityConfig, {
      ...dbOpts,
      pgSchema: 'odonto_identity',
    });
    const patientsDb = createPatientsDatabase(patientsConfig, {
      ...dbOpts,
      pgSchema: 'odonto_patients',
    });
    const schedulingDb = createSchedulingDatabase(schedulingConfig, {
      ...dbOpts,
      pgSchema: 'odonto_scheduling',
    });
    const notificationsDb = createNotificationsDatabase(notificationsConfig, {
      ...dbOpts,
      pgSchema: 'odonto_notifications',
    });
    const screensDb = createScreensDatabase(screensConfig, {
      ...dbOpts,
      pgSchema: 'odonto_screens',
    });
    const clinicalDb = createClinicalDatabase(clinicalConfig, {
      ...dbOpts,
      pgSchema: 'odonto_clinical',
    });
    const odontogramDb = createOdontogramDatabase(odontogramConfig, {
      ...dbOpts,
      pgSchema: 'odonto_odontogram',
    });
    const reportingDb = createReportingDatabase(reportingConfig, {
      ...dbOpts,
      pgSchema: 'odonto_reporting',
    });
    const billingDb = createBillingDatabase(billingConfig, {
      ...dbOpts,
      pgSchema: 'odonto_billing',
    });

    const identityBlobStore = createBlobStoreFromEnv(storageEnv('identity'), {
      namespace: 'identity',
      fallbackRootDir: paasStorageDir(config, 'patients'),
      s3Client: options.s3Client,
    });
    const patientsBlobStore = createBlobStoreFromEnv(storageEnv('patients'), {
      namespace: 'patients',
      fallbackRootDir: paasStorageDir(config, 'patients'),
      s3Client: options.s3Client,
    });
    const clinicalBlobStore = createBlobStoreFromEnv(storageEnv('clinical'), {
      namespace: 'clinical',
      fallbackRootDir: paasStorageDir(config, 'clinical'),
      s3Client: options.s3Client,
    });
    const billingBlobStore = createBlobStoreFromEnv(storageEnv('billing'), {
      namespace: 'billing',
      fallbackRootDir: paasStorageDir(config, 'billing'),
      s3Client: options.s3Client,
    });

    const identityModule = createIdentityModule({
      config: identityConfig,
      database: identityDb,
      privateKey,
      blobStore: identityBlobStore,
      licensePublicKey,
      boss,
      runDeadLetterWatcher: false,
    });
    const patientsModule = createPatientsModule({
      config: patientsConfig,
      database: patientsDb,
      blobStore: patientsBlobStore,
      boss,
      runDeadLetterWatcher: false,
    });
    const schedulingModule = createSchedulingModule({
      config: schedulingConfig,
      database: schedulingDb,
      boss,
      identityRefreshMs: config.IDENTITY_REFRESH_MS,
    });
    const notificationsModule = createNotificationsModule({
      config: notificationsConfig,
      database: notificationsDb,
      boss,
      runDeadLetterWatcher: config.PAAS_MODE !== 'web',
      identityRefreshMs: config.IDENTITY_REFRESH_MS,
      useWhatsappAdvisoryLock: config.PAAS_MODE !== 'web',
      ...dbOpts,
    });
    const screensModule = createScreensModule({
      config: screensConfig,
      database: screensDb,
      boss,
      runDeadLetterWatcher: false,
      identityRefreshMs: config.IDENTITY_REFRESH_MS,
    });
    const clinicalModule = createClinicalModule({
      config: clinicalConfig,
      database: clinicalDb,
      blobStore: clinicalBlobStore,
      boss,
      sharedBrowser,
    });
    const odontogramModule = createOdontogramModule({
      config: odontogramConfig,
      database: odontogramDb,
      boss,
    });
    const reportingModule = createReportingModule({
      config: reportingConfig,
      database: reportingDb,
      boss,
      sharedBrowser,
      runDeadLetterWatcher: false,
    });
    const billingModule = createBillingModule({
      config: billingConfig,
      database: billingDb,
      blobStore: billingBlobStore,
      boss,
      sharedBrowser,
      runDeadLetterWatcher: false,
    });

    const modules = [
      identityModule,
      patientsModule,
      schedulingModule,
      notificationsModule,
      screensModule,
      clinicalModule,
      odontogramModule,
      reportingModule,
      billingModule,
    ] as const;

    stopModules = async (): Promise<void> => {
      for (const mod of [...modules].reverse()) {
        await mod.stop().catch(() => undefined);
      }
    };

    // Servidor interno loopback: recibe únicamente peticiones entre módulos en 127.0.0.1.
    internalApp = buildServer({
      service: 'paas-internal',
      version: config.SERVICE_VERSION,
      logLevel: config.LOG_LEVEL,
      prettyLogs: config.LOG_PRETTY,
      production,
      trustProxy: false,
      serverFactory: (handler) => {
        internalDispatch = handler;
        return internalHttpServer;
      },
    });

    for (const mod of modules) {
      await internalApp.register(async (scope) => {
        await mod.registerInternal(scope);
      });
    }
    await internalApp.ready();

    // Servidor público (SPA + Gateway + APIs).

    if (config.PAAS_MODE !== 'worker') {
      const aggregateChecks: HealthCheck[] = [
        {
          name: 'database',
          run: async () => {
            await identityDb.pool.query('select 1');
          },
        },
        {
          name: 'identity_outbox',
          run: async () => {
            const outboxCheck = identityModule.checks.find((c) => c.name === 'outbox');
            if (outboxCheck !== undefined) return await outboxCheck.run();
            return undefined;
          },
        },
      ];

      publicApp = buildServer({
        service: 'odontocrm',
        version: config.SERVICE_VERSION,
        logLevel: config.LOG_LEVEL,
        prettyLogs: config.LOG_PRETTY,
        production,
        trustProxy: config.TRUST_PROXY,
        checks: aggregateChecks,
      });

      await publicApp.register(helmet, {
        hsts: production ? { maxAge: 15_552_000, includeSubDomains: true } : false,
        contentSecurityPolicy: {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            fontSrc: ["'self'", 'data:'],
            imgSrc: ["'self'", 'data:', 'blob:'],
            connectSrc: ["'self'"],
            frameSrc: ["'self'", 'blob:'],
            objectSrc: ["'none'"],
            baseUri: ["'self'"],
            formAction: ["'self'"],
            frameAncestors: ["'self'"],
          },
        },
        crossOriginEmbedderPolicy: false,
      });

      await publicApp.register(cors, {
        origin: origenesPermitidos(effectiveWebOrigin(config)),
        credentials: true,
        methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      });

      await publicApp.register(rateLimit, {
        max: 600,
        timeWindow: '1 minute',
      });

      // Blindaje explícito: nunca exponer rutas `/internal/*` por el borde público.
      publicApp.addHook('onRequest', async (request) => {
        if (request.url.startsWith('/internal/')) {
          throw new NotFoundError('Ruta no encontrada');
        }
      });

      // Montamos el alcance completo de la API bajo la guardia exacta del gateway.
      await publicApp.register(async (apiScope) => {
        registerAuthGuard(apiScope, publicKey);

        apiScope.get('/api/v1/meta', async () =>
          buildSystemMeta({
            NODE_ENV: config.NODE_ENV,
            TEST_MODE: config.TEST_MODE,
            ALLOW_TEST_MODE: config.ALLOW_TEST_MODE,
            SERVICE_VERSION: config.SERVICE_VERSION,
          }),
        );

        apiScope.get(SYSTEM_HEALTH_PATH, { preHandler: requireAdmin }, async () => {
          const started = performance.now();
          const servicesReport: SystemHealthService[] = await Promise.all(
            modules.map(async (mod): Promise<SystemHealthService> => {
              const t0 = performance.now();
              const checks = await evaluateHealthChecks(mod.checks, production);
              return {
                name: mod.name,
                url: `in-process://odonto_${mod.name}`,
                reachable: true,
                status: moduleHealthStatus(checks),
                version: config.SERVICE_VERSION,
                uptimeSeconds: Math.round(process.uptime()),
                latencyMs: Math.round(performance.now() - t0),
                checks,
                error: null,
              };
            }),
          );

          const conOutboxAtrasado = servicesReport.filter((servicio) => {
            const outbox = servicio.checks.find((check) => check.name === 'outbox');
            const pendientes = outbox?.details?.['pendientes'];
            return outbox?.status === 'error' || (typeof pendientes === 'number' && pendientes > 0);
          }).length;

          const latencias = servicesReport.map((s) => s.latencyMs);
          const totals: SystemHealthReport['totals'] = {
            ok: servicesReport.filter((s) => s.reachable && s.status !== 'error').length,
            error: servicesReport.filter((s) => s.reachable && s.status === 'error').length,
            unreachable: 0,
            conOutboxAtrasado,
            latenciaMediaMs:
              latencias.length === 0
                ? Math.round(performance.now() - started)
                : Math.round(latencias.reduce((a, b) => a + b, 0) / latencias.length),
          };

          const gatewayStatus: HealthStatus =
            totals.error === 0 ? 'ok' : totals.ok === 0 ? 'error' : 'degraded';

          return {
            gateway: {
              service: 'odontocrm-paas',
              version: config.SERVICE_VERSION,
              status: gatewayStatus,
              uptimeSeconds: Math.round(process.uptime()),
              timestamp: new Date().toISOString(),
            },
            services: servicesReport,
            totals,
            checkedAt: new Date().toISOString(),
          } satisfies SystemHealthReport;
        });

        // Límites estrictos en endpoints públicos sensibles expuestos a Internet.
        apiScope.addHook('onRoute', (routeOptions) => {
          if (
            routeOptions.url === '/api/v1/auth/login' ||
            routeOptions.url === '/api/v1/auth/device' ||
            routeOptions.url.startsWith('/api/v1/clinical/verify')
          ) {
            routeOptions.config = {
              ...routeOptions.config,
              rateLimit: { max: 20, timeWindow: '1 minute' },
            };
          }
        });

        for (const mod of modules) {
          await apiScope.register(async (scope) => {
            await mod.registerPublic(scope);
          });
        }
      });

      // SPA estática en el mismo origen (`apps/web/dist`), si existe.
      const webDir = options.webDistDir ?? paasWebDistDir(config);
      if (existsSync(`${webDir}/index.html`)) {
        await publicApp.register(fastifyStatic, {
          root: webDir,
          wildcard: false,
          setHeaders: (res, filePath) => {
            if (filePath.includes('/assets/') || filePath.includes('\\assets\\')) {
              res.setHeader('Cache-Control', 'public, max-age=2592000, immutable');
            }
          },
        });

        publicApp.get('/*', (request, reply) => {
          const isApiOrProbe =
            request.url.startsWith('/api/') ||
            request.url.startsWith('/internal/') ||
            request.url === '/health' ||
            request.url === '/ready';
          if (!isApiOrProbe) {
            return reply.sendFile('index.html');
          }
          throw new NotFoundError(`Ruta no encontrada: ${request.method} ${request.url}`);
        });
      }

      const listenHost = options.host ?? config.HOST;
      const listenPort = options.port ?? config.PORT;
      publicUrl = await publicApp.listen({ host: listenHost, port: listenPort });
    }

    if (config.PAAS_MODE !== 'web') {
      const logger = (publicApp ?? internalApp).log;
      for (const mod of modules) {
        await mod.startBackground(logger);
      }
    }

    return {
      publicApp,
      internalApp,
      publicUrl,
      internalUrl,
      close,
    };
  } catch (error) {
    await close();
    throw error;
  }
};
