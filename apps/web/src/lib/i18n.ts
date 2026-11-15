import {
  APPOINTMENT_STATUSES,
  AUDIT_ACTIONS,
  BOT_STEP_LABELS,
  CHANNELS,
  PERMISSIONS,
  ROLES,
  type AppointmentStatus,
  type BotConversationState,
  type CapacitySource,
  type Channel,
  type DocType,
  type NotificationStatus,
  type PatientFileKind,
  type PatientStatus,
  type Permission,
  type Role,
  type Sex,
  type SlotKind,
  type SlotState,
} from '@odontocrm/contracts';

/**
 * Diccionario es-VE de la interfaz. Todo texto visible sale de aquí: los
 * componentes llaman a `t('clave')` y nunca escriben literales sueltos, de modo
 * que un cambio de redacción se hace en un solo archivo.
 */
const DICCIONARIO = {
  'app.nombre': 'OdontoCRM',
  'app.lema': 'Gestión del consultorio odontológico',
  'app.pie': 'Sistema interno del consultorio · Acceso restringido',

  // --- Modo test (ADR 0020) ------------------------------------------------
  // El banner tiene que decir de un vistazo qué pasa y qué no hacer.
  'modoTest.titulo': 'MODO TEST',
  'modoTest.detalle':
    'Datos ficticios y envíos simulados: no uses esta instalación con pacientes reales.',
  'modoTest.semilla': 'Semilla {semilla}',

  // --- Comunes -------------------------------------------------------------
  'comun.cargando': 'Cargando…',
  'comun.guardando': 'Guardando…',
  'comun.enviando': 'Enviando…',
  'comun.aceptar': 'Aceptar',
  'comun.cancelar': 'Cancelar',
  'comun.cerrar': 'Cerrar',
  'comun.guardar': 'Guardar cambios',
  'comun.crear': 'Crear',
  'comun.editar': 'Editar',
  'comun.buscar': 'Buscar',
  'comun.limpiar': 'Limpiar',
  'comun.quitar': 'Quitar',
  'comun.copiar': 'Copiar',
  'comun.copiado': 'Copiado',
  'comun.reintentar': 'Reintentar',
  'comun.volver': 'Volver',
  'comun.irAInicio': 'Ir al inicio',
  'comun.recargar': 'Recargar la página',
  'comun.si': 'Sí',
  'comun.no': 'No',
  'comun.obligatorio': 'Obligatorio',
  'comun.opcional': 'Opcional',
  'comun.sinDato': '—',
  'comun.desconocido': 'Sin dato',
  /** Nombre del canal por el que habla un paciente (bandeja y conversaciones). */
  // --- Paginación de listas -------------------------------------------------
  'paginacion.anterior': 'Anterior',
  'paginacion.siguiente': 'Siguiente',
  'paginacion.porPagina': 'Por página',
  'paginacion.pagina': 'Página {pagina} de {paginas}',
  'paginacion.mostrando': 'Mostrando {desde}–{hasta} de {total}',

  'comun.canal.telegram': 'Telegram',
  'comun.canal.whatsapp': 'WhatsApp',
  'comun.canal.registro': 'Registro',
  'comun.canal.telefono': 'Teléfono',
  'comun.canal.presencial': 'Presencial',

  // --- Impresión de documentos (márgenes del papel) ------------------------
  'impresion.margen': 'Márgenes',
  'impresion.margenUnidad': 'mm',
  'impresion.margenAyuda':
    'Margen del borde de la hoja (carta), en milímetros. Se aplica al imprimir.',
  'comun.cerrarSesion': 'Cerrar sesión',
  'comun.cerrando': 'Cerrando…',

  // --- Errores de la API (se usan cuando el servidor no manda `detail`) -----
  'api.error.sinConexion':
    'No se pudo contactar con el servidor. Verifica que el servicio esté encendido e inténtalo otra vez.',
  'api.error.cancelado': 'La solicitud se canceló.',
  'api.error.400': 'La solicitud tiene datos inválidos.',
  'api.error.401': 'Tu sesión no es válida. Vuelve a entrar.',
  'api.error.403': 'No tienes permiso para hacer esta operación.',
  'api.error.404': 'No se encontró lo que buscas.',
  'api.error.409': 'El registro ya existe.',
  'api.error.422': 'Revisa los datos del formulario.',
  'api.error.423': 'La cuenta está bloqueada temporalmente.',
  'api.error.429': 'Demasiados intentos seguidos. Espera un momento y vuelve a probar.',
  'api.error.500': 'Ocurrió un error en el servidor. Inténtalo de nuevo.',
  'api.error.generico': 'No se pudo completar la operación.',
  'api.titulo.error': 'Error de la API',
  'api.titulo.sinConexion': 'Sin conexión con el servidor',
  'api.titulo.cancelado': 'Solicitud cancelada',
  'api.titulo.respuestaInvalida': 'Respuesta inesperada del servidor',
  'api.error.respuestaInvalida':
    'El servidor devolvió una respuesta que no se pudo interpretar. Revisa que las rutas /api lleguen al servicio correcto.',

  // --- Sesión --------------------------------------------------------------
  'sesion.restaurando': 'Restaurando la sesión…',
  'sesion.usuario': 'Usuario',
  'sesion.rol': 'Rol',
  'sesion.roles': 'Roles',
  'sesion.iniciada': 'Sesión iniciada',
  'sesion.iniciadaA': 'Sesión iniciada a las {hora}',
  'sesion.desde': 'Desde {tiempo}',
  'sesion.duracion': 'Duración',
  'sesion.caduca': 'Caduca {tiempo}',
  'sesion.caducidad': 'Caducidad del acceso',
  'sesion.caducaA': 'Caduca a las {hora}',
  'sesion.caducada': 'Tu sesión caducó. Vuelve a entrar para continuar.',
  'sesion.ip': 'IP',
  'sesion.equipo': 'Equipo',
  'sesion.permisos': 'Permisos',
  'sesion.permisosCuenta': '{total} permisos activos',
  'sesion.activa': 'Sesión activa',
  'sesion.refrescar': 'Renovar la sesión',

  // --- Tema ----------------------------------------------------------------
  'tema.titulo': 'Tema',
  'tema.claro': 'Claro',
  'tema.oscuro': 'Oscuro',
  'tema.sistema': 'Sistema',
  'tema.descripcion': 'Se guarda en este equipo y se recuerda al volver.',

  // --- Panel inferior ------------------------------------------------------
  'panel.titulo': 'Panel de sesión',
  'panel.abrir': 'Abrir el panel de sesión',
  'panel.cerrar': 'Cerrar el panel de sesión',
  'panel.atajo': 'Ctrl + J',
  'panel.ayuda': 'Panel de sesión · {atajo}',

  // --- Menú lateral --------------------------------------------------------
  'menu.titulo': 'Módulos del sistema',
  'menu.colapsar': 'Colapsar el menú',
  'menu.expandir': 'Expandir el menú',
  'menu.abrir': 'Abrir el menú',
  'menu.cerrar': 'Cerrar el menú',
  'menu.seccion.principal': 'Principal',
  'menu.seccion.operacion': 'Operación',
  'menu.seccion.analisis': 'Análisis',
  'menu.seccion.admin': 'Administración',

  // --- Módulos -------------------------------------------------------------
  'modulo.inicio.titulo': 'Inicio',
  'modulo.inicio.descripcion': 'Tablero de bienvenida con el estado de tu sesión.',
  'modulo.recepcion.titulo': 'Recepción',
  'modulo.recepcion.descripcion': 'Llegada de pacientes y entrega de tickets de espera.',
  'modulo.registro.titulo': 'Registro',
  'modulo.registro.descripcion': 'Registro y actualización de pacientes con motivo auditado.',
  'modulo.programacion.titulo': 'Programación',
  'modulo.programacion.descripcion': 'Jornada, cupos, franjas y notificación de citas.',
  'modulo.secretaria.titulo': 'Secretaría',
  'modulo.secretaria.descripcion': 'Calendario del día, sala de espera y acciones del flujo.',
  'modulo.consultorio.titulo': 'Consultorio',
  'modulo.consultorio.descripcion': 'Historia clínica, sesiones, odontograma y récipes.',
  'modulo.flujo.titulo': 'Flujo del día',
  'modulo.flujo.descripcion':
    'La jornada completa en una pantalla: cola del día, paciente en curso y acciones del flujo.',
  'modulo.reportes.titulo': 'Reportes',
  'modulo.reportes.descripcion': 'Indicadores operativos y clínicos del consultorio.',
  'modulo.auditoria.titulo': 'Auditoría',
  'modulo.auditoria.descripcion': 'Bitácora de accesos y de cambios sensibles.',
  'modulo.usuarios.titulo': 'Usuarios',
  'modulo.usuarios.descripcion': 'Cuentas, roles, contraseñas y bloqueos.',
  'modulo.pacientes.titulo': 'Pacientes',
  'modulo.pacientes.descripcion': 'Listado, filtros y ficha completa de cada paciente.',
  'modulo.notificaciones.titulo': 'Notificaciones',
  'modulo.notificaciones.descripcion':
    'Bandeja de envíos del bot, plantillas de mensajes y vinculación de pacientes.',
  'modulo.pantallas.titulo': 'Pantallas',
  'modulo.pantallas.descripcion': 'Dispositivos y tokens de las pantallas de sala y consultorio.',
  'modulo.configuracion.titulo': 'Configuración',
  'modulo.configuracion.descripcion':
    'Marca de los imprimibles, acento, textos de pantalla, sillones y canales.',
  'modulo.licencia.titulo': 'Licencia',
  'modulo.licencia.descripcion':
    'Estado de la prueba o de la licencia, solicitud al proveedor y activación del archivo.',

  // --- Configuración de la aplicación: módulo /configuracion (ADR 0060) -----
  'config.titulo': 'Configuración de la aplicación',
  'config.descripcion':
    'Los ajustes de toda la clínica: cómo se ven los documentos, el color de la interfaz, los textos de las pantallas, los sillones y los canales de mensajería.',
  'config.soloAdmin': 'Solo el administrador puede ver y cambiar esta configuración.',
  'config.guardado': 'Configuración guardada.',
  'config.tributario.titulo': 'Régimen tributario (IGTF)',
  'config.tributario.descripcion':
    'La percepción del IGTF y su alícuota. El resto de la facturación sigue las reglas fiscales de siempre.',
  'config.tributario.spe': 'Soy Sujeto Pasivo Especial (Agente de Percepción IGTF)',
  'config.tributario.speAyuda':
    'Lo notifica el SENIAT, no se autodeclara: al encenderlo, deja constancia de la fecha y el oficio.',
  'config.tributario.fecha': 'Fecha de la notificación del SENIAT',
  'config.tributario.oficio': 'Oficio o providencia',
  'config.tributario.alicuota': 'Alícuota del IGTF (%)',
  'config.tributario.alicuotaAyuda':
    '3,00 = 3,00 %. Se copia en cada cobro: cambiarla aquí no reescribe lo ya percibido.',
  'config.tributario.nota':
    'Con el IGTF, la base en divisas entra a Caja Divisas y el 3 % —en divisas o en bolívares— se declara aparte en cada recibo.',
  'config.tributario.guardado': 'Configuración tributaria guardada.',
  'config.error': 'No se pudo guardar la configuración',
  'config.restaurar': 'Restaurar por defecto',
  'config.desdeCodigo': 'Estos valores vienen del código; se aplican hasta que guardes aquí.',
  'config.desdeBase': 'Estos valores están guardados en el sistema.',

  'config.marca.titulo': 'Marca de los imprimibles',
  'config.marca.descripcion':
    'Colores, tipografías y medidas del membrete de los documentos (récipe, dossier, reporte, factura). El logo se cambia en Mi perfil.',
  'config.marca.logoAyuda': 'El logo del membrete se sube desde Mi perfil (titular) o /usuarios.',
  'config.marca.paleta': 'Paleta del papel',
  'config.paleta.primary': 'Color principal',
  'config.paleta.primaryInk': 'Texto sobre el principal',
  'config.paleta.accent': 'Acento',
  'config.paleta.ink': 'Texto de cuerpo',
  'config.paleta.inkStrong': 'Texto de detalle',
  'config.paleta.inkMuted': 'Texto secundario',
  'config.paleta.inkSubtle': 'Texto menudo',
  'config.paleta.line': 'Borde de tabla',
  'config.paleta.lineSoft': 'Línea suave entre filas',
  'config.paleta.tableHeadBg': 'Fondo del encabezado de tabla',
  'config.paleta.good': 'Bueno (semántico)',
  'config.paleta.warn': 'Aviso (semántico)',
  'config.paleta.bad': 'Crítico (semántico)',
  'config.marca.tipografia': 'Tipografías',
  'config.marca.familia': 'Familia de las fuentes',
  'config.marca.titulos': 'Pila de los títulos',
  'config.marca.cuerpo': 'Pila del cuerpo',
  'config.marca.tamanoTitulo': 'Tamaño del título (pt)',
  'config.marca.tamanoCuerpo': 'Tamaño del cuerpo (pt)',
  'config.marca.tamanoMenudo': 'Tamaño menudo (pt)',
  'config.marca.papel': 'Papel del récipe',
  'config.marca.papelAyuda':
    'El papel de la bandeja de la impresora. El récipe sale apaisado y partido en dos mitades; una hoja A4 (210 mm de alto) no entra en una carta y deja una segunda hoja en blanco.',
  'config.marca.papelA4': 'A4 apaisado (solo si la bandeja es A4)',
  'config.marca.papelCarta': 'Carta apaisada (el de la clínica)',
  'config.marca.medidas': 'Medidas del membrete',
  'config.marca.altoLogo': 'Alto del logo (mm)',
  'config.marca.anchoVelo': 'Ancho de la marca de agua (mm)',
  'config.marca.opacidadVelo': 'Opacidad de la marca de agua',
  'config.marca.fuentes': 'Fuentes (.woff2)',
  'config.marca.fuentesAyuda':
    'Sube archivos .woff2 (subconjunto latino) indicando la familia, su peso y su estilo. El papel y la pantalla usan los mismos archivos.',
  'config.marca.subirFuente': 'Subir fuente',
  'config.marca.peso': 'Peso',
  'config.marca.estilo': 'Estilo',
  'config.marca.estiloNormal': 'Normal',
  'config.marca.estiloItalic': 'Itálica',
  'config.marca.fuenteAyuda':
    'Elige el peso y el estilo del archivo antes de subirlo: los títulos suelen usar 700 y el cuerpo 400.',
  'config.marca.fuenteReemplaza':
    'Subir un peso y estilo que ya existen reemplaza el archivo anterior.',
  'config.marca.quitarFuente': 'Quitar',
  'config.marca.respaldo': 'De respaldo',
  'config.marca.fuenteTitulos': 'Fuente de los títulos',
  'config.marca.fuenteCuerpo': 'Fuente del cuerpo',
  'config.marca.personalizada': 'Personalizada…',
  'config.marca.vistaPrevia': 'Vista previa',
  'config.marca.avanzado': 'Avanzado: editar la pila de la fuente',
  'config.marca.pilaPersonalizada': 'Pila de la familia (CSS)',
  'config.marca.pilaAyuda':
    'Se aplica tal cual. Elige una familia en el desplegable para generarla automáticamente.',
  'config.marca.familiaNueva': '➕ Nueva familia…',
  'config.marca.nombreFamilia': 'Nombre de la familia',
  'config.marca.faltaFamilia': 'Escribe el nombre de la familia antes de subir la fuente.',
  'config.marca.pilaRequerida':
    'La pila no puede quedar vacía: elige una familia o escribe la pila de respaldo.',
  'config.marca.rangoInvalido': 'Fuera de rango: de {min} a {max}.',

  'config.membrete.titulo': 'Membrete de los imprimibles',
  'config.membrete.descripcion':
    'Cómo se pinta el bloque del consultorio en el papel: logo, tipografía del nombre, líneas, pie y marca de agua. Los datos (nombre, RIF, dirección, teléfonos, logo) se editan en Mi perfil.',
  'config.membrete.altoLogo': 'Alto del logo (mm)',
  'config.membrete.alineacionLogo': 'Posición del logo',
  'config.membrete.alineacionVertical': 'Alineación vertical del logo',
  'config.membrete.alineacionVerticalAyuda':
    'Centro lo deja a media altura del bloque de datos; útil cuando el logo es alto.',
  'config.membrete.logo.izquierda': 'Izquierda',
  'config.membrete.logo.centro': 'Centro',
  'config.membrete.logo.derecha': 'Derecha',
  'config.membrete.logo.arriba': 'Arriba',
  'config.membrete.logo.medio': 'Centrado en vertical',
  'config.membrete.logo.abajo': 'Abajo',
  'config.membrete.tipografiaNombre': 'Tipografía del nombre',
  'config.membrete.tamanoNombre': 'Tamaño del nombre (pt)',
  'config.membrete.tamanoLineas': 'Tamaño de las líneas (pt)',
  'config.membrete.lineas': 'Líneas del membrete',
  'config.membrete.lineasAyuda':
    'Elige qué datos salen y en qué orden (de arriba abajo). Una línea sin dato no se imprime.',
  'config.membrete.linea.direccion': 'Dirección y ciudad',
  'config.membrete.linea.rif': 'RIF del consultorio',
  'config.membrete.linea.contacto': 'Teléfonos y correo',
  'config.membrete.linea.web': 'Sitio web',
  'config.membrete.linea.especialista': 'Especialista que firma',
  'config.membrete.subir': 'Subir la línea',
  'config.membrete.bajar': 'Bajar la línea',
  'config.membrete.mostrar': 'Mostrar la línea',
  'config.membrete.ocultar': 'Ocultar la línea',
  'config.membrete.sinLineasOcultas':
    'Se ocultó una línea. Deja al menos una visible para que el membrete no salga vacío.',
  'config.membrete.pie': 'Pie del membrete',
  'config.membrete.pieAyuda': 'Una nota o lema propio bajo las líneas. Vacío = sin pie.',
  'config.membrete.vistaPrevia': 'Vista previa del membrete',
  'config.membrete.sinNombre': 'Nombre del consultorio',
  'config.membrete.previaSinDatos':
    'Todavía no hay datos del consultorio; la vista previa usa valores de ejemplo. Complétalos en Mi perfil.',
  'config.membrete.logoAyuda':
    'El logo del membrete y de la marca de agua es el mismo: se sube desde Mi perfil (titular) o /usuarios.',

  'config.acento.titulo': 'Color de acento de la interfaz',
  'config.acento.descripcion':
    'Cambia el color del cromo de la aplicación. Los colores clínicos del odontograma (rojo y azul) no se tocan.',

  'config.pantallas.titulo': 'Pantallas y consultorios',
  'config.pantallas.textos': 'Textos de las pantallas',
  'config.pantallas.textosAyuda':
    'Personaliza los rótulos del kiosko. Deja el campo vacío para volver al texto de fábrica.',
  'config.pantallas.sillones': 'Consultorios (sillones)',
  'config.pantallas.sillonesAyuda':
    'El sillón es el recurso que ocupa una franja. Su nombre sale en la agenda y en la TV.',
  'config.pantallas.sillonNombre': 'Nombre',
  'config.pantallas.sillonCorto': 'Etiqueta corta',
  'config.pantallas.sillonCortoAyuda':
    'Para la pantalla estrecha del consultorio (máximo 12 caracteres).',
  'config.pantallas.sillonCortoInvalido': 'La etiqueta corta admite 12 caracteres como máximo.',
  'config.pantallas.sillonOrden': 'Orden',
  'config.pantallas.sillonActivo': 'Activo',
  'config.pantallas.anadirSillon': 'Añadir consultorio',
  'config.pantallas.sillonCreado': 'Consultorio creado.',
  'config.pantallas.sillonGuardado': 'Consultorio actualizado.',

  'config.canales.titulo': 'Canales de mensajería',
  'config.canales.descripcion':
    'Tokens del bot de pacientes y del bot de administración, y la sesión de WhatsApp. Los secretos se guardan cifrados y no se vuelven a mostrar.',
  'config.canales.telegram': 'Bot de pacientes (Telegram)',
  'config.canales.token': 'Token',
  'config.canales.usuario': 'Usuario del bot (sin @)',
  'config.canales.admin': 'Bot de administración',
  'config.canales.adminChat': 'Chat del administrador',
  'config.canales.adminAviso':
    'El bot de administración toma estos cambios en ~1 minuto, sin reiniciar el servidor.',
  'config.canales.whatsapp': 'WhatsApp (vinculado por QR)',
  'config.canales.whatsappToken': 'Token (Cloud API)',
  'config.canales.whatsappPhone': 'Phone ID (Cloud API)',
  'config.canales.whatsappVerify': 'Verify token (Cloud API)',
  'config.canales.whatsappSecret': 'App secret (Cloud API)',
  'config.canales.whatsappBase': 'Base de la API (Cloud API)',
  'config.canales.whatsapp.proveedor': 'Proveedor',
  'config.canales.whatsapp.proveedorAyuda':
    'Baileys es el valor por defecto: escanea un QR desde el teléfono. Cloud API se conserva como alternativa oficial de Meta.',
  'config.canales.whatsapp.activar': 'Activar WhatsApp',
  'config.canales.whatsapp.activarAyuda':
    'Encendido y sin sesión, el canal queda «sin vincular» hasta que escanees el QR.',
  'config.canales.whatsapp.riesgoTitulo': 'Usa un número dedicado al bot',
  'config.canales.whatsapp.riesgo':
    'Mantén el teléfono encendido y con conexión. WhatsApp puede bloquear números que envían mensajes masivos; este canal está pensado para volumen bajo y solo escribe a quien te escribió antes o se vinculó con un código.',
  'config.canales.whatsapp.estado.desactivado': 'Desactivado',
  'config.canales.whatsapp.estado.sin_vincular': 'Sin vincular',
  'config.canales.whatsapp.estado.esperando_qr': 'Esperando QR',
  'config.canales.whatsapp.estado.conectando': 'Conectando',
  'config.canales.whatsapp.estado.conectado': 'Conectado',
  'config.canales.whatsapp.estado.reconectando': 'Reconectando',
  'config.canales.whatsapp.estado.sesion_cerrada': 'Sesión cerrada',
  'config.canales.whatsapp.estado.reemplazada': 'Reemplazada por otra instancia',
  'config.canales.whatsapp.estado.cloud_api': 'Cloud API (Meta)',
  'config.canales.whatsapp.sesionNoActiva':
    'La sesión de Baileys no está activa. Guarda primero el interruptor y el proveedor.',
  'config.canales.whatsapp.sinNumero': 'Número sin identificar',
  'config.canales.whatsapp.vincularQr': 'Vincular (QR)',
  'config.canales.whatsapp.vincularCodigo': 'Vincular con código',
  'config.canales.whatsapp.reconectar': 'Reconectar',
  'config.canales.whatsapp.cerrarSesion': 'Cerrar sesión',
  'config.canales.whatsapp.cerrarTitulo': 'Cerrar la sesión de WhatsApp',
  'config.canales.whatsapp.cerrarTexto':
    'El teléfono dejará de estar vinculado y los avisos de WhatsApp quedarán a la espera de un nuevo QR. Telegram no se toca.',
  'config.canales.whatsapp.vinculado': 'WhatsApp quedó vinculado y conectado',
  'config.canales.whatsapp.reconectado': 'Se pidió la reconexión de WhatsApp',
  'config.canales.whatsapp.sesionCerrada': 'Sesión de WhatsApp cerrada',
  'config.canales.whatsapp.instruccion':
    'Abre WhatsApp en el teléfono del consultorio, entra en Dispositivos vinculados y escanea el QR (o pide el código y escríbelo en el teléfono).',
  'config.canales.whatsapp.dondeTitulo': 'Dónde se vincula',
  'config.canales.whatsapp.dondeTexto':
    'Se vincula aquí mismo: pulsa «Vincular (QR)» y escanea desde el WhatsApp del consultorio, en Ajustes → Dispositivos vinculados → Vincular un dispositivo. No hace falta túnel ni token de Meta.',
  'config.canales.whatsapp.guardarParaVincular':
    'El interruptor o el proveedor todavía no están guardados. Al pulsar «Vincular» se guarda Baileys y se abre el QR en un solo paso.',
  'config.canales.whatsapp.sinSesionTitulo': 'Todavía no hay una sesión vinculada',
  'config.canales.whatsapp.sinSesionTexto':
    'Pulsa «Vincular (QR)» para generar el código. Si caduca antes de escanearlo, puedes generar otro sin salir de esta pantalla.',
  'config.canales.whatsapp.regenerarQr': 'Generar otro QR',
  'config.canales.whatsapp.errorSesion': 'No se pudo leer la sesión de WhatsApp',
  'config.canales.whatsapp.telefonoConsultorio': 'Número del consultorio',
  'config.canales.whatsapp.telefonoAyuda':
    'Escríbelo como lo marcas: 0412-1234567. Se normaliza al código del país.',
  'config.canales.whatsapp.pedirCodigo': 'Pedir código',
  'config.canales.whatsapp.preparando': 'Preparando la vinculación…',
  'config.canales.whatsapp.qrAlt': 'Código QR para vincular WhatsApp',
  'config.canales.whatsapp.qrCaduca':
    'El QR caduca en menos de un minuto. Si no aparece uno nuevo, genera otro.',
  'config.canales.whatsapp.codigoEmparejamiento': 'Escribe este código en el teléfono:',
  'config.canales.whatsapp.esperando': 'Esperando a que el teléfono termine de vincular…',
  'config.canales.whatsapp.esperaMin': 'Espera mínima entre envíos (s)',
  'config.canales.whatsapp.esperaMax': 'Espera máxima entre envíos (s)',
  'config.canales.whatsapp.topeDiario': 'Tope diario de mensajes',
  'config.canales.whatsapp.ritmoAyuda':
    'La espera se sortea entre el mínimo y el máximo (por defecto {min}–{max} s). Al superar el tope, los avisos se difieren al día siguiente sin gastar intentos.',
  'config.canales.testWhatsApp': 'Probar WhatsApp',
  'config.canales.secretoGuardado': 'Configurado',
  'config.canales.secretoVacio': 'Sin configurar',
  'config.canales.secretoAyuda': 'Déjalo vacío para no cambiarlo; escribe «-» para borrarlo.',
  'config.canales.probar': 'Probar',
  'config.canales.probando': 'Probando…',
  'config.canales.testTelegram': 'Probar bot de pacientes',
  'config.canales.testAdmin': 'Probar bot de administración',
  'config.canales.destino': 'Destino de la prueba (chat o número)',
  'config.canales.sinCifrar':
    'Aviso: la instalación no tiene clave de almacén, así que los secretos se guardan sin cifrar.',

  'config.cancelacion.titulo': 'Política de cancelación del paciente',

  // --- Reportes: módulo /reportes (Fase 9) ---------------------------------
  'reportes.titulo': 'Reportes del consultorio',
  'reportes.descripcion': 'Indicadores operativos y clínicos del período que elijas.',
  'reportes.rango': 'Del {desde} al {hasta}',
  'reportes.catalogo.vacioTitulo': 'Sin reportes para tu rol',
  'reportes.catalogo.vacio': 'Tu rol todavía no tiene reportes asignados.',

  // Pestañas y permisos: los clínicos exigen `reports:clinical` (ADR 0039).
  'reportes.pestanas.titulo': 'Reportes disponibles',
  'reportes.pestanas.clinicaBloqueada': 'Solo con el permiso de reportes clínicos.',
  'reportes.pestanas.clinicaAvisoTitulo': 'Reportes clínicos ocultos',
  'reportes.pestanas.clinicaAviso':
    'Los reportes clínicos los ve el odontólogo o el administrador.',

  // Filtros comunes a los seis reportes.
  'reportes.filtros.desde': 'Desde',
  'reportes.filtros.hasta': 'Hasta',
  'reportes.filtros.edadMin': 'Edad mínima',
  'reportes.filtros.edadMax': 'Edad máxima',
  'reportes.filtros.edadInvalida': 'La edad mínima no puede ser mayor que la máxima.',
  'reportes.filtros.sexo': 'Sexo',
  'reportes.filtros.estado': 'Estado del paciente',
  'reportes.filtros.todos': 'Todos',
  'reportes.filtros.granularidad': 'Agrupación',
  'reportes.filtros.granularidadAyuda': 'Cómo se agrupan las series de tiempo.',
  'reportes.filtros.fechasInvalidas': 'La fecha inicial no puede ser posterior a la final.',
  'reportes.filtros.rangoBloqueado': 'Corrige el rango de fechas para ver el reporte.',
  'reportes.filtros.actualizar': 'Actualizar',
  'reportes.filtros.actualizando': 'Actualizando…',
  'reportes.granularidad.day': 'Por día',
  'reportes.granularidad.week': 'Por semana',
  'reportes.granularidad.month': 'Por mes',

  // Resumen del día (`GET /reports/summary`): sus cifras no traen etiqueta.
  'reportes.resumen.titulo': 'Resumen de hoy',
  'reportes.resumen.fecha': 'Del {fecha}',
  'reportes.resumen.actualizado': 'Datos actualizados el {fecha}',
  'reportes.resumen.sinActualizar': 'El resumen del día todavía no registra una actualización.',
  'reportes.resumen.cargando': 'Cargando el resumen del día…',
  'reportes.resumen.error': 'No se pudo cargar el resumen del día',
  'reportes.resumen.citas': 'Citas de hoy',
  'reportes.resumen.citasCanceladas': 'Canceladas: {total}',
  'reportes.resumen.atendidas': 'Atendidas',
  'reportes.resumen.inasistencias': 'Inasistencias',
  'reportes.resumen.pendientes': 'Pendientes',
  'reportes.resumen.cupoLibre': 'Cupos libres',
  'reportes.resumen.cupoDetalle': 'Cupo {cupo} · asignados {asignados}',
  'reportes.resumen.activos': 'Pacientes activos',
  'reportes.resumen.enEspera': 'En espera de cita',
  'reportes.resumen.nuevos': 'Nuevos del mes',
  'reportes.resumen.notificaciones': 'Avisos: {enviadas} enviados · {fallidas} fallidos',
  'reportes.resumen.confirmadas': 'Confirmadas por el paciente',
  'reportes.resumen.confirmadasDetalle': 'De {avisadas} avisadas',

  // Reporte activo: los textos del documento los trae el contrato.
  'reportes.reporte.cargando': 'Cargando el reporte…',
  'reportes.reporte.error': 'No se pudo cargar el reporte',
  'reportes.reporte.generado': 'Generado el {fecha}',
  'reportes.reporte.actualizando': 'Actualizando…',
  'reportes.reporte.kpis': 'Cifras del período',
  'reportes.reporte.graficas': 'Gráficas',
  'reportes.reporte.sinGraficas': 'Este reporte no trae gráficas en el período.',
  'reportes.reporte.detalle': 'Detalle',
  'reportes.reporte.vacioTitulo': 'Sin datos en el período',
  'reportes.reporte.vacio': 'No hay datos con estos filtros: amplía el rango de fechas.',

  // Gráficas y tabla del documento.
  'reportes.grafica.aria': 'Gráfica de {titulo}',
  'reportes.grafica.vacia': 'La gráfica no tiene puntos en el período.',
  'reportes.grafica.tablaEquivalente': 'Los mismos datos están en la tabla de abajo.',
  'reportes.tabla.caption': 'Detalle de {reporte}',
  'reportes.tabla.recortada': 'Se muestran {filas} de {total} filas.',
  'reportes.tabla.vacioTitulo': 'Sin filas',
  'reportes.tabla.vacia': 'La tabla no trae filas con estos filtros.',

  // Exportación e impresión.
  'reportes.export.titulo': 'Exportar',
  'reportes.export.csv': 'Descargar CSV',
  'reportes.export.pdf': 'Descargar PDF',
  'reportes.export.imprimir': 'Imprimir',
  'reportes.export.etiqueta': '{reporte} en formato {formato}',
  'reportes.export.exito': 'Se descargó {archivo}.',
  'reportes.export.preparando': 'Preparando…',
  'reportes.export.imprimirAyuda': 'Se imprime la pantalla; el PDF lo genera el servidor.',
  'reportes.formato.csv': 'CSV',
  'reportes.formato.pdf': 'PDF',

  // --- Módulos en construcción --------------------------------------------
  'placeholder.titulo': 'Sección en preparación',
  'placeholder.texto':
    'Esta sección todavía no está disponible en tu instalación. La navegación y los permisos ya están listos; la funcionalidad llegará en una próxima actualización.',
  'placeholder.permiso': 'Permiso que lo habilita',
  'placeholder.ruta': 'Ruta',
  'placeholder.disponible': 'Disponible',

  // --- Login ---------------------------------------------------------------
  'login.titulo': 'Entrar al sistema',
  'login.subtitulo': 'Usa tu usuario del consultorio',
  'login.usuario': 'Usuario',
  'login.usuarioPlaceholder': 'tu.usuario',
  'login.contrasena': 'Contraseña',
  'login.entrar': 'Entrar',
  'login.entrando': 'Entrando…',
  'login.mostrarContrasena': 'Mostrar la contraseña',
  'login.ocultarContrasena': 'Ocultar la contraseña',
  'login.avisoBloqueo':
    'Tras {intentos} intentos fallidos la cuenta queda bloqueada {minutos} minutos.',
  'login.bloqueada': 'Cuenta bloqueada',
  'login.credenciales': 'No se pudo entrar',

  // --- Inicio --------------------------------------------------------------
  'inicio.saludo': 'Hola, {nombre}',
  'inicio.fecha': 'Hoy es {fecha}',
  'inicio.tablero': 'Tu tablero',
  'inicio.tableroTexto':
    'Este es el punto de partida: desde aquí llegas a los módulos que tu rol tiene permitidos.',
  'inicio.tuRol': 'Tu rol',
  'inicio.puedesHacer': 'Lo que puedes hacer',
  'inicio.sinPermisos': 'Tu rol todavía no tiene permisos asignados.',
  'inicio.modulos': 'Módulos disponibles',
  'inicio.sinModulos': 'Tu rol no tiene módulos adicionales por ahora.',
  'inicio.abrir': 'Abrir',
  'inicio.estado': 'Estado del sistema',
  'inicio.estado.servidor': 'Servidor',
  'inicio.estado.conectado': 'Conectado',
  'inicio.estado.sinConexion': 'Sin conexión',
  'inicio.estado.comprobando': 'Comprobando…',
  'inicio.estado.detalle':
    'La interfaz consulta la API en {ruta} bajo el mismo origen, con la cookie de refresco httpOnly.',
  'inicio.estado.revisar': 'Volver a comprobar',
  'inicio.pantallaNota':
    'Esta cuenta es para las pantallas de la clínica: abre el enlace del kiosko que el administrador genera en el módulo Pantallas (/pantalla/lobby o /pantalla/consultorio) en el equipo del televisor. Aquí no hay módulos que mostrar.',
  'inicio.debeCambiar':
    'Estás usando una contraseña temporal. Cámbiala para dejar de ver este aviso.',
  'inicio.cambiarAhora': 'Cambiar la contraseña',
  // Novedades de citas (ADR 0057): lo que el paciente hace con su cita.
  'inicio.novedades.titulo': 'Novedades',
  'inicio.novedades.descripcion':
    'Lo último que hicieron los pacientes con sus citas por Telegram o WhatsApp.',
  'inicio.novedades.cargando': 'Cargando las novedades…',
  'inicio.novedades.error': 'No se pudieron cargar las novedades.',
  'inicio.novedades.vacio': 'Todavía no hay novedades de citas.',
  'inicio.novedades.verTodas': 'Ver las {total}',
  'inicio.novedades.verMenos': 'Ver menos',
  'inicio.novedades.confirmada': 'dio cita y confirmó',
  'inicio.novedades.cancelada': 'dio cita y canceló',
  'inicio.novedades.confirmadaYCancelada': 'confirmó primero, pero luego canceló.',

  // --- Cambio de contraseña ------------------------------------------------
  'contrasena.titulo': 'Cambiar la contraseña',
  'contrasena.tituloObligatorio': 'Debes cambiar tu contraseña',
  'contrasena.textoObligatorio':
    'Estás usando una contraseña temporal. Define una propia para poder usar el sistema.',
  'contrasena.texto': 'Actualiza tu contraseña cuando lo necesites.',
  'contrasena.actual': 'Contraseña actual',
  'contrasena.nueva': 'Contraseña nueva',
  'contrasena.nuevaAyuda': 'Mínimo 10 caracteres y distinta de la actual.',
  'contrasena.repetir': 'Repite la contraseña nueva',
  'contrasena.enviar': 'Cambiar la contraseña',
  'contrasena.ok': 'Contraseña actualizada. Ya puedes usar el sistema.',
  'contrasena.politica':
    'La contraseña se guarda cifrada con scrypt; nunca se almacena en texto plano.',

  // --- Identidad del consultorio: primer acceso y Mi perfil (ADR 0056) ------
  'perfil.completar.titulo': 'Completa tu perfil profesional',
  'perfil.completar.texto':
    'Estos datos firman tus documentos: el MPPS y la especialidad salen impresos en el récipe.',
  'perfil.completar.avisoTitulo': 'Es tu primer acceso',
  'perfil.completar.avisoTexto':
    'Hasta que completes el perfil, el sistema no te deja usar los módulos. Se pide una sola vez.',
  'perfil.completar.enviar': 'Guardar y entrar',
  'perfil.completar.errorValidacion':
    'Revisa los datos: falta algún campo obligatorio por completar.',
  'perfil.completar.pie':
    'Podrás editarlo después en «Mi perfil». Cada cambio queda registrado en la auditoría.',
  'perfil.profesional.titulo': 'Tus datos profesionales',
  'perfil.campo.mpps': 'MPPS',
  'perfil.campo.mppsAyuda': 'Número del Ministerio del Poder Popular para la Salud.',
  'perfil.campo.especialidad': 'Especialidad',
  'perfil.campo.especialidadPlaceholder': 'Odontología general, Endodoncia…',
  'perfil.campo.colegiatura': 'Colegiatura o cédula profesional',
  'perfil.campo.correo': 'Correo de contacto',
  'perfil.consultorio.titulo': 'Datos del consultorio',
  'perfil.consultorio.ayuda':
    'Eres el titular: estos datos encabezan todos los documentos del consultorio.',
  'perfil.consultorio.nombre': 'Nombre del consultorio (línea 1)',
  'perfil.consultorio.nombreLinea2': 'Nombre del consultorio (línea 2)',
  'perfil.consultorio.nombreAyuda':
    'El membrete imprime el nombre tal como lo escribas: parte lo que haga falta en dos líneas. La línea 2 es opcional.',
  'perfil.consultorio.direccion': 'Dirección',
  'perfil.consultorio.ciudad': 'Ciudad y estado',
  'perfil.consultorio.rif': 'RIF',
  'perfil.consultorio.telefono': 'Teléfono',
  'perfil.consultorio.telefonoAyuda': 'Como debe leerse en el papel.',
  'perfil.consultorio.correo': 'Correo',
  'perfil.consultorio.logo': 'Logo',
  'perfil.consultorio.logoAyuda': 'Un SVG. Sale en el membrete y como marca de agua.',
  'perfil.mio.titulo': 'Mi perfil profesional',
  'perfil.mio.descripcion':
    'El MPPS y la especialidad que firman tus récipes y tu expediente. Los cambios quedan auditados.',
  'perfil.mio.editarConsultorio': 'Editar los datos del consultorio',
  'perfil.mio.motivo': 'Motivo del cambio',
  'perfil.mio.motivoAyuda': 'Queda registrado en la auditoría.',
  'perfil.mio.guardar': 'Guardar cambios',
  'perfil.mio.ok': 'Perfil actualizado.',
  'perfil.mio.consultorioOk': 'Datos del consultorio actualizados.',
  'perfil.mio.logoOk': 'Logo actualizado.',
  'perfil.mio.sinPerfil': 'Todavía no has completado tu perfil profesional.',
  'perfil.mio.error': 'No se pudo cargar tu perfil.',
  'perfil.mio.faltantes': 'Faltan datos del membrete:',
  // Una cuenta sin rol Odontólogo (Administración, Secretaría) nunca tiene perfil
  // profesional: no firma documentos. Se dice así, en vez del aviso de «te falta
  // completarlo», que sería engañoso (nadie lo va a completar).
  'perfil.mio.noAplicaTitulo': 'Tu cuenta no firma documentos',
  // El título de la tarjeta tampoco puede decir «perfil profesional» para quien no lo tiene.
  'perfil.mio.tituloCuenta': 'Tu cuenta',
  'perfil.mio.noAplicaTexto':
    'El perfil profesional —MPPS, especialidad y colegiatura— es de las cuentas con rol Odontólogo: esos datos salen impresos en el récipe y en la historia clínica. Tu cuenta no los necesita, así que aquí no hay nada que completar.',
  'perfil.mio.noAplicaAccion': 'Administrar las cuentas',
  'perfil.mio.descripcionAdmin':
    'Tu cuenta no firma documentos, así que no tiene perfil profesional: esa parte la llenan los odontólogos.',

  // --- Módulo Mi perfil ----------------------------------------------------
  'modulo.miPerfil.titulo': 'Mi perfil',
  'modulo.miPerfil.descripcion':
    'Tus datos profesionales (MPPS, especialidad) y, si eres el titular, los del consultorio.',

  // --- Perfil profesional visto desde /usuarios (el administrador) ----------
  'usuarios.perfil.titulo': 'Perfil profesional',
  'usuarios.perfil.ayuda':
    'El MPPS y la especialidad que firman sus documentos. Cada cambio queda auditado.',
  'usuarios.perfil.cargando': 'Cargando el perfil…',
  'usuarios.perfil.pendienteTitulo': 'Todavía no lo ha completado',
  'usuarios.perfil.pendienteTexto':
    'El odontólogo aún no ha entrado a completar su perfil. Puedes rellenarlo aquí.',
  'usuarios.perfil.guardar': 'Guardar perfil profesional',
  'usuarios.perfil.ok': 'Perfil profesional actualizado.',
  'usuarios.perfil.error': 'Revisa los datos del perfil.',

  // --- Usuarios ------------------------------------------------------------
  'usuarios.titulo': 'Usuarios',
  'usuarios.descripcion': 'Cuentas del consultorio, roles, contraseñas y bloqueos.',
  'usuarios.nuevo': 'Nuevo usuario',
  'usuarios.buscar': 'Buscar',
  'usuarios.buscarPlaceholder': 'Usuario o nombre completo',
  'usuarios.columna.usuario': 'Usuario',
  'usuarios.columna.nombre': 'Nombre completo',
  'usuarios.columna.roles': 'Roles',
  'usuarios.columna.estado': 'Estado',
  'usuarios.columna.ultimoAcceso': 'Último acceso',
  'usuarios.columna.creado': 'Creado',
  'usuarios.columna.acciones': 'Acciones',
  'usuarios.estado.activo': 'Activo',
  'usuarios.estado.inactivo': 'Inactivo',
  'usuarios.estado.bloqueado': 'Bloqueado',
  'usuarios.estado.debeCambiar': 'Contraseña temporal',
  'usuarios.intentos': '{intentos} intentos fallidos',
  'usuarios.sinResultados': 'Sin resultados',
  'usuarios.vacio': 'No hay usuarios que coincidan con la búsqueda.',
  'usuarios.paginacion': 'Página {pagina} de {paginas} · {total} usuarios',
  'usuarios.anterior': 'Anterior',
  'usuarios.siguiente': 'Siguiente',
  'usuarios.porPagina': 'Por página',
  'usuarios.indicador': 'Mostrando {desde}–{hasta} de {total}',
  'usuarios.nunca': 'Nunca',
  'usuarios.creado': 'Usuario creado.',
  'usuarios.actualizado': 'Usuario actualizado.',
  'usuarios.activado': 'Usuario activado.',
  'usuarios.desactivado': 'Usuario desactivado.',
  'usuarios.cargando': 'Cargando usuarios…',
  'usuarios.error': 'No se pudieron cargar los usuarios.',
  'usuarios.acciones': 'Acciones para {usuario}',
  'usuarios.acciones.editar': 'Editar',
  'usuarios.acciones.restablecer': 'Restablecer contraseña',
  'usuarios.acciones.activar': 'Activar',
  'usuarios.acciones.desactivar': 'Desactivar',
  'usuarios.acciones.tuCuenta': 'No puedes desactivar tu propia cuenta.',
  'usuarios.acciones.activarTitulo': 'Activar a {usuario}',
  'usuarios.acciones.desactivarTitulo': 'Desactivar a {usuario}',
  'usuarios.acciones.activarTexto': 'El usuario podrá volver a entrar con su contraseña actual.',
  'usuarios.acciones.desactivarTexto':
    'El usuario no podrá entrar al sistema. Su historial y su auditoría se conservan.',

  // Formulario de usuario
  'usuarios.form.crearTitulo': 'Nuevo usuario',
  'usuarios.form.editarTitulo': 'Editar {usuario}',
  'usuarios.form.descripcion':
    'Los cambios de usuarios y contraseñas quedan registrados en la auditoría.',
  'usuarios.form.usuario': 'Usuario',
  'usuarios.form.usuarioAyuda':
    'Entre 3 y 32 caracteres: minúsculas, números, punto, guion o guion bajo.',
  'usuarios.form.nombre': 'Nombre completo',
  'usuarios.form.correo': 'Correo electrónico',
  'usuarios.form.correoAyuda': 'Opcional; se usa solo para contacto interno.',
  'usuarios.form.contrasena': 'Contraseña inicial',
  'usuarios.form.contrasenaAyuda': 'Mínimo 10 caracteres. El usuario podrá cambiarla.',
  'usuarios.form.roles': 'Roles',
  'usuarios.form.rolesAyuda': 'Los permisos se suman; abajo ves el resultado.',
  'usuarios.form.permisos': 'Permisos que otorgan los roles elegidos',
  'usuarios.form.sinPermisos': 'Elige al menos un rol para ver sus permisos.',
  'usuarios.form.mustChange': 'Pedir cambio de contraseña al entrar',
  'usuarios.form.mustChangeAyuda':
    'Recomendado: así el usuario define su propia contraseña y nadie más la conoce.',
  'usuarios.form.activo': 'Usuario activo',
  'usuarios.form.activoAyuda': 'Un usuario inactivo no puede entrar al sistema.',
  'usuarios.form.motivo': 'Motivo del cambio',
  'usuarios.form.motivoAyuda': 'Obligatorio: queda registrado en la auditoría.',
  'usuarios.form.motivoPlaceholder': 'p. ej. Rotación del personal de secretaría',
  'usuarios.form.motivoLargo': 'El motivo es demasiado largo',
  'usuarios.form.estado': 'Estado',
  'usuarios.form.crear': 'Crear usuario',

  // Restablecer contraseña
  'usuarios.reset.titulo': 'Restablecer la contraseña de {usuario}',
  'usuarios.reset.texto':
    'Si dejas la contraseña vacía, el servidor genera una temporal y se muestra una sola vez.',
  'usuarios.reset.nueva': 'Contraseña nueva',
  'usuarios.reset.nuevaAyuda': 'Opcional. Si la escribes, debe tener al menos 10 caracteres.',
  'usuarios.reset.motivoCorto': 'Indica el motivo del restablecimiento',
  'usuarios.reset.ok':
    'Contraseña restablecida. El usuario deberá cambiarla la próxima vez que entre.',
  'usuarios.reset.enviar': 'Restablecer',
  'usuarios.reset.temporalTitulo': 'Contraseña temporal',
  'usuarios.reset.temporalAviso':
    'Cópiala ahora y entrégala en mano: no se volverá a mostrar. El usuario deberá cambiarla al entrar.',
  'usuarios.reset.copiada': 'Contraseña copiada al portapapeles.',
  'usuarios.reset.sinTemporal':
    'La contraseña se restableció, pero el servidor no devolvió ninguna temporal.',

  // --- Pacientes (Fase 2) --------------------------------------------------
  'pacientes.doc.tipo': 'Tipo',
  'pacientes.doc.numero': 'Número de documento',
  'pacientes.doc.numeroPlaceholder': '12.345.678',
  'pacientes.doc.placeholder': 'V-12.345.678, pasaporte o código del menor',
  'pacientes.doc.ayuda':
    'Puedes escribir o pegar el documento en cualquier forma: V-12345678, v 12.345.678 o 12345678.',
  'pacientes.doc.tipoV': 'V · Venezolano',
  'pacientes.doc.tipoE': 'E · Extranjero',
  'pacientes.doc.tipoP': 'P · Pasaporte',
  'pacientes.doc.tipoSC': 'SC · Menor sin cédula',
  'pacientes.doc.invalido': 'Revisa el documento',
  'pacientes.doc.avisoSC':
    'Menor sin cédula: se guarda con un código temporal SC. Cuando obtenga su cédula se promueve el mismo registro y la historia clínica se conserva.',

  'pacientes.estado.en_espera_cita': 'En espera de cita',
  'pacientes.estado.activo': 'Activo',
  'pacientes.estado.inactivo': 'Inactivo',
  'pacientes.sexo.M': 'Masculino',
  'pacientes.sexo.F': 'Femenino',
  'pacientes.sexo.O': 'Otro',
  'pacientes.sensible': 'Dato sensible',
  'pacientes.ficticio': 'Dato de prueba',
  'pacientes.ficticioTexto':
    'Este paciente es un dato ficticio del modo test: no corresponde a una persona real.',
  'pacientes.menor': 'Menor de edad',

  'pacientes.campo.fullName': 'Nombre completo',
  'pacientes.campo.docNumber': 'Documento',
  'pacientes.campo.birthDate': 'Fecha de nacimiento',
  'pacientes.campo.phone': 'Teléfono',
  'pacientes.campo.phoneAlt': 'Teléfono de emergencias',
  'pacientes.campo.email': 'Correo electrónico',
  'pacientes.campo.address': 'Dirección',
  'pacientes.campo.occupation': 'Ocupación',
  'pacientes.campo.notes': 'Notas',
  'pacientes.campo.sex': 'Sexo',
  'pacientes.campo.sexoPlaceholder': 'Selecciona el sexo',
  'pacientes.campo.status': 'Estado',
  'pacientes.campo.docType': 'Tipo de documento',
  'pacientes.campo.guardian': 'Representante',

  // Formulario de paciente
  'pacientes.form.seccion': 'Datos del paciente',
  'pacientes.form.seccionContacto': 'Contacto',
  'pacientes.form.seccionNotas': 'Notas',
  'pacientes.form.edad': '{edad} años',
  'pacientes.form.edadCalculada': 'Edad calculada: {edad} años',
  'pacientes.form.edadAviso': 'Revisa la fecha de nacimiento: la edad calculada es {edad} años.',
  'pacientes.form.telefonoAyuda': 'Por ejemplo 0412-1234567.',
  'pacientes.form.telefonoEmergenciaAyuda': 'A quién avisar en caso de emergencia.',
  'pacientes.form.correoAyuda': 'Opcional; se usa para avisos de cita.',
  'pacientes.form.notasAyuda': 'Motivo de consulta, alergias referidas u otra observación breve.',
  'pacientes.form.guardianTitulo': 'Representante del menor',
  'pacientes.form.guardianMotivo':
    'El paciente es menor de edad ({edad} años): la historia clínica necesita un adulto responsable. Los cuatro datos del representante son obligatorios.',
  'pacientes.form.guardianNombre': 'Nombre y apellido',
  'pacientes.form.guardianDocumento': 'Documento del representante',
  'pacientes.form.guardianParentesco': 'Parentesco',
  'pacientes.form.guardianParentescoPlaceholder': 'Madre, padre, abuela…',
  'pacientes.form.guardianTelefono': 'Teléfono del representante',
  'pacientes.form.guardianOpcional': 'Opcional',

  // Registro (autocompletado por cédula)
  'registro.titulo': 'Registro de pacientes',
  'registro.descripcion':
    'Escribe la cédula y el sistema busca el paciente: si ya existe se abre su ficha en solo lectura.',
  'registro.buscar': 'Buscar',
  'registro.buscando': 'Buscando…',
  'registro.noEncontrado': 'No hay registro con ese documento',
  'registro.noEncontradoTexto':
    'No existe ningún paciente con {documento}. Puedes registrarlo ahora: el documento queda cargado en el formulario.',
  'registro.registrar': 'Registrar paciente',
  'registro.otroDocumento': 'Buscar otro documento',
  'registro.creado': 'Paciente registrado con el documento {documento}.',
  'registro.duplicado': 'Ya existe un paciente con ese documento',
  'registro.duplicadoTexto':
    'El documento {documento} ya está registrado. Abre esa ficha en lugar de crear un duplicado.',
  'registro.abrirExistente': 'Abrir el paciente existente',
  'registro.errorBusqueda': 'No se pudo completar la búsqueda.',
  'registro.volverBusqueda': 'Volver a la búsqueda por documento',
  'registro.acciones': 'Acciones',

  // Alta
  'pacientes.alta.titulo': 'Nuevo paciente',
  'pacientes.alta.descripcion':
    'Los campos marcados con * son obligatorios. Los textos se guardan limpios y el documento no se puede repetir.',
  'pacientes.alta.enviar': 'Registrar paciente',
  'pacientes.alta.revisar': 'Revisa los campos marcados antes de continuar.',
  'pacientes.alta.revisarDetalle': 'Revisa los campos marcados antes de continuar: {detalle}',

  // Ficha en solo lectura
  'pacientes.lectura.rotulo': 'Modo lectura',
  'pacientes.lectura.texto':
    'Estás viendo la ficha sin permiso para modificarla. Para cambiarla pulsa «Editar» y escribe el motivo.',
  'pacientes.lectura.sinPermiso':
    'Tu rol solo puede consultar: la edición de datos sensibles la hace secretaría o administración.',

  // Edición con motivo y confirmación
  'pacientes.editar.titulo': 'Editar la ficha',
  'pacientes.editar.boton': 'Editar',
  'pacientes.editar.habilitado': 'Editando',
  'pacientes.editar.motivoTitulo': 'Motivo del cambio',
  'pacientes.editar.motivoTexto':
    'Todo cambio de paciente queda en la auditoría con su justificación. Escribe el motivo (mínimo 3 caracteres) para habilitar los campos.',
  'pacientes.editar.motivo': 'Motivo',
  'pacientes.editar.motivoPlaceholder': 'p. ej. Corrige el teléfono que dio el paciente',
  'pacientes.editar.habilitar': 'Habilitar los campos',
  'pacientes.editar.salir': 'Salir de la edición',
  'pacientes.editar.revisar': 'Revisar y guardar',
  'pacientes.editar.sinCambios': 'No cambiaste ningún dato: no hay nada que guardar.',
  'pacientes.editar.ok': 'Paciente actualizado. El cambio quedó en la auditoría.',
  'pacientes.editar.error': 'No se pudo guardar el cambio.',
  'pacientes.editar.sinPermiso': 'No tienes permiso para editar datos sensibles del paciente.',

  // Confirmación de los cambios
  'pacientes.confirmar.titulo': 'Confirmar los cambios',
  'pacientes.confirmar.texto':
    'Revisa qué cambia antes de guardar. Los cambios de datos sensibles quedan en la auditoría con tu motivo.',
  'pacientes.confirmar.columna': 'Campo',
  'pacientes.confirmar.antes': 'Valor anterior',
  'pacientes.confirmar.despues': 'Valor nuevo',
  'pacientes.confirmar.sensibles':
    'Los campos marcados como sensibles quedan en la auditoría con tu motivo.',
  'pacientes.confirmar.motivo': 'Motivo',
  'pacientes.confirmar.total': '{total} cambio(s)',
  'pacientes.confirmar.enviar': 'Confirmar y guardar',

  // Cambio de estado
  'pacientes.estado.titulo': 'Cambiar el estado de {paciente}',
  'pacientes.estado.boton': 'Cambiar estado',
  'pacientes.estado.nuevo': 'Estado nuevo',
  'pacientes.estado.motivo': 'Motivo del cambio',
  'pacientes.estado.texto':
    'El estado se cambia con motivo y queda registrado en la auditoría del paciente.',
  'pacientes.estado.ok': 'Estado actualizado.',
  'pacientes.estado.activoTexto':
    'El paciente vuelve a la lista de activos: podrá agendarse y atenderse con normalidad.',
  'pacientes.estado.inactivoTexto':
    'El paciente queda inactivo: no se agendarán citas nuevas, pero su historia y sus adjuntos se conservan.',
  'pacientes.estado.esperaTexto':
    'El paciente queda «en espera de cita»: está registrado y pendiente de programar.',

  // Borrado lógico (solo admin)
  'pacientes.borrar.boton': 'Eliminar del registro',
  'pacientes.borrar.titulo': 'Eliminar a {paciente} del registro',
  'pacientes.borrar.texto':
    'Se usa cuando alguien quedó registrado por error. El paciente desaparece de las listas y de las búsquedas, y su documento vuelve a quedar libre.',
  'pacientes.borrar.aviso':
    'No se destruye nada: la ficha, sus adjuntos y el historial de cambios se conservan marcados, y el borrado queda en la auditoría con tu motivo y tu usuario.',
  'pacientes.borrar.motivo': 'Motivo del borrado',
  'pacientes.borrar.motivoPlaceholder': 'Por ejemplo: registro duplicado por error de tecleo',
  'pacientes.borrar.enviar': 'Eliminar del registro',
  'pacientes.borrar.ok': 'Paciente eliminado del registro.',

  // Adjuntos
  'pacientes.adjuntos.titulo': 'Adjuntos',
  'pacientes.adjuntos.texto':
    'Radiografías, fotos y PDF autorizados. Se guardan en el almacén del consultorio y solo se ven desde la ficha.',
  'pacientes.adjuntos.vacio': 'Este paciente todavía no tiene adjuntos.',
  'pacientes.adjuntos.subir': 'Subir adjunto',
  'pacientes.adjuntos.subiendo': 'Subiendo…',
  'pacientes.adjuntos.archivo': 'Archivo',
  'pacientes.adjuntos.archivoAyuda': 'JPEG, PNG, WebP o PDF. Tamaño máximo {max} por archivo.',
  'pacientes.adjuntos.sinArchivo': 'Elige un archivo.',
  'pacientes.adjuntos.mimeNoPermitido': 'Solo se aceptan imágenes JPEG, PNG, WebP o PDF.',
  'pacientes.adjuntos.demasiadoGrande': 'El archivo supera el máximo de {max}.',
  'pacientes.adjuntos.tipo': 'Tipo de documento',
  'pacientes.adjuntos.leyenda': 'Leyenda',
  'pacientes.adjuntos.leyendaPlaceholder': 'p. ej. Radiografía periapical del 36',
  'pacientes.adjuntos.ok': 'Adjunto subido.',
  'pacientes.adjuntos.error': 'No se pudo subir el adjunto.',
  'pacientes.adjuntos.columna.archivo': 'Archivo',
  'pacientes.adjuntos.columna.tipo': 'Tipo',
  'pacientes.adjuntos.columna.tamano': 'Tamaño',
  'pacientes.adjuntos.columna.fecha': 'Subido',
  'pacientes.adjuntos.columna.acciones': 'Acciones',
  'pacientes.adjuntos.descargar': 'Descargar',
  'pacientes.adjuntos.descargaError': 'No se pudo descargar el adjunto.',
  'pacientes.adjuntos.borrar': 'Borrar',
  'pacientes.adjuntos.borrarTitulo': 'Borrar «{archivo}»',
  'pacientes.adjuntos.borrarTexto':
    'El archivo se elimina del almacén y no se puede recuperar. La operación queda registrada.',
  'pacientes.adjuntos.borrado': 'Adjunto borrado.',
  'pacientes.adjuntos.borradoError': 'No se pudo borrar el adjunto.',
  'pacientes.adjuntos.cargando': 'Cargando adjuntos…',
  'pacientes.adjuntos.errorLista': 'No se pudieron cargar los adjuntos.',
  'pacientes.adjuntos.total': '{total} archivo(s)',
  'pacientes.adjuntos.tipo.radiografia': 'Radiografía',
  'pacientes.adjuntos.tipo.foto': 'Foto',
  'pacientes.adjuntos.tipo.pdf': 'PDF',
  'pacientes.adjuntos.tipo.consentimiento': 'Consentimiento',
  'pacientes.adjuntos.tipo.laboratorio': 'Laboratorio',
  'pacientes.adjuntos.tipo.otro': 'Otro',

  // --- Sesiones clínicas en la ficha del paciente (lectura) -----------------
  'clinica.lectura.tituloLista': 'Sesiones clínicas',
  'clinica.lectura.titulo': 'Sesión clínica',
  'clinica.lectura.ver': 'Ver',
  'clinica.lectura.sinSesiones':
    'Todavía no hay sesiones: se abren al atender al paciente, desde el consultorio o desde el flujo del día.',
  'clinica.lectura.errorLista': 'No se pudieron cargar las sesiones de este paciente.',
  'clinica.lectura.errorDetalle': 'No se pudo cargar la sesión. Vuelve a intentarlo.',
  'clinica.lectura.sinDato': 'Sin registrar',
  'clinica.lectura.sesionNumero': 'Sesión n.º {numero}',
  'clinica.lectura.procedimientos': '{total} procedimiento(s)',
  'clinica.lectura.paciente': 'Paciente',
  'clinica.lectura.abierta': 'Abierta',
  'clinica.lectura.cerrada': 'Cerrada',
  'clinica.lectura.abiertaAun': 'Sigue abierta',
  'clinica.lectura.abrio': 'Abrió',
  'clinica.lectura.cerro': 'Firmó el cierre',
  'clinica.lectura.notaCierre': 'Nota de cierre',
  'clinica.lectura.enmendada': 'Sesión enmendada',
  'clinica.lectura.notasInternas': 'Notas internas',
  'clinica.lectura.notasInternasAviso':
    'Estas notas son internas: no se imprimen ni se le muestran al paciente.',
  'clinica.lectura.sinProcedimientos': 'No se registraron procedimientos en esta sesión.',

  // Lista y filtros
  'pacientes.lista.titulo': 'Pacientes',
  'pacientes.lista.descripcion':
    'Búsqueda por nombre, documento o teléfono, con filtros por estado, tipo de documento, sexo y edad.',
  'pacientes.lista.nuevo': 'Nuevo paciente',
  'pacientes.lista.buscar': 'Buscar',
  'pacientes.lista.buscarPlaceholder': 'Nombre, documento o teléfono',
  'pacientes.lista.limpiar': 'Limpiar filtros',
  'pacientes.lista.columna.documento': 'Documento',
  'pacientes.lista.columna.nombre': 'Paciente',
  'pacientes.lista.columna.sexo': 'Sexo',
  'pacientes.lista.columna.telefono': 'Teléfono',
  'pacientes.lista.columna.estado': 'Estado',
  'pacientes.lista.columna.acciones': 'Acciones',
  'pacientes.lista.ver': 'Ver la ficha',
  'pacientes.lista.vacio': 'No hay pacientes que coincidan con la búsqueda o los filtros.',
  'pacientes.lista.vacioTitulo': 'Sin resultados',
  'pacientes.lista.cargando': 'Cargando pacientes…',
  'pacientes.lista.error': 'No se pudieron cargar los pacientes.',
  'pacientes.lista.indicador': 'Mostrando {desde}–{hasta} de {total}',
  'pacientes.lista.paginacion': 'Página {pagina} de {paginas} · {total} pacientes',
  'pacientes.lista.anterior': 'Anterior',
  'pacientes.lista.siguiente': 'Siguiente',
  'pacientes.lista.porPagina': 'Por página',

  // Filtros
  'pacientes.filtro.estado': 'Estado',
  'pacientes.filtro.docType': 'Tipo de documento',
  'pacientes.filtro.sexo': 'Sexo',
  'pacientes.filtro.todos': 'Todos',
  'pacientes.filtro.edadMin': 'Edad mínima',
  'pacientes.filtro.edadMax': 'Edad máxima',
  'pacientes.filtro.edad': 'Edad',
  'pacientes.filtro.rangoInvalido': 'La edad mínima no puede superar la máxima',

  // Ficha
  'pacientes.ficha.titulo': 'Ficha del paciente',
  'pacientes.ficha.cargando': 'Cargando la ficha…',
  'pacientes.ficha.error': 'No se pudo cargar la ficha del paciente.',
  'pacientes.ficha.noEncontrado': 'No existe un paciente con ese identificador.',
  'pacientes.ficha.datos': 'Datos del paciente',
  'pacientes.ficha.contacto': 'Contacto',
  'pacientes.ficha.representante': 'Representante',
  'pacientes.ficha.sinRepresentante': 'Sin representante registrado.',
  'pacientes.ficha.actualizado': 'Última actualización',
  'pacientes.ficha.creado': 'Registrado {fecha}',
  'pacientes.ficha.verEnRegistro': 'Ver en el registro',
  'pacientes.ficha.volverLista': 'Volver al listado',
  'pacientes.ficha.verHistoria': 'Historia clínica',
  'pacientes.ficha.adjuntos': '{total} adjunto(s)',

  // --- 403 / 404 -----------------------------------------------------------
  'prohibido.titulo': 'Sin permiso',
  'prohibido.texto':
    'Tu rol no tiene el permiso «{permiso}», necesario para abrir este módulo. Si lo necesitas, pídeselo al administrador.',
  'prohibido.sinPermiso': 'No tienes permiso para ver esta página.',
  'noEncontrado.titulo': 'Página no encontrada',
  'noEncontrado.texto': 'La dirección {ruta} no existe en el sistema.',

  // --- Error de la interfaz ------------------------------------------------
  'error.titulo': 'Algo se rompió en la interfaz',
  'error.texto':
    'Ocurrió un error inesperado al dibujar la pantalla. Puedes volver al inicio o recargar la página.',
  'error.detalle': 'Detalle técnico',

  // --- Tiempo --------------------------------------------------------------
  'tiempo.ahora': 'hace unos segundos',
  'tiempo.enAhora': 'en unos segundos',
  'tiempo.haceMin': 'hace {n} min',
  'tiempo.enMin': 'en {n} min',
  'tiempo.haceHoras': 'hace {n} h',
  'tiempo.enHoras': 'en {n} h',
  'tiempo.haceUnDia': 'hace 1 día',
  'tiempo.haceDias': 'hace {n} días',
  'tiempo.enUnDia': 'en 1 día',
  'tiempo.enDias': 'en {n} días',
  'tiempo.menosDeUnMinuto': 'menos de un minuto',
  'tiempo.duracionMinutos': '{minutos} min',
  'tiempo.duracionHoras': '{horas} h',
  'tiempo.duracionHorasMinutos': '{horas} h {minutos} min',

  // --- Roles ---------------------------------------------------------------
  'rol.admin': 'Administrador',
  'rol.secretario': 'Secretaría',
  'rol.odontologo': 'Odontólogo',
  'rol.pantalla': 'Pantalla de sala',
  'rol.descripcion.admin': 'Acceso total: usuarios, configuración y todos los módulos.',
  'rol.descripcion.secretario':
    'Recepción y registro de pacientes, agenda, notificaciones, pantallas y lectura de la historia clínica para imprimir.',
  'rol.descripcion.odontologo':
    'Consulta clínica: historia, sesiones, odontograma y reportes clínicos.',
  'rol.descripcion.pantalla':
    'Solo lectura para las pantallas de la sala de espera y del consultorio.',

  // --- Caja (Fase 11) ------------------------------------------------------
  'modulo.caja.titulo': 'Caja',
  'modulo.caja.descripcion':
    'El mostrador: emitir, cobrar, reimprimir y anular los documentos de cobro',
  'caja.titulo': 'Caja',
  'caja.pendientes': 'Pendientes de caja',
  'caja.vacio': 'No hay borradores pendientes',
  'caja.vacio.texto':
    'Cuando se cierre una sesión clínica, su factura aparece aquí para revisarla y cobrarla.',
  'caja.revisar': 'Revisar',
  'caja.borrador': 'Borrador de factura',
  'caja.col.partida': 'Partida',
  'caja.col.cantidad': 'Cantidad',
  'caja.col.precio': 'Precio (US$)',
  'caja.col.total': 'Total',
  'caja.sinPrecio': 'Sin precio en el arancel: escríbelo antes de emitir',
  'caja.quitar': 'Quitar',
  'caja.anadir': 'Añadir del arancel',
  'caja.anadir.manual': 'Añadir línea manual',
  'caja.manual.descripcion': 'Descripción del producto o servicio',
  'caja.manual.exento': 'Exento de IVA',
  'caja.manual.descripcionFalta':
    'Escribe la descripción de la línea manual antes de guardar o emitir',
  'caja.elegir': 'Elegir…',
  'caja.guardar': 'Guardar cambios',
  'caja.guardado': 'Borrador guardado',
  'caja.total.exento': 'Exento',
  'caja.total.gravado': 'Gravado (16 %)',
  'caja.total.iva': 'IVA',
  'caja.total.general': 'Total',
  'caja.total.sinGuardar': 'sin guardar',

  // La tasa del día (el widget de la jornada)
  'caja.tasa.titulo': 'Tasa del día',
  'caja.tasa.vigente': 'Vigente',
  'caja.tasa.sinTasa': 'No hay ninguna tasa publicada: sin tasa no se emite ni se cobra.',
  'caja.tasa.arrastra': 'Del {fecha}, arrastra {dias} día(s).',
  'caja.tasa.confirmar':
    'La tasa arrastra más días de los tolerados: hay que confirmarla al cobrar.',
  'caja.tasa.publicar': 'Publicar la tasa',
  'caja.tasa.corregir': 'Corregir la tasa',
  'caja.tasa.valor': 'Bs. por US$',
  'caja.tasa.valorAyuda': 'Como se teclea: 36,5420',
  'caja.tasa.motivo': 'Motivo de la corrección',
  'caja.tasa.motivoAyuda':
    'Corregir la tasa de un día exige explicar por qué (queda en la auditoría).',
  'caja.tasa.exito': 'Tasa publicada',
  'caja.tasa.error': 'No se pudo publicar la tasa',

  // Emitir y descartar
  'caja.emitir': 'Emitir',
  'caja.emitir.titulo': 'Emitir la factura',
  'caja.emitir.texto':
    'Emitir toma el número, congela la tasa y archiva el PDF. Después no se edita: solo se anula con nota de crédito.',
  'caja.emitir.exito': 'Factura {numero} emitida',
  'caja.descartar': 'Descartar',
  'caja.descartar.titulo': 'Descartar el borrador',
  'caja.descartar.texto':
    'Un borrador nunca fue un documento: se descarta con su motivo y no lleva nota de crédito.',
  'caja.descartar.motivo': 'Motivo',
  'caja.descartar.exito': 'Borrador descartado',

  // Cobrar
  'caja.cobrar': 'Cobrar',
  'caja.cobro.titulo': 'Cobrar la factura {numero}',
  'caja.cobro.texto': 'Se registra el recibo con la tasa de la fecha valor del pago.',
  'caja.cobro.medio': 'Medio de pago',
  'caja.cobro.fechaValor': 'Fecha valor (fecha del pago en banco)',
  'caja.cobro.fechaValorAyuda':
    'Por defecto, hoy. Un pago del fin de semana se valora con la tasa del viernes.',
  'caja.cobro.imputacionHistorica': 'Abono nominal a la factura (tasa de emisión)',
  'caja.cobro.diferencial': 'Diferencial cambiario (tasa de la fecha valor)',
  'caja.cobro.ganancia': 'ganancia cambiaria',
  'caja.cobro.perdida': 'pérdida cambiaria',
  'caja.cobro.redondeoAbsorbido':
    'Ajuste de redondeo absorbido en el diferencial cambiario — salda el 100 % de la deuda',
  'caja.cobro.igtfTitulo': 'IGTF — Sujeto Pasivo Especial',
  'caja.cobro.igtfDestino': '¿Cómo entrega el paciente el IGTF?',
  'caja.cobro.igtfEnUsd': 'En divisas (entra a Caja Divisas)',
  'caja.cobro.igtfEnBs': 'En bolívares (entra a Banco/Caja Bs.)',
  'caja.cobro.igtfMedio': 'Medio del pago del IGTF',
  'caja.cobro.igtfReferencia': 'Referencia (Pago Móvil / punto)',
  'caja.cobro.igtfFaltaDestino': 'Declara en qué moneda entregó el paciente el IGTF.',
  'caja.cobro.monto': 'Monto entregado',
  'caja.cobro.montoBs': 'En céntimos de bolívares (730,84 = Bs. 730,84)',
  'caja.cobro.montoUsd': 'En céntimos de dólares (12,34 = US$ 12,34)',
  'caja.cobro.referencia': 'Referencia',
  'caja.cobro.referenciaAyuda': 'Número de operación, de Zelle, del punto de venta… (opcional)',
  'caja.cobro.imputa': 'Se imputan',
  'caja.cobro.saldo': 'Saldo',
  'caja.cobro.total': 'Total de la factura',
  'caja.cobro.confirmarTasa': 'Confirmo cobrar con una tasa que arrastra días',
  'caja.cobro.exito': 'Cobro {recibo} registrado',
  'caja.cobro.enUsd': '{monto} US$',
  'caja.cobro.supera': 'El monto supera el saldo.',

  // Anular
  'caja.anular': 'Anular',
  'caja.anular.titulo': 'Anular la factura {numero}',
  'caja.anular.texto':
    'La factura no se borra ni se edita: se emite una nota de crédito que la deja sin efecto (Art. 22 y 23).',
  'caja.anular.motivo': 'Motivo de la anulación',
  'caja.anular.motivoAyuda': 'Queda copiado en la nota de crédito y en la auditoría.',
  'caja.anular.tipo': 'Tipo de anulación',
  'caja.anular.tipoAyuda':
    'La nota de crédito fiscal es la misma en los dos casos: siempre a la tasa original de la factura.',
  'caja.anular.tipoAdministrativa':
    'Anulación administrativa / refacturación — sin devolución de dinero (conserva el diferencial cambiario realizado)',
  'caja.anular.tipoReembolso':
    'Reembolso de dinero al paciente (reversa el diferencial cambiario registrado)',
  'caja.anular.exito': 'Factura anulada con la nota {nota}',
  'caja.anular.pagada': 'Está pagada: anula antes sus cobros y vuelve a intentarlo.',
  'caja.cobro.anular': 'Anular el cobro',
  'caja.cobro.anularTitulo': 'Anular el cobro {recibo}',
  'caja.cobro.anularTexto':
    'El recibo se conserva y el saldo de la factura vuelve a su sitio: el estado retrocede solo.',
  'caja.cobro.anularMotivo': 'Motivo',
  'caja.cobro.anularExito': 'Cobro {recibo} anulado',
  'caja.cobro.anulado': 'Anulado',

  // El historial
  'caja.vista.titulo': 'Vistas de la caja',
  'caja.vista.pendientes': 'Pendientes',
  'caja.vista.historial': 'Historial',
  'caja.vista.libros': 'Libros fiscales',
  'caja.vista.catalogo': 'Productos y servicios',

  // --- Catálogo del arancel (productos y servicios) -------------------------
  'caja.catalogo.titulo': 'Catálogo de productos y servicios',
  'caja.catalogo.descripcion':
    'Ajusta el nombre, el precio en dólares y el IVA de lo que se cobra en caja. Los servicios del catálogo clínico vienen con precio 0 para que pongas el tuyo.',
  'caja.catalogo.servicios': 'Servicios',
  'caja.catalogo.bienes': 'Productos',
  'caja.catalogo.vacio': 'No hay productos ni servicios en el arancel',
  'caja.catalogo.vacioTexto':
    'Agrega un producto o un servicio para poder facturarlo desde la caja.',
  'caja.catalogo.agregar': 'Agregar producto o servicio',
  'caja.catalogo.mostrarInactivos': 'Mostrar los dados de baja',
  'caja.catalogo.codigo': 'Código',
  'caja.catalogo.codigoAyuda':
    'Identificador estable: minúsculas, números y _ (no se edita después)',
  'caja.catalogo.nombre': 'Nombre',
  'caja.catalogo.tipo': 'Tipo',
  'caja.catalogo.tipo.servicio': 'Servicio',
  'caja.catalogo.tipo.bien': 'Producto',
  'caja.catalogo.precio': 'Precio (US$)',
  'caja.catalogo.iva': 'IVA',
  'caja.catalogo.iva.exento': 'Exento',
  'caja.catalogo.iva.general': 'Gravado 16 %',
  'caja.catalogo.estado': 'Estado',
  'caja.catalogo.activo': 'Activo',
  'caja.catalogo.inactivo': 'Dado de baja',
  'caja.catalogo.guardar': 'Guardar',
  'caja.catalogo.guardado': 'Producto o servicio guardado',
  'caja.catalogo.creado': 'Producto o servicio agregado',
  'caja.catalogo.eliminar': 'Eliminar',
  'caja.catalogo.eliminarTitulo': 'Eliminar «{nombre}»',
  'caja.catalogo.eliminarTexto':
    'Dejará de ofrecerse en la caja. Las facturas ya emitidas y su historia no cambian.',
  'caja.catalogo.eliminado': 'Producto o servicio dado de baja',
  'caja.catalogo.reactivar': 'Reactivar',
  'caja.catalogo.reactivado': 'Producto o servicio reactivado',
  'caja.catalogo.invalido': 'Revisa el nombre y el precio antes de guardar',
  'caja.catalogo.precioInvalido': 'Escribe un precio en dólares válido (0 para dejarlo sin precio)',
  'caja.catalogo.nombreInvalido': 'El nombre necesita al menos 3 caracteres',
  'caja.catalogo.codigoInvalido':
    'El código va en minúsculas: empieza por una letra y sigue con letras, números o _',
  'caja.catalogo.soloServicioExento':
    'Los servicios son exentos de IVA; para vender un producto gravado elige «Producto».',
  'caja.catalogo.nuevoTitulo': 'Agregar al arancel',
  'caja.catalogo.nuevoTexto':
    'El precio puede quedar en 0: se completa aquí o al cobrar en el mostrador.',
  'caja.catalogo.crear': 'Agregar',

  // Los libros fiscales: el período, el resumen y las descargas
  'caja.libros.titulo': 'Libros fiscales',
  'caja.libros.texto':
    'El período que se declara y los libros del Art. 75. El CSV se abre en Excel; el PDF sale con el membrete del consultorio.',
  'caja.libros.periodo': 'Período del {desde} al {hasta} (días del consultorio).',
  'caja.libros.periodoAyuda': 'Elige el período que vas a declarar.',
  'caja.libros.desde': 'Desde',
  'caja.libros.hasta': 'Hasta',
  'caja.libros.mesActual': 'Este mes',
  'caja.libros.mesAnterior': 'Mes anterior',
  'caja.libros.rangoInvalido':
    'La fecha inicial es posterior a la final: no se descarga ningún libro.',
  'caja.libros.descargas': 'Descargar',
  'caja.libros.csv': 'CSV',
  'caja.libros.pdf': 'PDF',
  'caja.libros.descargando': 'Descargando…',
  'caja.libros.descargado': 'Descargado {nombre}',
  'caja.libros.formatoAyuda':
    'El PDF es el mismo libro con el membrete del consultorio, para imprimirlo o firmarlo; no se archiva ni consume numeración.',
  'caja.libros.ventas.titulo': 'Libro de ventas',
  'caja.libros.ventas.ayuda':
    'Facturas emitidas y sus notas de crédito, con la base exenta y la gravada por alícuota, el IVA y la tasa congelada.',
  'caja.libros.cambiario.titulo': 'Diferencial cambiario',
  'caja.libros.cambiario.ayuda':
    'Ganancias, pérdidas y reversiones por reembolso de cada cobro, valorado a su Fecha Valor.',
  'caja.libros.igtf.titulo': 'Percepción del IGTF',
  'caja.libros.igtf.ayuda':
    'Solo los cobros en los que el tributo se causó, con su alícuota, quién lo percibió y el destino de caja.',
  'caja.libros.resumen': 'Resumen del período',
  'caja.libros.resumen.cambiario': 'Cambiario',
  'caja.libros.resumen.igtf': 'IGTF',
  'caja.libros.ganancias': 'Ganancias',
  'caja.libros.perdidas': 'Pérdidas',
  'caja.libros.reversiones': 'Reversiones',
  'caja.libros.neto': 'Neto',
  'caja.libros.baseDivisas': 'Base en divisas',
  'caja.libros.igtfCausado': 'IGTF causado',
  'caja.libros.igtfCajaDivisas': 'Arqueo Caja Divisas',
  'caja.libros.igtfCajaBs': 'Arqueo Banco/Caja Bs.',
  'caja.libros.sinIgtf': 'No hay IGTF causado en el período.',
  'caja.libros.cargando': 'Cargando el resumen del período',
  'caja.libros.error': 'No se pudo leer el resumen del período',

  'caja.historial.titulo': 'Historial de la caja',
  'caja.historial.filtros': 'Filtros',
  'caja.historial.estado': 'Estado',
  'caja.historial.todos': 'Todos',
  'caja.historial.desde': 'Desde',
  'caja.historial.hasta': 'Hasta',
  'caja.historial.buscar': 'Paciente o documento',
  'caja.historial.limpiar': 'Limpiar filtros',
  'caja.historial.rangoInvalido': 'La fecha inicial es posterior a la final.',
  'caja.historial.vacio': 'No hay documentos con esos filtros',
  'caja.historial.vacioTexto': 'Prueba con otro estado, otro rango de fechas u otro paciente.',
  'caja.historial.cuantos': '{total} documento(s)',
  'caja.historial.pagina': 'Página {pagina} de {paginas}',
  'caja.historial.anterior': 'Anterior',
  'caja.historial.siguiente': 'Siguiente',
  'caja.col.documento': 'Documento',
  'caja.col.fecha': 'Fecha',
  'caja.col.paciente': 'Paciente',
  'caja.col.saldo': 'Saldo',
  'caja.col.estado': 'Estado',
  'caja.col.reimpresiones': 'Reimpresiones',
  'caja.col.cobros': 'Cobros',

  // El detalle del documento
  'caja.doc.titulo': 'Documento',
  'caja.doc.tasa': 'Tasa congelada',
  'caja.doc.saldoAlEmitir': 'Equivalente en Bs. al emitir',
  'caja.doc.saldoHoy': 'Monto a cobrar si paga hoy',
  'caja.doc.diferencialAcum': 'Diferencial cambiario acumulado',
  'caja.doc.igtfAcum': 'IGTF percibido',
  'caja.doc.fechaValor': 'Fecha valor',
  'caja.doc.tasaBorrador': 'Tasa del borrador',
  'caja.doc.emitida': 'Emitida',
  'caja.doc.anulada': 'Anulada el {fecha}',
  'caja.doc.motivoAnulacion': 'Motivo: {motivo}',
  'caja.doc.cobros': 'Cobros',
  'caja.doc.sinCobros': 'Sin cobros todavía',
  'caja.doc.nota': 'Nota de crédito {nota}',
  'caja.doc.sesiones': 'Sesiones clínicas cubiertas: {cuantas}',
  'caja.doc.reimprimir': 'Reimprimir',
  'caja.doc.factura': 'Factura',
  'caja.doc.recibo': 'Recibo',
  'caja.doc.notaPdf': 'Nota de crédito',
  'caja.doc.reimpresa': 'Reimpresa {veces}',
  'caja.doc.sinReimprimir': 'Sin reimprimir',
  'caja.doc.elige': 'Elige un documento de la lista para verlo y trabajar con él.',

  // --- Licenciamiento offline (ADR 0075) -----------------------------------
  // El aviso se ve también en el acceso: dice si la instalación está en prueba, por
  // vencer o en modo consulta. La página `/licencia` es del administrador.
  'licencia.banner.trial': 'PRUEBA · quedan {dias}',
  'licencia.banner.trialPorVencer': 'PRUEBA · vence en {dias}',
  'licencia.banner.trialVencida': 'PRUEBA VENCIDA · modo consulta',
  'licencia.banner.porVencer': 'LICENCIA · vence en {dias}',
  'licencia.banner.vencida': 'LICENCIA VENCIDA · modo consulta',
  'licencia.banner.reloj': 'RELOJ DESAJUSTADO · modo consulta',
  'licencia.banner.activar': 'Activar licencia',
  'licencia.banner.ver': 'Ver licencia',
  'licencia.banner.pideAdmin': 'Pide al administrador que la active.',

  'licencia.titulo': 'Licencia de la instalación',
  'licencia.descripcion':
    'Estado de la prueba o de la licencia, el mensaje que se manda al proveedor y la activación del archivo que devuelve. La licencia se verifica en este equipo, sin internet.',
  'licencia.cargando': 'Cargando el estado de la licencia…',
  'licencia.error': 'No se pudo leer el estado de la licencia',
  'licencia.unDia': '1 día',
  'licencia.dias': '{dias} días',

  'licencia.estado.trial': 'Periodo de prueba',
  'licencia.estado.trialPorVencer': 'La prueba está por vencer',
  'licencia.estado.trialVencida': 'Prueba vencida: modo consulta',
  'licencia.estado.vigente': 'Licencia vigente',
  'licencia.estado.porVencer': 'La licencia está por vencer',
  'licencia.estado.vencida': 'Licencia vencida: modo consulta',
  'licencia.estado.reloj': 'Reloj del equipo desajustado',

  'licencia.origen.trial': 'Prueba',
  'licencia.origen.licencia': 'Licencia',

  'licencia.detalle.titulo': 'Detalle',
  'licencia.detalle.origen': 'Origen',
  'licencia.detalle.tipo': 'Tipo',
  'licencia.detalle.vence': 'Vence',
  'licencia.detalle.vigencia': 'Vigencia',
  'licencia.detalle.sinVencimiento': 'Sin vencimiento (vitalicia)',
  'licencia.detalle.dias': 'Días restantes',
  'licencia.detalle.instaladaEn': 'Instalada el',
  'licencia.detalle.ultimaVez': 'Último uso registrado',
  'licencia.detalle.consultorio': 'Consultorio',
  'licencia.detalle.rif': 'RIF',
  'licencia.detalle.instalacion': 'Instalación',

  'licencia.licencia.titulo': 'Licencia activa',
  'licencia.licencia.sinLicencia':
    'Todavía no hay una licencia activada: la instalación sigue en periodo de prueba.',
  'licencia.licencia.identificador': 'Identificador',
  'licencia.licencia.cliente': 'Cliente',
  'licencia.licencia.emitida': 'Emitida el',
  'licencia.licencia.activada': 'Activada el',

  'licencia.solicitud.titulo': 'Solicitar una licencia',
  'licencia.solicitud.descripcion':
    'Copia el mensaje y envíalo al proveedor. Con él emite la licencia y te devuelve el archivo .lic.',
  'licencia.solicitud.mensaje': 'Mensaje para el proveedor',
  'licencia.solicitud.copiarMensaje': 'Copiar mensaje',
  'licencia.solicitud.codigo': 'Código de solicitud',
  'licencia.solicitud.copiarCodigo': 'Copiar código',
  'licencia.solicitud.aviso':
    'El mensaje incluye el identificador de la instalación: es lo que ata la licencia a este equipo.',

  'licencia.activar.titulo': 'Activar la licencia',
  'licencia.activar.descripcion':
    'Pega el contenido del archivo .lic o súbelo. La verificación se hace en este equipo, sin internet.',
  'licencia.activar.token': 'Licencia (.lic)',
  'licencia.activar.tokenAyuda': 'También puedes pegar el texto que te envíe el proveedor.',
  'licencia.activar.placeholder': 'Contenido del archivo .lic…',
  'licencia.activar.subir': 'Elegir archivo .lic',
  'licencia.activar.archivo': 'Archivo cargado: {archivo}',
  'licencia.activar.archivoVacio':
    'El archivo está vacío. Elige el .lic que te envió el proveedor.',
  'licencia.activar.errorArchivo':
    'No se pudo leer el archivo. Elige el .lic que te envió el proveedor.',
  'licencia.activar.boton': 'Activar licencia',
  'licencia.activar.activando': 'Activando…',
  'licencia.activar.vacio': 'Pega la licencia o elige el archivo .lic antes de continuar.',
  'licencia.activar.exito': 'Licencia activada. La sesión se actualizó: ya puedes volver a editar.',
  'licencia.activar.tituloError': 'No se pudo activar la licencia',

  // --- Permisos (§5.4 del plan) -------------------------------------------
  'permiso.users:manage': 'Gestionar usuarios y contraseñas',
  'permiso.patients:read': 'Consultar pacientes',
  'permiso.patients:write': 'Registrar y editar pacientes',
  'permiso.patients:edit_sensitive': 'Editar datos sensibles del paciente',
  'permiso.patients:delete': 'Eliminar un paciente del registro',
  'permiso.scheduling:read': 'Consultar la agenda',
  'permiso.scheduling:write': 'Programar la jornada y asignar cupos',
  'permiso.scheduling:notify': 'Enviar notificaciones de citas',
  'permiso.scheduling:overbook': 'Autorizar sobrecupo en un día completo',
  'permiso.scheduling:cancel_policy': 'Editar la política de cancelación del paciente',
  'permiso.scheduling:manage': 'Administrar los consultorios y sus horarios',
  'permiso.screens:manage': 'Administrar pantallas y dispositivos',
  'permiso.screens:display': 'Ver las pantallas de sala y consultorio',
  'permiso.clinical:read': 'Consultar la historia clínica',
  'permiso.clinical:write': 'Escribir historia clínica y récipes',
  'permiso.odontogram:read': 'Consultar el odontograma',
  'permiso.odontogram:write': 'Actualizar el odontograma',
  'permiso.reports:read': 'Ver reportes',
  'permiso.reports:clinical': 'Ver reportes clínicos (perfil clínico, salud bucal y récipes)',
  'permiso.audit:read': 'Consultar la auditoría',
  // Facturación y pagos (Fase 11)
  'permiso.billing:read': 'Ver la caja, las facturas y los libros',
  'permiso.billing:write': 'Preparar borradores, catálogo y precios',
  'permiso.billing:collect': 'Registrar y anular cobros',
  'permiso.billing:rates': 'Fijar la tasa del día y la configuración fiscal',
  'permiso.billing:void': 'Anular facturas y emitir notas de crédito',
  'permiso.settings:manage': 'Configurar la aplicación (marca, pantallas y canales)',
  'permiso.licensing:manage': 'Ver y activar la licencia de la instalación',

  // --- Acciones de auditoría ----------------------------------------------
  'auditoria.login': 'Inicio de sesión',
  'auditoria.login_failed': 'Intento de acceso fallido',
  'auditoria.login_blocked': 'Cuenta bloqueada por intentos fallidos',
  'auditoria.logout': 'Cierre de sesión',
  'auditoria.refresh': 'Renovación de la sesión',
  'auditoria.refresh_reuse_detected': 'Reuso de token de refresco detectado',
  'auditoria.session_revoked': 'Sesión revocada',
  'auditoria.user_created': 'Usuario creado',
  'auditoria.user_updated': 'Usuario actualizado',
  'auditoria.user_activated': 'Usuario activado',
  'auditoria.user_deactivated': 'Usuario desactivado',
  'auditoria.password_changed': 'Contraseña cambiada',
  'auditoria.password_reset': 'Contraseña restablecida',
  // Identidad del consultorio: la completa el titular en el primer acceso
  'auditoria.dentist_profile_completed': 'Perfil profesional completado',
  'auditoria.dentist_profile_updated': 'Perfil profesional editado',
  'auditoria.clinic_profile_updated': 'Datos del consultorio editados',
  'auditoria.clinic_logo_updated': 'Logo del consultorio actualizado',
  // Configuración de la aplicación (panel de administración)
  'auditoria.brand_updated': 'Marca de los imprimibles actualizada',
  'auditoria.app_settings_updated': 'Configuración de la aplicación actualizada',
  'auditoria.channel_settings_updated': 'Canales de mensajería actualizados',
  'auditoria.license_activated': 'Licencia activada',
  'auditoria.license_activation_rejected': 'Intento de activación de licencia rechazado',
  'auditoria.whatsapp_session_paired': 'WhatsApp vinculado',
  'auditoria.whatsapp_session_logged_out': 'Sesión de WhatsApp cerrada',
  'auditoria.whatsapp_session_lost': 'Sesión de WhatsApp perdida',
  // Identidad del consultorio: entidades y campos del diff
  'auditoria.entidad.dentist_profile': 'Perfil del odontólogo',
  'auditoria.entidad.clinic_profile': 'Identidad del consultorio',
  'auditoria.entidad.whatsapp_session': 'Sesión de WhatsApp',
  'auditoria.campo.mpps': 'MPPS',
  'auditoria.campo.specialty': 'Especialidad',
  'auditoria.campo.licenseNumber': 'Colegiatura',
  'auditoria.campo.contactEmail': 'Correo de contacto',
  'auditoria.campo.name': 'Nombre del consultorio',
  'auditoria.campo.legalName': 'Razón social',
  'auditoria.campo.address': 'Dirección',
  'auditoria.campo.city': 'Ciudad',
  'auditoria.campo.phones': 'Teléfonos',
  'auditoria.campo.rif': 'RIF',
  'auditoria.campo.website': 'Sitio web',
  'auditoria.campo.logo': 'Logo',
  'auditoria.device_token_created': 'Token de pantalla creado',
  'auditoria.device_token_revoked': 'Token de pantalla revocado',
  'auditoria.medical_record_created': 'Historia clínica abierta',
  'auditoria.medical_record_updated': 'Historia clínica actualizada',
  'auditoria.medical_record_signed': 'Historia clínica firmada',
  'auditoria.medical_record_amended': 'Adenda a la historia clínica',
  'auditoria.medical_record_printed': 'Historia clínica impresa',
  'auditoria.medical_record_consent_accepted': 'Consentimiento informado registrado',

  // Las que se añadieron para cubrir **todas** las `AUDIT_ACTIONS` (hoy 61). Si el servidor publica
  // una acción sin etiqueta, la pantalla muestra el código crudo (`patient_updated`); hay una prueba
  // que vigila que eso no pase (`i18n.test.ts`).

  // Pantallas kiosko
  'auditoria.device_login_failed': 'Acceso fallido desde una pantalla',
  // Pacientes (llegan por el outbox desde el servicio de pacientes)
  'auditoria.patient_created': 'Paciente registrado',
  'auditoria.patient_updated': 'Paciente editado',
  'auditoria.patient_status_changed': 'Estado del paciente cambiado',
  'auditoria.patient_deleted': 'Paciente eliminado del registro',
  // Agenda (llegan por el outbox desde el servicio de agenda)
  'auditoria.request_created': 'Solicitud de cita recibida',
  'auditoria.request_cancelled': 'Solicitud de cita cancelada',
  'auditoria.appointment_scheduled': 'Cita programada',
  'auditoria.appointment_rescheduled': 'Cita reprogramada',
  'auditoria.appointment_cancelled': 'Cita cancelada',
  'auditoria.appointment_notified': 'Aviso de cita enviado al paciente',
  'auditoria.appointment_confirmed': 'El paciente confirmó su cita',
  'auditoria.appointment_checked_in': 'Paciente en sala de espera',
  'auditoria.appointment_called': 'Paciente llamado a consulta',
  'auditoria.appointment_in_consultation': 'Paciente en consulta',
  'auditoria.appointment_attended': 'Cita atendida',
  'auditoria.appointment_no_show': 'Paciente que no asistió',
  'auditoria.appointment_overbook_authorized': 'Sobrecupo autorizado',
  'auditoria.day_capacity_changed': 'Cupo del día ajustado',
  'auditoria.slot_template_changed': 'Plantilla de franjas ajustada',
  // Sesiones clínicas y récipes (Fase 7)
  'auditoria.clinical_session_created': 'Sesión clínica abierta',
  'auditoria.clinical_session_closed': 'Sesión clínica cerrada',
  'auditoria.clinical_session_amended': 'Adenda a la sesión clínica',
  'auditoria.clinical_session_file_uploaded': 'Archivo adjuntado a la sesión clínica',
  'auditoria.clinical_session_file_removed': 'Archivo quitado de la sesión clínica',
  'auditoria.prescription_issued': 'Recipe emitido',
  'auditoria.prescription_reprinted': 'Recipe reimpreso',
  'auditoria.prescription_annulled': 'Recipe anulado',
  'auditoria.dossier_exported': 'Dossier del expediente exportado',
  // Odontograma (llegan por el outbox desde el servicio de odontograma)
  'auditoria.tooth_finding_recorded': 'Hallazgo registrado en una pieza',
  'auditoria.tooth_finding_updated': 'Hallazgo actualizado en una pieza',
  'auditoria.tooth_finding_removed': 'Hallazgo quitado de una pieza',
  'auditoria.tooth_finding_superseded': 'Hallazgo reemplazado por uno nuevo',
  'auditoria.prosthesis_recorded': 'Prótesis removible registrada',
  'auditoria.prosthesis_removed': 'Prótesis removible retirada',
  'auditoria.odontogram_printed': 'Odontograma impreso',
  // Facturación y pagos (Fase 11)
  'auditoria.invoice_issued': 'Factura emitida',
  'auditoria.invoice_printed': 'Factura reimpresa',
  'auditoria.invoice_voided': 'Factura anulada con nota de crédito',
  'auditoria.credit_note_issued': 'Nota de crédito emitida',
  'auditoria.payment_received': 'Cobro registrado',
  'auditoria.payment_printed': 'Recibo reimpreso',
  'auditoria.payment_voided': 'Cobro anulado',
  'auditoria.exchange_rate_set': 'Tasa del día fijada o corregida',
  'auditoria.catalog_item_changed': 'Arancel modificado',
  'auditoria.billing_settings_changed': 'Configuración fiscal cambiada',
  'auditoria.fiscal_forms_registered': 'Lote de formas libres dado de alta',
  'auditoria.fiscal_form_spoiled': 'Forma libre estropeada (control consumido)',

  // --- Módulo de auditoría (Fase 9) ---------------------------------------
  'auditoria.titulo': 'Auditoría',
  'auditoria.descripcion':
    'Bitácora de accesos y de cambios sensibles, con el antes y el después de cada campo.',

  // Filtros
  'auditoria.filtros': 'Filtros de la búsqueda',
  'auditoria.filtro.desde': 'Desde',
  'auditoria.filtro.hasta': 'Hasta',
  'auditoria.filtro.fechaAyuda': 'El día completo, en hora de Venezuela.',
  'auditoria.filtro.rangoInvalido': 'La fecha inicial es posterior a la final.',
  'auditoria.filtro.usuario': 'Usuario',
  'auditoria.filtro.usuarioPlaceholder': 'Nombre de usuario',
  'auditoria.filtro.accion': 'Acción',
  'auditoria.filtro.todasAcciones': 'Todas las acciones',
  'auditoria.filtro.entidad': 'Tipo de entidad',
  'auditoria.filtro.todasEntidades': 'Todos los tipos',
  'auditoria.filtro.identificador': 'Identificador',
  'auditoria.filtro.identificadorPlaceholder': 'UUID de la entidad',
  'auditoria.filtro.campo': 'Campo',
  'auditoria.filtro.campoPlaceholder': 'Por ejemplo: phone',

  // Tabla
  'auditoria.tabla.fecha': 'Fecha y hora',
  'auditoria.tabla.usuario': 'Usuario',
  'auditoria.tabla.accion': 'Acción',
  'auditoria.tabla.entidad': 'Entidad',
  'auditoria.tabla.resumen': 'Qué pasó',
  'auditoria.tabla.motivo': 'Motivo',
  'auditoria.tabla.campos': 'Campos',
  'auditoria.tabla.detalle': 'Ver detalle',
  'auditoria.tabla.detalleAria': 'Ver el detalle: {texto}',
  'auditoria.tabla.unCampo': '1 campo',
  'auditoria.tabla.variosCampos': '{total} campos',

  // Listado, paginación y estados
  'auditoria.resumen.linea': '{desde}–{hasta} de {total}',
  'auditoria.resumen.cero': 'Sin resultados',
  'auditoria.paginacion': 'Página {pagina} de {paginas}',
  'auditoria.anterior': 'Anterior',
  'auditoria.siguiente': 'Siguiente',
  'auditoria.cargando': 'Cargando la auditoría…',
  'auditoria.error': 'No se pudieron cargar los eventos de auditoría',
  'auditoria.vacio.titulo': 'Ningún cambio coincide con los filtros',
  'auditoria.vacio.texto': 'Prueba con otro rango de fechas u otro usuario, o quita algún filtro.',

  // Exportación
  'auditoria.exportar': 'Exportar CSV',
  'auditoria.exportando': 'Exportando…',
  'auditoria.exportacion.lista': 'Se descargó el CSV con los filtros aplicados.',
  'auditoria.exportacion.error': 'No se pudo exportar la auditoría',

  // Detalle del evento
  'auditoria.dialogo.sinResumen': 'Sin resumen',
  'auditoria.dialogo.datos': 'Datos del evento',
  'auditoria.dialogo.usuario': 'Usuario',
  'auditoria.dialogo.entidad': 'Entidad',
  'auditoria.dialogo.identificador': 'Identificador',
  'auditoria.dialogo.ip': 'IP',
  'auditoria.dialogo.peticion': 'Petición',
  'auditoria.dialogo.navegador': 'Navegador',
  'auditoria.dialogo.cambios': 'Cambios: antes y después',
  'auditoria.dialogo.columna.campo': 'Campo',
  'auditoria.dialogo.columna.antes': 'Antes',
  'auditoria.dialogo.columna.despues': 'Después',
  'auditoria.dialogo.sinDiff':
    'Este evento no guarda valores anteriores y nuevos: no cambió ningún campo o el servicio no los registró.',
  'auditoria.dialogo.motivo': 'Motivo',
  'auditoria.dialogo.filtrarEntidad': 'Ver todo de esta entidad',

  // Tipos de entidad que existen hoy
  'auditoria.entidad.patient': 'Paciente',
  'auditoria.entidad.appointment': 'Cita',
  'auditoria.entidad.request': 'Solicitud',
  'auditoria.entidad.day_capacity': 'Cupo del día',
  'auditoria.entidad.slot_template': 'Plantilla de franjas',
  'auditoria.entidad.user': 'Usuario',
  'auditoria.entidad.device_token': 'Token de pantalla',
  'auditoria.entidad.medical_record': 'Historia clínica',
  'auditoria.entidad.clinical_session': 'Sesión clínica',
  'auditoria.entidad.prescription': 'Recipe',
  'auditoria.entidad.tooth_finding': 'Hallazgo en una pieza',
  'auditoria.entidad.odontogram': 'Odontograma',
  'auditoria.entidad.refresh_token': 'Token de refresco',
  'auditoria.entidad.session': 'Sesión',

  // --- Programación de la jornada (Fase 3) --------------------------------
  'programacion.titulo': 'Programación de la jornada',
  'programacion.descripcion':
    'Cola de solicitudes con ticket, cupo del día, franjas, citas y aviso al paciente.',
  // Pestañas que reparten los cuadros del día para no apilarlos todos de una vez.
  'programacion.pestanas.titulo': 'Secciones de la jornada',
  'programacion.pestana.jornada': 'Jornada',
  'programacion.pestana.citas': 'Citas',
  'programacion.pestana.cancelaciones': 'Cancelaciones',

  // Estados de la cita (máquina de estados, plan §5.1)
  'programacion.estado.en_espera_cita': 'En espera de cita',
  'programacion.estado.programada': 'Programada',
  'programacion.estado.notificada': 'Notificada',
  'programacion.estado.confirmada': 'Confirmada',
  'programacion.estado.en_sala_espera': 'En sala de espera',
  'programacion.estado.llamado': 'Llamado',
  'programacion.estado.en_consulta': 'En consulta',
  'programacion.estado.atendido': 'Atendido',
  'programacion.estado.no_asistio': 'No asistió',
  'programacion.estado.cancelada': 'Cancelada',
  'programacion.estado.reprogramada': 'Reprogramada',

  // Canales de la solicitud
  'programacion.canal.telegram': 'Telegram',
  'programacion.canal.whatsapp': 'WhatsApp',
  'programacion.canal.registro': 'Registro',
  'programacion.canal.telefono': 'Teléfono',
  'programacion.canal.presencial': 'Presencial',

  // Jornada: fecha y carga
  'programacion.fecha.anterior': 'Día anterior',
  'programacion.fecha.siguiente': 'Día siguiente',
  'programacion.fecha.hoy': 'Hoy',
  'programacion.fecha.campo': 'Fecha de la jornada',
  'programacion.fecha.recargar': 'Recargar la jornada',
  'programacion.fecha.cargando': 'Cargando la jornada…',
  'programacion.fecha.error': 'No se pudo cargar la jornada.',
  'programacion.fecha.noLaborable': 'Día no laborable',
  'programacion.fecha.noLaborableTexto':
    'No hay turnos de atención para {dia}: la jornada se puede programar igual con hora manual.',
  'programacion.fecha.enEspera': '{total} en espera',

  // Cupo del día (sale de las franjas del horario; no se escribe a mano)
  'programacion.cupo.titulo': 'Cupo del día',
  'programacion.cupo.contador': '{asignados}/{cupo}',
  'programacion.cupo.contadorEtiqueta': 'Franjas ocupadas sobre las franjas del día',
  'programacion.cupo.procedencia': 'Procedencia: {fuente}',
  'programacion.cupo.fuente.plantilla': 'calculado de los turnos de atención',
  'programacion.cupo.fuente.sin_turnos': 'día sin turnos (cerrado)',
  'programacion.cupo.disponibles': '{disponibles} franja(s) disponible(s)',
  'programacion.cupo.completo': 'El día está completo',
  'programacion.cupo.completoTexto':
    'Se ocuparon las {cupo} franjas del día. Una cita larga gasta varias franjas; solo un administrador puede autorizar una cita por encima del cupo (sobrecupo) y queda en la auditoría.',
  'programacion.cupo.aviso': 'Aviso del cupo',
  'programacion.cupo.cerrado': 'Día cerrado',
  'programacion.cupo.cerradoTexto':
    'Este día no tiene turnos de atención, así que su cupo es 0. Configura el horario para abrirlo; mientras tanto, asignar una cita exige autorizar el sobrecupo.',
  'programacion.ocupacion': 'Ocupación del día',
  'programacion.ocupacion.barra': 'Ocupación del día: {asignados} de {cupo} franjas ocupadas.',
  'programacion.contador.programadas': 'Programadas',
  'programacion.contador.notificadas': 'Notificadas',
  'programacion.contador.confirmadas': 'Confirmadas',
  'programacion.contador.enSala': 'En sala',
  'programacion.contador.atendidas': 'Atendidas',
  'programacion.contador.noAsistio': 'No asistió',
  'programacion.contador.canceladas': 'Canceladas',

  // Franjas del día
  'programacion.franja.titulo': 'Franjas del día',
  'programacion.franja.ayuda':
    'Arrastra una solicitud de la cola hasta una franja libre, o selecciónala en la cola y pulsa la franja (también con Enter).',
  'programacion.franja.libre': 'Libre',
  'programacion.franja.ocupada': 'Ocupada',
  'programacion.franja.fuera_de_jornada': 'Fuera de jornada',
  'programacion.franja.tipo.franja': 'Franja',
  'programacion.franja.tipo.manual': 'Hora manual',
  'programacion.franja.vacio': 'Este día no tiene franjas definidas.',
  'programacion.franja.ocupadaPor': 'Ocupada por {paciente}',
  'programacion.franja.etiqueta': '{inicio} a {fin} · {estado}',
  'programacion.franja.asignarA': 'Asignar {paciente} a las {hora}',
  'programacion.franja.asignar': 'Asignar una solicitud a las {hora}',
  'programacion.franja.seleccionada': 'Solicitud seleccionada: {ticket} · {paciente}',
  'programacion.franja.sinSeleccion':
    'No hay ninguna solicitud seleccionada: elige una en la cola para asignarla con el teclado.',
  'programacion.franja.sinPermiso':
    'Tu rol no puede asignar citas: necesitas el permiso de programación (scheduling:write).',
  'programacion.franja.verCita': 'Ver la cita de {paciente}',
  'programacion.franja.total': '{total} franja(s)',

  // Cola de solicitudes
  'programacion.cola.titulo': 'Solicitudes',
  'programacion.cola.descripcion': 'Tickets en espera y ya programados, con su antigüedad.',
  'programacion.cola.nueva': 'Nueva solicitud',
  'programacion.cola.filtro.estado': 'Estado',
  'programacion.cola.filtro.soloEspera': 'Solo en espera',
  'programacion.cola.filtro.canal': 'Canal',
  'programacion.cola.filtro.buscar': 'Buscar',
  'programacion.cola.filtro.buscarPlaceholder': 'Ticket, nombre o documento',
  'programacion.cola.filtro.todos': 'Todos',
  'programacion.cola.orden': 'Orden',
  'programacion.cola.orden.ticket': 'Por ticket',
  'programacion.cola.orden.antiguedad': 'Por antigüedad',
  'programacion.cola.cargando': 'Cargando las solicitudes…',
  'programacion.cola.error': 'No se pudieron cargar las solicitudes.',
  'programacion.cola.vacio': 'No hay solicitudes con estos filtros.',
  'programacion.cola.vacioTitulo': 'Sin solicitudes',
  'programacion.cola.total': '{total} solicitud(es)',
  'programacion.cola.pagina': 'Página {pagina} de {paginas}',
  'programacion.cola.anterior': 'Anterior',
  'programacion.cola.siguiente': 'Siguiente',
  'programacion.cola.antiguedadHoy': 'Pidió cita hoy',
  'programacion.cola.antiguedad': '{dias} día(s) esperando',
  'programacion.cola.cita': 'Cita: {fecha} · {hora}',
  'programacion.cola.seleccionar': 'Seleccionar la solicitud {ticket} de {paciente}',
  'programacion.cola.seleccionada': 'Seleccionada',
  'programacion.cola.asignar': 'Asignar',
  'programacion.cola.cancelar': 'Cancelar',
  'programacion.cola.yaAsignada': 'Ya tiene cita',
  'programacion.cola.arrastrar': 'Arrastra la fila a una franja libre de la jornada.',

  // Nueva solicitud
  'programacion.nueva.titulo': 'Nueva solicitud',
  'programacion.nueva.texto':
    'Busca al paciente ya registrado y describe el motivo: la API entrega el ticket al crear la solicitud.',
  'programacion.nueva.paciente': 'Paciente',
  'programacion.nueva.buscar': 'Buscar paciente',
  'programacion.nueva.buscarPlaceholder': 'Nombre, documento o teléfono',
  'programacion.nueva.buscando': 'Buscando…',
  'programacion.nueva.sinResultados': 'Sin coincidencias. Prueba con otro nombre o documento.',
  'programacion.nueva.errorBusqueda': 'No se pudo buscar el paciente.',
  'programacion.nueva.documento': 'Documento exacto',
  'programacion.nueva.buscarDocumento': 'Buscar por documento',
  'programacion.nueva.noEncontrado':
    'No hay ningún paciente con el documento {documento}. Regístralo primero en el módulo Registro.',
  'programacion.nueva.elegido': 'Paciente elegido',
  'programacion.nueva.cambiar': 'Elegir otro paciente',
  'programacion.nueva.sinPaciente': 'Elige un paciente de la lista para continuar.',
  'programacion.nueva.motivo': 'Motivo de la consulta',
  'programacion.nueva.canal': 'Canal de la solicitud',
  'programacion.nueva.prioridad': 'Prioridad',
  'programacion.nueva.prioridadAyuda': 'De 0 (normal) a 9 (más urgente).',
  'programacion.nueva.notas': 'Notas',
  'programacion.nueva.enviar': 'Crear la solicitud',
  'programacion.nueva.ok': 'Solicitud creada con el ticket {ticket}.',
  'programacion.nueva.irARegistro': 'Ir al registro de pacientes',

  // Cancelar una solicitud
  'programacion.solicitud.cancelarTitulo': 'Cancelar la solicitud {ticket}',
  'programacion.solicitud.cancelarTexto':
    'La solicitud queda cancelada con su motivo en el historial; el ticket se conserva.',
  'programacion.solicitud.motivo': 'Motivo de la cancelación',
  'programacion.solicitud.ok': 'Solicitud {ticket} cancelada.',

  // Asignación de cita
  'programacion.asignar.titulo': 'Asignar cita',
  'programacion.asignar.texto':
    'La solicitud se convierte en cita con fecha y hora. La franja o la hora manual la decides aquí.',
  'programacion.asignar.ticket': 'Ticket {ticket}',
  'programacion.asignar.fecha': 'Fecha de la cita',
  'programacion.asignar.consultorio': 'Consultorio',
  'programacion.asignar.odontologo': 'Odontólogo (opcional)',
  'programacion.asignar.odontologoSinAsignar': 'Sin asignar',
  'programacion.asignar.modalidad': 'Tipo de hora',
  'programacion.asignar.franja': 'Franja disponible',
  'programacion.asignar.manual': 'Hora manual',
  'programacion.asignar.hora': 'Hora (HH:MM)',
  'programacion.asignar.duracion': 'Duración (minutos)',
  'programacion.asignar.notas': 'Notas de la cita',
  'programacion.asignar.sinFranjas':
    'No quedan franjas libres ese día: usa una hora manual o cambia la fecha.',
  'programacion.asignar.enviar': 'Asignar la cita',
  'programacion.asignar.ok': 'Cita asignada a las {hora} del {fecha}.',
  'programacion.asignar.cargandoDia': 'Comprobando las franjas del día…',
  'programacion.asignar.manualAviso':
    'La hora manual no ocupa una franja de la rejilla: es para casos puntuales fuera de la jornada.',

  // Sobrecupo (solo admin)
  'programacion.sobrecupo.titulo': 'El día está completo: hace falta autorizar el sobrecupo',
  'programacion.sobrecupo.texto':
    'El {fecha} tiene {asignados} franjas ocupadas sobre {cupo}. La cita que quieres asignar gasta más de una si dura varias franjas, así que para meterla hay que autorizar el sobrecupo y explicar el motivo: queda en la auditoría.',
  'programacion.sobrecupo.motivo': 'Motivo del sobrecupo',
  'programacion.sobrecupo.motivoAyuda': 'Mínimo 3 caracteres; explica por qué se autoriza.',
  'programacion.sobrecupo.autorizar': 'Autorizar el sobrecupo y asignar',
  'programacion.sobrecupo.sinPermiso':
    'El día está completo y tu rol no puede autorizar sobrecupos (permiso «scheduling:overbook», solo administración).',
  'programacion.sobrecupo.sinPermisoCorto':
    'Solo un administrador puede autorizar sobrecupo en un día completo.',

  // Reprogramar
  'programacion.reprogramar.titulo': 'Reprogramar la cita de {paciente}',
  'programacion.reprogramar.texto':
    'Reprogramar no borra nada: la cita actual queda como «reprogramada» y se crea una nueva enlazada con el mismo ticket.',
  'programacion.reprogramar.motivo': 'Motivo de la reprogramación',
  'programacion.reprogramar.enviar': 'Reprogramar la cita',
  'programacion.reprogramar.ok': 'Cita reprogramada para el {fecha} a las {hora}.',
  'programacion.reprogramar.enlazada': 'Reprogramada',

  // Acciones según la máquina de estados
  'programacion.accion.asignar': 'Asignar fecha y hora',
  'programacion.accion.notificar': 'Notificar al paciente',
  'programacion.accion.confirmar': 'Confirmar la cita',
  'programacion.accion.checkIn': 'Registrar llegada',
  'programacion.accion.llamado': 'Llamar al paciente',
  'programacion.accion.llamado2': 'Segundo llamado',
  'programacion.accion.consulta': 'Pasar a consulta',
  'programacion.accion.atendido': 'Marcar atendido',
  'programacion.accion.inasistencia': 'Marcar inasistencia',
  'programacion.accion.cancelar': 'Cancelar la cita',
  'programacion.accion.reprogramar': 'Reprogramar',
  'programacion.accion.historial': 'Historial',
  'programacion.accion.sinAcciones': 'Sin acciones para este estado',
  'programacion.accion.para': 'Acciones para {paciente}',
  'programacion.accion.checkInOk': 'Llegada registrada.',
  'programacion.accion.llamadoOk': 'Paciente llamado.',
  'programacion.accion.consultaOk': 'El paciente pasó a consulta.',
  'programacion.accion.inasistenciaPendiente':
    'La inasistencia se puede marcar {minutos} min después de la hora de la cita; faltan {faltan} min.',
  'programacion.accion.llamados': '{total} llamado(s)',
  'programacion.accion.segundoLlamado': '2.º llamado',
  'programacion.accion.hora': '{inicio} a {fin}',

  // Marcar atendido
  'programacion.atendido.titulo': 'Marcar atendido a {paciente}',
  'programacion.atendido.texto':
    'Si el paciente se atendió sin abrir su historia clínica, escribe el motivo: queda registrado en la auditoría y, cuando exista la sesión clínica cerrada, se enlazará sola.',
  'programacion.atendido.motivo': 'Motivo (si no hay sesión clínica abierta)',
  'programacion.atendido.motivoCorto': 'Escribe el motivo (mínimo 3 caracteres)',
  'programacion.atendido.motivoAyuda':
    'Por ejemplo: sesión clínica en papel, control de ortodoncia.',
  'programacion.atendido.enviar': 'Marcar atendido',
  'programacion.atendido.ok': 'Cita marcada como atendida.',

  // Inasistencia
  'programacion.inasistencia.titulo': 'Marcar la inasistencia de {paciente}',
  'programacion.inasistencia.texto':
    'Solo se puede marcar después de la hora de la cita más {minutos} minutos de tolerancia. El servidor lo valida igual.',
  'programacion.inasistencia.motivo': 'Motivo (opcional)',
  'programacion.inasistencia.enviar': 'Marcar inasistencia',
  'programacion.inasistencia.ok': 'Inasistencia registrada.',

  // Cancelar cita
  'programacion.cancelar.titulo': 'Cancelar la cita de {paciente}',
  'programacion.cancelar.texto':
    'La cita queda cancelada con su motivo en el historial y libera su lugar del cupo.',
  'programacion.cancelar.motivo': 'Motivo de la cancelación',
  'programacion.cancelar.enviar': 'Cancelar la cita',
  'programacion.cancelar.ok': 'Cita cancelada.',

  // Motivo genérico de las acciones
  'programacion.motivo.opcional': 'opcional',
  'programacion.accion.ok': 'Acción aplicada.',

  // Errores con datos útiles del cuerpo RFC 7807
  'programacion.error.diaCompleto':
    'El día tiene {asignados} citas asignadas sobre un cupo de {cupo}.',
  'programacion.error.franjaOcupada': 'La franja de las {hora} ya está ocupada por otra cita.',
  'programacion.error.transicion':
    'No se puede pasar de «{desde}» a «{hasta}». Transiciones permitidas: {permitidas}.',
  'programacion.error.permiso':
    'La operación la rechazó el servidor por permisos: pídeselo a la administración.',

  // Historial de la cita
  'programacion.historial.titulo': 'Historial de la cita',
  'programacion.historial.texto':
    'Cada cambio de estado queda registrado con su actor, su hora y su motivo.',
  'programacion.historial.cargando': 'Cargando el historial…',
  'programacion.historial.error': 'No se pudo cargar el historial.',
  'programacion.historial.vacio': 'Esta cita todavía no tiene cambios de estado.',
  'programacion.historial.total': '{total} movimiento(s)',
  'programacion.historial.columna.cambio': 'Cambio',
  'programacion.historial.columna.motivo': 'Motivo',
  'programacion.historial.columna.actor': 'Quién',
  'programacion.historial.columna.cuando': 'Cuándo',
  'programacion.historial.de': '{desde} → {hasta}',
  'programacion.historial.creacion': 'Creación de la cita',
  'programacion.historial.sistema': 'Sistema',

  // Citas del día
  'programacion.citas.titulo': 'Citas del día',
  'programacion.citas.columna.hora': 'Hora',
  'programacion.citas.columna.paciente': 'Paciente',
  'programacion.citas.columna.ticket': 'Ticket',
  'programacion.citas.columna.estado': 'Estado',
  'programacion.citas.columna.llamados': 'Llamados',
  'programacion.citas.columna.acciones': 'Acciones',
  'programacion.citas.total': '{total} cita(s) en la jornada',
  'programacion.citas.vacio':
    'Todavía no hay citas para este día. Selecciona una solicitud de la cola y pulsa una franja libre para asignar la primera.',
  'programacion.citas.manual': 'Hora manual',

  // Aviso en lote
  'programacion.notificar.boton': 'Notificar',
  'programacion.notificar.titulo': 'Avisos del {fecha}',
  'programacion.notificar.texto': 'Estos son exactamente los mensajes que se prepararán.',
  'programacion.notificar.individual': 'Aviso de {paciente}',
  'programacion.notificar.individualTexto':
    'Se prepara solo el aviso de esta cita; el resto quedan como están.',
  'programacion.notificar.envio':
    'El aviso sale por el canal del paciente (Telegram o WhatsApp) con el calendario adjunto. Si no tiene canal vinculado, queda en la bandeja como aviso manual para llamarlo por teléfono.',
  'programacion.notificar.verBandeja': 'Ver la bandeja de notificaciones',
  'programacion.notificar.cargando': 'Preparando la vista previa…',
  'programacion.notificar.error': 'No se pudo preparar la vista previa de los avisos.',
  'programacion.notificar.vacio': 'No hay citas notificables en esta fecha.',
  'programacion.notificar.total': '{total} cita(s) en el lote',
  'programacion.notificar.prepararan': '{total} mensaje(s) por preparar',
  'programacion.notificar.seEnvia': 'Se enviará',
  'programacion.notificar.noSeEnvia': 'No se enviará',
  'programacion.notificar.motivoOmision': 'Por qué no',
  'programacion.notificar.asunto': 'Asunto',
  'programacion.notificar.cuerpo': 'Mensaje',
  'programacion.notificar.destino': 'Destino: {telefono}',
  'programacion.notificar.sinTelefono': 'sin teléfono registrado',
  'programacion.notificar.hora': 'Cita: {fecha} · {hora}',
  'programacion.notificar.reenviar': 'Reenviar también los ya notificados',
  'programacion.notificar.reenviarAyuda':
    'Sin marcar, las citas que ya figuran como notificadas se omiten.',
  'programacion.notificar.confirmar': 'Preparar los avisos',
  'programacion.notificar.confirmarUno': 'Preparar el aviso',
  'programacion.notificar.ok': 'Avisos preparados: {notified}. Omitidos: {skipped}.',

  // Cancelaciones hechas por el paciente (ADR 0053 / ADR 0077)
  'programacion.cancelaciones.titulo': 'Canceladas por el paciente',
  'programacion.cancelaciones.descripcion':
    'Citas que canceló el propio paciente desde Telegram o WhatsApp. Al posponer, su ticket vuelve a la cola de espera; al cancelar la cita definitivamente, la solicitud sale de la cola y no vuelve.',
  'programacion.cancelaciones.cargando': 'Cargando las cancelaciones…',
  'programacion.cancelaciones.error': 'No se pudieron cargar las cancelaciones.',
  'programacion.cancelaciones.vacio': 'Ningún paciente ha cancelado una cita en el período.',
  'programacion.cancelaciones.total': '{total} cancelación(es) por el paciente',
  'programacion.cancelaciones.desde': 'Desde',
  'programacion.cancelaciones.hasta': 'Hasta',
  'programacion.cancelaciones.recargar': 'Recargar',
  'programacion.cancelaciones.columna.paciente': 'Paciente',
  'programacion.cancelaciones.columna.ticket': 'Ticket',
  'programacion.cancelaciones.columna.cita': 'Cita',
  'programacion.cancelaciones.columna.cancelada': 'Canceló',
  'programacion.cancelaciones.columna.canal': 'Canal',
  'programacion.cancelaciones.pagina': 'Página {pagina} de {paginas}',
  'programacion.cancelaciones.anterior': 'Anterior',
  'programacion.cancelaciones.siguiente': 'Siguiente',

  // Horario y franjas (el cupo sale de aquí)
  'programacion.jornada.configurar': 'Configurar la jornada',
  'programacion.jornada.abrir': 'Horario y franjas',
  'programacion.jornada.titulo': 'Horario y franjas',
  'programacion.jornada.texto':
    'Turnos de atención y duración de la franja. El cupo de cada día son las franjas que salgan de aquí, así que no se escribe a mano.',
  'programacion.jornada.dia': 'Día de la semana',
  'programacion.jornada.duracion': 'Duración de cada franja',
  'programacion.jornada.duracionAyuda': 'Cada turno se parte en franjas de {minutos} minutos.',
  'programacion.jornada.minutosValor': '{minutos} minutos',
  'programacion.jornada.aplicarA': 'Aplicar a',
  'programacion.jornada.aplicar.dia': 'Solo el {dia}',
  'programacion.jornada.aplicar.semana': 'Lunes a viernes',
  'programacion.jornada.aplicar.todos': 'Todos los días',
  'programacion.jornada.turnos': 'Turnos de atención',
  'programacion.jornada.turnosAyuda': 'Por ejemplo, 8:00 a 12:00 y 2:00 a 5:00 p. m.',
  'programacion.jornada.inicio': 'Entrada',
  'programacion.jornada.fin': 'Salida',
  'programacion.jornada.hora': 'Hora',
  'programacion.jornada.minutos': 'Minutos',
  'programacion.jornada.meridiano': 'a. m. o p. m.',
  'programacion.jornada.anadir': 'Añadir turno',
  'programacion.jornada.quitar': 'Quitar el turno {numero}',
  'programacion.jornada.quitarCorto': 'Quitar',
  'programacion.jornada.fabrica': 'Usar el horario de fábrica',
  'programacion.jornada.resumen':
    'Con este horario el día tiene {total} franja(s) de {minutos} min por consultorio.',
  'programacion.jornada.cerrado': 'Este día no tiene turnos: quedará cerrado y su cupo será 0.',
  'programacion.jornada.avisoCitas':
    'Las citas ya asignadas no se mueven: si quitas un turno, sus horas dejan de ser franjas y se siguen viendo como hora manual.',
  'programacion.jornada.avisoSillon':
    'Algún consultorio tiene un horario propio para este día y prevalece sobre este horario común.',
  'programacion.jornada.avisoSemana':
    'Se aplicará a todos los días elegidos, también a los que ya tienen citas asignadas.',
  'programacion.jornada.cargando': 'Cargando el horario…',
  'programacion.jornada.errorCarga': 'No se pudo cargar el horario.',
  'programacion.jornada.ok': 'Horario guardado.',
  'programacion.jornada.error.vacio': 'Completa la entrada y la salida.',
  'programacion.jornada.error.invertido': 'La salida tiene que ser posterior a la entrada.',
  'programacion.jornada.error.corta':
    'El turno dura {minutos} min y la franja {franja} min: alarga el turno o acorta la franja.',
  'programacion.jornada.error.solape': 'Este turno se solapa con otro.',

  // --- Notificaciones y bot (Fase 4) ---------------------------------------
  'notificaciones.titulo': 'Notificaciones',
  'notificaciones.descripcion':
    'Bandeja de los envíos del asistente (Telegram y WhatsApp): qué salió, qué falló, quién espera un aviso manual, las conversaciones a medio camino y los textos que se envían.',

  // Estado del bot
  'notificaciones.bot.titulo': 'Estado del asistente y los canales',
  'notificaciones.bot.actualizado': 'Actualizado {cuando}',
  'notificaciones.bot.cargando': 'Consultando el estado del asistente…',
  'notificaciones.bot.error': 'No se pudo consultar el estado del asistente.',
  'notificaciones.bot.recargar': 'Actualizar el estado',
  'notificaciones.bot.sinUsuario': 'Sin @usuario configurado',
  'notificaciones.bot.modo.real': 'Modo real',
  'notificaciones.bot.modo.simulado': 'Modo simulado',
  'notificaciones.bot.real.texto':
    'El bot de Telegram tiene token configurado y está conectado: los mensajes salen por los canales del paciente (Telegram o WhatsApp).',
  'notificaciones.bot.real.sinConexion':
    'El bot de Telegram tiene token configurado, pero ahora mismo no está conectado: los envíos quedan en cola hasta que vuelva la conexión.',
  'notificaciones.bot.real.revisarToken':
    'Si el detalle de abajo dice «Unauthorized» (no autorizado), Telegram está rechazando el token: revisa TELEGRAM_BOT_TOKEN en el archivo de configuración del servidor —el marcador de la plantilla no sirve— y reinicia el servicio de notificaciones.',
  'notificaciones.bot.simulado.texto':
    'No hay token configurado: los mensajes quedan registrados en la bandeja, pero no se envían. Configura el token del bot para activar los envíos reales.',
  'notificaciones.bot.whatsappConectado.titulo': 'WhatsApp está conectado',
  'notificaciones.bot.whatsappConectado.texto':
    'El bot de Telegram está en modo simulado, pero la sesión de WhatsApp sí está conectada: los pacientes vinculados por WhatsApp reciben sus avisos reales.',
  'notificaciones.bot.modoTest.titulo': 'MODO TEST: los envíos están bloqueados',
  'notificaciones.bot.modoTest.texto':
    'Aunque el bot tenga token, en modo test ningún mensaje sale a un paciente: se registran como simulados en la bandeja.',
  'notificaciones.bot.consultorio.titulo': 'Datos del consultorio en el bot y los canales',
  'notificaciones.bot.consultorio.texto':
    'El nombre, la dirección y el correo del consultorio (Mi perfil) llegan solos al bot, a los canales y al archivo del calendario en pocos minutos, sin reiniciar. Si necesitas que se apliquen de inmediato, reinicia el servicio de notificaciones; el token del bot y las credenciales de los canales sí requieren reiniciar siempre.',
  'notificaciones.bot.canales': 'Canales',
  'notificaciones.bot.canal.sinConfigurar': 'sin configurar',
  'notificaciones.bot.conectado': 'Conectado',
  'notificaciones.bot.desconectado': 'Sin conexión',
  'notificaciones.bot.pendientes': 'Actualizaciones por procesar',
  'notificaciones.bot.ultimaActualizacion': 'Última actualización recibida',
  'notificaciones.bot.contador.queued': 'En cola',
  'notificaciones.bot.contador.sent': 'Enviados',
  'notificaciones.bot.contador.failed': 'Fallidos',
  'notificaciones.bot.contador.manualPending': 'Avisos manuales pendientes',

  // Citas próximas (ADR 0052)
  'notificaciones.citas.titulo': 'Citas próximas',
  'notificaciones.citas.descripcion':
    'Lo que viene, con el canal por el que se le puede avisar a cada paciente y si ya confirmó. El aviso sale con un botón para que confirme por Telegram o WhatsApp; aquí se ve el resultado.',
  'notificaciones.citas.cargando': 'Cargando las citas…',
  'notificaciones.citas.error': 'No se pudieron cargar las citas.',
  'notificaciones.citas.vacioTitulo': 'Sin citas en este rango',
  'notificaciones.citas.vacio': 'No hay citas que coincidan con estos filtros.',
  'notificaciones.citas.total': '{total} cita(s)',
  'notificaciones.citas.filtro.desde': 'Desde',
  'notificaciones.citas.filtro.hasta': 'Hasta',
  'notificaciones.citas.filtro.estado': 'Estado',
  'notificaciones.citas.filtro.todos': 'Todos',
  'notificaciones.citas.filtro.confirmacion': 'Confirmación',
  'notificaciones.citas.filtro.cualquiera': 'Cualquiera',
  'notificaciones.citas.filtro.confirmadas': 'Confirmadas',
  'notificaciones.citas.filtro.sinConfirmar': 'Sin confirmar',
  'notificaciones.citas.columna.fecha': 'Fecha y hora',
  'notificaciones.citas.columna.paciente': 'Paciente',
  'notificaciones.citas.columna.telefono': 'Teléfono',
  'notificaciones.citas.columna.canal': 'Canal',
  'notificaciones.citas.columna.estado': 'Estado',
  'notificaciones.citas.columna.confirmada': 'Confirmada',
  'notificaciones.citas.columna.aviso': 'Último aviso',
  'notificaciones.citas.columna.acciones': 'Acciones',
  'notificaciones.citas.sinCanal': 'Sin canal vinculado',
  'notificaciones.citas.sinCanalAyuda':
    'Al paciente no se le puede escribir todavía: queda la llamada por teléfono.',
  'notificaciones.citas.confirmada.si': 'Sí, el {fecha}',
  'notificaciones.citas.confirmada.no': 'No',
  'notificaciones.citas.aviso.enviado': 'Enviado',
  'notificaciones.citas.aviso.pendiente': 'En cola',
  'notificaciones.citas.aviso.fallido': 'Falló',
  'notificaciones.citas.aviso.manual': 'Aviso manual',
  'notificaciones.citas.aviso.manualHecho': 'Llamado el {fecha}',
  'notificaciones.citas.aviso.ninguno': 'Sin avisos',
  'notificaciones.citas.notificar': 'Notificar',
  'notificaciones.citas.notificado': 'Aviso preparado para {total} cita(s).',
  'notificaciones.citas.confirmarTelefono': 'Confirmar (llamada)',
  'notificaciones.citas.confirmarOk': 'Confirmación registrada.',

  // Conversaciones
  'notificaciones.conversaciones.titulo': 'Conversaciones del bot',
  'notificaciones.conversaciones.texto':
    'Chats que están a medio camino en el asistente. Solo informa: la conversación la continúa el propio bot.',
  'notificaciones.conversaciones.cargando': 'Cargando las conversaciones…',
  'notificaciones.conversaciones.vacio': 'Ahora mismo no hay conversaciones abiertas.',
  'notificaciones.conversaciones.total': '{total} conversación(es)',
  'notificaciones.conversaciones.columna.chat': 'Chat',
  'notificaciones.conversaciones.columna.paso': 'Paso del asistente',
  'notificaciones.conversaciones.columna.actualizada': 'Última actualización',
  'notificaciones.conversaciones.paciente': 'Paciente vinculado',
  'notificaciones.conversaciones.sinPaciente': 'Sin paciente vinculado',
  'notificaciones.conversaciones.estado.inicio': 'Inicio',
  'notificaciones.conversaciones.estado.listo': 'Listo',
  'notificaciones.conversaciones.estado.esperando': 'Esperando {paso}',
  'notificaciones.conversaciones.estado.representante': 'Datos del representante',
  'notificaciones.conversaciones.estado.verificarIdentidad': 'Verificando la identidad',
  'notificaciones.conversaciones.estado.corregirMenu': 'Menú de corrección',
  'notificaciones.conversaciones.estado.confirmarDesvinculacion': 'Confirmación de desvinculación',
  'notificaciones.conversaciones.estado.elegirAccionCita': 'Eligiendo qué hacer con la cita',

  // Bandeja
  'notificaciones.bandeja.titulo': 'Bandeja de envíos',
  'notificaciones.bandeja.descripcion':
    'Cada fila es un mensaje preparado por el bot, con sus intentos y su último error.',
  'notificaciones.bandeja.cargando': 'Cargando los envíos…',
  'notificaciones.bandeja.error': 'No se pudieron cargar los envíos.',
  'notificaciones.bandeja.vacioTitulo': 'Sin envíos',
  'notificaciones.bandeja.vacio': 'No hay envíos que coincidan con estos filtros.',
  'notificaciones.bandeja.total': '{total} envío(s)',
  'notificaciones.bandeja.pagina': 'Página {pagina} de {paginas}',
  'notificaciones.bandeja.anterior': 'Anterior',
  'notificaciones.bandeja.siguiente': 'Siguiente',
  'notificaciones.bandeja.filtro.estado': 'Estado',
  'notificaciones.bandeja.filtro.canal': 'Canal',
  'notificaciones.bandeja.filtro.buscar': 'Buscar paciente',
  'notificaciones.bandeja.filtro.buscarPlaceholder': 'Nombre o documento',
  'notificaciones.bandeja.filtro.desde': 'Desde',
  'notificaciones.bandeja.filtro.hasta': 'Hasta',
  'notificaciones.bandeja.filtro.todos': 'Todos',
  'notificaciones.bandeja.columna.creado': 'Creado',
  'notificaciones.bandeja.columna.paciente': 'Paciente',
  'notificaciones.bandeja.columna.plantilla': 'Plantilla',
  'notificaciones.bandeja.columna.canal': 'Canal',
  'notificaciones.bandeja.columna.estado': 'Estado',
  'notificaciones.bandeja.columna.intentos': 'Intentos',
  'notificaciones.bandeja.columna.error': 'Último error',
  'notificaciones.bandeja.columna.enviado': 'Enviado',
  'notificaciones.bandeja.columna.acciones': 'Acciones',
  'notificaciones.bandeja.reintentar': 'Reintentar',
  'notificaciones.bandeja.contactado': 'Marcar contacto hecho',
  'notificaciones.bandeja.contactadoCorto': 'Contacto',
  'notificaciones.bandeja.ver': 'Ver detalle',
  'notificaciones.bandeja.proximoIntento': 'Próximo intento: {cuando}',
  'notificaciones.bandeja.contactoHecho': 'Contactado el {fecha} por {actor}',
  'notificaciones.bandeja.contactoHechoSinActor': 'Contactado el {fecha}',

  // Solo lectura para quien no tiene el permiso de avisos
  'notificaciones.soloLectura':
    'Puedes consultar esta sección, pero no modificarla: hace falta el permiso de avisos (`scheduling:notify`).',

  // Estados
  'notificaciones.estado.queued': 'En cola',
  'notificaciones.estado.sending': 'Enviando',
  'notificaciones.estado.sent': 'Enviado',
  'notificaciones.estado.failed': 'Falló',
  'notificaciones.estado.skipped_no_channel': 'Aviso manual pendiente',
  'notificaciones.estado.avisoManual':
    'El paciente no tiene ningún canal vinculado (Telegram o WhatsApp): hay que llamarlo y marcar el contacto como hecho.',

  // Reintento y contacto
  'notificaciones.reintento.titulo': 'Reintentar el envío',
  'notificaciones.reintento.texto':
    'El envío vuelve a la cola del bot y se intenta de nuevo con los mismos datos.',
  'notificaciones.reintento.motivo': 'Motivo del reintento',
  'notificaciones.reintento.enviar': 'Reintentar el envío',
  'notificaciones.reintento.ok': 'Envío devuelto a la cola.',
  'notificaciones.contacto.titulo': 'Marcar el contacto como hecho',
  'notificaciones.contacto.texto':
    'Se registra que la secretaría ya avisó al paciente por teléfono, con la nota y la fecha.',
  'notificaciones.contacto.nota': 'Nota del contacto',
  'notificaciones.contacto.notaAyuda': 'Entre 3 y 300 caracteres. Queda en el registro del envío.',
  'notificaciones.contacto.notaPlaceholder': 'Por ejemplo: llamé a las 9:20 y confirmó la cita.',
  'notificaciones.contacto.enviar': 'Marcar contacto hecho',
  'notificaciones.contacto.ok': 'Contacto registrado.',

  // Detalle del envío
  'notificaciones.detalle.titulo': 'Detalle del envío',
  'notificaciones.detalle.texto': 'El mensaje que se envió o que se enviará al paciente.',
  'notificaciones.detalle.mensaje': 'Mensaje',
  'notificaciones.detalle.sinMensaje':
    'El payload de este envío no trae el texto del mensaje; revisa la plantilla con la que se preparó.',
  'notificaciones.detalle.plantilla': 'Plantilla',
  'notificaciones.detalle.canal': 'Canal',
  'notificaciones.detalle.destino': 'Destino',
  'notificaciones.detalle.ticket': 'Ticket',
  'notificaciones.detalle.fecha': 'Fecha de la cita',
  'notificaciones.detalle.hora': 'Hora de la cita',
  'notificaciones.detalle.lugar': 'Lugar',
  'notificaciones.detalle.creado': 'Creado',
  'notificaciones.detalle.enviado': 'Enviado',
  'notificaciones.detalle.intentos': 'Intentos',
  'notificaciones.detalle.error': 'Último error',
  'notificaciones.detalle.nota': 'Nota del contacto',
  'notificaciones.detalle.datos': 'Datos del mensaje',
  'notificaciones.detalle.dato': 'Dato',
  'notificaciones.detalle.valor': 'Valor',

  // Plantillas
  'notificaciones.plantillas.titulo': 'Plantillas de los mensajes',
  'notificaciones.plantillas.descripcion':
    'Los textos que envía el asistente. Se envían tal cual por el canal del paciente: no se admite HTML, solo texto y saltos de línea.',
  'notificaciones.plantillas.cargando': 'Cargando las plantillas…',
  'notificaciones.plantillas.error': 'No se pudieron cargar las plantillas.',
  'notificaciones.plantillas.vacio': 'Todavía no hay plantillas configuradas.',
  'notificaciones.plantillas.total': '{total} plantilla(s)',
  'notificaciones.plantillas.modificada': 'Modificada',
  'notificaciones.plantillas.original': 'Texto por defecto',
  'notificaciones.plantillas.inactiva': 'Inactiva',
  'notificaciones.plantillas.sinGuardar': 'Sin guardar',
  'notificaciones.plantillas.editor': 'Editando «{clave}»',
  'notificaciones.plantillas.sinSeleccion':
    'Elige una plantilla de la lista para verla y editarla.',
  'notificaciones.plantillas.asunto': 'Asunto',
  'notificaciones.plantillas.asuntoAyuda': 'Solo lo usan las plantillas de avisos de cita.',
  'notificaciones.plantillas.asuntoNoAplica': 'Esta plantilla no lleva asunto.',
  'notificaciones.plantillas.cuerpo': 'Texto del mensaje',
  'notificaciones.plantillas.cuerpoAyuda':
    'Máximo {max} caracteres. Los saltos de línea se respetan tal cual.',
  'notificaciones.plantillas.cuerpoVacio': 'El texto no puede quedar vacío.',
  'notificaciones.plantillas.marcadores': 'Marcadores disponibles',
  'notificaciones.plantillas.marcadoresAyuda':
    'Pulsa uno para insertarlo en el texto, donde tengas el cursor.',
  'notificaciones.plantillas.sinMarcadores': 'Esta plantilla no usa marcadores.',
  'notificaciones.plantillas.insertar': 'Insertar el marcador {marcador}',
  'notificaciones.plantillas.vista': 'Vista previa',
  'notificaciones.plantillas.vistaAyuda': 'Con datos de ejemplo para que veas cómo llega.',
  'notificaciones.plantillas.vistaSistema': 'Así lo recibe el paciente',
  'notificaciones.plantillas.guardar': 'Guardar plantilla',
  'notificaciones.plantillas.guardada': 'Plantilla guardada.',
  'notificaciones.plantillas.guardando': 'Guardando la plantilla…',
  'notificaciones.plantillas.restaurar': 'Restaurar texto por defecto',
  'notificaciones.plantillas.restaurarTitulo': 'Restaurar «{clave}»',
  'notificaciones.plantillas.restaurarTexto':
    'El texto vuelve al que trae el sistema de fábrica y se pierde el que está guardado. La operación queda registrada.',
  'notificaciones.plantillas.restaurada': 'Plantilla restaurada al texto por defecto.',
  'notificaciones.plantillas.avisoHtml':
    'El canal recibe el texto tal cual: no se admite HTML ni formatos, solo texto y saltos de línea.',
  'notificaciones.plantillas.activa': 'Plantilla activa',
  'notificaciones.plantillas.activaAyuda':
    'Si la desactivas, el bot no encuentra texto para ese paso y avisa por el registro.',

  // Nombre de cada plantilla (las claves llegan del contrato, en snake_case)
  'notificaciones.plantilla.bienvenida': 'Bienvenida',
  'notificaciones.plantilla.ayuda': 'Ayuda',
  'notificaciones.plantilla.pedir_nombre': 'Pedir el nombre',
  'notificaciones.plantilla.pedir_documento': 'Pedir el documento',
  'notificaciones.plantilla.pedir_telefono': 'Pedir el teléfono',
  'notificaciones.plantilla.pedir_nacimiento': 'Pedir la fecha de nacimiento',
  'notificaciones.plantilla.pedir_sexo': 'Pedir el sexo',
  'notificaciones.plantilla.pedir_motivo': 'Pedir el motivo',
  'notificaciones.plantilla.confirmar': 'Confirmar los datos',
  'notificaciones.plantilla.documento_duplicado': 'Documento ya registrado',
  'notificaciones.plantilla.solicitud_recibida': 'Solicitud recibida',
  'notificaciones.plantilla.cita_confirmada': 'Cita confirmada',
  'notificaciones.plantilla.cita_reprogramada': 'Cita reprogramada',
  'notificaciones.plantilla.cita_cancelada': 'Cita cancelada',
  'notificaciones.plantilla.cita_confirmada_paciente': 'Confirmación (paciente)',
  'notificaciones.plantilla.cita_cancelada_paciente': 'Cancelación definitiva (paciente)',
  'notificaciones.plantilla.cita_pospuesta_paciente': 'Cita pospuesta (paciente)',
  'notificaciones.plantilla.cita_posponer_o_cancelar': 'Pregunta: posponer o cancelar',
  'notificaciones.plantilla.confirmar_anular_solicitud': 'Confirmar anulación de la solicitud',
  'notificaciones.plantilla.solicitud_anulada_paciente': 'Solicitud anulada (paciente)',
  'notificaciones.plantilla.cita_no_cancelable': 'Cita no cancelable',
  'notificaciones.plantilla.cita_cancelacion_fuera_de_plazo': 'Cancelación fuera de plazo',
  'notificaciones.plantilla.sin_citas': 'Sin citas próximas',
  'notificaciones.plantilla.estado_solicitud': 'Estado de la solicitud',
  'notificaciones.plantilla.manual_pendiente': 'Aviso manual pendiente',
  'notificaciones.plantilla.servicio_no_disponible': 'Sistema no disponible',

  // Vinculación de pacientes
  'notificaciones.canales.titulo': 'Vinculación de pacientes',
  'notificaciones.canales.descripcion':
    'El paciente abre el enlace o escanea el QR y su Telegram queda vinculado; desde ahí el bot le escribe.',
  'notificaciones.canales.buscar': 'Buscar paciente',
  'notificaciones.canales.buscarPlaceholder': 'Nombre, documento o teléfono',
  'notificaciones.canales.buscando': 'Buscando pacientes…',
  'notificaciones.canales.sinResultados': 'Sin coincidencias. Prueba con otro nombre o documento.',
  'notificaciones.canales.errorBusqueda': 'No se pudo buscar el paciente.',
  'notificaciones.canales.elegido': 'Paciente elegido',
  'notificaciones.canales.cambiar': 'Elegir otro paciente',
  'notificaciones.canales.sinPaciente': 'Elige un paciente para generar su enlace.',
  'notificaciones.canales.generar': 'Generar enlace de vinculación',
  'notificaciones.canales.generando': 'Generando el enlace…',
  'notificaciones.canales.codigo': 'Código de vinculación',
  'notificaciones.canales.enlace': 'Enlace para el paciente',
  'notificaciones.canales.enlaceWhatsApp': 'Enlace de WhatsApp',
  'notificaciones.canales.qrWhatsAppAlt': 'Código QR para vincular a {paciente} por WhatsApp.',
  'notificaciones.canales.copiar': 'Copiar el enlace',
  'notificaciones.canales.copiado': 'Enlace copiado al portapapeles.',
  'notificaciones.canales.copiarError': 'No se pudo copiar: selecciona el enlace y cópialo a mano.',
  'notificaciones.canales.caduca': 'Caduca el {fecha}',
  'notificaciones.canales.expirado': 'Este enlace ya caducó: genera uno nuevo.',
  'notificaciones.canales.instruccion':
    'El paciente abre uno de los enlaces o escanea su QR y queda vinculado por ese canal.',
  'notificaciones.canales.qrAlt':
    'Código QR del enlace de vinculación de {paciente} con el bot de Telegram.',
  'notificaciones.canales.sinQr': 'El servicio no devolvió la imagen del QR: usa el enlace.',
  'notificaciones.canales.noDisponible':
    'El enlace estará disponible cuando se configure el token del bot. Ahora mismo el bot está en modo simulado y los mensajes no se envían.',
  'notificaciones.canales.listaTitulo': 'Canales vinculados',
  'notificaciones.canales.listaTexto':
    'Chats que ya están vinculados a un paciente. El identificador se muestra enmascarado.',
  'notificaciones.canales.cargando': 'Cargando los canales vinculados…',
  'notificaciones.canales.errorLista': 'No se pudieron cargar los canales vinculados.',
  'notificaciones.canales.vacio': 'Todavía no hay ningún paciente con un canal vinculado.',
  'notificaciones.canales.total': '{total} vínculo(s)',
  'notificaciones.canales.columna.paciente': 'Paciente',
  'notificaciones.canales.columna.chat': 'Dirección',
  'notificaciones.canales.columna.usuario': 'Usuario del canal',
  'notificaciones.canales.columna.vinculado': 'Vinculado',
  'notificaciones.canales.columna.acciones': 'Acciones',
  'notificaciones.canales.bloqueado': 'Bloqueado',
  'notificaciones.canales.principal': 'Principal',
  'notificaciones.canales.marcarPrincipal': 'Marcar como principal',
  'notificaciones.canales.principalHecho':
    'El chat {direccion} de {paciente} es ahora el principal: ahí irán los avisos y recordatorios.',
  'notificaciones.canales.desvincular': 'Desvincular',
  'notificaciones.canales.desvincularEste': 'Desvincular este chat',
  'notificaciones.canales.desvincularTitulo': 'Desvincular este chat',
  'notificaciones.canales.desvincularChat':
    'Vas a desvincular el chat de {paciente}: {canal} · {direccion}.',
  'notificaciones.canales.desvincularTexto':
    'El chat se separa de esta ficha: no volverá a recibir sus avisos y, si escribe otra vez, empezará una conversación nueva y podrá registrarse como otro paciente. La ficha del paciente y sus citas no se borran.',
  'notificaciones.canales.desvinculado': 'Chat desvinculado.',
  'notificaciones.canales.generado': 'Enlace de vinculación generado para {paciente}.',
  'notificaciones.canales.errorGenerar': 'No se pudo generar el enlace de vinculación.',

  // --- Política de cancelación del paciente (ADR 0057) ---------------------
  'notificaciones.politica.titulo': 'Cancelación por el paciente',
  'notificaciones.politica.descripcion':
    'Días mínimos de antelación con los que un paciente puede cancelar por Telegram o WhatsApp una cita que ya confirmó. En 0, no hay corte.',
  'notificaciones.politica.campo': 'Días de antelación (0 = sin corte)',
  'notificaciones.politica.ayuda':
    'Una cita confirmada no se podrá cancelar por el bot cuando le falten estos días o menos. Las citas sin confirmar siempre se pueden cancelar.',
  'notificaciones.politica.guardar': 'Guardar',
  'notificaciones.politica.guardando': 'Guardando…',
  'notificaciones.politica.guardado': 'Política de cancelación actualizada.',
  'notificaciones.politica.desactivado':
    'Sin corte: el paciente puede cancelar en cualquier momento.',
  'notificaciones.politica.activo':
    'Un paciente que confirmó solo puede cancelar si faltan más de {dias} día(s) para su cita.',
  'notificaciones.politica.invalido': 'Escribe un número entero entre 0 y 30.',
  'notificaciones.politica.error': 'No se pudo cargar la política de cancelación.',

  // --- Recordatorios de citas (v1.2) ---------------------------------------
  'notificaciones.recordatorios.titulo': 'Recordatorios de citas',
  'notificaciones.recordatorios.descripcion':
    'Avisos automáticos que el bot manda antes de cada cita. La hora es la del consultorio (America/Caracas).',
  'notificaciones.recordatorios.campoDias': 'Días de antelación (0 = desactivado)',
  'notificaciones.recordatorios.ayudaDias':
    'Con 0 no se envían recordatorios automáticos; las citas se siguen avisando a mano desde la agenda.',
  'notificaciones.recordatorios.campoHora': 'Hora de envío',
  'notificaciones.recordatorios.ayudaHora':
    'A partir de esta hora salen los recordatorios del día. Nunca de madrugada.',
  'notificaciones.recordatorios.incluirConfirmadas': 'Recordar también citas ya confirmadas',
  'notificaciones.recordatorios.incluirConfirmadasAyuda':
    'Si está apagado, las citas que el paciente ya confirmó no reciben recordatorio.',
  'notificaciones.recordatorios.autoDocumentos':
    'Enviar automáticamente récipes, facturas y recibos por chat',
  'notificaciones.recordatorios.autoDocumentosAyuda':
    'Al emitirse, el documento se manda al chat principal del paciente. También se puede enviar a mano desde cada documento.',
  'notificaciones.recordatorios.activo':
    'Activo: se enviará un recordatorio {dias} día(s) antes a partir de las {hora}.',
  'notificaciones.recordatorios.desactivado':
    'Desactivado: no se envían recordatorios automáticos.',
  'notificaciones.recordatorios.invalido': 'Escribe un número entero entre 0 y 30.',
  'notificaciones.recordatorios.invalidoHora': 'Elige una hora entre las 7:00 y las 20:00.',
  'notificaciones.recordatorios.guardar': 'Guardar',
  'notificaciones.recordatorios.guardando': 'Guardando…',
  'notificaciones.recordatorios.guardado': 'Recordatorios actualizados.',
  'notificaciones.recordatorios.error': 'No se pudo cargar la configuración de recordatorios.',

  // --- Envío de documentos por chat (v1.2) ---------------------------------
  'notificaciones.envio.titulo': 'Enviar por chat',
  'notificaciones.envio.descripcion': 'Se enviará el documento «{documento}» como PDF adjunto.',
  'notificaciones.envio.etiquetaRecipe': 'Récipe {numero}',
  'notificaciones.envio.etiquetaFactura': 'Factura {numero}',
  'notificaciones.envio.etiquetaRecibo': 'Recibo {numero}',
  'notificaciones.envio.boton': 'Enviar por chat',
  'notificaciones.envio.recipe': 'Enviar por chat',
  'notificaciones.envio.factura': 'Enviar factura por chat',
  'notificaciones.envio.recibo': 'Enviar recibo por chat',
  'notificaciones.envio.elegirChat': 'Chat de destino',
  'notificaciones.envio.cargando': 'Cargando los chats del paciente…',
  'notificaciones.envio.errorCanales': 'No se pudieron cargar los chats del paciente.',
  'notificaciones.envio.sinCanalesTitulo': 'Este paciente no tiene WhatsApp ni Telegram vinculado.',
  'notificaciones.envio.sinCanalesTexto':
    'Para enviarle documentos por chat, vincula un WhatsApp o un Telegram desde Notificaciones.',
  'notificaciones.envio.irANotificaciones': 'Ir a Notificaciones',
  'notificaciones.envio.enviar': 'Enviar',
  'notificaciones.envio.enviando': 'Enviando…',
  'notificaciones.envio.encolado': 'En cola de envío.',
  'notificaciones.envio.duplicado': 'Ya estaba en cola: no se envía dos veces.',
  'notificaciones.envio.error': 'No se pudo enviar el documento.',

  // --- Fase 5: secretaría ---------------------------------------------------
  'secretaria.titulo': 'Secretaría del día',
  'secretaria.descripcion':
    'La jornada hora por hora: registrar llegada, llamar al paciente, pasarlo a consulta y cerrar la visita.',
  /** Título de la tarjeta con la tabla de citas: distinto del de la página, o el
      lector de pantalla (y Playwright) ven dos encabezados iguales. */
  'secretaria.citas.titulo': 'Citas de la jornada',
  'secretaria.fecha': 'Fecha de la jornada',
  'secretaria.hoy': 'Hoy',
  'secretaria.diaAnterior': 'Día anterior',
  'secretaria.diaSiguiente': 'Día siguiente',
  'secretaria.buscar': 'Buscar paciente',
  'secretaria.buscarPlaceholder': 'Nombre, documento, teléfono o ticket',
  'secretaria.cargando': 'Cargando la jornada…',
  'secretaria.error': 'No se pudo cargar la jornada del día.',
  'secretaria.reintentar': 'Reintentar',
  'secretaria.vacio': 'No hay citas para este día.',
  'secretaria.sinResultados': 'Ninguna cita coincide con la búsqueda.',
  'secretaria.columna.hora': 'Hora',
  'secretaria.columna.paciente': 'Paciente',
  'secretaria.columna.documento': 'Documento',
  'secretaria.columna.telefono': 'Teléfono',
  'secretaria.columna.ticket': 'Ticket',
  'secretaria.columna.estado': 'Estado',
  'secretaria.columna.acciones': 'Acciones',
  'secretaria.contadores.programadas': 'Programadas',
  'secretaria.contadores.enSala': 'En sala',
  'secretaria.contadores.atendidas': 'Atendidas',
  'secretaria.contadores.noAsistio': 'No asistió',
  'secretaria.acciones.checkIn': 'Registrar llegada',
  'secretaria.acciones.llamar': 'Llamar',
  'secretaria.acciones.pasar': 'Pasar a consulta',
  'secretaria.acciones.atendido': 'Marcar atendido',
  'secretaria.acciones.noAsistio': 'No asistió',
  'secretaria.acciones.detalle': 'Ver historial',
  'secretaria.acciones.fueraDeOrden': 'Llamar fuera de orden',
  'secretaria.emergencia.titulo': 'Llamar fuera de orden',
  'secretaria.emergencia.texto':
    'Se va a llamar a {paciente} aunque no le toque por hora. Queda registrado en el historial de la cita.',
  'secretaria.emergencia.confirmar': 'Sí, llamar ahora',
  'secretaria.atendido.titulo': 'Marcar como atendido',
  'secretaria.atendido.texto': 'Confirma que la visita de {paciente} terminó.',
  'secretaria.atendido.advertencia':
    'Todavía no hay sesión clínica cerrada para esta cita: escribe el motivo para dejar constancia en la auditoría.',
  'secretaria.atendido.motivo': 'Motivo',
  'secretaria.atendido.motivoPlaceholder':
    'Por ejemplo: consulta de valoración sin sesión en el sistema',
  'secretaria.atendido.confirmar': 'Marcar atendido',
  /** Con la sesión clínica cerrada (Fase 7) el «atendido» no pide motivo. */
  'secretaria.atendido.conSesion.titulo': 'La sesión clínica de esta cita está cerrada',
  'secretaria.atendido.conSesion.texto':
    'El doctor ya cerró la sesión: {resumen}. Solo hay que confirmar la visita.',
  'secretaria.noAsistio.titulo': 'Marcar inasistencia',
  'secretaria.noAsistio.texto': 'Se marcará que {paciente} no asistió a su cita.',
  'secretaria.noAsistio.motivo': 'Motivo (opcional)',
  'secretaria.noAsistio.confirmar': 'Marcar inasistencia',
  'secretaria.noAsistio.muyPronto':
    'Todavía no se puede: hay 15 minutos de tolerancia desde la hora de la cita.',
  'secretaria.hecho.checkIn': 'Llegada registrada: {paciente}',
  'secretaria.hecho.llamado': 'Llamado a {paciente}',
  'secretaria.hecho.enConsulta': '{paciente} pasó a consulta',
  'secretaria.hecho.atendido': 'Visita de {paciente} cerrada',
  'secretaria.hecho.noAsistio': '{paciente} quedó como inasistencia',
  'secretaria.error.accion': 'No se pudo completar la acción.',
  'secretaria.historial.titulo': 'Historial de la cita',
  'secretaria.historial.texto': 'Transiciones de estado con su actor, motivo y hora.',
  'secretaria.historial.vacio': 'Sin transiciones registradas.',

  // --- Fase 8: página unificada del flujo diario ---------------------------
  'flujo.titulo': 'Flujo del día',
  'flujo.fecha': 'Fecha de la jornada',
  'flujo.cola.titulo': 'Cola del día',
  'flujo.cola.vacia': 'No hay citas que mostrar',
  'flujo.sinPaciente': 'Sin paciente en curso',
  'flujo.sinPacienteTexto':
    'Elige una cita en la cola del día o busca un paciente con F2 para abrir su expediente aquí mismo.',
  'flujo.volverCola': 'Volver a la cola del día',
  'flujo.buscar.texto': 'Escribe el nombre, el documento o el teléfono del paciente.',
  'flujo.atajo.buscar': 'Buscar paciente',
  'flujo.atajo.llamar': 'Llamar al paciente',
  'flujo.atajo.cerrar': 'Cerrar la sesión',
  'flujo.atajo.buscarAyuda': 'Abre el buscador de pacientes',
  'flujo.atajo.llamarAyuda': 'Llama al paciente en curso (sale en la pantalla de la sala)',
  'flujo.atajo.cerrarAyuda': 'Cierra la sesión clínica de la visita',
  /** Recordatorio compacto de las teclas, junto a los botones de atajo. */
  'flujo.atajos.teclas': 'Atajos: {teclas}',
  // Nombre del grupo de atajos para lectores de pantalla (y para las pruebas, que
  // necesitan distinguir estos botones del que ofrece la pantalla vacía).
  'flujo.atajos.grupo': 'Atajos del día',
  'flujo.cerrar.sinPaciente': 'No hay ningún paciente abierto: elige su cita en la cola del día.',
  'flujo.cerrar.sinContenido':
    'Para cerrar la sesión hace falta el motivo, el diagnóstico o algún procedimiento.',
  'flujo.llamar.sinPaciente': 'No hay ninguna cita en curso a la que llamar.',
  'flujo.llamar.noDisponible':
    'Esta cita no admite un llamado ahora mismo; usa «Llamar fuera de orden» si el paciente ya está aquí.',
  'flujo.ayuda.titulo': 'Atajos de esta pantalla',
  'flujo.ayuda.texto':
    'Funcionan desde cualquier punto del flujo, salvo con un diálogo abierto. En la tableta están también como botones en la barra de arriba.',

  // --- Fase 5: pantallas kiosko --------------------------------------------
  'pantalla.cargando': 'Conectando con la pantalla…',
  'pantalla.sinToken.titulo': 'Esta pantalla no está configurada',
  'pantalla.sinToken.texto':
    'Abre el enlace que genera el módulo Pantallas en este mismo equipo: incluye el token del dispositivo y solo hace falta una vez.',
  'pantalla.sinPermiso.titulo': 'La pantalla ya no está autorizada',
  'pantalla.sinPermiso.texto':
    'El token fue revocado o la pantalla se desactivó. Pide en el módulo Pantallas que la registren de nuevo.',
  'pantalla.desconectada': 'Sin conexión con el servidor: reintentando…',
  'pantalla.reconectada': 'Conectada',
  'pantalla.actualizado': 'Actualizado a las {hora}',
  'pantalla.lobby.titulo': 'Sala de espera',
  'pantalla.lobby.vacio': 'En espera de llamados',
  'pantalla.lobby.turno': 'Turno {turno}',
  'pantalla.lobby.pasar': 'Pase a {sillon}',
  'pantalla.lobby.segundoLlamado': 'Segundo llamado',
  'pantalla.lobby.enSala': '{total} paciente(s) en sala',
  'pantalla.consultorio.titulo': 'Consultorio',
  'pantalla.consultorio.vacio': 'Sin paciente en el consultorio',
  'pantalla.consultorio.libre': 'Libre',
  'pantalla.consultorio.llamado': 'Llamado',
  'pantalla.consultorio.enConsulta': 'En consulta',
  'pantalla.consultorio.entrando': 'Llamado, entrando al consultorio',
  'pantalla.consultorio.edad': '{edad} años',
  'pantalla.consultorio.sexo': 'Sexo {sexo}',
  'pantalla.consultorio.ticket': 'Ticket {ticket}',
  'pantalla.consultorio.motivo': 'Motivo de la consulta',
  'pantalla.consultorio.criticos': 'Datos críticos',
  'pantalla.consultorio.sinCriticos':
    'Sin datos críticos registrados: todavía no se ha abierto la historia clínica de este paciente.',
  'pantalla.consultorio.espera': 'Desde {hora}',
  'pantalla.sala.count': 'En sala: {total}',

  // --- Fase 5: administración de pantallas ---------------------------------
  'pantallas.titulo': 'Pantallas de la clínica',
  'pantallas.descripcion':
    'Registra cada televisor o monitor, ajusta su voz y desactívalo cuando se retire.',
  'pantallas.nueva': 'Nueva pantalla',
  'pantallas.nuevaTitulo': 'Registrar una pantalla',
  'pantallas.nuevaTexto':
    'Se genera un token de dispositivo que se muestra una sola vez; con él se abre la pantalla en el equipo correspondiente.',
  'pantallas.nombre': 'Nombre de la pantalla',
  'pantallas.nombrePlaceholder': 'Por ejemplo: TV de la sala de espera',
  'pantallas.tipo': 'Tipo',
  'pantallas.tipo.lobby': 'Sala de espera',
  'pantallas.tipo.consultorio': 'Consultorio',
  'pantallas.crear': 'Registrar pantalla',
  'pantallas.creando': 'Registrando…',
  'pantallas.cargando': 'Cargando las pantallas…',
  'pantallas.errorCargar': 'No se pudieron cargar las pantallas.',
  'pantallas.vacio': 'Todavía no hay ninguna pantalla registrada.',
  'pantallas.columna.nombre': 'Pantalla',
  'pantallas.columna.tipo': 'Tipo',
  'pantallas.columna.estado': 'Estado',
  'pantallas.columna.visto': 'Última señal',
  'pantallas.columna.acciones': 'Acciones',
  'pantallas.activa': 'Activa',
  'pantallas.inactiva': 'Desactivada',
  'pantallas.nuncaVista': 'Nunca',
  'pantallas.conectadas': '{total} conectada(s) ahora',
  'pantallas.token.titulo': 'Token y enlace de la pantalla',
  'pantallas.token.texto':
    'Copia el enlace y ábrelo en el equipo de la pantalla. El token no se vuelve a mostrar; si se pierde, hay que registrar la pantalla otra vez.',
  'pantallas.token.enlace': 'Enlace de la pantalla',
  'pantallas.token.copiar': 'Copiar enlace',
  'pantallas.token.copiado': 'Enlace copiado al portapapeles.',
  'pantallas.token.copiarError': 'No se pudo copiar: selecciona el enlace y cópialo a mano.',
  'pantallas.token.abrir': 'Abrir la pantalla',
  'pantallas.ajustes': 'Ajustes de la pantalla',
  'pantallas.ajustes.voz': 'Llamar en voz alta',
  'pantallas.ajustes.volumen': 'Volumen',
  'pantallas.ajustes.resalte': 'Segundos en pantalla',
  'pantallas.ajustes.repetir': 'Repetir el llamado (segundos, 0 = no repetir)',
  'pantallas.ajustes.guardar': 'Guardar ajustes',
  'pantallas.ajustes.guardado': 'Ajustes guardados.',
  'pantallas.ajustes.estetica': 'Aspecto de la pantalla',
  'pantallas.ajustes.estetica.ayuda':
    'La pantalla tiene su propio aspecto: no cambia cuando cambias el tema de la aplicación.',
  'pantallas.ajustes.tema': 'Modo',
  'pantallas.ajustes.tema.claro': 'Claro',
  'pantallas.ajustes.tema.oscuro': 'Oscuro',
  'pantallas.ajustes.acento': 'Color de acento',
  'pantallas.ajustes.marcaAgua': 'Mostrar el logo del consultorio como marca de agua',
  'pantallas.ajustes.marcaAgua.ayuda':
    'Si el consultorio todavía no ha subido su logo, se usa el de la instalación.',
  'pantallas.desactivar.titulo': 'Desactivar {pantalla}',
  'pantallas.desactivar.texto':
    'La pantalla deja de ver la sala y su token no sirve para nada más. Se puede registrar de nuevo cuando haga falta.',
  'pantallas.desactivar.confirmar': 'Desactivar',
  'pantallas.desactivada': 'Pantalla desactivada.',
  'pantallas.creada': 'Pantalla «{pantalla}» registrada.',
  'pantallas.enlace.accion': 'Reemitir el enlace de {pantalla}',
  'pantallas.enlace.hecho':
    'Enlace nuevo de «{pantalla}»: el anterior deja de funcionar. Cópialo y ábrelo en el equipo del televisor.',
  'pantallas.errorCrear': 'No se pudo registrar la pantalla.',
  'pantallas.errorAccion': 'No se pudo completar la acción.',
  'pantallas.ayuda.titulo': 'Cómo se pone en marcha una pantalla',
  'pantallas.ayuda.texto':
    'Registra la pantalla aquí, abre el enlace en el equipo del televisor (una sola vez), ponlo a pantalla completa y listo: se reconecta solo si se reinicia. ¿Perdiste el enlace o quieres configurar otro equipo? Pulsa el botón del enlace en la fila: emite uno nuevo y el anterior deja de servir.',
  'pantallas.riesgo.alto': 'Riesgo alto',
  'pantallas.riesgo.medio': 'Atención',
  'pantallas.riesgo.info': 'Nota',

  // --- Historia clínica (Fase 6, sesión A) --------------------------------
  'clinica.seccion.identificacion': 'Identificación',
  'clinica.seccion.identificacion.ayuda': 'Datos del paciente y de su representante.',
  'clinica.seccion.motivo_consulta': 'Motivo de consulta',
  'clinica.seccion.motivo_consulta.ayuda': 'Lo que cuenta el paciente, con sus propias palabras.',
  'clinica.seccion.anamnesis': 'Anamnesis y antecedentes médicos',
  'clinica.seccion.anamnesis.ayuda': 'Antecedentes de salud, medicamentos, cirugías y hábitos.',
  'clinica.seccion.antecedentes_odontologicos': 'Antecedentes odontológicos',
  'clinica.seccion.antecedentes_odontologicos.ayuda':
    'Tratamientos previos, reacciones adversas e higiene oral.',
  'clinica.seccion.examen_extraoral': 'Examen extraoral',
  'clinica.seccion.examen_extraoral.ayuda': 'Tejidos blandos, ganglios, ATM y musculatura.',
  'clinica.seccion.examen_intraoral': 'Examen intraoral',
  'clinica.seccion.examen_intraoral.ayuda':
    'Tejidos blandos, encías, relación molar/canina e higiene.',
  'clinica.seccion.examenes_complementarios': 'Exámenes complementarios',
  'clinica.seccion.examenes_complementarios.ayuda':
    'Radiografías, modelos, fotografías y análisis de laboratorio.',
  'clinica.seccion.diagnostico': 'Diagnóstico',
  'clinica.seccion.diagnostico.ayuda':
    'Hallazgos del diagnóstico; cada uno abre su tratamiento en el plan.',
  'clinica.seccion.plan_tratamiento': 'Plan de tratamiento',
  'clinica.seccion.plan_tratamiento.ayuda':
    'Procedimientos por prioridad clínica, alternativas y aceptación del paciente.',
  'clinica.seccion.consentimiento': 'Consentimiento informado',
  'clinica.seccion.consentimiento.ayuda': 'Riesgos y alternativas que se informaron al paciente.',
  'clinica.seccion.evolucion': 'Evolución clínica',
  'clinica.seccion.evolucion.ayuda':
    'Resumen automático de las sesiones cerradas y notas manuales de la evolución.',

  'clinica.estado.borrador': 'Borrador',
  'clinica.estado.firmada': 'Firmada',

  'clinica.campo.ocupacion': 'Ocupación',
  'clinica.campo.responsableNombre': 'Nombre del representante',
  'clinica.campo.responsableParentesco': 'Parentesco del representante',
  'clinica.campo.responsableTelefono': 'Teléfono del representante',
  'clinica.campo.observaciones': 'Observaciones',
  'clinica.campo.relato': 'Relato del paciente',
  'clinica.campo.tiempoEvolucion': 'Tiempo de evolución',
  'clinica.campo.inicioSintomas': 'Inicio de los síntomas',
  'clinica.campo.sinAntecedentes': 'Sin antecedentes de interés (deja las casillas vacías)',
  'clinica.campo.frecuenciaVisitas': 'Frecuencia de visitas al odontólogo',
  'clinica.campo.ultimaConsulta': 'Fecha de la última consulta',
  'clinica.campo.higieneCepillado': 'Cepillado diario',
  'clinica.campo.usaHiloDental': 'Usa hilo dental',
  'clinica.campo.tratamientoEnCurso': 'Tratamiento en curso por otro profesional',
  'clinica.campo.tejidosBlandos': 'Tejidos blandos',
  'clinica.campo.ganglios': 'Ganglios linfáticos',
  'clinica.campo.atm': 'Articulación temporomandibular (ATM)',
  'clinica.campo.musculatura': 'Musculatura masticatoria',
  'clinica.campo.hallazgos': 'Hallazgos',
  'clinica.campo.encias': 'Encías',
  'clinica.campo.sondaje': 'Profundidad de sondaje',
  'clinica.campo.relacionMolar': 'Relación molar',
  'clinica.campo.relacionCanina': 'Relación canina',
  'clinica.campo.higiene': 'Higiene oral',
  'clinica.campo.diagnosticos': 'Diagnósticos',
  'clinica.campo.saludBucalGeneral': 'Estado de salud bucal general',
  'clinica.campo.procedimientos': 'Procedimientos propuestos',
  'clinica.campo.alternativas': 'Alternativas presentadas',
  'clinica.campo.aceptacionPaciente': 'El paciente aceptó el plan',
  'clinica.campo.riesgosInformados': 'Riesgos informados',
  'clinica.campo.alternativasInformadas': 'Alternativas informadas',
  'clinica.evolucion.manual': 'Observaciones / evolución manual',

  'clinica.catalogo.otros.etiqueta': 'Especifica cuáles',
  'clinica.catalogo.otros.placeholder': 'Escríbelo aquí para que quede en la historia',
  'clinica.catalogo.otros': 'Otros',
  'clinica.catalogo.alergias.titulo': 'Alergias',
  'clinica.catalogo.alergias.penicilina': 'Penicilina',
  'clinica.catalogo.alergias.anestesicos_locales': 'Anestésicos locales',
  'clinica.catalogo.alergias.latex': 'Látex',
  'clinica.catalogo.alergias.metales': 'Metales',
  'clinica.catalogo.alergias.sulfas': 'Sulfas',
  'clinica.catalogo.alergias.aines': 'AINE (aspirina, ibuprofeno)',
  'clinica.catalogo.alergias.yodo': 'Yodo',
  'clinica.catalogo.alergias.otros': 'Otros',
  'clinica.catalogo.patologicos.titulo': 'Antecedentes personales patológicos',
  'clinica.catalogo.patologicos.diabetes': 'Diabetes',
  'clinica.catalogo.patologicos.hipertension': 'Hipertensión',
  'clinica.catalogo.patologicos.cardiopatia': 'Cardiopatía',
  'clinica.catalogo.patologicos.hepatitis': 'Hepatitis',
  'clinica.catalogo.patologicos.vih': 'VIH',
  'clinica.catalogo.patologicos.enfermedad_autoimmune': 'Enfermedad autoinmune',
  'clinica.catalogo.patologicos.asma': 'Asma',
  'clinica.catalogo.patologicos.epilepsia': 'Epilepsia',
  'clinica.catalogo.patologicos.cancer': 'Cáncer',
  'clinica.catalogo.patologicos.hipotiroidismo': 'Hipotiroidismo',
  'clinica.catalogo.patologicos.otros': 'Otros',
  'clinica.catalogo.medicamentos.titulo': 'Medicamentos actuales',
  'clinica.catalogo.medicamentos.anticoagulantes': 'Anticoagulantes',
  'clinica.catalogo.medicamentos.bifosfonatos': 'Bifosfonatos',
  'clinica.catalogo.medicamentos.antihipertensivos': 'Antihipertensivos',
  'clinica.catalogo.medicamentos.antidepresivos': 'Antidepresivos',
  'clinica.catalogo.medicamentos.antidiabeticos': 'Antidiabéticos',
  'clinica.catalogo.medicamentos.corticoides': 'Corticoides',
  'clinica.catalogo.medicamentos.anticonvulsivantes': 'Anticonvulsivantes',
  'clinica.catalogo.medicamentos.otros': 'Otros',
  'clinica.catalogo.cirugias.titulo': 'Cirugías y hospitalizaciones',
  'clinica.catalogo.cirugias.extraccion_dental': 'Extracción dental',
  'clinica.catalogo.cirugias.cirugia_maxilofacial': 'Cirugía maxilofacial',
  'clinica.catalogo.cirugias.amigdalectomia': 'Amigdalectomía',
  'clinica.catalogo.cirugias.apendicectomia': 'Apendicectomía',
  'clinica.catalogo.cirugias.cesarea': 'Cesárea',
  'clinica.catalogo.cirugias.protesis_articular': 'Prótesis articular',
  'clinica.catalogo.cirugias.otros': 'Otros',
  'clinica.catalogo.familiares.titulo': 'Antecedentes familiares',
  'clinica.catalogo.familiares.diabetes': 'Diabetes',
  'clinica.catalogo.familiares.hipertension': 'Hipertensión',
  'clinica.catalogo.familiares.cardiopatia': 'Cardiopatía',
  'clinica.catalogo.familiares.cancer': 'Cáncer',
  'clinica.catalogo.familiares.enfermedad_mental': 'Enfermedad mental',
  'clinica.catalogo.familiares.malformacion_dental': 'Malformación dental',
  'clinica.catalogo.familiares.otros': 'Otros',
  'clinica.catalogo.habitos.titulo': 'Hábitos',
  'clinica.catalogo.habitos.tabaquismo': 'Tabaquismo',
  'clinica.catalogo.habitos.alcohol': 'Consumo de alcohol',
  'clinica.catalogo.habitos.bruxismo': 'Bruxismo',
  'clinica.catalogo.habitos.onicofagia': 'Onicofagia',
  'clinica.catalogo.habitos.respiracion_bucal': 'Respiración bucal',
  'clinica.catalogo.habitos.masticacion_unilateral': 'Masticación unilateral',
  'clinica.catalogo.habitos.otros': 'Otros',
  'clinica.catalogo.odontologicos.titulo': 'Tratamientos dentales anteriores',
  'clinica.catalogo.odontologicos.endodoncia': 'Endodoncia',
  'clinica.catalogo.odontologicos.extraccion': 'Extracción',
  'clinica.catalogo.odontologicos.ortodoncia': 'Ortodoncia',
  'clinica.catalogo.odontologicos.protesis': 'Prótesis',
  'clinica.catalogo.odontologicos.implante': 'Implante',
  'clinica.catalogo.odontologicos.restauracion': 'Restauración',
  'clinica.catalogo.odontologicos.blanqueamiento': 'Blanqueamiento',
  'clinica.catalogo.odontologicos.otros': 'Otros',
  'clinica.catalogo.reacciones.titulo': 'Reacciones adversas',
  'clinica.catalogo.reacciones.anestesia_local': 'A la anestesia local',
  'clinica.catalogo.reacciones.materiales': 'A materiales odontológicos',
  'clinica.catalogo.reacciones.ninguna': 'Ninguna conocida',
  'clinica.catalogo.reacciones.otros': 'Otros',
  'clinica.catalogo.experiencias.titulo': 'Experiencias previas',
  'clinica.catalogo.experiencias.traumatica': 'Experiencia traumática',
  'clinica.catalogo.experiencias.ansiedad': 'Ansiedad en la consulta',
  'clinica.catalogo.experiencias.ninguna': 'Sin novedad',
  'clinica.catalogo.experiencias.otros': 'Otros',
  'clinica.catalogo.estudios.titulo': 'Estudios solicitados',
  'clinica.catalogo.estudios.radiografia_periapical': 'Radiografía periapical',
  'clinica.catalogo.estudios.radiografia_panoramica': 'Radiografía panorámica',
  'clinica.catalogo.estudios.aleta_mordida': 'Aleta de mordida',
  'clinica.catalogo.estudios.modelos_estudio': 'Modelos de estudio',
  'clinica.catalogo.estudios.fotografias_clinicas': 'Fotografías clínicas',
  'clinica.catalogo.estudios.analisis_laboratorio': 'Análisis de laboratorio',
  'clinica.catalogo.estudios.otros': 'Otros',

  'clinica.opcion.sinDato': 'Sin evaluar',
  'clinica.opcion.evaluacion.normal': 'Normal',
  'clinica.opcion.evaluacion.alterado': 'Alterado',
  'clinica.opcion.evaluacion.no_evaluado': 'No evaluado',
  'clinica.opcion.relacion.tipo_i': 'Tipo I',
  'clinica.opcion.relacion.tipo_ii': 'Tipo II',
  'clinica.opcion.relacion.tipo_iii': 'Tipo III',
  'clinica.opcion.relacion.sin_dato': 'Sin dato',
  'clinica.opcion.higiene.buena': 'Buena',
  'clinica.opcion.higiene.regular': 'Regular',
  'clinica.opcion.higiene.deficiente': 'Deficiente',
  'clinica.opcion.salud.buena': 'Buena',
  'clinica.opcion.salud.regular': 'Regular',
  'clinica.opcion.salud.deficiente': 'Deficiente',
  'clinica.opcion.salud.sin_dato': 'Sin dato',
  'clinica.opcion.frecuencia.primera_vez': 'Primera vez',
  'clinica.opcion.frecuencia.semestral': 'Cada seis meses',
  'clinica.opcion.frecuencia.anual': 'Una vez al año',
  'clinica.opcion.frecuencia.cuando_molesta': 'Solo cuando le molesta',
  'clinica.opcion.frecuencia.nunca': 'Nunca ha ido',
  'clinica.opcion.cepillado.una_vez': 'Una vez al día',
  'clinica.opcion.cepillado.dos_veces': 'Dos veces al día',
  'clinica.opcion.cepillado.tres_o_mas': 'Tres o más veces al día',
  'clinica.opcion.cepillado.esporadico': 'De forma esporádica',
  'clinica.opcion.prioridad.alta': 'Prioridad alta',
  'clinica.opcion.prioridad.media': 'Prioridad media',
  'clinica.opcion.prioridad.baja': 'Prioridad baja',

  'clinica.alerta.alergia_penicilina': 'Alergia a la penicilina',
  'clinica.alerta.alergia_anestesico': 'Alergia a los anestésicos locales',
  'clinica.alerta.alergia_latex': 'Alergia al látex',
  'clinica.alerta.anticoagulante': 'Toma anticoagulantes',
  'clinica.alerta.bifosfonato': 'Toma bifosfonatos',
  'clinica.alerta.diabetes': 'Diabetes',
  'clinica.alerta.hipertension': 'Hipertensión',
  'clinica.alerta.cardiopatia': 'Cardiopatía',
  'clinica.alerta.alergia_otro': 'Alergia declarada',
  'clinica.alerta.medicamento_otro': 'Medicamento',
  'clinica.alerta.patologico_otro': 'Antecedente',
  'clinica.alertas.titulo': 'Datos críticos',

  'clinica.plan.sinProcedimientos': 'Todavía no hay procedimientos en el plan.',
  'clinica.plan.descripcion': 'Procedimiento',
  'clinica.plan.prioridad': 'Prioridad',
  'clinica.plan.pieza': 'Pieza',
  'clinica.plan.presupuesto': 'Presupuesto',
  'clinica.plan.agregarProcedimiento': 'Agregar procedimiento',
  'clinica.plan.agregarProcedimientoAdicional': 'Agregar procedimiento adicional',
  'clinica.plan.diagnosticoVinculado': 'Diagnóstico: {descripcion}',
  'clinica.plan.diagnosticoPendienteDescripcion': 'Diagnóstico pendiente de describir',
  'clinica.plan.piezasVinculadas': 'Pieza(s): {piezas}',
  'clinica.plan.pendientePorCompletar': 'Pendiente por completar',
  'clinica.plan.tratamientoPlaceholder': 'Indica el tratamiento para este diagnóstico',
  'clinica.plan.avisoCorto': 'Cada procedimiento necesita al menos 3 caracteres para guardarse.',
  'clinica.plan.diagnosticoPendiente':
    'Termina el diagnóstico pendiente (mínimo 3 caracteres) antes de guardar el plan: cada procedimiento se enlaza a su diagnóstico.',

  'clinica.diagnostico.sinItems':
    'Todavía no hay diagnósticos. Agrega el primero para que su tratamiento aparezca en el plan.',
  'clinica.diagnostico.descripcion': 'Descripción del diagnóstico',
  'clinica.diagnostico.descripcionPlaceholder': 'Por ejemplo: caries oclusal',
  'clinica.diagnostico.piezas': 'Piezas',
  'clinica.diagnostico.piezasPlaceholder': 'Opcional: 16, 26…',
  'clinica.diagnostico.agregar': 'Agregar diagnóstico',
  'clinica.diagnostico.avisoCorto':
    'Cada diagnóstico necesita al menos 3 caracteres para guardarse.',
  'clinica.diagnostico.confirmarTitulo': '¿Eliminar diagnóstico y su plan asociado?',
  'clinica.diagnostico.confirmarTexto':
    'Este diagnóstico ya tiene un tratamiento cargado en el Plan de tratamiento («{descripcion}»). Si continúas, ese ítem del plan también se eliminará.',
  'clinica.diagnostico.confirmarAccion': 'Eliminar ambos',

  'clinica.evolucion.resumen.titulo': 'Resumen de sesiones clínicas cerradas',
  'clinica.evolucion.resumen.ayuda':
    'Se arma solo con las sesiones cerradas, en orden cronológico. No se edita aquí y se mantiene actualizado aunque la historia ya esté firmada.',
  'clinica.evolucion.sinSesiones':
    'Aún no hay sesiones clínicas cerradas. Cuando cierres una, su resumen aparecerá aquí.',
  'clinica.evolucion.sinDiagnostico': 'Sin diagnóstico registrado',
  'clinica.evolucion.sinTratamientos': 'Sin procedimientos registrados',
  'clinica.evolucion.sesionNumero': 'Sesión #{numero}',
  'clinica.evolucion.fechaSesion': 'Fecha · Sesión',
  'clinica.evolucion.diagnostico': 'Diagnóstico',
  'clinica.evolucion.tratamientos': 'Tratamientos',
  'clinica.evolucion.observaciones': 'Observaciones',

  'clinica.form.titulo': 'Historia clínica',
  'clinica.form.paso': 'Paso {actual} de {total}',
  'clinica.form.completas': 'secciones con contenido',
  'clinica.form.secciones': 'Secciones de la historia',
  'clinica.form.bloqueada':
    'La historia está firmada y no se puede editar. Registra una adenda para corregirla.',
  'clinica.form.soloLectura': 'No tienes permiso para escribir la historia clínica.',
  'clinica.form.obligatoria': 'Sección obligatoria para firmar',
  'clinica.form.guardando': 'Guardando…',
  'clinica.form.guardado': 'Borrador guardado',
  'clinica.form.sinGuardar': 'Cambios sin guardar',
  'clinica.form.anterior': 'Anterior',
  'clinica.form.siguiente': 'Siguiente',
  'clinica.form.guardarBorrador': 'Guardar borrador',

  'clinica.error.guardar': 'No se pudo guardar la sección.',
  'clinica.error.titulo': 'No se pudo cargar la historia',
  'clinica.error.sinRegistro': 'Falta el identificador de la historia.',

  'clinica.consentimiento.titulo': 'Consentimiento informado',
  'clinica.consentimiento.texto':
    'Documento firmado por el paciente o su representante antes de cualquier procedimiento invasivo.',
  'clinica.consentimiento.registrar': 'Registrar consentimiento',
  'clinica.consentimiento.registrado': 'Actualizar consentimiento',
  'clinica.consentimiento.acepta': 'Nombre de quien acepta',
  'clinica.consentimiento.documento': 'Documento de quien acepta',
  'clinica.consentimiento.relacion': 'Relación con el paciente',
  'clinica.consentimiento.relacionAyuda': 'Por ejemplo: paciente, madre, representante.',
  'clinica.consentimiento.testigo': 'Testigo',
  'clinica.consentimiento.aceptadoPor': 'Consentimiento aceptado por {nombre} ({relacion}).',

  'clinica.adenda.titulo': 'Adendas',
  'clinica.adenda.texto':
    'La historia firmada no se edita: cada corrección queda fechada, con motivo y con su autor.',
  'clinica.adenda.registrar': 'Registrar adenda',
  'clinica.adenda.agregar': 'Agregar adenda',
  'clinica.adenda.seccion': 'Sección corregida',
  'clinica.adenda.seccionAyuda': 'Déjalo en «adenda general» si afecta a toda la historia.',
  'clinica.adenda.general': 'Adenda general',
  'clinica.adenda.motivo': 'Motivo',
  'clinica.adenda.motivoPlaceholder': 'Por qué se corrige',
  'clinica.adenda.contenido': 'Texto de la adenda',

  'clinica.firma.titulo': 'Firmar la historia clínica',
  'clinica.firma.texto':
    'Al firmar, la historia queda cerrada: después solo se admiten adendas con motivo.',
  'clinica.firma.firmar': 'Firmar historia',
  'clinica.firma.aviso': 'Revisa que todo esté correcto: la firma no se puede deshacer.',
  'clinica.firma.bloqueada': 'Todavía no se puede firmar. Falta:',

  'clinica.documento.titulo': 'Historia clínica odontológica',
  'clinica.documento.abierta': 'Abierta el {fecha}',
  'clinica.documento.firmada': 'Firmada el {fecha} por {usuario}',
  'clinica.documento.paciente': 'Paciente',
  'clinica.documento.edad': 'Edad',
  'clinica.documento.anios': 'años',
  'clinica.documento.pie':
    'Documento generado por OdontoCRM. Cada impresión queda registrada en la auditoría.',
  'clinica.documento.firmaPaciente': 'Firma del paciente o representante',
  'clinica.documento.firmaOdontologo': 'Firma y sello del odontólogo',

  'clinica.imprimir.titulo': 'Vista de impresión de la historia clínica',
  'clinica.imprimir.accion': 'Imprimir',

  'clinica.selector.titulo': 'Elegir paciente',
  'clinica.selector.texto':
    'Busca por nombre, documento o teléfono para abrir su historia clínica.',
  'clinica.selector.placeholder': 'Nombre, cédula o teléfono',
  'clinica.selector.vacio': 'Sin pacientes',
  'clinica.selector.vacioTexto': 'No hay pacientes que coincidan con la búsqueda.',
  'clinica.selector.abrir': 'Abrir historia',
  'clinica.selector.cambiar': 'Cambiar de paciente',

  'clinica.primeraVisita.titulo': 'Primera visita del paciente',
  'clinica.primeraVisita.texto': 'Primera visita del paciente, se debe llenar su historia clínica.',
  'clinica.primeraVisita.abrir': 'Abrir historia clínica',
  'clinica.primeraVisita.irHistoria': 'Llenar la historia clínica',

  'clinica.paciente.desconocido': 'Paciente',
  'clinica.paciente.sinFicha':
    'No se pudo leer la ficha del paciente; la historia se muestra igual.',
  'clinica.paciente.abierta': 'Historia abierta el {fecha}',

  'clinica.exito.abierta': 'Historia clínica abierta.',
  'clinica.exito.consentimiento': 'Consentimiento informado registrado.',
  'clinica.exito.firmada': 'Historia clínica firmada.',
  'clinica.exito.adenda': 'Adenda registrada.',

  // ── Fase 7A · sesión clínica: la evolución del paciente (Lead) ─────────────
  'clinica.sesion.pestana': 'Sesión clínica',
  'clinica.sesion.titulo': 'Sesión {numero}',
  'clinica.sesion.abierta': 'Abierta el {fecha}',
  'clinica.sesion.conCita': 'enlazada a la cita del día',
  'clinica.sesion.sinCita': 'sin cita (registro libre)',
  'clinica.sesion.enmendada': 'Corrige una sesión anterior: {motivo}',
  'clinica.sesion.estado.borrador': 'En borrador',
  'clinica.sesion.estado.cerrada': 'Cerrada',

  'clinica.sesion.abrir.titulo': 'Empezar la sesión de hoy',
  'clinica.sesion.abrir.texto':
    'La sesión guarda lo que se hace en la visita: signos vitales, examen, procedimientos, materiales, diagnóstico e indicaciones. Se guarda sola mientras se escribe.',
  'clinica.sesion.abrir.cita': 'Cita que respalda la sesión',
  'clinica.sesion.abrir.citaAyuda':
    'Al cerrar la sesión, esa cita se puede pasar a «atendida» sin pedir motivo.',
  'clinica.sesion.abrir.sinCita': 'Sin cita (el paciente vino sin cita)',
  'clinica.sesion.abrir.citaOpcion': 'Cita de las {hora} · {estado}',
  'clinica.sesion.abrir.citaOpcionFecha': '{fecha} · {hora} · {estado}',
  'clinica.sesion.abrir.accion': 'Abrir sesión',

  'clinica.sesion.vitales': 'Signos vitales',
  'clinica.sesion.vitales.ayuda': 'Deja en blanco lo que no se tomó: vacío es «sin dato».',
  'clinica.sesion.vital.taSistolica': 'Tensión sistólica',
  'clinica.sesion.vital.taDiastolica': 'Tensión diastólica',
  'clinica.sesion.vital.fc': 'Frecuencia cardíaca',
  'clinica.sesion.vital.temperatura': 'Temperatura',
  'clinica.sesion.vital.spo2': 'Saturación de oxígeno',
  'clinica.sesion.vital.peso': 'Peso',

  'clinica.sesion.examen': 'Examen del día (intraoral y periodontal)',
  'clinica.sesion.sinDato': 'Sin dato',
  'clinica.sesion.campo.tejidosBlandos': 'Tejidos blandos',
  'clinica.sesion.campo.encias': 'Encías',
  'clinica.sesion.campo.relacionMolar': 'Relación molar',
  'clinica.sesion.campo.relacionCanina': 'Relación canina',
  'clinica.sesion.campo.higiene': 'Higiene oral',
  'clinica.sesion.campo.sondaje': 'Sondaje periodontal',
  'clinica.sesion.campo.sondajePlaceholder': '16: 3 mm, 26: 5 mm',
  'clinica.sesion.campo.hallazgos': 'Hallazgos del examen',

  'clinica.sesion.procedimientos': 'Procedimientos realizados',
  'clinica.sesion.procedimientos.ayuda':
    'Del catálogo, con la pieza y las caras cuando correspondan: es lo que después cuenta en los reportes.',
  'clinica.sesion.procedimiento': 'Procedimiento',
  'clinica.sesion.pieza': 'Pieza (FDI)',
  'clinica.sesion.notasProcedimiento': 'Nota del procedimiento',
  'clinica.sesion.quitarProcedimiento': 'Quitar procedimiento',
  'clinica.sesion.agregarProcedimiento': 'Agregar procedimiento',
  'clinica.sesion.detalle': '¿Cuál?',
  'clinica.sesion.detallePlaceholder': 'Descríbelo tal como se hizo',
  'clinica.sesion.caras': 'Caras tratadas',
  'clinica.sesion.caras.ayuda':
    'Sin caras marcadas el procedimiento se guarda sobre la pieza completa.',
  'clinica.sesion.caras.elegidas': 'Caras marcadas: {total}',

  'clinica.sesion.materiales': 'Materiales e insumos',
  'clinica.sesion.material': 'Material',
  'clinica.sesion.cantidad': 'Cantidad',
  'clinica.sesion.cantidadPlaceholder': '1 cartucho',
  'clinica.sesion.quitarMaterial': 'Quitar material',
  'clinica.sesion.agregarMaterial': 'Agregar material',

  'clinica.sesion.campo.motivo': 'Motivo de la visita',
  'clinica.sesion.campo.motivoPlaceholder': 'Qué trae hoy al paciente',
  'clinica.sesion.campo.anamnesis': 'Anamnesis breve y cambios relevantes',
  'clinica.sesion.campo.diagnostico': 'Diagnóstico de la sesión',
  'clinica.sesion.campo.indicaciones': 'Indicaciones postoperatorias',
  'clinica.sesion.campo.observaciones': 'Observaciones de la sesión',
  'clinica.sesion.campo.proximaCitaFecha': 'Próxima cita sugerida',
  'clinica.sesion.campo.proximaCitaNota': 'Para qué la próxima cita',
  'clinica.sesion.campo.notasInternas': 'Notas internas (no se imprimen)',

  // Cuadro para agendar la próxima visita desde la sesión (ADR 0052)
  'clinica.sesion.agendar.titulo': '¿Agendo la próxima cita?',
  'clinica.sesion.agendar.texto':
    'Escribiste una próxima cita sugerida. Se puede crear de verdad en la agenda —así se le puede avisar y confirmar como a cualquier otra— o dejarla solo como nota de esta sesión.',
  'clinica.sesion.agendar.fecha': 'Fecha',
  'clinica.sesion.agendar.hora': 'Hora',
  'clinica.sesion.agendar.duracion': 'Duración (minutos)',
  'clinica.sesion.agendar.nota': 'Nota para la agenda',
  'clinica.sesion.agendar.crear': 'Crear la cita',
  'clinica.sesion.agendar.omitir': 'Dejarla solo como nota',
  'clinica.sesion.agendar.ok': 'Cita creada en la agenda para el {fecha} a las {hora}.',
  'clinica.sesion.agendar.error': 'No se pudo crear la cita.',
  'clinica.sesion.agendar.yaCreada': 'Esta sesión ya tiene su cita en la agenda.',
  'clinica.sesion.agendar.faltaHora': 'Indica la hora de la cita.',
  'clinica.sesion.agendar.noLaborable':
    'Ese día no hay franjas en la plantilla: se puede crear igual con hora manual.',

  'clinica.sesion.guardado.limpio': 'Sin cambios',
  'clinica.sesion.guardado.pendiente': 'Sin guardar…',
  'clinica.sesion.guardado.guardando': 'Guardando…',
  'clinica.sesion.guardado.hecho': 'Guardado a las {hora}',
  'clinica.sesion.guardado.error': 'No se pudo guardar',
  'clinica.sesion.resumen': 'Lo registrado',
  'clinica.sesion.irOdontograma': 'Marcar en el odontograma',

  'clinica.sesion.cerrar.accion': 'Cerrar sesión',
  'clinica.sesion.cerrar.faltaContenido':
    'Para cerrar la sesión escribe al menos el motivo, un procedimiento o el diagnóstico.',
  'clinica.sesion.cerrar.titulo': 'Cerrar la sesión',
  'clinica.sesion.cerrar.texto': 'La sesión cerrada queda como documento del día.',
  'clinica.sesion.cerrar.aviso':
    'Una sesión cerrada no se puede editar: si hay que corregirla, se abre una sesión enmendada con su motivo y la original se conserva.',
  'clinica.sesion.cerrar.nota': 'Nota de cierre (opcional)',
  'clinica.sesion.cerrar.notaAyuda': 'Cómo salió el paciente o qué quedó pendiente.',
  'clinica.sesion.cerrar.confirmar': 'Cerrar la sesión',

  'clinica.sesion.corregir': 'Corregir',
  'clinica.sesion.corregir.titulo': 'Corregir la sesión {numero}',
  'clinica.sesion.corregir.texto': 'Se abre una sesión nueva en borrador con lo que tenía.',
  'clinica.sesion.corregir.aviso':
    'La sesión original se conserva tal como quedó: la corrección es una sesión nueva enlazada a ella.',
  'clinica.sesion.corregir.motivo': 'Por qué se corrige',
  'clinica.sesion.corregir.motivoAyuda': 'Queda en la auditoría y en la sesión nueva.',
  'clinica.sesion.corregir.motivoCorto': 'Escribe el motivo de la corrección',
  'clinica.sesion.corregir.confirmar': 'Abrir sesión corregida',

  'clinica.sesion.historial': 'Evolución del paciente',
  'clinica.sesion.historialTexto': 'Lo que se hizo en cada visita, de la última a la primera.',
  'clinica.sesion.sinSesiones': 'Sin sesiones',
  'clinica.sesion.sinSesionesTexto':
    'Todavía no hay visitas registradas: la primera sesión se abre desde aquí.',

  'clinica.sesion.atender.titulo': 'La cita se puede cerrar como atendida',
  'clinica.sesion.atender.texto':
    'La cita de las {hora} tiene su sesión clínica cerrada: marcar «atendida» ya no pide motivo.',
  'clinica.sesion.marcarAtendida': 'Marcar la cita como atendida',

  'clinica.sesion.exito.abierta': 'Sesión clínica abierta.',
  'clinica.sesion.exito.cerrada': 'Sesión clínica cerrada.',
  'clinica.sesion.exito.enmendada': 'Sesión corregida: tienes el borrador abierto.',
  'clinica.sesion.exito.atendida': 'Cita marcada como atendida.',

  // ── Fase 7B · adjuntos de la sesión, récipes y verificación (Lead) ─────────
  'clinica.adjunto.titulo': 'Radiografías, fotos y documentos',
  'clinica.adjunto.texto':
    'Lo que se sube aquí queda en la sesión y, si se indica, en su pieza: es la imagen de lo que se vio hoy.',
  'clinica.adjunto.vacio': 'Todavía no hay adjuntos en esta sesión.',
  'clinica.adjunto.subir': 'Subir un archivo',
  'clinica.adjunto.archivo': 'Archivo',
  'clinica.adjunto.tipo': 'Tipo',
  'clinica.adjunto.piezaLabel': 'Pieza (FDI)',
  'clinica.adjunto.piezaAyuda': 'Si la imagen es de una pieza concreta.',
  'clinica.adjunto.pieza': 'pieza {pieza}',
  'clinica.adjunto.leyenda': 'Pie de foto',
  'clinica.adjunto.leyendaPlaceholder': 'Periapical de la 26',
  'clinica.adjunto.subirAccion': 'Subir a la sesión',
  'clinica.adjunto.quitar': 'Quitar',
  'clinica.adjunto.abrir': 'Abrir {nombre}',
  'clinica.adjunto.acercar': 'Acercar',
  'clinica.adjunto.alejar': 'Alejar',
  'clinica.adjunto.error': 'No se pudo abrir el adjunto.',
  'clinica.adjunto.muyGrande': 'El archivo supera los 20 MB.',
  'clinica.adjunto.tipoNoValido': 'Solo se admiten JPG, PNG, WEBP o PDF.',
  'clinica.adjunto.sesionCerrada':
    'La sesión está cerrada: sus adjuntos son parte del documento y no se quitan.',
  'clinica.adjunto.exito.subido': 'Adjunto guardado en la sesión.',
  'clinica.adjunto.exito.quitado': 'Adjunto quitado.',
  'clinica.adjunto.paciente.titulo': 'Radiografías y fotos de las sesiones',
  'clinica.adjunto.paciente.texto':
    'Lo que se subió en cada visita, con su pieza cuando se indicó. Se abre pulsando la imagen.',
  'clinica.adjunto.paciente.vacio':
    'Todavía no hay radiografías ni fotos: se suben desde la sesión en la que se toman.',

  'clinica.recipe.titulo': 'Récipe de {paciente}',
  'clinica.recipe.texto':
    'Del catálogo o escrito a mano. Al emitirlo se numera, se archiva el PDF (hoja apaisada en dos mitades: farmacia y paciente) y queda un código para verificarlo.',
  'clinica.recipe.buscar': 'Buscar en el catálogo',
  'clinica.recipe.buscarAyuda':
    'Escribe dos letras: al elegir uno se traen presentación, dosis y frecuencia habituales (editables).',
  'clinica.recipe.buscarPlaceholder': 'Amoxicilina…',
  'clinica.recipe.medicamento': 'Medicamento',
  'clinica.recipe.presentacion': 'Presentación',
  'clinica.recipe.via': 'Vía',
  'clinica.recipe.sinVia': 'Sin especificar',
  'clinica.recipe.cantidad': 'Cantidad',
  'clinica.recipe.dosis': 'Dosis',
  'clinica.recipe.frecuencia': 'Frecuencia',
  'clinica.recipe.duracion': 'Duración',
  'clinica.recipe.indicaciones': 'Indicaciones del medicamento',
  'clinica.recipe.quitar': 'Quitar medicamento',
  'clinica.recipe.agregar': 'Agregar medicamento',
  'clinica.recipe.generales': 'Indicaciones generales',
  'clinica.recipe.generalesAyuda': 'Lo que se le dice al paciente al entregarle el récipe.',
  'clinica.recipe.guardarBorrador': 'Guardar borrador',
  'clinica.recipe.emitir': 'Emitir récipe',
  'clinica.recipe.descargar': 'Descargar PDF',
  'clinica.recipe.imprimir': 'Imprimir',
  'clinica.recipe.anular': 'Anular',
  'clinica.recipe.motivoAnulacion': 'Por qué se anula',
  'clinica.recipe.motivoAnulacionPlaceholder': 'Salió con la dosis equivocada',
  'clinica.recipe.confirmarAnulacion': 'Anular el récipe',
  'clinica.recipe.anularTitulo': 'Anular el récipe {numero}',
  'clinica.recipe.membrete.titulo': 'Al membrete le falta información',
  'clinica.recipe.membrete.texto':
    'El récipe va a salir sin: {campos}. Se completa en «Mi perfil» (el odontólogo, sus datos; el titular, los del consultorio).',
  'clinica.recipe.emitido.titulo': 'Récipe emitido y archivado',
  'clinica.recipe.emitido.texto': 'N.º {numero}, emitido el {fecha}.',
  'clinica.recipe.emitido.codigo': 'Código de verificación: {codigo}',
  'clinica.recipe.emitido.impresiones': '{veces} impresión(es)',
  'clinica.recipe.anulado.titulo': 'El récipe anterior está anulado',
  'clinica.recipe.anulado.texto': 'N.º {numero}: {motivo}',
  'clinica.recipe.reimpresion':
    'Cada descarga o impresión queda registrada con su autor y su hora.',
  'clinica.recipe.lista.titulo': 'Récipes',
  'clinica.recipe.lista.texto': 'Lo recetado en esta sesión, con su PDF archivado.',
  'clinica.recipe.lista.nuevo': 'Preparar récipe',
  'clinica.recipe.lista.vacio': 'Todavía no hay récipes emitidos.',
  'clinica.recipe.lista.medicamentos': '{total} medicamento(s)',
  'clinica.recipe.lista.impresiones': '{veces} impresión(es)',
  'clinica.recipe.exito.guardado': 'Borrador del récipe guardado.',
  'clinica.recipe.exito.emitido': 'Récipe emitido: el PDF quedó archivado.',
  'clinica.recipe.exito.anulado': 'Récipe anulado con su motivo.',

  'clinica.sesion.cerrar.preguntaRecipe': '¿Desea guardar el récipe?',
  'clinica.sesion.cerrar.preguntaRecipeAyuda':
    'Al cerrar la sesión se abre el récipe para prepararlo y emitirlo.',

  'verificar.subtitulo': 'Verificación de récipes',
  'verificar.titulo': '¿Este récipe es auténtico?',
  'verificar.texto':
    'Comprobación del código que lleva impreso el récipe. No se muestran datos clínicos.',
  'verificar.comprobando': 'Comprobando el código…',
  'verificar.valido': 'Récipe auténtico: consta en el sistema del consultorio.',
  'verificar.codigo': 'Código',
  'verificar.paciente': 'Paciente',
  'verificar.fecha': 'Emitido el',
  'verificar.odontologo': 'Odontólogo',
  'verificar.medicamentos': 'Medicamentos',
  'verificar.sinDato': 'Sin dato',
  'verificar.vigente': 'Vigente',
  'verificar.anulado': 'Anulado',
  'verificar.anuladoTexto':
    'Este récipe fue anulado por el consultorio: no debe usarse para dispensar medicamentos.',
  'verificar.noConsta': 'Este récipe no consta',
  'verificar.noConstaTexto':
    'El código {codigo} no corresponde a ningún récipe emitido por este consultorio. Si te lo entregaron en papel, avisa al consultorio.',
  'verificar.privacidad':
    'Esta página solo confirma la autenticidad del documento: no muestra el diagnóstico ni los medicamentos.',

  // --- Expediente del paciente (dossier en PDF, mejoras post-Fase 11) -------
  'expediente.titulo': 'Expediente del paciente',
  'expediente.texto':
    'Reúne en un solo PDF la filiación, las alertas, el odontograma, la evolución y los récipes. Cada expediente exportado se archiva con su número y se puede volver a abrir.',
  'expediente.generar': 'Exportar expediente (PDF)',
  'expediente.generando': 'Componiendo el expediente…',
  'expediente.historial': 'Expedientes exportados',
  'expediente.cargando': 'Leyendo el historial de exportaciones…',
  'expediente.sinExportaciones': 'Todavía no se ha exportado el expediente de este paciente.',
  'expediente.abrir': 'Abrir',
  'expediente.exito.generado': 'Expediente compuesto y archivado con su número.',

  'verificarExpediente.subtitulo': 'Verificación de expedientes',
  'verificarExpediente.titulo': '¿Este expediente es auténtico?',
  'verificarExpediente.texto':
    'Comprobación del código que lleva impreso el expediente. No se muestran datos clínicos.',
  'verificarExpediente.valido': 'Expediente auténtico: consta en el sistema del consultorio.',
  'verificarExpediente.numero': 'Expediente',
  'verificarExpediente.noConsta': 'Este expediente no consta',
  'verificarExpediente.noConstaTexto':
    'El código no corresponde a ningún expediente emitido por este consultorio. Si te lo entregaron en papel, avisa al consultorio.',

  // --- Estado del sistema (panel del administrador, mejoras post-Fase 11) ---
  // Solo lo ve el rol `admin`. Cuenta lo que un diagnóstico necesita: quién responde,
  // cuánto tarda y qué se está atascando.
  'sistema.titulo': 'Estado del sistema',
  'sistema.texto':
    'Salud de los servicios internos: respuesta, latencia, conexiones a la base y eventos sin publicar.',
  'sistema.cargando': 'Consultando el estado de los servicios…',
  'sistema.refrescar': 'Refrescar',
  'sistema.sinRespuesta': 'sin respuesta',
  'sistema.checkFallido': 'comprobación fallida',
  'sistema.estado.ok': 'Todo en orden',
  'sistema.estado.degraded': 'Funcionando a medias',
  'sistema.estado.error': 'Con fallos',
  'sistema.total.ok': 'Servicios bien',
  'sistema.total.error': 'Con fallos',
  'sistema.total.sinRespuesta': 'Sin responder',
  'sistema.total.outbox': 'Con outbox atrasado',
  'sistema.total.latencia': 'Latencia media',
  // ── Fase 6B · odontograma: pestaña, impresión A4 y accesos (Lead) ──────────
  'odonto.pestana.historia': 'Historia clínica',
  'odonto.pestana.odontograma': 'Odontograma',
  'odonto.titulo': 'Odontograma',
  'odonto.descripcion':
    'Estado de cada pieza en nomenclatura FDI: la pieza sin hallazgo está sana.',
  'odonto.imprimir.titulo': 'Impresión del odontograma',
  'odonto.imprimir.accion': 'Imprimir odontograma',
  'odonto.imprimir.documento': 'Odontograma',
  'odonto.imprimir.pie': 'Documento generado por OdontoCRM',
  'odonto.imprimir.impreso': 'Impreso el {fecha} por {usuario}',
  'odonto.imprimir.veces': 'Impresiones: {veces}',
  'odonto.historial.titulo': 'Evolución del odontograma',
  'odonto.historial.accion': 'Ver evolución',
  'odonto.hallazgos.titulo': 'Hallazgos registrados',
  'odonto.hallazgos.pieza': 'Pieza',
  'odonto.hallazgos.cara': 'Cara',
  'odonto.hallazgos.condicion': 'Condición',
  'odonto.hallazgos.estado': 'Estado',
  'odonto.hallazgos.piezaCompleta': 'Pieza completa',
  'odonto.hallazgos.notas': 'Notas',
  /** Celda vacía en el informe: se escribe que se miró, no se deja en blanco. */
  'odonto.hallazgos.sinNotas': 'Sin observaciones',
  /**
   * Notas del pie del informe: que se ve arriba no es todo lo que hay. La corona
   * cubre el muneon (el dato sigue en la historia) y la pieza ausente deja las caras
   * sin efecto.
   */
  'odonto.imprimir.notaAusente':
    'En las piezas marcadas como ausentes, las caras que hubiera quedan sin efecto.',
  /**
   * Historial de cambios en el informe (casilla de la vista de impresión): la
   * evolución del odontograma con fechas, quién y qué cambió.
   */
  'odonto.imprimir.conHistorial': 'Incluir el historial de cambios (con fechas)',
  'odonto.imprimir.historial.titulo': 'Historial de cambios del odontograma',
  'odonto.imprimir.historial.cargando': 'Cargando el historial…',
  'odonto.imprimir.historial.rango':
    'Del {desde} al {hasta} · {total} cambios, del más antiguo al más reciente',
  'odonto.imprimir.historial.recortado':
    'se muestran los {tope} más recientes; el historial completo está en la evolución',
  'odonto.imprimir.historial.fecha': 'Fecha',
  'odonto.imprimir.historial.cambio': 'Cambio',
  'odonto.imprimir.historial.quien': 'Quién y por qué',
  'odonto.imprimir.notaCorona':
    'En las piezas con corona, las caras que había debajo quedan cubiertas por la corona: el dato se conserva en la historia clínica.',
  'odonto.hallazgos.ninguno':
    'Todavía no hay hallazgos: la boca se lee como sana (captura por excepción).',
  'odonto.afectadas': 'Piezas afectadas: {total}',
  'odonto.pendientes': 'Pendientes: {total}',
  'odonto.completadas': 'Completadas: {total}',
  'odonto.error.titulo': 'No se pudo cargar el odontograma',
  'odonto.error.sinPaciente': 'Falta el paciente del odontograma.',
  'odonto.paciente.desconocido': 'Paciente',
  'odonto.paciente.sinFicha':
    'No se pudo leer la ficha del paciente; el odontograma se muestra igual.',
  'odonto.volver': 'Volver al odontograma',
  // ── Fase 6B · evolución del odontograma ───────────────────────────────────
  // El título y el botón de vuelta de la vista histórica (`odonto.historial.*` y
  // `odonto.volver`) ya están en el bloque del odontograma de arriba.
  'odontograma.historial.descripcion':
    'Todo lo que ha cambiado en el odontograma, de lo más reciente a lo más antiguo.',
  'odontograma.historial.cardTitulo': 'Cambios registrados',
  'odontograma.historial.cardTexto':
    'Cada fila es un cambio del histórico: no se edita, se consulta.',
  'odontograma.historial.cargando': 'Cargando la evolución del odontograma…',
  'odontograma.historial.total': 'Cambios: {total}',
  'odontograma.historial.timeline': 'Línea de tiempo de los cambios',
  'odontograma.historial.vacio': 'Todavía no hay cambios en el odontograma',
  'odontograma.historial.vacioTexto':
    'Cuando se registre un hallazgo aparecerá aquí, con la fecha, el cambio y quién lo hizo.',
  'odontograma.historial.filtroVacio': 'Ningún cambio coincide con los filtros',
  'odontograma.historial.filtroVacioTexto': 'Prueba con otra pieza o con otro tipo de cambio.',
  'odontograma.historial.limpiarFiltros': 'Limpiar filtros',
  'odontograma.historial.filtro.pieza': 'Pieza (FDI)',
  'odontograma.historial.filtro.piezaAyuda': 'Del 11 al 48 o del 51 al 85.',
  'odontograma.historial.filtro.piezaEjemplo': '16',
  'odontograma.historial.filtro.piezaInvalida': 'Número de pieza FDI inválido (11–48 o 51–85)',
  'odontograma.historial.filtro.evento': 'Tipo de cambio',
  'odontograma.historial.filtro.todos': 'Todos',
  'odontograma.historial.piezaFdi': 'Pieza {numero}',
  'odontograma.historial.piezaCompleta': 'Pieza completa',
  'odontograma.historial.autorDesconocido': 'Usuario no disponible',
  'odontograma.historial.motivo': 'Motivo',
  'odontograma.historial.sesion': 'Sesión {sesion}',
  'odontograma.historial.pacienteRequerido': 'Falta el paciente en la dirección de la página.',
  'odontograma.historial.sinPermiso': 'No tienes permiso para consultar el odontograma',
  'odontograma.historial.sinPermisoTexto':
    'Pide al administrador el permiso «Consultar el odontograma» para ver la evolución.',
  'odontograma.historial.sinOdontograma.titulo': 'El paciente todavía no tiene odontograma',
  'odontograma.historial.sinOdontograma.texto':
    'Cuando el odontólogo registre el primer hallazgo, aquí aparecerá su evolución.',
  'odontograma.historial.evento.registrado': 'Registrado',
  'odontograma.historial.evento.actualizado': 'Actualizado',
  'odontograma.historial.evento.eliminado': 'Eliminado',
  'odontograma.historial.evento.superado': 'Superado',
  /** Un procedimiento cumplido (extracción hecha, caries obturada) cierra el origen. */
  'odontograma.historial.evento.resuelto': 'Resuelto (el procedimiento lo terminó)',
  // ── Fase 6B · odontograma (gráfico y carga rápida) ─────────────────────────
  'odonto.soloLectura': 'Solo lectura: necesitas permiso para modificar el odontograma.',
  'odonto.actualizado': 'Actualizado el {fecha}',
  'odonto.ultimaImpresion': 'Última impresión: {fecha}',
  'odonto.denticion.permanente': 'Dentición permanente',
  'odonto.denticion.temporal': 'Dentición temporal',
  'odonto.denticion.mixta': 'Dentición mixta',
  /** Casilla que revela las piezas de leche (51–85) en la boca permanente o mixta. */
  'odonto.temporal.activar': 'Activar dentición temporal',
  'odonto.temporal.ayuda': 'Muestra las piezas de leche (51–85) para registrar la boca mixta.',
  'odonto.piezas.activar': 'Piezas modeladas',
  'odonto.piezas.ayuda':
    'Corona ilustrada de fondo en cada diente; apagada se ve el esquema de caras de siempre. La elección se recuerda en este navegador y pasa al papel.',

  // La boca sin odontograma no es un error: el patrón por excepción la lee sana.
  'odonto.sana.titulo': 'Boca sana por defecto',
  'odonto.sana.texto':
    'Este paciente todavía no tiene ningún hallazgo. En la captura por excepción la pieza sana no se guarda: no se creará nada hasta el primer hallazgo. Pulsa una pieza del diagrama para registrar el primero.',

  'odonto.leyenda.titulo': 'Leyenda',
  'odonto.leyenda.pendiente': 'pendiente (rojo)',
  'odonto.leyenda.completado': 'completado (azul)',
  'odonto.leyenda.sano': 'Sano (sin hallazgo)',
  /**
   * El color no decora: dice en qué punto está el tratamiento. Rojo = hallazgo activo
   * o tratamiento indicado/pendiente; azul = preexistente o ya realizado.
   */
  'odonto.leyenda.rojo': 'Rojo: caries, restauración o tratamiento indicado (por hacer)',
  'odonto.leyenda.azul': 'Azul: tratamiento ya realizado o completado',
  /** Un mismo símbolo significa «indicado» o «realizado» según su color. */
  'odonto.leyenda.tratamiento': '{condicion}: rojo indicado · azul realizado',
  'odonto.leyenda.caras':
    'Las caras se leen de fuera hacia dentro: vestibular arriba (abajo en la mandíbula), lingual o palatino enfrente, y proximales a los lados (mesial hacia la línea media). En incisivos y caninos la cara de masticación es el borde incisal. La corona cubre lo que había debajo —el dato queda en la historia— y el conducto, el implante y la extracción indicada conviven con las caras; «ausente» las deja sin efecto, salvo con un implante, que puede sostener la pieza.',
  'odonto.arcada.superior': 'Arcada superior (18–28)',
  'odonto.arcada.inferior': 'Arcada inferior (48–38)',
  // Las arcadas de leche del paciente que está mudando (ADR 0051): van debajo de su
  // arcada permanente, cada pieza en la ranura de la que la va a sustituir.
  'odonto.arcada.superior.temporal': 'Arcada superior · temporal (55–65)',
  'odonto.arcada.inferior.temporal': 'Arcada inferior · temporal (85–75)',
  /**
   * Orientación de las caras, que es la duda clásica al leer un odontograma: en el
   * maxilar la cara externa (vestibular) mira hacia arriba y la interna es el
   * palatino; en la mandíbula se invierte, así que arriba queda el lingual.
   */
  'odonto.arcada.superior.orientacion':
    'Maxilar · vestibular arriba · palatino abajo · mesial hacia la línea media',
  'odonto.arcada.inferior.orientacion':
    'Mandíbula · lingual arriba · vestibular abajo · mesial hacia la línea media',
  /**
   * Rótulos **exclusivos del imprimible** (v1.2.1 §3.2): en el papel solo se nombra la
   * arcada, sin la orientación de caras —esa ayuda se queda en la pantalla interactiva,
   * que sigue usando las claves `*.orientacion` de arriba—. Cuando lo dibujado es
   * dentición temporal se conservan los números FDI de la arcada de leche.
   */
  'odonto.imprimir.arcada.superior': 'Maxilar',
  'odonto.imprimir.arcada.inferior': 'Mandibular',
  'odonto.imprimir.arcada.superior.temporal': 'Maxilar · temporal (55–65)',
  'odonto.imprimir.arcada.inferior.temporal': 'Mandibular · temporal (85–75)',

  // Texto accesible de una pieza: «Pieza 16, caries oclusal pendiente».
  'odonto.pieza.sana': 'Pieza {pieza} sana',
  'odonto.pieza.hallazgos': 'Pieza {pieza}, {hallazgos}',
  'odonto.pieza.condicionCara': '{condicion} {cara}',
  'odonto.pieza.condicionEntera': '{condicion} (pieza completa)',
  'odonto.pieza.hallazgoEstado': '{detalle} {estado}',

  // Carga rápida por teclado.
  'odonto.rapida.titulo': 'Carga rápida por teclado',
  'odonto.rapida.ayuda':
    'Pulsa una pieza (o escribe su número) y marca el hallazgo con una tecla: la minúscula queda pendiente y la MAYÚSCULA, completado. La caries y la extracción indicada registran su único estado válido aunque pulses la otra caja.',
  'odonto.rapida.placeholder': 'Haz clic aquí o en una pieza y escribe su número (p. ej. 16)',
  'odonto.rapida.condiciones': 'Condición',
  'odonto.rapida.caras': 'Caras de la pieza activa',
  /** La misma tecla para la cara de masticación: oclusal en posteriores, incisal delante. */
  'odonto.rapida.caraMasticacion': 'Oclusal · Incisal',
  'odonto.rapida.pendiente': 'minúscula = pendiente',
  'odonto.rapida.completado': 'MAYÚSCULA = completado',
  'odonto.rapida.sinCaras':
    'Sin caras marcadas: la caries o la restauración van a la cara de masticación (oclusal; en incisivos y caninos, el borde incisal).',
  'odonto.rapida.piezaSana': 'La pieza {pieza} está sana.',
  'odonto.rapida.piezaTiene': 'La pieza {pieza} tiene: {detalle}.',
  'odonto.rapida.suprimir': 'borra la cara marcada o, si no hay ninguna, la de masticación',
  'odonto.rapida.soltar': 'suelta la pieza',
  'odonto.rapida.salir': 'cancela la carga rápida',

  // Deshacer: el panel guarda la pieza entera antes de cada cambio.
  'odonto.accion.hallazgo': '{detalle} en la pieza {pieza}',
  'odonto.accion.borrado': 'el borrado de {detalle} en la pieza {pieza}',
  'odonto.accion.limpieza': 'la limpieza de la cara {cara} de la pieza {pieza}',
  'odonto.deshacer.accion': 'Deshacer',
  'odonto.deshacer.ultima': 'Deshacer: {accion}',
  'odonto.exito.cambiado': 'Cambio aplicado: {accion}.',
  'odonto.exito.deshacer': 'Se deshizo el último cambio de la pieza {pieza}.',
  'odonto.exito.deshacerProtesis': 'Se deshizo el último cambio de prótesis.',

  'odonto.aviso.sinCambios': 'Sin cambios: la pieza {pieza} ya estaba así.',
  'odonto.aviso.carasSuperadas.titulo': 'Caras superadas por la pieza completa',
  'odonto.aviso.carasSuperadas':
    'Las caras marcadas de la pieza {pieza} se dieron por superadas por «{condicion}»: {caras}.',

  // ── Fase 6B · hoja táctil de la pieza (botones grandes) ────────────────────
  'odonto.sheet.titulo': 'Pieza {pieza}',
  'odonto.sheet.cuenta': '{total} hallazgo(s)',
  'odonto.sheet.actuales': 'Lo que tiene ahora',
  'odonto.sheet.sana':
    'Nada registrado: en este odontograma la pieza sana es la que no tiene filas.',
  'odonto.sheet.quitar': 'Quitar',
  'odonto.sheet.quitarAria': 'Quitar {detalle} de esta pieza',
  'odonto.sheet.editar': 'Editar',
  'odonto.sheet.editarAria': 'Editar el estado y las notas de {detalle}',
  'odonto.sheet.editado': 'Corregido: {detalle}.',
  'odonto.sheet.notas': 'Notas del hallazgo',
  'odonto.sheet.notasPlaceholder': 'Observación clínica (opcional)',
  'odonto.sheet.notasAyuda':
    'Lo que escribas aquí acompaña a lo que marques ahora y sale en la columna NOTAS del informe. Después se puede corregir con el lápiz.',
  'odonto.sheet.guardar': 'Guardar',
  'odonto.sheet.marcarCompletado': 'Marcar completado',
  'odonto.sheet.marcarPendiente': 'Marcar pendiente',
  'odonto.sheet.caras': 'Caras',
  'odonto.sheet.carasAyuda':
    'Marca una o varias caras y elige la condición: se guardan todas de una vez. Sin ninguna marcada, la caries o la restauración van a la cara de masticación (oclusal; en incisivos y caninos, el borde incisal).',
  'odonto.sheet.estado': 'Estado',
  'odonto.sheet.condicion': 'Condición',
  'odonto.sheet.invalida': 'Esa pieza no admite el cambio.',
  'odonto.sheet.choca': 'No se puede: la pieza ya tiene «{condicion}» y no convive con «{nueva}».',
  'odonto.sheet.abrir': 'Marcar con botones',
  'odonto.sheet.procedimiento': 'Procedimiento',
  'odonto.sheet.procedimientoAyuda':
    'Cumple el plan en un toque: «Restaurar» convierte la caries en restauración, «Extraer» deja la pieza extraída y «Poner corona» la rehabilitada sobre el implante. Todo queda en la historia clínica.',
  'odonto.activa.ninguna': 'Ninguna pieza elegida: pulsa una en el diagrama.',
  'odonto.activa.pieza': 'Pieza {pieza} elegida.',
  'odonto.tactil.ayuda':
    'Pulsa una pieza para abrir sus botones. Si aciertas una cara, entra ya marcada; puedes cambiarla ahí.',
  // Modo teclado (avanzado): la captura por defecto es por toques.
  'odonto.teclado.activar': 'Modo teclado',
  'odonto.teclado.desactivar': 'Usar toques',
  'odonto.aviso.piezaEntera':
    '«{condicion}» es un tratamiento de la pieza completa: no supera las caras, que se quedan como estaban.',

  // ── Prótesis removibles (PPR/PRT) ─────────────────────────────────────────
  'odonto.protesis.titulo': 'Prótesis removible',
  'odonto.protesis.lista.titulo': 'Prótesis registradas',
  'odonto.protesis.ppr': 'Prótesis parcial (PPR)',
  'odonto.protesis.prt': 'Prótesis total (PRT)',
  'odonto.protesis.arcada': 'Arcada',
  'odonto.protesis.maxilar': 'Maxilar superior (18–28)',
  'odonto.protesis.mandibula': 'Mandíbula inferior (48–38)',
  'odonto.protesis.tramo': 'Tramo: {desde} a {hasta}',
  'odonto.protesis.arcadaCompleta': 'Arcada completa: {piezas} piezas',
  'odonto.protesis.estado': 'Estado',
  'odonto.protesis.indicada': 'Indicada (por confeccionar)',
  'odonto.protesis.instalada': 'Instalada (en uso)',
  'odonto.protesis.notas': 'Observaciones',
  'odonto.protesis.notasPlaceholder': 'Observación clínica (opcional)',
  'odonto.protesis.guardar': 'Guardar prótesis',
  'odonto.protesis.eliminar': 'Eliminar prótesis',
  'odonto.protesis.existente': 'Ya hay una prótesis con ese tramo en la arcada: se actualizará.',
  'odonto.protesis.ppr.activar': 'Prótesis parcial (PPR)',
  'odonto.protesis.ppr.activo': 'Cancelar la prótesis parcial',
  'odonto.protesis.ppr.primera': 'PPR: toca la primera pieza del tramo',
  'odonto.protesis.ppr.ultima': 'PPR: toca la última pieza del tramo',
  'odonto.protesis.prt.titulo': 'Prótesis total',
  'odonto.protesis.aplicada': 'Prótesis guardada: {detalle}.',
  'odonto.protesis.retirada': 'Prótesis eliminada: {detalle}.',
  'odonto.protesis.leyenda': '═ Doble línea (PPR/PRT): rojo indicada · azul instalada',
  'odonto.protesis.deshacer': 'protesis {detalle}',
  // ── v1.1 · periodontograma: pestaña, captura táctil, comparación e impresión ──
  // Todo el texto visible del módulo vive en este bloque. Las claves de la captura
  // describen el porqué clínico: un sitio sin sondar se lee «—», nunca un 0.
  'periodonto.pestana.periodontograma': 'Periodontograma',
  'periodonto.titulo': 'Periodontograma',
  'periodonto.descripcion':
    'Mapa de sondaje por sitios: profundidad de sondaje (PS), margen gingival (MG) y nivel de inserción clínica (NIC) de las 32 piezas permanentes.',
  'periodonto.abrir': 'Abrir periodontograma',
  'periodonto.soloLectura': 'Solo lectura: necesitas permiso para escribir el periodontograma.',
  'periodonto.soloLecturaExamen':
    'Examen guardado: se consulta en solo lectura. Vuelve al examen vigente para seguir capturando.',
  'periodonto.sinExamen.titulo': 'El paciente todavía no tiene periodontograma',
  'periodonto.sinExamen.texto':
    'Abre el primero para sondar los seis sitios de cada pieza. La boca se siembra con las piezas ausentes e implantes del odontograma vigente; no se copia ninguna medición.',
  'periodonto.comun.cargando': 'Cargando el periodontograma…',
  'periodonto.comun.cerrar': 'Cerrar',
  'periodonto.comun.volver': 'Volver',
  'periodonto.estado.borrador': 'Borrador',
  'periodonto.estado.finalizado': 'Finalizado',
  'periodonto.error.titulo': 'No se pudo cargar el periodontograma',
  'periodonto.error.sinPaciente': 'Falta el paciente: no se puede abrir el periodontograma.',
  'periodonto.error.guardar': 'No se pudo guardar el borrador',
  'periodonto.error.crear': 'No se pudo abrir el examen',
  'periodonto.error.finalizar': 'No se pudo finalizar el examen',
  'periodonto.error.descartar': 'No se pudo descartar el borrador',
  'periodonto.crear.exito': 'Examen abierto. La captura se guarda sola mientras sondeas.',
  'periodonto.conflicto.titulo': 'El examen cambió en otra pantalla',
  'periodonto.conflicto.texto':
    'Otra persona o pestaña guardó antes. Se recargó la última versión del servidor: revisa los cambios antes de volver a escribir.',
  'periodonto.guardado.inactivo': 'Sin cambios pendientes.',
  'periodonto.guardado.pendiente': 'Cambios sin guardar (se guardan solos en un momento)…',
  'periodonto.guardado.guardando': 'Guardando el borrador…',
  'periodonto.guardado.guardado': 'Borrador guardado.',
  'periodonto.guardado.error': 'No se pudo guardar: revisa la conexión e inténtalo otra vez.',
  'periodonto.guardado.conflicto': 'El examen cambió en otra pantalla: se recargó el servidor.',
  'periodonto.guardado.avisoSalir': 'Si cierras la pestaña ahora, se pierden.',
  'periodonto.examen.fecha': 'Fecha: {fecha}',
  'periodonto.examen.fechaEditable': 'Fecha del examen',
  'periodonto.examen.revision': 'Revisión {revision}',
  'periodonto.examen.registradoPor': 'Registrado por {usuario}',
  'periodonto.examen.impreso': 'Impresiones: {veces}',
  'periodonto.examen.enEdicion': 'En edición',
  'periodonto.examen.notas': 'Notas del examen',
  'periodonto.examen.notasAyuda': 'Observaciones que acompañan al examen completo (opcional).',
  'periodonto.examen.sinNotas': 'Sin observaciones.',
  'periodonto.examen.abrir': 'Abrir',
  'periodonto.examen.comparar': 'Comparar',
  'periodonto.examen.imprimir': 'Imprimir',
  'periodonto.examen.lista.titulo': 'Exámenes del paciente',
  'periodonto.examen.lista.vacia': 'Todavía no hay exámenes guardados.',
  'periodonto.examen.lista.resumen': 'BOP {bop} · PS máx. {ps} · bolsas ≥ 5 mm: {bolsas}',
  'periodonto.finalizar.accion': 'Finalizar examen',
  'periodonto.finalizar.confirmar.titulo': '¿Finalizar el periodontograma?',
  'periodonto.finalizar.confirmar.texto':
    'Al finalizarlo, el examen queda cerrado y deja de ser editable. Antes se guarda lo que esté pendiente.',
  'periodonto.finalizar.confirmar.detalle':
    'Se conserva todo lo capturado (sitios, hallazgos, clasificación y factores de riesgo). Para corregirlo después habrá que abrir un examen nuevo.',
  'periodonto.finalizar.exito': 'Examen finalizado. El periodontograma ya no se puede editar.',
  'periodonto.finalizar.yaFinalizado': 'El examen ya estaba finalizado.',
  'periodonto.descartar.accion': 'Descartar borrador',
  'periodonto.descartar.titulo': '¿Descartar el borrador?',
  'periodonto.descartar.texto':
    'Se elimina el borrador actual y no se puede deshacer. Los exámenes finalizados no se tocan.',
  'periodonto.descartar.detalle':
    'Si solo querías dejarlo para después, no lo descartes: el borrador se guarda solo.',
  'periodonto.descartar.exito': 'Borrador descartado.',
  'periodonto.nuevo': 'Nuevo examen',
  'periodonto.nuevo.descripcion': 'Elige de dónde sale la boca del examen nuevo.',
  'periodonto.nuevo.clonar': 'Clonar el examen anterior',
  'periodonto.nuevo.clonarAyuda':
    'Copia las mediciones del último examen finalizado para un control de mantenimiento; después se corrigen las cifras que hayan cambiado.',
  'periodonto.nuevo.enBlanco': 'Empezar en blanco',
  'periodonto.nuevo.enBlancoAyuda':
    'Boca vacía sin piezas ausentes ni implantes: se marca todo a mano.',
  'periodonto.nuevo.desdeOdontograma': 'Sembrar desde el odontograma',
  'periodonto.nuevo.desdeOdontogramaAyuda':
    'Marca como ausentes e implantes lo que dice el odontograma vigente, sin copiar mediciones.',
  'periodonto.grafico.titulo': 'Gráfico de las arcadas',
  'periodonto.grafico.aria': 'Gráfico del periodontograma · {arcada}',
  'periodonto.grafico.pista':
    'Cada rejilla lleva su cara · rejilla de 2 mm · línea de alerta a 4 mm · LAC marcado en 0',
  'periodonto.grafico.piezasModeladas': 'Piezas modeladas',
  'periodonto.grafico.piezasModeladasAyuda':
    'Silueta anatómica de fondo de cada diente; desactívala para ver solo la rejilla. La elección se recuerda en este navegador y pasa al papel.',
  'periodonto.grafico.desplazarAria':
    'Gráfico del periodontograma: desplázate en horizontal para ver las 16 piezas',
  'periodonto.grafico.desplazar': 'Desliza en horizontal para recorrer las 16 piezas.',
  'periodonto.grafico.leyenda':
    'PS en rojo y MG en azul; el área entre ambas es el NIC. La línea 0 (LAC) es el cuello del diente y la franja sombreada bajo ella, la zona coronal (MG positiva). El punto rojo es sangrado (BOP), el cuadrado verde placa y el rombo ámbar supuración; M es movilidad. Las furcas se leen por cara: la rejilla superior e inferior llevan su etiqueta (vestibular, palatino o lingual) y el triángulo vacío es grado I, medio relleno grado II y lleno grado III; sin lesión no se dibuja nada (en edición, una pista punteada indica dónde tocar).',
  'periodonto.arcada.maxilar': 'Maxilar',
  'periodonto.arcada.mandibula': 'Mandíbula',
  'periodonto.cara.vestibular': 'Vestibular',
  'periodonto.cara.palatina': 'Palatino',
  'periodonto.cara.lingual': 'Lingual',
  'periodonto.leyenda.ps': 'PS: profundidad de sondaje',
  'periodonto.leyenda.mg': 'MG: margen gingival',
  'periodonto.leyenda.nic': 'NIC: nivel de inserción clínica',
  'periodonto.leyenda.bop': 'BOP: sangrado al sondaje',
  'periodonto.leyenda.placa': 'Placa bacteriana visible',
  'periodonto.leyenda.supuracion': 'Supuración al sondear',
  'periodonto.leyenda.furca':
    'Furca: sin lesión no se dibuja (pista punteada en edición) · vacío I · medio II · lleno III',
  'periodonto.leyenda.movilidad': 'Movilidad de Miller: M0 a M3',
  'periodonto.leyenda.comparacion': 'Comparación: verde mejoró · rojo empeoró',
  'periodonto.leyenda.sinDato': 'Un sitio sin sondar se muestra «—» y no cuenta en los índices.',
  'periodonto.sitio.aria': 'Diente {pieza}, {cara}, {sitio}',
  'periodonto.sitio.mesiovestibular': 'Mesiovestibular',
  'periodonto.sitio.vestibular': 'Vestibular medio',
  'periodonto.sitio.distovestibular': 'Distovestibular',
  'periodonto.sitio.mesiopalatino': 'Mesiopalatino',
  'periodonto.sitio.palatino': 'Palatino medio',
  'periodonto.sitio.distopalatino': 'Distopalatino',
  'periodonto.sitio.mesiolingual': 'Mesiolingual',
  'periodonto.sitio.lingual': 'Lingual medio',
  'periodonto.sitio.distolingual': 'Distolingual',
  'periodonto.movilidad.ausente': 'No evaluada',
  'periodonto.movilidad.nivel': 'M{grado}',
  /** Abreviatura del indicador del gráfico: M0…M3 o M– (sin evaluar). */
  'periodonto.movilidad.corta': 'M{grado}',
  'periodonto.movilidad.cortaSin': 'M–',
  /** Grados romanos de la furca: notación clínica de Hamp. */
  'periodonto.furca.grado1': 'I',
  'periodonto.furca.grado2': 'II',
  'periodonto.furca.grado3': 'III',
  'periodonto.furca.sinLesion': 'sin lesión',
  'periodonto.pieza.presente': 'Presente',
  'periodonto.pieza.ausente': 'Ausente',
  'periodonto.pieza.implante': 'Implante',
  'periodonto.pieza.aria': 'Pieza {pieza}, {estado}',
  'periodonto.pieza.seleccionarAria': 'Pieza {pieza}: {estado}. Toca para seleccionar.',
  'periodonto.pieza.movilidadAria': 'Pieza {pieza}: movilidad {grado}. Toca para cambiar.',
  'periodonto.pieza.furcaAria': 'Pieza {pieza}: furca {entrada} {grado}. Toca para cambiar.',
  'periodonto.furca.entrada.vestibular': 'vestibular',
  'periodonto.furca.entrada.lingual': 'lingual',
  'periodonto.furca.entrada.mesiopalatina': 'mesiopalatina',
  'periodonto.furca.entrada.distopalatina': 'distopalatina',
  'periodonto.furca.entrada.mesial': 'mesial',
  'periodonto.furca.entrada.distal': 'distal',
  'periodonto.kpi.titulo': 'Indicadores en vivo',
  'periodonto.kpi.sitiosSondados': 'Sitios sondados',
  'periodonto.kpi.sitiosValor': '{sondados} de {presentes}',
  'periodonto.kpi.bop': '% BOP',
  'periodonto.kpi.placa': '% placa',
  'periodonto.kpi.meta': 'Meta: menos de {meta} %',
  'periodonto.kpi.supuracion': 'Sitios con supuración',
  'periodonto.kpi.psMedia': 'PS media',
  'periodonto.kpi.nicMedio': 'NIC medio',
  'periodonto.kpi.psMaxima': 'PS máxima',
  'periodonto.kpi.peorNic': 'Peor NIC',
  'periodonto.kpi.nicInterproximal': 'Peor NIC interproximal',
  'periodonto.kpi.bolsas4': 'Bolsas ≥ 4 mm',
  'periodonto.kpi.bolsas5': 'Bolsas ≥ 5 mm',
  'periodonto.kpi.bolsas6': 'Bolsas ≥ 6 mm',
  'periodonto.kpi.bolsasSangran': 'Bolsas ≥ 4 mm que sangran',
  'periodonto.kpi.retratamiento': 'Sitios a retratar',
  'periodonto.kpi.furcas': 'Lesiones de furca',
  'periodonto.kpi.furcasValor': '{total} · peor grado {peor}',
  'periodonto.kpi.movilidad': 'Movilidad',
  'periodonto.kpi.movilidadValor': '≥ 1: {uno} · ≥ 2: {dos} piezas',
  'periodonto.kpi.piezas': 'Piezas',
  'periodonto.kpi.piezasValor':
    '{presentes} presentes · {ausentes} ausentes · {implantes} implantes',
  'periodonto.estadio.1': 'Estadio I (inicial)',
  'periodonto.estadio.2': 'Estadio II (moderado)',
  'periodonto.estadio.3': 'Estadio III (severo)',
  'periodonto.estadio.4': 'Estadio IV (avanzado)',
  'periodonto.grado.A': 'Grado A (progresión lenta)',
  'periodonto.grado.B': 'Grado B (progresión moderada)',
  'periodonto.grado.C': 'Grado C (progresión rápida)',
  'periodonto.sugerencia.titulo': 'Clasificación sugerida (AAP/EFP 2018)',
  'periodonto.sugerencia.ayuda':
    'Ayuda calculada con la evidencia del examen; la clasificación que vale es la que firma el odontólogo.',
  'periodonto.sugerencia.usar': 'Usar la sugerencia',
  'periodonto.sugerencia.sinEstadio': 'Sin criterios de periodontitis medibles',
  'periodonto.sugerencia.evidencia.nicInterproximal': 'NIC interproximal de {valor} mm',
  'periodonto.sugerencia.evidencia.bolsaProfunda': 'Bolsa de {valor} mm',
  'periodonto.sugerencia.evidencia.furcaAvanzada': 'Furca de grado {valor}',
  'periodonto.sugerencia.evidencia.movilidadAvanzada': 'Movilidad ≥ 2 en {valor} pieza(s)',
  'periodonto.sugerencia.evidencia.dientesPerdidos': '{valor} pieza(s) perdida(s)',
  'periodonto.sugerencia.evidencia.bolsas5mm': '{valor} bolsa(s) de 5 mm o más',
  'periodonto.sugerencia.evidencia.tabaquismo': 'Tabaquismo declarado (peso {valor})',
  'periodonto.sugerencia.evidencia.diabetes': 'Diabetes declarada (peso {valor})',
  'periodonto.sugerencia.evidencia.hba1c': 'HbA1c de {valor} %',
  'periodonto.diagnostico.titulo': 'Clasificación firmada',
  'periodonto.diagnostico.estadio': 'Estadio',
  'periodonto.diagnostico.grado': 'Grado',
  'periodonto.diagnostico.sinClasificar': 'Sin clasificar',
  'periodonto.diagnostico.incompleto':
    'Para firmar la clasificación hacen falta estadio y grado; si falta uno, no se guarda.',
  'periodonto.diagnostico.notas': 'Notas de la clasificación',
  'periodonto.diagnostico.notasAyuda': 'Justificación o matices de la clasificación (opcional).',
  'periodonto.riesgo.titulo': 'Factores de riesgo',
  'periodonto.riesgo.tabaco': 'Tabaquismo',
  'periodonto.riesgo.diabetes': 'Diabetes',
  'periodonto.riesgo.hba1c': 'HbA1c (%)',
  'periodonto.riesgo.hba1cAyuda': 'Por ejemplo 7,2 (opcional)',
  'periodonto.riesgo.hba1cValor': 'HbA1c {valor} %',
  'periodonto.tabaco.no': 'No fuma',
  'periodonto.tabaco.menos10': 'Menos de 10 cigarrillos al día',
  'periodonto.tabaco.mas10': '10 o más cigarrillos al día',
  'periodonto.diabetes.no': 'No diabético',
  'periodonto.diabetes.controlada': 'Diabetes controlada (HbA1c < 7 %)',
  'periodonto.diabetes.descontrolada': 'Diabetes no controlada (HbA1c ≥ 7 %)',
  'periodonto.tabla.titulo': 'Sitios de sondaje',
  'periodonto.tabla.caption': 'Sitios de sondaje de la arcada {arcada}',
  'periodonto.tabla.pieza': 'Pieza',
  'periodonto.tabla.cara': 'Cara',
  'periodonto.tabla.sitioIzquierdo': 'Sitio izq.',
  'periodonto.tabla.sitioCentral': 'Sitio central',
  'periodonto.tabla.sitioDerecho': 'Sitio der.',
  'periodonto.tabla.ps': 'PS',
  'periodonto.tabla.mg': 'MG',
  'periodonto.tabla.nic': 'NIC {valor}',
  'periodonto.tabla.delta': 'Δ {valor} mm',
  'periodonto.tabla.sitioAria': '{detalle}: PS {ps} mm, MG {mg} mm',
  'periodonto.tabla.piezaSinSitios': 'Pieza {pieza} ausente: sin sitios de sondaje.',
  'periodonto.tabla.movilidad': 'Movilidad',
  'periodonto.tabla.furca': 'Furca',
  'periodonto.tabla.furcaCorta': '{entrada}: {grado}',
  'periodonto.tabla.sinLesion': 'sin lesión',
  'periodonto.tabla.bop': 'Sangrado al sondaje',
  /** Siglas con las que la tabla y el papel marcan los flags del sitio. */
  'periodonto.tabla.corta.bop': 'B',
  'periodonto.tabla.corta.placa': 'P',
  'periodonto.tabla.corta.supuracion': 'S',
  'periodonto.tabla.placa': 'Placa bacteriana',
  'periodonto.tabla.supuracion': 'Supuración',
  'periodonto.tabla.leyenda':
    'Cada celda muestra PS / MG en milímetros y el NIC derivado. {ps} · {mg} · {nic}.',
  'periodonto.tabla.leyendaComparacion':
    'La comparación muestra la diferencia de PS respecto al examen anterior; el color y el signo indican si mejoró (Δ negativo) o empeoró (Δ positivo).',
  'periodonto.pad.titulo': 'Pad de sondaje',
  'periodonto.pad.piezaAnterior': 'Pieza anterior',
  'periodonto.pad.piezaSiguiente': 'Pieza siguiente',
  'periodonto.pad.sinPiezas':
    'Todas las piezas están marcadas como ausentes: no hay sitios que sondar.',
  'periodonto.pad.activo': 'Diente {pieza} · {cara} · {sitio}',
  'periodonto.pad.ps': 'Sondear PS',
  'periodonto.pad.psAria': 'Capturar la profundidad de sondaje',
  'periodonto.pad.mg': 'Margen MG',
  'periodonto.pad.mgAria': 'Capturar el margen gingival',
  'periodonto.pad.signoAria': 'Cambiar el signo del margen: recesión o hiperplasia',
  'periodonto.pad.sigRecesion': 'Recesión',
  'periodonto.pad.sigHiperplasia': 'Hiperplasia',
  'periodonto.pad.sitioAria': 'Sitio {sitio}: {valor} ({canal})',
  'periodonto.pad.numeroAria': 'Registrar {valor} milímetros',
  'periodonto.pad.numeroMayorAria': 'Registrar 12 milímetros o más',
  'periodonto.pad.mayorOIgual12': '≥12',
  'periodonto.pad.bop': 'Sangrado',
  'periodonto.pad.placa': 'Placa',
  'periodonto.pad.supuracion': 'Supuración',
  'periodonto.pad.marcado': 'Marcado',
  'periodonto.pad.sinMarcar': 'Sin marcar',
  'periodonto.pad.flagAria': '{flag}: {estado}. Toca para cambiar.',
  'periodonto.pad.movilidad': 'Movilidad',
  'periodonto.pad.movilidadAria': 'Movilidad: {valor}. Toca para ciclar 0, 1, 2, 3 y sin evaluar.',
  'periodonto.pad.furcaAria': 'Furca {entrada}: {valor}. Toca para ciclar I, II, III y sin lesión.',
  'periodonto.pad.limpiarSitio': 'Dejar sin dato',
  'periodonto.pad.ausente': 'Pieza ausente',
  'periodonto.pad.ausenteAria': 'Marcar la pieza como ausente o presente',
  'periodonto.pad.implante': 'Implante',
  'periodonto.pad.implanteAria': 'Marcar la pieza como implante',
  'periodonto.pad.autoAvance': 'Auto-avance',
  'periodonto.pad.autoAvanceAyuda':
    'Al tocar un número, salta al siguiente sitio saltando las piezas ausentes.',
  'periodonto.pad.deshacer': 'Deshacer',
  'periodonto.pad.tecladoAyuda':
    'Teclado físico: 0–9 escribe en el sitio activo y dos dígitos seguidos (1 y luego 2) escriben 12 mm; flechas mueven por sitios y caras; B/P/S marcan sangrado, placa y supuración; M y F ciclan movilidad y furca; +/− cambia el signo del margen; Supr deja el sitio sin dato; Ctrl+Z deshace.',
  'periodonto.comparar.con': 'Contra el examen del {fecha}',
  'periodonto.comparar.anterior': 'Examen anterior',
  'periodonto.comparacion.titulo': 'Comparación longitudinal',
  'periodonto.comparacion.cargando': 'Calculando la comparación…',
  'periodonto.comparacion.cerrar': 'Cerrar comparación',
  'periodonto.comparacion.sinAnterior': 'No hay un examen finalizado anterior con el que comparar.',
  'periodonto.comparacion.imprimir': 'Imprimir comparación',
  'periodonto.comparacion.imprimirAyuda':
    'Abre el informe con la evolución frente al examen anterior elegido.',
  'periodonto.comparacion.sitiosComparados': 'Sitios comparados',
  'periodonto.comparacion.deltaPs': 'Δ PS media',
  'periodonto.comparacion.deltaNic': 'Δ NIC medio',
  'periodonto.comparacion.deltaBop': 'Δ % BOP',
  'periodonto.comparacion.bolsasNuevas': 'Bolsas ≥ 5 mm nuevas',
  'periodonto.comparacion.bolsasResueltas': 'Bolsas ≥ 5 mm resueltas',
  'periodonto.comparacion.dientesPerdidos': 'Piezas perdidas',
  'periodonto.comparacion.dientesGanados': 'Piezas ganadas',
  'periodonto.comparacion.leyenda':
    'Cambio real = 2 mm o más de diferencia en PS o NIC; la línea punteada es la PS del examen anterior.',
  'periodonto.cambio.mejoro': 'Mejoró',
  'periodonto.cambio.empeoro': 'Empeoró',
  'periodonto.cambio.estable': 'Estable',
  'periodonto.cambio.sinAnterior': 'Sin examen anterior',
  'periodonto.cambio.sinActual': 'Sin dato actual',
  'periodonto.cambio.sinDato': 'Sin dato comparable',
  'periodonto.imprimir.titulo': 'Impresión del periodontograma',
  'periodonto.imprimir.accion': 'Imprimir periodontograma',
  'periodonto.imprimir.documento': 'Periodontograma',
  'periodonto.imprimir.conComparacion': 'Incluir la comparación con el examen anterior',
  'periodonto.imprimir.error.titulo': 'No se pudo preparar la impresión del periodontograma',
  'periodonto.imprimir.sinExamen': 'El paciente todavía no tiene un periodontograma que imprimir.',
  'periodonto.imprimir.paciente': 'Paciente',
  'periodonto.imprimir.pacienteDesconocido': 'Paciente sin ficha disponible',
  'periodonto.imprimir.documentoPaciente': 'Documento',
  'periodonto.imprimir.edad': 'Edad',
  'periodonto.imprimir.anios': '{edad} años',
  'periodonto.imprimir.fecha': 'Fecha del examen',
  'periodonto.imprimir.registradoPor': 'Registrado por {usuario} el {fecha}',
  'periodonto.imprimir.kpis.titulo': 'Resumen periodontal',
  'periodonto.imprimir.grafico.titulo': 'Gráfico de las arcadas',
  'periodonto.imprimir.grafico.leyenda':
    'Cada rejilla lleva su cara rotulada: en el maxilar, vestibular arriba y palatino abajo; en la mandíbula, lingual arriba y vestibular abajo. Furca: vacío I · medio II · lleno III; sin lesión no se dibuja. Rejilla de 2 mm, alerta a 4 mm y LAC (línea 0) marcado.',
  'periodonto.imprimir.sitios.titulo': 'Sitios de sondaje',
  'periodonto.imprimir.sitios.texto':
    'Cada celda: PS / MG en milímetros y el NIC derivado (max(0, PS − MG), con MG = 0 si no se registró).',
  'periodonto.imprimir.furcaAbrev':
    'Furca por entrada: V vestibular · MP mesiopalatina · DP distopalatina · L lingual · M mesial · D distal.',
  'periodonto.imprimir.sitios.sinDatos':
    'Ninguna pieza de esta arcada tiene sitios sondeados ni hallazgos.',
  'periodonto.imprimir.sitios.omitidas':
    'No se listan {piezas} piezas sin sondar, sin hallazgos y sin estado que declarar.',
  'periodonto.imprimir.sitioColumna': 'Sitio {numero}',
  'periodonto.imprimir.sitio': 'Sitio',
  'periodonto.imprimir.nic': 'NIC {valor}',
  'periodonto.imprimir.piezaSinSitios': 'Pieza {estado}: sin sitios de sondaje.',
  'periodonto.imprimir.diagnostico.titulo': 'Clasificación firmada',
  'periodonto.imprimir.riesgo.titulo': 'Factores de riesgo',
  'periodonto.imprimir.sugerencia':
    'Clasificación sugerida por el sistema: {sugerencia}. Vale la clasificación firmada por el odontólogo.',
  'periodonto.imprimir.notas': 'Notas del examen: {notas}',
  'periodonto.imprimir.sesion': 'Examen registrado dentro de una sesión clínica.',
  'periodonto.imprimir.leyenda.titulo': 'Leyenda',
  'periodonto.imprimir.pie': 'Documento generado por OdontoCRM',
  'periodonto.imprimir.impreso': 'Impreso el {fecha} por {usuario}',
  'periodonto.imprimir.veces': 'Impresiones: {veces}',
  'periodonto.imprimir.orientacion':
    '{maxilar} y {mandibula}: la cara vestibular se dibuja hacia fuera de la boca; la rejilla es de 2 mm y la línea de alerta, de 4 mm.',
  'periodonto.imprimir.evolucion.titulo': 'Evolución respecto al examen anterior',
  'periodonto.imprimir.evolucion.texto':
    'Comparación entre el examen del {anterior} y el actual del {actual}. Solo se listan los sitios con cambio real, bolsa nueva o bolsa resuelta.',
  'periodonto.imprimir.evolucion.anterior': 'Anterior (PS/MG)',
  'periodonto.imprimir.evolucion.actual': 'Actual (PS/MG)',
  'periodonto.imprimir.evolucion.deltaPs': 'Δ PS',
  'periodonto.imprimir.evolucion.deltaNic': 'Δ NIC',
  'periodonto.imprimir.evolucion.cambio': 'Cambio',
  'periodonto.imprimir.evolucion.bolsaNueva': 'Bolsa nueva',
  'periodonto.imprimir.evolucion.bolsaResuelta': 'Bolsa resuelta',
  'periodonto.imprimir.evolucion.sinCambios':
    'No hay sitios con cambio real ni bolsas nuevas o resueltas en esta comparación.',
  'periodonto.imprimir.evolucion.leyenda':
    'Δ positivo = empeoró (más profundidad o más inserción perdida); Δ negativo = mejoró. Los cambios menores de 2 mm se consideran ruido de sondaje y no se listan.',
  // Etiquetas de las acciones de auditoría del periodontograma (contrato v1.1).
  'auditoria.periodontogram_created': 'Periodontograma abierto',
  'auditoria.periodontogram_updated': 'Periodontograma actualizado',
  'auditoria.periodontogram_finalized': 'Periodontograma finalizado',
  'auditoria.periodontogram_printed': 'Periodontograma impreso',
  'auditoria.periodontogram_discarded': 'Periodontograma descartado',
} as const;

