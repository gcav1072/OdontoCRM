# syntax=docker/dockerfile:1

# ── Etapa 1: compilación del monorepo (Node + SPA React) ──────────────────────
FROM node:22-bookworm-slim AS builder

WORKDIR /app

# Copiamos primero los manifiestos de workspaces para aprovechar caché de npm ci.
COPY package.json package-lock.json tsconfig.json tsconfig.base.json ./
COPY apps/gateway/package.json apps/gateway/
COPY apps/paas/package.json apps/paas/
COPY apps/web/package.json apps/web/
COPY packages/contracts/package.json packages/contracts/
COPY packages/db/package.json packages/db/
COPY packages/events/package.json packages/events/
COPY packages/kernel/package.json packages/kernel/
COPY packages/pdf/package.json packages/pdf/
COPY packages/storage/package.json packages/storage/
COPY packages/testing/package.json packages/testing/
COPY packages/ui/package.json packages/ui/
COPY services/billing/package.json services/billing/
COPY services/clinical/package.json services/clinical/
COPY services/identity/package.json services/identity/
COPY services/notifications/package.json services/notifications/
COPY services/odontogram/package.json services/odontogram/
COPY services/patients/package.json services/patients/
COPY services/reporting/package.json services/reporting/
COPY services/scheduling/package.json services/scheduling/
COPY services/screens/package.json services/screens/

RUN npm ci

COPY apps apps
COPY assets assets
COPY packages packages
COPY services services
COPY tools tools

RUN npm run build

# ── Etapa 2: imagen final de ejecución (sin devDependencies ni fuentes TS) ───
FROM node:22-bookworm-slim AS runtime

ENV NODE_ENV=production
ENV TZ=America/Caracas
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright

WORKDIR /app

# postgresql-client aporta `pg_dump` / `pg_restore` para el Cron Job de respaldo.
RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates postgresql-client \
  && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
COPY apps/gateway/package.json apps/gateway/
COPY apps/paas/package.json apps/paas/
COPY apps/web/package.json apps/web/
COPY packages/contracts/package.json packages/contracts/
COPY packages/db/package.json packages/db/
COPY packages/events/package.json packages/events/
COPY packages/kernel/package.json packages/kernel/
COPY packages/pdf/package.json packages/pdf/
COPY packages/storage/package.json packages/storage/
COPY packages/testing/package.json packages/testing/
COPY packages/ui/package.json packages/ui/
COPY services/billing/package.json services/billing/
COPY services/clinical/package.json services/clinical/
COPY services/identity/package.json services/identity/
COPY services/notifications/package.json services/notifications/
COPY services/odontogram/package.json services/odontogram/
COPY services/patients/package.json services/patients/
COPY services/reporting/package.json services/reporting/
COPY services/scheduling/package.json services/scheduling/
COPY services/screens/package.json services/screens/

RUN npm ci --omit=dev \
  && ./node_modules/.bin/playwright install --with-deps chromium \
  && rm -rf /root/.npm /tmp/*

# Artefactos compilados, SPA, activos estáticos, migraciones SQL y scripts PaaS.
COPY --from=builder /app/packages/contracts/dist packages/contracts/dist
COPY --from=builder /app/packages/db/dist packages/db/dist
COPY --from=builder /app/packages/events/dist packages/events/dist
COPY --from=builder /app/packages/kernel/dist packages/kernel/dist
COPY --from=builder /app/packages/pdf/dist packages/pdf/dist
COPY --from=builder /app/packages/storage/dist packages/storage/dist
COPY --from=builder /app/packages/testing/dist packages/testing/dist

COPY --from=builder /app/services/billing/dist services/billing/dist
COPY --from=builder /app/services/billing/migrations services/billing/migrations
COPY --from=builder /app/services/clinical/dist services/clinical/dist
COPY --from=builder /app/services/clinical/migrations services/clinical/migrations
COPY --from=builder /app/services/identity/dist services/identity/dist
COPY --from=builder /app/services/identity/migrations services/identity/migrations
COPY --from=builder /app/services/notifications/dist services/notifications/dist
COPY --from=builder /app/services/notifications/migrations services/notifications/migrations
COPY --from=builder /app/services/odontogram/dist services/odontogram/dist
COPY --from=builder /app/services/odontogram/migrations services/odontogram/migrations
COPY --from=builder /app/services/patients/dist services/patients/dist
COPY --from=builder /app/services/patients/migrations services/patients/migrations
COPY --from=builder /app/services/reporting/dist services/reporting/dist
COPY --from=builder /app/services/reporting/migrations services/reporting/migrations
COPY --from=builder /app/services/scheduling/dist services/scheduling/dist
COPY --from=builder /app/services/scheduling/migrations services/scheduling/migrations
COPY --from=builder /app/services/screens/dist services/screens/dist
COPY --from=builder /app/services/screens/migrations services/screens/migrations

COPY --from=builder /app/apps/gateway/dist apps/gateway/dist
COPY --from=builder /app/apps/paas/dist apps/paas/dist
COPY --from=builder /app/apps/web/dist apps/web/dist

COPY assets assets
COPY tools/paas-init.mjs tools/paas-keys.mjs tools/paas-backup.mjs tools/paas-alerts.mjs tools/

# Código y /ms-playwright quedan en solo lectura para `node` (evita copy-up en overlayfs
# y endurece el contenedor); solo `/app/storage` es escribible si se usa driver disco.
RUN mkdir -p /app/storage && chown node:node /app/storage

USER node

EXPOSE 8090

CMD ["node", "apps/paas/dist/index.js"]
