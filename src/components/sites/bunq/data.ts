
export const SITE = "#";
export const ASSET = "/sites/bunq";

export type MenuLink = { label: string; href: string; icon: string; color: string };
export type MenuGroup = { title: string; links: MenuLink[]; split?: boolean };
export type NavMenu = { label: string; key: string; groups: MenuGroup[] };

const l = (label: string, path: string, icon: string, color: string): MenuLink => ({
  label,
  href: path.startsWith("http") ? path : `${SITE}${path}`,
  icon,
  color,
});

export const NAV_MENUS: NavMenu[] = [
  {
    label: "Personal",
    key: "personal",
    groups: [
      {
        title: "Explora",
        links: [
          l("Ahorro", "/es-es/personal/discover/savings", "cuenta-de-ahorro", "rgb(67, 181, 242)"),
          l("Cuentas", "/es-es/personal/discover/accounts", "cuentas", "rgb(38, 199, 195)"),
          l("Pagos", "/es-es/personal/discover/payments", "pagos", "rgb(22, 224, 196)"),
          l("Internacional", "/es-es/personal/discover/international", "internacional", "rgb(41, 204, 136)"),
          l("Tarjetas", "/es-es/personal/discover/cards", "hasta-5-tarjetas-fisicas-y-25-digitales", "rgb(45, 178, 73)"),
        ],
      },
      {
        title: "Descubre",
        links: [
          l("Banca Personal", "/es-es/personal", "cuentas", "rgb(0, 211, 183)"),
          l("Para Estudiantes", "/es-es/personal/use-cases/students", "para-estudiantes", "rgb(41, 204, 136)"),
          l("Para Expats", "/es-es/personal/use-cases/expats", "para-expats", "rgb(45, 178, 73)"),
          l("Para Parejas", "/es-es/personal/use-cases/couples", "bunq-pro-gratis-para-quien-quieras", "rgb(250, 200, 0)"),
          l("Para Padres", "/es-es/personal/use-cases/parents", "para-padres", "rgb(250, 170, 0)"),
        ],
      },
      {
        title: "Planes Bancarios",
        links: [
          l("bunq Savings", "/es-es/personal/plans/bunq-savings", "bunq-savings", "rgb(250, 170, 0)"),
          l("bunq Core", "/es-es/personal/plans/bunq-core", "bunq-core", "rgb(22, 224, 196)"),
          l("bunq Pro", "/es-es/personal/plans/bunq-pro", "bunq-pro", "rgb(0, 136, 255)"),
          l("bunq Elite", "/es-es/personal/plans/bunq-elite", "bunq-elite", "rgb(240, 0, 135)"),
          l("Comparar Planes", "/es-es/personal/plans", "comparar-planes", "rgb(0, 136, 255)"),
        ],
      },
      {
        title: "Funciones",
        links: [
          l("Cuentas de Ahorro", "/es-es/personal/features/savings-accounts", "cuenta-de-ahorro", "rgb(250, 200, 0)"),
          l("Depósitos a plazo", "/es-es/personal/features/term-deposits", "depositos-a-plazo", "rgb(250, 170, 0)"),
          l("Cuentas Conjuntas", "/es-es/personal/features/joint-accounts", "cuentas-conjuntas", "rgb(255, 120, 25)"),
          l(
            "Cuentas Internacionales",
            "/es-es/personal/features/international-bank-accounts-and-foreign-currencies",
            "internacional",
            "rgb(230, 50, 35)",
          ),
          l("Tarjeta de crédito", "/es-es/personal/features/credit-cards", "hasta-5-tarjetas-fisicas-y-25-digitales", "rgb(255, 45, 85)"),
        ],
      },
    ],
  },
  {
    label: "Empresa",
    key: "business",
    groups: [
      {
        title: "Descubre",
        links: [
          l("Banca para Empresas", "/es-es/business", "banca-para-empresas", "rgb(67, 181, 242)"),
          l("Para Autónomos", "/es-es/business/use-cases/freelancer", "para-autonomos", "rgb(38, 199, 195)"),
          l("Para Pymes", "/es-es/business/use-cases/sme", "para-pymes", "rgb(22, 224, 196)"),
          l("Para bunq como servicio", "/es-es/business/use-cases/baas", "para-bunq-como-servicio", "rgb(45, 178, 73)"),
        ],
      },
      {
        title: "Planes Bancarios",
        links: [
          l("bunq Business", "/es-es/business/plans/bunq-business", "bunq-savings", "rgb(250, 170, 0)"),
          l("bunq Business Pro", "/es-es/business/plans/bunq-pro", "bunq-pro", "rgb(0, 136, 255)"),
          l("bunq Business Elite", "/es-es/business/plans/bunq-elite", "bunq-elite", "rgb(240, 0, 135)"),
          l("Comparar Planes", "/es-es/business/plans", "comparar-planes", "rgb(0, 136, 255)"),
        ],
      },
      {
        title: "Funciones",
        split: true,
        links: [
          l("Cuentas de Empresa", "/es-es/business/features/bank-accounts", "cuenta-bancaria-y-cuenta-conjunta", "rgb(200, 52, 214)"),
          l(
            "Cuentas Internacionales",
            "/es-es/business/features/international-bank-accounts-and-foreign-currencies",
            "internacional",
            "rgb(162, 47, 182)",
          ),
          l("Pagos", "https://help.bunq.com/es-es/topics/payments", "pagos-2", "rgb(124, 50, 229)"),
          l("Tap to Pay", "/es-es/business/features/tap-to-pay-on-iphone", "tap-to-pay", "rgb(27, 80, 204)"),
          l("Banca segura", "/es-es/about/security", "banca-segura", "rgb(0, 136, 255)"),
          l("Gestión de gastos", "/es-es/business/cards", "gestion-de-gastos", "rgb(250, 200, 0)"),
          l("Pago de Facturas", "https://help.bunq.com/es-es/articles/how-do-i-scan-or-upload-an-invoice", "pago-de-facturas", "rgb(250, 170, 0)"),
          l("Automatización", "https://help.bunq.com/es-es/topics/automation", "automatizacion", "rgb(255, 120, 25)"),
          l("Integraciones", "/es-es/business/features/integrations", "integraciones", "rgb(230, 50, 35)"),
          l("API", "/es-es/developers", "api", "rgb(255, 45, 85)"),
        ],
      },
    ],
  },
  {
    // The source labels this menu "Empresa" as well (its content is the About menu).
    label: "Empresa",
    key: "about",
    groups: [
      {
        title: "Sobre bunq",
        links: [
          l("Conoce bunq", "/es-es/about", "info-dot", "rgb(67, 181, 242)"),
          l("Sostenibilidad", "/es-es/about/sustainability", "sostenibilidad", "rgb(38, 199, 195)"),
          l("Seguridad", "/es-es/about/security", "banca-segura", "rgb(22, 224, 196)"),
          l("Prensa", "https://press.bunq.com/es-es/", "prensa", "rgb(41, 204, 136)"),
          l("Empleos", "https://careers.bunq.com/", "para-autonomos", "rgb(45, 178, 73)"),
          l("Eventos", "/es-es/about/updates", "eventos", "rgb(45, 178, 73)"),
        ],
      },
      {
        title: "Ayuda y Soporte",
        links: [
          l("Centro de Ayuda", "https://help.bunq.com/es-es/", "centro-de-ayuda", "rgb(250, 200, 0)"),
          l("Contáctanos", "/es-es/contact", "contactanos", "rgb(250, 170, 0)"),
          l("Informar de un problema", "/es-es/contact/report", "informar-de-un-problema", "rgb(255, 120, 25)"),
          l("Documentos Legales", "/es-es/documents", "documentos-legales", "rgb(230, 50, 35)"),
          l("Blog", "/es-es/blog", "blog", "rgb(255, 45, 85)"),
          l("Glosario", "/es-es/resources/glossary", "glosario", "rgb(255, 45, 85)"),
        ],
      },
    ],
  },
];

