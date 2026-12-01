#!/usr/bin/env node
/**
 * Genera el juego de secretos necesarios para desplegar OdontoCRM en Render (o cualquier PaaS).
 *
 * Imprime los valores listos para pegar en el panel del proveedor (Environment / Env Group)
 * sin escribir archivos en disco. Las claves EdDSA del JWT salen en base64 de una sola línea,
 * que `loadPrivateKeyFromEnvOrPath` / `loadPublicKeyFromEnvOrPath` decodifican automáticamente.
 *
 * Uso:
 *   npm run paas:keys
 */
import { generateKeyPairSync, randomBytes } from 'node:crypto';

const { privateKey, publicKey } = generateKeyPairSync('ed25519');
const privatePem = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
const publicPem = publicKey.export({ type: 'spki', format: 'pem' }).toString();

const storageKey = randomBytes(32).toString('base64url');
const webhookSecret = randomBytes(32).toString('base64url');
const internalSecret = randomBytes(32).toString('base64url');
const adminSeedPassword = randomBytes(18).toString('base64url');

console.log('# Copia estos valores al Environment Group / variables secretas de Render:\n');
console.log(`JWT_PRIVATE_KEY_PEM=${Buffer.from(privatePem, 'utf8').toString('base64')}`);
console.log(`JWT_PUBLIC_KEY_PEM=${Buffer.from(publicPem, 'utf8').toString('base64')}`);
console.log(`STORAGE_ENCRYPTION_KEY=${storageKey}`);
console.log(`TELEGRAM_WEBHOOK_SECRET=${webhookSecret}`);
console.log(`INTERNAL_SERVICE_SECRET=${internalSecret}`);
console.log(`SEED_PASSWORD_ADMIN=${adminSeedPassword}`);
console.log('\n# Nota: SEED_PASSWORD_ADMIN solo se usa la primera vez que arranca una base vacía;');
console.log('# el sistema obligará a cambiarla en el primer inicio de sesión.');
