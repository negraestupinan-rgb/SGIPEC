bash

cat > /home/claude/build_primereact.js << 'EOF'
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType,
  ShadingType, VerticalAlign, LevelFormat, PageBreak,
} = require('docx');
const fs = require('fs');

// Paleta de colores
const C = {
  azul: '003366', azulM: '1F5C99', azulTH: '1F3864', azulB: 'E3F2FD',
  blanco: 'FFFFFF', negro: '1A1A1A', grisT: '555555', grisF: 'F2F5F9',
  verde: '2E7D32', verdeB: 'E8F5E9', rojo: 'C62828', rojoB: 'FFEBEE',
  ambar: '7B4F00', ambarB: 'FFF8E1', morado: '6A0DAD', moradoB: 'F3E5F5',
  cyan: '00695C', cyanB: 'E0F7FA', gris2: 'EEEEEE',
};

const bd = { style: BorderStyle.SINGLE, size: 1, color: 'AABDD4' };
const borders = { top: bd, bottom: bd, left: bd, right: bd };
const nb = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noBorders = { top: nb, bottom: nb, left: nb, right: nb };
const rowBg = i => i % 2 === 0 ? C.blanco : C.grisF;

// Helpers
const sp = (n=120) => new Paragraph({ spacing: { after: n }, children: [] });

const run = (t, opts={}) => new TextRun({
  text: t, font: 'Arial', size: opts.size || 22,
  bold: opts.bold || false, italics: opts.italics || false,
  color: opts.color || C.negro,
});

const H1 = t => new Paragraph({
  heading: HeadingLevel.HEADING_1,
  spacing: { before: 360, after: 160 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: C.azulM, space: 4 } },
  children: [run(t, { size: 26, bold: true, color: C.azul })],
});

const H2 = t => new Paragraph({
  heading: HeadingLevel.HEADING_2,
  spacing: { before: 240, after: 120 },
  children: [run(t, { size: 24, bold: true, color: C.azulM })],
});

const pj = (t, opts={}) => new Paragraph({
  spacing: { after: 140, line: 280 },
  alignment: opts.c ? AlignmentType.CENTER : AlignmentType.JUSTIFIED,
  children: [run(t, opts)],
});

const bul = t => new Paragraph({
  numbering: { reference: 'bul', level: 0 },
  spacing: { after: 80, line: 270 },
  children: [run(t)],
});

const num = t => new Paragraph({
  numbering: { reference: 'num', level: 0 },
  spacing: { after: 90, line: 270 },
  children: [run(t)],
});

const TH = (t, w) => new TableCell({
  borders, width: { size: w, type: WidthType.DXA },
  shading: { fill: C.azulTH, type: ShadingType.CLEAR },
  margins: { top: 90, bottom: 90, left: 130, right: 130 },
  verticalAlign: VerticalAlign.CENTER,
  children: [new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [run(t, { size: 20, bold: true, color: C.blanco })],
  })],
});

const TD = (t, w, opts={}) => new TableCell({
  borders, width: { size: w, type: WidthType.DXA },
  shading: { fill: opts.bg || C.blanco, type: ShadingType.CLEAR },
  margins: { top: 80, bottom: 80, left: 130, right: 130 },
  verticalAlign: VerticalAlign.CENTER,
  children: [new Paragraph({
    alignment: opts.c ? AlignmentType.CENTER : AlignmentType.LEFT,
    children: [run(t, { size: 20, bold: opts.bold || false,
      italics: opts.it || false, color: opts.color || C.negro })],
  })],
});

// Celda de encabezado de tarjeta (sin borde inferior)
const hdrCell = (t, hc) => new TableCell({
  borders: {
    top: { style: BorderStyle.SINGLE, size: 3, color: hc },
    bottom: nb, left: { style: BorderStyle.SINGLE, size: 14, color: hc },
    right: { style: BorderStyle.SINGLE, size: 3, color: hc },
  },
  shading: { fill: hc, type: ShadingType.CLEAR },
  margins: { top: 100, bottom: 100, left: 180, right: 160 },
  width: { size: 9360, type: WidthType.DXA },
  children: [new Paragraph({
    children: [run(t, { size: 23, bold: true, color: C.blanco })],
  })],
});

// Celda de cuerpo de tarjeta (con borde izquierdo de color)
const bodyCell = (label, body, hc, bc, isLast) => new TableCell({
  borders: {
    top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
    bottom: isLast ? { style: BorderStyle.SINGLE, size: 3, color: hc } : nb,
    left: { style: BorderStyle.SINGLE, size: 14, color: hc },
    right: { style: BorderStyle.SINGLE, size: 3, color: hc },
  },
  shading: { fill: bc, type: ShadingType.CLEAR },
  margins: { top: 90, bottom: 90, left: 180, right: 180 },
  width: { size: 9360, type: WidthType.DXA },
  children: [
    new Paragraph({
      spacing: { after: 50 },
      children: [run(label, { size: 19, bold: true, color: hc })],
    }),
    new Paragraph({
      spacing: { after: 0, line: 268 },
      children: [run(body, { size: 20 })],
    }),
  ],
});

// Función que crea la tarjeta de un componente
function tarjeta(num, nombre, icono, modulo, desc, just, uso, props, hc, bc) {
  return [
    new Table({
      width: { size: 9360, type: WidthType.DXA },
      columnWidths: [9360],
      rows: [
        new TableRow({ children: [hdrCell(icono + '  ' + num + '. ' + nombre + '  ·  ' + modulo, hc)] }),
        new TableRow({ children: [bodyCell('Descripción del componente', desc, hc, bc, false)] }),
        new TableRow({ children: [bodyCell('Justificación técnica para el SGIPEC', just, hc, C.blanco, false)] }),
        new TableRow({ children: [bodyCell('Uso específico en el proyecto', uso, hc, bc, false)] }),
        new TableRow({ children: [bodyCell('Propiedades clave a utilizar', props, hc, C.blanco, true)] }),
      ],
    }),
    sp(160),
  ];
}

// ══════════════════ PORTADA ══════════════════
const portada = [
  sp(480),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 },
    children: [run('COMPONENTES FRONT-END CON PRIMEREACT', { size: 30, bold: true, color: C.azul })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 },
    children: [run('PARA EL DESARROLLO DEL PROYECTO SGIPEC', { size: 26, bold: true, color: C.azulM })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 },
    children: [run('Sistema de Gestión de Ingresos de Proveedores en Establecimiento Carcelario',
      { size: 22, italics: true, color: C.grisT })] }),
  sp(140),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 },
    children: [run('PRESENTADO POR', { size: 22, bold: true })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 180 },
    children: [run('HEYDI ESTUPIÑAN ESTUPIÑÁN', { size: 24, bold: true, color: C.azul })] }),
  sp(80),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 },
    children: [run('SERVICIO NACIONAL DE APRENDIZAJE SENA', { size: 22, bold: true })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 },
    children: [run('ANÁLISIS Y DESARROLLO DE SOFTWARE ADSO', { size: 22 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 },
    children: [run('FICHA: 3186650', { size: 22 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 },
    children: [run('COLOMBIA — 2026', { size: 22 })] }),
];

// ══════════════════ INTRODUCCIÓN ══════════════════
const intro = [
  H1('INTRODUCCIÓN'),
  pj('El presente documento describe los componentes de la biblioteca PrimeReact que seleccioné para construir la interfaz de usuario del Sistema de Gestión de Ingresos de Proveedores en Establecimiento Carcelario (SGIPEC). PrimeReact es una biblioteca de componentes UI de código abierto, desarrollada por PrimeTek, que ofrece más de 90 componentes listos para producción con soporte de accesibilidad WCAG 2.1, temas personalizables y documentación disponible en https://primereact.org.'),
  sp(),
  pj('El SGIPEC digitaliza y controla el proceso de ingreso de proveedores externos a una institución carcelaria. La interfaz debe ser clara, segura y eficiente para tres roles: Administrador, Guardia de Control y Operador de Ingresos. Cada actor interactúa con módulos distintos: gestión de solicitudes, aprobación de ingresos, historial, administración de proveedores y notificaciones.'),
  sp(),
  pj('Para cada módulo del SGIPEC identifiqué el componente PrimeReact más adecuado, justificando su selección en función de las características del sistema, la experiencia de usuario requerida y los principios de diseño institucional que aplico en el proyecto. Todos los componentes seleccionados son gratuitos bajo licencia MIT.'),
];

// ══════════════════ OBJETIVO ══════════════════
const objetivo = [
  H1('OBJETIVO'),
  H2('Objetivo General'),
  pj('Identificar, describir y justificar técnicamente los componentes de PrimeReact que se utilizarán en el front-end del proyecto SGIPEC, estableciendo para cada uno su función específica dentro del sistema, las propiedades que se configurarán y su aporte a la experiencia de usuario del módulo de gestión de ingresos de proveedores al establecimiento carcelario.'),
  sp(),
  H2('Objetivos Específicos'),
  num('Seleccionar los componentes PrimeReact más adecuados para cada módulo del SGIPEC considerando los requerimientos de las historias de usuario.'),
  num('Justificar técnicamente cada componente en función de las características institucionales, roles de usuario, volumen de datos y requisitos de seguridad del SGIPEC.'),
  num('Documentar las propiedades y configuraciones específicas que se aplicarán en el código de cada componente.'),
  num('Evidenciar la coherencia entre los componentes PrimeReact seleccionados y la arquitectura React 18 con la que se construye el módulo SGIPEC.'),
];

// ══════════════════ CONTEXTO ══════════════════
const contexto = [
  H1('JUSTIFICACIÓN DE PRIMEREACT PARA EL SGIPEC'),
  pj('Antes de describir los componentes individuales, presento las razones técnicas por las que seleccioné PrimeReact frente a otras alternativas como Material UI, Ant Design o Chakra UI.'),
  sp(),
  new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [2400, 6960],
    rows: [
      new TableRow({ children: [TH('Criterio', 2400), TH('Justificación para el SGIPEC', 6960)] }),
      ...([
        ['Accesibilidad WCAG 2.1', 'PrimeReact implementa roles ARIA y navegación por teclado en todos sus componentes, cumpliendo las pautas que exige el SGIPEC por ser un sistema institucional de uso oficial.'],
        ['Componentes especializados', 'Ofrece DataTable con filtros avanzados, Dialog para formularios modales y Timeline para historial de ingresos — exactamente lo que necesita el SGIPEC.'],
        ['Licencia MIT gratuita', 'Al ser un proyecto formativo SENA, el costo cero de PrimeReact es fundamental. Todos los componentes están disponibles sin costo bajo licencia MIT.'],
        ['Temas institucionales', 'PrimeReact incluye el tema Lara Light Blue que se ajusta a la imagen institucional del SGIPEC con colores azul oscuro y gris.'],
        ['Compatibilidad React 18', 'PrimeReact 10.x es totalmente compatible con React 18 y soporta Concurrent Features que mejoran el rendimiento al renderizar listas de solicitudes.'],
        ['Documentación completa', 'La documentación en primereact.org incluye demos interactivos y API completa, lo que acelera el desarrollo del proyecto.'],
      ]).map(([k, v], i) => new TableRow({ children: [
        TD(k, 2400, { bold: true, bg: rowBg(i) }),
        TD(v, 6960, { bg: rowBg(i) }),
      ]})),
    ],
  }),
  sp(),
  pj('Comando de instalación en el proyecto SGIPEC:', { bold: true }),
  new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [9360],
    rows: [new TableRow({ children: [new TableCell({
      borders: {
        top: { style: BorderStyle.SINGLE, size: 2, color: '3C5A8A' },
        bottom: { style: BorderStyle.SINGLE, size: 2, color: '3C5A8A' },
        left: { style: BorderStyle.SINGLE, size: 14, color: C.azulM },
        right: { style: BorderStyle.SINGLE, size: 2, color: '3C5A8A' },
      },
      shading: { fill: '1E2A3A', type: ShadingType.CLEAR },
      margins: { top: 120, bottom: 120, left: 200, right: 120 },
      width: { size: 9360, type: WidthType.DXA },
      children: [
        new Paragraph({ spacing: { after: 0, line: 240 }, children: [new TextRun({ text: '# Instalar PrimeReact en el proyecto SGIPEC', font: 'Courier New', size: 19, color: '6A9955' })] }),
        new Paragraph({ spacing: { after: 0, line: 240 }, children: [new TextRun({ text: 'npm install primereact primeicons primeflex', font: 'Courier New', size: 19, color: 'DCDCAA' })] }),
        new Paragraph({ spacing: { after: 0, line: 240 }, children: [new TextRun({ text: '', font: 'Courier New', size: 19, color: 'D4D4D4' })] }),
        new Paragraph({ spacing: { after: 0, line: 240 }, children: [new TextRun({ text: '# Importar estilos en el archivo principal (main.jsx):', font: 'Courier New', size: 19, color: '6A9955' })] }),
        new Paragraph({ spacing: { after: 0, line: 240 }, children: [new TextRun({ text: 'import "primereact/resources/themes/lara-light-blue/theme.css";', font: 'Courier New', size: 19, color: 'CE9178' })] }),
        new Paragraph({ spacing: { after: 0, line: 240 }, children: [new TextRun({ text: 'import "primereact/resources/primereact.min.css";', font: 'Courier New', size: 19, color: 'CE9178' })] }),
        new Paragraph({ spacing: { after: 0, line: 240 }, children: [new TextRun({ text: 'import "primeicons/primeicons.css";', font: 'Courier New', size: 19, color: 'CE9178' })] }),
      ],
    })]})],
  }),
];