export const LINKS = {
  update: "#",
  home: "/es-es/discover/bunq-in-the-netherlands",

  login: "/login",
  signup: "/signup",
  dashboard: "/dashboard",
  download: "/signup",
  dgs: "#",
  blog: "#",
  
  personalPlans: "#planes",
  businessPlans: "#planes",
};

export const STATS = [
  {
    value: "100K",
    title: "Protegidos",
    text: "Tus depósitos están protegidos por el DGS neerlandés*.",
    color: "47, 155, 71",
  },
  {
    value: "22M+",
    title: "Usuarios",
    text: "Millones de personas en toda Europa confían en bunq para el día a día de sus finanzas.",
    color: "38, 199, 195",
  },
  {
    value: "24/7",
    title: "Soporte",
    text: "Recibe ayuda instantánea en tu idioma, cuando la necesites.",
    color: "51, 148, 215",
  },
];

export type QaRow = {
  title: string;
  text: string;
  image: string;
  imageSide: "left" | "right";
  cta?: { label: string; href: string };
};

export const QA_ROWS: QaRow[] = [
  {
    title: "¿bunq es un banco en los Países Bajos?",
    text: "Sí. bunq es un banco holandés con licencia completa, supervisado por De Nederlandsche Bank y con sede en Ámsterdam. Tus depósitos elegibles están protegidos hasta 100.000 € por el Sistema de Garantía de Depósitos de los Países Bajos.",
    image: "qa-bank-nl.jpg",
    imageSide: "left",
  },
  {
    title: "¿Puedo conseguir un IBAN neerlandés con bunq?",
    text: "Abre una cuenta bunq con un IBAN neerlandés y úsala para tu nómina, domiciliaciones, facturas y gastos del día a día en los Países Bajos.",
    image: "qa-iban.png",
    imageSide: "right",
  },
  {
    title: "¿Cómo abro una cuenta bunq?",
    text: "Crea tu cuenta desde la web, verifica tu identidad con tu DNI o pasaporte y empieza a gestionar tu dinero online. Sin apps y sin ir a una oficina.",
    image: "qa-open-account.webp",
    imageSide: "left",
  },
  {
    title: "¿bunq es un banco real?",
    text: "Sí. Fundado en 2012, bunq cuenta con la confianza de millones de personas en toda Europa gracias a su enfoque transparente y 100% digital. En los Países Bajos, puedes usar bunq para gestionar tu dinero de forma segura y sencilla, todo desde la web.",
    image: "qa-real-bank.jpg",
    imageSide: "right",
  },
  {
    title: "¿Cómo puedo ingresar dinero en mi cuenta bunq?",
    text: "Recarga tu cuenta bunq por transferencia bancaria, SEPA Instant, iDEAL, depósito en efectivo o depósito en cajero automático, según lo que tengas disponible desde tu panel web.",
    image: "qa-add-money.png",
    imageSide: "left"
  },
  {
    title: "¿De qué país es bunq?",
    text: "bunq se fundó en los Países Bajos y tiene su sede en Ámsterdam. Hoy ayudamos a personas y empresas de toda Europa, con funciones locales pensadas para el día a día bancario en los Países Bajos.",
    image: "qa-country.jpg",
    imageSide: "right"
  },
  {
    title: "¿Puedo usar bunq para recibir mi nómina?",
    text: "Sí. Usa tu IBAN holandés de bunq para recibir tu nómina en los Países Bajos, igual que con cualquier otra cuenta bancaria holandesa.",
    image: "qa-salary.png",
    imageSide: "left",
  },
  {
    title: "¿Puedo usar iDEAL con bunq?",
    text: "Sí. Puedes usar bunq para pagos con iDEAL en tiendas online y servicios neerlandeses.",
    image: "qa-ideal.jpg",
    imageSide: "right",
  },
];

