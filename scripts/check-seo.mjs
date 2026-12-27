import { hebrewHubSuspended } from '../src/data/hebrew-hub-status.mjs';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { verifyLlmsFull } from './generate-llms-full.mjs';

const dist = resolve('dist');
const errors = [];
const origin = 'https://ctseg.com.tr';
const normalizeUrl = (value) => {
  if (!value) return value;
  try { return new URL(value, origin).href; } catch { return value; }
};
const alternatesFromHtml = (html) => Object.fromEntries(
  [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)]
    .map((match) => [match[1], normalizeUrl(match[2])])
);
const glassLocales = ['tr','en','de','it','ru','fa','zh','vi','uk','ro','bg'];

if (!existsSync(dist)) {
  console.error('dist/ not found. Run npm run build first.');
  process.exit(1);
}

const walk = (dir) => readdirSync(dir, { withFileTypes:true }).flatMap((entry) =>
  entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]
);
const files = walk(dist);
const htmlFiles = files.filter((file) => file.endsWith('.html'));
const indexablePages = new Map();
const titleOwners = new Map();
const descriptionOwners = new Map();
const internalLinkCounts = new Map();

const outputPath = (file) => {
  const label = relative(dist,file).replaceAll('\\','/');
  if (label === 'index.html') return '/';
  return `/${label.replace(/index\.html$/, '')}`;
};
const builtTargetExists = (pathname) => {
  const clean = decodeURI(pathname).replace(/^\/+|\/+$/g,'');
  return clean
    ? existsSync(join(dist,clean)) || existsSync(join(dist,clean,'index.html')) || existsSync(join(dist,`${clean}.html`))
    : existsSync(join(dist,'index.html'));
};
const addUnique = (map, value, label, kind, locale) => {
  const key = `${locale}\0${value}`;
  if (map.has(key)) errors.push(`${label}: duplicate ${kind} in ${locale} (also ${map.get(key)})`);
  else map.set(key,label);
};

for (const file of htmlFiles) {
  const html = readFileSync(file,'utf8');
  const label = relative(dist,file).replaceAll('\\','/');
  const is404 = label === '404.html';
  const canonical = normalizeUrl(html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]);
  const robots = html.match(/<meta name="robots" content="([^"]+)"/)?.[1] ?? '';
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1]?.trim() ?? '';
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1]?.trim() ?? '';
  const rawLang = html.match(/<html lang="([^"]+)"/)?.[1] ?? '';
  const lang = rawLang.startsWith('zh') ? 'zh' : rawLang.startsWith('vi') ? 'vi' : rawLang.startsWith('ro') ? 'ro' : rawLang.startsWith('bg') ? 'bg' : rawLang.startsWith('he') ? 'he' : rawLang.startsWith('uk') ? 'uk' : rawLang.startsWith('ar') ? 'ar' : rawLang;
  const h1Count = (html.match(/<h1\b/g) || []).length;
  const expectedPath = outputPath(file);
  const expectedCanonical = encodeURI(`${origin}${expectedPath}`);
  if (/\breflex\b/i.test(html)) errors.push(`${label}: retired REFLEX entity leaked into built HTML`);

  if (h1Count !== 1) errors.push(`${label}: expected one H1, found ${h1Count}`);
  if (!title) errors.push(`${label}: title is empty`);
  if (!description) errors.push(`${label}: meta description is empty`);
  for (const block of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(block[1]); } catch (error) { errors.push(`${label}: invalid JSON-LD (${error.message})`); }
  }
  if (is404) {
    if (!robots.includes('noindex')) errors.push('404.html: missing noindex');
    continue;
  }
  if (!robots.includes('index') || robots.includes('noindex')) errors.push(`${label}: not explicitly index,follow`);
  if (!canonical?.startsWith(`${origin}/`) && canonical !== `${origin}/`) errors.push(`${label}: canonical is not HTTPS non-www`);
  if (canonical !== expectedCanonical) errors.push(`${label}: canonical ${canonical} does not match output ${expectedCanonical}`);
  if (expectedPath !== '/' && !expectedPath.endsWith('/')) errors.push(`${label}: output path is not trailing-slash canonical`);
  if (indexablePages.has(canonical)) errors.push(`${label}: duplicate canonical (also ${indexablePages.get(canonical).label})`);
  else indexablePages.set(canonical,{label,html,lang});
  addUnique(titleOwners,title,label,'title',lang);
  addUnique(descriptionOwners,description,label,'description',lang);

  if (lang !== 'fa') {
    const alternates = alternatesFromHtml(html);
    const focusedSelfOnly = ['/de/','/it/','/ru/','/zh/','/vi/','/tr/cinden-turkiyeye-ithalat-ve-tedarik/','/tr/vietnamdan-turkiyeye-ithalat-ve-tedarik/','/tr/ukraynadan-turkiyeye-tedarik-ve-ticaret/'].includes(expectedPath) || expectedPath.startsWith('/he/insights/');
    if (!focusedSelfOnly && !alternates['x-default']) errors.push(`${label}: missing x-default hreflang`);
    if (alternates[lang] !== canonical) errors.push(`${label}: self hreflang does not match canonical`);
  }
  if (canonical.includes('/glass/duzce-float-glass/')) {
    const alternates = Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((match) => [match[1],match[2]]));
    for (const locale of glassLocales) {
      if (!alternates[locale]) errors.push(`${label}: glass hreflang ${locale} missing`);
    }
    if (!html.includes('Düzce') || !html.includes('Float Glass')) errors.push(`${label}: Düzce Glass identity markers missing`);
  }
  for (const match of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
    let href = match[1];
    if (href.startsWith(`${origin}/`)) href = new URL(href).pathname;
    if (!href.startsWith('/')) continue;
    const pathname = new URL(href, origin).pathname;
    internalLinkCounts.set(pathname,(internalLinkCounts.get(pathname) ?? 0) + 1);
  }
}

