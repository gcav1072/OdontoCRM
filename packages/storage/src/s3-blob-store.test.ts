import { randomBytes } from 'node:crypto';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
} from '@aws-sdk/client-s3';
import { describe, expect, it } from 'vitest';

import { looksEncrypted, sha256OfPlain } from './crypto.js';
import { createBlobStoreFromEnv } from './factory.js';
import { createS3BlobStore, normalizeObjectKey, type S3ClientLike } from './s3-blob-store.js';

const createMemoryS3Client = () => {
  const objects = new Map<string, Buffer>();

  const client: S3ClientLike = {
    send: async (command) => {
      if (command instanceof PutObjectCommand) {
        const key = `${command.input.Bucket}/${command.input.Key}`;
        objects.set(key, Buffer.from(command.input.Body as Uint8Array));
        return {};
      }
      if (command instanceof GetObjectCommand) {
        const key = `${command.input.Bucket}/${command.input.Key}`;
        const body = objects.get(key);
        if (body === undefined) {
          const error = new Error('NoSuchKey');
          error.name = 'NoSuchKey';
          throw error;
        }
        return {
          Body: {
            transformToByteArray: async () => new Uint8Array(body),
          },
        };
      }
      if (command instanceof HeadObjectCommand) {
        const key = `${command.input.Bucket}/${command.input.Key}`;
        if (!objects.has(key)) {
          const error = new Error('NotFound');
          error.name = 'NotFound';
          throw error;
        }
        return {};
      }
      if (command instanceof DeleteObjectCommand) {
        const key = `${command.input.Bucket}/${command.input.Key}`;
        objects.delete(key);
        return {};
      }
      throw new Error('Comando no soportado en doble de prueba');
    },
  };

  return { client, objects };
};

describe('normalizeObjectKey', () => {
  it('rechaza path traversal y claves absolutas', () => {
    expect(() => normalizeObjectKey('../secreto')).toThrow();
    expect(() => normalizeObjectKey('/absoluto/a.pdf')).toThrow();
    expect(() => normalizeObjectKey('a/../b.pdf')).toThrow();
    expect(normalizeObjectKey('patients/123/foto.jpg')).toBe('patients/123/foto.jpg');
  });
});

describe('createS3BlobStore', () => {
  it('cifra en reposo con AES-256-GCM y devuelve sha256 del contenido en claro', async () => {
    const { client, objects } = createMemoryS3Client();
    const key = randomBytes(32);
    const store = createS3BlobStore({
      bucket: 'clinica-bucket',
      region: 'auto',
      accessKeyId: 'ak',
      secretAccessKey: 'sk',
      keyPrefix: 'clinica-1',
      encryptionKey: key,
      client,
    });

    const plain = Buffer.from('radiografia-dental-secreta');
    const saved = await store.save({ key: 'patients/p1/rx.png', data: plain });

    expect(saved.path).toBe('patients/p1/rx.png');
    expect(saved.sha256).toBe(sha256OfPlain(plain));
    expect(saved.size).toBe(plain.byteLength);
    expect(store.encrypted()).toBe(true);

    const rawStored = objects.get('clinica-bucket/clinica-1/patients/p1/rx.png');
    expect(rawStored).toBeDefined();
    expect(looksEncrypted(rawStored!)).toBe(true);
    expect(rawStored!.includes(plain)).toBe(false);

    expect(await store.exists('patients/p1/rx.png')).toBe(true);
    expect(await store.exists('patients/p1/no-existe.png')).toBe(false);
    expect(await store.read('patients/p1/rx.png')).toEqual(plain);

    await store.remove('patients/p1/rx.png');
    expect(await store.exists('patients/p1/rx.png')).toBe(false);
  });

  it('falla claramente al leer un objeto cifrado sin STORAGE_ENCRYPTION_KEY', async () => {
    const { client } = createMemoryS3Client();
    const key = randomBytes(32);
    const writer = createS3BlobStore({
      bucket: 'b',
      region: 'auto',
      accessKeyId: 'ak',
      secretAccessKey: 'sk',
      encryptionKey: key,
      client,
    });
    const readerSinClave = createS3BlobStore({
      bucket: 'b',
      region: 'auto',
      accessKeyId: 'ak',
      secretAccessKey: 'sk',
      client,
    });

    await writer.save({ key: 'clinical/doc.pdf', data: Buffer.from('pdf') });
    await expect(readerSinClave.read('clinical/doc.pdf')).rejects.toThrow(
      /STORAGE_ENCRYPTION_KEY/,
    );
  });
});

describe('createBlobStoreFromEnv', () => {
  it('selecciona disk por defecto y exige clave en producción cuando STORAGE_DRIVER=s3', () => {
    const disk = createBlobStoreFromEnv({}, { namespace: 'patients', fallbackRootDir: './tmp' });
    expect(disk.encrypted()).toBe(false);
    expect(disk.absolutePath).toBeTypeOf('function');

    expect(() =>
      createBlobStoreFromEnv(
        {
          NODE_ENV: 'production',
          STORAGE_DRIVER: 's3',
          S3_BUCKET: 'b',
          S3_ACCESS_KEY_ID: 'ak',
          S3_SECRET_ACCESS_KEY: 'sk',
        },
        { namespace: 'patients', fallbackRootDir: './tmp' },
      ),
    ).toThrow(/STORAGE_ENCRYPTION_KEY/);

    const { client } = createMemoryS3Client();
    const s3 = createBlobStoreFromEnv(
      {
        NODE_ENV: 'production',
        STORAGE_DRIVER: 's3',
        S3_BUCKET: 'b',
        S3_ACCESS_KEY_ID: 'ak',
        S3_SECRET_ACCESS_KEY: 'sk',
        STORAGE_ENCRYPTION_KEY: randomBytes(32).toString('base64url'),
      },
      { namespace: 'patients', fallbackRootDir: './tmp', s3Client: client },
    );
    expect(s3.encrypted()).toBe(true);
    expect(s3.absolutePath).toBeUndefined();
  });
});
