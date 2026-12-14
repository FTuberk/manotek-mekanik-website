import { readFileSync, writeFileSync } from "node:fs";
import { company } from "../src/data/company.js";
import { services } from "../src/data/services.js";
import { sectors } from "../src/data/sectors.js";

const read = (path) =>
  JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const legal = read("../src/content/legal.json");
const story = read("../src/content/company-story.json");
const sectorDetails = read("../src/content/sector-details.json");
const imageManifest = read("./image-manifest.json");
const root = new URL("../", import.meta.url);
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const attrQuote = (v) =>
  String(v).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
// Önizleme yayınlarında (ör. Netlify) paylaşım görselleri ve canonical
// adres yayın adresinden üretilir: SITE_URL=https://... npm run build
const siteUrl = (
  process.env.SITE_URL ||
  (process.env.NETLIFY === "true" && process.env.URL) ||
  company.siteUrl
).replace(/\/$/, "");
// Temiz adresler: kaynakta dosya adları kullanılır, yayımlanan HTML'de
// "kurumsal.html" → "/kurumsal", "index.html" → "/" olarak yazılır.
const cleanPath = (file) =>
  file === "index.html" ? "/" : "/" + file.replace(/\.html$/, "");
const cleanLinks = (html) =>
  html.replace(
    /href="([a-z0-9-]+)\.html(#[^"]*)?"/g,
    (_, name, hash = "") =>
      `href="${name === "index" ? "/" : "/" + name}${hash}"`,
  );
const tel = `tel:${company.phoneE164}`;
const whatsappUrl = `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(company.whatsappText)}`;
const nav = [
  ["Kurumsal", "kurumsal.html"],
  ["Uzmanlıklar", "uzmanliklar.html"],
  ["Sektörler", "sektorler.html"],
  ["İletişim", "iletisim.html"],
];
const serviceNames = [
  "İklimlendirme",
  "Havalandırma",
  "Mekanik Tesisat",
  "Enerji ve PV",
];
// Ok yerine düğüm: bir vanaya bağlanan boru — sitenin mekanik çizgi dili.
const arrow =
  '<svg class="node-icon" viewBox="0 0 30 12" fill="none" aria-hidden="true"><path class="node-icon__pipe" d="M0 6h19.5" stroke="currentColor" stroke-width="1.4"/><circle class="node-icon__valve" cx="24.5" cy="6" r="3.6" stroke="currentColor" stroke-width="1.4"/></svg>';
const nodeDown =
  '<svg class="node-icon node-icon--down" viewBox="0 0 12 30" fill="none" aria-hidden="true"><path class="node-icon__pipe" d="M6 0v19.5" stroke="currentColor" stroke-width="1.4"/><circle class="node-icon__valve" cx="6" cy="24.5" r="3.6" stroke="currentColor" stroke-width="1.4"/></svg>';
const pauseIcon =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="4" y="3" width="2.6" height="10" rx="1" fill="currentColor"/><rect x="9.4" y="3" width="2.6" height="10" rx="1" fill="currentColor"/></svg>';
const plus =
  '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v18M3 12h18" stroke="currentColor" stroke-width="1.2"/></svg>';

