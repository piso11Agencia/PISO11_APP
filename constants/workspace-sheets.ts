import type {
  ServiceContractData,
  WorkspaceBlockData,
  WorkspaceBlockDefinition,
  WorkspaceKvRow,
  WorkspaceSheetCategory,
  WorkspaceSheetData,
  WorkspaceSheetDefinition,
} from "@/types/brand-workspace";

export const SERVICE_CONTRACT_ADMIN_FIELDS: readonly string[] = [
  "Cliente",
  "Nombre",
  "Domicilio",
  "e-mail",
  "Celular",
  "Cuenta/Cuentas",
  "Fecha de Contratación",
  "Fecha de Facturación",
  "Datos de Facturación",
  "Forma de Pago",
  "Tasa de Actualización de Precio",
  "Fecha de última actualización",
];

function fixedKvRows(prefix: string, labels: readonly string[]): WorkspaceKvRow[] {
  return labels.map((label, index) => ({
    id: `${prefix}-${index + 1}`,
    label,
    value: "",
    fixedLabel: true,
  }));
}

export const WORKSPACE_SHEET_CATEGORIES: readonly WorkspaceSheetCategory[] = [
  "Comercial",
  "Negocio & Estrategia",
  "Audiencia & Mercado",
  "Marketing, Pauta & SEO",
  "Operación & Accesos",
  "Marca & IA",
];

