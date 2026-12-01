import { describe, expect, it } from 'vitest';

import { resolvePgSsl, validateSchemaName } from './pool.js';

describe('validateSchemaName', () => {
  it('acepta identificadores válidos de esquema PostgreSQL', () => {
    expect(validateSchemaName('odonto_identity')).toBe('odonto_identity');
    expect(validateSchemaName('public')).toBe('public');
    expect(validateSchemaName('_tmp1')).toBe('_tmp1');
  });

  it('rechaza caracteres peligrosos o SQL injection', () => {
    expect(() => validateSchemaName('public; drop table users')).toThrow();
    expect(() => validateSchemaName('1abc')).toThrow();
    expect(() => validateSchemaName('Odonto')).toThrow();
    expect(() => validateSchemaName('')).toThrow();
  });
});

describe('resolvePgSsl', () => {
  it('desactiva SSL por defecto en conexiones locales sin sslmode', () => {
    expect(resolvePgSsl('postgres://user:pass@127.0.0.1:5432/db')).toBeUndefined();
    expect(resolvePgSsl('postgres://user@/postgres?host=/var/run/postgresql')).toBeUndefined();
  });

  it('activa SSL si la URL trae sslmode=require o verify-full', () => {
    expect(resolvePgSsl('postgres://user:pass@host.render.com/db?sslmode=require')).toEqual({
      rejectUnauthorized: false,
    });
    expect(
      resolvePgSsl('postgres://user:pass@host.render.com/db?sslmode=verify-full', {
        rejectUnauthorized: true,
      }),
    ).toEqual({
      rejectUnauthorized: true,
    });
  });

  it('respeta sslMode explícito require y disable', () => {
    expect(resolvePgSsl('postgres://user:pass@host/db', { sslMode: 'require' })).toEqual({
      rejectUnauthorized: false,
    });
    expect(
      resolvePgSsl('postgres://user:pass@host/db?sslmode=require', { sslMode: 'disable' }),
    ).toBeUndefined();
  });
});