export type TranslationKey = keyof typeof DICCIONARIO;

/**
 * Interpola los parámetros `{nombre}` de una plantilla ya resuelta. Si falta un valor se
 * deja el marcador para que el error se vea. Se exporta porque los **textos del kiosko**
 * personalizados (ADR 0060) también llevan marcadores y tienen que interpolarse igual.
 */
export const interpolar = (plantilla: string, params?: Record<string, string | number>): string => {
  if (!params) return plantilla;

  return plantilla.replace(/\{(\w+)\}/g, (coincidencia, nombre: string) => {
    const valor = params[nombre];
    return valor === undefined ? coincidencia : String(valor);
  });
};

/**
 * Traduce una clave del diccionario. Los parámetros se interpolan con la forma
 * `{nombre}`; si falta un valor se deja el marcador para que el error se vea.
 */
export const t = (key: TranslationKey, params?: Record<string, string | number>): string =>
  interpolar(DICCIONARIO[key], params);

export const ROLE_LABELS: Readonly<Record<Role, string>> = {
  admin: t('rol.admin'),
  secretario: t('rol.secretario'),
  odontologo: t('rol.odontologo'),
  pantalla: t('rol.pantalla'),
};

export const ROLE_DESCRIPTIONS: Readonly<Record<Role, string>> = {
  admin: t('rol.descripcion.admin'),
  secretario: t('rol.descripcion.secretario'),
  odontologo: t('rol.descripcion.odontologo'),
  pantalla: t('rol.descripcion.pantalla'),
};

