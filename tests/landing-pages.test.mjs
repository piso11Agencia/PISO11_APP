import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PISO11_DIR = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(PISO11_DIR, "..");
const REF_HTML_DIR = path.join(REPO_ROOT, "PROYECTO_APP", "piso-11");

function readUtf8(filePath) {
  return fs.readFileSync(filePath, "utf8");
}

function extractHtmlTagContent(html, regex) {
  const match = html.match(regex);
  return match ? match[1].trim() : null;
}

function decodeHtmlEntities(text) {
  return text
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

function readAllFilesInDir(dirPath) {
  if (!fs.existsSync(dirPath)) return "";
  return fs
    .readdirSync(dirPath)
    .filter((file) => /\.(ts|tsx)$/.test(file))
    .map((file) => readUtf8(path.join(dirPath, file)))
    .join("\n");
}

test("Favicon: app/icon.png matches public/logos/p11-pos-t.png and default favicon.ico is absent", () => {
  const iconPngPath = path.join(PISO11_DIR, "app", "icon.png");
  const sourceLogoPath = path.join(
    PISO11_DIR,
    "public",
    "logos",
    "p11-pos-t.png",
  );
  const defaultFaviconPath = path.join(PISO11_DIR, "app", "favicon.ico");

  assert.equal(
    fs.existsSync(iconPngPath),
    true,
    "piso_11/app/icon.png must exist",
  );
  assert.equal(
    fs.existsSync(sourceLogoPath),
    true,
    "piso_11/public/logos/p11-pos-t.png must exist",
  );

  const iconBytes = fs.readFileSync(iconPngPath);
  const logoBytes = fs.readFileSync(sourceLogoPath);
  assert.equal(
    Buffer.compare(iconBytes, logoBytes),
    0,
    "piso_11/app/icon.png must be identical to public/logos/p11-pos-t.png",
  );

  if (fs.existsSync(defaultFaviconPath)) {
    const stat = fs.statSync(defaultFaviconPath);
    assert.notEqual(
      stat.size,
      15086,
      "piso_11/app/favicon.ico must not be the default 15086-byte Next.js icon",
    );
  } else {
    assert.equal(fs.existsSync(defaultFaviconPath), false);
  }
});

test("Root layout metadata declares icons pointing to /logos/p11-pos-t.png", () => {
  const rootLayoutPath = path.join(PISO11_DIR, "app", "layout.tsx");
  const content = readUtf8(rootLayoutPath);

  assert.match(content, /icons\s*:\s*\{/);
  assert.match(
    content,
    /icon\s*:\s*\[\s*\{\s*url:\s*["']\/logos\/p11-pos-t\.png["']/,
  );
  assert.match(content, /shortcut\s*:\s*["']\/logos\/p11-pos-t\.png["']/);
  assert.match(content, /apple\s*:\s*["']\/logos\/p11-pos-t\.png["']/);
});

test("landing.css defines all required .x-* subpage classes encapsulated under .p11-landing", () => {
  const landingCssPath = path.join(
    PISO11_DIR,
    "app",
    "(landing)",
    "landing.css",
  );
  const css = readUtf8(landingCssPath);

  const requiredClasses = [
    ".x-hero",
    ".x-crumb",
    ".x-cta",
    ".x-sec",
    ".x-sec.alt",
    ".x-gr",
    ".x-gr.two",
    ".x-gr.four",
    ".x-card",
    ".x-list",
    ".x-steps",
    ".x-close",
    ".x-note",
    ".x-story",
    ".x-pr",
    ".x-form",
    ".x-nlist",
    ".x-tabs",
    ".x-art",
  ];

  for (const cls of requiredClasses) {
    const escaped = cls.replaceAll(".", "\\.");
    const encapsulatedRegex = new RegExp(`\\.p11-landing\\s+${escaped}\\b`);
    assert.match(
      css,
      encapsulatedRegex,
      `Expected ${cls} to be encapsulated under .p11-landing in landing.css`,
    );
  }

  assert.match(css, /@media\s*\(\s*max-width:\s*900px\s*\)/);
  assert.match(css, /@media\s*\(\s*max-width:\s*600px\s*\)/);
  assert.match(css, /border-color:\s*#B8FF1F/i);
  assert.match(css, /translateY\(-3px\)/);

  // Verify no un-encapsulated .x-* rule starts a selector outside .p11-landing
  const lines = css.split(/\r?\n/);
  const unencapsulated = lines.filter((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("/*") || trimmed.startsWith("*")) {
      return false;
    }
    return /^\.x-[a-z0-9_-]+/i.test(trimmed) && !trimmed.includes(".p11-landing");
  });
  assert.deepEqual(
    unencapsulated,
    [],
    `Found un-encapsulated .x-* selectors: ${unencapsulated.join(", ")}`,
  );
});

const ROUTES = [
  {
    slug: "servicios",
    title: "Servicios de marketing digital en Tucumán | PISO 11",
    description:
      "Publicidad en Meta y Google, redes, branding, diseño web, bots de WhatsApp con IA, CRM Kommo, Oxso, SEO y consultoría.",
  },
  {
    slug: "vender-online",
    title: "Vender online para locales y comercios | PISO 11 Tucumán",
    description:
      "Te ayudamos a elegir y conectar Oxso, Pedix, Fudo u otra plataforma de ventas con tu publicidad en Meta y Google. Agencia en Tucumán.",
  },
  {
    slug: "casos-de-exito",
    title: "Casos de éxito en marketing digital | PISO 11 Tucumán",
    description:
      "Cómo ordenar tu cuenta, tu WhatsApp y tu Pixel mejora la facturación: casos de éxito y resultados de campañas en Meta Ads de PISO 11.",
  },
  {
    slug: "planes",
    title: "Planes y precios de marketing digital | PISO 11",
    description:
      "Planes de Publicidad, Marketing integral y Marca + Web desde $180.000, $350.000 y $400.000. Servicios por separado a consultar.",
  },
  {
    slug: "nosotros",
    title: "Nosotros | PISO 11 Agencia de marketing en Tucumán",
    description:
      "Conocé a PISO 11, agencia de marketing digital de San Miguel de Tucumán. Partners de Meta, Google, Kommo y Oxso.",
  },
];

for (const route of ROUTES) {
  test(`Route /${route.slug}: page.tsx exists, exports exact metadata matching reference HTML, and uses modular sections`, () => {
    const pagePath = path.join(
      PISO11_DIR,
      "app",
      "(landing)",
      route.slug,
      "page.tsx",
    );
    assert.equal(
      fs.existsSync(pagePath),
      true,
      `Missing page.tsx for /${route.slug}`,
    );

    const pageSource = readUtf8(pagePath);
    const refHtmlPath = path.join(REF_HTML_DIR, route.slug, "index.html");
    assert.equal(
      fs.existsSync(refHtmlPath),
      true,
      `Missing reference HTML for /${route.slug}`,
    );

    const refHtml = readUtf8(refHtmlPath);
    const refTitle = decodeHtmlEntities(
      extractHtmlTagContent(refHtml, /<title>([\s\S]*?)<\/title>/i) ?? "",
    );
    const refDescription = decodeHtmlEntities(
      extractHtmlTagContent(
        refHtml,
        /<meta\s+name=["']description["']\s+content=["']([\s\S]*?)["']\s*\/?>/i,
      ) ?? "",
    );

    assert.equal(refTitle, route.title);
    assert.equal(refDescription, route.description);

    assert.ok(
      pageSource.includes(route.title),
      `/${route.slug}/page.tsx metadata.title must match "${route.title}"`,
    );
    assert.ok(
      pageSource.includes(route.description),
      `/${route.slug}/page.tsx metadata.description must match reference`,
    );
    assert.match(pageSource, /SubpageHero/);
    assert.match(pageSource, /SubpageCloseCta/);
  });
}

test("Content fidelity: /servicios includes all 3 groups and 10 service links from reference HTML", () => {
  const constantsSource = readUtf8(
    path.join(PISO11_DIR, "constants", "landing-pages.ts"),
  );
  const refHtml = readUtf8(path.join(REF_HTML_DIR, "servicios", "index.html"));

  const expectedTexts = [
    "Conseguir clientes",
    "Construir marca",
    "Ordenar ventas",
    "Publicidad en Meta (Instagram y Facebook)",
    "Google Ads",
    "SEO",
    "Redes sociales y contenido",
    "Branding e identidad visual",
    "Diseño web y landings",
    "Bots de WhatsApp con IA",
    "CRM Kommo",
    "Oxso: sistema de ventas",
    "Consultoría estratégica",
    "Empecemos por una auditoría gratis de tu perfil",
  ];

  const expectedLinks = [
    "/servicios/meta-ads/",
    "/servicios/google-ads/",
    "/servicios/seo/",
    "/servicios/redes-sociales/",
    "/servicios/branding/",
    "/servicios/diseno-web/",
    "/servicios/bots-whatsapp/",
    "/servicios/crm-kommo/",
    "/servicios/oxso/",
    "/servicios/consultoria/",
    "/auditoria-gratis/",
  ];

  for (const text of expectedTexts) {
    assert.ok(refHtml.includes(text), `Reference HTML missing "${text}"`);
    assert.ok(
      constantsSource.includes(text),
      `constants/landing-pages.ts missing "${text}"`,
    );
  }

  for (const href of expectedLinks) {
    assert.ok(refHtml.includes(href), `Reference HTML missing link ${href}`);
    assert.ok(
      constantsSource.includes(href),
      `constants/landing-pages.ts missing link ${href}`,
    );
  }
});

test("Content fidelity: /vender-online includes Oxso, Pedix, Fudo external links and 4 steps", () => {
  const constantsSource = readUtf8(
    path.join(PISO11_DIR, "constants", "landing-pages.ts"),
  );
  const refHtml = readUtf8(
    path.join(REF_HTML_DIR, "vender-online", "index.html"),
  );

  const expectedItems = [
    "https://oxso.store",
    "https://pedix.app",
    "https://fu.do",
    "1. Elegimos",
    "2. Configuramos",
    "3. Conectamos",
    "4. Promocionamos",
    "Vendé online desde tu local",
  ];

  for (const item of expectedItems) {
    assert.ok(refHtml.includes(item), `Reference HTML missing "${item}"`);
    assert.ok(
      constantsSource.includes(item),
      `constants/landing-pages.ts missing "${item}"`,
    );
  }
});

test("Content fidelity: /casos-de-exito includes metrics, 3 deep-dive links, more cases, and /casos.html", () => {
  const constantsSource = readUtf8(
    path.join(PISO11_DIR, "constants", "landing-pages.ts"),
  );
  const sectionsSource = readAllFilesInDir(
    path.join(PISO11_DIR, "components", "landing", "sections"),
  );
  const combined = `${constantsSource}\n${sectionsSource}`;
  const refHtml = readUtf8(
    path.join(REF_HTML_DIR, "casos-de-exito", "index.html"),
  );

  const expectedItems = [
    "$12 a $21",
    "+$30 M",
    "+30",
    "/casos-de-exito/portfolio-comercial/",
    "/casos-de-exito/whatsapp-y-activos/",
    "/casos-de-exito/pixel-y-ventas/",
    "Mochi Plus: Google Ads recuperado",
    "Agrofina: API de WhatsApp en Meta",
    "Estudio jurídico, educación, salud, industria",
    "/casos.html",
  ];

  for (const item of expectedItems) {
    assert.ok(refHtml.includes(item), `Reference HTML missing "${item}"`);
    assert.ok(
      combined.includes(item),
      `Landing constants/sections missing "${item}"`,
    );
  }
});

test("Content fidelity: /planes includes 3 plans with prices, MÁS ELEGIDO badge, 10 separate services, and 3 steps", () => {
  const constantsSource = readUtf8(
    path.join(PISO11_DIR, "constants", "landing-pages.ts"),
  );
  const sectionsSource = readAllFilesInDir(
    path.join(PISO11_DIR, "components", "landing", "sections"),
  );
  const combined = `${constantsSource}\n${sectionsSource}`;
  const refHtml = readUtf8(path.join(REF_HTML_DIR, "planes", "index.html"));

  const expectedItems = [
    "$180.000",
    "$350.000",
    "$400.000",
    "MÁS ELEGIDO",
    "Publicidad",
    "Marketing integral",
    "Marca + Web",
    "Consultá",
    "Ver más →",
    "$500.000",
    "$6.000.000",
    "La gestión se paga sola",
    "Un servicio que se paga solo",
  ];

  for (const item of expectedItems) {
    assert.ok(refHtml.includes(item), `Reference HTML missing "${item}"`);
    assert.ok(
      combined.includes(item),
      `Landing constants/sections missing "${item}"`,
    );
  }
});

test("Content fidelity: /nosotros includes story, /img/nosotros.jpg asset, and 3 work method cards", () => {
  const constantsSource = readUtf8(
    path.join(PISO11_DIR, "constants", "landing-pages.ts"),
  );
  const sectionsSource = readAllFilesInDir(
    path.join(PISO11_DIR, "components", "landing", "sections"),
  );
  const combined = `${constantsSource}\n${sectionsSource}`;
  const refHtml = readUtf8(path.join(REF_HTML_DIR, "nosotros", "index.html"));

  const expectedItems = [
    "Quiénes somos",
    "/img/nosotros.jpg",
    "Cómo trabajamos",
    "Medimos",
    "Te hablamos claro",
    "Ordenamos el proceso",
  ];

  for (const item of expectedItems) {
    assert.ok(refHtml.includes(item), `Reference HTML missing "${item}"`);
    assert.ok(
      combined.includes(item),
      `Landing constants/sections missing "${item}"`,
    );
  }

  const nosotrosImgPath = path.join(PISO11_DIR, "public", "img", "nosotros.jpg");
  assert.equal(
    fs.existsSync(nosotrosImgPath),
    true,
    "piso_11/public/img/nosotros.jpg must exist",
  );
});

test('External links in landing sections use rel="noopener noreferrer" when target="_blank" is set', () => {
  const sectionsDir = path.join(
    PISO11_DIR,
    "components",
    "landing",
    "sections",
  );
  const files = fs.readdirSync(sectionsDir).filter((f) => f.endsWith(".tsx"));

  for (const file of files) {
    const content = readUtf8(path.join(sectionsDir, file));
    const anchorMatches = content.match(/<a\b[\s\S]*?>/g) ?? [];
    for (const tag of anchorMatches) {
      if (/target=["']_blank["']/.test(tag)) {
        assert.match(
          tag,
          /rel=["'][^"']*noopener[^"']*noreferrer[^"']*["']/,
          `External link in ${file} with target="_blank" must include rel="noopener noreferrer": ${tag}`,
        );
      }
    }
  }
});
