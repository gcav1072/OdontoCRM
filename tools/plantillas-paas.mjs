#!/usr/bin/env node
/**
 * Verificador del destino PaaS (`npm run paas:check`).
 *
 * Asegura que `infra/render/render.yaml`, `infra/render/Dockerfile`, `.dockerignore`,
 * `tools/paas-init.mjs` y `apps/paas` permanecen sincronizados con los servicios del
 * repositorio (por ejemplo, si mañana se añade un décimo servicio bajo `services/`).
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');

const errors = [];
let checks = 0;

const assert = (condition, message) => {
  checks += 1;
  if (!condition) errors.push(message);
};

// 1. Archivos requeridos del destino PaaS.
const requiredFiles = [
  '.dockerignore',
  'infra/render/Dockerfile',
  'infra/render/render.yaml',
  'infra/render/INSTALL.md',
  'infra/render/RUNBOOK.md',
  'apps/paas/package.json',
  'apps/paas/src/config.ts',
  'apps/paas/src/server.ts',
  'apps/paas/src/index.ts',
  'tools/paas-init.mjs',
  'tools/paas-keys.mjs',
  'tools/paas-backup.mjs',
  'tools/paas-alerts.mjs',
];
for (const file of requiredFiles) {
  assert(existsSync(resolve(ROOT, file)), `Falta archivo PaaS requerido: ${file}`);
}

// 2. Descubrir todos los servicios con migraciones y verificar que PaaS los monta y migra todos.
const services = readdirSync(join(ROOT, 'services'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(ROOT, 'services', d.name, 'migrations')))
  .map((d) => d.name)
  .sort();

assert(
  services.length >= 9,
  `Se esperaban al menos 9 servicios en services/, hay ${services.length}`,
);

const paasServer = read('apps/paas/src/server.ts');
const paasInit = read('tools/paas-init.mjs');
const paasAlerts = read('tools/paas-alerts.mjs');
const dockerfile = read('infra/render/Dockerfile');

for (const svc of services) {
  assert(
    paasServer.includes(`@odontocrm/${svc}/module`),
    `apps/paas/src/server.ts no importa @odontocrm/${svc}/module`,
  );
  assert(
    paasServer.includes(`odonto_${svc}`),
    `apps/paas/src/server.ts no asigna esquema odonto_${svc}`,
  );
  assert(
    paasInit.includes(`name: '${svc}'`) && paasInit.includes(`schema: 'odonto_${svc}'`),
    `tools/paas-init.mjs no incluye el servicio/esquema ${svc}`,
  );
  assert(
    paasAlerts.includes(`odonto_${svc}.outbox_events`),
    `tools/paas-alerts.mjs no vigila odonto_${svc}.outbox_events`,
  );
  assert(
    dockerfile.includes(`services/${svc}/dist`) &&
      dockerfile.includes(`services/${svc}/migrations`),
    `infra/render/Dockerfile no copia dist/ y migrations/ de services/${svc}`,
  );
}

// 3. Reglas de seguridad y estructura en render.yaml, Dockerfile y .dockerignore.
const renderYaml = read('infra/render/render.yaml');
for (const requiredToken of [
  'name: odontocrm',
  'healthCheckPath: /health',
  'preDeployCommand: node tools/paas-init.mjs',
  'name: odontocrm-backup',
  'node tools/paas-backup.mjs',
  'STORAGE_DRIVER',
  'STORAGE_ENCRYPTION_KEY',
  'JWT_PRIVATE_KEY_PEM',
  'JWT_PUBLIC_KEY_PEM',
  'TELEGRAM_TRANSPORT',
]) {
  assert(
    renderYaml.includes(requiredToken),
    `infra/render/render.yaml debe contener "${requiredToken}"`,
  );
}

assert(dockerfile.includes('USER node'), 'infra/render/Dockerfile debe ejecutar con USER node');
assert(
  dockerfile.includes('playwright install --with-deps chromium'),
  'infra/render/Dockerfile debe instalar Chromium para Playwright',
);
assert(dockerfile.includes('COPY assets assets'), 'infra/render/Dockerfile debe copiar assets/');

const dockerignore = read('.dockerignore');
for (const pattern of ['.env', '/storage/', '.keys/']) {
  assert(dockerignore.includes(pattern), `.dockerignore debe excluir "${pattern}"`);
}

const rootTsconfig = JSON.parse(read('tsconfig.json'));
const tsRefs = new Set((rootTsconfig.references ?? []).map((ref) => ref.path));
for (const requiredRef of ['packages/pdf', 'apps/paas']) {
  assert(
    tsRefs.has(requiredRef),
    `tsconfig.json debe referenciar "${requiredRef}" para que npm run build emita su dist/`,
  );
}

if (errors.length > 0) {
  console.error('paas:check encontró problemas:');
  for (const err of errors) console.error(`  ✖ ${err}`);
  process.exit(1);
}

console.log(
  `paas:check: ${String(checks)} comprobaciones en orden (${services.length} servicios) ✔`,
);