function image(
  key,
  alt,
  { eager = false, sizes = "100vw", className = "", layout = "scene" } = {},
) {
  const m = imageManifest[key];
  if (!m) throw new Error(`Unknown image: ${key}`);
  const frame = layout === "portrait" ? "portrait" : "wide";
  const variants = m[frame].sizes;
  const [w, h] = variants[0];
  const srcset = (format) =>
    m[format].sizes
      .map(([width]) => `/images/${key}-${format}-${width}.webp ${width}w`)
      .join(", ");
  const mobile =
    layout === "scene"
      ? `<source media="(max-width: 800px) and (min-height: 601px)" srcset="${srcset("portrait")}" sizes="100vw" width="${m.portrait.sizes[0][0]}" height="${m.portrait.sizes[0][1]}">`
      : "";
  return `<picture class="site-photo ${className}">${mobile}<img src="/images/${key}-${frame}-${variants[1]?.[0] || w}.webp" srcset="${srcset(frame)}" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
}

const brandSvg = (name) =>
  readFileSync(
    new URL(`../public/images/brand/${name}`, import.meta.url),
    "utf8",
  ).trim();
const markPaths = [
  ...brandSvg("mark.svg").matchAll(/<path[^>]*\sd="([^"]+)"/g),
].map((m) => m[1]);
const markTransform = brandSvg("mark.svg").match(/<g transform="([^"]+)"/)[1];

/** WebGL yoksa görünen, izometrik yapı kesiti çizimi. */
function buildingPoster() {
  const iso = (x, y, z) => [400 + (x - z) * 34, 470 + (x + z) * 17 - y * 40];
  const pts = (list) =>
    list
      .map((p) =>
        iso(...p)
          .map((v) => v.toFixed(1))
          .join(","),
      )
      .join(" ");
  const floors = [0, 1, 2, 3, 4]
    .map(
      (f) =>
        `<polygon points="${pts([
          [-4, f * 1.35, -2.5],
          [4, f * 1.35, -2.5],
          [4, f * 1.35, 2.5],
          [-4, f * 1.35, 2.5],
        ])}" fill="#fbf8f3" fill-opacity=".55" stroke="#0b1f3b" stroke-opacity=".35"/>`,
    )
    .join("");
  const duct = [0, 1, 2, 3]
    .map(
      (f) =>
        `<polyline points="${pts([
          [-2.2, f * 1.35 + 1.05, -0.6],
          [-2.2, f * 1.35 + 1.05, 0.75],
          [3.45, f * 1.35 + 1.05, 0.75],
        ])}" fill="none" stroke="#8fb0d0" stroke-width="6" stroke-linejoin="round"/>`,
    )
    .join("");
  const pipe = [0, 1, 2, 3]
    .map(
      (f) =>
        `<polyline points="${pts([
          [-3.2, f * 1.35 + 0.34, 1.95],
          [-3.2, f * 1.35 + 0.34, 2.2],
          [2, f * 1.35 + 0.34, 2.2],
        ])}" fill="none" stroke="#0b1f3b" stroke-width="3"/>`,
    )
    .join("");
  return `<svg class="xray-poster" viewBox="0 0 800 640" aria-hidden="true">${floors}${duct}${pipe}<polyline points="${pts(
    [
      [-1.75, 0.5, -2.05],
      [-1.75, 5.6, -2.05],
      [3, 5.6, -2.05],
    ],
  )}" fill="none" stroke="#466a8e" stroke-width="3.5"/><polygon points="${pts([
    [-1.8, 5.95, 0.2],
    [4, 5.95, 0.2],
    [4, 6.25, 2.4],
    [-1.8, 6.25, 2.4],
  ])}" fill="#0b1f3b" fill-opacity=".85"/></svg>`;
}

/* Karo düzenli header (referans: ON.energy, landing.love). Her bağlantı eşit
   genişlikte bir pano; alt menüler aynı panonun altında karo karo açılır. */
function navTile(label, url, active, items = null, id = "") {
  const current = active === url ? ' aria-current="page"' : "";
  if (!items)
    return `<div class="nav-tile"><a class="tile nav-tile__link" href="${url}"${current}>${label}</a></div>`;
  return `<div class="nav-tile has-menu" data-menu><a class="tile nav-tile__link" href="${url}"${current}>${label}</a><button class="nav-tile__toggle" type="button" aria-expanded="false" aria-controls="menu-${id}"><span class="sr-only">${label} alt menüsünü aç</span><span class="tile-plus" aria-hidden="true"></span></button><ul class="nav-tile__menu" id="menu-${id}">${items.map(([text, href], n) => `<li style="--i:${n}"><a class="tile nav-sub" href="${href}">${text}</a></li>`).join("")}</ul></div>`;
}

function header(active) {
  const tiles = [
    navTile("Kurumsal", "kurumsal.html", active),
    navTile(
      "Uzmanlıklar",
      "uzmanliklar.html",
      active,
      services.map((s, n) => [serviceNames[n], `uzmanliklar.html#${s.id}`]),
      "uzmanliklar",
    ),
    navTile(
      "Sektörler",
      "sektorler.html",
      active,
      sectors.map((s) => [s.title, `sektorler.html#${s.id}`]),
      "sektorler",
    ),
  ].join("");
  return `<a class="access-link" href="#main">İçeriğe geç</a>
  <header class="masthead"><a class="tile tile--brand brand" href="index.html" aria-label="Manotek Mekanik — ana sayfa"><img src="/images/brand/logo-compact.svg" width="1481" height="280" alt="Manotek"></a><nav class="tilebar" aria-label="Ana menü">${tiles}</nav><a class="tile tile--cta" href="iletisim.html"${active === "iletisim.html" ? ' aria-current="page"' : ""}>İletişim</a><button class="tile tile--menu menu-toggle" type="button" aria-label="Menüyü aç" aria-expanded="false" aria-controls="navigation-layer"><span class="tile--menu__label">Menü</span><span class="tile--menu__lines" aria-hidden="true"><span></span><span></span></span></button></header>
  <dialog class="navigation-layer" id="navigation-layer" aria-label="Site menüsü"><div class="navigation-layer__top"><img src="/images/brand/logo-compact-light.svg" width="1481" height="280" alt="Manotek"><button type="button" data-close-menu aria-label="Menüyü kapat">Kapat <span aria-hidden="true">×</span></button></div><nav aria-label="Tüm sayfalar">${[["Ana Sayfa", "index.html"], ...nav].map(([label, url]) => `<a href="${url}"${active === url ? ' aria-current="page"' : ""}><span>${label}</span>${arrow}</a>`).join("")}</nav></dialog>`;
}

