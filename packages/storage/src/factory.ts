import { createDiskBlobStore, type BlobStore } from './blob-store.js';
import { parseEncryptionKey } from './crypto.js';
import { createS3BlobStore, type S3ClientLike } from './s3-blob-store.js';

export type StorageDriver = 'disk' | 's3';

export interface BlobStoreEnvInput {
  NODE_ENV?: string | undefined;
  STORAGE_DRIVER?: string | undefined;
  STORAGE_DIR?: string | undefined;
  STORAGE_ENCRYPTION_KEY?: string | undefined;
  S3_ENDPOINT?: string | undefined;
  S3_BUCKET?: string | undefined;
  S3_REGION?: string | undefined;
  S3_ACCESS_KEY_ID?: string | undefined;
  S3_SECRET_ACCESS_KEY?: string | undefined;
  S3_PREFIX?: string | undefined;
  S3_FORCE_PATH_STYLE?: string | undefined;
}

export interface CreateBlobStoreFromEnvOptions {
  /** Subcarpeta/prefijo lógico del módulo (ej. `patients`, `clinical`, `billing`, `identity`). */
  namespace: string;
  /** Directorio por defecto cuando `STORAGE_DRIVER=disk` y falta `STORAGE_DIR`. */
  fallbackRootDir: string;
  /** En producción con S3 (o si se solicita explícitamente), exige `STORAGE_ENCRYPTION_KEY`. */
  requireEncryptionInProduction?: boolean | undefined;
  /** Cliente S3 inyectable para pruebas. */
  s3Client?: S3ClientLike | undefined;
}

const nonEmpty = (value: string | undefined): string | undefined => {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
};

const combinePrefix = (basePrefix: string | undefined, namespace: string): string => {
  const cleanNs = namespace.replace(/^\/+|\/+$/g, '');
  const cleanBase = nonEmpty(basePrefix)?.replace(/^\/+|\/+$/g, '');
  return cleanBase === undefined ? cleanNs : `${cleanBase}/${cleanNs}`;
};

/**
 * Construye el `BlobStore` apropiado según variables de entorno (`disk` por defecto
 * para instalaciones locales; `s3` para PaaS como Render + Cloudflare R2).
 */
export const createBlobStoreFromEnv = (
  env: BlobStoreEnvInput,
  options: CreateBlobStoreFromEnvOptions,
): BlobStore => {
  const driverRaw = (nonEmpty(env.STORAGE_DRIVER) ?? 'disk').toLowerCase();
  if (driverRaw !== 'disk' && driverRaw !== 's3') {
    throw new Error(`STORAGE_DRIVER inválido "${driverRaw}". Opciones: disk, s3`);
  }

  const encryptionKey = parseEncryptionKey(nonEmpty(env.STORAGE_ENCRYPTION_KEY));
  const isProd = env.NODE_ENV === 'production';

  if (driverRaw === 's3') {
    if ((options.requireEncryptionInProduction ?? true) && isProd && encryptionKey === undefined) {
      throw new Error(
        'En producción con STORAGE_DRIVER=s3 es obligatorio definir STORAGE_ENCRYPTION_KEY (32 bytes en base64url).',
      );
    }

    const bucket = nonEmpty(env.S3_BUCKET);
    const accessKeyId = nonEmpty(env.S3_ACCESS_KEY_ID);
    const secretAccessKey = nonEmpty(env.S3_SECRET_ACCESS_KEY);
    const missing = [
      ...(bucket === undefined ? ['S3_BUCKET'] : []),
      ...(accessKeyId === undefined ? ['S3_ACCESS_KEY_ID'] : []),
      ...(secretAccessKey === undefined ? ['S3_SECRET_ACCESS_KEY'] : []),
    ];
    if (missing.length > 0) {
      throw new Error(`Faltan variables para STORAGE_DRIVER=s3: ${missing.join(', ')}`);
    }
    if (bucket === undefined || accessKeyId === undefined || secretAccessKey === undefined) {
      throw new Error('Faltan credenciales S3');
    }

    const endpoint = nonEmpty(env.S3_ENDPOINT);
    const region = nonEmpty(env.S3_REGION) ?? 'auto';
    const forcePathStyle =
      env.S3_FORCE_PATH_STYLE === undefined ? undefined : env.S3_FORCE_PATH_STYLE === 'true';

    return createS3BlobStore({
      bucket,
      region,
      endpoint,
      accessKeyId,
      secretAccessKey,
      forcePathStyle,
      keyPrefix: combinePrefix(env.S3_PREFIX, options.namespace),
      encryptionKey,
      client: options.s3Client,
    });
  }

  return createDiskBlobStore({
    rootDir: nonEmpty(env.STORAGE_DIR) ?? options.fallbackRootDir,
    encryptionKey,
  });
};
