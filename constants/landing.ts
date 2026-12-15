import type {
  AudienceCardItem,
  BotFlowStep,
  BrandLogo,
  CaseItem,
  ChatMessageItem,
  FaqItem,
  GoogleReviewItem,
  LandingNavLink,
  PainPointCard,
  PricingPlanItem,
  ProcessStepItem,
  ServiceCardItem,
} from "@/types/landing";

export const WA_NUMBER = "5493812409083";

export const WA_BASE_URL =
  "https://wa.me/5493812409083?text=Hola%20vengo%20de%20su%20p%C3%A1gina%20web%2C%20quiero%20info%20de%20sus%20servicios";

const WA_TOPIC_BASE =
  "https://wa.me/5493812409083?text=Hola%20vengo%20de%20su%20p%C3%A1gina%20web%2C%20quiero%20info%20de%20";

export function buildWaTopicUrl(topic: string): string {
  return `${WA_TOPIC_BASE}${encodeURIComponent(topic)}`;
}

export const LANDING_NAV_LINKS: LandingNavLink[] = [
  { href: "/servicios/", label: "Servicios" },
  { href: "/vender-online/", label: "Vender online" },
  { href: "/casos-de-exito/", label: "Casos de éxito" },
  { href: "/planes/", label: "Planes" },
  { href: "/nosotros/", label: "Nosotros" },
];

export const BRAND_LOGOS: BrandLogo[] = [
  { src: "/logos/academia-ingresar.png", height: 34, alt: "academia ingresar" },
  { src: "/logos/equipo-fao.png", height: 44, alt: "equipo fao" },
  {
    src: "/logos/escencial-consultores.png",
    height: 30,
    alt: "escencial consultores",
  },
  { src: "/logos/miroli-gnc.png", height: 24, alt: "miroli gnc" },
  {
    src: "/logos/colegio-san-cayetano.png",
    height: 50,
    alt: "colegio san cayetano",
  },
  { src: "/logos/ganem.png", height: 36, alt: "ganem" },
  { src: "/logos/industria-zanidi.png", height: 40, alt: "industria zanidi" },
  { src: "/logos/b-agro-soluciones.png", height: 34, alt: "b agro soluciones" },
  { src: "/logos/actas-horizontal.png", height: 28, alt: "actas horizontal" },
  { src: "/logos/club-de-estetica.png", height: 30, alt: "club de estetica" },
  { src: "/logos/suino.png", height: 38, alt: "suino" },
  { src: "/logos/lebron.png", height: 30, alt: "lebron" },
  { src: "/logos/so-haus.png", height: 46, alt: "so haus" },
  { src: "/logos/leandro-bustos.png", height: 38, alt: "leandro bustos" },
  { src: "/logos/academia-lynor.png", height: 42, alt: "academia lynor" },
];

export const PAIN_POINT_CARDS: PainPointCard[] = [
  {
    href: "/servicios/meta-ads/",
    title: "No me llegan clientes",
    description:
      "Campañas en Meta y Google que se miden por consultas reales.",
    ctaLabel: "Ver cómo →",
  },
  {
    href: "/servicios/bots-whatsapp/",
    title: "Pierdo consultas por WhatsApp",
    description: "Un asistente con IA que responde, califica y agenda las 24 hs.",
    ctaLabel: "Ver cómo →",
  },
  {
    href: "/servicios/branding/",
    title: "Mi marca no se ve profesional",
    description: "Identidad, redes y web que transmiten confianza.",
    ctaLabel: "Ver cómo →",
  },
  {
    href: "/casos-de-exito/",
    title: "Invierto y no sé qué vuelve",
    description:
      "Ordenamos tus cuentas y tus datos para que cada peso se mida.",
    ctaLabel: "Ver casos →",
  },
];