export const COMPARE_PRODUCTS = ["bunq", "Revolut", "N26", "ING", "Wise"] as const;

export const COMPARE_ROWS: { feature: string; values: string[] }[] = [
  {
    feature: "Licencia bancaria",
    values: [
      "Licencia bancaria neerlandesa completa (bajo supervisión del DNB)",
      "Banco de la UE (licencia LT, con pasaporte europeo)",
      "Licencia bancaria DE completa (BaFin/BCE)",
      "Banco NL completo (supervisado por DNB)",
      "UK EMI (no es un banco de depósitos)",
    ],
  },
  {
    feature: "IBAN",
    values: [
      "IBAN NL; con Pro/Elite hasta 25 IBAN (NL, DE, FR, ES, BE, IT, IE)",
      "IBAN de LT; lanzamiento de IBAN local de NL",
      "IBAN DE; iDEAL a través de Wero",
      "IBAN NL con iDEAL",
      "IBAN BE; cuenta multimoneda",
    ],
  },
  {
    feature: "Funciones eco",
    values: [
      "Planta árboles con tus pagos con tarjeta",
      "Revolut Green: seguimiento de CO₂ (de pago)",
      "Impuesto interno al carbono; inversión ESG",
      "Préstamos verdes y de transición en grupo",
      "Sin funciones de banca ecológica para particulares",
    ],
  },
  {
    feature: "Privacidad de datos",
    values: [
      "RGPD; no vendemos tus datos",
      "RGPD; establece que los datos no se venden",
      "RGPD; tratamiento de datos en la UE",
      "RGPD; BCR aprobadas por la Autoridad Neerlandesa de Protección de Datos",
      "Tratamiento conforme al RGPD",
    ],
  },
];

