# OdontoCRM

CRM para un consultorio odontológico: gestión de citas, secretaría, historia clínica,
odontograma, récipes, reportes y auditoría — construido como **microservicios Node.js +
TypeScript** sobre **PostgreSQL**, pensado para correr en la red local de la clínica y,
más adelante, fuera de ella por VPN.

> **Estado: versión `1.2.2` — Fases 10, 11 y 12 completadas, las mejoras de resiliencia dentro, la
> batería de pruebas manuales E2E pasada completa y el periodontograma de la v1.1 en su sitio; el
> sistema está listo para la clínica.** Las diez fases del plan están implementadas y validadas:
> identidad y sesiones, pacientes, agenda, bot de Telegram y WhatsApp, secretaría y pantallas kiosko,
> historia clínica, odontograma FDI, sesiones y récipes con QR, reportes y auditoría, con el
> **modo test**, el **seed determinista**, la **observabilidad** (`npm run estado`) y el
> **despliegue probado de punta a punta** en Fedora (systemd) y Windows (PM2). La **Fase 11**
> añadió la **facturación y los pagos** (`services/billing`), y después entraron las mejoras del
> plan post-Fase 11: los eventos que agotan sus reintentos ya no se pierden en silencio, el
> personal y las pantallas se enteran de los cambios por un **canal en vivo**, el respaldo se
> **prueba solo** cada semana y los expedientes van **cifrados en reposo**. El aviso de la cita,
> además, ahora se **responde**: el paciente confirma por Telegram o WhatsApp y la «próxima
> cita» del cierre de la sesión se puede crear de verdad en la agenda ([ADR 0052](docs/adr/0052-confirmacion-de-citas-por-el-paciente.md)).
> La **Fase 12** completó la caja: el cobro se valora con la **Fecha Valor** del comprobante, se
> descompone en lo recibido, lo imputado y el **diferencial cambiario**, el **IGTF** es configurable
> con destino de caja y los libros rinden el diferencial y la percepción
> ([ADR 0069](docs/adr/0069-diferencial-cambiario-escuela-a-e-igtf-configurable.md)).
>
> **Por dónde empezar según quién seas:**
>
> | Quiero… | Documento |
> | :--- | :--- |
> | **Instalar el servidor de la clínica** | `sudo bash infra/fedora/instalar/instalar.sh` (Fedora), `powershell -ExecutionPolicy Bypass -File infra\windows\instalar\instalar.ps1` (Windows) o Blueprint PaaS en [`infra/render/INSTALL.md`](infra/render/INSTALL.md) (Render), y para detalle on-prem [`INSTALL.md`](infra/fedora/INSTALL.md) §3-bis o [`infra/windows/INSTALL.md`](infra/windows/INSTALL.md) |
> | **Poner mi consultorio, mi logo y mis colores** | [`docs/IDENTIDAD_Y_DATOS.md`](docs/IDENTIDAD_Y_DATOS.md) — datos del consultorio, marca y tema, en desarrollo y en producción |
> | **Operar el sistema ya instalado** | [`infra/fedora/RUNBOOK.md`](infra/fedora/RUNBOOK.md), [`infra/windows/RUNBOOK.md`](infra/windows/RUNBOOK.md), [`infra/render/RUNBOOK.md`](infra/render/RUNBOOK.md) y [`docs/COMANDOS_PRODUCCION.md`](docs/COMANDOS_PRODUCCION.md) |
> | **Vender y emitir licencias** | [`docs/LICENCIAMIENTO.md`](docs/LICENCIAMIENTO.md) — prueba de 30 días, licencias mensual/trimestral/anual/vitalicia, activación y modo consulta |
> | **Recuperar el servidor** (mudarlo o tras un fallo de disco) | [`docs/RECUPERACION.md`](docs/RECUPERACION.md) |
> | **Usar el consultorio** (sin terminal) | [`docs/OPERACION_CLINICA.md`](docs/OPERACION_CLINICA.md) |
> | **Conectar tablets, móviles y TVs** | [`docs/CERTIFICADO_EN_LOS_EQUIPOS.md`](docs/CERTIFICADO_EN_LOS_EQUIPOS.md) |
> | **Desarrollar** | este README y [`docs/COMANDOS.md`](docs/COMANDOS.md) |
> | **Entender las decisiones** | [`docs/adr/`](docs/adr/README.md) (78 ADRs) y [`docs/PLAN_MAESTRO_FASES.md`](docs/PLAN_MAESTRO_FASES.md) |
> | **Ver qué se probó y con qué evidencia** | [`infra/fedora/INSTALL.md` §20](infra/fedora/INSTALL.md) y [`docs/REVISION_SEGURIDAD_FASE_10.md`](docs/REVISION_SEGURIDAD_FASE_10.md) |
> | **Avisar y confirmar citas** | [`docs/OPERACION_CLINICA.md`](docs/OPERACION_CLINICA.md) §8 y [ADR 0052](docs/adr/0052-confirmacion-de-citas-por-el-paciente.md) |

---

## Requisitos

| Componente | Versión usada | Nota |
| :--- | :--- | :--- |
| Node.js | 26.10 en el servidor (mínimo 22.9) | `--env-file-if-exists` y `--watch` nativos |
| npm | 11 (workspaces) | no se usa pnpm ni Docker |
| PostgreSQL | 18 | una base de datos por servicio |
| PM2 | global (opcional) | alternativa a `systemd`; **el supervisor validado en producción es `systemd`** |
| Git | 2.55 | |

---

> **¿Es el servidor de la clínica y no una máquina de desarrollo?** Entonces esto no es lo
> que buscas: en una PC nueva, **un solo comando** hace todo (máquina, bases, usuarios,
> despliegue, TLS, firewall, respaldos y el nombre para los equipos). Hay **tres destinos
> soportados**: Fedora ([ADR 0001](docs/adr/0001-infraestructura-nativa.md)), Windows ([ADR 0050](docs/adr/0050-windows-segundo-destino-de-produccion.md)) y PaaS en **Render + GitHub** ([ADR 0078](docs/adr/0078-paas-monolito-modular-render.md)):
>
> ```bash
> # Fedora:
> sudo bash infra/fedora/instalar/instalar.sh
> ```
>
> ```powershell
> # Windows (consola de Administrador):
> powershell -ExecutionPolicy Bypass -File infra\windows\instalar\instalar.ps1
> ```
>
> Son cuatro piezas que se pueden ejecutar y comprobar por separado (preparar · aprovisionar ·
> desplegar · verificar) encadenadas por ese comando, y **una sola fuente de verdad para las
> credenciales** (`/etc/odontocrm` en Fedora, `C:\ProgramData\OdontoCRM\env` en Windows): el
> código desplegado no contiene ninguna. Detalle paso a paso en
> [`infra/fedora/INSTALL.md`](infra/fedora/INSTALL.md) §3-bis y
> [`infra/windows/INSTALL.md`](infra/windows/INSTALL.md); para una instalación que ya existe,
> `sudo odontocrm actualizar` (Fedora) o `odontocrm actualizar` (Windows). Lo de aquí abajo
> levanta una **pila de desarrollo** con recarga automática.

## Puesta en marcha (desarrollo)

```powershell
# 1. Variables de entorno: crea el .env de la raíz con la contraseña del superusuario
copy .env.example .env
notepad .env            # completa PG_ADMIN_URL=postgres://postgres:TU_PASSWORD@127.0.0.1:5432/postgres

# 2. Dependencias
npm install

# 3. Crea las 8 bases, sus roles y las credenciales de cada servicio
npm run db:bootstrap

# 4. Compila, genera las claves del JWT, migra y siembra los usuarios iniciales
npm run build
npm run keys:generate          # claves EdDSA del JWT (una sola vez; .keys/ está ignorado)
npm run db:migrate
npm run seed:users             # admin, recepcion y una cuenta de odontólogo de prueba (`prueba`) con contraseña temporal

# 5. Arranca (una sola pila a la vez: mira quién corre antes de arrancar)
npm run stack:status           # ¿hay algo corriendo? ¿quién, en qué puerto y desde cuándo?
npm run stack:dev              # todo con recarga (tsc --watch + servicios + interfaz)
#   o bien
npm run stack:fijo             # todo con PM2, sin recarga (sobrevive a la terminal)
```

La primera vez que entres, el sistema te pedirá cambiar la contraseña temporal: hasta que lo
hagas, ningún módulo queda habilitado (es una regla del servidor, no solo de la interfaz).

Credenciales sembradas (`admin` → `admin-odontocrm-2026`, `recepcion` → `recepcion-odontocrm-2026`,
`prueba` → `consultorio-odontocrm-2026`). ¿Se te olvidó alguna, o no sabes si sigue valiendo?

```powershell
npm run seed:users -- --print    # las recuerda y dice si sirven, si las cambiaron o si está bloqueada
npm run seed:users -- --reset    # las devuelve a la temporal (limpia bloqueos e intentos)
```

Comprobación rápida:

```powershell
curl http://127.0.0.1:8090/health          # el gateway responde
curl http://127.0.0.1:8090/api/v1/auth/health   # el gateway reenvía a identity
curl http://127.0.0.1:4001/ready           # identity + PostgreSQL
```

Los secretos **nunca** se versionan ni se comparten por chat: ver
[`docs/SEGURIDAD_SECRETOS.md`](docs/SEGURIDAD_SECRETOS.md).

---

## Scripts

La lista completa (con flags, requisitos, variables de entorno y problemas típicos) está en
**[`docs/COMANDOS.md`](docs/COMANDOS.md)**. Estos son los del día a día:

- [`docs/COMANDOS_PRODUCCION.md`](docs/COMANDOS_PRODUCCION.md) — comandos del servidor en producción (`sudo odontocrm …`).
- [`docs/CERTIFICADO_EN_LOS_EQUIPOS.md`](docs/CERTIFICADO_EN_LOS_EQUIPOS.md) — instalar el certificado del servidor en tablets, móviles, PCs y TVs.
- [`docs/RECUPERACION.md`](docs/RECUPERACION.md) — recuperar el servidor (servidor nuevo o fallo de disco): `odontocrm recuperar`.

| Comando | Qué hace |
| :--- | :--- |
| `npm run stack:status` | ¿Qué pila está corriendo (dev con recarga o PM2), quién la tiene y desde cuándo? |
| `npm run stack:dev` / `stack:fijo` / `stack:down` | Cambiar de modo sin dejar dos pilas vivas, o parar todo |
| `npm test` | Pruebas unitarias y de contrato (Vitest) |
| `npm run test:integration` | Suites contra PostgreSQL real (outbox, colas, sesión, pacientes, agenda, pantallas, reportes) |
| `npm run smoke:<módulo>` | Recorrido de punta a punta por el gateway: `auth`, `patients`, `agenda`, `notifications`, `screens`, `odontogram`, `clinical`, `prescription`, `reporting`, `billing` |
| `npm run e2e:flujo` | **El día completo en un navegador de verdad**: `/flujo` con Chromium (Fase 8) |
| `npm run e2e:reportes` | `/reportes` y `/auditoria` con Chromium: gráficas, seis pestañas, filtros y diff (Fase 9) |
| `npm run e2e:config` | `/configuracion` con Chromium: marca, acento, fuentes subidas y que el PDF del servidor sale con la paleta y las tipografías del panel |
| `npm run estado` | **Tablero de estado**: los 9 servicios (`/health` y `/ready`), las 9 bases, la cola, el outbox, los envíos y el disco |
| `npm run estado -- --alertas` | Solo los problemas; sale con 1 si hay alguno (es lo que corre el temporizador del servidor). Con problemas **y** bot de administración configurado, avisa por Telegram (`--sin-aviso` para solo imprimir) |
| `npm run seed:test` | **Mundo de prueba determinista**: 40 pacientes, 46 solicitudes, 42 citas, 22 historias, 27 sesiones, 22 récipes, 156 hallazgos y los 593 eventos que el sistema habría publicado |
| `npm run seed:verify` | Comprueba por huellas que lo sembrado es el mundo (12 comprobaciones) |
| `npm run seed:reset` | Quita solo lo ficticio (los datos reales y los documentos clínicos no se tocan) |
| `npm run e2e:clinica` | **La aceptación completa**: los 11 pasos del día de la clínica encadenados, con `--sin-bot` si no hay token |
| `npm run db:reset` | **Borra todo** y deja el sistema listo para usar (bases migradas + usuarios); solo en desarrollo |
| `npm run fedora:check` | Comprueba que las plantillas del despliegue Fedora no se quedaron atrás respecto al código |
| `npm run paas:check` | Comprueba que el Blueprint de Render, Dockerfile y scripts PaaS no se quedaron atrás |
| `npm run check:responsive` | Mide el desbordamiento y los solapes de la interfaz en 320/768/1024/1366/1920 con Chromium (necesita la pila en pie) |
| `npm run reports:latencia` | Llena el read model con 10.000 citas y mide los seis reportes (criterio: < 2 s cada uno) |
| `npm run db:reset -- --yes` | **Empezar de cero**: borra las 9 bases y `storage/`, y deja todo migrado y sembrado (solo consola; sin `--yes` no borra nada) |
| `npm run env:check` | ¿A algún `.env` le falta una clave de su plantilla (`.env.example`)? |
| **`npm run verify`** | **Puerta de calidad: secretos + lint + formato + compilación + pruebas unitarias** |

Antes de cerrar cualquier fase, `npm run verify` debe pasar en verde, además de
`npm run db:verify-migrations` y el humo del módulo tocado.

---

## Estructura

```
apps/gateway          API Gateway: proxy por recurso, CORS, límite de peticiones
apps/paas             Monolito modular para PaaS (Render + GitHub): gateway, SPA y 9 módulos
apps/web              SPA de React (Fase 1)
assets/clinic         Logo de respaldo (opcional) y las fuentes (.woff2) de los imprimibles
packages/contracts    Enums, estados, DTOs, utilidades puras, la marca y la semilla del consultorio
packages/events       Catálogo de eventos de dominio y sobre validado con Zod
packages/db           Pool PostgreSQL, Drizzle, migraciones, outbox y pg-boss
packages/kernel       Config validada, logger censurado, errores RFC 7807, /health y /ready
packages/pdf          Navegador Chromium compartido con cierre por inactividad (PaaS)
packages/storage      Almacén de binarios cifrado en disco o S3/R2
packages/testing      Generador determinista y fábricas para el modo test
services/<nombre>     Un servicio por contexto delimitado, con su propia base de datos (o esquema en PaaS)
infra/db              Bootstrap de bases, roles y credenciales
infra/render          Blueprint de Render, Dockerfile multi-stage y guías PaaS
infra/windows         Instalación del servidor y operación en Windows
infra/fedora          Instalación del servidor y operación en Fedora
tools                 Scripts de apoyo (verificación de secretos, migraciones)
docs                  Plan maestro, formato de historia clínica y ADRs
```

### Poner el sistema con otro odontólogo

**Se hace en la aplicación, sin recompilar.** En el **primer inicio de sesión**, el odontólogo
completa su **perfil profesional** (MPPS, especialidad, colegiatura, correo) y, si es el **titular**
(el primer odontólogo creado), también los **datos del consultorio** (nombre, razón social,
dirección, teléfonos, RIF, correo, sitio web) y sube el **logo** (un SVG). Hasta que lo haga, el
sistema **no lo deja entrar**: el servidor se lo exige igual que la contraseña temporal.

| Qué | Dónde se edita | Dónde se nota |
| :--- | :--- | :--- |
| Nombre, dirección, RIF, teléfonos, correo | **Mi perfil** (titular) o `/usuarios` (admin) | Bot, `.ics`, pantallas y el membrete de **todos** los imprimibles |
| MPPS, especialidad, colegiatura | **Mi perfil** (cada odontólogo) o `/usuarios` (admin) | Quién **firma** el récipe, el dossier y la historia |
| Logo (y marca de agua) | **Mi perfil** (titular), subiendo un SVG | Membrete y velo, en pantalla y en papel |
| Colores, **tipografías** y medidas del membrete | **Solo en el código**: `packages/contracts/src/brand.ts` | El énfasis y las fuentes de los imprimibles |

- **Todo cambio de identidad queda auditado** (`/auditoria`): quién, cuándo, qué cambió y por qué
  (el motivo es obligatorio en las ediciones).
- **`packages/contracts/src/clinic.ts` ya no se edita para esto**: queda como **respaldo neutro**
  (sin datos personales) —si no hay perfil guardado, los campos van vacíos y **no se imprime**— y como
  fuente del tipo `ClinicIdentity` y de las ayudas (`clinicFullAddress`, `clinicDentistFor`,
  `clinicContactReady`, `letterheadMissingFields`…).
- **Las cuentas** (`npm run seed:users`) siguen naciendo de `CLINIC.dentists` en desarrollo, pero son
  **cuentas de prueba** («Odontólogo prueba»); en producción se dan de alta en `/usuarios` y cada uno
  completa lo suyo.
- **¿Y si falta configurar el consultorio?** No se inventa identidad: el `.ics` y los avisos de cita se
  **difieren** (quedan en la cola con el motivo «consultorio sin configurar») hasta que el titular
  complete el registro. **No hay** ajuste por entorno: se configura una vez en la aplicación.
- Lo que falte para un membrete completo se enumera solo con `letterheadMissingFields()` (por
  ejemplo «MPPS del odontólogo»), así que el récipe avisa en vez de inventar un número.

**El paso a paso completo** —el primer acceso, Mi perfil, la **marca** (colores, dos tipografías,
logo de respaldo y marca de agua) y las vías de producción— está en
[`docs/IDENTIDAD_Y_DATOS.md`](docs/IDENTIDAD_Y_DATOS.md).

### Puertos (todos en `127.0.0.1`; la red local entra solo por el gateway)