// Sağ altta sabit hızlı iletişim: WhatsApp ve telefonla arama.
// İkonlar: Phosphor Icons (regular, MIT) — aynı çizgi ailesi.
const icon = (d) => `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
const quickContact = `<nav class="quick-contact" aria-label="Hızlı iletişim"><a class="quick-contact__btn quick-contact__btn--wa" href="${attrQuote(whatsappUrl)}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp ile yazın">${icon("M187.58,144.84l-32-16a8,8,0,0,0-8,.5l-14.69,9.8a40.55,40.55,0,0,1-16-16l9.8-14.69a8,8,0,0,0,.5-8l-16-32A8,8,0,0,0,104,64a40,40,0,0,0-40,40,88.1,88.1,0,0,0,88,88,40,40,0,0,0,40-40A8,8,0,0,0,187.58,144.84ZM152,176a72.08,72.08,0,0,1-72-72A24,24,0,0,1,99.29,80.46l11.48,23L101,118a8,8,0,0,0-.73,7.51,56.47,56.47,0,0,0,30.15,30.15A8,8,0,0,0,138,155l14.61-9.74,23,11.48A24,24,0,0,1,152,176ZM128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24Zm0,192a87.87,87.87,0,0,1-44.06-11.81,8,8,0,0,0-6.54-.67L40,216,52.47,178.6a8,8,0,0,0-.66-6.54A88,88,0,1,1,128,216Z")}<span class="quick-contact__label">WhatsApp ile yazın</span></a><a class="quick-contact__btn quick-contact__btn--call" href="${tel}" aria-label="Telefonla arayın: ${esc(company.phone)}">${icon("M222.37,158.46l-47.11-21.11-.13-.06a16,16,0,0,0-15.17,1.4,8.12,8.12,0,0,0-.75.56L134.87,160c-15.42-7.49-31.34-23.29-38.83-38.51l20.78-24.71c.2-.25.39-.5.57-.77a16,16,0,0,0,1.32-15.06l0-.12L97.54,33.64a16,16,0,0,0-16.62-9.52A56.26,56.26,0,0,0,32,80c0,79.4,64.6,144,144,144a56.26,56.26,0,0,0,55.88-48.92A16,16,0,0,0,222.37,158.46ZM176,208A128.14,128.14,0,0,1,48,80,40.2,40.2,0,0,1,82.87,40a.61.61,0,0,0,0,.12l21,47L83.2,111.86a6.13,6.13,0,0,0-.57.77,16,16,0,0,0-1,15.7c9.06,18.53,27.73,37.06,46.46,46.11a16,16,0,0,0,15.75-1.14,8.44,8.44,0,0,0,.74-.56L168.89,152l47,21.05h0s.08,0,.11,0A40.21,40.21,0,0,1,176,208Z")}<span class="quick-contact__label">${esc(company.phone)}</span></a></nav>`;

function footer({ invitation = true } = {}) {
  return `${invitation ? `<section class="invitation"><svg class="invitation__mark" viewBox="0 0 785 553" aria-hidden="true"><g transform="${markTransform}">${markPaths.map((d) => `<path d="${d}"/>`).join("")}</g></svg><div class="invitation__inner"><h2>Projenizi<br><span>konuşalım.</span></h2><div class="invitation__aside"><p>Yapının türünü, yaklaşık büyüklüğünü ve hedef takvimi paylaşın; ihtiyaç duyulan sistemleri ve hizmet kapsamını birlikte netleştirelim.</p><a class="cta-pill" href="iletisim.html"><span class="cta-pill__label">Görüşme talep edin</span></a></div></div></section>` : ""}
  <footer class="endnote"><div class="endnote__top"><a class="brand" href="index.html" aria-label="Manotek Mekanik — ana sayfa"><img src="/images/brand/logo-light.svg" alt="Manotek Mekanik Mühendislik" width="1505" height="280" loading="lazy"></a><address>${company.addressLines.map(esc).join("<br>")}<span class="endnote__contact"><a href="${tel}">${esc(company.phone)}</a><a href="mailto:${company.email}">${company.email}</a></span></address><nav aria-label="Alt menü">${nav.map(([label, url]) => `<a href="${url}">${label}</a>`).join("")}</nav></div><div class="endnote__bottom"><span>© ${new Date().getFullYear()} Manotek Mekanik</span><nav aria-label="Hukuki metinler">${legal.map((l) => `<a href="${l.file}">${l.title.replace(" Politikası", "").replace(" Aydınlatma Metni", "").replace(" Metni", "")}</a>`).join("")}</nav><span>Tasarım ve geliştirme: <a href="${company.credit.url}" target="_blank" rel="noopener noreferrer">${company.credit.label}</a></span><a href="#top" class="back-top">Başa dön</a></div></footer>`;
}

const ogAlt = {
  home: "Cam asansör kulesi ve kavisli cam tavanıyla çok katlı bir yapı atriyumu",
  kurumsal:
    "Tavanında ısıtma ve havalandırma üniteleri bulunan geniş bir endüstriyel hacim",
  uzmanliklar:
    "Cam cepheli bir yapının önünde hava kanalları ve klima santralleri",
  sektorler:
    "Tavanında hava menfezleri ve lineer aydınlatma bulunan açık planlı ofis",
  iletisim: "Volanlı vanalar ve manometreyle bir boru tesisatı",
};
function document({
  file,
  title,
  description,
  content,
  type = "",
  invitation = true,
  og = "home",
}) {
  return `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)} | Manotek Mekanik</title><meta name="description" content="${esc(description)}"><meta name="theme-color" content="#F4EDE3"><meta name="color-scheme" content="light"><link rel="canonical" href="${siteUrl}${cleanPath(file)}"><meta property="og:type" content="website"><meta property="og:locale" content="tr_TR"><meta property="og:site_name" content="Manotek Mekanik"><meta property="og:title" content="${esc(title)} | Manotek Mekanik"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${siteUrl}${cleanPath(file)}"><meta property="og:image" content="${siteUrl}/images/og/${og}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(ogAlt[og])}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${siteUrl}/images/og/${og}.jpg"><link rel="icon" href="/favicon/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/favicon/icon-180.png"><link rel="manifest" href="/site.webmanifest"><link rel="preload" href="/fonts/hubot-sans-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/hubot-sans-latin-ext.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/mona-sans-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/mona-sans-latin-ext.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/src/site.css"><style>@view-transition{navigation:auto}@media (prefers-reduced-motion:reduce){@view-transition{navigation:none}}</style><script>document.documentElement.classList.add("js");if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("motion-ok");["pagereveal","pageswap"].forEach(function(n){addEventListener(n,function(e){var t=e.viewTransition;if(t){[t.ready,t.finished,t.updateCallbackDone].forEach(function(p){p&&p.catch(function(){})})}})});try{if(!sessionStorage.getItem("manotek-intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("intro-pending")}catch(e){}</script><script type="module" src="/src/app.js"></script><script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "Organization", name: company.name, url: siteUrl, logo: siteUrl + "/images/brand/logo.svg", email: company.email, telephone: company.phoneE164, contactPoint: { "@type": "ContactPoint", contactType: "customer service", telephone: company.phoneE164, email: company.email, areaServed: "TR", availableLanguage: "Turkish" }, address: { "@type": "PostalAddress", streetAddress: company.addressLines[0], addressLocality: company.district, addressRegion: company.city, addressCountry: "TR" } })}</script></head><body id="top" class="${type}">${file === "index.html" ? `<div class="intro" aria-hidden="true"><div class="intro__logo">${brandSvg("logo-compact.svg").replace(/<svg /, '<svg class="intro__svg" ')}</div><div class="intro__bar"><span></span></div></div>` : ""}${header(file)}<main id="main" tabindex="-1">${content}</main>${footer({ invitation })}${quickContact}</body></html>`;
}

const ribbonMark = `<svg class="ticker__mark" viewBox="0 0 785 553" aria-hidden="true"><g transform="${markTransform}">${markPaths.map((d) => `<path d="${d}"/>`).join("")}</g></svg>`;

const xrayChapters = [
  {
    id: "intro",
    title: "Görünmeyeni<br><span>görünür kılıyoruz.</span>",
    text: "Bir yapının konforu, güvenliği ve işletme maliyeti duvarların ardındaki kanallarda, borularda ve kontrol senaryolarında belirlenir. Bu sistemleri ilk hesaptan devreye almaya kadar tek bir mühendislik bütünü olarak ele alıyoruz.",
    link: ["kurumsal.html", "Yaklaşımımız"],
  },
  ...services.map((s, i) => ({
    photo: image(s.image, s.alt, {
      layout: "wide",
      sizes: "(max-width: 800px) 90vw, 320px",
    }),
    id: s.id,
    title: serviceNames[i].replace(" ve ", "<br>ve "),
    text: s.lede,
    link: [`uzmanliklar.html#${s.id}`, "Ayrıntıları inceleyin"],
    system: true,
  })),
  {
    id: "final",
    title: "Tek yapı.<br><span>Uyumlu sistemler.</span>",
    text: "Mekanik sistemleri mimari, statik ve elektrik projeleriyle birlikte koordine ediyor; güzergâh ve ekipman çakışmalarını sahaya taşımadan çözüyoruz.",
    link: ["uzmanliklar.html", "Uzmanlıklarımız"],
  },
];

