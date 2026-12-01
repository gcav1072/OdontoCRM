import { baseEnvSchema, loadConfig } from '@odontocrm/kernel';
import { dirname, isAbsolute, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

/** Raíz del repositorio (resuelve tanto desde `src/` como desde `dist/`). */
export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');

export const resolveFromRepoRoot = (path: string): string =>
  isAbsolute(path) ? path : resolve(REPO_ROOT, path);

const optionalNonEmpty = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
  z.string().min(1).optional(),
);

const optionalUrl = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
  z.string().url().optional(),
);

const optionalFlag = z
  .enum(['true', 'false'])
  .optional()
  .transform((value) => (value === undefined ? undefined : value === 'true'));

/**
 * Configuración del monolito modular PaaS (`apps/paas`).
 *
 * Nota: no se usan valores por defecto `./...` en el esquema Zod para mantener
 * compatibilidad con `npm run fedora:check`; las rutas relativas se resuelven en
 * los helpers de abajo respecto a `REPO_ROOT`.
 */
export const paasEnvSchema = baseEnvSchema.extend({
  SERVICE_VERSION: z.string().min(1).default('1.2.2'),
  HOST: z.string().min(1).default('0.0.0.0'),
  PORT: z.coerce.number().int().min(1).max(65_535).default(8090),
  PAAS_MODE: z.enum(['all', 'web', 'worker']).default('all'),

  DATABASE_URL: z.string().min(1),
  EVENTS_DATABASE_URL: optionalNonEmpty,
  DATABASE_SSL: z.enum(['auto', 'require', 'disable']).default('auto'),
  DATABASE_SSL_REJECT_UNAUTHORIZED: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  DB_POOL_MAX_PER_MODULE: z.coerce.number().int().min(1).max(20).default(3),
  EVENTS_POOL_MAX: z.coerce.number().int().min(1).max(20).default(3),

  TRUST_PROXY: z
    .enum(['true', 'false'])
    .default('true')
    .transform((value) => value === 'true'),
  PUBLIC_APP_URL: optionalUrl,
  WEB_ORIGIN: optionalNonEmpty,
  SERVE_WEB_DIR: optionalNonEmpty,

  JWT_PRIVATE_KEY_PEM: optionalNonEmpty,
  JWT_PUBLIC_KEY_PEM: optionalNonEmpty,
  JWT_PRIVATE_KEY_PATH: optionalNonEmpty,
  JWT_PUBLIC_KEY_PATH: optionalNonEmpty,
  LICENSE_PUBLIC_KEY_PATH: optionalNonEmpty,

  INTERNAL_SERVICE_SECRET: z.string().min(16).optional(),
  COOKIE_SECURE: optionalFlag,
  COOKIE_DOMAIN: optionalNonEmpty,

  STORAGE_DRIVER: z.enum(['disk', 's3']).default('disk'),
  STORAGE_DIR: optionalNonEmpty,
  STORAGE_ENCRYPTION_KEY: optionalNonEmpty,
  S3_ENDPOINT: optionalNonEmpty,
  S3_BUCKET: optionalNonEmpty,
  S3_REGION: optionalNonEmpty,
  S3_ACCESS_KEY_ID: optionalNonEmpty,
  S3_SECRET_ACCESS_KEY: optionalNonEmpty,
  S3_PREFIX: optionalNonEmpty,
  S3_FORCE_PATH_STYLE: optionalFlag,

  PDF_CHROMIUM_PATH: optionalNonEmpty,
  PDF_TIMEOUT_MS: z.coerce.number().int().min(1_000).max(120_000).default(30_000),
  PDF_IDLE_CLOSE_MS: z.coerce.number().int().min(0).max(3_600_000).default(120_000),

  IDENTITY_REFRESH_MS: z.coerce.number().int().min(1_000).max(300_000).default(30_000),

  MAX_FILE_BYTES: z.coerce
    .number()
    .int()
    .min(1024)
    .default(20 * 1024 * 1024),
  REPORTING_REFRESH_HOUR: z.coerce.number().int().min(0).max(23).default(3),
  DEFAULT_APPOINTMENT_MINUTES: z.coerce.number().int().min(5).max(240).default(30),
  NO_SHOW_GRACE_MINUTES: z.coerce.number().int().min(0).max(240).default(15),
  CHAIR_LABEL: z.string().min(1).default('Consultorio 1'),
  SCREEN_CALLS_SHOWN: z.coerce.number().int().min(1).max(10).default(3),
  SCREEN_CALL_TTL_SECONDS: z.coerce.number().int().min(10).max(3600).default(120),
  SCREEN_KEEPALIVE_SECONDS: z.coerce.number().int().min(5).max(120).default(20),

  TELEGRAM_MODE: z.enum(['auto', 'real', 'simulado']).default('auto'),
  TELEGRAM_TRANSPORT: z.enum(['polling', 'webhook']).optional(),
  TELEGRAM_BOT_TOKEN: optionalNonEmpty,
  TELEGRAM_BOT_USERNAME: optionalNonEmpty,
  TELEGRAM_WEBHOOK_URL: optionalUrl,
  TELEGRAM_WEBHOOK_SECRET: optionalNonEmpty,
  TELEGRAM_API_BASE: optionalNonEmpty,
  TELEGRAM_POLL_TIMEOUT_SECONDS: z.coerce.number().int().min(0).max(50).optional(),
  ADMIN_TELEGRAM_BOT_TOKEN: optionalNonEmpty,
  ADMIN_TELEGRAM_CHAT_ID: optionalNonEmpty,

  QUEUE_INTERVAL_MS: z.coerce.number().int().min(250).max(60_000).optional(),
  QUEUE_BATCH_SIZE: z.coerce.number().int().min(1).max(200).optional(),
  REMINDERS_INTERVAL_MS: z.coerce.number().int().min(60_000).max(3_600_000).optional(),

  WHATSAPP_ENABLED: optionalFlag,
  WHATSAPP_PROVIDER: optionalNonEmpty,
  WHATSAPP_SESSION_ID: optionalNonEmpty,
  WHATSAPP_DEFAULT_COUNTRY_CODE: optionalNonEmpty,
  WHATSAPP_SEND_MIN_INTERVAL_MS: z.coerce.number().int().min(1000).max(60_000).optional(),
  WHATSAPP_SEND_MAX_INTERVAL_MS: z.coerce.number().int().min(1000).max(60_000).optional(),
  WHATSAPP_DAILY_SEND_CAP: z.coerce.number().int().min(1).max(1000).optional(),
  WHATSAPP_TYPING: optionalFlag,
  WHATSAPP_RECONNECT_MAX_DELAY_MS: z.coerce.number().int().min(1000).max(86_400_000).optional(),
  WHATSAPP_ALERT_AFTER_MINUTES: z.coerce.number().int().min(1).max(1440).optional(),
  WHATSAPP_LOG_LEVEL: optionalNonEmpty,
  WHATSAPP_TOKEN: optionalNonEmpty,
  WHATSAPP_PHONE_ID: optionalNonEmpty,
  WHATSAPP_VERIFY_TOKEN: optionalNonEmpty,
  WHATSAPP_APP_SECRET: optionalNonEmpty,
  WHATSAPP_API_BASE: optionalNonEmpty,
});

