# Runbook de operación — OdontoCRM en Render (PaaS)

## 1. Actualizaciones continuas desde GitHub

- `infra/render/render.yaml` tiene `autoDeploy: true`.
- Cada `git push` a la rama configurada construye la imagen Docker (`infra/render/Dockerfile`), ejecuta `node tools/paas-init.mjs` (`preDeployCommand`) para aplicar migraciones nuevas de forma idempotente y cambia el tráfico solo cuando `GET /health` responde `200`.
- Durante el solapamiento _zero-downtime_:
  - **Telegram** usa `webhook` (`TELEGRAM_TRANSPORT=webhook`), por lo que no hay `409 Conflict`.
  - **WhatsApp (Baileys)** espera en segundo plano mediante un _advisory lock_ de PostgreSQL a que la instancia saliente cierre su socket en `SIGTERM`, evitando `connectionReplaced`.

---

## 2. Verificar estado del sistema

- **En la aplicación:** entra como `admin` a `/inicio` (consume `GET /api/v1/system/health/detailed` y muestra los 9 módulos internos, su pool de conexiones y su outbox).
- **Desde el Cron Job:** `odontocrm-alerts` ejecuta `node tools/paas-alerts.mjs` cada 15 minutos y notifica por el bot de administración de Telegram si hay outbox atrasado, eventos en DLQ o fallo de `/health`.

---

## 3. Respaldos y restauración

### Respaldo automático

- `odontocrm-backup` corre todos los días a las 03:00 VET (`0 7 * * *`) con `node tools/paas-backup.mjs`.
- Genera un `pg_dump --format=custom --no-owner --no-acl`, lo cifra en cliente con `STORAGE_ENCRYPTION_KEY` (AES-256-GCM) y lo guarda en `<S3_PREFIX>/backups/db/odontocrm-AAAA-MM-DD_HH-MM-SS.dump.enc` junto a su manifiesto `.json`.

### Restaurar un respaldo cifrado

1. Descarga el archivo `.dump.enc` desde R2/S3.
2. Descífralo usando `decryptBlob` de `@odontocrm/storage` con la misma `STORAGE_ENCRYPTION_KEY`:
   ```bash
   node -e "
   import('node:fs').then(async fs => {
     const { decryptBlob, parseEncryptionKey } = await import('@odontocrm/storage');
     const key = parseEncryptionKey(process.env.STORAGE_ENCRYPTION_KEY);
     const enc = fs.readFileSync('respaldo.dump.enc');
     fs.writeFileSync('respaldo.dump', decryptBlob(enc, key));
   });
   "
   ```
3. Verifica el `sha256` contra el `.json` del manifiesto y restaura con `pg_restore --clean --if-exists --no-owner --no-acl -d "$DATABASE_URL" respaldo.dump`.

---

## 4. Rotación de claves y mantenimiento

- **Claves JWT (`JWT_PRIVATE_KEY_PEM` / `JWT_PUBLIC_KEY_PEM`):** al rotarlas en Render, los access tokens vigentes (15 min) caducan y los usuarios renuevan sesión con su refresh token o vuelven a iniciar sesión.
- **`STORAGE_ENCRYPTION_KEY`:** **no debe cambiarse** sin re-cifrar previamente los objetos en R2, ya que las radiografías, PDFs y la sesión Signal de WhatsApp están cifrados con ella.
- **Separar Web y Worker en el futuro:** si una clínica crece y necesitas aislar el procesador en segundo plano, cambia `PAAS_MODE=web` en el servicio HTTP y levanta un _Background Worker_ en Render con la misma imagen Docker y `PAAS_MODE=worker` (en ese caso fija `INTERNAL_SERVICE_SECRET` compartido en ambos).