| Servicio | Puerto | Estado |
| :--- | :-: | :--- |
| gateway | 8090 | ✅ Fase 0 |
| identity | 4001 | ✅ Fase 0 (salud) · Fase 1 (usuarios y auth) |
| patients | 4002 | ✅ Fase 2 |
| scheduling | 4003 | ✅ Fase 3 |
| notifications | 4004 | ✅ Fase 4 (Telegram) · Fase 4.1 (multicanal) · WhatsApp por Baileys (ADR 0072) |
| clinical | 4005 | ✅ Fase 6 (historia clínica) · Fase 7 (sesiones, adjuntos y récipes) |
| odontogram | 4006 | ✅ Fase 6, sesión B (odontograma FDI) · v1.1 (periodontograma) |
| screens | 4007 | ✅ Fase 5 (secretaría y pantallas con SSE) |
| reporting | 4008 | ✅ Fase 9 (read model, KPIs y auditoría UI) |
| billing | 4009 | ✅ Fase 11 (facturación y pagos) · Fase 12 (diferencial cambiario e IGTF configurable) |

Además, la Fase 10 dejó el **modo test** (`TEST_MODE`, banner y envíos bloqueados), el **seed
determinista** (`npm run seed:test`, `seed:reset`, `seed:verify`) y el **tablero de estado**
(`npm run estado`, con `--alertas` para el temporizador del servidor).

---

## Estado del sistema (panel del administrador)

`GET /api/v1/system/health/detailed` — **solo `admin`**. La puerta pregunta a los nueve servicios
**a la vez** y junta sus informes en una sola respuesta; es lo que pinta el panel de `/inicio`
(servicio, latencia, versión, conexiones del pool y eventos sin publicar del outbox).

- Los chequeos publican **cifras**, no solo «ok»: un servicio con la base al límite o con el
  outbox atascado responde igual, y sin los números no se ve.
- **Un servicio caído no rompe el informe**: sale como inalcanzable con su motivo
  (`ECONNREFUSED`, timeout). Lo que se quiere saber es *cuál* falla.
- Un servicio que responde con el outbox atrasado no es «error», pero cuenta aparte
  (`outbox: 12 sin publicar`).

Y un evento que agota sus reintentos **no se pierde**: `pg-boss` lo copia a la cola de descarte,
el vigilante lo apunta en `events.dead_letter_events` (con su motivo y sus reintentos) y avisa por
el **bot de administración** —un bot de Telegram aparte del de los pacientes, porque estos avisos
son de infraestructura—. El tablero (`npm run estado`) cuenta los de las últimas 24 h y los que
estén en el buzón sin recoger, y avisa por el mismo bot cuando encuentra problemas.

---

## API de la Fase 1 (identidad y sesión)

Todo entra por el gateway (`http://127.0.0.1:8090`). El gateway **verifica el JWT**, borra
cualquier cabecera `x-user-*` que venga del cliente y publica la identidad real para los
servicios internos.

| Método y ruta | Qué hace | Permiso |
| :--- | :--- | :--- |
| `POST /api/v1/auth/login` | Inicia sesión: token de acceso (15 min) + cookie de refresco `httpOnly` | público |
| `POST /api/v1/auth/refresh` | Rota la sesión; un token reutilizado revoca la sesión completa | cookie |
| `POST /api/v1/auth/logout` | Cierra la sesión actual | cookie |
| `GET /api/v1/auth/me` | Datos del login para el panel inferior (inicio, caducidad, IP) | sesión |
| `POST /api/v1/auth/password/change` | Cambia la propia contraseña y cierra las demás sesiones | sesión |
| `GET /api/v1/users` · `POST` · `GET/PATCH /:id` · `POST /:id/reset-password` | Gestión de usuarios (el `PATCH` exige motivo y queda auditado) | `users:manage` |
| `GET /api/v1/users/roles` | Catálogo de roles y sus permisos | `users:manage` |
| `GET /api/v1/devices` · `POST` · `DELETE /:id` | Tokens de las pantallas kiosko (el token se muestra una sola vez) | `screens:manage` |
| `GET /api/v1/audit/events` | Auditoría con filtros por fecha, usuario, acción, entidad y campo | `audit:read` |

Reglas que aplica el servidor (no solo la interfaz):

- **5 intentos fallidos bloquean la cuenta 15 minutos** (y el bloqueo queda auditado).
- Mientras la contraseña esté pendiente de cambio, **ningún** módulo responde: solo el cambio
  de contraseña.
- Los errores son **RFC 7807** (`application/problem+json`) con `detail` en español y detalle
  por campo cuando es un problema de validación.
- Toda acción sensible (accesos, cambios de usuario, contraseñas, dispositivos) deja una fila
  en `audit_events` con actor, IP, momento y valores anterior/nuevo.

---

## API de la Fase 2 (pacientes)

| Método y ruta | Qué hace | Permiso |
| :--- | :--- | :--- |
| `GET /api/v1/patients` | Lista con búsqueda (nombre, documento, teléfono), estado, tipo de documento, sexo y rango de edad | `patients:read` |
| `GET /api/v1/patients/lookup?document=…` | Resuelve una cédula escrita de cualquier forma (`V-12345678`, `v 12.345.678`); responde `{found:false}` si no existe | `patients:read` |
| `POST /api/v1/patients` | Alta de paciente (representante obligatorio para menores) | `patients:write` |
| `GET /api/v1/patients/:id` | Ficha completa con representante y número de adjuntos | `patients:read` |
| `PATCH /api/v1/patients/:id` | Edita datos **con motivo obligatorio**; el cambio queda auditado con el valor anterior y el nuevo | `patients:edit_sensitive` |
| `POST /api/v1/patients/:id/status` | Activación/desactivación con motivo | `patients:edit_sensitive` |
| `POST /api/v1/patients/:id/delete` | **Borrado lógico** con motivo: sale de listas y búsquedas y libera el documento; nada se destruye | `patients:delete` (**solo admin**) |
| `GET/POST/DELETE /api/v1/patients/:id/files[/:fileId]` | Radiografías, fotos y PDF (JPG/PNG/WEBP/PDF, máx. 20 MB) | `patients:read` / `patients:write` |
| `POST /internal/v1/patients/upsert-by-cedula` | Alta o actualización idempotente por documento, para el bot y otros servicios | secreto interno |

- **El documento es la identidad**: `V-12345678`, `v 12.345.678` y `12345678` resuelven al mismo
  paciente. Una cédula repetida responde **409** con `existingPatientId` para abrir esa ficha.
- **Quién puede qué**: `admin` todo; `secretario` y `odontologo` registran y editan pacientes (toda
  edición queda auditada con motivo); **eliminar** del registro es exclusivo del `admin`.
- **Los cambios sensibles viajan por el outbox** (en la misma transacción del cambio) hasta la
  **cola compartida** y de allí a la auditoría de identity, con `before`/`after`, motivo, usuario
  e IP. Los consumidores son idempotentes (`processed_events`).
- Los adjuntos se guardan en disco (`STORAGE_DIR`, ignorado por Git) con los metadatos en la base;
  el binario solo se sirve por un endpoint autorizado, nunca por ruta directa del sistema.

---

## API de la Fase 3 (agenda)

| Método y ruta | Qué hace | Permiso |
| :--- | :--- | :--- |
| `GET /api/v1/requests` | Cola de solicitudes con filtros (estado, canal, búsqueda por ticket/nombre/documento) y orden por ticket o antigüedad | `scheduling:read` |
| `POST /api/v1/requests` | Nueva solicitud: el **ticket** lo entrega la secuencia (`#000123`, luego `A-000001`) | `scheduling:write` |
| `POST /api/v1/requests/:id/cancel` | Cancela una solicitud que aún espera | `scheduling:write` |
| `GET /api/v1/agenda/days/:date` | Jornada del día: cupo (franjas del horario), franjas por consultorio, citas, cola y contadores | `scheduling:read` |
| `PUT /api/v1/agenda/schedule` | **Horario de atención** de uno o varios días: turnos y duración de la franja. El cupo sale de aquí; `shifts: []` cierra el día | `scheduling:write` |
| `GET/POST/PATCH/DELETE /api/v1/agenda/templates` | Plantillas de franjas por día de la semana (jornada y pausas) | `scheduling:read` / `scheduling:write` |
| `POST /api/v1/agenda/notify/preview` | **Vista previa exacta** del lote: los mensajes que se enviarán y por qué no los demás | `scheduling:read` |
| `POST /api/v1/agenda/notify` | Notifica el lote: **asegura** el aviso (no repite el que ya salió y recupera el que quedó pendiente o fallido); con `force` reenvía también a los ya notificados | `scheduling:notify` |
| `POST /api/v1/appointments` | Asigna una solicitud a una franja (o cita directa con hora manual) | `scheduling:write` |
| `GET /api/v1/appointments[/:id[/history]]` | Citas por fecha, estado o paciente, y su historial de estados | `scheduling:read` |
| `GET /api/v1/appointments/cancellations` | Cancelaciones hechas por el **paciente** por Telegram/WhatsApp (ADR 0053) | `scheduling:read` |
| `GET /api/v1/appointments/activity` | **Novedades** de citas para el inicio: quién confirmó, quién canceló y quién se arrepintió (ADR 0057) | `scheduling:read` |
| `POST /api/v1/appointments/:id/(check-in\|call\|start\|attend\|no-show\|cancel)` | Ciclo de vida según la máquina de estados; «atendido» pide motivo mientras no exista historia clínica | `scheduling:write` |
| `POST /api/v1/appointments/:id/reschedule` | Reprograma: la cita anterior queda trazada y la nueva se enlaza con ella | `scheduling:write` |
| `POST /internal/v1/requests` | Alta de solicitud desde el bot, con secreto interno | secreto interno |