export const WORKSPACE_SHEETS_CATALOG: readonly WorkspaceSheetDefinition[] = [
  {
    sheetId: "servicios-contratados",
    title: "Servicios Contratados",
    category: "Comercial",
    kind: "serviceContract",
    sourceFile: "Servicios Contratado.html",
    description:
      "Ficha administrativa de contratación, condiciones de facturación y detalle de servicios con moneda.",
    blocks: [],
  },
  {
    sheetId: "descripcion-negocio",
    title: "Descripción del Negocio",
    category: "Negocio & Estrategia",
    kind: "sheet",
    sourceFile: "Descripcion del Negocio .html",
    description:
      "Datos operativos de la cuenta y preguntas clave sobre el modelo de negocio.",
    blocks: [
      {
        blockId: "datos-cuenta",
        title: "Datos de la Cuenta",
        type: "kv",
        fixedLabels: true,
        defaultRows: fixedKvRows("cuenta", [
          "Dueños",
          "Colaboradores",
          "Teléfonos de Contacto",
          "Áreas involucradas en las ventas",
          "Áreas involucradas en el contacto",
          "LinkedIn de los socios",
        ]),
      },
      {
        blockId: "preguntas-negocio",
        title: "Preguntas del Negocio",
        type: "kv",
        fixedLabels: true,
        defaultRows: fixedKvRows("negocio", [
          "Modelo de Negocio — ¿Qué servicios vende?",
          "Formato de servicio (Consultorías, Traducciones, Armado de carpeta, etc.)",
          "Ticket Promedio de cada uno de los servicios",
          "¿Cómo cobra los servicios?",
          "Objetivos de la Marca/Firma",
          "¿Qué mercados manejan?",
          "Tiempo promedio de resolución de cada servicio",
          "Capacidad máxima de operación — ¿Qué cantidad de clientes pueden tener al mismo tiempo?",
        ]),
      },
    ],
  },
  {
    sheetId: "propuesta-valor",
    title: "Propuesta de Valor",
    category: "Negocio & Estrategia",
    kind: "sheet",
    sourceFile: "DESCRIPCION DE LA PROPUESTA DE .html",
    description:
      "Matriz de servicios, diferenciales, beneficios para el cliente y propuesta de valor.",
    blocks: [
      {
        blockId: "matriz-propuesta",
        title: "Servicios y Propuesta de Valor",
        type: "table",
        columns: [
          "Servicios",
          "Qué ofrecemos",
          "Por qué nos eligen",
          "Beneficios para el cliente",
          "Testimonios",
          "Propuesta de valor",
          "Valores",
        ],
        defaultRows: [],
      },
    ],
  },
  {
    sheetId: "business-plan-descripcion",
    title: "Descripción Business Plan",
    category: "Negocio & Estrategia",
    kind: "sheet",
    sourceFile: "Descripcion del Bussines Plan .html",
    description:
      "Identidad estratégica, objetivos anuales, tácticas, proyecciones financieras y cronograma.",
    blocks: [
      {
        blockId: "identidad-empresa",
        title: "Identidad de la Empresa",
        type: "kv",
        fixedLabels: true,
        defaultRows: fixedKvRows("bp-id", [
          "Nombre de la empresa",
          "Misión",
          "Visión",
          "Valores",
        ]),
      },
      {
        blockId: "objetivos-anuales",
        title: "Objetivos Anuales",
        type: "table",
        columns: [
          "Objetivos anuales",
          "Descripción",
          "Táctica 1 / Táctica 2",
          "Cómo",
          "Cuándo",
          "Dónde",
          "Cuántas",
          "Objetivo",
          "KPI",
        ],
        defaultRows: [
          {
            id: "obj-1",
            cells: { "Objetivos anuales": "Aumento de clientes" },
          },
          {
            id: "obj-2",
            cells: { "Objetivos anuales": "Satisfacción del cliente" },
          },
          {
            id: "obj-3",
            cells: { "Objetivos anuales": "Expansión Geográfica" },
          },
          {
            id: "obj-4",
            cells: { "Objetivos anuales": "Optimización de procesos" },
          },
        ],
      },
      {
        blockId: "estrategias",
        title: "Estrategias",
        type: "table",
        columns: ["Estrategias", "Descripción"],
        defaultRows: [
          { id: "est-1", cells: { Estrategias: "Marketing digital" } },
          { id: "est-2", cells: { Estrategias: "Alianzas estratégicas" } },
          { id: "est-3", cells: { Estrategias: "Atención al cliente" } },
          { id: "est-4", cells: { Estrategias: "Tecnología" } },
        ],
      },
      {
        blockId: "proyecciones-financieras",
        title: "Proyecciones Financieras",
        type: "kv",
        fixedLabels: true,
        defaultRows: fixedKvRows("bp-fin", [
          "Ingresos estimados",
          "Costos operativos",
          "Beneficios Netos",
        ]),
      },
      {
        blockId: "cronograma-medicion",
        title: "Cronograma y Medición de Éxito",
        type: "kv",
        fixedLabels: true,
        defaultRows: fixedKvRows("bp-cron", [
          "Q1: Enero - Marzo",
          "Q2: Abril - Junio",
          "Q3: Julio - Septiembre",
          "Q4: Octubre - Diciembre",
          "Indicadores clave de rendimiento",
          "Comentarios de clientes",
          "Evaluación trimestral",
        ]),
      },
    ],
  },
  {
    sheetId: "business-plan-economico",
    title: "Business Plan Económico",
    category: "Negocio & Estrategia",
    kind: "sheet",
    sourceFile: "Bussines Plan.html",
    description:
      "Estudio económico mensual por servicio de enero a diciembre.",
    blocks: [
      {
        blockId: "estudio-economico",
        title: "Estudio Económico Mensual",
        type: "table",
        columns: [
          "Servicio",
          "Enero",
          "Febrero",
          "Marzo",
          "Abril",
          "Mayo",
          "Junio",
          "Julio",
          "Agosto",
          "Septiembre",
          "Octubre",
          "Noviembre",
          "Diciembre",
        ],
        defaultRows: [],
      },
    ],
  },
  {
    sheetId: "madurez-producto",
    title: "Madurez del Producto",
    category: "Negocio & Estrategia",
    kind: "sheet",
    sourceFile: "Analisis de Madurez del Product.html",
    description:
      "Evaluación de innovación, escalabilidad, adaptabilidad y potencial exportador por producto/servicio.",
    blocks: [
      {
        blockId: "evaluacion-madurez",
        title: "Análisis de Madurez",
        type: "table",
        columns: [
          "Productos - Servicios de tu empresa",
          "HS CODES",
          "Potencial para exportar",
          "¿Qué tan único o innovador?",
          "Calificación",
          "Valor superior frente a tus competidores",
          "Escalabilidad de tu propuesta de valor",
          "Adaptabilidad de diferentes mercados",
          "¿Cuál es tu mercado internacional elegido?",
          "¿Cuáles tratados de libre comercio puedes aprovechar?",
        ],
        defaultRows: [],
      },
    ],
  },
  {
    sheetId: "buyer-persona",
    title: "Buyer Persona y Journey",
    category: "Audiencia & Mercado",
    kind: "sheet",
    sourceFile: "Buyer Persona y Buyer Journey .html",
    description:
      "Definición del cliente ideal y recorrido de compra.",
    blocks: [
      {
        blockId: "buyer-persona",
        title: "Define el Buyer Persona o Cliente Ideal",
        type: "kv",
        fixedLabels: true,
        defaultRows: fixedKvRows("bp", [
          "1. Características de tu buyer persona — ¿Quiénes compran mi producto/servicio? Edad / Género / Ingresos",
          "2. ¿Qué influye en su decisión de compra? Intereses / Valores / Motivos",
          "3. Hábitos de compra — ¿Qué tipo de producto/servicio prefiere? ¿Dónde, cuándo, con qué frecuencia y cuánto gasta?",
        ]),
      },
      {
        blockId: "buyer-journey",
        title: "Define el Buyer Journey",
        type: "kv",
        fixedLabels: true,
        defaultRows: fixedKvRows("bj", [
          "1. ¿De qué manera se entera tu cliente de tu producto?",
          "2. ¿Qué elementos considerará para elegirlo?",
          "3. ¿Cómo te comunicas con tu cliente potencial?",
          "4. ¿Dónde espera encontrar tu producto?",
        ]),
      },
    ],
  },
  {
    sheetId: "bp-preguntas-clientes",
    title: "Preguntas a Clientes",
    category: "Audiencia & Mercado",
    kind: "sheet",
    sourceFile: "BP -Preguntas a Clientes .html",
    description:
      "Perfilado detallado mediante 11 preguntas clave y referencias de conversaciones reales.",
    blocks: [
      {
        blockId: "perfil-cliente",
        title: "Preguntas de Perfil de Cliente",
        type: "kv",
        fixedLabels: true,
        defaultRows: fixedKvRows("cli", [
          "Nombre completo",
          "Nacionalidad",
          "Lugar de residencia actual",
          "País de destino de la ciudadanía",
          "¿Tiene familiares o amigos en el país de destino?",
          "¿Ha realizado estudios o trabajado en el país de destino?",
          "¿Tiene planes concretos de inversión o negocios en el país de destino?",
          "¿Tiene antecedentes penales en Argentina o en el país de destino?",
          "¿Cuál es su estado de salud actual?",
          "¿Cuál es su nivel de dominio del idioma del país de destino?",
          "¿Posee los recursos económicos suficientes para mantenerse a sí mismo y a su familia durante el proceso?",
        ]),
      },
      {
        blockId: "referencias-conversaciones",
        title: "Referencias / Capturas de Conversaciones",
        type: "richText",
        placeholder:
          "Pegá enlaces, notas o resúmenes de conversaciones reales con clientes de distinta edad y perfil...",
        defaultText: "",
      },
    ],
  },
  {
    sheetId: "competencia",
    title: "Competencia",
    category: "Audiencia & Mercado",
    kind: "sheet",
    sourceFile: "Competencia .html",
    description:
      "Mapeo de competidores directos/indirectos y análisis de estrategia competitiva.",
    blocks: [
      {
        blockId: "competidores",
        title: "Identifica tus Competidores",
        type: "kv",
        fixedLabels: true,
        defaultRows: fixedKvRows("comp-id", [
          "¿Quiénes son mis competidores directos? Ofrecen los mismos productos/servicios o similares.",
          "¿Quiénes son mis competidores indirectos? Ofrecen productos/servicios diferentes que satisfacen las mismas necesidades.",
        ]),
      },
      {
        blockId: "analisis-mercado",
        title: "Análisis de Presencia en el Mercado",
        type: "kv",
        fixedLabels: true,
        defaultRows: fixedKvRows("comp-mkt", [
          "¿Cuál es el tamaño y cuota de mercado por cada competidor?",
          "¿Cuáles son los productos - servicios que ofrecen?",
          "¿Cuál es la estrategia de precios que manejan?",
          "¿Cuáles son los canales de venta o distribución que manejan?",
          "¿Cuáles son las estrategias de marketing más frecuentes y eficientes que utilizan?",
          "¿Cuáles son los aspectos más importantes de su estrategia competitiva? ¿Qué los hace diferenciales?",
        ]),
      },
    ],
  },
  {
    sheetId: "experiencia-cliente",
    title: "Experiencia del Cliente",
    category: "Audiencia & Mercado",
    kind: "sheet",
    sourceFile: "Experiencia del Cliente .html",
    description:
      "Medios de contacto, puntos de falla/mejora y pruebas por etapa del embudo de conversión.",
    blocks: [
      {
        blockId: "medios-embudo",
        title: "Parte 1 — Medios por Etapa del Embudo",
        type: "table",
        columns: [
          "Medio de contacto",
          "Conciencia",
          "Consideración",
          "Decisión",
          "Compra",
          "Lealtad",
        ],
        defaultRows: [
          { id: "med-1", cells: { "Medio de contacto": "Medio de contacto 1" } },
          { id: "med-2", cells: { "Medio de contacto": "Medio de contacto 2" } },
          { id: "med-3", cells: { "Medio de contacto": "Medio de contacto 3" } },
        ],
      },
      {
        blockId: "puntos-mejora",
        title: "Parte 2 — Puntos de Falla y Mejora",
        type: "table",
        columns: [
          "Aspecto",
          "Conciencia",
          "Consideración",
          "Decisión",
          "Compra",
          "Lealtad",
        ],
        defaultRows: [
          {
            id: "mej-1",
            cells: {
              Aspecto: "¿Cuáles son los puntos de contacto donde están fallando?",
            },
          },
          { id: "mej-2", cells: { Aspecto: "¿Cómo podrían mejorar?" } },
        ],
      },
      {
        blockId: "pruebas-mercado",
        title: "Parte 3 — Pruebas en Mercado Local y Destino",
        type: "table",
        columns: [
          "Pruebas",
          "Conciencia",
          "Consideración",
          "Decisión",
          "Compra",
          "Lealtad",
        ],
        defaultRows: [
          {
            id: "pru-1",
            cells: { Pruebas: "Pruebas más adecuadas en tu mercado local" },
          },
          {
            id: "pru-2",
            cells: {
              Pruebas: "Pruebas más adecuadas para mercado objetivo en destino",
            },
          },
        ],
      },
    ],
  },
  {
    sheetId: "estrategia-digital",
    title: "Estrategia Digital",
    category: "Marketing, Pauta & SEO",
    kind: "sheet",
    sourceFile: "Estrategia Digital .html",
    description:
      "Distribución digital, objetivos, público, presupuesto, canales y logística.",
    blocks: [
      {
        blockId: "distribucion-digital",
        title: "Estrategia de Distribución Digital",
        type: "kv",
        fixedLabels: true,
        defaultRows: fixedKvRows("ed", [
          "Objetivos — ¿Qué objetivos tienes con tu estrategia de distribución digital?",
          "Público objetivo — ¿A quién quieres llegar y qué canales digitales utiliza?",
          "Productos o servicios — ¿Cómo se adaptan para la distribución digital?",
          "Presupuesto — ¿De cuánto dinero dispone para invertir?",
          "Canales digitales — Sitios web, Redes sociales, Correo electrónico, Publicidad digital",
        ]),
      },
      {
        blockId: "logistica-digital",
        title: "Logística Digital y Entrega",
        type: "kv",
        fixedLabels: true,
        defaultRows: fixedKvRows("ed-log", [
          "¿Cuál es el medio o combinación de ellos para enviar tu producto/servicio?",
          "¿Qué condiciones especiales de transporte/entrega requiere mi producto?",
          "¿Cómo debería ser entregado para que sea una experiencia valiosa?",
          "¿Cuál es el valor promedio del transporte/entrega?",
        ]),
      },
    ],
  },
  {
    sheetId: "estrategia-contenido",
    title: "Estrategia de Contenido",
    category: "Marketing, Pauta & SEO",
    kind: "sheet",
    sourceFile: "Estrategia de contenido.html",
    description:
      "Canales, arquetipo, tono, mix Hero/Help/Hub, objetivos KPI, hashtags y plan de stories.",
    blocks: [
      {
        blockId: "identidad-contenido",
        title: "Canales, Arquetipo y Mix de Contenido",
        type: "kv",
        fixedLabels: true,
        defaultRows: fixedKvRows("ec-id", [
          "Canales",
          "Arquetipo de la marca",
          "Tono y Voz",
          "Lema de la marca",
          "Mix Hero / Help / Hub (%)",
          "Pilares de contenido",
          "Efemérides y fechas comerciales",
        ]),
      },
      {
        blockId: "objetivos-kpi",
        title: "Objetivos de la Cuenta y KPI",
        type: "table",
        columns: [
          "Objetivo de la cuenta",
          "Qué quiero lograr",
          "Cómo",
          "KPI",
          "Objetivo",
          "Cierre de la marca",
        ],
        defaultRows: [],
      },
      {
        blockId: "hashtags",
        title: "Hashtags de la Marca",
        type: "kv",
        fixedLabels: true,
        defaultRows: fixedKvRows("ec-hash", [
          "Servicios y productos",
          "Público",
          "Ubicación",
          "Nicho",
        ]),
      },
      {
        blockId: "plan-stories",
        title: "Plan de Stories",
        type: "table",
        columns: [
          "Horario / Franja",
          "Lunes",
          "Martes",
          "Miércoles",
          "Jueves",
          "Viernes",
          "Sábado",
          "Domingo",
        ],
        defaultRows: [
          { id: "st-1", cells: { "Horario / Franja": "Mañana" } },
          { id: "st-2", cells: { "Horario / Franja": "Mediodía" } },
        ],
      },
    ],
  },
  {
    sheetId: "analisis-cuentas",
    title: "Análisis de las Cuentas",
    category: "Marketing, Pauta & SEO",
    kind: "sheet",
    sourceFile: "Analisis de las Cuentas .html",
    description:
      "Auditoría de copys, descripciones actuales y observaciones por plataforma.",
    blocks: [
      {
        blockId: "auditoria-cuentas",
        title: "Auditoría de Cuentas y Copys",
        type: "table",
        columns: [
          "Plataforma / Cuenta",
          "Copy / Descripción actual",
          "Observaciones",
        ],
        defaultRows: [],
      },
    ],
  },
  {
    sheetId: "palabras-clave",
    title: "Palabras Clave (SEO)",
    category: "Marketing, Pauta & SEO",
    kind: "sheet",
    sourceFile: "Volumen de Palabras Claves por .html",
    description:
      "Investigación de keywords con CPC, volumen de búsqueda, competencia y URL objetivo.",
    blocks: [
      {
        blockId: "keywords-seo",
        title: "Volumen de Palabras Clave",
        type: "table",
        columns: [
          "Herramienta",
          "Keyword",
          "CPC (USD)",
          "Volumen",
          "Competencia",
          "URL",
          "Intención",
        ],
        defaultRows: [],
      },
    ],
  },
  {
    sheetId: "meta-ads",
    title: "Meta Ads",
    category: "Marketing, Pauta & SEO",
    kind: "sheet",
    sourceFile: "Meta ADS.html",
    description:
      "Recursos gráficos y planificación de campañas de Meta Ads (Campaña 1 a 5).",
    blocks: [
      {
        blockId: "recursos-meta",
        title: "Recursos y Tablero",
        type: "kv",
        fixedLabels: true,
        defaultRows: fixedKvRows("meta-rec", [
          "Drive de Recursos Gráficos y Audiovisuales",
          "Trello",
        ]),
      },
      {
        blockId: "campanas-meta",
        title: "Planificación de Campañas Meta Ads",
        type: "table",
        columns: [
          "Campo",
          "Campaña 1",
          "Campaña 2",
          "Campaña 3",
          "Campaña 4",
          "Campaña 5",
        ],
        defaultRows: [
          { id: "m-1", cells: { Campo: "Nombre" } },
          { id: "m-2", cells: { Campo: "Objetivo" } },
          { id: "m-3", cells: { Campo: "Palabras clave / Segmentación" } },
          { id: "m-4", cells: { Campo: "Campaña" } },
          { id: "m-5", cells: { Campo: "Anuncio" } },
          { id: "m-6", cells: { Campo: "Presupuesto" } },
          { id: "m-7", cells: { Campo: "KPI diario" } },
        ],
      },
    ],
  },
  {
    sheetId: "google-ads",
    title: "Google Ads",
    category: "Marketing, Pauta & SEO",
    kind: "sheet",
    sourceFile: "Google ADS.html",
    description:
      "Recursos gráficos y planificación de campañas de Google Ads (Campaña 1 a 5).",
    blocks: [
      {
        blockId: "recursos-google",
        title: "Recursos y Tablero",
        type: "kv",
        fixedLabels: true,
        defaultRows: fixedKvRows("gads-rec", [
          "Drive de Recursos Gráficos y Audiovisuales",
          "Trello",
        ]),
      },
      {
        blockId: "campanas-google",
        title: "Planificación de Campañas Google Ads",
        type: "table",
        columns: [
          "Campo",
          "Campaña 1",
          "Campaña 2",
          "Campaña 3",
          "Campaña 4",
          "Campaña 5",
        ],
        defaultRows: [
          { id: "g-1", cells: { Campo: "Nombre" } },
          { id: "g-2", cells: { Campo: "Objetivo" } },
          { id: "g-3", cells: { Campo: "Palabras clave" } },
          { id: "g-4", cells: { Campo: "Campaña" } },
          { id: "g-5", cells: { Campo: "Anuncio" } },
          { id: "g-6", cells: { Campo: "Presupuesto" } },
          { id: "g-7", cells: { Campo: "KPI diario" } },
        ],
      },
    ],
  },
  {
    sheetId: "gantt",
    title: "Gantt de Actividades",
    category: "Operación & Accesos",
    kind: "sheet",
    sourceFile: "Gantt.html",
    description:
      "Cronograma operativo por área, actividad, responsable, duración y semanas S1–S5.",
    blocks: [
      {
        blockId: "recursos-gantt",
        title: "Contexto y Recursos",
        type: "kv",
        fixedLabels: true,
        defaultRows: fixedKvRows("gantt-rec", [
          "Drive de Recursos Gráficos y Audiovisuales",
          "Trello",
          "Mes",
        ]),
      },
      {
        blockId: "actividades-gantt",
        title: "Actividades",
        type: "table",
        columns: [
          "Área",
          "Actividad",
          "Descripción",
          "Responsable",
          "Duración (días)",
          "S1",
          "S2",
          "S3",
          "S4",
          "S5",
        ],
        defaultRows: [],
      },
    ],
  },
  {
    sheetId: "reporting",
    title: "Reporting",
    category: "Operación & Accesos",
    kind: "sheet",
    sourceFile: "Reporting.html",
    description:
      "Métricas mensuales orgánicas por plataforma y métricas de tráfico web.",
    blocks: [
      {
        blockId: "reporting-organico",
        title: "Reporting Orgánico",
        type: "table",
        columns: [
          "Plataforma",
          "Suscriptores",
          "Impresiones",
          "Alcance",
          "Interacción",
          "Engagement Rate",
          "Click",
          "Post",
          "Audiencia",
        ],
        defaultRows: [
          { id: "rep-ig", cells: { Plataforma: "Instagram" } },
          { id: "rep-fb", cells: { Plataforma: "Facebook" } },
          { id: "rep-tt", cells: { Plataforma: "TikTok" } },
          { id: "rep-yt", cells: { Plataforma: "YouTube" } },
          { id: "rep-wa", cells: { Plataforma: "WhatsApp" } },
        ],
      },
      {
        blockId: "reporting-web",
        title: "Reporting Web",
        type: "table",
        columns: [
          "Segmento",
          "Visitas",
          "Usuarios nuevos",
          "Sesiones",
          "Vistas por sesión",
          "Registros",
          "Learners",
          "Creators",
        ],
        defaultRows: [{ id: "web-total", cells: { Segmento: "TOTAL" } }],
      },
    ],
  },
  {
    sheetId: "usuarios-claves",
    title: "Usuarios y Claves",
    category: "Operación & Accesos",
    kind: "sheet",
    sourceFile: "Usuarios y clave.html",
    sensitive: true,
    description:
      "Credenciales de acceso a redes sociales, sitio web, analytics y hosting (enmascaradas por defecto).",
    blocks: [
      {
        blockId: "cuenta-general",
        title: "Cuenta Principal",
        type: "kv",
        fixedLabels: true,
        defaultRows: fixedKvRows("uc-cta", ["Cuenta / Dominio"]),
      },
      {
        blockId: "accesos",
        title: "Accesos por Plataforma",
        type: "table",
        sensitive: true,
        columns: ["Red Social / Web", "Usuario", "Contraseña", "Link"],
        defaultRows: [],
      },
    ],
  },
  {
    sheetId: "manual-marca",
    title: "Manual de Marca & IA",
    category: "Marca & IA",
    kind: "manualMarca",
    description:
      "Tono de voz, objetivos mensuales y manual de marca completo utilizado por el asistente IA.",
    blocks: [],
  },
];