export const PERMISSION_LABELS: Readonly<Record<Permission, string>> = {
  'users:manage': t('permiso.users:manage'),
  'patients:read': t('permiso.patients:read'),
  'patients:write': t('permiso.patients:write'),
  'patients:edit_sensitive': t('permiso.patients:edit_sensitive'),
  'patients:delete': t('permiso.patients:delete'),
  'scheduling:read': t('permiso.scheduling:read'),
  'scheduling:write': t('permiso.scheduling:write'),
  'scheduling:notify': t('permiso.scheduling:notify'),
  'scheduling:overbook': t('permiso.scheduling:overbook'),
  'scheduling:cancel_policy': t('permiso.scheduling:cancel_policy'),
  'scheduling:manage': t('permiso.scheduling:manage'),
  'screens:manage': t('permiso.screens:manage'),
  'screens:display': t('permiso.screens:display'),
  'clinical:read': t('permiso.clinical:read'),
  'clinical:write': t('permiso.clinical:write'),
  'odontogram:read': t('permiso.odontogram:read'),
  'odontogram:write': t('permiso.odontogram:write'),
  'reports:read': t('permiso.reports:read'),
  'reports:clinical': t('permiso.reports:clinical'),
  'audit:read': t('permiso.audit:read'),
  'billing:read': t('permiso.billing:read'),
  'billing:write': t('permiso.billing:write'),
  'billing:collect': t('permiso.billing:collect'),
  'billing:rates': t('permiso.billing:rates'),
  'billing:void': t('permiso.billing:void'),
  'settings:manage': t('permiso.settings:manage'),
  'licensing:manage': t('permiso.licensing:manage'),
};

