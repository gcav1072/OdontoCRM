import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const resolveWorkspace = (path: string): string => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  resolve: {
    // Las pruebas apuntan al código fuente de cada paquete, así no dependen de
    // que exista `dist/` (lo que permite correr `npm test` sin compilar).
    alias: {
      '@odontocrm/contracts': resolveWorkspace('./packages/contracts/src/index.ts'),
      '@odontocrm/events': resolveWorkspace('./packages/events/src/index.ts'),
      '@odontocrm/db': resolveWorkspace('./packages/db/src/index.ts'),
      '@odontocrm/kernel': resolveWorkspace('./packages/kernel/src/index.ts'),
      '@odontocrm/pdf': resolveWorkspace('./packages/pdf/src/index.ts'),
      '@odontocrm/storage': resolveWorkspace('./packages/storage/src/index.ts'),
      '@odontocrm/testing': resolveWorkspace('./packages/testing/src/index.ts'),
      '@odontocrm/gateway/edge': resolveWorkspace('./apps/gateway/src/exports.ts'),
      '@odontocrm/identity/module': resolveWorkspace('./services/identity/src/module.ts'),
      '@odontocrm/identity/config': resolveWorkspace('./services/identity/src/config.ts'),
      '@odontocrm/identity/db': resolveWorkspace('./services/identity/src/db/client.ts'),
      '@odontocrm/patients/module': resolveWorkspace('./services/patients/src/module.ts'),
      '@odontocrm/patients/config': resolveWorkspace('./services/patients/src/config.ts'),
      '@odontocrm/patients/db': resolveWorkspace('./services/patients/src/db/client.ts'),
      '@odontocrm/scheduling/module': resolveWorkspace('./services/scheduling/src/module.ts'),
      '@odontocrm/scheduling/config': resolveWorkspace('./services/scheduling/src/config.ts'),
      '@odontocrm/scheduling/db': resolveWorkspace('./services/scheduling/src/db/client.ts'),
      '@odontocrm/notifications/module': resolveWorkspace('./services/notifications/src/module.ts'),
      '@odontocrm/notifications/config': resolveWorkspace('./services/notifications/src/config.ts'),
      '@odontocrm/notifications/db': resolveWorkspace('./services/notifications/src/db/client.ts'),
      '@odontocrm/screens/module': resolveWorkspace('./services/screens/src/module.ts'),
      '@odontocrm/screens/config': resolveWorkspace('./services/screens/src/config.ts'),
      '@odontocrm/screens/db': resolveWorkspace('./services/screens/src/db/client.ts'),
      '@odontocrm/clinical/module': resolveWorkspace('./services/clinical/src/module.ts'),
      '@odontocrm/clinical/config': resolveWorkspace('./services/clinical/src/config.ts'),
      '@odontocrm/clinical/db': resolveWorkspace('./services/clinical/src/db/client.ts'),
      '@odontocrm/odontogram/module': resolveWorkspace('./services/odontogram/src/module.ts'),
      '@odontocrm/odontogram/config': resolveWorkspace('./services/odontogram/src/config.ts'),
      '@odontocrm/odontogram/db': resolveWorkspace('./services/odontogram/src/db/client.ts'),
      '@odontocrm/reporting/module': resolveWorkspace('./services/reporting/src/module.ts'),
      '@odontocrm/reporting/config': resolveWorkspace('./services/reporting/src/config.ts'),
      '@odontocrm/reporting/db': resolveWorkspace('./services/reporting/src/db/client.ts'),
      '@odontocrm/billing/module': resolveWorkspace('./services/billing/src/module.ts'),
      '@odontocrm/billing/config': resolveWorkspace('./services/billing/src/config.ts'),
      '@odontocrm/billing/db': resolveWorkspace('./services/billing/src/db/client.ts'),
    },
  },
  test: {
    environment: 'node',
    include: [
      'packages/*/src/**/*.test.ts',
      'services/*/src/**/*.test.ts',
      'apps/*/src/**/*.test.ts',
      // Herramientas de consola: las reglas puras (alertas del tablero de estado)
      // se prueban sin base de datos ni pila.
      'tools/**/*.test.mjs',
    ],
    reporters: process.env.CI ? ['default'] : ['default'],
    testTimeout: 10_000,
  },
});
