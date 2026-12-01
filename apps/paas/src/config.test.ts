import { describe, expect, it } from 'vitest';
import {
  effectiveCookieSecure,
  effectiveTelegramTransport,
  effectiveWebOrigin,
  loadPaasConfig,
  paasJwtKeyPaths,
  paasWebDistDir,
} from './config.js';

const BASE_ENV = {
  DATABASE_URL: 'postgresql://user:pass@localhost:5432/odontocrm',
};

describe('loadPaasConfig', () => {
  it('loads valid minimal config with expected defaults', () => {
    const cfg = loadPaasConfig({ ...BASE_ENV });
    expect(cfg.PORT).toBe(8090);
    expect(cfg.PAAS_MODE).toBe('all');
    expect(cfg.TRUST_PROXY).toBe(true);
    expect(cfg.DATABASE_SSL).toBe('auto');
    expect(cfg.STORAGE_DRIVER).toBe('disk');
    expect(cfg.TELEGRAM_TRANSPORT).toBeUndefined();
    expect(cfg.PDF_IDLE_CLOSE_MS).toBe(120_000);
    expect(effectiveTelegramTransport(cfg)).toBe('polling');
  });

  it('throws on missing DATABASE_URL or invalid PUBLIC_APP_URL', () => {
    expect(() => loadPaasConfig({})).toThrow();
    expect(() => loadPaasConfig({ ...BASE_ENV, PUBLIC_APP_URL: 'not-a-url' })).toThrow();
  });

  it('resolves cookieSecure, telegramTransport, webOrigin and path helpers', () => {
    const prod = loadPaasConfig({
      ...BASE_ENV,
      NODE_ENV: 'production',
      PUBLIC_APP_URL: 'https://odontocrm.onrender.com',
      TELEGRAM_WEBHOOK_SECRET: 'secret-value-1234',
    });
    expect(effectiveCookieSecure(prod)).toBe(true);
    expect(effectiveWebOrigin(prod)).toBe('https://odontocrm.onrender.com');
    expect(effectiveTelegramTransport(prod)).toBe('webhook');
    expect(paasWebDistDir(prod)).toMatch(/apps[\\/]web[\\/]dist$/);

    const explicit = loadPaasConfig({
      ...BASE_ENV,
      NODE_ENV: 'production',
      COOKIE_SECURE: 'false',
      TELEGRAM_TRANSPORT: 'polling',
      WEB_ORIGIN: 'https://clinica.example.com',
    });
    expect(effectiveCookieSecure(explicit)).toBe(false);
    expect(effectiveTelegramTransport(explicit)).toBe('polling');
    expect(effectiveWebOrigin(explicit)).toBe('https://clinica.example.com');

    const keys = paasJwtKeyPaths(explicit);
    expect(keys.privateKeyPath).toMatch(/jwt-private\.pem$/);
    expect(keys.publicKeyPath).toMatch(/jwt-public\.pem$/);
  });
});
