import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import {
  generateKeyPairPem,
  loadPrivateKeyFromEnvOrPath,
  loadPublicKeyFromEnvOrPath,
  normalizePemInput,
} from './keys.js';

const tempDirs: string[] = [];

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe('claves JWT desde entorno o archivo', () => {
  it('normaliza PEM directo, con \\n escapados y en base64', async () => {
    const { privatePem, publicPem } = await generateKeyPairPem();

    expect(normalizePemInput(privatePem)).toBe(privatePem.trim());

    const escaped = privatePem.trim().replace(/\n/g, '\\n');
    expect(normalizePemInput(escaped)).toBe(privatePem.trim());

    const b64 = Buffer.from(publicPem, 'utf8').toString('base64');
    expect(normalizePemInput(b64)).toBe(publicPem.trim());
  });

  it('carga desde PEM en variable de entorno y cae al archivo si falta', async () => {
    const { privatePem, publicPem } = await generateKeyPairPem();
    const dir = mkdtempSync(join(tmpdir(), 'odontocrm-keys-'));
    tempDirs.push(dir);
    const privPath = join(dir, 'priv.pem');
    const pubPath = join(dir, 'pub.pem');
    writeFileSync(privPath, privatePem, 'utf8');
    writeFileSync(pubPath, publicPem, 'utf8');

    const loadedPrivEnv = await loadPrivateKeyFromEnvOrPath({
      pem: Buffer.from(privatePem, 'utf8').toString('base64'),
      path: '/no/existe.pem',
    });
    const loadedPubEnv = await loadPublicKeyFromEnvOrPath({
      pem: publicPem.replace(/\n/g, '\\n'),
      path: '/no/existe.pem',
    });
    expect(loadedPrivEnv).toBeDefined();
    expect(loadedPubEnv).toBeDefined();

    const loadedPrivFile = await loadPrivateKeyFromEnvOrPath({ pem: '', path: privPath });
    const loadedPubFile = await loadPublicKeyFromEnvOrPath({ pem: undefined, path: pubPath });
    expect(loadedPrivFile).toBeDefined();
    expect(loadedPubFile).toBeDefined();
  });
});
