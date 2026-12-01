# Instalación en PaaS — Render + GitHub (Opción A: Monolito Modular)

> Guía para desplegar **OdontoCRM** en la nube usando **Render** conectado a **GitHub**, con una sola base **PostgreSQL gestionada** (multi-esquema) y **Cloudflare R2** (o cualquier almacenamiento S3-compatible) para adjuntos y respaldos cifrados.
>
> Las instalaciones locales on-premise ([Fedora](../fedora/INSTALL.md) y [Windows](../windows/INSTALL.md)) no se ven afectadas.

---

## 1. Requisitos previos

1. Cuenta de **GitHub** con este repositorio.
2. Cuenta de **Render** (se recomienda plan **Standard** para el servicio web por el uso de Chromium al generar PDFs de récipes, facturas y reportes; **Starter** sirve para pruebas o clínicas pequeñas).
   > **Nota:** los planes gratuitos con suspensión automática (_spin-down_) detienen la sesión de WhatsApp (Baileys), los recordatorios de citas y el refresco nocturno de reportes.
3. Un bucket de **Cloudflare R2** (recomendado: 10 GB gratis y sin costo de salida) o compatible S3 (Backblaze B2, AWS S3, Tigris).

---

## 2. Crear el bucket en Cloudflare R2

1. En el panel de Cloudflare → **R2 Object Storage** → **Create bucket** (por ejemplo `odontocrm-clinica`).
2. Ve a **Manage R2 API Tokens** → **Create API Token** con permisos **Object Read & Write** sobre ese bucket.
3. Anota:
   - `S3_ENDPOINT`: `https://<ACCOUNT_ID>.r2.cloudflarestorage.com`
   - `S3_BUCKET`: nombre del bucket
   - `S3_REGION`: `auto`
   - `S3_ACCESS_KEY_ID` y `S3_SECRET_ACCESS_KEY`

---

## 3. Generar las claves criptográficas

En tu máquina local, ejecuta:

```bash
npm run paas:keys
```

El comando imprime en consola (sin escribir archivos en el repositorio):

- `JWT_PRIVATE_KEY_PEM` y `JWT_PUBLIC_KEY_PEM` (par EdDSA en base64 de una sola línea)
- `STORAGE_ENCRYPTION_KEY` (clave AES-256-GCM de 32 bytes para adjuntos, sesión Signal de WhatsApp y respaldos)
- `TELEGRAM_WEBHOOK_SECRET` (secreto para autenticar webhooks de Telegram)
- `INTERNAL_SERVICE_SECRET`
- `SEED_PASSWORD_ADMIN` (contraseña temporal inicial del usuario `admin`)

> **Guarda `STORAGE_ENCRYPTION_KEY` en un gestor de contraseñas.** Si se pierde, no podrás descifrar los archivos almacenados en R2 ni los respaldos.

---

## 4. Desplegar con Render Blueprint

1. En Render Dashboard → **New** → **Blueprint** → selecciona tu repositorio de GitHub (el archivo [`infra/render/render.yaml`](render.yaml) es detectado automáticamente).
2. Render creará:
   - **`odontocrm-db`**: PostgreSQL 18 gestionada.
   - **`odontocrm`**: Web Service Docker (SPA + Gateway + los 9 módulos + Chromium compartido), con `preDeployCommand: node tools/paas-init.mjs` y `healthCheckPath: /health`.
   - **`odontocrm-backup`**: Cron Job diario (03:00 hora de Caracas) que sube un `pg_dump` cifrado a R2.
   - **`odontocrm-alerts`**: Cron Job cada 15 minutos que vigila outbox, DLQ y `/health`.
3. Completa las variables marcadas `sync: false` en el Environment Group `odontocrm-secrets` y la URL pública (`PUBLIC_APP_URL`, por ejemplo `https://odontocrm-xxxx.onrender.com` o tu dominio propio) en el servicio web y en `odontocrm-alerts`.
4. Lanza el despliegue. En el primer deploy, `preDeployCommand` creará los 9 esquemas, aplicará las migraciones y sembrará únicamente la cuenta `admin`.

---

## 5. Primer acceso

1. Entra por HTTPS a tu `PUBLIC_APP_URL` e inicia sesión con `admin` y el valor de `SEED_PASSWORD_ADMIN`.
2. El sistema exigirá **cambiar la contraseña temporal** de inmediato.
3. Si vas a usar **Telegram**, ve a **Configuración → Canales**, pega el token del bot y guarda: como `TELEGRAM_TRANSPORT=webhook` está activo, el servicio registrará el webhook automáticamente con `TELEGRAM_WEBHOOK_SECRET`.
4. Si vas a usar **WhatsApp (Baileys)**, enciende el canal desde **Configuración → Canales** y vincula el QR desde la bandeja.

---

## 6. Dominio propio (opcional)

Como `apps/paas` sirve la SPA y la API en el **mismo origen**, las cookies `httpOnly` (`SameSite=Lax`, `Secure`) funcionan tanto en `https://<app>.onrender.com` como en un dominio propio (`https://crm.tuclinica.com`). Si cambias a dominio propio, actualiza `PUBLIC_APP_URL` con la nueva URL HTTPS.