for (const [canonical,page] of indexablePages) {
  const pathname = new URL(canonical).pathname;
  if (!internalLinkCounts.get(pathname)) errors.push(`${page.label}: orphaned canonical has no normal HTML internal link`);
  const alternates = alternatesFromHtml(page.html);
  const reciprocalLocales = Object.keys(alternates).filter(code => code !== 'x-default');
  for (const locale of reciprocalLocales.filter((code) => alternates[code])) {
    const target = indexablePages.get(alternates[locale]);
    if (!target) {
      errors.push(`${page.label}: hreflang ${locale} target is not indexable`);
      continue;
    }
    const reciprocal = alternatesFromHtml(target.html);
    if (reciprocal[page.lang] !== canonical) errors.push(`${page.label}: hreflang ${locale} is not reciprocal`);
  }
}

const sitemapFiles = files.filter((file) => /sitemap-\d+\.xml$/.test(file));
const sitemapUrls = sitemapFiles.flatMap((file) =>
  [...readFileSync(file,'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => normalizeUrl(match[1]))
);
if (new Set(sitemapUrls).size !== sitemapUrls.length) errors.push('sitemap contains duplicate URLs');
for (const url of sitemapUrls) {
  if (!url.startsWith(`${origin}/`) || url.includes('www.') || url.startsWith('http://')) errors.push(`sitemap contains non-canonical URL ${url}`);
  if (!indexablePages.has(url)) errors.push(`sitemap URL is not an indexable self-canonical page: ${url}`);
}
for (const canonical of indexablePages.keys()) {
  if (!sitemapUrls.includes(canonical)) errors.push(`indexable canonical missing from sitemap: ${canonical}`);
}

const redirectsText = readFileSync(join(dist,'_redirects'),'utf8');
const redirects = redirectsText.split(/\r?\n/)
  .map((line) => line.trim()).filter((line) => line && !line.startsWith('#'))
  .map((line) => {
    const [source,target,status] = line.split(/\s+/);
    return {source,target,status};
  });
const pausedHebrewRedirects = new Set(['/he','/he/','/he/*']);
const redirectsBySource = new Map(redirects.map((item) => [item.source,item]));
const staticRedirectCount = redirects.filter(({source}) => !/[*:]/.test(source)).length;
if (staticRedirectCount > 2000) errors.push(`Cloudflare Pages static redirect limit exceeded: ${staticRedirectCount}`);
for (const redirect of redirects) {
  const expectedStatus = hebrewHubSuspended && pausedHebrewRedirects.has(redirect.source) ? '302' : '301';
  if (redirect.status !== expectedStatus) errors.push(`${redirect.source}: redirect status must be ${expectedStatus}`);
  if (redirect.source === redirect.target) errors.push(`${redirect.source}: redirect loop`);
  if (redirectsBySource.has(redirect.target)) errors.push(`${redirect.source}: redirect chain through ${redirect.target}`);
  const targetPath = redirect.target.startsWith('http') ? new URL(redirect.target).pathname : redirect.target;
  if (!builtTargetExists(targetPath)) errors.push(`${redirect.source}: redirect target does not exist (${redirect.target})`);
}

const requiredRedirects = {
  '/tr':'/',
  '/tr/':'/',
  '/sitemap.xml':'/sitemap-index.xml',
  '/en/services/':'/en/solutions/',
  '/en/services/supplier-sourcing-verification/':'/en/services/supplier-sourcing-and-verification/',
  '/en/blog/supply-chain-risk-management/':'/en/insights/supply-chain-risk-management/',
  '/en/blog/total-cost-of-ownership-procurement/':'/en/insights/total-cost-of-ownership/',
  '/tr/blog/toplam-sahip-olma-maliyeti-tco/':'/tr/icgoruler/toplam-sahip-olma-maliyeti/',
  '/tr/kvkk/':'/tr/kvkk-aydinlatma-metni/',
  '/tr/hizmetler/maliyet-optimizasyonu-tco/':'/tr/hizmetler/toplam-maliyet-optimizasyonu/',
  '/uk/trade-products/raisins/':'/uk/torhovi-produkty/raisins/',
  '/uk/trade-products/raisins':'/uk/torhovi-produkty/raisins/',
  '/uk/insights/how-to-write-an-effective-rfq/':'/uk/analityka/how-to-write-an-effective-rfq/',
  '/ro/services/market-entry/':'/ro/servicii/intrare-pe-piata/',
  '/bg/about/':'/bg/za-nas/'
  ,'/fa/tamin-beynolmelali-iran/':'/fa/'
  ,'/zh/zhongguo-qiye-jinru-tuerqi-he-ouzhou-shichang/':'/zh/'
  ,'/vi/xuat-khau-tu-viet-nam-sang-tho-nhi-ky-va-chau-au/':'/vi/'
  ,'/medical/reflex-disposable-gloves/':'/tr/industries/'
  ,'/en/medical/reflex-disposable-gloves/':'/en/industries/'
};
for (const [source,target] of Object.entries(requiredRedirects)) {
  const rule = redirectsBySource.get(source);
  if (!rule || rule.target !== target || rule.status !== '301') errors.push(`${source}: required one-hop legacy redirect is missing`);
}
if (sitemapUrls.includes(`${origin}/sitemap.xml`)) errors.push('/sitemap.xml: compatibility redirect must not appear in the sitemap');

const requiredCanonicalPaths = [
  '/','/en/','/en/services/supplier-sourcing-and-verification/','/en/services/strategic-sourcing/',
  '/en/services/international-trade-advisory/','/en/cookie-policy/','/en/privacy-policy/',
  '/tr/hizmetler/uluslararasi-ticaret-danismanligi/','/tr/hizmetler/tedarikci-bulma-ve-dogrulama/',
  '/tr/hizmetler/stratejik-tedarik/'
  ,'/tr/suriye-pazarina-ihracat-ve-tedarik/','/en/markets/syria/'
  ,'/fa/','/zh/','/vi/','/uk/'
];
for (const pathname of requiredCanonicalPaths) {
  if (!indexablePages.has(`${origin}${pathname}`)) errors.push(`${pathname}: required GSC canonical target is missing`);
}

// Every poultry programme and market needs an ordinary HTML link from its local hub.
const poultryHubs = {
  tr: '/tr/turkiyeden-kanatli-yemi-tedariki/',
  en: '/en/turkiye-poultry-feed-sourcing/',
  ar: '/ar/توريد-اعلاف-الدواجن-من-تركيا/'
};
for (const [locale, pathname] of Object.entries(poultryHubs)) {
  const url = normalizeUrl(pathname);
  const hub = indexablePages.get(url);
  const pages = [...indexablePages].filter(([target, entry]) =>
    target !== url && target.startsWith(`${origin}/${locale}/`) && entry.html.includes('#poultry-feed-sourcing')
  );
  if (!hub || pages.length !== 7) {
    errors.push(`${locale}: expected an indexable poultry hub and seven supporting pages`);
    continue;
  }
  const links = new Set([...hub.html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map((match) => normalizeUrl(match[1])));
  for (const [target] of pages) {
    if (!links.has(target)) errors.push(`${locale}: poultry hub does not link to ${target}`);
  }
}

const serviceSchemaPages = [...indexablePages.values()].filter((page) => page.html.includes('"@type":"Service"'));
const blogSchemaPages = [...indexablePages.values()].filter((page) => page.html.includes('"@type":"Blog"'));
const blogPostingPages = [...indexablePages.values()].filter((page) => page.html.includes('"@type":"BlogPosting"'));
if (serviceSchemaPages.length < 245) errors.push(`expected at least 245 Service schema pages across core services, sourcing, country LPs, catalogue assessments and solution landings, found ${serviceSchemaPages.length}`);
if (blogSchemaPages.length !== 12) errors.push(`expected 12 Blog schema pages across the full-site locales, found ${blogSchemaPages.length}`);
if (blogPostingPages.length !== 190) errors.push(`expected 190 BlogPosting pages across the ten translated article locales, found ${blogPostingPages.length}`);

const deploymentHeaders = readFileSync(join(dist,'_headers'),'utf8');
if (/X-Robots-Tag\s*:\s*(?:noindex|none)/i.test(deploymentHeaders)) errors.push('deployment headers contain a blocking X-Robots-Tag');
const robotsTxt = readFileSync(join(dist,'robots.txt'),'utf8');
if (/Disallow:\s*\/(?:\s|$)/i.test(robotsTxt)) errors.push('robots.txt blocks the site');
if (!robotsTxt.includes('Sitemap: https://ctseg.com.tr/sitemap-index.xml')) errors.push('robots.txt has the wrong sitemap URL');

try { verifyLlmsFull(dist); } catch (error) { errors.push(error.message); }

if (errors.length) {
  console.error(`SEO check failed with ${new Set(errors).size} error(s):`);
  for (const error of new Set(errors)) console.error(`- ${error}`);
  process.exit(1);
}
console.log(`SEO check passed: ${indexablePages.size} indexable self-canonical pages, ${sitemapUrls.length} sitemap URLs, ${redirects.length} one-hop 301 rules, reciprocal hreflang and complete schema/metadata checks.`);