export const FAQ: { q: string; a: string[]; link?: { label: string; href: string } }[] = [
  {
    q: "¿Mi dinero está protegido?",
    a: [
      "Sí. bunq tiene una licencia bancaria europea y los depósitos elegibles están protegidos por el Sistema de Garantía de Depósitos de los Países Bajos (DGS) hasta 100.000 € por depositante.",
    ],
    link: { label: "Más información", href: "#" },
  },
  {
    q: "¿Qué necesito para abrir una Cuenta Bancaria?",
    a: [
      "Necesitarás un navegador web, un documento de identidad aceptado, una dirección de residencia en un país del EEE compatible y tu Número de Identificación Fiscal (NIF). El registro es totalmente digital, se hace desde la web y está pensado para que lo completes en unos cinco minutos.",
    ],
  },
  {
    q: "¿bunq es un banco seguro?",
    a: [
      "Los depósitos elegibles están protegidos por el Sistema de Garantía de Depósitos de los Países Bajos (DGS) hasta 100.000 € por depositante, siempre que se apliquen las normas.",
      "También usamos funciones como la Verificación de IBAN, monitorización de fraude, detección de acceso remoto y avisos de seguridad adicionales. Consulta el artículo de ayuda para saber más sobre cómo protegemos tu cuenta.",
    ],
  },
  {
    q: "¿bunq es un banco neerlandés?",
    a: [
      "Sí. bunq es un banco europeo con sede en los Países Bajos, supervisado por De Nederlandsche Bank (DNB). Tenemos una licencia bancaria europea y servimos a clientes en todo el EEE.",
    ],
  },
  {
    q: "¿Cómo abro una cuenta con bunq?",
    a: [
      "Entra en la web, pulsa Crear cuenta o Regístrate en 5 minutos, y sigue los pasos. Necesitarás tus datos personales, dirección y un documento de identidad válido para la verificación.",
    ],
  },
  {
    q: "¿Qué documentos necesitan los expats para abrir una cuenta?",
    a: [
      "Usa solo documentos originales en formato plástico (nada de fotocopias). En la UE aceptamos permisos de conducir en plástico, documentos nacionales de identidad (Italia: solo en plástico), tarjetas de permiso de residencia válidas y pasaportes. El flujo de verificación en la web te indica exactamente qué mostrar.",
    ],
  },
];