export const WORKSPACE_SHEETS_BY_ID: Record<string, WorkspaceSheetDefinition> =
  Object.fromEntries(
    WORKSPACE_SHEETS_CATALOG.map((sheet) => [sheet.sheetId, sheet])
  );

export function createDefaultServiceContract(): ServiceContractData {
  const adminFields: Record<string, string> = {};
  for (const field of SERVICE_CONTRACT_ADMIN_FIELDS) {
    adminFields[field] = "";
  }
  return {
    adminFields,
    items: [],
  };
}

function cloneBlockDefault(block: WorkspaceBlockDefinition): WorkspaceBlockData {
  if (block.type === "kv") {
    return {
      type: "kv",
      rows: block.defaultRows.map((row) => ({ ...row })),
    };
  }
  if (block.type === "table") {
    return {
      type: "table",
      columns: [...block.columns],
      rows: (block.defaultRows ?? []).map((row) => ({
        id: row.id,
        cells: { ...row.cells },
      })),
    };
  }
  return {
    type: "richText",
    text: block.defaultText ?? "",
  };
}

export function createDefaultSheetData(sheetId: string): WorkspaceSheetData {
  const def = WORKSPACE_SHEETS_BY_ID[sheetId];
  if (!def || def.kind !== "sheet") {
    return { blocks: {} };
  }
  const blocks: Record<string, WorkspaceBlockData> = {};
  for (const block of def.blocks) {
    blocks[block.blockId] = cloneBlockDefault(block);
  }
  return { blocks };
}

export function createDefaultSheetsMap(): Record<string, WorkspaceSheetData> {
  const sheets: Record<string, WorkspaceSheetData> = {};
  for (const def of WORKSPACE_SHEETS_CATALOG) {
    if (def.kind === "sheet") {
      sheets[def.sheetId] = createDefaultSheetData(def.sheetId);
    }
  }
  return sheets;
}