const AUDIT_ACTION_LABELS: Readonly<Record<string, string>> = {
  login: t('auditoria.login'),
  login_failed: t('auditoria.login_failed'),
  login_blocked: t('auditoria.login_blocked'),
  logout: t('auditoria.logout'),
  refresh: t('auditoria.refresh'),
  refresh_reuse_detected: t('auditoria.refresh_reuse_detected'),
  session_revoked: t('auditoria.session_revoked'),
  user_created: t('auditoria.user_created'),
  user_updated: t('auditoria.user_updated'),
  user_activated: t('auditoria.user_activated'),
  user_deactivated: t('auditoria.user_deactivated'),
  password_changed: t('auditoria.password_changed'),
  password_reset: t('auditoria.password_reset'),
  dentist_profile_completed: t('auditoria.dentist_profile_completed'),
  dentist_profile_updated: t('auditoria.dentist_profile_updated'),
  clinic_profile_updated: t('auditoria.clinic_profile_updated'),
  clinic_logo_updated: t('auditoria.clinic_logo_updated'),
  brand_updated: t('auditoria.brand_updated'),
  app_settings_updated: t('auditoria.app_settings_updated'),
  channel_settings_updated: t('auditoria.channel_settings_updated'),
  license_activated: t('auditoria.license_activated'),
  license_activation_rejected: t('auditoria.license_activation_rejected'),
  whatsapp_session_paired: t('auditoria.whatsapp_session_paired'),
  whatsapp_session_logged_out: t('auditoria.whatsapp_session_logged_out'),
  whatsapp_session_lost: t('auditoria.whatsapp_session_lost'),
  device_token_created: t('auditoria.device_token_created'),
  device_token_revoked: t('auditoria.device_token_revoked'),
  medical_record_created: t('auditoria.medical_record_created'),
  medical_record_updated: t('auditoria.medical_record_updated'),
  medical_record_signed: t('auditoria.medical_record_signed'),
  medical_record_amended: t('auditoria.medical_record_amended'),
  medical_record_printed: t('auditoria.medical_record_printed'),
  medical_record_consent_accepted: t('auditoria.medical_record_consent_accepted'),
  device_login_failed: t('auditoria.device_login_failed'),
  patient_created: t('auditoria.patient_created'),
  patient_updated: t('auditoria.patient_updated'),
  patient_status_changed: t('auditoria.patient_status_changed'),
  patient_deleted: t('auditoria.patient_deleted'),
  request_created: t('auditoria.request_created'),
  request_cancelled: t('auditoria.request_cancelled'),
  appointment_scheduled: t('auditoria.appointment_scheduled'),
  appointment_rescheduled: t('auditoria.appointment_rescheduled'),
  appointment_cancelled: t('auditoria.appointment_cancelled'),
  appointment_notified: t('auditoria.appointment_notified'),
  appointment_confirmed: t('auditoria.appointment_confirmed'),
  appointment_checked_in: t('auditoria.appointment_checked_in'),
  appointment_called: t('auditoria.appointment_called'),
  appointment_in_consultation: t('auditoria.appointment_in_consultation'),
  appointment_attended: t('auditoria.appointment_attended'),
  appointment_no_show: t('auditoria.appointment_no_show'),
  appointment_overbook_authorized: t('auditoria.appointment_overbook_authorized'),
  day_capacity_changed: t('auditoria.day_capacity_changed'),
  slot_template_changed: t('auditoria.slot_template_changed'),
  clinical_session_created: t('auditoria.clinical_session_created'),
  clinical_session_closed: t('auditoria.clinical_session_closed'),
  clinical_session_amended: t('auditoria.clinical_session_amended'),
  clinical_session_file_uploaded: t('auditoria.clinical_session_file_uploaded'),
  clinical_session_file_removed: t('auditoria.clinical_session_file_removed'),
  prescription_issued: t('auditoria.prescription_issued'),
  prescription_reprinted: t('auditoria.prescription_reprinted'),
  prescription_annulled: t('auditoria.prescription_annulled'),
  dossier_exported: t('auditoria.dossier_exported'),
  tooth_finding_recorded: t('auditoria.tooth_finding_recorded'),
  tooth_finding_updated: t('auditoria.tooth_finding_updated'),
  tooth_finding_removed: t('auditoria.tooth_finding_removed'),
  tooth_finding_superseded: t('auditoria.tooth_finding_superseded'),
  prosthesis_recorded: t('auditoria.prosthesis_recorded'),
  prosthesis_removed: t('auditoria.prosthesis_removed'),
  odontogram_printed: t('auditoria.odontogram_printed'),
  periodontogram_created: t('auditoria.periodontogram_created'),
  periodontogram_updated: t('auditoria.periodontogram_updated'),
  periodontogram_finalized: t('auditoria.periodontogram_finalized'),
  periodontogram_printed: t('auditoria.periodontogram_printed'),
  periodontogram_discarded: t('auditoria.periodontogram_discarded'),
  invoice_issued: t('auditoria.invoice_issued'),
  invoice_printed: t('auditoria.invoice_printed'),
  invoice_voided: t('auditoria.invoice_voided'),
  credit_note_issued: t('auditoria.credit_note_issued'),
  payment_received: t('auditoria.payment_received'),
  payment_printed: t('auditoria.payment_printed'),
  payment_voided: t('auditoria.payment_voided'),
  exchange_rate_set: t('auditoria.exchange_rate_set'),
  catalog_item_changed: t('auditoria.catalog_item_changed'),
  billing_settings_changed: t('auditoria.billing_settings_changed'),
  fiscal_forms_registered: t('auditoria.fiscal_forms_registered'),
  fiscal_form_spoiled: t('auditoria.fiscal_form_spoiled'),
};