export type PlanTheme = "pink" | "blue" | "teal" | "yellow";
export type Benefit = { title: string; detail?: string; icon: string };
export type Plan = {
  name: string;
  promise: string;
  price: string;
  oldPrice?: string;
  badge?: string;
  intro?: string;
  theme: PlanTheme;
  href: string;
  benefits: Benefit[];
};

export const PERSONAL_PLANS: Plan[] = [
  {
    name: "bunq Elite",
    promise: "Vive, trabaja y viaja a cualquier parte",
    price: "1000 €",
    oldPrice: "1200 €",
    intro: "Todo lo de bunq Pro, más:",
    theme: "pink",
    href: `${SITE}/es-es/personal/plans/bunq-elite`,
    benefits: [
      { title: "Seguro de Viaje", detail: "Para ti, tu pareja y tus peques", icon: "seguro-de-viaje" },
      { title: "8 GB de datos eSIM al año", detail: "50% de descuento en datos extra", icon: "8-gb-de-datos-esim-al-ano" },
      {
        title: "8 retiradas de efectivo gratis al mes",
        detail: "En cualquier lugar del mundo",
        icon: "8-retiradas-de-efectivo-gratis-al-mes",
      },
      { title: "bunq Pro gratis para quien quieras", icon: "bunq-pro-gratis-para-quien-quieras" },
    ],
  },
  {
    name: "bunq Pro",
    promise: "Haz que tu dinero te dure todo el mes",
    price: "500 €",
    oldPrice: "650 €",
    intro: "Todo lo de bunq Core, más:",
    theme: "blue",
    href: `${SITE}/es-es/personal/plans/bunq-pro`,
    benefits: [
      { title: "25 Money Pockets", detail: "Cada una con su propio IBAN", icon: "25-money-pockets" },
      { title: "Tu dinero se organiza automáticamente", icon: "tu-dinero-se-organiza-automaticamente" },
      { title: "Hasta 5 tarjetas físicas y 25 digitales", icon: "hasta-5-tarjetas-fisicas-y-25-digitales" },
      { title: "Análisis automático de gastos", icon: "analisis-automatico-de-gastos" },
      { title: "Protección para entradas, envíos y devoluciones", icon: "proteccion-para-entradas-envios-y-devolu" },
    ],
  },
  {
    name: "bunq Core",
    promise: "Tu Cuenta Bancaria lista en 5 minutos",
    price: "300 €",
    oldPrice: "399 €",
    intro: "Todo lo de bunq Savings, más:",
    theme: "teal",
    href: `${SITE}/es-es/personal/plans/bunq-core`,
    benefits: [
      { title: "Cuenta Bancaria y Cuenta Conjunta", icon: "cuenta-bancaria-y-cuenta-conjunta" },
      { title: "Cuenta de Ahorro", detail: "Intereses pagados cada semana", icon: "cuenta-de-ahorro" },
      { title: "Tarjeta de débito y Tarjeta de crédito", icon: "hasta-5-tarjetas-fisicas-y-25-digitales" },
      { title: "ZeroFX ilimitado", icon: "zerofx-ilimitado" },
      { title: "Protección de compras", icon: "proteccion-para-entradas-envios-y-devolu" },
    ],
  },
  {
    name: "bunq Savings",
    promise: "Gana intereses altos, pagados cada semana",
    price: "270 €",
    oldPrice: "349 €",
    theme: "yellow",
    href: `${SITE}/es-es/personal/plans/bunq-savings`,
    benefits: [
      { title: "Cuenta de Ahorro", detail: "Intereses pagados cada semana", icon: "cuenta-de-ahorro" },
      { title: "Cuenta de Ahorro Conjunta", detail: "Ahorra con tu pareja", icon: "cuenta-de-ahorro-conjunta" },
      { title: "100.000 € protegidos", detail: "Garantía de depósito neerlandesa", icon: "proteccion-para-entradas-envios-y-devolu" },
      { title: "Hotline SOS", detail: "En todos los planes", icon: "hotline-sos" },
    ],
  },
];