export const SERVICES_GRID: ServiceCardItem[] = [
  {
    id: "meta-ads",
    icon: "bars",
    title: "Publicidad en redes sociales",
    description:
      "Campañas en Meta, TikTok y más, para conseguir clientes de verdad.",
    href: "/servicios/meta-ads/",
    whatsappTopic: "Publicidad en redes sociales",
  },
  {
    id: "redes-sociales",
    icon: "camera",
    title: "Contenido y redes sociales",
    description:
      "Estrategia de contenidos que conecta, posiciona y genera oportunidades.",
    href: "/servicios/redes-sociales/",
    whatsappTopic: "Contenido y redes sociales",
  },
  {
    id: "branding",
    icon: "triangle",
    title: "Branding e identidad visual",
    description: "Marcas con personalidad que se destacan y generan confianza.",
    href: "/servicios/branding/",
    whatsappTopic: "Branding e identidad visual",
  },
  {
    id: "diseno-web",
    icon: "monitor",
    title: "Sitios web y landings",
    description:
      "Webs rápidas, modernas y enfocadas en convertir visitas en clientes.",
    href: "/servicios/diseno-web/",
    whatsappTopic: "Sitios web y landings",
  },
  {
    id: "consultoria",
    icon: "pie",
    title: "Consultoría estratégica",
    description:
      "Análisis, planificación y acompañamiento para que tu marketing crezca.",
    href: "/servicios/consultoria/",
    whatsappTopic: "Consultoría estratégica",
  },
];

export const AUDIENCE_CARDS: AudienceCardItem[] = [
  {
    id: "pymes",
    icon: "cart",
    title: "Pymes y comercios",
    description: "Que necesitan atraer más clientes y vender más.",
  },
  {
    id: "servicios",
    icon: "team",
    title: "Empresas de servicios",
    description: "Que buscan posicionarse y generar oportunidades constantes.",
  },
  {
    id: "marcas",
    icon: "rocket",
    title: "Marcas en crecimiento",
    description: "Que quieren profesionalizar su marketing y escalar.",
  },
  {
    id: "profesionales",
    icon: "person",
    title: "Profesionales y estudios",
    description: "Que buscan visibilidad y más consultas.",
  },
];

export const BOT_FEATURES: string[] = [
  "Responde en el momento, con tono natural y el estilo de tu marca",
  "Informa servicios y precios orientativos, sin inventar datos",
  "Registra cada contacto en una planilla: nombre, interés, mail y estado",
  "Agenda reuniones en Google Calendar con enlace de Meet",
  "Deriva a una persona de tu equipo cuando hace falta",
  "Recuerda la charla para no repetir preguntas",
];

export const BOT_TECH_CHIPS: string[] = [
  "n8n",
  "WhatsApp Cloud API",
  "Inteligencia artificial",
  "Google Sheets, Calendar y Meet",
  "Kommo CRM",
  "Oxso",
];

export const BOT_CHAT_PREVIEW: ChatMessageItem[] = [
  { id: "m1", variant: "sys", text: "Ejemplo de conversación · 23:40 hs" },
  { id: "m2", variant: "out", text: "Hola, ¿hacen publicidad en redes?" },
  {
    id: "m3",
    variant: "in",
    text: "¡Hola! Soy el asistente virtual. Sí, trabajamos campañas en Meta y Google. ¿Con quién tengo el gusto?",
  },
  { id: "m4", variant: "out", text: "Soy Laura, tengo una tienda de ropa" },
  {
    id: "m5",
    variant: "in",
    text: "Un gusto, Laura. Te cuento opciones y valores orientativos. ¿Querés que agendemos una videollamada con el equipo?",
  },
  { id: "m6", variant: "out", text: "Sí, mañana a las 11" },
  {
    id: "m7",
    variant: "in",
    text: "Listo, quedó agendada. Te enviamos la invitación por mail y el enlace de Meet.",
  },
];

export const BOT_FLOW_STEPS: BotFlowStep[] = [
  {
    number: "01",
    title: "Diseñamos la conversación",
    description:
      "Definimos qué tiene que saber y responder el bot, el tono de tu marca y cuándo pasa a una persona.",
  },
  {
    number: "02",
    title: "Conectamos tu WhatsApp",
    description:
      "Lo integramos a la API oficial de WhatsApp Business con un número dedicado a tu negocio.",
  },
  {
    number: "03",
    title: "Automatizamos con n8n",
    description:
      "Planilla de contactos, agenda con Meet y avisos al equipo, todo funcionando solo.",
  },
  {
    number: "04",
    title: "Probamos y ajustamos",
    description:
      "Lo ponemos en marcha, revisamos las primeras conversaciones y lo afinamos.",
  },
];