/** Etiqueta de una acción de auditoría; si el servidor añade una nueva, se muestra tal cual. */
export const auditActionLabel = (action: string): string => AUDIT_ACTION_LABELS[action] ?? action;

/** Estados de la sesión de WhatsApp (ADR 0073), para insignias y avisos. */
const WHATSAPP_SESSION_LABELS: Readonly<Record<string, TranslationKey>> = {
  desactivado: 'config.canales.whatsapp.estado.desactivado',
  sin_vincular: 'config.canales.whatsapp.estado.sin_vincular',
  esperando_qr: 'config.canales.whatsapp.estado.esperando_qr',
  conectando: 'config.canales.whatsapp.estado.conectando',
  conectado: 'config.canales.whatsapp.estado.conectado',
  reconectando: 'config.canales.whatsapp.estado.reconectando',
  sesion_cerrada: 'config.canales.whatsapp.estado.sesion_cerrada',
  reemplazada: 'config.canales.whatsapp.estado.reemplazada',
  cloud_api: 'config.canales.whatsapp.estado.cloud_api',
};

export const whatsappSessionStateLabel = (estado: string): string => {
  const key = WHATSAPP_SESSION_LABELS[estado];
  return key === undefined ? estado : t(key);
};

/** Comprueba en tiempo de ejecución que un texto del servidor es un rol conocido. */
export const isRole = (value: string): value is Role =>
  (ROLES as readonly string[]).includes(value);

