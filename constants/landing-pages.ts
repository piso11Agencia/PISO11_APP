import type {
  CaseDeepDiveItem,
  CaseStatItem,
  PlanRoiStep,
  SimpleCaseCard,
  SubpageCardLink,
  SubpageHeroProps,
  SubpagePlanItem,
  SubpageServiceGroup,
  SubpageStepItem,
} from "@/types/landing";

export const SUBPAGE_CLOSE_CTA_COPY = {
  title: "Empecemos por una auditoría gratis de tu perfil",
  description:
    "Revisamos tu marca y tus redes sociales y te contamos por dónde empezar. Te respondemos en 48 hs hábiles.",
  primaryCtaLabel: "Pedir auditoría gratis →",
  primaryCtaHref: "/auditoria-gratis/",
  secondaryCtaLabel: "Escribinos por WhatsApp",
  footnote: "Te responde una persona · Lunes a viernes de 9 a 18 · Sin compromiso",
} as const;

export const SERVICIOS_HERO: SubpageHeroProps = {
  crumbLabel: "Servicios",
  titlePrefix: "Servicios para ",
  titleHighlight: "vender más",
  titleSuffix: " y ordenar tu negocio.",
  lead: "Elegí según lo que necesitás hoy: conseguir clientes, construir marca u ordenar tus ventas. Si no sabés por dónde empezar, la auditoría gratis es el primer paso.",
  showCtas: true,
};

export const SERVICIOS_GROUPS: SubpageServiceGroup[] = [
  {
    id: "conseguir-clientes",
    title: "Conseguir clientes",
    subtitle: "Para que más personas te conozcan y te escriban.",
    cards: [
      {
        href: "/servicios/meta-ads/",
        title: "Publicidad en Meta (Instagram y Facebook)",
        description: "Campañas que se miden por consultas reales, no por likes.",
        ctaLabel: "Ver más →",
      },
      {
        href: "/servicios/google-ads/",
        title: "Google Ads",
        description:
          "Aparecé cuando tu cliente ya está buscando lo que vendés.",
        ctaLabel: "Ver más →",
      },
      {
        href: "/servicios/seo/",
        title: "SEO",
        description: "Que tu web aparezca en Google de forma orgánica.",
        ctaLabel: "Ver más →",
      },
    ],
  },
  {
    id: "construir-marca",
    title: "Construir marca",
    subtitle: "Para que tu negocio se vea y se sienta profesional.",
    alt: true,
    cards: [
      {
        href: "/servicios/redes-sociales/",
        title: "Redes sociales y contenido",
        description:
          "Contenido con criterio para que tu marca se vea profesional y constante.",
        ctaLabel: "Ver más →",
      },
      {
        href: "/servicios/branding/",
        title: "Branding e identidad visual",
        description: "Una marca clara, reconocible y con criterio.",
        ctaLabel: "Ver más →",
      },
      {
        href: "/servicios/diseno-web/",
        title: "Diseño web y landings",
        description: "Sitios rápidos, claros y preparados para medir.",
        ctaLabel: "Ver más →",
      },
    ],
  },
  {
    id: "ordenar-ventas",
    title: "Ordenar ventas",
    subtitle: "Para que ninguna consulta se pierda y todo tenga seguimiento.",
    cards: [
      {
        href: "/servicios/bots-whatsapp/",
        title: "Bots de WhatsApp con IA",
        description:
          "Un asistente que responde y califica consultas las 24 hs.",
        ctaLabel: "Ver más →",
      },
      {
        href: "/servicios/crm-kommo/",
        title: "CRM Kommo",
        description:
          "Todas tus consultas ordenadas en un solo lugar, con seguimiento.",
        ctaLabel: "Ver más →",
      },
      {
        href: "/servicios/oxso/",
        title: "Oxso: sistema de ventas",
        description:
          "El sistema de ventas que recomendamos para vender online.",
        ctaLabel: "Ver más →",
      },
      {
        href: "/servicios/consultoria/",
        title: "Consultoría estratégica",
        description: "Revisamos tu marketing y te decimos por dónde empezar.",
        ctaLabel: "Ver más →",
      },
    ],
  },
];

export const VENDER_ONLINE_HERO: SubpageHeroProps = {
  crumbLabel: "Vender online",
  titlePrefix: "Vendé online desde tu local, ",
  titleHighlight: "sin complicarte.",
  lead: "Elegimos con vos la plataforma que mejor se adapta a tu negocio, la dejamos funcionando y la conectamos con tu publicidad para que cada venta se mida.",
  showCtas: true,
  whatsappTopic: "vender online",
};