export const PROCESS_STEPS: ProcessStepItem[] = [
  {
    number: "01",
    icon: "clipboard",
    title: "Pedís tu auditoría",
    description: "Completás el formulario o nos escribís por WhatsApp.",
    tag: "Sin costo",
  },
  {
    number: "02",
    icon: "search",
    title: "Analizamos tu negocio",
    description: "Revisamos tu marca y tus redes sociales.",
    tag: "Sin compromiso",
  },
  {
    number: "03",
    icon: "map",
    title: "Te presentamos el plan",
    description: "Propuesta a medida, con plazos y objetivos claros.",
    tag: "A tu medida",
  },
];

export const PRICING_PLANS: PricingPlanItem[] = [
  {
    id: "publicidad",
    title: "Publicidad",
    features: [
      "Estrategia de campañas",
      "Gestión y optimización",
      "Reportes y seguimiento",
    ],
    pricePrefix: "Desde",
    priceAmount: "$180.000",
    priceSuffix: "/mes",
    whatsappTopic: "Publicidad",
  },
  {
    id: "marketing-integral",
    title: "Marketing integral",
    badge: "MÁS ELEGIDO",
    highlighted: true,
    features: [
      "Publicidad en redes y Google",
      "Contenido para redes",
      "Estrategia y acompañamiento",
      "Reportes de resultados",
    ],
    pricePrefix: "Desde",
    priceAmount: "$350.000",
    priceSuffix: "/mes",
    whatsappTopic: "Marketing integral",
  },
  {
    id: "marca-web",
    title: "Marca + Web",
    features: [
      "Identidad visual",
      "Sitio web o landing",
      "Contenido inicial",
      "Publicidad opcional",
    ],
    pricePrefix: "Desde",
    priceAmount: "$400.000",
    whatsappTopic: "Marca + Web",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "¿Qué incluye la auditoría gratis?",
    answer:
      "Es una auditoría gratuita de tu perfil: revisamos tu marca y tus redes sociales y te mostramos qué está funcionando, qué no y por dónde empezar. No incluye la revisión de campañas ni de configuraciones de publicidad. Es sin costo y sin compromiso: te la presentamos por WhatsApp o en una llamada corta.",
  },
  {
    question: "¿Trabajan con empresas de todo el país?",
    answer:
      "Sí. Estamos en San Miguel de Tucumán y trabajamos con negocios de toda la Argentina. Todo el proceso es online: reuniones por videollamada y seguimiento por WhatsApp.",
  },
  {
    question: "¿Cuánto tiempo tardamos en ver resultados?",
    answer:
      "Depende del rubro, la inversión y el punto de partida. En publicidad suelen verse las primeras consultas en las primeras semanas; en contenido y marca, el crecimiento se construye mes a mes. En la auditoría de tu perfil te contamos qué podés esperar en tu caso.",
  },
  {
    question: "¿Qué necesito para empezar?",
    answer:
      "Solo contarnos sobre tu negocio. Pedís tu auditoría gratis, analizamos tu marca, tus redes y tu publicidad, y te presentamos un plan a medida con plazos y objetivos claros.",
  },
];

export const LEAD_SERVICE_OPTIONS: string[] = [
  "Publicidad en redes sociales",
  "Contenido y redes sociales",
  "Branding e identidad visual",
  "Sitios web y landings",
  "Consultoría estratégica",
  "Bots de WhatsApp con IA",
];

export const GOOGLE_REVIEWS: GoogleReviewItem[] = [
  {
    name: "Colegio San Cayetano",
    avatar: "/img/av-san-cayetano.png",
    quote:
      "“Excelentes en todo! Nos acompañaron, creamos formas de trabajar para que la comunidad del colegio, pueda estar informada. La comunicación digital con la Agencia, fue excelente. Recomendables 100%. Gracias”",
  },
  {
    name: "Don Héctor Fiambres de Cerdo",
    avatar: "/img/av-don-hector.png",
    quote:
      "“Excelentesss!!! Con los unicos que pude aumentar mi facturación. Vale la pena. Abrazos Ariel y Emanuel”",
  },
  {
    name: "Ana Brandan",
    avatar: "/img/av-ana-brandan.png",
    quote:
      "“Un exelente equipo. Los resultados se ven rápido. Prolijos creativos y profesionales. Sin duda mis campañas serán siempre con ellos ya que entendieron a la perfección mi necesidad y usaron la estrategia correcta para que genere mucho más clientes.”",
  },
  {
    name: "Alba Valeria Cruz",
    initial: "a",
    bg: "#A94BC0",
    quote:
      "“Estoy super feliz de haberlos encontrado! me resolvieron la vida con los accesos a mis cuentas profesionales. Me ayudaron a que muchas mas personas me conozcan y pueda tener mas pacientes. Gracias chicos!!!”",
  },
];