- **El ticket es atómico**: lo entrega una secuencia de PostgreSQL, así que dos solicitudes
  simultáneas nunca reciben el mismo número.
- **Una sola silla**: un índice único parcial impide dos citas activas a la misma hora; repetir la
  franja responde **409** con la cita que la ocupa.
- **Sobrecupo**: solo con `scheduling:overbook` (admin) y un motivo, y queda en la auditoría.
- **Reprogramar no borra**: la cita original queda como `reprogramada`, la nueva apunta a ella y la
  secuencia `.ics` se incrementa para que los calendarios se actualicen.
- **Cancelar una cita devuelve el ticket a la cola** ([ADR 0028](docs/adr/0028-cancelar-devuelve-el-ticket.md)).

---

## API de la Fase 4.1 (avisos, canales y sesión de WhatsApp)

El servicio de notificaciones ya no habla «Telegram»: habla **intenciones** y
**canales** ([ADR 0029](docs/adr/0029-nucleo-conversacional-y-adaptadores.md)). El asistente
de 7 pasos, la cola de envíos, las plantillas y el `.ics` son los mismos para todos.

| Método y ruta | Qué hace | Permiso |
| :--- | :--- | :--- |
| `GET /api/v1/notifications` | Bandeja de envíos con filtros (estado, canal, fecha, búsqueda) | `scheduling:read` |
| `GET /api/v1/notifications/status` | Estado de **cada canal** (identidad, capacidades) y de la cola, con las conversaciones en curso | `scheduling:read` |
| `POST /api/v1/notifications/:id/retry` | Reintento manual: vuelve a la cola ahora | `scheduling:notify` |
| `POST /api/v1/notifications/:id/contacted` | Deja constancia de un aviso hecho por teléfono | `scheduling:notify` |
| `GET/PATCH/POST /api/v1/notifications/templates[/:key[/reset]]` | Plantillas editables del asistente | `scheduling:read` / `scheduling:notify` |
| `GET /api/v1/notifications/channels` | Canales vinculados (canal + dirección enmascarada + **nombre del paciente**) | `scheduling:read` |
| `POST /api/v1/notifications/channels/link-code` | Enlace `t.me/...` + QR para vincular a un paciente | `scheduling:notify` |
| `DELETE /api/v1/notifications/channels/:patientId` | Desvincula al paciente | `scheduling:notify` |
| `GET/PATCH /api/v1/notifications/settings` | **Política de cancelación del paciente**: días de antelación para cancelar una cita ya confirmada (ADR 0057) | `scheduling:cancel_policy` |
| `GET /api/v1/notifications/ics/:appointmentId` | Descarga el `.ics` archivado | `scheduling:read` |
| `GET/POST /api/v1/notifications/webhook/:canal` | **Webhook público** de Cloud API (proveedor alternativo); con Baileys no hay adaptador que lo atienda | **público** (lo valida la firma) |
| `GET/POST /api/v1/notifications/whatsapp/session[/pair\|restart\|logout]` | **Sesión de WhatsApp por Baileys**: estado, QR/código, reconexión y cierre | `settings:manage` |
| `POST /internal/v1/notifications/process` | Fuerza un ciclo de la cola (operación y pruebas) | secreto interno |
| `POST /internal/v1/notifications/admin-alert` · `GET …/admin-alert/status` | **Aviso al administrador** por el bot de administración: por aquí cuenta cualquier servicio que algo se rompió (un evento perdido, el respaldo que no restaura). Sin bot configurado responde `enviado: false` con el motivo | secreto interno |

- **El núcleo habla de intenciones, no de comandos**: Telegram traduce `/nueva` y WhatsApp
  «cita» o «quiero una cita» a la misma intención; añadir un canal es escribir un adaptador.
- **Menú de comandos en Telegram**: al pulsar `/` (o el botón junto al campo de texto) el
  paciente ve la lista, sin tener que saberse nada: `/start`, `/nueva`, `/estado`, `/mi_ticket`,
  `/cancelar` y `/ayuda`. Se registra con `setMyCommands` **desde el catálogo del contrato** en
  cada arranque (no hay que tocar BotFather), y la respuesta de la ayuda termina con esa misma
  lista, así que también la ve quien use WhatsApp, que no tiene menú. Lo que hay registrado se
  comprueba con `npm run telegram:menu` (y `-- --set` lo vuelve a registrar).
- **Adaptación por capacidades**: donde no hay botones, las opciones van **numeradas** dentro del
  texto y se guardan en la conversación, así que responder «2» vale como pulsar el botón.
- **La identidad es `(canal, dirección)`**, no un `chat_id`: la misma persona puede hablar por
  Telegram y por WhatsApp sin pisarse las conversaciones.
- **Idempotencia por `eventoId`** (`update_id` de Telegram, `key.id` de Baileys o `wamid` de
  Cloud API) en `processed_updates`.
- **WhatsApp por Baileys** (ADR 0072): el servicio abre un socket saliente y la sesión se
  vincula por QR o código desde **Configuración → Canales**; no hay webhook ni túnel para ese
  proveedor. La sesión Signal se guarda cifrada en `odonto_notifications` (ADR 0073).
  Si el paciente tiene los dos canales, el aviso prefiere **WhatsApp** (decisión D16).
- **Cómo vincular el número del consultorio**: `Configuración → Canales → WhatsApp` → activar el
  interruptor → **Vincular (QR)**. Si el interruptor o el proveedor aún no estaban guardados, el
  propio botón guarda Baileys y abre el QR. Se escanea **desde el teléfono del consultorio**
  (WhatsApp → Ajustes → **Dispositivos vinculados** → *Vincular un dispositivo*), no desde el
  teléfono del paciente. El QR caduca; si eso pasa, el panel permite generar otro sin salir.
- **Cloud API se conserva** como alternativa configurable (`whatsappProvider = cloud_api`).
  Solo en ese caso el webhook es público: Meta no manda JWT y la seguridad la da
  `x-hub-signature-256` (HMAC del cuerpo crudo con el `app_secret`). El gateway lo deja pasar
  sin token a propósito.
- **Kit de conformidad**: `services/notifications/src/canales/conformidad.test.ts` corre el mismo
  juego de pruebas contra Telegram, WhatsApp por Baileys, WhatsApp Cloud API y el adaptador
  simulado; un canal que no lo pase no entra.

---

## API de la Fase 5 (secretaría y pantallas)

Las pantallas kiosko no usan la sesión del personal: se configuran **una vez** con el
token de su dispositivo ([ADR 0030](docs/adr/0030-pantallas-kiosko-y-sse.md)), que
canjean por un JWT de rol `pantalla`, y se actualizan por **SSE**.

| Método y ruta | Qué hace | Permiso |
| :--- | :--- | :--- |
| `POST /api/v1/auth/device` | Canjea el token de la pantalla por un JWT (15 min, rol `pantalla`) | **público** |
| `GET /api/v1/screens/devices` · `POST` · `PATCH /:id` · `DELETE /:id` | Registrar pantallas, ajustar su voz y volumen, desactivarlas y **reemitir su enlace** (el `PATCH` con `tokenId`) | `screens:manage` |
| `GET /api/v1/screens/conectadas` | Cuántas pantallas están conectadas en vivo | `screens:manage` |
| `GET /api/v1/screens/device` | Ficha de **esta** pantalla, con sus ajustes | `screens:display` |
| `GET /api/v1/screens/lobby` · `GET /api/v1/screens/consultorio` | Estado de la sala y del consultorio | `screens:display` |
| `GET /api/v1/screens/lobby/stream` · `GET /api/v1/screens/consultorio/stream` | Flujo **SSE** con el estado (trama completa por cambio + latido) | `screens:display` |
| `GET /api/v1/screens/staff/stream` | Flujo **SSE del personal**: avisos de qué cambió (`clinical.session.closed`, `billing.invoice.issued`…) para que recepción y caja refresquen solas | rol del personal (`admin`, `secretario`, `odontologo`) |
| `POST /internal/v1/screens/room/critical-flags` | Datos críticos del paciente en curso (los enviará la historia clínica) | secreto interno |