const home = `<section class="xray" data-xray aria-labelledby="xray-title"><div class="xray__stage"><div class="xray__world" data-world aria-hidden="true">${buildingPoster()}</div><div class="xray__hero"><h1 id="xray-title">Yapının<br>görünmeyen<br><span>gücü.</span></h1><span class="xray__cue" aria-hidden="true"><span></span></span></div><div class="xray__chapters">${xrayChapters.map((c) => `<article class="xray-chapter${c.system ? " xray-chapter--system" : ""}" id="xray-${c.id}" data-chapter="${c.id}"><h2>${c.title}</h2><p>${c.text}</p><a href="${c.link[0]}" class="line-link">${c.link[1]} ${arrow}</a>${c.photo ? `<figure class="xray-chapter__photo">${c.photo}</figure>` : ""}</article>`).join("")}</div><nav class="xray__index" aria-label="Sistemler">${services.map((s, i) => `<a href="#xray-${s.id}" data-xray-go="${s.id}"><span class="xray__index-bar"></span>${serviceNames[i]}</a>`).join("")}</nav><button class="motion-toggle" type="button" data-motion-toggle hidden aria-pressed="false" aria-label="Sahne hareketini durdur"><span class="sr-only">Hareketi durdur</span>${pauseIcon}</button></div></section>
<section class="belief" id="butun"><h2 class="belief__sentence" data-word-reveal>Konfor bir tesadüf değildir: doğru hesabın, temiz koordinasyonun ve titiz devreye almanın sonucudur.</h2><div class="belief__bottom"><a class="line-link" href="kurumsal.html">Manotek hakkında ${arrow}</a></div></section>
<div class="ticker" aria-hidden="true"><div class="ticker__track" data-ticker>${Array.from({ length: 4 }, () => serviceNames.map((n) => `<span>${n}</span>${ribbonMark}`).join("")).join("")}</div></div>
<section class="sector-reel" aria-labelledby="sector-heading" data-reel><div class="sector-reel__pin"><div class="sector-reel__head"><h2 id="sector-heading">Her yapının<br><span>kendi iklimi var.</span></h2><a class="line-link" href="sektorler.html">Tüm sektörler ${arrow}</a></div><div class="sector-reel__viewport"><ol class="sector-reel__track" data-reel-track>${sectors.map((s) => `<li class="sector-card"><a href="sektorler.html#${s.id}"><div class="sector-card__media">${image(s.image, s.alt, { sizes: "(max-width:800px) 78vw, 30vw", layout: "portrait" })}</div><h3>${s.title}</h3><p>${s.note}</p></a></li>`).join("")}</ol></div><div class="sector-reel__progress" aria-hidden="true"><span data-reel-progress></span></div></div></section>
<section class="process" aria-labelledby="process-heading" data-process><div class="process__intro"><h2 id="process-heading">Tasarımdan işletmeye<br><span>kesintisiz süreç.</span></h2><p>${esc(story[2].blocks[0].text)}</p><a class="line-link" href="kurumsal.html">Çalışma biçimimiz ${arrow}</a></div><div class="process__flow"><span class="process__line" aria-hidden="true"><span data-process-line></span></span><ol class="process__steps">${story[2].blocks
  .filter((b) => b.tag === "dt")
  .map(
    (b, i) =>
      `<li class="process__step" data-step><span class="process__node" aria-hidden="true"></span><h3>${esc(b.text)}</h3><p>${esc(story[2].blocks[i * 2 + 2].text)}</p></li>`,
  )
  .join("")}</ol></div></section>`;