// ══════════════════ SECCIÓN COMPONENTES ══════════════════
const seccionTitulo = [
  H1('COMPONENTES PRIMEREACT PARA EL SGIPEC'),
  pj('A continuación se describe cada componente PrimeReact seleccionado con su descripción técnica, justificación en el contexto del SGIPEC, uso específico y propiedades a configurar.'),
  sp(),
];

// Datos de los 15 componentes
const compData = [
  {
    n: 1, nombre: 'DataTable', icono: 'DataTable', modulo: 'primereact/datatable',
    hc: C.azulM, bc: C.azulB,
    desc: 'Componente de tabla de datos de PrimeReact con filtrado por columnas, ordenamiento, paginación automática, selección de filas, exportación a CSV, scroll virtual para grandes volúmenes y plantillas personalizadas en cada celda. Es el componente más completo de la biblioteca para sistemas de gestión de información.',
    just: 'El módulo central del SGIPEC es la tabla de solicitudes de ingreso con potencialmente cientos de registros diarios. DataTable reemplaza la tabla HTML manual del componente Solicitudes.jsx y aporta filtros por estado, ordenamiento por fecha y paginación automática sin código adicional. El scroll virtual mejora el rendimiento al mostrar el historial completo de ingresos del establecimiento.',
    uso: 'Tabla principal de solicitudes de ingreso con columnas: visitante, proveedor, fecha, estado (con Tag de color) y acciones. También en Historial.jsx para registros de entradas/salidas, y en Proveedores.jsx para la lista de proveedores autorizados con sus estados.',
    props: 'value={solicitudes}, paginator, rows={10}, filters, filterDisplay="row", sortField="fecha_ingreso", sortOrder={-1}, responsiveLayout="scroll", emptyMessage="No hay solicitudes registradas", scrollable, scrollHeight="420px", loading={cargando}',
  },
  {
    n: 2, nombre: 'Dialog', icono: 'Dialog', modulo: 'primereact/dialog',
    hc: C.verde, bc: C.verdeB,
    desc: 'Componente de ventana modal de PrimeReact. Muestra formularios, confirmaciones o detalles en una capa sobre el contenido principal. Soporta encabezado personalizable, pie de botones, cierre con Escape, cierre al hacer clic fuera, modo maximizable y gestión automática del foco para accesibilidad WCAG 2.1.',
    just: 'En el SGIPEC todos los formularios de registro y edición deben abrirse sin navegar a otra página para no perder el contexto de la tabla activa. Dialog reemplaza el ModalSolicitud.jsx manual y aporta manejo automático del foco, cierre con Escape y soporte para formularios de múltiples secciones. Es fundamental para el flujo de aprobación donde el guardia confirma la acción sin salir de la vista de solicitudes.',
    uso: 'Formulario de nueva solicitud de ingreso, diálogo de edición de solicitud existente, modal de detalle en modo solo lectura, y formulario de registro de nuevo proveedor autorizado.',
    props: 'visible={modalVisible}, onHide={() => setModalVisible(false)}, header="Nueva solicitud de ingreso", footer={footerBotones}, style={{ width: "520px" }}, modal, dismissableMask, closable, maximizable, className="sgipec-dialog"',
  },
  {
    n: 3, nombre: 'Button', icono: 'Button', modulo: 'primereact/button',
    hc: C.cyan, bc: C.cyanB,
    desc: 'Componente de botón de PrimeReact con íconos PrimeIcons integrados, estados de carga (loading spinner), severidades semánticas (success, warning, danger, info), variantes (outlined, text, raised), tamaños configurables y roles ARIA automáticos. Va mucho más allá de un botón HTML estándar.',
    just: 'En el SGIPEC los botones tienen semántica de seguridad: aprobar un ingreso es una acción success (verde), rechazarlo es danger (rojo). Button implementa estas severidades nativamente. El estado loading es crítico cuando el botón "Registrar solicitud" espera respuesta del servidor Node.js, evitando dobles envíos del formulario.',
    uso: 'Botón "Nueva solicitud" (primary, icon pi-plus), botón "Aprobar" en tabla (success, icon pi-check), botón "Rechazar" (danger, icon pi-times), botón "Guardar" con estado loading, botones de acción "Ver detalle" (info, outlined) y botones de navegación del módulo.',
    props: 'label="Aprobar ingreso", icon="pi pi-check", severity="success", onClick={aprobarSolicitud}, loading={procesando}, disabled={!puedeAprobar}, size="small", raised, tooltip="Aprobar solicitud de ingreso", tooltipOptions={{ position: "top" }}',
  },
  {
    n: 4, nombre: 'InputText', icono: 'InputText', modulo: 'primereact/inputtext',
    hc: C.ambar, bc: C.ambarB,
    desc: 'Campo de texto de PrimeReact integrado con el sistema de temas. Soporta estados de error con clase p-invalid, tamaños configurables, modo de solo lectura, filtro de caracteres por expresión regular y compatibilidad con FloatLabel para etiquetas flotantes sobre el campo.',
    just: 'Los formularios del SGIPEC requieren campos de texto validados: nombre del visitante, número de documento, empresa del proveedor y motivo del ingreso. InputText aplica la clase p-invalid automáticamente al detectar error, mostrando el borde rojo sin CSS adicional. Esto es fundamental en el formulario de solicitud donde el guardia debe verificar que todos los datos están completos antes de registrar el ingreso.',
    uso: 'Campo de nombre del visitante, número de documento (con validación de formato), barra de búsqueda en tiempo real de la tabla de solicitudes, nombre y empresa del proveedor en el formulario de registro, y campo de observaciones al rechazar una solicitud.',
    props: 'value={visitante}, onChange={(e) => setVisitante(e.target.value)}, className={errores.visitante ? "p-invalid" : ""}, placeholder="Nombre completo del visitante", maxLength={100}, aria-label="Nombre del visitante", keyfilter="alpha"',
  },
  {
    n: 5, nombre: 'Dropdown', icono: 'Dropdown', modulo: 'primereact/dropdown',
    hc: C.morado, bc: C.moradoB,
    desc: 'Componente de lista desplegable de PrimeReact con búsqueda integrada por filtro de texto, agrupación de opciones, plantillas de ítem personalizables, carga dinámica de opciones y soporte completo para accesibilidad con navegación por teclado.',
    just: 'El selector de proveedor es el campo más crítico del formulario de solicitud: solo deben aparecer los proveedores activos y autorizados. El Dropdown con filtro integrado permite al operador buscar el proveedor por nombre sin scroll manual en listas largas. La plantilla de ítem personalizada permite mostrar NIT junto a la razón social para identificar correctamente al proveedor sin ambigüedades.',
    uso: 'Selector de proveedor autorizado en el formulario de nueva solicitud (con filtro por nombre), selector de tipo de documento (CC/Pasaporte/CE), selector de estado para filtrar solicitudes en la tabla (Pendiente/Aprobado/Rechazado), y selector de rol en gestión de usuarios.',
    props: 'value={proveedorSel}, onChange={(e) => setProveedor(e.value)}, options={proveedoresActivos}, optionLabel="razon_social", optionValue="id_proveedor", filter, filterPlaceholder="Buscar proveedor...", placeholder="Seleccione proveedor", showClear, className={errores.proveedor ? "p-invalid" : ""}',
  },
  {
    n: 6, nombre: 'Calendar', icono: 'Calendar', modulo: 'primereact/calendar',
    hc: C.rojo, bc: C.rojoB,
    desc: 'Selector de fecha y hora de PrimeReact con selección individual o por rango, validación de fechas mínimas y máximas, localización en español, modos popup e inline, múltiples formatos y navegación completa por teclado.',
    just: 'El SGIPEC maneja fechas de seguridad críticas: la fecha de ingreso programada no puede ser anterior al día actual. Calendar con minDate=hoy previene automáticamente el registro de fechas pasadas sin validación manual adicional. La localización en español garantiza que meses y días se muestren en el idioma del personal del establecimiento carcelario.',
    uso: 'Selector de fecha programada de ingreso en el formulario de solicitud (con minDate configurado en la fecha actual), selector de hora de ingreso en modo timeOnly, filtro del historial de ingresos por rango de fechas, y selector de fechas en los reportes de actividad del establecimiento.',
    props: 'value={fechaIngreso}, onChange={(e) => setFechaIngreso(e.value)}, minDate={new Date()}, dateFormat="dd/mm/yy", locale="es", showIcon, placeholder="DD/MM/AAAA", className={errores.fecha ? "p-invalid" : ""}, showButtonBar, readOnlyInput',
  },
  {
    n: 7, nombre: 'Tag / Badge', icono: 'Tag', modulo: 'primereact/tag  |  primereact/badge',
    hc: C.ambar, bc: C.ambarB,
    desc: 'Tag muestra etiquetas de estado con colores semánticos predefinidos: success (verde), warning (amarillo), danger (rojo) e info (azul). Badge muestra contadores numéricos sobre otros elementos de la interfaz. Ambos soportan íconos integrados y son accesibles por defecto.',
    just: 'En el SGIPEC el estado de cada solicitud —Pendiente, Aprobado, Rechazado, Vencido— debe identificarse de un vistazo, ya que el guardia de control procesa múltiples ingresos en poco tiempo. Tag con las severidades warning/success/danger/secondary proporciona los colores exactos con el contraste necesario para WCAG 2.1. Badge se usa para el contador de pendientes en la barra de navegación.',
    uso: 'Columna Estado de la tabla de solicitudes mostrando Pendiente (warning), Aprobado (success), Rechazado (danger) y Vencido (secondary). Badge sobre el ítem "Solicitudes" en el sidebar con el número de solicitudes pendientes de revisión.',
    props: '<Tag value="Pendiente" severity="warning" icon="pi pi-clock" /> | <Tag value="Aprobado" severity="success" icon="pi pi-check" /> | <Tag value="Rechazado" severity="danger" icon="pi pi-times" /> | <Badge value={pendientes} severity="warning" className="sidebar-badge" />',
  },
  {
    n: 8, nombre: 'Toast', icono: 'Toast', modulo: 'primereact/toast',
    hc: C.verde, bc: C.verdeB,
    desc: 'Componente de notificaciones temporales flotantes con severidades semánticas (success, info, warn, error), tiempo de vida configurable, posición personalizable, posibilidad de apilar múltiples mensajes y cierre manual. Se controla mediante useRef y el método show().',
    just: 'Cada acción del guardia en el SGIPEC debe tener confirmación visual inmediata: cuando se registra una solicitud, se aprueba un ingreso o se desactiva un proveedor, el usuario necesita saber que la operación fue exitosa sin que se cierre el formulario activo. Toast reemplaza el componente Toast.jsx manual y aporta animaciones profesionales, apilamiento de mensajes y desaparición automática configurable por tipo.',
    uso: 'Confirmación del registro exitoso de nueva solicitud (success, 3 segundos), notificación de aprobación o rechazo (success / warn), errores de comunicación con el servidor Node.js (error, sin cierre automático), e informar al administrador cuando se activa o desactiva un proveedor (info).',
    props: 'const toast = useRef(null); | toast.current.show({ severity: "success", summary: "Solicitud registrada", detail: "La solicitud de Juan Pérez quedó en estado Pendiente.", life: 3000 }); | <Toast ref={toast} position="bottom-right" />',
  },
  {
    n: 9, nombre: 'ConfirmDialog', icono: 'ConfirmDialog', modulo: 'primereact/confirmdialog',
    hc: C.rojo, bc: C.rojoB,
    desc: 'Diálogo de confirmación de PrimeReact con mensaje, icono de advertencia y dos botones (Aceptar/Cancelar) con callbacks configurables. Implementa el patrón de confirmación antes de acciones irreversibles. Se controla con la función confirmDialog() sin gestionar estado adicional.',
    just: 'En el SGIPEC rechazar una solicitud de ingreso tiene consecuencias de seguridad: el proveedor no podrá ingresar al establecimiento. Esta acción requiere confirmación explícita del guardia antes de ejecutarse. ConfirmDialog elimina la necesidad de implementar un diálogo de confirmación manual con estado propio y garantiza que el usuario leyó el mensaje de advertencia antes de confirmar.',
    uso: 'Confirmación antes de rechazar una solicitud (con mensaje sobre las consecuencias de seguridad), confirmación antes de desactivar un proveedor del sistema, confirmación antes de marcar una solicitud como vencida, y antes de eliminar un registro del historial (solo Administrador).',
    props: 'confirmDialog({ message: "¿Rechazar esta solicitud? El proveedor no podrá ingresar.", header: "Confirmar rechazo", icon: "pi pi-exclamation-triangle", acceptClassName: "p-button-danger", acceptLabel: "Rechazar", rejectLabel: "Cancelar", accept: () => rechazar(id) }); | <ConfirmDialog />',
  },
  {
    n: 10, nombre: 'PanelMenu', icono: 'PanelMenu', modulo: 'primereact/panelmenu',
    hc: C.azulM, bc: C.azulB,
    desc: 'Menú lateral con paneles expandibles de PrimeReact. Permite organizar la navegación en grupos con subítems, íconos PrimeIcons, estados de selección activos, animaciones de expansión y soporte para navegación con teclado. Ideal para construir el sidebar de navegación de sistemas con múltiples módulos.',
    just: 'El SGIPEC tiene cinco módulos y la navegación debe reflejar el rol activo: el Guardia de Control no accede a la gestión de usuarios, el Operador no ve el historial completo. PanelMenu permite filtrar los ítems según el rol sin renderizar rutas no autorizadas, mantiene el estado del ítem activo y agrupa los módulos jerárquicamente en el sidebar.',
    uso: 'Barra lateral de navegación del SGIPEC con ítems para Dashboard, Solicitudes de Ingreso (con Badge de pendientes), Gestión de Proveedores, Historial de Ingresos y Notificaciones. Los ítems visibles se filtran según el rol activo.',
    props: 'model={itemsNav.filter(i => rolesPermitidos[rolActivo].includes(i.key))}, style={{ width: "220px", border: "none" }}, multiple={false} | Item: { key: "solicitudes", label: "Solicitudes", icon: "pi pi-file", badge: cantPendientes, command: () => setVista("solicitudes") }',
  },
  {
    n: 11, nombre: 'Timeline', icono: 'Timeline', modulo: 'primereact/timeline',
    hc: C.cyan, bc: C.cyanB,
    desc: 'Componente de línea de tiempo de PrimeReact para visualizar eventos en orden cronológico. Soporta marcadores personalizables, contenido a izquierda o derecha, modo horizontal o vertical, y plantillas completamente personalizadas para cada evento. Ideal para mostrar el ciclo de vida de un proceso.',
    just: 'Cada solicitud de ingreso del SGIPEC tiene un ciclo de vida: fue creada por el operador, revisada por el guardia, aprobada o rechazada, y el visitante ingresó y salió. Este flujo de estados se representa perfectamente con Timeline en la vista de detalle de una solicitud. También se usa en el Dashboard para mostrar los últimos movimientos del día de forma visual e intuitiva.',
    uso: 'Modal de detalle de solicitud mostrando el historial de cambios de estado (Creada → Revisada → Aprobada → Ingresó → Salió), y panel de actividad reciente del día en el Dashboard con los últimos 5 ingresos registrados en el establecimiento.',
    props: 'value={historialSolicitud}, layout="vertical", align="alternate", content={(item) => <small>{item.fecha}: {item.descripcion}</small>}, marker={(item) => <span className={"p-timeline-event-marker " + item.color}><i className={item.icon} /></span>}',
  },
  {
    n: 12, nombre: 'Card', icono: 'Card', modulo: 'primereact/card',
    hc: C.morado, bc: C.moradoB,
    desc: 'Contenedor visual de PrimeReact con encabezado, subencabezado, cuerpo y pie configurables, soporte para imágenes de encabezado y sombras consistentes con el tema. Es el componente base para organizar información en bloques visuales independientes.',
    just: 'El Dashboard del SGIPEC muestra las 4 métricas KPI (total solicitudes, pendientes, aprobadas, proveedores activos) en tarjetas diferenciadas. Card con plantilla de encabezado personalizado permite construir cada tarjeta KPI con ícono, número y etiqueta de forma consistente y sin CSS manual adicional. También organiza las secciones del formulario largo de solicitud.',
    uso: 'Cuatro tarjetas de métricas KPI del Dashboard (solicitudes totales, pendientes, aprobadas, proveedores activos), paneles de últimos ingresos y notificaciones recientes, y tarjeta de perfil de proveedor en la vista de detalle del establecimiento.',
    props: '<Card title="Solicitudes Pendientes" subTitle="Requieren aprobación" header={<i className="pi pi-clock" style={{fontSize:"2.5rem", color:"orange"}} />} className="sgipec-kpi-card p-shadow-3"><h1 className="kpi-value">{pendientes}</h1></Card>',
  },
  {
    n: 13, nombre: 'ProgressBar', icono: 'ProgressBar', modulo: 'primereact/progressbar',
    hc: C.verde, bc: C.verdeB,
    desc: 'Barra de progreso de PrimeReact con soporte para valor numérico, modo indeterminado (animación continua), colores personalizables y etiqueta de porcentaje configurable. Proporciona retroalimentación visual durante operaciones en curso.',
    just: 'Cuando el operador registra una nueva solicitud en el SGIPEC, el sistema se comunica con el servidor Node.js y espera respuesta de MySQL. Durante esta espera el usuario necesita retroalimentación visual. ProgressBar en modo indeterminado proporciona esta retroalimentación sin conocer el tiempo exacto. También muestra el porcentaje de solicitudes procesadas del día en el Dashboard.',
    uso: 'Indicador de carga al guardar una nueva solicitud (modo indeterminado mientras espera respuesta de la API), barra de progreso en el Dashboard mostrando el porcentaje de solicitudes del día procesadas versus pendientes, e indicador al cargar datos iniciales de la tabla.',
    props: '<ProgressBar mode="indeterminate" style={{ height: "4px" }} className="sgipec-loader" /> | <ProgressBar value={Math.round((aprobadas/total)*100)} showValue={true} style={{ height: "20px" }} color="#2E7D32" displayValueTemplate={(v) => v + "% procesadas"} />',
  },
  {
    n: 14, nombre: 'Divider', icono: 'Divider', modulo: 'primereact/divider',
    hc: C.grisT, bc: '2EEEEEE',
    desc: 'Separador horizontal o vertical de PrimeReact con opciones de alineación de contenido (left, center, right), tipos de línea (solid, dashed, dotted) y soporte para insertar texto o íconos en el separador. Esencial para la organización visual de formularios complejos.',
    just: 'Los formularios del SGIPEC tienen múltiples secciones lógicas: en el formulario de solicitud tengo "Datos del visitante", "Permiso de ingreso" y "Estado y aprobación". Divider con texto de etiqueta separa estas secciones visualmente sin usar títulos que consuman demasiado espacio en el Dialog, algo crítico para el guardia que debe completar el formulario rápidamente.',
    uso: 'Separador entre secciones del formulario de nueva solicitud (Datos del visitante / Permiso de ingreso / Estado), separador entre el encabezado y el contenido en las tarjetas del Dashboard, y separación de grupos de botones de acción en los formularios del módulo.',
    props: '<Divider align="left" type="solid"><b className="p-tag p-tag-secondary">Datos del visitante</b></Divider> | <Divider align="center"><span>Permiso de ingreso</span></Divider> | <Divider layout="horizontal" style={{ margin: "1rem 0" }} />',
  },
  {
    n: 15, nombre: 'Tooltip', icono: 'Tooltip', modulo: 'primereact/tooltip',
    hc: C.azulM, bc: C.azulB,
    desc: 'Componente de información emergente al pasar el cursor sobre un elemento. Soporta posicionamiento inteligente automático, contenido HTML, eventos de activación configurables (hover, focus, click) y es fundamental para la usabilidad de interfaces con botones de ícono compactos.',
    just: 'En la tabla de solicitudes del SGIPEC los botones de acción (aprobar, rechazar, ver detalle) se muestran como íconos sin texto para no ocupar espacio en la fila. Tooltip sobre cada ícono explica al guardia qué hace cada botón sin texto adicional. También muestra el contenido completo cuando las observaciones de una solicitud están truncadas en la tabla por longitud máxima.',
    uso: 'Tooltip en botones de acción de la tabla de solicitudes (Aprobar / Rechazar / Ver detalle / Editar), íconos del sidebar de navegación, campos del formulario mostrando el formato esperado (fecha: DD/MM/AAAA), y métricas del Dashboard explicando el significado de cada indicador.',
    props: '<Button icon="pi pi-check" severity="success" tooltip="Aprobar solicitud" tooltipOptions={{ position: "top" }} onClick={() => aprobar(s)} /> | import { Tooltip } from "primereact/tooltip"; <Tooltip target=".sgipec-icon-btn" /> <i className="pi pi-info-circle sgipec-icon-btn" data-pr-tooltip="Información adicional" />',
  },
];