- **El llamado se empuja**: la secretaría llama por `/api/v1/appointments/:id/call` y el
  displaylobby lo recibe por SSE. Reparto medido del tiempo: **outbox 15-50 ms** (el cambio de
  estado adelanta la publicación), **cola 34-514 ms** (sondeo de `pg-boss`, que no admite menos
  de 500 ms), **proyección + trama 20-50 ms** y **proxy 1 ms**; en total **~300-450 ms típico**
  (~0,8 s peor caso), y **nada de eso crece con el volumen de datos** (todas las consultas del
  camino van por índice).
- **Una pantalla desactivada deja de ver la sala**, aunque su token siga vigente.
- **El enlace de una pantalla se puede reemitir** desde `/pantallas` (el botón del enlace, en la fila):
  del token de dispositivo el servidor guarda solo su hash, así que volver a mostrar el mismo es
  imposible —se emite uno nuevo, la pantalla pasa a reconocerlo y **el enlace anterior muere en el
  acto**—. Sirve para cuando se pierde el enlace o para configurar un segundo equipo. La sesión que ya
  estuviera abierta en el televisor caduca sola con su JWT de 15 minutos.
- La **secretaría** usa las rutas de agenda ya existentes (`check-in`, `call`, `start`,
  `attend`, `no-show`); la llamada fuera de orden registra llegada y llamado para que las
  dos transiciones queden en el historial y en la auditoría.
- `npm run smoke:screens` comprueba todo el camino contra el gateway real (26 comprobaciones).
- **El personal también tiene su flujo** (`/api/v1/screens/staff/stream`, mejora 2 del plan
  post-Fase 11): mientras una pantalla kiosko recibe el **estado completo**, recepción, caja y
  consultorio reciben **avisos** de qué cambió —cerrar una sesión deja la fila de `/flujo` con el
  estado viejo y hace nacer un borrador por cobrar— y la interfaz vuelve a pedir solo lo que está
  mirando. El canal lo abre una persona con sesión: una pantalla kiosko recibe 403. No manda datos
  de pacientes: el aviso es el **tema** del evento (`clinical.session.closed`) y el dominio decide
  qué caché se invalida, así que un evento nuevo de un dominio conocido funciona sin tocar la web.

---

## API de la Fase 6 (historia clínica)

La historia clínica sigue las 11 secciones de
[`docs/formato_historia.md`](docs/formato_historia.md). Se guarda **por secciones** (bloques
JSON validados), de modo que se llena como borrador y cada transición queda en la auditoría
por el outbox (forma genérica, `entityType: medical_record`). Los antecedentes se registran en
**catálogos tipificados con «otros» inputable**, que es lo que permite segmentar en los
reportes de la Fase 9.

| Método y ruta | Qué hace | Permiso |
| :--- | :--- | :--- |
| `GET /api/v1/clinical/patients/:patientId/record` | Historia del paciente o `exists: false` (primera visita) | `clinical:read` |
| `POST /api/v1/clinical/patients/:patientId/record` | Abre la historia (idempotente) | `clinical:write` |
| `GET /api/v1/clinical/records/:id` | Historia completa con secciones, adendas y consentimiento | `clinical:read` |
| `PUT /api/v1/clinical/records/:id/sections/:sectionKey` | Guarda una sección (solo en borrador) | `clinical:write` |
| `PUT /api/v1/clinical/records/:id/consent` | Registra la aceptación del consentimiento informado | `clinical:write` |
| `POST /api/v1/clinical/records/:id/sign` | Firma: bloquea la edición (exige secciones y consentimiento) | `clinical:write` |
| `POST /api/v1/clinical/records/:id/amendments` | Adenda con motivo sobre una historia firmada | `clinical:write` |
| `POST /api/v1/clinical/records/:id/printed` | Deja constancia de la impresión (también la secretaría) | `clinical:read` |
| `GET /internal/v1/clinical/patients/:patientId/alerts` | Alertas clínicas (alergias, crónicos) del paciente | secreto interno |

- **La secretaría imprime todo**: el rol `secretario` lleva `clinical:read` (y `odontogram:read`
  desde la sesión B), pero **no** `clinical:write` (decisión 23, 2026-10-04). Imprimir es leer,
  y cada impresión deja su actor en la auditoría.
- **No se firma sin datos**: el servidor bloquea la firma si faltan las secciones obligatorias
  (motivo de consulta, anamnesis, exámenes extraoral e intraoral, diagnóstico y plan) o si no
  hay consentimiento aceptado, y lo explica con la lista de lo que falta.
- **La historia firmada es inmutable**: cualquier corrección pasa por una adenda con motivo,
  fechada y firmada por su autor.
- La interfaz vive en `/consultorio` (aviso obligatorio de **primera visita**, formulario por
  pasos con autoguardado, alertas clínicas resaltadas y vista de impresión carta en
  `/consultorio/:id/imprimir`).
- **Pendiente de la sesión B**: la pantalla del consultorio ya recibe datos críticos por
  `POST /internal/v1/screens/room/critical-flags`, pero todavía **nadie los envía**; el servicio
  clínico ya expone las alertas calculadas en su ruta interna y el envío se conecta al abrir la
  sesión clínica (Fase 7), que es cuando la cita está en la sala.

---

## API de la Fase 6B (odontograma)

El odontograma implementa
[`docs/implementation_plan_odontogram_microservice.md`](docs/implementation_plan_odontogram_microservice.md):
nomenclatura **FDI** de dos dígitos, **captura por excepción** —la pieza sana es la **ausencia de
fila**— y motor geométrico SVG sin dependencias. La dentición (permanente 11–48 o temporal 51–85)
**se deduce del propio número**: el cliente no puede contradecirla.

| Método y ruta | Qué hace | Permiso |
| :--- | :--- | :--- |
| `GET /api/v1/odontogram/patients/:patientId` | Odontograma del paciente o `exists: false` (boca sana, sin filas) | `odontogram:read` |
| `PUT /api/v1/odontogram/patients/:patientId/findings` | Registra o actualiza un hallazgo (crea el odontograma si es el primero) | `odontogram:write` |
| `POST /api/v1/odontogram/patients/:patientId/findings/batch` | Varios hallazgos en **una** transacción (carga rápida) | `odontogram:write` |
| `DELETE /api/v1/odontogram/patients/:patientId/findings` | Borra una clave natural `(pieza, cara, condición)`: la pieza vuelve a estar sana | `odontogram:write` |
| `DELETE /api/v1/odontogram/patients/:patientId/surfaces/:toothNumber/:surface` | Deja la cara sana limpiando todas sus condiciones | `odontogram:write` |
| `GET /api/v1/odontogram/patients/:patientId/history` | Histórico append-only de cambios (vista de evolución) | `odontogram:read` |
| `POST /api/v1/odontogram/patients/:patientId/printed` | Deja constancia de la impresión (también la secretaría) | `odontogram:read` |
| `GET /internal/v1/odontogram/patients/:patientId/summary` | Resumen (piezas afectadas, pendientes/completadas) para los reportes | secreto interno |

- **Una cara admite caries u restauración por estado**: `pendiente` se pinta en rojo y `completado`
  en azul (doc §7.2). **Solo `ausente` manda sobre las caras**: al registrarlo, las caras de esa
  pieza quedan *superadas* (`resolved_at`) en la misma transacción y dejan de leerse, pero **no se
  borran** —el histórico las conserva—. Los **tratamientos** (`corona`, `endodoncia`, `implante`) y
  la `extraccion_indicada` **conviven** con ellas, que es la boca normal: una corona sobre un diente
  obturado o un conducto con su restauración. Se bloquean solo las parejas imposibles (`ausente` con
  cualquier otra cosa, `implante` con `endodoncia`) y el servidor responde `409` explicando cuál
  sobra ([ADR 0032](docs/adr/0032-convivencia-de-tratamientos-con-las-caras.md), que corrige el
  [ADR 0031](docs/adr/0031-odontograma-pieza-completa-sobre-caras.md)). La regla es declarativa
  (`WHOLE_TOOTH_RULES`) y la comparten la interfaz —que desactiva el botón y dice por qué— y el
  servidor.
- **Cada cambio deja rastro por partida doble**: la fila del histórico (`tooth_finding_history`) y
  el outbox → auditoría de identity (`entityType: odontogram`), con `before`/`after`, autor y
  motivo. Los temas `odontogram.finding.recorded/removed` llevan el payload que alimentará
  `fact_clinical_event` y `mv_oral_health` en la Fase 9.
- **La interfaz** vive en `/consultorio` (pestañas **Historia clínica / Odontograma**): gráfico
  interactivo (se pulsa la cara, no un botón), **carga rápida por teclado** —«16» + `c` marca
  caries oclusal pendiente, `C` la marca completada; `a` ausente, `x` extracción indicada, `r`
  corona, `i` implante, `e` endodoncia; `v l n s d` eligen cara y `Supr` deja la cara sana—,
  deshacer, **evolución** en `/consultorio/:patientId/odontograma/historial` e **impresión carta** en
  `/consultorio/:patientId/odontograma/imprimir` (que la secretaría comparte en solo lectura); el
  informe puede incluir, con una casilla, el **historial de cambios con fechas**.