function pageOpening({ title, lead, imageKey, imageAlt, links = "" }) {
  return `<section class="page-opening${imageKey ? " page-opening--image" : ""}">${imageKey ? `<div class="page-opening__media">${image(imageKey, imageAlt, { eager: true })}</div>` : ""}<div class="page-opening__body"><h1>${title}</h1><div class="page-opening__lead"><p>${lead}</p>${links}</div></div></section>`;
}

const companyPage = `${pageOpening({ title: "Bütüncül<br>mühendislik.", lead: "Mekanik sistemleri yapının bütünü içinde ele alıyoruz. Her tasarım kararını kapasite, uygulanabilirlik ve işletme maliyeti açısından birlikte sınıyoruz.", imageKey: "sector-industrial", imageAlt: "Tavanında ısıtma ve havalandırma üniteleri bulunan geniş açıklıklı bir endüstriyel hacim" })}<section class="company-intro"><h2>${story[0].title}</h2><div class="company-intro__text">${story[0].blocks.map((b) => `<p>${esc(b.text)}</p>`).join("")}</div></section><section class="principles"><div class="principles__heading"><h2>${story[1].title}</h2></div><div class="principles__list">${story[1].blocks
  .filter((b) => b.tag === "h3")
  .map(
    (b, i) =>
      `<article><h3>${esc(b.text)}</h3><p>${esc(story[1].blocks[i * 2 + 1].text)}</p></article>`,
  )
  .join(
    "",
  )}</div></section><section class="responsibility"><div class="responsibility__image">${image("exp-mechanical", services[2].alt, { sizes: "(max-width:800px) 100vw, 50vw", layout: "portrait" })}</div><div class="responsibility__body"><h2>${story[2].title}</h2><p>${story[2].blocks[0].text}</p><dl>${story[2].blocks
  .filter((b) => b.tag === "dt")
  .map(
    (b, i) =>
      `<div><dt>${esc(b.text)}</dt><dd>${esc(story[2].blocks[i * 2 + 2].text)}</dd></div>`,
  )
  .join(
    "",
  )}</dl></div></section><section class="region"><span class="region__word" aria-hidden="true" data-word="İzmir."></span><div><h2>${story[3].title}</h2>${story[3].blocks.map((b) => `<p>${esc(b.text)}</p>`).join("")}</div></section>`;

