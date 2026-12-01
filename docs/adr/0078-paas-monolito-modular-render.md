# ADR 0078 — PaaS (Render + GitHub) como tercer destino de producción mediante monolito modular

- **Fecha:** 2026-12-01 · **Estado:** aceptada · **Implementación:** `apps/paas/`, `infra/render/`
- **Relacionada con:** [0001](0001-infraestructura-nativa.md) (infraestructura nativa), [0002](0002-postgresql-una-base-por-servicio.md) (una base por servicio), [0004](0004-nueve-microservicios.md) (nueve microservicios), [0008](0008-bot-unico-long-polling.md) (long polling), [0050](0050-windows-segundo-destino-de-produccion.md) (segundo destino Windows), [0072](0072-whatsapp-por-baileys.md) (WhatsApp por Baileys)

## Contexto

Los destinos de producción soportados hasta ahora ([ADR 0001](0001-infraestructura-nativa.md) para Fedora y [ADR 0050](0050-windows-segundo-destino-de-produccion.md) para Windows) resuelven despliegues **on-premise** dentro de la red local del consultorio: diez procesos Node (gateway + nueve servicios), diez bases PostgreSQL en `127.0.0.1`, Nginx o Caddy con `mkcert` y almacenamiento en disco local.

Al evaluar un tercer destino en la nube (**PaaS conectado a GitHub, con foco en Render**) aparecen restricciones opuestas a las de una PC local:

1. **Coste y memoria por servicio:** desplegar 10 servicios independientes en PaaS multiplica el gasto de instancias privadas, duplica heaps de V8 y mantiene tres procesos Chromium residentes (`clinical`, `billing`, `reporting`) además de 132 posibles conexiones a PostgreSQL.
2. **PostgreSQL gestionado:** los proveedores PaaS suelen entregar **una sola base de datos** y un usuario **sin `SUPERUSER`** ni permisos `CREATE DATABASE` / `CREATE ROLE`.
3. **Sistema de archivos efímero:** los contenedores se recrean en cada `git push`, de modo que guardar radiografías, récipes o facturas en disco local provocaría pérdida de datos.
4. **Cookies y mismo origen:** dominios separados tipo `*.onrender.com` pertenecen a la *Public Suffix List*, donde las cookies de refresco `SameSite=Lax` no viajan entre subdominios distintos.
5. **Despliegues *zero-downtime*:** Render levanta la instancia nueva antes de apagar la anterior. Con `getUpdates` de Telegram y el socket de Baileys activos a la vez habría `409 Conflict` y `DisconnectReason.connectionReplaced`.

## Decisión

1. **Se incorpora PaaS (Render + GitHub) como tercer destino de producción soportado**, sin alterar el contrato ni las instalaciones on-premise de Fedora, Windows ni desarrollo local (`stack:dev` / `stack:fijo`).
2. **Topología de Monolito Modular (`apps/paas` — Opción A):** los nueve contextos delimitados se mantienen separados en código y se exportan como módulos componibles (`./module`) sin efectos secundarios. En PaaS, `apps/paas` los monta en **un único proceso Node**:
   - **Puerto público (`0.0.0.0:$PORT`):** `@fastify/helmet` (HSTS en producción y CSP compatible), `trustProxy`, CORS, *rate limit* diferenciado en rutas públicas, `registerAuthGuard` del gateway, bloqueo explícito `/internal/*` → 404, la SPA compilada (`apps/web/dist`) servida en el **mismo origen** con `@fastify/static`, `/api/v1/meta`, `/api/v1/system/health/detailed` y los nueve prefijos `/api/v1/*`.
   - **Puerto interno (`127.0.0.1:0`):** servidor efímero inaccesible desde el exterior donde se montan las rutas `/internal/v1/*` protegidas con `x-internal-token`, de modo que los clientes HTTP internos de los servicios funcionan sin reescribir lógica de dominio.
   - **Bandera `PAAS_MODE=all|web|worker`** (`all` por defecto) para poder separar en el futuro el servidor HTTP de los trabajos en segundo plano sin reescribir código.