// Generar las tarjetas de componentes
const tarjetas = [];
for (const c of compData) {
  const items = tarjeta(c.n, c.nombre, c.icono, c.modulo, c.desc, c.just, c.uso, c.props, c.hc, c.bc);
  for (const item of items) tarjetas.push(item);
}

// ══════════════════ RESUMEN ══════════════════
const resumen = [
  H1('RESUMEN DE COMPONENTES SELECCIONADOS'),
  pj('La siguiente tabla consolida los 15 componentes PrimeReact seleccionados para el SGIPEC, organizados por módulo del sistema:'),
  sp(),
  new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [480, 2000, 2300, 4580],
    rows: [
      new TableRow({ children: [TH('#', 480), TH('Componente', 2000), TH('Módulo SGIPEC', 2300), TH('Función principal', 4580)] }),
      ...([
        ['1','DataTable','Solicitudes / Historial','Tabla con filtros, paginación y ordenamiento de solicitudes e ingresos'],
        ['2','Dialog','Solicitudes / Proveedores','Formularios modales de nueva solicitud, edición y detalle'],
        ['3','Button','Todos los módulos','Acciones de aprobar, rechazar, guardar, cancelar y navegar'],
        ['4','InputText','Formularios de solicitud','Campos de nombre visitante, documento, empresa y búsqueda'],
        ['5','Dropdown','Formularios y filtros','Selección de proveedor, tipo de documento y filtro de estado'],
        ['6','Calendar','Formulario de solicitud','Fecha y hora programada de ingreso con validación de mínimos'],
        ['7','Tag / Badge','Tabla / Sidebar','Estado visual de solicitudes y contador de pendientes en navegación'],
        ['8','Toast','Todos los módulos','Confirmación visual de operaciones exitosas, advertencias y errores'],
        ['9','ConfirmDialog','Solicitudes / Proveedores','Confirmación antes de rechazar, eliminar o desactivar registros'],
        ['10','PanelMenu','Sidebar de navegación','Menú lateral filtrado según el rol activo del usuario del SGIPEC'],
        ['11','Timeline','Dashboard / Detalle solicitud','Historial cronológico de estados de una solicitud de ingreso'],
        ['12','Card','Dashboard principal','Tarjetas KPI de métricas y paneles de información general'],
        ['13','ProgressBar','Formularios / Dashboard','Indicador de carga y progreso de procesamiento del día'],
        ['14','Divider','Formularios','Separador visual de secciones en formularios complejos del módulo'],
        ['15','Tooltip','Tabla / Formularios','Ayuda contextual en botones de ícono y campos de entrada'],
      ]).map(([n, comp, mod, fn], i) => new TableRow({ children: [
        TD(n, 480, { c: true, bold: true, bg: rowBg(i) }),
        TD(comp, 2000, { bold: true, bg: rowBg(i), color: C.azulM }),
        TD(mod, 2300, { bg: rowBg(i), it: true }),
        TD(fn, 4580, { bg: rowBg(i) }),
      ]})),
    ],
  }),
];