- **Se dibuja en posición anatómica** ([ADR 0033](docs/adr/0033-odontograma-en-posicion-anatomica.md)): dos filas con la **línea media** en el centro, la cara vestibular arriba en el maxilar y abajo en la mandíbula, y las piezas de la **derecha del paciente** (cuadrantes 1 y 4, y 5 y 8 temporales) **espejadas**, para que la cara mesial mire siempre a la línea media —es decir, al vecino que de verdad toca—. El número de pieza se lee siempre derecho y cada arcada lleva su nota de orientación. En incisivos y caninos (posiciones 1–3) la cara de masticación se llama **borde incisal** en toda la interfaz, aunque se guarde como `occlusal` (mismo polígono, sin migración).
- **Se maneja con el dedo**: en una tableta (`pointer: coarse`) el toque sobre una pieza abre la
  **hoja de la pieza** con caras, condición, estado y borrado en botones de ≥44 px, y el gráfico
  crece hasta que cada pieza pasa de 44 px (con desplazamiento horizontal si no cabe). La hoja usa
  el mismo modelo de selección que el teclado: marcar tres caras deja tres hallazgos en una sola
  transacción. Con ratón se sigue pulsando la cara exacta.

---

## API de la v1.1 (periodontograma)

El **periodontograma** es un documento de examen fechado: se sondean los **6 sitios** de cada
una de las 32 piezas permanentes (192 mediciones), se guarda como **un examen** con su boca en
`jsonb`, se **firma cerrando** el documento y se compara contra exámenes anteriores. Vive en el
servicio de odontograma (sin microservicios nuevos) y reutiliza sus permisos:
`odontogram:write` para sondar y cerrar, `odontogram:read` para leer, comparar e imprimir. Las
decisiones están en el [ADR 0071](docs/adr/0071-periodontograma-integrado.md) y la convención
clínica en [`docs/PERIODONTOGRAMA_BASES_CLINICAS.md`](docs/PERIODONTOGRAMA_BASES_CLINICAS.md).

| Método y ruta | Qué hace | Permiso |
| :--- | :--- | :--- |
| `POST /api/v1/odontogram/patients/:patientId/periodontograms` | Abre un examen en borrador desde el odontograma, clonando el anterior o en blanco | `odontogram:write` |
| `GET /api/v1/odontogram/patients/:patientId/periodontograms` | Listado de exámenes del más reciente al más antiguo (`?status`, `?limit`) | `odontogram:read` |
| `GET /api/v1/odontogram/patients/:patientId/periodontograms/latest` | Último examen (o `exists: false`) con la ficha del paciente para el membrete | `odontogram:read` |
| `GET /api/v1/odontogram/patients/:patientId/periodontograms/:examId` | Examen completo (boca, factores de riesgo y clasificación) | `odontogram:read` |
| `PUT /api/v1/odontogram/patients/:patientId/periodontograms/:examId` | Guarda el borrador con **revisión optimista** (409 si otra pestaña guardó) | `odontogram:write` |
| `POST /api/v1/odontogram/patients/:patientId/periodontograms/:examId/finalize` | Cierra el examen: a partir de ahí es **inmutable** (idempotente) | `odontogram:write` |
| `DELETE /api/v1/odontogram/patients/:patientId/periodontograms/:examId` | Descarta un **borrador** (un finalizado no se borra); queda auditado | `odontogram:write` |
| `GET /api/v1/odontogram/patients/:patientId/periodontograms/:examId/compare?with=…` | Comparación longitudinal sitio a sitio (deltas de PS/NIC, bolsas nuevas/resueltas) | `odontogram:read` |
| `POST /api/v1/odontogram/patients/:patientId/periodontograms/:examId/printed` | Deja constancia de la impresión (también la secretaría) | `odontogram:read` |
| `GET /internal/v1/periodontogram/patients/:patientId/summary` | Resumen del último **finalizado** para el dossier y los reportes | secreto interno |

- **Sin dato no es cero.** `pd` y `gm` son `null` hasta que se miden; un sitio sin sondar se pinta
  «—» y **no entra en ningún denominador**. Los índices (BOP %, placa %, PS/NIC medios, bolsas
  ≥ 4/5/6 mm, sitios de retratamiento EFP S3) se calculan en el contrato y los implantes se
  informan en un bloque aparte. El NIC se **deriva** (`max(0, PS − MG)`), nunca se captura.
- **El examen se congela desde el odontograma** al abrirlo (ausentes e implantes) y no vuelve a
  sincronizarse: la extracción de hoy pertenece al examen siguiente, no reescribe el de ayer. Solo
  puede haber **un borrador abierto por paciente**.
- **La clasificación AAP/EFP se sugiere, no se firma sola.** El sistema propone estadio y grado con
  **códigos de evidencia** (NIC interproximal, PS máxima, furca, movilidad, pérdida dental, tabaco,
  diabetes, HbA1c) y el odontólogo elige y firma la clasificación que queda en el documento.
- **La interfaz** es una pestaña más de `/consultorio` (`?vista=periodontograma`): dos arcadas SVG
  interactivas, tabla de los 192 sitios, **pad clínico táctil** (PS/MG, signo ±, BOP/placa/
  supuración, auto-avance y deshacer; botones ≥ 44 px y sin `<input>` numéricos), KPIs en vivo,
  modo comparación (con su botón para imprimir la evolución elegida) y lista de exámenes. El
  informe se imprime desde `/consultorio/:patientId/periodontograma/imprimir` (carta, con
  membrete, las 192 cifras y la evolución tras el sondaje —sin forzar página nueva— cuando se
  pide).
- **Cada guardado, cierre, impresión y descarte publica su evento** por el outbox
  (`odontogram.periodontogram.*`, `entityType: periodontogram`) con los KPIs y un diff legible; el
  dossier y `reporting` quedan para la v1.2, con el resumen interno ya servido.

---

## API de la Fase 7A (sesión clínica)

La sesión es la **evolución** del paciente (§11 de
[`docs/formato_historia.md`](docs/formato_historia.md)): la historia se firma una vez, y cada visita
se documenta con una sesión que nace en `borrador`, se **autoguarda** mientras el doctor escribe y
pasa a `cerrada`, que es inmutable ([ADR 0034](docs/adr/0034-sesion-clinica-evolucion.md)).

| Método y ruta | Qué hace | Permiso |
| :--- | :--- | :--- |
| `GET /api/v1/clinical/patients/:patientId/sessions` | Evolución del paciente, de la última visita a la primera | `clinical:read` |
| `POST /api/v1/clinical/patients/:patientId/sessions` | Abre la sesión del día (idempotente; abre la historia si no existía) | `clinical:write` |
| `GET /api/v1/clinical/sessions/:id` | Sesión completa con su documento | `clinical:read` |
| `PUT /api/v1/clinical/sessions/:id` | **Autoguardado**: el documento completo de la sesión | `clinical:write` |
| `POST /api/v1/clinical/sessions/:id/close` | Cierra la sesión (exige contenido mínimo) y la deja inmutable | `clinical:write` |
| `POST /api/v1/clinical/sessions/:id/amend` | Corrige una sesión cerrada **abriendo otra** en borrador, con motivo | `clinical:write` |
| `GET /api/v1/clinical/appointments/:appointmentId/sessions` | Sesiones de una cita: la secretaría sabe si el doctor ya cerró | `clinical:read` |
| `GET /internal/v1/clinical/sessions/:id/status` | Estado de la sesión, para que la **agenda** verifique el «atendido» | secreto interno |

- **El borrador se autoguarda sin ruido**: no publica evento ni auditoría (el catálogo solo tiene
  `clinical.session.created/closed/amended`) y, si el documento no cambió, no escribe nada. El acto
  clínico nace **al cerrar**, y ahí sí queda en la auditoría con su resumen, sus procedimientos y su
  actor.
- **Una sesión vacía no se cierra**: hace falta motivo, un procedimiento o un diagnóstico. Una sesión
  cerrada no se edita (`409`); la corrección abre una sesión **enmendada** con el contenido copiado
  y el motivo, y la original se conserva.
- **El autoguardado exige el documento completo** (`400` si falta algo): con los valores por defecto
  del contrato, un cliente que mandara solo el campo que tocó borraría en silencio los
  procedimientos que ya estaban.
- **Firmar la historia no cierra la evolución**: se puede abrir una sesión con la historia firmada.
- **Marcar «atendido» sin motivo ya es real**: la sesión cerrada respalda la cita
  (`appointments.clinical_session_id`). La agenda **verifica** la sesión contra el servicio clínico
  —existe, es del mismo paciente y está cerrada—, así que un identificador inventado responde `409`;
  sin sesión, el «atendido» sigue pidiendo motivo auditado (y la secretaría ve en su diálogo que la
  sesión ya está cerrada).
