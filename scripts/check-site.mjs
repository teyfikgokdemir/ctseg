import { hebrewHubSuspended } from '../src/data/hebrew-hub-status.mjs';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, relative, resolve } from 'node:path';

const root = resolve('dist');
if (!existsSync(root)) {
  console.error('dist/ not found. Run npm run build first.');
  process.exit(1);
}

const walk = (dir) => readdirSync(dir, { withFileTypes:true }).flatMap((entry) =>
  entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]
);
const files = walk(root);
const htmlFiles = files.filter((file) => file.endsWith('.html'));
const errors = [];
const textExtensions = new Set(['.astro','.css','.html','.js','.json','.md','.mjs','.svg','.ts','.txt','.xml','.yaml','.yml']);
const mojibakeFragments = [
  'T\u00C3',
  '\u00C4\u0178',
  '\u00C4\u00B1',
  '\u00C3\u00BC',
  '\u00C3\u00B6',
  '\u00C3\u00A7',
  '\u00C5\u0178',
  '\u00C2\u00A9',
  '\uFFFD'
];
const utf8Decoder = new TextDecoder('utf-8', { fatal:true });
const isTextFile = (file) => textExtensions.has(file.slice(file.lastIndexOf('.'))) || file.endsWith('_headers');
const scanUtf8AndMojibake = (file, label) => {
  let text;
  try {
    text = utf8Decoder.decode(readFileSync(file));
  } catch {
    errors.push(`${label}: file is not valid UTF-8`);
    return;
  }
  for (const fragment of mojibakeFragments) {
    if (text.includes(fragment)) errors.push(`${label}: forbidden mojibake sequence remains`);
  }
};
const trackedFiles = execFileSync('git', ['ls-files'], { encoding:'utf8' }).trim().split(/\r?\n/).filter(Boolean);
for (const file of trackedFiles.filter((file)=>isTextFile(file)&&existsSync(resolve(file)))) scanUtf8AndMojibake(resolve(file), `source ${file}`);
for (const file of files.filter(isTextFile)) scanUtf8AndMojibake(file, `build ${relative(root, file).replaceAll('\\','/')}`);
let checkedLinks = 0;
const pageRecords = [];
let productSchemaPages = 0;
let productAssessmentServicePages = 0;
let quoteFirstServicePages = 0;
let contactEmailPanels = 0;
let searchLandingPages = 0;
const companyNames = {
  tr: 'CTSEG Sanayi ve Ticaret Limited Şirketi',
  en: 'CTSEG Industry and Trade Limited Company',
  de: 'CTSEG Industrie und Handel GmbH',
  it: 'CTSEG S.r.l.',
  fa: 'CTSEG (شرکت با مسئولیت محدود صنعتی و تجاری)',
  ru: 'CTSEG Промышленно-Торговая Компания с Ограниченной Ответственностью',
  zh: 'CTSEG 工业与贸易有限公司',
  vi: 'Công ty TNHH Công nghiệp và Thương mại CTSEG',
  uk: 'CTSEG Промислово-Торгова Компанія з Обмеженою Відповідальністю',
  sq: 'CTSEG Industry and Trade Limited Company',
  mk: 'CTSEG Industry and Trade Limited Company',
  he: 'CTSEG Sanayi ve Ticaret Limited Şirketi',
  ro: 'CTSEG Companie de Industrie și Comerț',
  bg: 'CTSEG Индустрия и Търговия',
  ar: 'شركة CTSEG للصناعة والتجارة ذات المسؤولية المحدودة'
};
const aboutPages = new Set([
  'tr/hakkimizda/index.html',
  'en/about/index.html',
  'de/ueber-uns/index.html',
  'it/chi-siamo/index.html',
  'ru/o-kompanii/index.html',
  'fa/about/index.html',
  'zh/about/index.html',
  'vi/about/index.html',
  'ro/despre-noi/index.html',
  'bg/za-nas/index.html',
  'uk/pro-nas/index.html',
  'ar/about/index.html'
]);
const contactPages = new Set([
  'tr/iletisim/index.html',
  'en/contact/index.html',
  'de/kontakt/index.html',
  'it/contatti/index.html',
  'fa/contact/index.html','ru/kontakty/index.html',
  'zh/contact/index.html','vi/contact/index.html',
  'ro/contact/index.html','bg/kontakt/index.html','uk/kontakty/index.html','ar/contact/index.html',
  'index.html','en/index.html'
]);
const productCatalogs = new Set([
  'tr/ticari-urunler/index.html',
  'en/trade-products/index.html',
  'de/handelsprodukte/index.html',
  'it/prodotti-commerciali/index.html',
  'ru/tovary/index.html',
  'fa/products/index.html',
  'zh/trade-products/index.html',
  'vi/trade-products/index.html',
  'ro/produse-comerciale/index.html',
  'bg/targovski-produkti/index.html',
  'uk/torhovi-produkty/index.html',
  'ar/trade-products/index.html'
]);
const persianLandingLabel = 'fa/index.html';
const persianLandingCanonical = 'https://ctseg.com.tr/fa/';
const tradeLocaleCodes = ['tr','en','de','it','fa','ru','zh','vi','uk','ro','bg','ar'];
const tradeRouteFamilies = {
  // retired: carpets & silk (now 301 redirected in _redirects)
  // retired silk-carpets
  textiles:{uk:'/uk/sourcing/wholesale-textiles/',tr:'/tr/sourcing/toptan-tekstil-tedariki/',en:'/en/sourcing/wholesale-textile-sourcing/',de:'/de/sourcing/textil-grosshandel-beschaffung/',it:'/it/sourcing/approvvigionamento-tessile-ingrosso/',fa:'/fa/sourcing/تامین-عمده-منسوجات/',ru:'/ru/sourcing/textiles/',zh:'/zh/sourcing/textiles/',vi:'/vi/sourcing/textiles/',ro:'/ro/sourcing/sourcing-textile-angro/',bg:'/bg/sourcing/sourcing-tekstili-na-edro/',ar:'/ar/sourcing/wholesale-textile-sourcing/'}
};
const tradeRecordsByLabel = new Map(Object.entries(tradeRouteFamilies).flatMap(([family,routes]) =>
  Object.entries(routes).map(([lang,pathname]) => [decodeURI(pathname).replace(/^\//,'') + 'index.html',{family,lang,pathname,routes}])
));

const targetExists = (pathname) => {
  const clean = decodeURI(pathname).replace(/^\/+/, '').replace(/\/+$/, '');
  if (!clean) return existsSync(join(root, 'index.html'));
  return existsSync(join(root, clean)) ||
    existsSync(join(root, `${clean}.html`)) ||
    existsSync(join(root, clean, 'index.html'));
};

for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const label = relative(root, file).replaceAll('\\','/');
  const isGlobalHeader = html.includes('data-global-header');
  const isGlobalSourcing = html.includes('data-global-sourcing');
  if (isGlobalSourcing && (html.match(/<h1\b/g)||[]).length !== 1) errors.push(`${label}: global sourcing page requires one H1`);
  if (html.includes('[object Object]')) errors.push(`${label}: unrendered object leaked into page text/markup`);
  if (!isGlobalSourcing && ['index.html','en/index.html','de/index.html','it/index.html','fa/index.html','ru/index.html','zh/index.html','vi/index.html','uk/index.html','ro/index.html','bg/index.html','he/index.html'].includes(label)) {
    if (!html.includes('data-trade-marquee') || (html.match(/data-marquee-group/g)||[]).length !== 2) {
      errors.push(`${label}: localized infinite trade marquee contract missing`);
    }
  }

  // Hebrew full-locale content parity guards
  if (!isGlobalSourcing && label === 'he/אודות/index.html') {
    if (!html.includes('עקרונות עבודה') || !html.includes('מה CTSEG עושה') || (html.match(/<section/g)||[]).length < 4) {
      errors.push('he/about: content depth regressed; expected Hebrew governance and multi-section structure');
    }
  }
  if (label === 'he/יצירת-קשר/index.html') {
    if (!html.includes('24–48') || !html.includes('class="commercial-form"') || (html.match(/<label/g)||[]).length < 10) {
      errors.push('he/contact: qualification, response standard or standard commercial form is incomplete');
    }
  }
  if (label === 'he/שירותים/רכש-אסטרטגי/index.html') {
    if (!html.includes('שאלות נפוצות') || (html.match(/class="content-block/g)||[]).length < 6 || (html.match(/<li/g)||[]).length < 8) {
      errors.push('he/service-detail: strategic sourcing page is missing parity sections');
    }
  }
  if (label === 'he/מוצרים-מסחריים/mixed-nuts/index.html') {
    if (!html.includes('מידע להערכת RFQ') || (html.match(/<dt/g)||[]).length < 10 || !html.includes('מותג פרטי')) {
      errors.push('he/product-detail: mixed nuts page is missing commercial assessment depth');
    }
  }
  const titleCount = (html.match(/<title>/g) || []).length;
  const canonicalCount = (html.match(/rel="canonical"/g) || []).length;
  const headerCount = (html.match(/<header\b/g) || []).length;
  const footerCount = (html.match(/<footer\b/g) || []).length;
  const hreflangs = [...html.matchAll(/hreflang="([^"]+)"/g)].map((match) => match[1]);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const rawLang = html.match(/<html lang="([^"]+)"/)?.[1];
  const lang = rawLang?.startsWith('zh') ? 'zh' : rawLang?.startsWith('vi') ? 'vi' : rawLang?.startsWith('ro') ? 'ro' : rawLang?.startsWith('bg') ? 'bg' : rawLang?.startsWith('he') ? 'he' : rawLang?.startsWith('uk') ? 'uk' : rawLang?.startsWith('ar') ? 'ar' : rawLang;
  const expectedCompanyName = 'CTSEG';
  const alternates = Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((match) => [match[1],match[2]]));
  const jsonLdBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => match[1]);
  const parsedSchemas = [];
  for (const block of jsonLdBlocks) {
    try {
      const value = JSON.parse(block);
      parsedSchemas.push(...(Array.isArray(value) ? value : [value]));
    } catch (error) {
      errors.push(`${label}: invalid JSON-LD (${error.message})`);
    }
  }
  const organizations = parsedSchemas.filter((schema) => schema?.['@type'] === 'Organization');
  const organization = organizations[0];
  const isTurkishPage = label === 'index.html' || label.startsWith('tr/');
  const isPersianLanding = label === persianLandingLabel;
  const isHomepage = ['index.html','en/index.html','de/index.html','it/index.html','fa/index.html','ru/index.html','zh/index.html','vi/index.html','ro/index.html','bg/index.html','he/index.html','uk/index.html','ar/index.html'].includes(label);
  const isGenericHomepage = ['index.html','en/index.html'].includes(label);
  const isFocusedHomepage = ['de/index.html','it/index.html','fa/index.html','ru/index.html','zh/index.html','vi/index.html'].includes(label);
  const tradeRecord = tradeRecordsByLabel.get(label);
  if (!label.startsWith('404') && canonical && ['tr','en','de','it','ru','fa','zh','vi','uk','ro','bg','he','ar'].includes(lang)) pageRecords.push({ label, canonical, lang, alternates });
  if (titleCount !== 1) errors.push(`${label}: expected one title, found ${titleCount}`);
  if ((html.match(/<meta charset="UTF-8">/g) || []).length !== 1) errors.push(`${label}: expected exactly one UTF-8 charset declaration`);
  if (!/<meta name="description" content="[^"]+"/.test(html)) errors.push(`${label}: missing description`);
  if (canonicalCount !== 1) errors.push(`${label}: expected one canonical, found ${canonicalCount}`);
  if (headerCount !== 1 || footerCount !== 1) errors.push(`${label}: header/footer count ${headerCount}/${footerCount}`);
  if (lang !== 'he') {
  const tradeHouseFooter = html.match(/<footer\b[^>]*data-footer-design="trade-house"[^>]*>[\s\S]*?<\/footer>/)?.[0];
  if (!tradeHouseFooter || !tradeHouseFooter.includes('class="footer-trade-action"') ||
      !tradeHouseFooter.includes('class="footer-contact-email"') ||
      (tradeHouseFooter.match(/data-footer-locale=/g) || []).length !== (hebrewHubSuspended ? 12 : 13) ||
      (tradeHouseFooter.match(/class="footer-link-group"/g) || []).length !== 2 ||
      (tradeHouseFooter.match(/class="footer-logo-lockup"|class="brand footer-logo-lockup"/g) || []).length !== 1) {
    errors.push(`${label}: shared CTSEG footer, quote, two link groups, email, single brand and locale links contract failed`);
  }
  }
  if (/CTSEG Koz\u006Detik/i.test(html)) errors.push(`${label}: prohibited company wording remains`);
  if (/\u00C3[\u00BC\u00B6\u00A7\u009F\u0087\u0096\u009C\u00A4\u00A0]|\u00C2\u00A9|\u00E2[\u20AC\u201D\u2013\u2014\u2122\u0153]|\u00C4[\u0178\u00B1]|\u00C5[\u0178\u017E\u009F\u009E]|\uFFFD/.test(html)) {
    errors.push(`${label}: mojibake text remains`);
  }
  if (!html.includes(expectedCompanyName)) {
    errors.push(`${label}: localized footer company identity missing`);
  }
  if (!isGlobalHeader && isTurkishPage && !html.includes('Türkiye merkezli uluslararası ticaret eşleştirme ve bağımsız ticari koordinasyon.')) {
    errors.push(`${label}: exact Turkish footer description missing`);
  }
  if (!isGlobalHeader && isTurkishPage && !html.includes(`© ${new Date().getFullYear()} CTSEG. Tüm hakları saklıdır.`)) {
    errors.push(`${label}: exact Turkish footer copyright missing`);
  }
  if (isGlobalHeader && (!html.includes(`© ${new Date().getFullYear()} CTSEG`) || !html.includes('class="gs-footer"'))) errors.push(`${label}: global footer identity or current copyright missing`);
  if (organizations.length !== 1) errors.push(`${label}: expected one Organization schema, found ${organizations.length}`);
  if (organization && (
    organization.name !== expectedCompanyName ||
    organization.alternateName !== 'CTSEG'
  )) errors.push(`${label}: Organization schema company identity is incomplete`);
  if (!isGlobalSourcing && aboutPages.has(label) && (!html.includes('company-profile-section') || !html.includes('Teyfik Gökdemir') || !html.includes('2022'))) {
    errors.push(`${label}: localized company history section missing`);
  }
  if (contactPages.has(label) && (!isGlobalSourcing || html.includes('class="commercial-form"'))) {
    const form = html.match(/<form class="commercial-form"[\s\S]*?<\/form>/)?.[0] ?? '';
    const firstVisibleControl = form.match(/<select\b[^>]*name="([^"]+)"/)?.[1];
    if (firstVisibleControl !== 'intent' || !form.includes('value="buyer_request"') || !form.includes('value="supplier_market_entry"')) errors.push(`${label}: stable trade intent must be the first visible form control`);
    for (const field of ['tradeDirection','productFamily','name','company','emailOrPhone','message','privacy']) if (!form.includes(`name="${field}"`)) errors.push(`${label}: qualified short form field ${field} missing`);
    for (const field of ['originMarket','destinationMarket','packaging','incoterm']) if (!form.includes(`name="${field}"`)) errors.push(`${label}: commercial detail field ${field} missing`);
    if (!html.includes('data-contact-whatsapp') || !html.includes('data-contact-email') || !/<details class="commercial-details"(?:\s|>)/.test(html)) errors.push(`${label}: direct contact cards or optional details disclosure missing`);
    const disclosure = html.match(/<(?:div|details) class="commercial-form-disclosure[^"]*"[^>]*>/)?.[0] ?? '';
    if (!disclosure) errors.push(`${label}: detailed request form container missing`);
    if (html.indexOf('data-contact-whatsapp') > html.indexOf('commercial-form-disclosure') || html.indexOf('data-contact-email') > html.indexOf('commercial-form-disclosure')) errors.push(`${label}: WhatsApp and email must precede the request form`);
  }
  if (html.includes('fonts.googleapis.com') || html.includes('fonts.gstatic.com')) errors.push(`${label}: external Google Fonts dependency remains`);
  if (!html.includes('/fonts/dm-sans-latin-ext-variable.woff2') || !html.includes('/fonts/source-serif-4-latin-ext-variable.woff2')) {
    errors.push(`${label}: local font preloads missing`);
  }
  const homeHreflangs = ['tr','en','de','it','fa','ru','zh','vi','uk','ro','bg','he','ar','x-default'].filter(code => !hebrewHubSuspended || code !== 'he');
  const requiredHreflangs = isGlobalSourcing ? homeHreflangs : tradeRecord
    ? [...tradeLocaleCodes,'x-default']
    : isHomepage
    ? homeHreflangs
    : label.startsWith('he/insights/')
    ? ['he']
    : ['tr/iran-turkiye-ticaret/index.html','en/iran-turkiye-europe-trade/index.html'].includes(label)
    ? ['tr','en','x-default']
    : ['tr/cinden-turkiyeye-ithalat-ve-tedarik/index.html','tr/vietnamdan-turkiyeye-ithalat-ve-tedarik/index.html','tr/ukraynadan-turkiyeye-tedarik-ve-ticaret/index.html'].includes(label)
    ? ['tr']
    : (hreflangs.includes('ru') || hreflangs.includes('fa') || hreflangs.includes('zh') || hreflangs.includes('vi'))
    ? (hreflangs.includes('ro') || hreflangs.includes('bg') ? [...tradeLocaleCodes,'x-default'] : ['tr','en','de','it','ru','fa','zh','vi','uk','x-default'])
    : ['tr','en','ro','bg','x-default'];
  if (!label.startsWith('404') && !requiredHreflangs.every((code) => hreflangs.includes(code))) {
    errors.push(`${label}: incomplete hreflang set`);
  }
  const expectedLang = label === 'index.html' ? 'tr' : label.split('/')[0];
  const expectedHtmlLang = expectedLang === 'zh' ? 'zh-CN' : expectedLang === 'vi' ? 'vi-VN' : expectedLang === 'ro' ? 'ro-RO' : expectedLang === 'bg' ? 'bg-BG' : expectedLang === 'he' ? 'he-IL' : expectedLang === 'uk' ? 'uk-UA' : expectedLang === 'ar' ? 'ar-SA' : expectedLang;
  if (['tr','en','de','it','fa','ru','zh','vi','ro','bg','he','uk','ar'].includes(expectedLang) && !html.includes(`<html lang="${expectedHtmlLang}"`)) {
    errors.push(`${label}: incorrect html lang`);
  }
  // Commercial portfolio indexes were restored as distinct buyer-facing hubs.
  // The old 18-item food catalogue is intentionally no longer the homepage
  // invariant; individual commercial product detail URLs remain separately tested.
  if (productCatalogs.has(label)) {
    if (!html.includes('data-trade-portfolio')) errors.push(`${label}: separate trade portfolio landing missing`);
    const sectors=(html.match(/class="ct-portfolio-item"/g)||[]).length;
    if (sectors < 6) errors.push(`${label}: expected at least six active portfolio sectors, found ${sectors}`);
    if (!html.includes('ct-portfolio-secondary')) errors.push(`${label}: secondary food/commodity category missing`);
    if (html.includes('data-b2b-sector="glass"')) errors.push(`${label}: inactive glass sector unexpectedly restored`);
    if (!html.includes(`href="/${expectedLang}/industries/"`)) errors.push(`${label}: sectors directory link missing`);
    if (!html.includes('ct-portfolio-hero__image')) errors.push(`${label}: photographic portfolio hero missing`);
  }
  const isHome = isHomepage;
  if (!isGlobalSourcing && isGenericHomepage && !/(?:class="hero-visual"|class="fa-hero-visual")[\s\S]*?(?:srcset="[^"]*\/images\/generated\/ctseg-global-trade-hero-premium-640\.webp|src="\/images\/ctseg-global-trade-hero-new\.webp")/.test(html)) {
    errors.push(`${label}: premium homepage hero missing`);
  }
  const imagePreloadCount = (html.match(/rel="preload" as="image"/g) || []).length;
  const expectsImagePreload = isHomepage && (isGlobalSourcing || label !== 'fa/index.html');
  if (imagePreloadCount !== (expectsImagePreload ? 1 : 0)) errors.push(`${label}: unexpected responsive image preload count ${imagePreloadCount}`);
  if (!isGlobalSourcing && isGenericHomepage) {
    const intentHooks=(html.match(/data-(?:trade|fa)-intent=/g) || []).length;
    if (intentHooks < 3 || !html.includes('buyer_request') || !html.includes('supplier_market_entry') || !html.includes('external_trade_desk')) errors.push(`${label}: three stable commercial intent flows missing`);
    if (!html.includes('id="for-buyers"') || !html.includes('id="for-producers"') || !html.includes('id="external-trade-desk"')) errors.push(`${label}: trade-platform information architecture missing`);
  }
  if (!isGlobalSourcing && isFocusedHomepage) {
    if (!html.includes('direct-answer') || !html.includes('id="sectors"') || !html.includes('"@type":"Service"') || !html.includes('"@type":"FAQPage"')) errors.push(`${label}: focused country landing architecture missing`);
  }
  if (!tradeRecord && !label.startsWith('404')) {
    const isHebrewPage = label === 'he/index.html' || label.startsWith('he/');
    if (isHebrewPage) {
      if (!(isGlobalHeader && html.includes('class="gs-footer"')) && (!html.includes('class="site-header"') || !html.includes('class="site-footer"'))) errors.push(`${label}: Hebrew page must use the standard CTSEG site chrome`);
      if (!html.includes('dir="rtl"')) errors.push(`${label}: Hebrew page must remain RTL`);
    }
    if (!isGlobalSourcing && label === 'he/index.html') {
      if (!html.includes('homepage-trade-hero') || !html.includes('/images/ctseg-global-trade-hero-new.webp')) errors.push(`${label}: Hebrew homepage must use the standard CTSEG homepage hero system`);
      if (!html.includes('/images/flags/il.svg')) errors.push(`${label}: Hebrew homepage Israel locale flag missing`);
    }
    const desktopLocales = html.match(/id="language-panel"[\s\S]*?<\/div>/)?.[0] ?? '';
    const mobileLocales = html.match(/class="[^"]*\bmobile-lang-grid\b[^"]*"[\s\S]*?<\/div>/)?.[0] ?? '';
    const desktopTrigger = html.match(/<button[^>]+data-language-toggle[\s\S]*?<\/button>/)?.[0] ?? '';
    if (isGlobalHeader && (!html.includes('<summary data-language-toggle>') || !html.includes('aria-controls="global-mobile-nav"') || !html.includes('aria-expanded="false"'))) errors.push(`${label}: accessible global language/mobile menu controls missing`);
    const expectedLocaleCount = hebrewHubSuspended ? 12 : 13;
    if ((desktopLocales.match(/data-locale-option/g) || []).length !== expectedLocaleCount) errors.push(`${label}: desktop locale panel must contain ${expectedLocaleCount} languages`);
    if ((mobileLocales.match(/data-locale-option/g) || []).length !== expectedLocaleCount) errors.push(`${label}: mobile locale panel must contain ${expectedLocaleCount} languages`);
    if (!isGlobalHeader && (!/class="locale-flag"[^>]+src="\/images\/flags\/(?:tr|gb|de|it|ir|ru|cn|vn|ro|bg|il|ua|sa)\.svg"/.test(desktopTrigger) || /locale-name/.test(desktopTrigger))) {
      errors.push(`${label}: desktop language trigger must show the active locale flag without a locale name`);
    }
  }
  if (tradeRecord) {
    const expectedCanonical = encodeURI(`https://ctseg.com.tr${tradeRecord.pathname}`);
    const expectedDirection = ['fa','ar'].includes(tradeRecord.lang) ? 'rtl' : 'ltr';
    const expectedTradeHtmlLang = tradeRecord.lang === 'zh' ? 'zh-CN' : tradeRecord.lang === 'vi' ? 'vi-VN' : tradeRecord.lang === 'ro' ? 'ro-RO' : tradeRecord.lang === 'bg' ? 'bg-BG' : tradeRecord.lang === 'sr' ? 'sr-Latn-RS' : tradeRecord.lang === 'uk' ? 'uk-UA' : tradeRecord.lang === 'ar' ? 'ar-SA' : tradeRecord.lang;
    if (lang !== tradeRecord.lang) errors.push(`${label}: sourcing html lang must be ${tradeRecord.lang}`);
    if (!html.includes(`<html lang="${expectedTradeHtmlLang}" dir="${expectedDirection}"`)) errors.push(`${label}: sourcing html direction must be ${expectedDirection}`);
    if (canonical !== expectedCanonical) errors.push(`${label}: sourcing canonical does not match its route family`);
    if ((html.match(/<h1\b/g) || []).length !== 1) errors.push(`${label}: sourcing page must contain one H1`);
    if (!html.includes('data-trade-menu-toggle') || !html.includes('aria-controls="trade-locale-nav"') || !html.includes('data-trade-locale-nav')) {
      errors.push(`${label}: sourcing mobile locale menu controls missing`);
    }
    const localeTags = [...html.matchAll(/<a\b[^>]*data-trade-locale="([^"]+)"[^>]*>/g)].map((match) => ({code:match[1],tag:match[0]}));
    if (localeTags.length !== tradeLocaleCodes.length || !tradeLocaleCodes.every((code) => localeTags.some((item) => item.code === code))) {
      errors.push(`${label}: sourcing locale navigation must expose all translated sourcing locales`);
    }
    const activeLocales = localeTags.filter((item) => item.tag.includes('aria-current="page"'));
    if (activeLocales.length !== 1 || activeLocales[0]?.code !== tradeRecord.lang) errors.push(`${label}: sourcing active locale is incorrect`);
    for (const code of tradeLocaleCodes) {
      const targetPath = tradeRecord.routes[code];
      const expectedAlternate = encodeURI(`https://ctseg.com.tr${targetPath}`);
      const localeLink = localeTags.find((item) => item.code === code)?.tag ?? '';
      if (alternates[code] !== expectedAlternate) errors.push(`${label}: sourcing hreflang ${code} points outside its content family`);
      if (!localeLink.includes(`href="${encodeURI(targetPath)}"`)) errors.push(`${label}: sourcing locale switch ${code} points outside its content family`);
      if (!targetExists(targetPath)) errors.push(`${label}: sourcing locale switch ${code} target is missing`);
    }
    if (alternates['x-default'] !== encodeURI(`https://ctseg.com.tr${tradeRecord.routes.en}`)) errors.push(`${label}: sourcing x-default must point to the English family route`);
    if (tradeRecord.lang === 'fa') {
      for (const untranslated of ['Skip to content','Language selection','Open language menu','CTSEG home','Submit a commercial enquiry','Related sourcing areas']) {
        if (html.includes(untranslated)) errors.push(`${label}: untranslated interface text remains (${untranslated})`);
      }
      for (const required of ['برای تولیدکنندگان و صادرکنندگان ایرانی','معرفی محصول به بازارهای بین‌المللی','ارزیابی آمادگی صادرات','مدیریت استعلام قیمت و RFQ','هماهنگی اسناد و لجستیک','ترکیه، اروپا، آمریکا','CTSEG کارخانه یا خریدار تضمینی نیست','معرفی محصول خود','آغاز همکاری صادراتی']) {
        if (!html.includes(required)) errors.push(`${label}: Persian producer/exporter content missing (${required})`);
      }
      const expectedAudiences = tradeRecord.family === 'textiles'
        ? ['تولیدکنندگان پارچه','تولیدکنندگان حوله و حوله تن‌پوش','تولیدکنندگان منسوجات خانگی','تولیدکنندگان پوشاک','برندهای private label']
        : ['کارگاه‌های فرش دستباف','تولیدکنندگان فرش ابریشم','تولیدکنندگان فرش ماشینی','صادرکنندگان فرش'];
      for (const audience of expectedAudiences) if (!html.includes(audience)) errors.push(`${label}: Persian target audience missing (${audience})`);
      if ((html.match(/data-producer-cta/g) || []).length !== 5) errors.push(`${label}: five producer/export CTA links required`);
    } else if (html.includes('data-persian-producer-section')) {
      errors.push(`${label}: Persian producer section leaked into a non-Persian locale`);
    }
  }

  const portfolioImageCount = (html.match(/src="\/images\/generated\/2-\d+\.webp\?v=[a-f0-9]+"/g) || []).length;
  if (portfolioImageCount !== 0) errors.push(`${label}: product-catalogue portfolio visual must not appear in the trade-platform architecture`);
  if (contactPages.has(label) && html.includes('data-contact-email')) contactEmailPanels++;
  const hasProductSchema = parsedSchemas.some(schema => schema?.['@type'] === 'Product');
  const hasProductSourcingService = html.includes('#product-sourcing-service');
  const isQuoteFirst = /&amp;product=(?:green-peeled-pistachio|date-paste-syrup)#commercial-form/.test(html);
  if (isQuoteFirst) {
    quoteFirstServicePages++;
    if (!hasProductSourcingService || hasProductSchema || /"@type":"(?:Offer|AggregateOffer)"/.test(html)) {
      errors.push(`${label}: quote-first route must describe sourcing, not an offer`);
    }
  }
  if (hasProductSchema) {
    productSchemaPages++;
    errors.push(`${label}: sourcing pages must not claim Product rich results without verified offers or reviews`);
  }
  if (hasProductSourcingService) {
    const detailMedia = [...html.matchAll(/data-product-media="(?:primary|secondary)"[^>]*>[\s\S]*?<img[^>]+src="([^"]+)"/g)].map((match) => match[1]);
    if (new Set(detailMedia).size !== detailMedia.length) errors.push(`${label}: duplicate primary/secondary product media`);
    if (!/data-product-media="primary" data-media-type="(?:poster|photo)"/.test(html)) errors.push(`${label}: primary product media type missing`);
  }
  if (hasProductSourcingService) {
    productAssessmentServicePages++;
    const assessment = parsedSchemas.find(schema => schema?.['@id']?.endsWith('#product-sourcing-service'));
    if (assessment?.['@type'] !== 'Service' || assessment.serviceType !== 'Specification-led B2B sourcing assessment') errors.push(`${label}: product route must use sourcing Service schema`);
    if (!assessment?.image || assessment.image.endsWith('/images/2.webp')) errors.push(`${label}: invalid sourcing Service schema image`);
    if (assessment?.url !== canonical) errors.push(`${label}: sourcing Service URL must match the canonical`);
  }
  if (!isGlobalSourcing && /https:\/\/ctseg\.com\.tr\/(?:tr\/cozumler|en\/solutions|de\/loesungen|it\/soluzioni|ru\/resheniya|uk\/rishennia|fa\/solutions|zh\/solutions|vi\/solutions|ro\/solutii|bg\/resheniya|sr\/resenja|ar\/solutions)\//.test(canonical || '')) {
    searchLandingPages++;
    if (!html.includes('"@type":"Service"') || !html.includes('"@type":"FAQPage"')) errors.push(`${label}: search landing Service or FAQ schema missing`);
    if (!html.includes('direct-answer') || (html.match(/<details/g) || []).length < 3) errors.push(`${label}: search landing direct answer or FAQ content missing`);
  }
  for (const match of html.matchAll(/<img\b([^>]+)>/g)) {
    const attributes = match[1];
    const src = attributes.match(/\bsrc="([^"]+)"/)?.[1];
    if (!/\bwidth="\d+"/.test(attributes) || !/\bheight="\d+"/.test(attributes)) errors.push(`${label}: image missing intrinsic dimensions`);
    if (src?.startsWith('/images/') && !existsSync(join(root, src.split('?')[0]))) errors.push(`${label}: missing image file ${src}`);
  }
  for (const card of html.matchAll(/data-product-card[\s\S]*?<\/a>/g)) {
    const image = card[0].match(/<img\b([^>]+)>/)?.[1];
    if (image && (!/\bsrcset="[^"]+"/.test(image) || !/\bsizes="[^"]+"/.test(image) || !/\bloading="lazy"/.test(image))) {
      errors.push(`${label}: product card image is not responsive and lazy`);
    }
  }
  if (html.includes('product-hero-media') && html.includes('src="/images/2.webp"')) errors.push(`${label}: 2.webp used as a product hero`);
  for (const match of html.matchAll(/href="([^"]+)"/g)) {
    let href = match[1];
    if (/^(#|mailto:|tel:|javascript:|data:)/.test(href)) continue;
    if (/^https?:\/\//.test(href)) {
      const url = new URL(href);
      if (url.hostname !== 'ctseg.com.tr') continue;
      href = url.pathname;
    }
    if (!href.startsWith('/')) continue;
    checkedLinks++;
    const pathname = href.split(/[?#]/)[0];
    if (!targetExists(pathname) && !pathname.startsWith('/images/') && !['/favicon.svg'].includes(pathname)) {
      errors.push(`${label}: broken link ${pathname}`);
    }
  }
}
const builtTradeRecords = [...tradeRecordsByLabel.entries()].filter(([label]) => existsSync(join(root, label)));
if (builtTradeRecords.length !== 12) errors.push(`expected 12 sourcing routes across twelve translated sourcing locales, found ${builtTradeRecords.length}`);
for (const [sourceLabel, sourceRecord] of builtTradeRecords) {
  const sourceHtml = readFileSync(join(root, sourceLabel), 'utf8');
  const sourceCanonical = sourceHtml.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  for (const targetLang of tradeLocaleCodes) {
    const targetPath = sourceRecord.routes[targetLang];
    const targetLabel = decodeURI(targetPath).replace(/^\//,'') + 'index.html';
    if (!existsSync(join(root, targetLabel))) {
      errors.push(`${sourceLabel}: ${targetLang} reciprocal sourcing target is missing`);
      continue;
    }
    const targetHtml = readFileSync(join(root, targetLabel), 'utf8');
    const targetBackLink = targetHtml.match(new RegExp(`<link rel="alternate" hreflang="${sourceRecord.lang}" href="([^"]+)"`))?.[1];
    if (targetBackLink !== sourceCanonical) {
      errors.push(`${sourceLabel}: ${targetLang} counterpart does not reciprocate ${sourceRecord.lang} hreflang`);
    }
  }
}
if (productSchemaPages !== 0) errors.push(`expected no unsupported Product schemas, found ${productSchemaPages}`);
if (quoteFirstServicePages !== 24) errors.push(`expected 24 quote-first routes for two products across twelve catalogue locales, found ${quoteFirstServicePages}`);
if (productAssessmentServicePages !== 216) errors.push(`expected 216 specification-led product sourcing Service schemas across twelve full catalogue locales, found ${productAssessmentServicePages}`);
if (searchLandingPages !== 48) errors.push(`expected 48 localized high-intent search landings, found ${searchLandingPages}`);
if (contactEmailPanels !== 14) errors.push(`expected 14 localized contact email panels across two generic homepages and twelve full contact pages, found ${contactEmailPanels}`);
if (!existsSync(join(root, persianLandingLabel))) errors.push('standalone Persian landing page build output missing');
const sitemapXml = files.filter((file) => /sitemap-\d+\.xml$/.test(file)).map((file) => readFileSync(file,'utf8')).join('\n');
if (!sitemapXml.includes(`<loc>${persianLandingCanonical}</loc>`)) errors.push('Persian landing canonical missing from sitemap');
const llms = readFileSync(join(root, 'llms.txt'), 'utf8');
if (!llms.includes(persianLandingCanonical) || !llms.includes('Global Sourcing')) {
  errors.push('llms.txt Persian landing declaration missing');
}
for (const file of htmlFiles) {
  const label = relative(root, file).replaceAll('\\','/');
  const html = readFileSync(file,'utf8');
  const tradeRecord = tradeRecordsByLabel.get(label);
  const navLinks = [...html.matchAll(/<a\b([^>]*data-fa-nav-link[^>]*)>/g)].map((match) => match[1]);
  const usesEnglishNavigation = /<html\b[^>]*\blang="en"/.test(html);
  if (navLinks.length || html.includes('data-fa-landing-link')) errors.push(`${label}: retired promotional Iran navigation remains`);
  const isSearchLanding=/\/(?:cozumler|solutions|loesungen|soluzioni|resheniya|rishennia|solutii|resenja)\//.test(`/${label}`);
  if (!label.startsWith('404') && label !== persianLandingLabel && !label.startsWith('he/') && !tradeRecord && !isSearchLanding) {
    const globalFaLinks = [...html.matchAll(/<a\b[^>]*data-locale-option[^>]*>/g)].filter((match)=>match[0].includes('hreflang="fa"')&&/href="\/fa\//.test(match[0]));
    if (globalFaLinks.length !== 2) errors.push(`${label}: desktop and mobile global locale menus must expose the Persian locale`);
  }
}
const css = files.filter((file) => file.endsWith('.css')).map((file) => readFileSync(file,'utf8')).join('\n');
const deploymentHeaders = readFileSync(join(root, '_headers'), 'utf8');
for (const routePattern of ['/', '/*/', '/*.html']) {
  const escaped = routePattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (!new RegExp(`(?:^|\\n)${escaped}\\r?\\n\\s+Content-Type: text/html; charset=utf-8(?:\\r?\\n|$)`).test(deploymentHeaders)) {
    errors.push(`deployment headers: UTF-8 HTML rule missing for ${routePattern}`);
  }
}
if (!css.includes(':focus-visible')) errors.push('compiled CSS: focus-visible treatment missing');
if (!css.includes('prefers-reduced-motion:reduce')) errors.push('compiled CSS: reduced-motion treatment missing');
if (!css.includes('.product-media--poster') || !css.includes('object-fit:contain') || !css.includes('.product-media--photo')) {
  errors.push('compiled CSS: poster/photo media treatment missing');
}
if (!css.includes('--header-height:88px') || !css.includes('.page-hero+.section') || !css.includes('.portfolio-visual img') || !css.includes('object-fit:contain')) {
  errors.push('compiled CSS: final hero/header/portfolio regression guards missing');
}
if (!css.includes('.contact-email-link:hover') || !css.includes('.contact-email-link:focus-visible') || !css.includes('overflow-wrap:anywhere')) {
  errors.push('compiled CSS: contact email hover/focus/wrapping treatment missing');
}
for (const locale of ['tr','en','de','it','ru','fa','zh','vi']) {
  if (!css.includes(`html[data-locale=${locale}]`)) errors.push(`compiled CSS: ${locale} locale treatment missing`);
}

const pagesByCanonical = new Map(pageRecords.map((page) => [page.canonical,page]));
for (const page of pageRecords) {
  for (const code of ['tr','en','de','it','ru','zh','vi'].filter((locale) => page.alternates[locale])) {
    const targetUrl = page.alternates[code];
    const target = pagesByCanonical.get(targetUrl);
    if (!target) {
      errors.push(`${page.label}: hreflang ${code} target is not canonical`);
      continue;
    }
    if (target.alternates[page.lang] !== page.canonical) {
      errors.push(`${page.label}: hreflang ${code} is not reciprocal`);
    }
  }
}

if (errors.length) {
  console.error(`Site check failed with ${errors.length} error(s):`);
  for (const error of [...new Set(errors)]) console.error(`- ${error}`);
  process.exit(1);
}
console.log(`Site check passed: ${htmlFiles.length} HTML pages, ${checkedLinks} internal links, 216 product-sourcing Service schemas (no unsupported Product markup), including 24 request-only routes, twelve textile route counterparts, UTF-8, metadata, image, locale navigation and reciprocal hreflang checks.`);