// ══════════════════ CONCLUSIONES ══════════════════
const conclusiones = [
  H1('CONCLUSIONES'),
  num('Los 15 componentes PrimeReact seleccionados cubren completamente las necesidades de interfaz del SGIPEC: DataTable para la gestión de solicitudes e historial, Dialog para formularios modales, Button y ConfirmDialog para las acciones de control de acceso, y Calendar con validación de fechas para el registro de ingresos programados.'),
  num('La selección de PrimeReact se justifica en cuatro factores: licencia MIT gratuita (esencial para un proyecto formativo SENA), compatibilidad nativa con React 18, soporte de accesibilidad WCAG 2.1 que exige un sistema institucional, y disponibilidad de componentes especializados para sistemas de gestión como DataTable y Timeline.'),
  num('Cada componente seleccionado reduce significativamente el código a escribir: DataTable reemplaza la tabla HTML manual con paginación y filtros propios; Toast reemplaza el componente de notificación manual; ConfirmDialog elimina la gestión de estado para diálogos de confirmación. Esto acelera el desarrollo y reduce errores.'),
  num('La coherencia entre los componentes PrimeReact y la arquitectura React 18 con hooks garantiza una interfaz consistente, accesible y mantenible. Todos los componentes se integran con useState, useRef y useCallback sin conflictos, respetando los principios de programación funcional del módulo SGIPEC.'),
  num('Con estos 15 componentes PrimeReact, el front-end del SGIPEC ofrecerá al guardia de control, al operador de ingresos y al administrador una experiencia de usuario profesional, eficiente y segura para gestionar el acceso de proveedores externos al establecimiento carcelario.'),
];

// ══════════════════ REFERENCIAS ══════════════════
const referencias = [
  H1('REFERENCIAS'),
  bul('PrimeTek. (2024). PrimeReact — The Most Complete React UI Component Library. https://primereact.org'),
  bul('PrimeTek. (2024). PrimeReact DataTable Documentation. https://primereact.org/datatable/'),
  bul('PrimeTek. (2024). PrimeReact Dialog Documentation. https://primereact.org/dialog/'),
  bul('PrimeTek. (2024). PrimeReact GitHub Repository. https://github.com/primefaces/primereact'),
  bul('Meta Open Source. (2024). React 18 Documentation. https://react.dev'),
  bul('W3C. (2023). Web Content Accessibility Guidelines (WCAG) 2.1. https://www.w3.org/TR/WCAG21/'),
  bul('SENA. (2025). Guía de aprendizaje GA7-220501096. Servicio Nacional de Aprendizaje.'),
];

// ══════════════════ ENSAMBLE ══════════════════
const doc = new Document({
  styles: {
    default: { document: { run: { font: 'Arial', size: 22, color: C.negro } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 26, bold: true, font: 'Arial', color: C.azul },
        paragraph: { spacing: { before: 360, after: 160 }, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 24, bold: true, font: 'Arial', color: C.azulM },
        paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 1 } },
    ],
  },
  numbering: {
    config: [
      { reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '\u2022',
          alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      { reference: 'num', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.',
          alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
    ],
  },
  sections: [{
    properties: {
      page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, right: 1260, bottom: 1440, left: 1800 } },
    },
    headers: {
      default: new Header({ children: [new Paragraph({
        border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.azulM, space: 4 } },
        children: [
          run('SGIPEC \u2014 Componentes Front-End PrimeReact    ', { size: 18, color: '777777' }),
          run('SENA ADSO | Ficha 3186650', { size: 18, color: '999999' }),
        ],
      })] }),
    },
    footers: {
      default: new Footer({ children: [new Paragraph({
        border: { top: { style: BorderStyle.SINGLE, size: 4, color: C.azulM, space: 4 } },
        children: [run('Heydi Estup\u00f1an Estup\u00f1\u00e1n \u2014 SENA ADSO 2026', { size: 18, color: '777777' })],
      })] }),
    },
    children: [
      ...portada,
      new Paragraph({ children: [new PageBreak()] }),
      ...intro,
      ...objetivo,
      ...contexto,
      ...seccionTitulo,
      ...tarjetas,
      ...resumen,
      ...conclusiones,
      ...referencias,
    ],
  }],
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync('/home/claude/SGIPEC_Componentes_PrimeReact.docx', buf);
  console.log('OK');
}).catch(e => { console.error(e.message); process.exit(1); });
EOF
echo "Script creado"
Salida

Script creado
Listo
Por qué no creas el documento tipo informe de investigación relacionado con mi proyecto como te ido? no necesito codigos ni nada de eso, necesito el documento de esa investigacion

8:16 p. m.
Entendido perfectamente. Voy a crear un documento tipo informe de investigación profesional, con texto redactado en español, sin bloques de código, orientado al proyecto SGIPEC.


Create clean investigation report script
Create clean investigation report script

Create clean investigation report script
bash

cat > /home/claude/informe_primereact.js << 'SCRIPT'
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType,
  ShadingType, VerticalAlign, LevelFormat, PageBreak,
} = require('docx');
const fs = require('fs');

const A1='003366', A2='1F5C99', A3='1F3864', AB='E3F2FD';
const BL='FFFFFF', NG='1A1A1A', GT='555555', GF='F2F5F9';
const VE='2E7D32', VB='E8F5E9', RO='C62828', RB='FFEBEE';
const AM='7B4F00', AMB='FFF8E1', MO='6A0DAD', MOB='F3E5F5';
const CY='00695C', CYB='E0F7FA', G2='EEEEEE';

const borde = {style:BorderStyle.SINGLE,size:1,color:'AABDD4'};
const B = {top:borde,bottom:borde,left:borde,right:borde};
const rb = i => i%2===0?BL:GF;