- **El odontograma se marca dentro de la sesión**: los hallazgos registrados con la sesión abierta
  guardan su `sessionId`, que es lo que agrupa la evolución por visita.
- **La pantalla del consultorio ya muestra los datos críticos** (alergias, crónicos,
  anticoagulantes) con semáforo de riesgo: se leen de la historia clínica en el momento de pintarlos
  ([ADR 0035](docs/adr/0035-datos-criticos-leidos-no-empujados.md)).
- La interfaz vive en `/consultorio` (pestaña **Sesión clínica**): signos vitales con sus rangos,
  examen del día, procedimientos **del catálogo** con pieza y caras, materiales, diagnóstico,
  indicaciones, próxima cita y notas internas; indicador de guardado, cierre con nota y la evolución
  anterior a la vista.
- `npm run smoke:clinical` recorre todo el camino contra el gateway real (30 comprobaciones).

---

## API de la Fase 7B (adjuntos, récipes y verificación)

Los **adjuntos** son radiografías, fotos clínicas y documentos de la sesión (con pie). El **récipe**
es un **PDF apaisado partido en dos mitades** —la copia de la farmacia y la del paciente—, con
membrete, numerado `RX-000001` y verificable por QR ([ADR 0015](docs/adr/0015-recipe-a5-en-pdf.md),
[ADR 0036](docs/adr/0036-recipe-emitido-documento-archivado.md), [ADR 0061](docs/adr/0061-recipe-en-dos-mitades-y-especialista-en-el-membrete.md),
[ADR 0065](docs/adr/0065-el-recipe-cabe-en-el-papel-de-la-clinica.md)).

| Método y ruta | Qué hace | Permiso |
| :--- | :--- | :--- |
| `GET /api/v1/clinical/sessions/:id/attachments` | Adjuntos de la sesión | `clinical:read` |
| `POST /api/v1/clinical/sessions/:id/attachments` | Sube un archivo (`multipart`: `file`, `kind`, `caption`, `toothNumber`) | `clinical:write` |
| `GET /api/v1/clinical/sessions/:id/attachments/:attachmentId` | Descarga autorizada del adjunto | `clinical:read` |
| `DELETE /api/v1/clinical/sessions/:id/attachments/:attachmentId` | Quita un adjunto (solo en sesión **borrador**) | `clinical:write` |
| `GET /api/v1/clinical/patients/:patientId/attachments` | Todos los adjuntos del paciente (ficha) | `clinical:read` |
| `GET /api/v1/clinical/medications?search=` | Catálogo de medicamentos para el autocompletado | `clinical:read` |
| `PUT /api/v1/clinical/sessions/:id/prescription` | Guarda el **borrador** del récipe de la sesión | `clinical:write` |
| `POST /api/v1/clinical/prescriptions/:id/issue` | **Emite**: número, PDF archivado y código de verificación | `clinical:write` |
| `GET /api/v1/clinical/prescriptions/:id/pdf` | Descarga el PDF archivado (imprimir es leer) | `clinical:read` |
| `POST /api/v1/clinical/prescriptions/:id/printed` | Deja constancia de la impresión o descarga | `clinical:read` |
| `POST /api/v1/clinical/prescriptions/:id/annul` | Anula con motivo (nunca se borra) | `clinical:write` |
| `GET /api/v1/clinical/patients/:patientId/prescriptions` | Historial de récipes del paciente | `clinical:read` |
| `GET /api/v1/clinical/verify/:code` | **Público**: confirma que el récipe es auténtico, sin datos clínicos | — |

- **El PDF lo compone Chromium** (Playwright) desde la plantilla del membrete —una hoja apaisada en
el **papel de la clínica** (carta apaisada de fábrica, elegible en *Configuración → Marca*), con dos mitades: la
copia de la farmacia y la del paciente—, que sale de la
  [sección editable del consultorio](packages/contracts/src/clinic.ts); si falta un dato (RIF,
  teléfono, MPPS, especialidad) el editor **avisa antes de emitir** y el récipe sale sin él.
  Se instala una vez: `npx playwright install chromium`.
- **El récipe sale en una sola hoja**: la plantilla toma su tipografía de los tres tamaños del panel
  (título, cuerpo y menudo) y el servicio **mide** el documento en Chromium con el ancho y el alto
  reales del área imprimible, y lo encaja (sin agrandar y sin bajar de 0,7) si hace falta. Un récipe
  **muy** largo (~10+ medicamentos) continúa en una segunda hoja, pero nunca deja una hoja en blanco
  ([ADR 0065](docs/adr/0065-el-recipe-cabe-en-el-papel-de-la-clinica.md)).
- **El récipe emitido es un documento cerrado**: guarda una copia de los datos del paciente y de
  cada medicamento, y el PDF se archiva con su `sha256`. Lo que se descarga después es ese mismo
  archivo; editar el catálogo o la ficha del paciente **no** reescribe lo entregado.
- **Verificación pública sin sesión**: el QR apunta a `<PUBLIC_APP_URL>/verificar/<código>`, que
  responde con el nombre del consultorio, la fecha, quién lo firmó, el nombre **abreviado** del
  paciente y si está vigente o anulado. Ni diagnóstico, ni medicamentos, ni cédula.
- **La miniatura y el visor los hace el navegador**: el archivo se pide por el endpoint autorizado
  (nunca por una URL pública) y el visor tiene zoom con botones, rueda y teclado. No hay generación
  de miniaturas en el servidor a propósito: sería una librería de imágenes para algo que el
  navegador ya sabe hacer.
- `npm run smoke:prescription` recorre todo el camino (32 comprobaciones), incluida la verificación
  pública **sin token**.

---

## Interfaz de la Fase 8 (`/flujo`)

**El día completo en una sola pantalla**, para la odontóloga que trabaja sin asistente: la cola del día
a la izquierda (con selector de fecha, buscador y contadores), el **paciente en curso** en el centro con
su expediente —historia, sesión con adjuntos y récipe, y odontograma— y las **acciones de secretaría**
en la barra superior ([ADR 0038](docs/adr/0038-permisos-del-odontologo-en-el-flujo.md)).

| Acción de la barra | Qué hace |
| :--- | :--- |
| **Registrar llegada** | Pasa la cita a «en sala de espera» |
| **Llamar** | Publica el llamado que sale en la pantalla de la sala (el 2.º llamado repite) |
| **Pasar a consulta** | Pasa la cita a «en consulta» |
| **Marcar atendido** | Cierra la visita; con la sesión clínica cerrada no pide motivo |
| **No asistió** | Inasistencia (solo después de la tolerancia de 15 min) |
| **Llamar fuera de orden** | Encadena llegada y llamado para quien no le tocaba por hora |
| **Ver historial** | Las transiciones de la cita con su actor, motivo y hora |

- **Atajos**: `F2` buscar paciente, `F4` llamar al paciente en curso y `F8` **cerrar la sesión clínica**
  de la visita (con la pregunta del récipe). No disparan con un diálogo abierto ni con
  `Ctrl`/`Alt`/`Meta`, y cada uno tiene su botón porque en la tableta no hay teclado.
- **El expediente es el mismo de `/consultorio`** (`PatientWorkspace`), así que `/flujo` no puede
  quedarse corta respecto a las rutas individuales; `/secretaria` y `/consultorio` siguen ahí y sin
  cambios.
- **Modo tableta**: una sola columna (cola arriba, expediente debajo) y botones grandes; comprobado a
  820 px.
- **Permisos**: se entra con `clinical:read`; las acciones de escritura se comprueban dentro y siguen
  las del servidor (máquina de estados + permisos).
- `npm run e2e:flujo` hace el día completo en Chromium (27 comprobaciones), **sin salir de `/flujo`**.

---

## Reportes y auditoría (Fase 9)

**`/reportes`** decide con datos: el **tablero del día** (citas, atendidas, inasistencias, pendientes,
cupo, pacientes y avisos) y **seis reportes** con los mismos filtros —fecha, rango de edad, sexo y
estado del paciente— y la misma forma: cifras, gráficas y tabla.

| Reporte | Qué muestra | Permiso |
| :--- | :--- | :--- |
| **Embudo y tasa de inasistencia** | Solicitudes → programadas → avisadas → atendidas, por día, semana o mes | `reports:read` |
| **Ocupación de la agenda** | Cupo usado por día, días completos, día de mayor demanda y **hora pico** | `reports:read` |
| **Demografía** | Pirámide por tramos de edad y sexo, con el rango editable | `reports:read` |
| **Perfil clínico** | Diabéticos, hipertensos, cardiópatas, alérgicos, anticoagulados y bifosfonatos | `reports:clinical` |
| **Salud bucal** | Caries, restauraciones y piezas ausentes por pieza y por paciente | `reports:clinical` |
| **Recetas por medicamento** | Lo más recetado en el período, con renglones y porcentaje | `reports:clinical` |

- **Exportación**: `Descargar CSV` (abre en Excel: BOM, `;` y coma decimal), `Descargar PDF`
  (carta con el membrete, compuesto en el servidor con Chromium) e `Imprimir`.