/** Comprueba en tiempo de ejecución que un texto del servidor es un permiso conocido. */
export const isPermission = (value: string): value is Permission =>
  (PERMISSIONS as readonly string[]).includes(value);

/** Acciones de auditoría declaradas en los contratos (para filtros de la Fase 9). */
export const AUDIT_ACTION_CODES = AUDIT_ACTIONS;

/** Etiquetas de los catálogos del paciente (Fase 2). */
export const DOC_TYPE_LABELS: Readonly<Record<DocType, string>> = {
  V: t('pacientes.doc.tipoV'),
  E: t('pacientes.doc.tipoE'),
  P: t('pacientes.doc.tipoP'),
  SC: t('pacientes.doc.tipoSC'),
};

export const SEX_LABELS: Readonly<Record<Sex, string>> = {
  M: t('pacientes.sexo.M'),
  F: t('pacientes.sexo.F'),
  O: t('pacientes.sexo.O'),
};

export const PATIENT_STATUS_LABELS: Readonly<Record<PatientStatus, string>> = {
  en_espera_cita: t('pacientes.estado.en_espera_cita'),
  activo: t('pacientes.estado.activo'),
  inactivo: t('pacientes.estado.inactivo'),
};

export const PATIENT_FILE_KIND_LABELS: Readonly<Record<PatientFileKind, string>> = {
  radiografia: t('pacientes.adjuntos.tipo.radiografia'),
  foto: t('pacientes.adjuntos.tipo.foto'),
  pdf: t('pacientes.adjuntos.tipo.pdf'),
  consentimiento: t('pacientes.adjuntos.tipo.consentimiento'),
  laboratorio: t('pacientes.adjuntos.tipo.laboratorio'),
  otro: t('pacientes.adjuntos.tipo.otro'),
};