const sp = (n=140) => new Paragraph({spacing:{after:n},children:[]});

const r = (t,o={}) => new TextRun({
  text:t, font:'Arial', size:o.s||22,
  bold:o.b||false, italics:o.i||false, color:o.c||NG
});

const H1 = t => new Paragraph({
  heading:HeadingLevel.HEADING_1,
  spacing:{before:360,after:180},
  border:{bottom:{style:BorderStyle.SINGLE,size:8,color:A2,space:4}},
  children:[r(t,{s:26,b:true,c:A1})]
});
const H2 = t => new Paragraph({
  heading:HeadingLevel.HEADING_2,
  spacing:{before:260,after:130},
  children:[r(t,{s:24,b:true,c:A2})]
});
const H3 = t => new Paragraph({
  heading:HeadingLevel.HEADING_3,
  spacing:{before:180,after:90},
  children:[r(t,{s:22,b:true,c:GT})]
});

const pj = (t,o={}) => new Paragraph({
  spacing:{after:150,line:288},
  alignment:o.ce?AlignmentType.CENTER:AlignmentType.JUSTIFIED,
  children:[r(t,o)]
});

const bul = t => new Paragraph({
  numbering:{reference:'B',level:0},
  spacing:{after:90,line:276},
  children:[r(t)]
});
const num = t => new Paragraph({
  numbering:{reference:'N',level:0},
  spacing:{after:90,line:276},
  children:[r(t)]
});

const TH = (t,w,sp=1) => new TableCell({
  borders:B, columnSpan:sp,
  width:{size:w,type:WidthType.DXA},
  shading:{fill:A3,type:ShadingType.CLEAR},
  margins:{top:90,bottom:90,left:130,right:130},
  verticalAlign:VerticalAlign.CENTER,
  children:[new Paragraph({alignment:AlignmentType.CENTER,
    children:[r(t,{s:20,b:true,c:BL})]})]
});
const TD = (t,w,o={}) => new TableCell({
  borders:B,
  width:{size:w,type:WidthType.DXA},
  shading:{fill:o.bg||BL,type:ShadingType.CLEAR},
  margins:{top:80,bottom:80,left:130,right:130},
  verticalAlign:VerticalAlign.CENTER,
  children:[new Paragraph({
    alignment:o.ce?AlignmentType.CENTER:AlignmentType.LEFT,
    children:[r(t,{s:20,b:o.b||false,i:o.i||false,c:o.c||NG})]
  })]
});

// ───── PORTADA ─────
const portada = [
  sp(500),
  new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:100},
    children:[r('INFORME DE INVESTIGACIÓN',{s:28,b:true,c:A1})]}),
  new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:80},
    children:[r('COMPONENTES FRONT-END PRIMEREACT',{s:28,b:true,c:A2})]}),
  new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:80},
    children:[r('PARA EL PROYECTO SGIPEC',{s:26,b:true,c:A2})]}),
  new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:300},
    children:[r('Sistema de Gestión de Ingresos de Proveedores en Establecimiento Carcelario',{s:22,i:true,c:GT})]}),
  sp(160),
  new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:80},
    children:[r('PRESENTADO POR',{s:22,b:true})]}),
  new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:200},
    children:[r('HEYDI ESTUPIÑAN ESTUPIÑÁN',{s:24,b:true,c:A1})]}),
  sp(100),
  new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:60},
    children:[r('SERVICIO NACIONAL DE APRENDIZAJE SENA',{s:22,b:true})]}),
  new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:60},
    children:[r('ANÁLISIS Y DESARROLLO DE SOFTWARE ADSO',{s:22})]}),
  new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:60},
    children:[r('FICHA: 3186650',{s:22})]}),
  new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:60},
    children:[r('COLOMBIA — 2026',{s:22})]}),
];

// ───── INTRODUCCIÓN ─────
const intro = [
  H1('INTRODUCCIÓN'),
  pj('El presente informe de investigación tiene como propósito identificar, describir y justificar los componentes de la biblioteca PrimeReact que selecciono para el desarrollo del front-end del Sistema de Gestión de Ingresos de Proveedores en Establecimiento Carcelario, conocido por sus siglas como SGIPEC. Este sistema es el proyecto de software que estoy desarrollando en el marco del programa de Análisis y Desarrollo de Software del SENA, ficha 3186650, con el objetivo de digitalizar y controlar de forma segura el proceso de ingreso de proveedores externos a una institución carcelaria.'),
  sp(),
  pj('PrimeReact es una biblioteca de componentes de interfaz de usuario para React, desarrollada y mantenida por PrimeTek, empresa especializada en herramientas de desarrollo de interfaces web. La biblioteca ofrece más de noventa componentes listos para producción, todos con soporte de accesibilidad según las pautas WCAG 2.1, temas visuales personalizables mediante variables CSS y documentación técnica completa disponible en el sitio oficial https://primereact.org. Su licencia es de tipo MIT, lo que significa que puede usarse de forma gratuita tanto en proyectos académicos como comerciales.'),
  sp(),
  pj('La elección de PrimeReact como base tecnológica del front-end del SGIPEC responde a tres criterios fundamentales: primero, la naturaleza institucional del sistema que exige estándares de accesibilidad y usabilidad profesionales; segundo, la compatibilidad nativa con React 18, el framework de presentación que utilizo en el proyecto; y tercero, la disponibilidad de componentes especializados para sistemas de gestión de datos, como tablas interactivas con filtros avanzados, formularios validables y paneles de notificación, que corresponden exactamente a las necesidades funcionales del módulo SGIPEC.'),
  sp(),
  pj('En los apartados siguientes presento el objetivo del informe, el contexto técnico del proyecto, la justificación de cada componente PrimeReact seleccionado y las conclusiones derivadas de esta investigación.'),
];

// ───── OBJETIVO ─────
const objetivo = [
  H1('OBJETIVO'),
  H2('Objetivo General'),
  pj('Investigar y documentar los componentes de la biblioteca PrimeReact más adecuados para el desarrollo del front-end del proyecto SGIPEC, justificando técnicamente la selección de cada componente en función de los requerimientos funcionales del sistema, los roles de usuario definidos y los principios de diseño institucional que aplico en el desarrollo del módulo de gestión de ingresos de proveedores al establecimiento carcelario.'),
  sp(),
  H2('Objetivos Específicos'),
  num('Identificar los componentes PrimeReact que corresponden a cada módulo del SGIPEC, tomando como base las historias de usuario y los casos de uso definidos en la fase de análisis del proyecto.'),
  num('Describir la función y las características técnicas de cada componente seleccionado, explicando cómo se integra en la arquitectura React 18 con hooks que utilizo en el proyecto.'),
  num('Justificar la pertinencia de cada componente PrimeReact para el contexto específico del SGIPEC, considerando la naturaleza institucional del sistema, los tres roles de usuario (Administrador, Guardia de Control y Operador de Ingresos) y el volumen de datos que gestiona.'),
  num('Presentar una visión consolidada de todos los componentes seleccionados que sirva como guía de referencia para la fase de codificación del módulo front-end del SGIPEC.'),
];

// ───── CONTEXTO ─────
const contexto = [
  H1('CONTEXTO DEL PROYECTO SGIPEC'),
  H2('Descripción del sistema'),
  pj('El SGIPEC es una aplicación web que estoy desarrollando para digitalizar el control de acceso de proveedores externos a una institución carcelaria. El módulo principal gestiona el ciclo completo de una solicitud de ingreso: desde que el operador la registra, pasando por la revisión y decisión del guardia de control, hasta el registro efectivo de la hora de entrada y salida del visitante en el historial del establecimiento.'),
  sp(),
  pj('El sistema cuenta con tres tipos de usuarios con permisos diferenciados. El Administrador tiene acceso total al sistema, gestiona los usuarios y proveedores, y consulta los reportes completos. El Guardia de Control aprueba o rechaza las solicitudes de ingreso y registra las entradas y salidas físicas de los visitantes. El Operador de Ingresos registra las nuevas solicitudes y hace seguimiento a las solicitudes pendientes. Esta diferenciación de roles impone a la interfaz una responsabilidad particular: mostrar a cada usuario exactamente lo que necesita ver, sin información que no le corresponda según su perfil.'),
  sp(),
  H2('Módulos del front-end'),
  pj('La interfaz del SGIPEC se organiza en cinco módulos principales. El primero es el Dashboard o panel de control, que muestra al usuario las métricas más importantes del sistema en tiempo real: total de solicitudes, solicitudes pendientes de revisión, ingresos aprobados del día y número de proveedores activos. El segundo módulo es la Gestión de Solicitudes, que presenta la tabla central del sistema con todas las solicitudes registradas, sus filtros por estado y fecha, y las acciones de aprobación, rechazo y visualización de detalle. El tercer módulo es la Gestión de Proveedores, donde el administrador mantiene el catálogo de empresas autorizadas para ingresar al establecimiento. El cuarto es el Historial de Ingresos, que conserva el registro permanente de todos los ingresos y salidas efectivos. El quinto módulo es el Panel de Notificaciones, que informa a los usuarios sobre los eventos más recientes del sistema.'),
  sp(),
  H2('Justificación de PrimeReact como biblioteca de componentes'),
  pj('Antes de desarrollar el módulo del SGIPEC con React 18, analicé las principales bibliotecas de componentes disponibles en el ecosistema: Material UI (de Google), Ant Design (de Alibaba), Chakra UI y PrimeReact (de PrimeTek). La decisión de seleccionar PrimeReact sobre las demás alternativas se fundamenta en los siguientes aspectos.'),
  sp(),
  pj('En primer lugar, PrimeReact es la única biblioteca que ofrece un componente de tabla de datos (DataTable) con las capacidades que necesita el SGIPEC: filtrado por columnas, paginación automática, ordenamiento, scroll virtual para grandes volúmenes de registros y exportación a formatos externos, todo sin necesidad de instalar bibliotecas adicionales. En segundo lugar, su soporte nativo de accesibilidad WCAG 2.1 en todos los componentes es un requisito no negociable para un sistema de uso institucional oficial como el SGIPEC. En tercer lugar, la licencia MIT permite su uso gratuito en este proyecto formativo sin restricciones. Por último, su compatibilidad documentada con React 18 garantiza que los componentes funcionan correctamente con los hooks que utilizo en la arquitectura del módulo.'),
  sp(),
  new Table({
    width:{size:9360,type:WidthType.DXA},
    columnWidths:[2200,1800,1800,1800,1760],
    rows:[
      new TableRow({children:[TH('Criterio',2200),TH('PrimeReact',1800),TH('Material UI',1800),TH('Ant Design',1800),TH('Chakra UI',1760)]}),
      ...([
        ['Licencia','MIT — gratuita','MIT — gratuita','MIT — gratuita','MIT — gratuita'],
        ['DataTable avanzado','Nativo y completo','Requiere MUI-X (pago)','Incluido','No incluido'],
        ['Accesibilidad WCAG','Completa en todos','Parcial','Parcial','Completa'],
        ['Temas institucionales','Lara Blue, Navy','Material Design','Ant Design','Limitado'],
        ['Compatibilidad React 18','Total','Total','Parcial','Total'],
        ['Componentes especializados','90+ componentes','Amplia','Amplia','Básica'],
        ['Documentación en español','En proceso','Sí','Sí','Sí'],
      ]).map(([crit,pr,mu,ad,ch],i)=>new TableRow({children:[
        TD(crit,2200,{b:true,bg:rb(i)}),
        TD(pr,1800,{bg:i%2===0?VB:VB,c:VE,b:true}),
        TD(mu,1800,{bg:rb(i)}),
        TD(ad,1800,{bg:rb(i)}),
        TD(ch,1760,{bg:rb(i)}),
      ]}))
    ]
  }),
];