const expertisePage = `${pageOpening({ title: "Dört uzmanlık.<br>Tek yaklaşım.", lead: "İklimlendirme, havalandırma, mekanik tesisat ve enerji sistemlerini ayrı paketler olarak değil, aynı yapının birbirine bağlı organları olarak tasarlıyoruz.", links: `<nav class="chapter-links" aria-label="Uzmanlık bölümleri">${services.map((s, i) => `<a href="#${s.id}">${serviceNames[i]} ${nodeDown}</a>`).join("")}</nav>` })}<div class="service-library">${services.map((s, i) => `<section class="service-detail" id="${s.id}" aria-labelledby="service-${s.id}"><div class="service-detail__visual">${image(s.image, s.alt, { sizes: "(max-width:800px) 100vw, 50vw", layout: "portrait" })}</div><div class="service-detail__body"><h2 id="service-${s.id}">${s.title}</h2><p class="service-detail__description">${s.short}</p><div class="capability-groups">${s.groups.map((g) => `<details open><summary>${g.title}${plus}</summary><ul>${g.items.map((item) => `<li>${esc(item)}</li>`).join("")}</ul></details>`).join("")}</div></div></section>`).join("")}</div><section class="scope-note"><h2>İhtiyaca göre tanımlanan hizmet kapsamı.</h2><p>Yeni yapılarda tasarımın ilk aşamasından, mevcut projelerde uygulama ve devreye alma sürecinden dâhil oluyoruz. İlk görüşmede mevcut tasarımı, kapasite ihtiyacını ve saha koşullarını inceleyerek kapsamı birlikte netleştiriyoruz.</p><a href="iletisim.html" class="line-link">Kapsamı birlikte belirleyelim ${arrow}</a></section>`;