export const GOOGLE_REVIEWS_URL = "https://share.google/TJx9KAQtQ4RwLyoeF";

export const CASES: CaseItem[] = [
  {
    id: "ingresar",
    name: "Academia Ingresar",
    logo: "/logos/academia-ingresar-c.png",
    sector: "Educación y formación",
    featured: true,
    cardMetric: "+3.000",
    cardMetricLabel: "alumnos ingresados",
    cardServices: "Marketing digital integral",
    summary:
      "Gestionamos sus redes sociales, campañas publicitarias y desarrollo web, acompañando la promoción de sus programas de preparación e ingreso a las fuerzas de seguridad.",
    services: [
      "Gestión de redes sociales",
      "Campañas publicitarias",
      "Desarrollo web",
    ],
    results: [
      { value: "+3.000", label: "alumnos ingresados" },
      { value: "+10.000", label: "seguidores orgánicos en TikTok" },
    ],
    resultsNote: "Resultados informados por la marca.",
    instagram: "@academia.ingresar",
    website: "www.academiaingresar.com.ar",
  },
  {
    id: "fao",
    name: "Equipo FAO",
    logo: "/logos/equipo-fao-c.png",
    sector: "Formación profesional en salud",
    cardMetric: "+1.000",
    cardMetricLabel: "alumnos por año",
    cardServices: "Marketing digital integral",
    summary:
      "Trabajamos en la gestión de redes sociales, publicidad digital y desarrollo web para promocionar sus diplomaturas y capacitaciones.",
    services: [
      "Gestión de redes sociales",
      "Publicidad digital",
      "Desarrollo web",
    ],
    results: [{ value: "+1.000", label: "alumnos por año" }],
    resultsNote: "Resultados informados por la marca.",
    instagram: "@equipo_fao",
    website: "www.equipofao.com.ar",
  },
  {
    id: "suino",
    name: "Suino Fiambres y Embutidos",
    logo: "/logos/suino-c.png",
    sector: "Industria alimenticia",
    cardMetric: "+30",
    cardMetricLabel: "nuevos distribuidores",
    cardServices: "Meta Ads, Google Ads y Google Shopping",
    summary:
      "Gestionamos publicidad en distintas plataformas para ayudar a la empresa a llegar a potenciales distribuidores y fortalecer su presencia digital.",
    services: [
      "Meta Ads",
      "Google Ads",
      "Google Shopping",
      "Perfil de Empresa en Google",
    ],
    results: [{ value: "+30", label: "nuevos distribuidores" }],
    resultsNote: "Resultados informados por la marca.",
  },
  {
    id: "ganem",
    name: "Estudio Jurídico Ganem",
    logo: "/logos/ganem-c.png",
    sector: "Servicios jurídicos",
    cardMetric: "+10",
    cardMetricLabel: "nuevos clientes por mes",
    cardServices: "Desarrollo web y publicidad digital",
    summary:
      "Diseñamos su página web y gestionamos publicidad digital para acompañar la captación de consultas de personas interesadas en sus servicios jurídicos.",
    services: ["Desarrollo web", "Publicidad digital"],
    results: [{ value: "+10", label: "nuevos clientes por mes" }],
    resultsNote: "Resultados informados por la marca.",
    website: "www.estudiojuridicoganem.com.ar",
  },
  {
    id: "zanidi",
    name: "Industria Zanidi",
    logo: "/logos/industria-zanidi-c.png",
    sector: "Industria y comercio electrónico",
    cardMetric: "Ecommerce",
    cardMetricSmall: true,
    cardMetricLabel: "+ kit de identidad de marca",
    cardServices: "Ecommerce e identidad de marca",
    summary:
      "Trabajamos en el desarrollo de su tienda online y en la creación de su kit de identidad de marca, integrando su presencia visual con su canal digital de ventas.",
    services: ["Desarrollo de ecommerce", "Kit de identidad de marca"],
    results: [
      { value: "Ecommerce", label: "Tienda online a medida", small: true },
      { value: "Identidad", label: "Kit de identidad de marca", small: true },
    ],
    resultsNote: "Entregables del trabajo.",
    website: "www.industriazanidi.com.ar",
  },
  {
    id: "cayetano",
    name: "Colegio San Cayetano",
    logo: "/logos/colegio-san-cayetano-c.png",
    sector: "Educación",
    cardMetric: "+800",
    cardMetricLabel: "seguidores orgánicos obtenidos",
    cardServices: "Redes sociales, contenido y marca",
    summary:
      "Trabajamos en su comunicación en redes sociales, contenidos y elementos de identidad visual.",
    services: [
      "Redes sociales",
      "Creación de contenido",
      "Diseño de logo y kit de marca",
    ],
    results: [{ value: "+800", label: "seguidores orgánicos obtenidos" }],
    resultsNote: "Resultados informados por la marca.",
    instagram: "@colsancayetanotucuman.oficial",
  },
  {
    id: "escencial",
    name: "Escencial Consultora",
    logo: "/logos/escencial-consultores-c.png",
    sector: "Educación y capacitación",
    summary:
      "Gestionamos campañas publicitarias para promocionar cursos y capacitaciones de la consultora.",
    services: ["Gestión de campañas publicitarias"],
    results: [
      {
        value: "Gestión de campañas publicitarias",
        label: "Servicio principal",
        small: true,
      },
    ],
    instagram: "@escencialconsultora",
    website: "www.escencialconsultora.com.ar",
  },
  {
    id: "lynor",
    name: "Academia Lynor",
    logo: "/logos/academia-lynor-c.png",
    sector: "Educación",
    summary:
      "Gestionamos campañas publicitarias para promocionar su oferta educativa y acompañar la captación de alumnos.",
    services: ["Campañas en Meta Ads"],
    results: [{ value: "+100", label: "alumnos por mes" }],
    resultsNote: "Resultados informados por la marca.",
  },
  {
    id: "actas",
    name: "Actas para Ciudadanía",
    logo: "/logos/actas-horizontal-c.png",
    sector: "Servicios y trámites",
    summary:
      "Gestionamos publicidad y presencia digital en plataformas de Meta y Google para promocionar sus servicios.",
    services: [
      "Meta Ads",
      "Google Ads",
      "Google Shopping",
      "Perfil de Empresa en Google",
    ],
    results: [{ value: "Meta Ads", label: "Servicio principal", small: true }],
  },
  {
    id: "lebron",
    name: "Lebrom Indumentaria",
    logo: "/logos/lebron-c.png",
    sector: "Indumentaria",
    summary:
      "Gestionamos campañas publicitarias para acompañar la comercialización de indumentaria.",
    services: ["Campañas en Meta Ads"],
    results: [
      {
        value: "Campañas en Meta Ads",
        label: "Servicio principal",
        small: true,
      },
    ],
  },
  {
    id: "colmenares",
    name: "Colmenares Mata",
    logo: "/logos/colmenares-mata-c.png",
    sector: "Gestión de redes y publicidad",
    summary:
      "Trabajamos en la comunicación digital de la marca, combinando gestión de redes sociales con publicidad.",
    services: ["Gestión de redes sociales", "Publicidad"],
    results: [
      {
        value: "Gestión de redes sociales",
        label: "Servicio principal",
        small: true,
      },
    ],
  },
  {
    id: "bagro",
    name: "B Agro",
    logo: "/logos/b-agro-soluciones-c.png",
    sector: "Agro y negocios",
    summary:
      "Trabajamos en la estrategia de posicionamiento de marca y brindamos consultoría de negocios, junto con producción y edición de contenido audiovisual.",
    services: [
      "Posicionamiento de marca",
      "Consultoría de negocios",
      "Filmación y edición de videos",
    ],
    results: [
      {
        value: "Posicionamiento de marca",
        label: "Servicio principal",
        small: true,
      },
    ],
  },
  {
    id: "bustos",
    name: "Ing. Leandro Bustos",
    logo: "/logos/leandro-bustos-c.png",
    sector: "Marca personal profesional",
    summary:
      "Desarrollamos acciones de posicionamiento profesional, consultoría de negocios y producción audiovisual para fortalecer su comunicación.",
    services: [
      "Posicionamiento de marca",
      "Consultoría de negocios",
      "Filmación y edición de videos",
    ],
    results: [
      {
        value: "Posicionamiento de marca",
        label: "Servicio principal",
        small: true,
      },
    ],
  },
];

export const FEATURED_CASES: CaseItem[] = CASES.slice(0, 6);