// ───── COMPONENTES ─────
const componentes = [
  H1('COMPONENTES PRIMEREACT SELECCIONADOS PARA EL SGIPEC'),
  pj('A continuación se describe cada componente PrimeReact seleccionado para el desarrollo del front-end del SGIPEC. Para cada uno se presenta su descripción técnica, la justificación de su pertinencia en el contexto específico del proyecto y las propiedades o configuraciones principales que se aplicarán en la codificación.'),
  sp(),

  // ── 1. DataTable
  H2('1. DataTable — Tabla interactiva de datos'),
  pj('DataTable es el componente central y más completo de PrimeReact para la visualización y manipulación de datos tabulares. Permite mostrar colecciones de objetos en formato de tabla con soporte nativo para filtrado por columnas, ordenamiento ascendente y descendente, paginación automática configurable, selección de filas individuales o múltiples, scroll virtual para listas extensas, exportación de datos y plantillas de celda personalizadas para insertar cualquier elemento visual dentro de una columna.'),
  sp(),
  pj('Para el SGIPEC, DataTable es el componente más importante del front-end porque toda la operación del sistema gira en torno a la tabla de solicitudes de ingreso. El guardia de control necesita ver, filtrar y actuar sobre decenas o cientos de solicitudes diarias de manera rápida y eficiente. Con DataTable puedo implementar en una sola declaración el filtro por estado (Pendiente, Aprobado, Rechazado), el ordenamiento por fecha de ingreso y la paginación de cinco registros por página, que son las tres funcionalidades que más requieren los usuarios del SGIPEC según las historias de usuario levantadas. Este componente también se utilizará en el módulo de Historial de Ingresos para mostrar el registro completo de entradas y salidas, y en la Gestión de Proveedores para listar las empresas autorizadas con sus datos de contacto y estado de habilitación.'),
  sp(),

  // ── 2. Dialog
  H2('2. Dialog — Ventana modal de formularios'),
  pj('Dialog es el componente de ventana modal de PrimeReact. Permite mostrar contenido en una capa superpuesta sobre la página principal, bloqueando la interacción con el resto de la interfaz hasta que el usuario complete o cancele la acción. El componente gestiona automáticamente el enfoque del teclado hacia el interior del modal al abrirse (requisito de accesibilidad WCAG 2.1), permite el cierre mediante la tecla Escape, soporta la confirmación al hacer clic fuera del modal, puede maximizarse a pantalla completa y acepta contenido totalmente personalizable en el encabezado y en el pie de botones.'),
  sp(),
  pj('En el SGIPEC, todos los formularios de creación y edición de registros se presentarán dentro de un Dialog para no interrumpir el flujo de trabajo del usuario. Cuando el operador necesita registrar una nueva solicitud de ingreso, el formulario aparece sobre la tabla de solicitudes sin navegar a otra página, lo que le permite cerrar el modal y retomar inmediatamente la revisión de la tabla. Este mismo componente aloja el formulario de detalle de solicitud en modo solo lectura, que el guardia utiliza para revisar todos los datos antes de tomar una decisión de aprobación o rechazo. El Dialog también se utilizará para el formulario de registro de nuevos proveedores autorizados en el módulo de administración.'),
  sp(),

  // ── 3. Button
  H2('3. Button — Botón de acción con semántica visual'),
  pj('El componente Button de PrimeReact va mucho más allá de un botón HTML convencional. Integra íconos de la biblioteca PrimeIcons, estados de carga visual mediante un spinner animado que aparece mientras se espera una respuesta del servidor, niveles de severidad semántica con colores predefinidos (success en verde para acciones positivas, danger en rojo para acciones destructivas, warning en amarillo para acciones de precaución e info en azul para acciones informativas), variantes de estilo (relleno, contorno o texto), diferentes tamaños y soporte completo de accesibilidad con atributos ARIA automáticos.'),
  sp(),
  pj('En el SGIPEC la semántica de los botones tiene una importancia particular porque el sistema gestiona decisiones de seguridad. El botón de aprobar un ingreso debe comunicar visualmente que es una acción positiva y segura, por lo que se implementa con la severidad success (verde). El botón de rechazar una solicitud comunica una acción de consecuencias restrictivas, por lo que se implementa con la severidad danger (rojo). Esta distinción cromática ayuda al guardia de control a identificar de un vistazo cuál botón produce cuál efecto, reduciendo el riesgo de errores operativos en situaciones de alta presión. El estado de carga del botón es igualmente importante: cuando el operador confirma el registro de una solicitud, el botón muestra un spinner mientras el servidor procesa la petición, evitando que el usuario haga clic múltiples veces y genere registros duplicados.'),
  sp(),

  // ── 4. InputText
  H2('4. InputText — Campo de entrada de texto validable'),
  pj('InputText es el componente de campo de texto de PrimeReact. Se integra completamente con el sistema de temas de la biblioteca, lo que garantiza que su apariencia sea consistente con el resto de los componentes del módulo. Soporta el estado de error mediante la clase p-invalid, que aplica automáticamente un borde rojo y el color de error definido en el tema cuando el campo contiene un valor inválido. También soporta el modo de solo lectura, el filtrado de caracteres mediante expresiones regulares para restringir qué puede escribir el usuario, y la integración con el componente FloatLabel para etiquetas flotantes sobre el campo.'),
  sp(),
  pj('En el SGIPEC todos los formularios del módulo contienen campos de texto que requieren validación antes de enviarse al servidor. El formulario de nueva solicitud de ingreso incluye el nombre completo del visitante, el número de documento de identidad, el nombre de la empresa proveedora y el motivo del ingreso, todos obligatorios. Con InputText y la clase p-invalid, cuando el operador intenta registrar una solicitud sin completar alguno de estos campos, el sistema resalta visualmente el campo en error sin necesidad de CSS adicional, guiando al usuario hacia la corrección de manera clara. El campo de búsqueda en tiempo real de la tabla de solicitudes también se implementa con InputText, actualizando el filtro de la DataTable mientras el usuario escribe.'),
  sp(),

  // ── 5. Dropdown
  H2('5. Dropdown — Selector con búsqueda integrada'),
  pj('Dropdown es el componente de lista desplegable de PrimeReact con capacidades avanzadas de búsqueda. A diferencia de un select HTML convencional, el Dropdown de PrimeReact incluye un campo de búsqueda interno que filtra las opciones en tiempo real mientras el usuario escribe, soporte para agrupación de opciones en categorías, plantillas de visualización personalizadas para cada opción (que permiten mostrar información adicional junto al texto principal), carga dinámica de opciones desde una fuente externa, y manejo del estado de error con la misma clase p-invalid del sistema de validación.'),
  sp(),
  pj('En el SGIPEC el componente Dropdown tiene un rol crítico en el formulario de nueva solicitud de ingreso: el selector de proveedor. Este campo es el más importante del formulario porque determina a qué empresa se le autoriza el acceso al establecimiento. Solo deben aparecer en la lista los proveedores que están activos y habilitados en el sistema, y el operador debe poder buscar rápidamente entre ellos escribiendo las primeras letras del nombre o del NIT. El filtro integrado del Dropdown hace exactamente esto sin necesidad de código adicional. Además, mediante la plantilla de ítem personalizada, puedo mostrar tanto la razón social como el NIT del proveedor en cada opción del selector, facilitando la identificación correcta cuando existen proveedores con nombres similares. El Dropdown también se usa para el selector de tipo de documento de identidad (Cédula de Ciudadanía, Pasaporte o Cédula de Extranjería) y para el filtro de estado en la tabla de solicitudes.'),
  sp(),

  // ── 6. Calendar
  H2('6. Calendar — Selector de fecha y hora con validación'),
  pj('Calendar es el componente de selección de fecha y hora de PrimeReact. Ofrece selección de fecha individual o por rango, modo combinado de fecha y hora, validación nativa de fechas mínimas y máximas que restringe automáticamente qué fechas puede seleccionar el usuario, localización completa en español con nombres de meses y días en el idioma correspondiente, múltiples formatos de presentación de la fecha, y la posibilidad de funcionar en modo emergente o incrustado directamente en el formulario.'),
  sp(),
  pj('En el SGIPEC la fecha de ingreso programada de un visitante es un dato de seguridad crítico que no puede quedar mal registrado. En primer lugar, no tiene sentido registrar una solicitud con fecha de ingreso en el pasado, ya que implicaría que el visitante ya habría ingresado sin la debida autorización previa. Con la propiedad minDate configurada en la fecha actual, el Calendar impide automáticamente que el operador seleccione fechas anteriores a hoy, sin necesidad de una validación programada adicional. En segundo lugar, la localización en español es importante porque el personal del establecimiento carcelario trabaja en entornos donde todos los documentos y sistemas están en español, y un calendario que muestre los meses en inglés generaría confusión operativa. El componente Calendar también se utiliza en el módulo de Historial de Ingresos para filtrar los registros por rango de fechas, permitiendo al administrador consultar todos los ingresos ocurridos en un período específico.'),
  sp(),

  // ── 7. Tag y Badge
  H2('7. Tag y Badge — Indicadores visuales de estado'),
  pj('Tag es el componente de etiqueta de estado de PrimeReact. Muestra texto breve con un fondo de color semántico que comunica el estado de un registro de manera inmediata y sin ambigüedad. La biblioteca define cuatro niveles de severidad con colores predeterminados: success en verde para estados exitosos o aprobados, warning en amarillo para estados en espera o de precaución, danger en rojo para estados rechazados o de error, y secondary en gris para estados neutrales o inactivos. El componente Badge es la variante numérica de Tag y permite mostrar contadores encima de otros elementos de la interfaz, como el número de notificaciones pendientes sobre el ícono de un menú.'),
  sp(),
  pj('En el SGIPEC el estado de cada solicitud de ingreso es la información más importante que el guardia de control necesita identificar en la tabla, porque de él depende qué acción debe tomar. Una solicitud Pendiente requiere que el guardia tome una decisión inmediata. Una solicitud Aprobada confirma que el ingreso puede proceder. Una solicitud Rechazada indica que el proveedor no puede ingresar. Tag implementa esta codificación cromática de manera nativa: el estado Pendiente se muestra en amarillo (warning), el estado Aprobado en verde (success), el estado Rechazado en rojo (danger) y el estado Vencido en gris (secondary). Esta representación visual permite al guardia procesar la información de la tabla en segundos sin necesidad de leer el texto completo de cada fila. El componente Badge se usa en el ítem de navegación de Solicitudes para mostrar cuántas solicitudes están pendientes de revisión en ese momento.'),
  sp(),

  // ── 8. Toast
  H2('8. Toast — Notificaciones temporales del sistema'),
  pj('Toast es el componente de mensajes de retroalimentación temporal de PrimeReact. Muestra notificaciones flotantes en una esquina de la pantalla que aparecen brevemente y desaparecen automáticamente tras un tiempo configurable. Cada notificación tiene una severidad visual (success, info, warn, error), un título o resumen y un cuerpo de mensaje descriptivo. Los mensajes pueden apilarse si se generan múltiples en un corto período, el usuario puede cerrarlos manualmente, y el componente está diseñado para no interrumpir la interacción principal del usuario mientras informa sobre el resultado de una operación.'),
  sp(),
  pj('En el SGIPEC cada acción significativa del sistema debe comunicar su resultado al usuario de manera inmediata. Cuando el operador registra exitosamente una nueva solicitud de ingreso, el sistema debe confirmar que la operación fue guardada en la base de datos. Cuando el guardia aprueba un ingreso, debe recibir confirmación de que la aprobación quedó registrada. Cuando una operación falla por un problema de comunicación con el servidor, el usuario debe saber que debe intentarlo nuevamente. En todos estos casos, Toast proporciona la retroalimentación necesaria sin interrumpir el flujo de trabajo, ya que el mensaje aparece en la esquina de la pantalla mientras el usuario puede continuar operando la tabla o el formulario que tenía activo. La severidad del mensaje comunica rápidamente si la operación fue exitosa (verde), si requiere atención (amarillo) o si hubo un error (rojo).'),
  sp(),

  // ── 9. ConfirmDialog
  H2('9. ConfirmDialog — Diálogo de confirmación de acciones críticas'),
  pj('ConfirmDialog es el componente de confirmación de acciones de PrimeReact. Implementa el patrón de diseño de confirmación que se utiliza antes de ejecutar acciones que son irreversibles o que tienen consecuencias significativas. Muestra una ventana modal compacta con un ícono de advertencia, un mensaje descriptivo de la acción que se va a ejecutar y dos botones: uno de confirmación y uno de cancelación, ambos configurables en texto, estilo y comportamiento. El componente puede invocarse de manera programática mediante una función, sin necesidad de gestionar un estado adicional en el componente.'),
  sp(),
  pj('En el SGIPEC, rechazar una solicitud de ingreso es la acción de mayor impacto operativo que ejecuta el guardia de control, porque supone que el proveedor externo no podrá acceder al establecimiento en la fecha programada. Un clic accidental en el botón de rechazo podría generar consecuencias logísticas y de seguridad difíciles de revertir. Por esta razón, implemento ConfirmDialog antes de ejecutar el rechazo: el guardia hace clic en el botón de rechazar, aparece el diálogo de confirmación con el mensaje específico sobre las consecuencias del rechazo, y solo si el guardia confirma expresamente la acción, el sistema procede con la actualización en la base de datos. Esta capa de confirmación es igualmente importante antes de desactivar un proveedor del sistema, acción que impide que ese proveedor pueda solicitar ingresos en el futuro hasta que sea reactivado por el administrador.'),
  sp(),

  // ── 10. PanelMenu
  H2('10. PanelMenu — Menú lateral de navegación por roles'),
  pj('PanelMenu es el componente de navegación lateral de PrimeReact que organiza los ítems de menú en paneles expandibles y colapsables. Soporta íconos mediante la biblioteca PrimeIcons, indicadores de cantidad o estado (badges) sobre cada ítem, estados de selección activa con resaltado visual, animaciones de expansión y colapso, y navegación completa mediante el teclado. Los ítems del menú se definen como un arreglo de objetos de configuración, lo que facilita la generación dinámica de la navegación según el rol del usuario autenticado.'),
  sp(),
  pj('En el SGIPEC la barra lateral de navegación debe adaptarse al rol del usuario que ha iniciado sesión, porque cada rol tiene acceso a módulos diferentes. El Administrador tiene acceso a todos los módulos. El Guardia de Control ve el módulo de Solicitudes y el Historial de Ingresos, pero no la administración de usuarios. El Operador de Ingresos accede al Dashboard y al módulo de Solicitudes para registrar nuevas peticiones, pero no al historial completo ni a la gestión de proveedores. Con PanelMenu, genero dinámicamente los ítems de navegación filtrando el arreglo de opciones según el rol activo, sin renderizar opciones que no le correspondan al usuario. El componente también muestra el Badge de solicitudes pendientes junto al ítem de Solicitudes, informando al guardia cuántas peticiones tiene pendientes de revisión sin necesidad de que abra ese módulo.'),
  sp(),

  // ── 11. Timeline
  H2('11. Timeline — Línea de tiempo de ciclo de vida de solicitudes'),
  pj('Timeline es el componente de visualización cronológica de PrimeReact. Presenta una secuencia de eventos en orden temporal, con marcadores visuales, contenido descriptivo junto a cada evento y soporte para plantillas completamente personalizadas tanto en el marcador como en el contenido. El componente puede orientarse vertical u horizontalmente, alinear los eventos a la izquierda, a la derecha o de forma alterna, y cada evento puede tener su propio ícono y color de marcador.'),
  sp(),
  pj('En el SGIPEC cada solicitud de ingreso pasa por una serie de estados a lo largo de su ciclo de vida: es creada por el operador en estado Pendiente, revisada por el guardia que la aprueba o rechaza, y si fue aprobada, el visitante ingresa físicamente al establecimiento con registro de hora de entrada y posteriormente de hora de salida. Esta secuencia de eventos es información valiosa tanto para la auditoría del proceso como para la comprensión del estado actual de la solicitud. El componente Timeline la representa visualmente en la vista de detalle de cada solicitud, permitiendo al administrador o al guardia verificar de un vistazo toda la cadena de decisiones y registros asociados a esa solicitud. En el Dashboard, una versión compacta del Timeline muestra los últimos cinco eventos del día en el establecimiento, proporcionando una vista rápida de la actividad reciente.'),
  sp(),

  // ── 12. Card
  H2('12. Card — Tarjeta de contenido del Dashboard'),
  pj('Card es el componente de contenedor visual de PrimeReact. Proporciona un bloque de contenido con bordes redondeados, sombra configurable y estructura interna en cuatro zonas: encabezado (que puede contener cualquier elemento visual incluyendo imágenes o íconos), subencabezado, cuerpo principal y pie de página. Todos estos elementos son opcionales y personalizables mediante plantillas JSX. El componente se integra automáticamente con los estilos del tema activo de PrimeReact, garantizando consistencia visual.'),
  sp(),
  pj('En el SGIPEC el Dashboard es la primera pantalla que ve cualquier usuario al iniciar sesión y debe transmitir de manera inmediata la situación actual del sistema. Las cuatro métricas KPI (total de solicitudes registradas, solicitudes pendientes de aprobación, ingresos aprobados del día y número de proveedores activos) se presentan en tarjetas Card individuales, cada una con un ícono representativo de la métrica, el valor numérico actual y una etiqueta descriptiva. La presentación en tarjetas facilita la lectura rápida de indicadores y la comparación visual entre ellos. El componente Card también organiza los paneles secundarios del Dashboard, como el listado de últimos ingresos registrados y el panel de notificaciones recientes, encapsulando cada sección en un bloque visual independiente con su propio encabezado.'),
  sp(),

  // ── 13. ProgressBar
  H2('13. ProgressBar — Indicador de progreso y carga'),
  pj('ProgressBar es el componente de barra de progreso de PrimeReact. Tiene dos modos de operación: el modo determinado, en el que la barra avanza hasta un valor numérico específico que indica el porcentaje de completitud de una tarea, y el modo indeterminado, en el que la barra muestra una animación continua cuando el tiempo de finalización es desconocido. En el modo determinado muestra opcionalmente el porcentaje como texto sobre la barra, y el color de la barra es completamente configurable.'),
  sp(),
  pj('En el SGIPEC el componente ProgressBar tiene dos aplicaciones principales. La primera es como indicador de carga cuando el sistema está procesando una operación que requiere comunicación con el servidor Node.js, como el registro de una nueva solicitud de ingreso o la carga inicial de la tabla de solicitudes. En estos casos, el ProgressBar en modo indeterminado aparece en la parte superior de la pantalla mientras el usuario espera la respuesta, proporcionando retroalimentación visual de que el sistema está trabajando y evitando que el usuario piense que ocurrió un error. La segunda aplicación es en el Dashboard como indicador de progreso del procesamiento de solicitudes del día: la barra muestra el porcentaje de solicitudes que ya fueron revisadas (aprobadas o rechazadas) sobre el total de solicitudes recibidas en el día, dando al administrador una referencia visual del ritmo de trabajo del equipo.'),
  sp(),

  // ── 14. Divider
  H2('14. Divider — Separador de secciones en formularios'),
  pj('Divider es el componente separador de PrimeReact. Genera una línea divisoria horizontal o vertical con opciones de estilo (línea continua, discontinua o punteada), alineación del contenido insertado en el separador (izquierda, centro o derecha), y soporte para incluir texto, íconos o cualquier elemento JSX en el centro o en los bordes del separador. Es un componente de organización visual que no genera interacción con el usuario pero mejora significativamente la legibilidad de formularios complejos.'),
  sp(),
  pj('En el SGIPEC el formulario de nueva solicitud de ingreso contiene múltiples secciones lógicas diferenciadas: los datos de identificación del visitante, los datos del permiso de ingreso (proveedor, motivo, fecha y hora), y cuando se trata de una edición, la sección de estado y aprobación. Si todos estos campos se presentaran en una lista continua sin separación visual, el formulario resultaría confuso y propenso a errores, especialmente en situaciones de alta carga operativa cuando el guardia debe procesar múltiples solicitudes consecutivas. El componente Divider con texto de etiqueta separa cada sección del formulario con una línea horizontal que incluye el nombre de la sección, organizando visualmente la información de manera que el usuario puede identificar rápidamente a qué sección pertenece cada campo.'),
  sp(),

  // ── 15. Tooltip
  H2('15. Tooltip — Ayuda contextual en controles compactos'),
  pj('Tooltip es el componente de información emergente de PrimeReact. Muestra un texto o contenido HTML breve cuando el usuario pasa el cursor sobre un elemento de la interfaz. Soporta posicionamiento inteligente automático (calcula en qué dirección mostrarse según el espacio disponible en la pantalla), múltiples eventos de activación (al pasar el cursor, al obtener el foco o al hacer clic), y puede aplicarse de forma global a múltiples elementos mediante un selector CSS, evitando la declaración individual en cada componente.'),
  sp(),
  pj('En el SGIPEC la tabla de solicitudes de ingreso presenta una columna de acciones con botones de ícono compactos para aprobar, rechazar, ver detalle y editar cada solicitud. Para mantener la tabla legible y aprovechar el espacio horizontal disponible, estos botones se muestran únicamente con su ícono representativo, sin etiqueta de texto. Sin embargo, los usuarios que no usan el sistema con alta frecuencia, como el administrador que revisa solicitudes ocasionalmente, pueden no recordar qué función cumple cada ícono. El Tooltip resuelve este problema mostrando el nombre de la acción cuando el usuario pasa el cursor sobre el botón: "Aprobar solicitud de ingreso" sobre el botón verde, "Rechazar solicitud" sobre el botón rojo. Adicionalmente, cuando el campo de observaciones de una solicitud está truncado en la tabla por exceder la longitud de la columna, el Tooltip muestra el texto completo al pasar el cursor, evitando la necesidad de abrir el detalle completo de la solicitud solo para leer ese campo.'),
  sp(),
];