export type PaasConfig = z.infer<typeof paasEnvSchema>;

export const loadPaasConfig = (env: Record<string, string | undefined> = process.env): PaasConfig =>
  loadConfig({ service: 'paas', schema: paasEnvSchema, env });

export const paasJwtKeyPaths = (
  config: PaasConfig,
): { privateKeyPath: string; publicKeyPath: string } => ({
  privateKeyPath: resolveFromRepoRoot(
    config.JWT_PRIVATE_KEY_PATH ?? 'services/identity/.keys/jwt-private.pem',
  ),
  publicKeyPath: resolveFromRepoRoot(
    config.JWT_PUBLIC_KEY_PATH ?? 'services/identity/.keys/jwt-public.pem',
  ),
});

export const paasLicensePublicKeyPath = (config: PaasConfig): string =>
  resolveFromRepoRoot(config.LICENSE_PUBLIC_KEY_PATH ?? 'assets/licencias/licencia-publica.pem');

export const paasWebDistDir = (config: PaasConfig): string =>
  resolveFromRepoRoot(config.SERVE_WEB_DIR ?? 'apps/web/dist');

export const paasStorageDir = (config: PaasConfig, namespace: string): string =>
  config.STORAGE_DIR !== undefined
    ? resolveFromRepoRoot(config.STORAGE_DIR)
    : resolveFromRepoRoot(`storage/${namespace}`);

export const effectiveCookieSecure = (config: PaasConfig): boolean =>
  config.COOKIE_SECURE ?? config.NODE_ENV === 'production';

export const effectiveWebOrigin = (config: PaasConfig): string =>
  config.WEB_ORIGIN ?? config.PUBLIC_APP_URL ?? 'http://127.0.0.1:5173';

export const effectiveTelegramTransport = (config: PaasConfig): 'polling' | 'webhook' => {
  if (config.TELEGRAM_TRANSPORT !== undefined) return config.TELEGRAM_TRANSPORT;
  if (config.PUBLIC_APP_URL !== undefined && config.TELEGRAM_WEBHOOK_SECRET !== undefined) {
    return 'webhook';
  }
  return 'polling';
};