- **Los reportes clínicos exigen `reports:clinical`** ([ADR 0039](docs/adr/0039-reportes-clinicos-con-permiso-propio.md)):
  los ve el odontólogo y el administrador; la secretaría ve los operativos, y la pantalla le explica
  por qué no ve el resto en vez de ofrecerle un botón que devuelve 403.
- **De dónde salen los datos**: de `services/reporting` (puerto 4008), un **read model propio**
  alimentado por los eventos de dominio y servido desde **vistas materializadas** que se refrescan al
  cerrar cada lote y de noche ([ADR 0040](docs/adr/0040-refresco-del-read-model-de-reportes.md));
  ningún reporte consulta las bases de los demás servicios.

**`/auditoria`** responde «quién cambió qué y cuándo»: búsqueda por rango de fechas —el día completo
en hora de Venezuela—, usuario, acción, tipo e identificador de entidad y **campo** cambiado; la lista
lleva el resumen y el motivo, y el detalle muestra el **diff antes/después** (valor anterior tachado,
nuevo en negrita), el autor, la IP y la petición. `Descargar CSV` baja exactamente el listado filtrado
(tope de 5.000 eventos, avisado en la última fila).

- `npm run smoke:reporting` provoca el recorrido completo y comprueba las cifras (81 comprobaciones).
- `npm run e2e:reportes` recorre las dos pantallas en Chromium (37 comprobaciones) y deja una captura.
- `npm run reports:latencia` mide los seis reportes con 10.000 citas (**3–8 ms** en la última medición).

---

## Caja y facturación (Fases 11–12)

**`/caja`** es el mostrador del dinero: los **pendientes** (los borradores que deja el cierre de cada
sesión clínica), el **historial** de documentos con filtros, el detalle de cada factura, recibo y
nota de crédito, y los **libros fiscales** del período. El recorrido es
**sesión cerrada → borrador → precio → emisión → cobro → libros**, y ningún documento fiscal se
borra: se anula con **nota de crédito**.

| Endpoint (por el gateway) | Qué hace | Permiso |
| :--- | :--- | :--- |
| `GET /api/v1/billing/drafts` | Pendientes de caja: los borradores sin emitir | `billing:read` |
| `GET /api/v1/billing/drafts/:id` · `PUT …/items` | Leer y preciar el borrador (catálogo + **partida escrita a mano**, [ADR 0067](docs/adr/0067-partida-escrita-a-mano-en-la-factura.md)) | `billing:write` |
| `POST /api/v1/billing/drafts/:id/issue` | **Emitir**: número de software o forma libre, tasa congelada y PDF archivado ([ADR 0047](docs/adr/0047-quien-asigna-el-numero-de-la-factura.md), [0048](docs/adr/0048-el-documento-de-cobro-se-archiva.md)) | `billing:write` |
| `POST /api/v1/billing/drafts/:id/discard` | **Descartar** un borrador (no consumió número fiscal) | `billing:write` |
| `POST /api/v1/billing/invoices/:id/payments` | **Cobrar** con la **Fecha Valor** y la descomposición del cobro | `billing:collect` |
| `POST /api/v1/billing/payments/:id/void` | Anular un cobro con motivo (vuelve el saldo) | `billing:collect` |
| `GET /api/v1/billing/invoices` · `/invoices/:id` | Historial y detalle: saldo a doble tasa, Σ diferencial e IGTF acumulado | `billing:read` |
| `POST /api/v1/billing/invoices/:id/void` | **Anular la factura**: emite su **nota de crédito** (tipo `ADMINISTRATIVE` o `REFUND`) | `billing:void` |
| `GET …/invoices/:id/pdf` · `…/payments/:id/receipt` · `…/credit-notes/:id/pdf` | Los PDF archivados (factura, recibo, nota de crédito) | `billing:read` |
| `GET /api/v1/billing/rates/today` · `/rates` · `POST /rates` | La **tasa del día**: consultarla y fijarla ([ADR 0046](docs/adr/0046-tasa-bcv-historica-y-regla-de-imputacion.md)) | `billing:read` / `billing:rates` |
| `GET /api/v1/billing/forms` · `POST /forms` · `POST /forms/:id/spoil` | El **lote de formas libres** (talonario fiscal): alta y anulación de una forma | `billing:read` / `billing:rates` |
| `GET /api/v1/billing/catalog` | El arancel de servicios | `billing:read` |
| `GET /api/v1/billing/settings` · `PATCH …` | Configuración fiscal (SPE y alícuota del IGTF); **editar**, solo `admin` | `billing:read` / `settings:manage` |
| `GET /api/v1/billing/books/{sales,exchange-diff,igtf}.{csv,pdf}` · `/summary` | **Libros fiscales** del período: ventas, IGTF con arqueo y el **Estado de Ganancias y Pérdidas cambiarias**. Los PDF salen en carta horizontal con el **membrete** y folio, y no se archivan ni consumen numeración | `billing:read` |

- **La tasa es histórica y se congela por documento** ([ADR 0046](docs/adr/0046-tasa-bcv-historica-y-regla-de-imputacion.md)):
  emitir fija el valor del día y el detalle muestra la deuda «al emitir» frente a la «de hoy».
- **El cobro en bolívares se descompone en tres montos** ([ADR 0069](docs/adr/0069-diferencial-cambiario-escuela-a-e-igtf-configurable.md)):
  lo **recibido**, lo **imputado** a la tasa de emisión y el **diferencial cambiario** (ganancia o
  pérdida). La tasa del cobro es la de su **Fecha Valor** —la del comprobante bancario—, así que un
  pago del domingo se valora con la del viernes; un residuo de redondeo de hasta ±US$ 0,05 se
  **absorbe** (no quedan saldos zombi) y un sobrepago real se **rechaza**.
- **El IGTF es configurable y con destino de caja**: la alícuota y la condición de Sujeto Pasivo
  Especial se fijan en `/configuracion` ([ADR 0045](docs/adr/0045-regimen-tributario-iva-e-igtf.md)),
  y el cajero declara en qué moneda lo entregó el paciente (Caja Divisas o Banco/Caja Bs.).
- **Escuela A, sin Nota de Débito por diferencial** ([ADR 0069](docs/adr/0069-diferencial-cambiario-escuela-a-e-igtf-configurable.md)):
  el diferencial **no** se factura; se rinde con el **Estado de Ganancias y Pérdidas** y el **Reporte
  de Percepción IGTF** con su arqueo. La nota de crédito fiscal, en cambio, siempre se emite a la
  **tasa original de la factura**, y distingue la anulación administrativa (sin devolución: conserva
  el diferencial realizado) del reembolso real (lo reversa).
- **Los documentos salen en carta con el membrete de la clínica** y quedan **archivados con su
  `sha256`** en el almacén cifrado ([ADR 0048](docs/adr/0048-el-documento-de-cobro-se-archiva.md)).
- `npm run smoke:billing` recorre el mostrador entero (34 comprobaciones), incluido el caso **CP-01**
  que acordó el contador: US$ 60 a 1.000,00 Bs./US$ → 50.000 Bs. → la tasa sube a 1.020 → +200,00 Bs.
  de **diferencial cambiario**.

---

## Cómo se trabaja este repositorio

1. **Una fase = una sesión agéntica.** Al cerrar: `npm run verify` verde, commits atómicos
   (Conventional Commits), merge a `main` y tag `fase-N`.
2. **Los contratos viven en `packages/contracts`** (una sola fuente de verdad para la API,
   la base de datos y la interfaz).
3. **Cada servicio es dueño exclusivo de su base de datos.** Nada de leer tablas ajenas:
   REST interno o eventos (outbox + pg-boss).
4. **Nunca SQL construido con texto.** Consultas parametrizadas o Drizzle; el linter lo
   verifica además de la revisión.
5. **Nada de secretos versionados.** `.env` está ignorado y `tools/check-secrets.mjs` corre
   en cada `verify`.

## Documentación

- [Plan maestro por fases](docs/PLAN_MAESTRO_FASES.md)
- [Instalación e identidad del consultorio](docs/IDENTIDAD_Y_DATOS.md)
- [Política de secretos y tokens](docs/SEGURIDAD_SECRETOS.md)
- [Formato de historia clínica odontológica](docs/formato_historia.md)
- [Plan del servicio de odontograma](docs/implementation_plan_odontogram_microservice.md)
- [Bases clínicas del periodontograma (v1.1)](docs/PERIODONTOGRAMA_BASES_CLINICAS.md) · [plan y revisión de la v1.1](docs/v1.1_periodontograma/revision_critica_y_decisiones.md)
- [Decisiones de arquitectura (ADR)](docs/adr/README.md) — el [ADR 0071](docs/adr/0071-periodontograma-integrado.md) documenta el periodontograma
- **Instalación del servidor**: [en Windows](infra/windows/INSTALL.md) · [en Fedora](infra/fedora/INSTALL.md)
- **Desarrollo**: [en Windows](infra/windows/DESARROLLO.md)