// ───── RESUMEN ─────
const resumen = [
  H1('RESUMEN DE COMPONENTES SELECCIONADOS'),
  pj('La siguiente tabla consolida los quince componentes PrimeReact seleccionados para el desarrollo del front-end del SGIPEC, especificando el módulo del sistema al que pertenece cada uno y su función principal dentro del proyecto.'),
  sp(),
  new Table({
    width:{size:9360,type:WidthType.DXA},
    columnWidths:[480,2000,2280,4600],
    rows:[
      new TableRow({children:[TH('#',480),TH('Componente PrimeReact',2000),TH('Módulo del SGIPEC',2280),TH('Función principal en el proyecto',4600)]}),
      ...([
        ['1','DataTable','Solicitudes / Historial / Proveedores','Tabla interactiva con filtros por estado, ordenamiento por fecha y paginación automática de solicitudes de ingreso'],
        ['2','Dialog','Solicitudes / Proveedores','Ventana modal que aloja los formularios de nueva solicitud, edición y detalle sin salir de la vista activa'],
        ['3','Button','Todos los módulos','Botones de acción con semántica cromática: verde para aprobar, rojo para rechazar, con estado de carga durante procesamiento'],
        ['4','InputText','Formularios del módulo','Campos de texto validables para nombre del visitante, número de documento, empresa y motivo de ingreso'],
        ['5','Dropdown','Formularios y filtros','Selector con búsqueda de proveedor autorizado, tipo de documento y filtro de estado de solicitudes en la tabla'],
        ['6','Calendar','Formulario de solicitud','Selector de fecha y hora de ingreso con restricción de fechas pasadas y localización en español'],
        ['7','Tag / Badge','Tabla / Sidebar','Etiquetas cromáticas de estado (Pendiente, Aprobado, Rechazado) y contador de solicitudes pendientes en navegación'],
        ['8','Toast','Todos los módulos','Notificaciones temporales de retroalimentación tras operaciones de registro, aprobación, rechazo o error'],
        ['9','ConfirmDialog','Solicitudes / Proveedores','Confirmación explícita antes de rechazar solicitudes o desactivar proveedores del sistema'],
        ['10','PanelMenu','Sidebar de navegación','Menú lateral dinámico filtrado según el rol activo del usuario (Administrador, Guardia, Operador)'],
        ['11','Timeline','Dashboard / Detalle solicitud','Ciclo de vida cronológico de una solicitud: creación, revisión, aprobación, ingreso y salida'],
        ['12','Card','Dashboard principal','Tarjetas de métricas KPI: total solicitudes, pendientes, aprobadas y proveedores activos del establecimiento'],
        ['13','ProgressBar','Formularios / Dashboard','Indicador de carga durante operaciones con el servidor y porcentaje de solicitudes procesadas del día'],
        ['14','Divider','Formularios del módulo','Separador visual entre secciones lógicas del formulario de solicitud de ingreso'],
        ['15','Tooltip','Tabla / Formularios','Ayuda contextual sobre botones de ícono compactos y campos con texto truncado en la tabla'],
      ]).map(([n,comp,mod,fn],i)=>new TableRow({children:[
        TD(n,480,{ce:true,b:true,bg:rb(i)}),
        TD(comp,2000,{b:true,bg:rb(i),c:A2}),
        TD(mod,2280,{bg:rb(i),i:true}),
        TD(fn,4600,{bg:rb(i)}),
      ]}))
    ]
  }),
];