/** Etiqueta de un campo del paciente; el índice incluye los que no son sensibles. */
export const PATIENT_FIELD_LABELS: Readonly<Record<string, string>> = {
  docNumber: t('pacientes.campo.docNumber'),
  docType: t('pacientes.campo.docType'),
  fullName: t('pacientes.campo.fullName'),
  birthDate: t('pacientes.campo.birthDate'),
  sex: t('pacientes.campo.sex'),
  phone: t('pacientes.campo.phone'),
  phoneAlt: t('pacientes.campo.phoneAlt'),
  email: t('pacientes.campo.email'),
  address: t('pacientes.campo.address'),
  occupation: t('pacientes.campo.occupation'),
  notes: t('pacientes.campo.notes'),
  status: t('pacientes.campo.status'),
  guardian: t('pacientes.campo.guardian'),
};

/** Etiquetas de la agenda (Fase 3). */
export const APPOINTMENT_STATUS_LABELS: Readonly<Record<AppointmentStatus, string>> = {
  en_espera_cita: t('programacion.estado.en_espera_cita'),
  programada: t('programacion.estado.programada'),
  notificada: t('programacion.estado.notificada'),
  confirmada: t('programacion.estado.confirmada'),
  en_sala_espera: t('programacion.estado.en_sala_espera'),
  llamado: t('programacion.estado.llamado'),
  en_consulta: t('programacion.estado.en_consulta'),
  atendido: t('programacion.estado.atendido'),
  no_asistio: t('programacion.estado.no_asistio'),
  cancelada: t('programacion.estado.cancelada'),
  reprogramada: t('programacion.estado.reprogramada'),
};