export const VENDER_ONLINE_PLATFORMS: SubpageCardLink[] = [
  {
    href: "https://oxso.store",
    title: "Oxso",
    description:
      "Sistema de ventas y tienda online para negocios con sucursales y catálogo propio.",
    ctaLabel: "Conocer Oxso →",
    external: true,
  },
  {
    href: "https://pedix.app",
    title: "Pedix",
    description: "Carta digital y pedidos por WhatsApp para gastronomía.",
    ctaLabel: "Conocer Pedix →",
    external: true,
  },
  {
    href: "https://fu.do",
    title: "Fudo",
    description: "Gestión de locales gastronómicos: salón, delivery y caja.",
    ctaLabel: "Conocer Fudo →",
    external: true,
  },
];

export const VENDER_ONLINE_STEPS: SubpageStepItem[] = [
  {
    title: "1. Elegimos",
    description: "Analizamos cómo vendés hoy y qué plataforma te conviene.",
  },
  {
    title: "2. Configuramos",
    description: "Cargamos tu catálogo, medios de pago y envíos.",
  },
  {
    title: "3. Conectamos",
    description: "Asociamos el Pixel y tu WhatsApp para medir cada pedido.",
  },
  {
    title: "4. Promocionamos",
    description: "Campañas en Meta y Google que llevan clientes a tu tienda.",
  },
];

export const CASOS_HERO: SubpageHeroProps = {
  crumbLabel: "Casos de éxito",
  titlePrefix: "Casos de éxito: cuando la información se ordena, ",
  titleHighlight: "la facturación sube.",
  lead: "Una cuenta bien armada, un WhatsApp conectado y un Pixel que registra cada venta cambian lo que hace Meta con tu dinero. Así lo trabajamos en Piso 11.",
  showCtas: true,
  whatsappTopic: "casos de éxito",
};

export const CASOS_STATS: CaseStatItem[] = [
  {
    value: "$12 a $21",
    label: "de ventas por cada $1 invertido",
    note: "Rango mensual durante 3 meses seguidos",
  },
  {
    value: "+$30 M",
    label: "de inversión publicitaria gestionada",
    note: "En una sola cuenta, en el mismo trimestre",
  },
  {
    value: "+30",
    label: "cuentas publicitarias activas",
    note: "Negocios de gastronomía, salud, educación e industria",
  },
];

export const CASOS_DEEP_DIVES: CaseDeepDiveItem[] = [
  {
    title: "Recuperamos tu portfolio comercial",
    href: "/casos-de-exito/portfolio-comercial/",
    columns: [
      {
        heading: "Qué pasa",
        body: "Tu página, tu cuenta publicitaria, tu Instagram y tu WhatsApp viven dentro de un portfolio comercial (antes, Business Manager). Si lo creó un ex proveedor, un ex empleado o alguien que ya no está, puede quedar fuera de tu alcance, con la inversión frenada y sin saber quién es el dueño.",
      },
      {
        heading: "Qué hacemos",
        body: "Reconstruimos la titularidad del portfolio con los canales oficiales de Meta, ordenamos la documentación que piden, sumamos administradores de confianza y activamos la verificación en dos pasos.",
      },
      {
        heading: "Qué cambia en tu negocio",
        body: "Tus activos vuelven a estar bajo tu control, la publicidad deja de depender de una sola persona y cada campaña se puede medir y escalar sin sobresaltos.",
      },
    ],
  },
  {
    title: "Conectamos WhatsApp y tus activos de Meta",
    href: "/casos-de-exito/whatsapp-y-activos/",
    columns: [
      {
        heading: "Qué pasa",
        body: "Para optimizar tus anuncios, Meta necesita ver tu página, tu Instagram, tu catálogo y tu WhatsApp conectados entre sí. Cuando uno falla (número bloqueado, vínculo roto, permisos faltantes), las campañas rinden menos y las consultas se pierden.",
      },
      {
        heading: "Qué hacemos",
        body: "Reclamamos ante el soporte de Meta que corresponda según cada caso, reconectamos cada activo con los permisos correctos y probamos el recorrido completo: del anuncio al mensaje que llega.",
      },
      {
        heading: "Qué cambia en tu negocio",
        body: "Las consultas llegan, el equipo las ve y Meta recibe señales para entregar tus anuncios a quien más probabilidades tiene de comprar.",
      },
    ],
  },
  {
    title: "Conectamos tus ventas con la publicidad",
    href: "/casos-de-exito/pixel-y-ventas/",
    columns: [
      {
        heading: "Qué pasa",
        body: "Si tu tienda corre sobre Fudo, Pedix, Oxso u otra plataforma, la publicidad queda a ciegas: nadie sabe qué anuncio trajo qué pedido. Y lo que no se mide no se puede mejorar.",
      },
      {
        heading: "Qué hacemos",
        body: "Asociamos el Pixel y los eventos de compra con tu web o tu plataforma de ventas, verificamos que cada pedido se registre con su valor y armamos un tablero simple para ver la inversión contra la facturación.",
      },
      {
        heading: "Qué cambia en tu negocio",
        body: 'Pasás de "creo que funciona" a "por cada $1 invertido vuelven $X". Con esa información decidimos dónde sumar presupuesto y dónde cortarlo.',
      },
    ],
  },
];