// ───── CONCLUSIONES ─────
const conclusiones = [
  H1('CONCLUSIONES'),
  num('Los quince componentes PrimeReact seleccionados cubren de manera integral todas las necesidades de la interfaz de usuario del SGIPEC, desde la visualización y filtrado de datos con DataTable hasta la retroalimentación inmediata con Toast y la confirmación de acciones críticas con ConfirmDialog. Cada componente fue elegido en función de un requerimiento funcional específico del módulo, no de forma arbitraria, lo que garantiza que su implementación aportará valor real al sistema.'),
  num('La selección de PrimeReact como biblioteca base del front-end del SGIPEC está plenamente justificada en cuatro factores técnicos determinantes: la licencia MIT que permite su uso gratuito en este proyecto formativo, la compatibilidad nativa y documentada con React 18, el soporte de accesibilidad WCAG 2.1 que exige un sistema de uso institucional oficial como el SGIPEC, y la disponibilidad de DataTable como componente especializado para gestión de datos que ninguna otra biblioteca gratuita ofrece con el mismo nivel de completitud.'),
  num('La aplicación de componentes con semántica visual predefinida —como Tag con sus severidades cromáticas de estado, Button con sus niveles de peligrosidad y Toast con sus tipos de mensaje— reduce la carga cognitiva de los usuarios del SGIPEC, especialmente del Guardia de Control, quien debe tomar decisiones rápidas sobre solicitudes de ingreso en un entorno de alta responsabilidad operativa.'),
  num('La investigación de los quince componentes documentados en este informe establece una base técnica sólida para la fase de codificación del front-end del SGIPEC, proporcionando a cada componente su justificación, su función específica en el proyecto y sus propiedades de configuración principales, lo que servirá como guía de referencia durante el desarrollo.'),
  num('La combinación de estos componentes PrimeReact con la arquitectura React 18 de componentes funcionales y hooks que aplico en el SGIPEC garantiza una interfaz de usuario moderna, eficiente, accesible y mantenible, coherente con los estándares de desarrollo profesional de software que promueve el programa de formación Análisis y Desarrollo de Software del SENA.'),
];

// ───── REFERENCIAS ─────
const refs = [
  H1('REFERENCIAS'),
  bul('PrimeTek. (2024). PrimeReact — The Most Complete React UI Component Library. Recuperado de https://primereact.org'),
  bul('PrimeTek. (2024). PrimeReact DataTable — Feature-rich data table component. Recuperado de https://primereact.org/datatable/'),
  bul('PrimeTek. (2024). PrimeReact Dialog — Modal window component. Recuperado de https://primereact.org/dialog/'),
  bul('PrimeTek. (2024). PrimeReact Calendar — Date and time picker. Recuperado de https://primereact.org/calendar/'),
  bul('PrimeTek. (2024). PrimeReact Toast — Notification messages. Recuperado de https://primereact.org/toast/'),
  bul('PrimeTek. (2024). PrimeReact GitHub Repository. Recuperado de https://github.com/primefaces/primereact'),
  bul('Meta Open Source. (2024). React 18 — The library for web and native user interfaces. Recuperado de https://react.dev'),
  bul('W3C. (2023). Web Content Accessibility Guidelines (WCAG) 2.1. Recuperado de https://www.w3.org/TR/WCAG21/'),
  bul('SENA. (2025). Guía de aprendizaje GA7-220501096-AA1-EV01. Construcción de software con tecnologías seleccionadas. Servicio Nacional de Aprendizaje.'),
];

// ───── ENSAMBLE ─────
const doc = new Document({
  styles:{
    default:{document:{run:{font:'Arial',size:22,color:NG}}},
    paragraphStyles:[
      {id:'Heading1',name:'Heading 1',basedOn:'Normal',next:'Normal',quickFormat:true,
        run:{size:26,bold:true,font:'Arial',color:A1},
        paragraph:{spacing:{before:360,after:180},outlineLevel:0}},
      {id:'Heading2',name:'Heading 2',basedOn:'Normal',next:'Normal',quickFormat:true,
        run:{size:24,bold:true,font:'Arial',color:A2},
        paragraph:{spacing:{before:260,after:130},outlineLevel:1}},
      {id:'Heading3',name:'Heading 3',basedOn:'Normal',next:'Normal',quickFormat:true,
        run:{size:22,bold:true,font:'Arial',color:GT},
        paragraph:{spacing:{before:180,after:90},outlineLevel:2}},
    ],
  },
  numbering:{config:[
    {reference:'B',levels:[{level:0,format:LevelFormat.BULLET,text:'\u2022',
      alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:720,hanging:360}}}}]},
    {reference:'N',levels:[{level:0,format:LevelFormat.DECIMAL,text:'%1.',
      alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:720,hanging:360}}}}]},
  ]},
  sections:[{
    properties:{page:{size:{width:12240,height:15840},margin:{top:1440,right:1260,bottom:1440,left:1800}}},
    headers:{default:new Header({children:[new Paragraph({
      border:{bottom:{style:BorderStyle.SINGLE,size:4,color:A2,space:4}},
      children:[
        r('SGIPEC \u2014 Componentes Front-End PrimeReact    ',{s:18,c:'777777'}),
        r('SENA ADSO | Ficha 3186650',{s:18,c:'999999'}),
      ],
    })]})},
    footers:{default:new Footer({children:[new Paragraph({
      border:{top:{style:BorderStyle.SINGLE,size:4,color:A2,space:4}},
      children:[r('Heydi Estup\u00f1an Estup\u00f1\u00e1n \u2014 SENA ADSO 2026',{s:18,c:'777777'})],
    })]})},
    children:[
      ...portada,
      new Paragraph({children:[new PageBreak()]}),
      ...intro,
      ...objetivo,
      ...contexto,
      ...componentes,
      ...resumen,
      ...conclusiones,
      ...refs,
    ],
  }],
});

Packer.toBuffer(doc).then(buf=>{
  fs.writeFileSync('/home/claude/SGIPEC_Componentes_PrimeReact.docx',buf);
  console.log('OK');
}).catch(e=>{console.error(e.message);process.exit(1);});
SCRIPT
echo "Creado"
Salida

Creado
Listo