export const CHANNEL_LABELS: Readonly<Record<Channel, string>> = {
  telegram: t('programacion.canal.telegram'),
  whatsapp: t('programacion.canal.whatsapp'),
  registro: t('programacion.canal.registro'),
  telefono: t('programacion.canal.telefono'),
  presencial: t('programacion.canal.presencial'),
};

export const CAPACITY_SOURCE_LABELS: Readonly<Record<CapacitySource, string>> = {
  plantilla: t('programacion.cupo.fuente.plantilla'),
  sin_turnos: t('programacion.cupo.fuente.sin_turnos'),
};

export const SLOT_STATE_LABELS: Readonly<Record<SlotState, string>> = {
  libre: t('programacion.franja.libre'),
  ocupada: t('programacion.franja.ocupada'),
  fuera_de_jornada: t('programacion.franja.fuera_de_jornada'),
};

export const SLOT_KIND_LABELS: Readonly<Record<SlotKind, string>> = {
  franja: t('programacion.franja.tipo.franja'),
  manual: t('programacion.franja.tipo.manual'),
};

/* ── Notificaciones (Fase 4) ───────────────────────────────────────────────── */

/** Estado de un envío del bot. */
export const NOTIFICATION_STATUS_LABELS: Readonly<Record<NotificationStatus, string>> = {
  queued: t('notificaciones.estado.queued'),
  sending: t('notificaciones.estado.sending'),
  sent: t('notificaciones.estado.sent'),
  failed: t('notificaciones.estado.failed'),
  skipped_no_channel: t('notificaciones.estado.skipped_no_channel'),
};

/** Variante de `Badge` por estado del envío. */
export const NOTIFICATION_STATUS_VARIANTS: Readonly<
  Record<NotificationStatus, 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info'>
> = {
  queued: 'neutral',
  sending: 'primary',
  sent: 'success',
  failed: 'danger',
  skipped_no_channel: 'warning',
};

/** Estados del asistente del bot que no son un paso del guion. */
export const BOT_EXTRA_STATE_LABELS: Readonly<Record<'inicio' | 'listo', string>> = {
  inicio: t('notificaciones.conversaciones.estado.inicio'),
  listo: t('notificaciones.conversaciones.estado.listo'),
};

/**
 * Paso del asistente tal como lo muestra la bandeja. Se escribe el mapa entero
 * (y no un índice sobre `BOT_STEP_LABELS`) para que el contrato pueda añadir
 * estados sin romper esta traducción en silencio.
 */
const BOT_STATE_LABELS: Readonly<Record<BotConversationState, string>> = {
  inicio: t('notificaciones.conversaciones.estado.inicio'),
  nombre: BOT_STEP_LABELS.nombre,
  documento: BOT_STEP_LABELS.documento,
  telefono: BOT_STEP_LABELS.telefono,
  nacimiento: BOT_STEP_LABELS.nacimiento,
  sexo: BOT_STEP_LABELS.sexo,
  motivo: BOT_STEP_LABELS.motivo,
  confirmacion: BOT_STEP_LABELS.confirmacion,
  representante: t('notificaciones.conversaciones.estado.representante'),
  // Estados nuevos de la v1.2: se nombran aunque no sean un dato que se pida.
  verificar_identidad: t('notificaciones.conversaciones.estado.verificarIdentidad'),
  corregir_menu: t('notificaciones.conversaciones.estado.corregirMenu'),
  confirmar_desvinculacion: t('notificaciones.conversaciones.estado.confirmarDesvinculacion'),
  // v1.2.2: el bot pregunta si posponer o cancelar la cita definitivamente.
  elegir_accion_cita: t('notificaciones.conversaciones.estado.elegirAccionCita'),
  esperando_confirmacion: t('notificaciones.conversaciones.estado.esperando', {
    paso: BOT_STEP_LABELS.confirmacion,
  }),
  listo: t('notificaciones.conversaciones.estado.listo'),
};

export const botStateLabel = (state: BotConversationState): string => BOT_STATE_LABELS[state];

/**
 * Nombre legible de una plantilla. El registro de un envío trae la clave como
 * texto libre, así que si el servicio añade una plantilla nueva se muestra una
 * versión legible de la clave en vez de la clave cruda.
 */
const NOMBRES_PLANTILLA: Readonly<Record<string, string>> = {
  bienvenida: t('notificaciones.plantilla.bienvenida'),
  ayuda: t('notificaciones.plantilla.ayuda'),
  pedir_nombre: t('notificaciones.plantilla.pedir_nombre'),
  pedir_documento: t('notificaciones.plantilla.pedir_documento'),
  pedir_telefono: t('notificaciones.plantilla.pedir_telefono'),
  pedir_nacimiento: t('notificaciones.plantilla.pedir_nacimiento'),
  pedir_sexo: t('notificaciones.plantilla.pedir_sexo'),
  pedir_motivo: t('notificaciones.plantilla.pedir_motivo'),
  confirmar: t('notificaciones.plantilla.confirmar'),
  documento_duplicado: t('notificaciones.plantilla.documento_duplicado'),
  solicitud_recibida: t('notificaciones.plantilla.solicitud_recibida'),
  cita_confirmada: t('notificaciones.plantilla.cita_confirmada'),
  cita_reprogramada: t('notificaciones.plantilla.cita_reprogramada'),
  cita_cancelada: t('notificaciones.plantilla.cita_cancelada'),
  cita_confirmada_paciente: t('notificaciones.plantilla.cita_confirmada_paciente'),
  cita_cancelada_paciente: t('notificaciones.plantilla.cita_cancelada_paciente'),
  cita_pospuesta_paciente: t('notificaciones.plantilla.cita_pospuesta_paciente'),
  cita_posponer_o_cancelar: t('notificaciones.plantilla.cita_posponer_o_cancelar'),
  confirmar_anular_solicitud: t('notificaciones.plantilla.confirmar_anular_solicitud'),
  solicitud_anulada_paciente: t('notificaciones.plantilla.solicitud_anulada_paciente'),
  cita_no_cancelable: t('notificaciones.plantilla.cita_no_cancelable'),
  cita_cancelacion_fuera_de_plazo: t('notificaciones.plantilla.cita_cancelacion_fuera_de_plazo'),
  sin_citas: t('notificaciones.plantilla.sin_citas'),
  estado_solicitud: t('notificaciones.plantilla.estado_solicitud'),
  manual_pendiente: t('notificaciones.plantilla.manual_pendiente'),
  servicio_no_disponible: t('notificaciones.plantilla.servicio_no_disponible'),
};

export const templateName = (key: string): string => {
  const conocido = NOMBRES_PLANTILLA[key];
  if (conocido !== undefined) return conocido;
  const legible = key.replace(/[_-]+/g, ' ').trim();
  return legible.length === 0
    ? key
    : legible.charAt(0).toLocaleUpperCase('es-VE') + legible.slice(1);
};

/** Comprueba en tiempo de ejecución que un texto del servidor es un estado conocido. */
export const isAppointmentStatus = (value: string): value is AppointmentStatus =>
  (APPOINTMENT_STATUSES as readonly string[]).includes(value);

/** Comprueba que un texto del servidor es un canal conocido. */
export const isChannel = (value: string): value is Channel =>
  (CHANNELS as readonly string[]).includes(value);