const sectorsPage = `${pageOpening({ title: "Yapıya özel<br>çözümler.", lead: "Bir fabrikanın, bir hastanenin ya da bir konutun mekanik ihtiyaçları birbirinden temelden farklıdır. Sistemleri yapının işlevine, kullanım ritmine ve işletme beklentilerine göre kuruyor; ilgili disiplinlerle birlikte koordine ediyoruz.", imageKey: "sector-commercial", imageAlt: "Cam asansör kulesi ve kavisli cam tavanıyla çok katlı bir yapı atriyumu", links: `<nav class="chapter-links" aria-label="Sektör bölümleri">${sectors.map((s, i) => `<a href="#${s.id}">${s.title} ${nodeDown}</a>`).join("")}</nav>` })}<div class="sector-library">${sectors.map((s, i) => `<section class="sector-feature" id="${s.id}" aria-labelledby="title-${s.id}"><div class="sector-feature__picture">${image(s.image, s.alt)}<h2 id="title-${s.id}">${s.title}</h2></div><div class="sector-feature__copy"><p class="sector-feature__note">${s.note}</p><p>${sectorDetails.find((d) => d.id === s.id)?.paragraphs[1] || ""}</p><a href="iletisim.html" class="line-link">Projenizi konuşalım ${arrow}</a></div></section>`).join("")}</div>`;

const contactPage = `<section class="contact-opening"><h1>Projenizi<br><span>konuşalım.</span></h1><p>Yapının kullanım amacını, yaklaşık büyüklüğünü ve hedef takvimini paylaşın. İhtiyaç duyulan mekanik sistemleri ve hizmet kapsamını ilk görüşmede birlikte netleştirelim.</p></section><section class="project-enquiry" aria-labelledby="form-heading"><div class="enquiry-intro"><h2 id="form-heading">Proje talep formu.</h2><span>* Zorunlu alanlar</span></div><form id="project-form" novalidate><p class="form-notice" id="form-availability">Çevrim içi form şu anda kullanılamıyor. Bize <a href="mailto:${company.email}">${company.email}</a> adresinden veya <a href="${tel}">${esc(company.phone)}</a> numarasından ulaşabilirsiniz.</p><fieldset class="enquiry-fields" disabled><legend class="sr-only">Proje talep formu</legend><div class="bot-field" aria-hidden="true"><label for="website">Web sitesi</label><input name="website" id="website" tabindex="-1" autocomplete="off"></div><div class="enquiry-pair"><label class="input-line" for="name"><span>Adınız ve soyadınız *</span><input id="name" name="name" autocomplete="name" maxlength="120" required aria-describedby="error-name"><span class="input-error" id="error-name"></span></label><label class="input-line" for="company"><span>Firma adı</span><input id="company" name="company" autocomplete="organization" maxlength="160"></label></div><div class="enquiry-pair"><label class="input-line" for="email"><span>E-posta adresiniz *</span><input id="email" name="email" type="email" autocomplete="email" maxlength="254" required aria-describedby="error-email"><span class="input-error" id="error-email"></span></label><label class="input-line" for="phone"><span>Telefon numaranız *</span><input id="phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="24" required aria-describedby="error-phone" placeholder="05xx xxx xx xx"><span class="input-error" id="error-phone"></span></label></div><label class="input-line" for="service"><span>İlgilendiğiniz hizmet</span><select name="service" id="service"><option value="">Hizmet seçin</option>${services.map((s) => `<option>${s.title}</option>`).join("")}<option>Diğer</option></select></label><label class="input-line input-line--message" for="message"><span>Proje bilgileri *</span><textarea name="message" id="message" rows="3" minlength="12" maxlength="5000" required aria-describedby="error-message" placeholder="Yapı türü, yaklaşık kapalı alan, ihtiyaç duyulan sistemler ve hedef takvim."></textarea><span class="input-error" id="error-message"></span></label><div class="form-bottom"><p>Formu göndererek <a href="gizlilik-politikasi.html">Gizlilik Politikası</a> ve <a href="kvkk-aydinlatma-metni.html">KVKK Aydınlatma Metni</a> kapsamında bilgilerinizin işlenmesini kabul edersiniz.</p><button type="submit" class="submit-project">Talebi gönder ${arrow}</button></div></fieldset><p id="form-status" class="form-status" role="status" hidden></p></form></section><section class="visit" id="adres" aria-labelledby="visit-heading"><div class="visit__heading"><h2 id="visit-heading">İzmir’de<br><span>buluşalım.</span></h2></div><div class="office-location"><div class="office-location__card"><svg class="office-location__pin" viewBox="0 0 48 56" fill="none" aria-hidden="true"><path d="M43 23c0 14-19 29-19 29S5 37 5 23a19 19 0 1 1 38 0Z" stroke="currentColor" stroke-width="1.6"/><circle cx="24" cy="23" r="7" stroke="currentColor" stroke-width="1.6"/></svg><h3>${esc(company.name)}</h3><address>${company.addressLines.map(esc).join("<br>")}</address><p class="office-location__contact"><a href="${tel}">${esc(company.phone)}</a><a href="mailto:${company.email}">${company.email}</a></p><a href="${esc(company.mapDirectionsUrl)}" class="office-location__directions" target="_blank" rel="noopener noreferrer">Yol tarifi al ${arrow}</a><a href="${esc(company.mapUrl)}" class="office-location__map-link" target="_blank" rel="noopener noreferrer">Google Maps’te görüntüle ${arrow}</a></div><div class="office-location__map"><iframe src="${esc(company.mapEmbedUrl)}" title="Manotek Mekanik ofis konumu — Halkapınar, Konak, İzmir" width="960" height="580" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div></div></section>`;