export const CASOS_MORE_CARDS: SimpleCaseCard[] = [
  {
    title: "Mochi Plus: Google Ads recuperado",
    description:
      "Llegó con una cuenta de Google Ads mal gestionada. La reestructuramos, la dejamos configurada con la medición correcta y hoy sigue funcionando muy bien.",
  },
  {
    title: "Agrofina: API de WhatsApp en Meta",
    description:
      "Creamos la API oficial de WhatsApp desde Meta for Developers, para que la empresa atienda y automatice sus consultas por la vía autorizada.",
  },
  {
    title: "Estudio jurídico, educación, salud, industria",
    description:
      "También trabajamos con Ganem, Suino, Turín Limpieza, Equipo FAO, Academia Ingresar, Lebron, Miroli GNC, GMKT, Colegio San Cayetano y SoHaus.",
  },
];

export const PLANES_HERO: SubpageHeroProps = {
  crumbLabel: "Planes",
  titlePrefix: "Planes pensados para cada ",
  titleHighlight: "objetivo.",
  lead: "Flexibles y adaptados a tu negocio. Los valores son puntos de partida: la propuesta final depende de lo que necesites.",
};

export const PLANES_ROI_STEPS: PlanRoiStep[] = [
  {
    label: "Invertís",
    highlightValue: "$500.000",
    highlightColor: "#fff",
    description: "en publicidad en un mes",
  },
  {
    label: "Con un ROAS de 12",
    highlightValue: "$6.000.000",
    highlightColor: "#fff",
    description: "en ventas registradas",
  },
  {
    label: "El resultado",
    highlightValue: "La gestión se paga sola",
    highlightColor: "#B8FF1F",
    description: "y te queda margen para crecer",
  },
];

export const PLANES_SUBPAGE_ITEMS: SubpagePlanItem[] = [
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
    whatsappTopic: "el plan Publicidad",
    ctaLabel: "Consultar propuesta",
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
    whatsappTopic: "el plan Marketing integral",
    ctaLabel: "Consultar propuesta",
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
    whatsappTopic: "el plan Marca + Web",
    ctaLabel: "Consultar propuesta",
  },
];

export const PLANES_SEPARATE_SERVICES: SubpageCardLink[] = [
  {
    href: "/servicios/meta-ads/",
    title: "Publicidad en Meta (Instagram y Facebook)",
    description: "Consultá",
    ctaLabel: "Ver más →",
  },
  {
    href: "/servicios/google-ads/",
    title: "Google Ads",
    description: "Consultá",
    ctaLabel: "Ver más →",
  },
  {
    href: "/servicios/redes-sociales/",
    title: "Redes sociales y contenido",
    description: "Consultá",
    ctaLabel: "Ver más →",
  },
  {
    href: "/servicios/branding/",
    title: "Branding e identidad visual",
    description: "Consultá",
    ctaLabel: "Ver más →",
  },
  {
    href: "/servicios/diseno-web/",
    title: "Diseño web y landings",
    description: "Consultá",
    ctaLabel: "Ver más →",
  },
  {
    href: "/servicios/bots-whatsapp/",
    title: "Bots de WhatsApp con IA",
    description: "Consultá",
    ctaLabel: "Ver más →",
  },
  {
    href: "/servicios/crm-kommo/",
    title: "CRM Kommo",
    description: "Consultá",
    ctaLabel: "Ver más →",
  },
  {
    href: "/servicios/oxso/",
    title: "Oxso: sistema de ventas",
    description: "Consultá",
    ctaLabel: "Ver más →",
  },
  {
    href: "/servicios/seo/",
    title: "SEO",
    description: "Consultá",
    ctaLabel: "Ver más →",
  },
  {
    href: "/servicios/consultoria/",
    title: "Consultoría estratégica",
    description: "Consultá",
    ctaLabel: "Ver más →",
  },
];

export const NOSOTROS_HERO: SubpageHeroProps = {
  crumbLabel: "Nosotros",
  titlePrefix: "Una agencia de Tucumán que trabaja ",
  titleHighlight: "con medición.",
  lead: "Somos PISO 11. Combinamos estrategia, creatividad y datos para que tu marketing se traduzca en consultas y ventas.",
};

export const NOSOTROS_WORK_METHOD: SubpageStepItem[] = [
  {
    title: "Medimos",
    description:
      "Cada campaña se evalúa por consultas reales, no por métricas de vanidad.",
  },
  {
    title: "Te hablamos claro",
    description: "Reportes simples y una persona que te responde.",
  },
  {
    title: "Ordenamos el proceso",
    description: "De la publicidad al WhatsApp y al seguimiento de ventas.",
  },
];