export const BUSINESS_PLANS: Plan[] = [
  {
    name: "bunq Business Elite",
    promise: "Haz crecer tu negocio con total seguridad y control",
    price: "24,99 €",
    intro: "Todo lo de bunq Business Pro, y además:",
    theme: "pink",
    href: `${SITE}/es-es/business/plans/bunq-elite`,
    benefits: [
      {
        title: "Tarjetas de Gastos para tu equipo",
        detail: "Con los límites de gasto que tú fijas",
        icon: "biz-tarjetas-de-gastos-para-tu-equipo",
      },
      { title: "Seguro de responsabilidad civil para cada pago", icon: "biz-seguro-de-responsabilidad-civil-para-cad" },
      { title: "Dobles aprobaciones", icon: "biz-dobles-aprobaciones" },
      {
        title: "5 miembros del equipo incluidos, con el acceso que tú controlas",
        icon: "biz-5-miembros-del-equipo-incluidos-con-el-a",
      },
    ],
  },
  {
    name: "bunq Business Pro",
    promise: "Gana tiempo para hacer crecer tu dinero",
    price: "9,99 €",
    intro: "Todo lo de bunq Business, y además:",
    theme: "blue",
    href: `${SITE}/es-es/business/plans/bunq-pro`,
    benefits: [
      { title: "Conecta tu software de contabilidad", icon: "biz-conecta-tu-software-de-contabilidad" },
      { title: "IVA Automático", detail: "Aparta los impuestos automáticamente", icon: "biz-iva-automatico" },
      { title: "Hasta 25 Cuentas Bancarias", icon: "biz-hasta-25-cuentas-bancarias" },
    ],
  },
  {
    name: "bunq Business",
    promise: "La mejor cuenta bancaria gratuita para autónomos",
    price: "0 €",
    badge: "Gratis desde 100 € de saldo*",
    theme: "yellow",
    href: `${SITE}/es-es/business/plans/bunq-business`,
    benefits: [
      { title: "Cuenta Bancaria y Cuenta de Ahorro", icon: "biz-hasta-25-cuentas-bancarias" },
      { title: "Tarjeta de débito y Tarjeta de crédito", icon: "biz-tarjetas-de-gastos-para-tu-equipo" },
      {
        title: "ZeroFX ilimitado",
        detail: "Sin comisiones ocultas en pagos en el extranjero",
        icon: "biz-zerofx-ilimitado",
      },
      {
        title: "Cobros online y por enlace de pago",
        detail: "0,75% por transacción, con abono al día siguiente, hasta tu límite",
        icon: "biz-tap-to-pay-en-tu-movil",
      },
    ],
  },
];

export const BLOG_POSTS = [
  {
    tag: "Guías",
    title: "Cómo abrir una cuenta bancaria en los Países Bajos",
    time: "5 minuto(s) de lectura",
    text: "Configura tu banca fácilmente al mudarte a los Países Bajos con la sencilla configuración de cuenta de bunq.",
    image: "blog-open-account.jpg",
    alt: "Pantalla de inicio de bunq en la web",
    href: `${SITE}/es-es/blog/how-to-open-a-bank-account-in-the-netherlands`,
    color: "200, 52, 214",
    glow: "95, 25, 102",
    tagBg: "rgb(70, 11, 77)",
    clamp: 4,
  },
  {
    tag: "Vida",
    title: "esperar como expatriado en los Países Bajos",
    time: "4 minuto(s) de lectura",
    text: "Vivienda, domiciliaciones, ciudades ciclistas y la franqueza holandesa: consejos para que tu mudanza a los Países Bajos sea más fácil.",
    image: "blog-expat.jpg",
    alt: "Pareja abrazándose en el recibidor de su nueva casa",
    href: `${SITE}/es-es/blog/what-to-expect-as-an-expat-in-the-netherlands`,
    color: "227, 23, 138",
    glow: "113, 12, 69",
    tagBg: "rgb(85, 9, 52)",
    clamp: 4,
  },
  {
    tag: "Finanzas",
    title: "Cómo los expats pueden comprar una propiedad en los Países Bajos",
    time: "3 minuto(s) de lectura",
    text: "Descubre cómo la Hipoteca Fácil de bunq facilita que los expatriados compren propiedad en los Países Bajos.",
    image: "blog-property.jpg",
    alt: "Bicicletas aparcadas en un puente sobre un canal de Ámsterdam",
    href: `${SITE}/es-es/blog/how-expats-can-buy-property-in-the-netherlands`,
    color: "51, 148, 215",
    glow: "25, 74, 107",
    tagBg: "rgb(19, 56, 81)",
    clamp: 3,
  },
];