const allowedTags = new Set([
  "h2",
  "h3",
  "p",
  "ul",
  "ol",
  "li",
  "dl",
  "dt",
  "dd",
  "div",
  "strong",
  "em",
  "a",
  "br",
]);
function renderContent(node) {
  if (typeof node === "string") return esc(node);
  if (!allowedTags.has(node.tag))
    return (node.children || []).map(renderContent).join("");
  const attrs =
    node.tag === "a" && node.attrs.href
      ? ` href="${esc(node.attrs.href)}"`
      : "";
  if (node.tag === "br") return "<br>";
  return `<${node.tag}${attrs}>${node.children.map(renderContent).join("")}</${node.tag}>`;
}

const pages = [
  {
    file: "index.html",
    title: "Yapının görünmeyen gücü",
    description:
      "İzmir merkezli Manotek Mekanik; iklimlendirme (HVAC), havalandırma, mekanik tesisat ve enerji/PV sistemlerinde projelendirme, uygulama ve devreye alma hizmetleri sunar.",
    content: home,
    type: "page-home",
  },
  {
    file: "kurumsal.html",
    og: "kurumsal",
    title: "Kurumsal",
    description:
      "Manotek Mekanik’in hesaba dayalı mühendislik yaklaşımı, çalışma ilkeleri ve tasarımdan işletmeye uzanan hizmet süreci.",
    content: companyPage,
  },
  {
    file: "uzmanliklar.html",
    og: "uzmanliklar",
    title: "Uzmanlıklar",
    description:
      "İklimlendirme, havalandırma, mekanik tesisat ve enerji/PV sistemlerinde tasarım, uygulama ve devreye alma kapsamı.",
    content: expertisePage,
  },
  {
    file: "sektorler.html",
    og: "sektorler",
    title: "Sektörler",
    description:
      "Endüstriyel tesisler, ticari yapılar, ofisler, sağlık yapıları ve konut projeleri için yapıya özel mekanik sistem çözümleri.",
    content: sectorsPage,
  },
  {
    file: "iletisim.html",
    og: "iletisim",
    title: "İletişim",
    description:
      "Projenizi Manotek Mekanik ile konuşun: kapsam, kapasite ve takvimi birlikte netleştirelim. Halkapınar, Konak / İzmir.",
    content: contactPage,
    type: "page-contact",
    invitation: false,
  },
  ...legal.map((l) => ({
    file: l.file,
    title: l.title,
    description: l.lead,
    content: `<section class="document-opening"><h1>${l.title}</h1><p>${l.lead}</p></section><div class="document-layout"><aside><nav aria-label="Hukuki metinler">${legal.map((other) => `<a href="${other.file}"${l.file === other.file ? ' aria-current="page"' : ""}>${other.title}</a>`).join("")}</nav><p>Son güncelleme<br>${new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeZone: "Europe/Istanbul" }).format(new Date(company.legalUpdated + "T12:00:00Z"))}</p></aside><article class="document-body">${l.body.map(renderContent).join("")}</article></div>`,
    invitation: false,
  })),
  {
    file: "404.html",
    title: "Sayfa bulunamadı",
    description:
      "Aradığınız sayfa bulunamadı. Manotek Mekanik ana sayfasına dönün.",
    content: `<section class="lost"><div aria-hidden="true">404</div><h1>Aradığınız sayfa bulunamadı.</h1><a href="index.html" class="line-link">Ana sayfaya dön ${arrow}</a></section>`,
    invitation: false,
  },
];
for (const page of pages) {
  writeFileSync(
    new URL(page.file, root),
    cleanLinks(document(page)).replace(/[ \t]+$/gm, ""),
  );
  console.log("Built", page.file);
}
writeFileSync(
  new URL("public/sitemap.xml", root),
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages
    .filter((p) => p.file !== "404.html")
    .map((p) => `<url><loc>${siteUrl}${cleanPath(p.file)}</loc></url>`)
    .join("")}</urlset>`,
);
writeFileSync(
  new URL("public/robots.txt", root),
  `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`,
);
