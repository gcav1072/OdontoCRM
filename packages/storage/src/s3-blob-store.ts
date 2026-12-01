import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';

import { type BlobStore } from './blob-store.js';
import { decryptBlob, encryptBlob, looksEncrypted, sha256OfPlain } from './crypto.js';

/** Interfaz mínima de `S3Client` para permitir dobles en pruebas sin red. */
export interface S3ClientLike {
  send(command: unknown): Promise<unknown>;
}

export interface S3BlobStoreOptions {
  bucket: string;
  region: string;
  endpoint?: string | undefined;
  accessKeyId: string;
  secretAccessKey: string;
  forcePathStyle?: boolean | undefined;
  /** Prefijo lógico dentro del bucket (por ejemplo `odontocrm/patients`). */
  keyPrefix?: string | undefined;
  encryptionKey?: Buffer | undefined;
  /** Cliente inyectable para pruebas unitarias. */
  client?: S3ClientLike | undefined;
}

const hasControlChars = (value: string): boolean => {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 0x20 || code === 0x7f) return true;
  }
  return false;
};

/** Normaliza y valida una clave relativa de objeto antes de enviarla a S3/R2. */
export const normalizeObjectKey = (rawKey: string): string => {
  const clean = rawKey.replace(/\\/g, '/').trim();
  if (
    clean === '' ||
    clean.startsWith('/') ||
    clean.endsWith('/') ||
    hasControlChars(clean)
  ) {
    throw new Error(`Clave de almacenamiento inválida: ${rawKey}`);
  }
  const segments = clean.split('/');
  if (segments.some((segment) => segment === '' || segment === '.' || segment === '..')) {
    throw new Error(`Clave de almacenamiento fuera de la ruta permitida: ${rawKey}`);
  }
  return segments.join('/');
};

const joinPrefix = (prefix: string | undefined, key: string): string => {
  const cleanKey = normalizeObjectKey(key);
  if (prefix === undefined || prefix.trim() === '') return cleanKey;
  const cleanPrefix = prefix.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
  if (cleanPrefix === '') return cleanKey;
  return `${normalizeObjectKey(cleanPrefix)}/${cleanKey}`;
};

const isNotFoundError = (error: unknown): boolean => {
  if (typeof error !== 'object' || error === null) return false;
  const record = error as {
    name?: unknown;
    Code?: unknown;
    $metadata?: { httpStatusCode?: unknown };
  };
  return (
    record.$metadata?.httpStatusCode === 404 ||
    record.name === 'NotFound' ||
    record.name === 'NoSuchKey' ||
    record.Code === 'NoSuchKey'
  );
};

interface S3BodyLike {
  transformToByteArray?: () => Promise<Uint8Array>;
  [Symbol.asyncIterator]?: () => AsyncIterator<Uint8Array | Buffer | string>;
}

const bodyToBuffer = async (body: unknown): Promise<Buffer> => {
  if (body === undefined || body === null) {
    throw new Error('El objeto S3/R2 no devolvió cuerpo');
  }
  if (Buffer.isBuffer(body)) return body;
  if (body instanceof Uint8Array) return Buffer.from(body);

  const s3Body = body as S3BodyLike;
  if (typeof s3Body.transformToByteArray === 'function') {
    return Buffer.from(await s3Body.transformToByteArray());
  }
  if (typeof s3Body[Symbol.asyncIterator] === 'function') {
    const chunks: Buffer[] = [];
    for await (const chunk of body as AsyncIterable<Uint8Array | Buffer | string>) {
      chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
  }
  throw new Error('Formato de cuerpo S3/R2 no soportado');
};

/**
 * Almacén de binarios sobre un bucket compatible con S3 (Cloudflare R2, Backblaze B2,
 * AWS S3 o MinIO), conservando el cifrado cliente `AES-256-GCM` y el `sha256` del claro.
 */
export const createS3BlobStore = (options: S3BlobStoreOptions): BlobStore => {
  const key = options.encryptionKey;
  const client: S3ClientLike =
    options.client ??
    new S3Client({
      region: options.region,
      ...(options.endpoint === undefined || options.endpoint.trim() === ''
        ? {}
        : { endpoint: options.endpoint }),
      ...(options.forcePathStyle === undefined ? {} : { forcePathStyle: options.forcePathStyle }),
      credentials: {
        accessKeyId: options.accessKeyId,
        secretAccessKey: options.secretAccessKey,
      },
    });

  return {
    encrypted: () => key !== undefined,

    save: async ({ key: path, data }) => {
      const cleanKey = normalizeObjectKey(path);
      const objectKey = joinPrefix(options.keyPrefix, cleanKey);
      const payload = key === undefined ? data : encryptBlob(data, key);

      await client.send(
        new PutObjectCommand({
          Bucket: options.bucket,
          Key: objectKey,
          Body: payload,
          ContentType: 'application/octet-stream',
        }),
      );

      return {
        path: cleanKey,
        sha256: sha256OfPlain(data),
        size: data.byteLength,
      };
    },

    read: async (path) => {
      const objectKey = joinPrefix(options.keyPrefix, path);
      const response = (await client.send(
        new GetObjectCommand({
          Bucket: options.bucket,
          Key: objectKey,
        }),
      )) as { Body?: unknown };

      const data = await bodyToBuffer(response.Body);
      if (!looksEncrypted(data)) return data;

      if (key === undefined) {
        throw new Error(
          'El archivo está cifrado y esta instancia no tiene STORAGE_ENCRYPTION_KEY: ' +
            'pon la clave (la misma de cuando se escribió) y vuelve a intentarlo',
        );
      }
      return decryptBlob(data, key);
    },

    exists: async (path) => {
      const objectKey = joinPrefix(options.keyPrefix, path);
      try {
        await client.send(
          new HeadObjectCommand({
            Bucket: options.bucket,
            Key: objectKey,
          }),
        );
        return true;
      } catch (error) {
        if (isNotFoundError(error)) return false;
        throw error;
      }
    },

    remove: async (path) => {
      const objectKey = joinPrefix(options.keyPrefix, path);
      await client.send(
        new DeleteObjectCommand({
          Bucket: options.bucket,
          Key: objectKey,
        }),
      );
    },
  };
};