export const FOOTER_COLUMNS: { title: string; links: { label: string; href: string; external?: boolean }[] }[] = [
  {
    title: "Para Ti",
    links: [
      { label: "Banca Personal", href: `${SITE}/es-es/personal` },
      { label: "Planes Personales", href: `${SITE}/es-es/personal/plans` },
      { label: "Tarjetas Personales", href: `${SITE}/es-es/personal/discover/cards` },
      { label: "Comparativas Personales", href: `${SITE}/es-es/personal/comparisons` },
      { label: "Opiniones personales", href: `${SITE}/es-es/personal/reviews` },
    ],
  },
  {
    title: "Para Empresas",
    links: [
      { label: "Banca para Empresas", href: `${SITE}/es-es/business` },
      { label: "Planes de Empresas", href: `${SITE}/es-es/business/plans` },
      { label: "Tarjetas de Empresa", href: `${SITE}/es-es/business/cards` },
      { label: "Comparativas para Empresas", href: `${SITE}/es-es/business/comparisons` },
      { label: "Opiniones de empresas", href: `${SITE}/es-es/business/reviews` },
    ],
  },
  {
    title: "Descubre",
    links: [
      { label: "Blog", href: `${SITE}/es-es/blog` },
      { label: "Glosario", href: `${SITE}/es-es/resources/glossary` },
      { label: "Novedades", href: `${SITE}/es-es/about/updates` },
      { label: "tricount", href: "#", external: false },
    ],
  },
  {
    title: "Sobre bunq",
    links: [
      { label: "Conoce bunq", href: `${SITE}/es-es/about` },
      { label: "Transparencia", href: `${SITE}/es-es/about/transparency` },
      { label: "Seguridad", href: `${SITE}/es-es/about/security` },
      { label: "Sostenibilidad", href: `${SITE}/es-es/about/sustainability` },
      { label: "Prensa", href: "#" },
      { label: "Empleo", href: "#" },
    ],
  },
];

export const SOCIALS = [
  { label: "Instagram", href: "#", icon: "social-instagram.svg" },
  { label: "X", href: "#", icon: "social-x.svg" },
  { label: "YouTube", href: "#", icon: "social-youtube.svg" },
  { label: "LinkedIn", href: "#", icon: "social-linkedin.svg" },
  { label: "Facebook", href: "#", icon: "social-facebook.svg" },
];

export const LEGAL_LINKS = [
  { label: "Aviso legal", href: `${SITE}/es-es/about/imprint` },
  { label: "Términos del sitio web", href: `${SITE}/es-es/documents/website-terms-conditions` },
  { label: "Privacidad", href: `${SITE}/es-es/documents/privacy-policy` },
  { label: "Cookies", href: `${SITE}/es-es/documents/cookie-statement` },
  { label: "Accesibilidad", href: `${SITE}/es-es/documents/accessibility-statement` },
  { label: "Reclamaciones", href: `${SITE}/es-es/about/complaints` },
];