3. **Una sola base PostgreSQL multi-esquema:** `@odontocrm/db` acepta `schema` (`search_path=<esquema>,public`) y `sslMode` (`auto|require|disable`), y `runMigrations` aísla el historial de Drizzle por servicio (`__drizzle_migrations_<servicio>`). `tools/paas-init.mjs` (ejecutado en `preDeployCommand`) crea de forma idempotente los nueve esquemas (`odonto_identity`…`odonto_billing`), `drizzle`, `events` y `pgboss`, aplica las migraciones y siembra únicamente `admin` si la tabla de usuarios está vacía.
4. **Almacenamiento S3-compatible cifrado en cliente (`@odontocrm/storage`):** se añade `createS3BlobStore` y la fábrica `createBlobStoreFromEnv` (`STORAGE_DRIVER=disk|s3`), conservando el cifrado cliente `AES-256-GCM` y el `sha256` del contenido en claro. La guía documenta **Cloudflare R2** como proveedor principal recomendado.
5. **Un solo Chromium con cierre por inactividad (`@odontocrm/pdf`):** `createSharedChromiumBrowser` serializa los renders de `clinical`, `billing` y `reporting` sobre un único navegador y lo cierra tras `PDF_IDLE_CLOSE_MS` de inactividad para liberar RAM.
6. **Canales resilientes en PaaS:**
   - **Telegram por Webhook (`TELEGRAM_TRANSPORT=webhook`):** en entornos con HTTPS público se registra `setWebhook` con `x-telegram-bot-api-secret-token` en lugar de mantener un bucle de `getUpdates` (ahorra recursos y elimina `409 Conflict` en despliegues). On-prem mantiene `polling` por defecto.
   - **WhatsApp (Baileys) con *advisory lock*:** antes de abrir el socket de Baileys en PaaS se adquiere un `pg_try_advisory_lock` en una conexión dedicada, evitando que la instancia entrante robe la sesión (`connectionReplaced`) antes de que la saliente cierre en `SIGTERM`.
7. **Respaldo externo automatizado:** `infra/render/render.yaml` incluye un Cron Job diario (`tools/paas-backup.mjs`) que genera un `pg_dump` cifrado con `STORAGE_ENCRYPTION_KEY` y lo sube a R2/S3 con retención configurable, además de un Cron Job de alertas (`tools/paas-alerts.mjs`).

### Mapa de componentes

| Función | Fedora (on-prem) | Windows (on-prem) | Render (PaaS) |
| :--- | :--- | :--- | :--- |
| Ejecución | 10 unidades `systemd` | PM2 (`LocalService`) | 1 proceso Docker (`apps/paas`) |
| Proxy / TLS / SPA | Nginx + `mkcert` | Caddy + `mkcert` | Proxy TLS de Render + `@fastify/static` |
| Base de datos | 10 bases PG locales | 10 bases PG locales | 1 PG gestionada (9 esquemas + `pgboss`/`events`) |
| Almacenamiento | Disco local (`/var/lib/...`) | Disco local | S3 / Cloudflare R2 (`AES-256-GCM`) |
| PDF (Chromium) | 3 navegadores residentes | 3 navegadores residentes | 1 Chromium compartido con *idle-close* |
| Telegram | `polling` ([ADR 0008](0008-bot-unico-long-polling.md)) | `polling` | `webhook` con secreto (o `polling` con lock) |
| Respaldos | `systemd` timer → disco | Task Scheduler → disco | Render Cron Job → dump cifrado en R2/S3 |

## Consecuencias

- ✅ **Despliegue directo desde GitHub** mediante `infra/render/render.yaml` e imagen Docker multi-stage reproducible, manteniendo un único origen para SPA, API, cookies y SSE.
- ✅ **Consumo acotado:** ~32 conexiones máximas a PostgreSQL, un único heap de Node.js, un único `PgBoss`, un único vigilante DLQ y un único Chromium bajo demanda.
- ✅ **Cero regresiones on-prem:** Fedora, Windows y desarrollo siguen usando sus 10 procesos, 10 bases, `polling` y `disk` sin cambios de configuración.
- ⚠️ **Acoplamiento operativo en PaaS:** un pico de memoria en PDF o un fallo fatal no capturado afecta al mismo contenedor web (mitigado por el *idle-close* de Chromium, límites de subida y la opción `PAAS_MODE=web|worker`).
- ⚠️ **Plan *always-on* requerido en Render:** los planes gratuitos con suspensión por inactividad detienen Baileys, recordatorios y refrescos nocturnos; para producción clínica se requiere instancia activa continua (y plan Standard recomendado cuando se emiten PDFs frecuentes).

## Alternativas consideradas

- **Desplegar los 10 servicios por separado en Render (Opción C):** descartada por multiplicar el coste mensual por clínica (9 *Private Services* + 3 contenedores con Chromium) y añadir latencia y complejidad de despliegue.
- **Separar Core + PDF + Worker desde el día 1 (Opción B):** pospuesta; la composición por módulos y `PAAS_MODE` dejan el camino abierto si alguna clínica supera la capacidad de una sola instancia.
- **SPA en Vercel / Cloudflare Pages separada del API:** descartada como opción principal porque rompe el mismo origen para cookies `SameSite=Lax` y, en el caso de Vercel, impone un límite de 4.5 MB en payloads que choca con adjuntos clínicos de hasta 20 MB.
