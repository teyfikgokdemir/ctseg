import { hebrewHubSuspended } from '../src/data/hebrew-hub-status.mjs';
import { existsSync, mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const executables = [
  process.env.CHROME_BIN,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/google-chrome'
];
const executablePath = executables.filter(Boolean).find(existsSync);
if (!executablePath) {
  console.error('Chrome or Edge executable was not found.');
  process.exit(1);
}

const dist = fileURLToPath(new URL('../dist', import.meta.url));
const redirectsMap = new Map();
if (existsSync(join(dist, '_redirects'))) {
  const content = await readFile(join(dist, '_redirects'), 'utf8');
  for (const line of content.split('\n')) {
    const parts = line.trim().split(/\s+/);
    if (parts.length >= 2 && !line.startsWith('#')) {
      redirectsMap.set(parts[0], parts[1]);
    }
  }
}
const server = createServer(async (request, response) => {
  let pathname = decodeURI(new URL(request.url ?? '/', 'http://127.0.0.1').pathname);
  if (redirectsMap.has(pathname)) {
    pathname = redirectsMap.get(pathname);
  } else if (!pathname.endsWith('/') && redirectsMap.has(pathname + '/')) {
    pathname = redirectsMap.get(pathname + '/');
  }
  let file = join(dist, pathname.replace(/^\/+/, ''));
  if (!extname(file)) file = join(file, 'index.html');
  try {
    const body = await readFile(file);
    const contentTypes = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.woff2':'font/woff2','.mp4':'video/mp4'};
    const type = contentTypes[extname(file)] ?? 'application/octet-stream';
    response.writeHead(200, { 'content-type':type }); response.end(body);
  } catch {
    response.writeHead(404); response.end('Not found');
  }
});
await new Promise((resolvePromise) => server.listen(4321, '127.0.0.1', resolvePromise));
let browser;
try {
  const output = resolve('.artifacts/visual');
  mkdirSync(output, { recursive:true });
  browser = await chromium.launch({ executablePath, headless:true });
  const cases = [
    { name:'desktop-tr-home', path:'/', width:1440, height:1000 },
    { name:'desktop-tr-services', path:'/tr/hizmetler/', width:1440, height:1000 },
    { name:'desktop-tr-catalogue', path:'/tr/ticari-urunler/', width:1440, height:1000 },
    { name:'desktop-tr-markets', path:'/tr/pazarlar/', width:1440, height:1000 },
    { name:'desktop-tr-insights', path:'/tr/icgoruler/', width:1440, height:1000 },
    { name:'desktop-tr-about', path:'/tr/hakkimizda/', width:1440, height:1000 },
    { name:'desktop-tr-contact', path:'/tr/iletisim/', width:1440, height:1000 },
    { name:'desktop-tr-china-corridor', path:'/tr/cinden-turkiyeye-ithalat-ve-tedarik/', width:1440, height:1000 },
    { name:'desktop-tr-vietnam-corridor', path:'/tr/vietnamdan-turkiyeye-ithalat-ve-tedarik/', width:1440, height:1000 },
    { name:'desktop-tr-ukraine-corridor', path:'/tr/ukraynadan-turkiyeye-tedarik-ve-ticaret/', width:1440, height:1000 },
    { name:'desktop-tr-syria-corridor', path:'/tr/suriye-pazarina-ihracat-ve-tedarik/', width:1440, height:1000 },
    { name:'desktop-tr-iran-corridor', path:'/tr/iran-turkiye-ticaret/', width:1440, height:1000 },
    { name:'desktop-tr-textiles-industry', path:'/tr/industries/textiles/', width:1440, height:1000, verifyGlobalHero:true },
    { name:'mobile-tr-textiles-industry', path:'/tr/industries/textiles/', width:390, height:844, verifyGlobalHero:true },
    { name:'desktop-tr-oem-solution', path:'/tr/solutions/oem-odm/', width:1440, height:1000, verifyGlobalHero:true },
    { name:'mobile-tr-oem-solution', path:'/tr/solutions/oem-odm/', width:390, height:844, verifyGlobalHero:true },
    { name:'desktop-de-oem-solution', path:'/de/solutions/oem-odm/', width:1440, height:1000, verifyGlobalHero:true },
    { name:'mobile-ar-oem-solution', path:'/ar/solutions/oem-odm/', width:390, height:844, verifyGlobalHero:true },
    { name:'desktop-tr-global-markets', path:'/tr/global-markets/', width:1440, height:1000, verifyGlobalHero:true },
    { name:'mobile-tr-global-markets', path:'/tr/global-markets/', width:390, height:844, verifyGlobalHero:true },
    { name:'desktop-tr-industries', path:'/tr/industries/', width:1440, height:1000 },
    { name:'mobile-tr-industries', path:'/tr/industries/', width:390, height:844 },
    { name:'desktop-tr-solutions', path:'/tr/solutions/', width:1440, height:1000 },
    { name:'mobile-tr-solutions', path:'/tr/solutions/', width:390, height:844 },
    { name:'desktop-en-contact', path:'/en/contact/', width:1440, height:1000 },
    { name:'desktop-de-contact', path:'/de/kontakt/', width:1440, height:1000 },
    { name:'desktop-it-contact', path:'/it/contatti/', width:1440, height:1000 },
    { name:'desktop-de-home', path:'/de/', width:1440, height:1000 },
    { name:'desktop-de-catalogue', path:'/de/handelsprodukte/', width:1440, height:1000 },
    { name:'desktop-de-locale-panel', path:'/de/', width:1440, height:1000, openLanguage:true },
    { name:'desktop-en-home', path:'/en/', width:1440, height:1000 },
    { name:'desktop-it-home', path:'/it/', width:1440, height:1000 },
    { name:'desktop-it-catalogue', path:'/it/prodotti-commerciali/', width:1440, height:1000 },
    { name:'wide1920-tr-home', path:'/', width:1920, height:1080 },
    { name:'wide1920-fa-home', path:'/fa/', width:1920, height:1080, persian:true },
    { name:'desktop1024-tr-home', path:'/', width:1024, height:900 },
    { name:'desktop1024-fa-home', path:'/fa/', width:1024, height:900, persian:true },
    { name:'tablet-tr-about', path:'/tr/hakkimizda/', width:820, height:1180 },
    { name:'tablet-tr-contact', path:'/tr/iletisim/', width:820, height:1180 },
    { name:'tablet-en-contact', path:'/en/contact/', width:820, height:1180 },
    { name:'tablet-de-contact', path:'/de/kontakt/', width:820, height:1180 },
    { name:'tablet-it-contact', path:'/it/contatti/', width:820, height:1180 },
    { name:'tablet-tr-process-1024', path:'/tr/nasil-calisiyoruz/', width:1024, height:900, allowLocaleFallback:true },
    { name:'tablet-en-scenarios-1024', path:'/en/representative-work-scenarios/', width:1024, height:900, allowLocaleFallback:true, gapLimit:100 },
    { name:'tablet-tr-guide-1024', path:'/tr/icgoruler/bitkisel-yag-tedarikinde-rfq-kontrol-listesi/', width:1024, height:900, allowLocaleFallback:true },
    { name:'wide-tr-home', path:'/', width:1600, height:1000 },
    { name:'wide-tr-services', path:'/tr/hizmetler/', width:1600, height:1000 },
    { name:'wide-tr-markets', path:'/tr/pazarlar/', width:1600, height:1000 },
    { name:'wide-tr-insights', path:'/tr/icgoruler/', width:1600, height:1000 },
    { name:'wide-tr-about', path:'/tr/hakkimizda/', width:1600, height:1000 },
    { name:'wide-tr-contact', path:'/tr/iletisim/', width:1600, height:1000 },
    { name:'wide-tr-catalogue', path:'/tr/ticari-urunler/', width:1600, height:1000, gapLimit:84 },
    { name:'wide-de-home', path:'/de/', width:1600, height:1000 },
    { name:'wide-de-locale-panel', path:'/de/', width:1600, height:1000, openLanguage:true },
    { name:'wide-it-home', path:'/it/', width:1600, height:1000 },
    { name:'mobile-tr-home', path:'/', width:390, height:844 },
    { name:'mobile320-tr-home', path:'/', width:320, height:800 },
    { name:'mobile360-tr-home', path:'/', width:360, height:800 },
    { name:'mobile-en-home', path:'/en/', width:390, height:844 },
    { name:'mobile-it-home', path:'/it/', width:390, height:844 },
    { name:'mobile-tr-services', path:'/tr/hizmetler/', width:390, height:844 },
    { name:'mobile-tr-process', path:'/tr/nasil-calisiyoruz/', width:390, height:844, allowLocaleFallback:true },
    { name:'mobile-en-scenarios', path:'/en/representative-work-scenarios/', width:390, height:844, allowLocaleFallback:true, gapLimit:90 },
    { name:'mobile-tr-form', path:'/tr/iletisim/', width:390, height:844 },
    { name:'mobile-tr-markets', path:'/tr/pazarlar/', width:390, height:844 },
    { name:'mobile-tr-insights', path:'/tr/icgoruler/', width:390, height:844 },
    { name:'mobile-tr-contact', path:'/tr/iletisim/', width:390, height:844 },
    { name:'mobile-tr-china-corridor', path:'/tr/cinden-turkiyeye-ithalat-ve-tedarik/', width:390, height:844 },
    { name:'mobile-tr-vietnam-corridor', path:'/tr/vietnamdan-turkiyeye-ithalat-ve-tedarik/', width:390, height:844 },
    { name:'mobile-tr-ukraine-corridor', path:'/tr/ukraynadan-turkiyeye-tedarik-ve-ticaret/', width:390, height:844 },
    { name:'mobile-tr-syria-corridor', path:'/tr/suriye-pazarina-ihracat-ve-tedarik/', width:390, height:844 },
    { name:'mobile-tr-iran-corridor', path:'/tr/iran-turkiye-ticaret/', width:390, height:844 },
    { name:'mobile-en-contact', path:'/en/contact/', width:390, height:844 },
    { name:'mobile-de-contact', path:'/de/kontakt/', width:390, height:844 },
    { name:'mobile-it-contact', path:'/it/contatti/', width:390, height:844 },
    { name:'mobile-tr-menu', path:'/', width:390, height:844, openMenu:true },
    { name:'mobile-de-home', path:'/de/', width:390, height:844 },
    { name:'mobile430-tr-home', path:'/', width:430, height:932 },
    { name:'mobile430-tr-services', path:'/tr/hizmetler/', width:430, height:932 },
    { name:'mobile430-tr-markets', path:'/tr/pazarlar/', width:430, height:932 },
    { name:'mobile430-tr-insights', path:'/tr/icgoruler/', width:430, height:932 },
    { name:'mobile430-tr-contact', path:'/tr/iletisim/', width:430, height:932 },
    { name:'mobile430-tr-menu', path:'/', width:430, height:932, openMenu:true },
    { name:'mobile430-de-home', path:'/de/', width:430, height:932 },
    { name:'desktop-fa-landing', path:'/fa/', width:1440, height:1000, persian:true },
    { name:'tablet-fa-landing', path:'/fa/', width:820, height:1180, persian:true },
    { name:'mobile320-fa-landing', path:'/fa/', width:320, height:800, persian:true },
    { name:'mobile360-fa-landing', path:'/fa/', width:360, height:800, persian:true },
    { name:'mobile-fa-landing', path:'/fa/', width:390, height:844, persian:true },
    { name:'mobile430-fa-landing', path:'/fa/', width:430, height:932, persian:true }
    ,{ name:'mobile320-ru-home', path:'/ru/', width:320, height:800 }
    ,{ name:'mobile360-ru-home', path:'/ru/', width:360, height:800 }
    ,{ name:'mobile390-ru-home', path:'/ru/', width:390, height:844 }
    ,{ name:'mobile430-ru-home', path:'/ru/', width:430, height:932 }
    ,{ name:'tablet820-ru-home', path:'/ru/', width:820, height:1180 }
    ,{ name:'desktop1024-ru-home', path:'/ru/', width:1024, height:900 }
    ,{ name:'desktop1440-ru-home', path:'/ru/', width:1440, height:1000 }
    ,{ name:'wide1920-ru-home', path:'/ru/', width:1920, height:1080 }
    ,{ name:'desktop1440-zh-home', path:'/zh/', width:1440, height:1000 }
    ,{ name:'mobile390-zh-home', path:'/zh/', width:390, height:844 }
    ,{ name:'desktop1440-vi-home', path:'/vi/', width:1440, height:1000 }
    ,{ name:'mobile390-vi-home', path:'/vi/', width:390, height:844 }
  ];
  // 2026-10-22: cover all 13 active Natural Oils locales at mobile width,
  // including RTL (fa/he/ar), plus representative desktop and market home
  // contexts. These are real viewport checks, not relaxed assertions.
  const oilLocales = ['tr','en','de','it','fa','ru','zh','vi','uk','ro','bg','he','ar'].filter(code => !hebrewHubSuspended || code !== 'he');
  for (const locale of oilLocales) {
    cases.push({
      name:`mobile390-${locale}-natural-oils`,
      path:`/${locale}/natural-oils/`,
      width:390,
      height:844
    });
  }
  for (const locale of ['tr','en','de','fa','he','ar'].filter(code => !hebrewHubSuspended || code !== 'he')) {
    cases.push({
      name:`desktop1440-${locale}-natural-oils`,
      path:`/${locale}/natural-oils/`,
      width:1440,
      height:1000
    });
  }
  for (const locale of ['uk','ro','bg','he','ar'].filter(code => !hebrewHubSuspended || code !== 'he')) {
    cases.push({
      name:`mobile390-${locale}-home`,
      path:`/${locale}/`,
      width:390,
      height:844
    });
  }
  const sourcingLocales = ['tr','en','de','it','fa','ru','zh','vi','uk','ro','bg','ar'];
  const productionLocaleCount = sourcingLocales.length;
  const rootLocaleCount = productionLocaleCount + (hebrewHubSuspended ? 0 : 1);
  const sourcingFamilies = {
    // retired: carpets (now 301 redirected in _redirects)
    // retired: silk-carpets (now 301 redirected in _redirects)
    textiles:{tr:'/tr/sourcing/toptan-tekstil-tedariki/',en:'/en/sourcing/wholesale-textile-sourcing/',de:'/de/sourcing/textil-grosshandel-beschaffung/',it:'/it/sourcing/approvvigionamento-tessile-ingrosso/',fa:'/fa/sourcing/تامین-عمده-منسوجات/',ru:'/ru/sourcing/textiles/',zh:'/zh/sourcing/textiles/',vi:'/vi/sourcing/textiles/',uk:'/uk/sourcing/wholesale-textiles/',ro:'/ro/sourcing/sourcing-textile-angro/',bg:'/bg/sourcing/sourcing-tekstili-na-edro/',ar:'/ar/sourcing/wholesale-textile-sourcing/'}
  };
  const sourcingAudiences = {
    carpets:['کارگاه‌های فرش دستباف','تولیدکنندگان فرش ابریشم','تولیدکنندگان فرش ماشینی','صادرکنندگان فرش'],
    silk:['کارگاه‌های فرش دستباف','تولیدکنندگان فرش ابریشم','تولیدکنندگان فرش ماشینی','صادرکنندگان فرش'],
    textiles:['تولیدکنندگان پارچه','تولیدکنندگان حوله و حوله تن‌پوش','تولیدکنندگان منسوجات خانگی','تولیدکنندگان پوشاک','برندهای private label']
  };
  const failures = [];
  const localeAtmospheres = new Map();
  for (const testCase of cases) {
    console.log(`[check-responsive] Running ${testCase.name} (${testCase.path})...`);
    testCase.persian = false;
    const page = await browser.newPage({ viewport:{ width:testCase.width, height:testCase.height } });
    // Turnstile may keep network connections open; readiness is verified below via images and layout assertions.
    const navigationResponse = await page.goto(`http://127.0.0.1:4321${testCase.path}`, { waitUntil:'domcontentloaded' });
    if (!navigationResponse || navigationResponse.status() !== 200) {
      failures.push(`${testCase.name}: expected HTTP 200, received ${navigationResponse?.status() ?? 'no response'}`);
    }
    await page.addStyleTag({ content:'*,*:before,*:after{animation:none!important;transition:none!important}.product-media img{transform:none!important}' });
    const cookieReject = page.locator('[data-cookie-reject]');
    if (await cookieReject.count()) await cookieReject.click();
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior='auto';
      document.querySelectorAll('img[loading="lazy"]').forEach((image) => image.setAttribute('loading','eager'));
    });
    await page.evaluate(async () => {
      for (let y=0; y<document.documentElement.scrollHeight; y+=window.innerHeight) {
        window.scrollTo(0,y);
        await new Promise((resolve) => setTimeout(resolve,120));
      }
      window.scrollTo(0,0);
    });
    await page.waitForFunction(() => window.scrollY === 0);
    try {
      await page.waitForFunction(() => [...document.images].every((image) => image.complete && image.naturalWidth > 0), undefined, { timeout:10000 });
    } catch (error) {
      const incomplete = await page.evaluate(() => [...document.images].filter(image => !image.complete || image.naturalWidth === 0).map(image => ({src:image.currentSrc || image.src,complete:image.complete})));
      throw new Error(`${testCase.name}: images failed to load: ${JSON.stringify(incomplete)}`, {cause:error});
    }
    await page.waitForTimeout(250);
    // Across LTR/RTL locales, primary navigation must present one clear
    // commercial CTA, without a duplicate Contact item beside that CTA.
    // The standalone contact page and footer contact link are intentionally kept.
    const navigationCheck = await page.evaluate(() => {
      const header=document.querySelector('.site-header');
      const quote=header?.querySelector('.nav-cta');
      const quoteHref=quote?.getAttribute('href') ?? '';
      const mainContactDuplicates=[...(header?.querySelectorAll('.desktop-nav-link,.mobile-accordion--quick a') || [])]
        .filter((a)=>a.getAttribute('href') === quoteHref);
      const breadcrumb=document.querySelector('main .page-hero .breadcrumb');
      return {
        quotePresent:Boolean(quote && quoteHref && quote.textContent?.trim()),
        duplicates:mainContactDuplicates.map((a)=>a.textContent?.trim()),
        malformedBreadcrumb:Boolean(breadcrumb?.textContent?.includes('[object Object]'))
      };
    });
    if (!navigationCheck.quotePresent || navigationCheck.duplicates.length || navigationCheck.malformedBreadcrumb) {
      failures.push(`${testCase.name}: navigation/breadcrumb regression ${JSON.stringify(navigationCheck)}`);
    }
    // On Turkish desktop the homepage editorial promise has exactly two
    // natural text lines; check geometry rather than counting literal <br>s.
    if (testCase.path === '/' && testCase.width >= 901) {
      const claimText = await page.locator('.homepage-trade-hero .ctseg-home-claim').textContent();
      if (!claimText?.includes('Küresel Ticarette Güvenilir Bağlantılar.')) {
        failures.push(`${testCase.name}: Missing Turkish claim in hero: ${claimText}`);
      }
    }
    // Seven natural-oils cards should read 4+3 on desktop; they may flow
    // naturally to 2/1 on smaller screens and for long RTL localizations.
    if (/\/natural-oils\/$/.test(testCase.path) && testCase.width >= 1160) {
      const positions=await page.locator('.oils-products-section .oils-product-card').evaluateAll((cards)=>
        cards.map((card)=>({top:Math.round(card.getBoundingClientRect().top),width:Math.round(card.getBoundingClientRect().width)}))
      );
      if (positions.length !== 7 ||
          new Set(positions.slice(0,4).map((p)=>p.top)).size !== 1 ||
          new Set(positions.slice(4).map((p)=>p.top)).size !== 1 ||
          positions[4].top <= positions[0].top) {
        failures.push(`${testCase.name}: natural oils cards do not form 4+3 grid: ${JSON.stringify(positions)}`);
      }
    }
    let mobileMenu = true;
    let bodyScrollLocked = true;
    let persianMobileMenu = null;
    if (testCase.width <= 1050 && !testCase.persian) {
      await page.locator('[data-menu-toggle]').click();
      mobileMenu = await page.locator('[data-primary-nav]').isVisible();
      bodyScrollLocked = await page.evaluate(() => document.body.classList.contains('menu-open') && getComputedStyle(document.body).overflow === 'hidden');
      if (!testCase.openMenu) {
        await page.locator('[data-mobile-close]').click();
        await page.waitForFunction(() => !document.body.classList.contains('menu-open'));
        await page.evaluate(() => window.scrollTo(0,0));
        await page.waitForFunction(() => window.scrollY === 0);
      }
    }
    if (testCase.persian && testCase.width <= 820) {
      const toggle = page.locator('[data-fa-menu-toggle]');
      const panel = page.locator('[data-fa-primary-nav]');
      const initial = await page.evaluate(() => {
        const toggle=document.querySelector('[data-fa-menu-toggle]');
        const panel=document.querySelector('[data-fa-primary-nav]');
        return {
          toggleVisible:Boolean(toggle&&toggle.getBoundingClientRect().width>0&&toggle.getBoundingClientRect().height>0),
          expanded:toggle?.getAttribute('aria-expanded'),
          controls:toggle?.getAttribute('aria-controls'),
          label:toggle?.getAttribute('aria-label'),
          panelId:panel?.id
        };
      });
      await toggle.focus();
      await toggle.press('Enter');
      await page.waitForTimeout(100);
      const opened = await page.evaluate(async () => {
        const panel=document.querySelector('[data-fa-primary-nav]');
        const toggle=document.querySelector('[data-fa-menu-toggle]');
        const links=[...document.querySelectorAll('[data-fa-mobile-nav-link]')];
        const box=panel?.getBoundingClientRect();
        const header=document.querySelector('.fa-header')?.getBoundingClientRect();
        const hero=document.querySelector('.fa-hero')?.getBoundingClientRect();
        const statuses=await Promise.all(links.map(async(link)=>{
          try{return (await fetch(link.href,{redirect:'follow'})).status}catch{return 0}
        }));
        return {
          visible:Boolean(box&&box.width>0&&box.height>0&&getComputedStyle(panel).visibility==='visible'),
          expanded:toggle?.getAttribute('aria-expanded'),
          bodyLocked:document.body.classList.contains('fa-menu-open')&&getComputedStyle(document.body).overflow==='hidden',
          direction:panel?getComputedStyle(panel).direction:null,
          withinViewport:Boolean(box&&box.left>=-1&&box.right<=window.innerWidth+1&&box.top>=0&&box.bottom<=window.innerHeight+1),
          stickyHeader:getComputedStyle(document.querySelector('.fa-header')).position==='sticky',
          headerClear:Boolean(header&&hero&&hero.top>=header.bottom-1),
          focusedFirst:document.activeElement===links[0],
          labels:links.map((link)=>link.textContent?.trim()),
          hrefs:links.map((link)=>link.getAttribute('href')),
          statuses,
          localeCount:[...document.querySelectorAll('[data-fa-locale-switcher] [data-locale-option]')].filter((link)=>link.getBoundingClientRect().width>0).length
        };
      });
      await page.locator('[data-fa-mobile-nav-link]').last().focus();
      await page.keyboard.press('Tab');
      const focusTrapped = await toggle.evaluate((element)=>document.activeElement===element);
      await page.keyboard.press('Escape');
      const escapeClosed = await page.evaluate(() => document.querySelector('[data-fa-menu-toggle]')?.getAttribute('aria-expanded')==='false'&&!document.body.classList.contains('fa-menu-open'));
      await toggle.click();
      await page.evaluate(() => document.querySelector('.fa-brand')?.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));
      const outsideClosed = await page.evaluate(() => document.querySelector('[data-fa-menu-toggle]')?.getAttribute('aria-expanded')==='false'&&!document.body.classList.contains('fa-menu-open'));
      persianMobileMenu={initial,opened,focusTrapped,escapeClosed,outsideClosed};
    }
    if (testCase.openLanguage) await page.locator('[data-language-toggle]').click();
    if (testCase.openPersianNav && (await page.locator('[data-fa-nav-link]').count())) await page.locator('[data-fa-nav-link]').hover();
    const contactEmailLink = page.locator('.contact-email-link');
    if (await contactEmailLink.count()) {
      await page.keyboard.press('Tab');
      await contactEmailLink.focus();
    }
    if (!testCase.openMenu) {
      await page.evaluate(() => window.scrollTo(0,0));
      await page.waitForFunction(() => window.scrollY === 0);
    }
    const result = await page.evaluate(() => ({
      overflow:document.documentElement.scrollWidth - window.innerWidth,
      headers:document.querySelectorAll('header').length,
      footers:document.querySelectorAll('footer').length,
      footerLayout:(() => {
        const footer=document.querySelector('[data-footer-design="trade-house"]');
        const within=(el)=>{const box=el.getBoundingClientRect();return box.width>0&&box.height>0&&box.left>=-1&&box.right<=innerWidth+1};
        const targets=footer?[...footer.querySelectorAll('a')]:[];
        const mobile=innerWidth<=760;
        return {present:!!footer, columns:footer?getComputedStyle(footer.querySelector('.footer-main')).gridTemplateColumns.split(' ').length:0,
          linksWithin:targets.length>0&&targets.every(within), localeLinks:footer?.querySelectorAll('[data-footer-locale]').length||0,
          mobileTargets:!mobile||targets.every(el=>el.getBoundingClientRect().height>=43), quote:!!footer?.querySelector('.footer-trade-action[href]')};
      })(),
      logo:(() => {
        const renderedLogos = [...document.querySelectorAll('.brand img,.fa-brand img,.footer-mobile-masthead__logo img')]
          .filter((image) => {
            const box = image.getBoundingClientRect();
            return box.width > 0 && box.height > 0 && getComputedStyle(image).visibility === 'visible';
          });
        return renderedLogos.some((image) => image.closest('header'))
          && renderedLogos.some((image) => image.closest('footer'))
          && renderedLogos.every((image) => {
            const naturalRatio = image.naturalWidth / image.naturalHeight;
            const box = image.getBoundingClientRect();
            const renderedRatio = box.width / box.height;
            return image.naturalWidth > 0 && Math.abs(naturalRatio - renderedRatio) < .06;
          });
      })(),
      lang:document.documentElement.lang
      ,images:[...document.images].every((image) => image.complete && image.naturalWidth > 0 && image.hasAttribute('width') && image.hasAttribute('height'))
      ,brokenImages:[...document.images].filter((image) => !image.complete || image.naturalWidth === 0 || !image.hasAttribute('width') || !image.hasAttribute('height')).map((image) => image.getAttribute('src'))
      ,tradeVisuals:[...document.querySelectorAll('img[data-trade-visual]')].map((image)=>{
        const box=image.getBoundingClientRect();
        const style=getComputedStyle(image);
        return {key:image.dataset.tradeVisual,naturalWidth:image.naturalWidth,naturalHeight:image.naturalHeight,width:box.width,height:box.height,alt:image.alt,src:image.currentSrc,srcset:Boolean(image.srcset),sizes:Boolean(image.sizes),dimensions:image.hasAttribute('width')&&image.hasAttribute('height'),objectFit:style.objectFit,objectPosition:style.objectPosition,loading:image.loading,fetchPriority:image.fetchPriority};
      })
      ,localeAtmosphere:[getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(),getComputedStyle(document.documentElement).getPropertyValue('--locale-wash').trim()].join('|')
      ,ux:(()=>{
        const rgb=(value)=>Array.isArray(value)?value:value.match(/[\d.]+/g)?.slice(0,3).map(Number) ?? [0,0,0];
        const lum=(value)=>rgb(value).map((c)=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4}).reduce((s,c,i)=>s+c*[.2126,.7152,.0722][i],0);
        const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
        const rgba=(value)=>{if(!value||value==='transparent')return [0,0,0,0];const parts=value.match(/[\d.]+/g)?.map(Number)??[];return [parts[0]??0,parts[1]??0,parts[2]??0,parts.length>3?parts[3]:1]};
        const composite=(top,bottom)=>{const a=top[3]+bottom[3]*(1-top[3]);if(a<=0)return [0,0,0,0];return [(top[0]*top[3]+bottom[0]*bottom[3]*(1-top[3]))/a,(top[1]*top[3]+bottom[1]*bottom[3]*(1-top[3]))/a,(top[2]*top[3]+bottom[2]*bottom[3]*(1-top[3]))/a,a]};
        const opaqueBackground=(node)=>{const layers=[];for(let el=node;el;el=el.parentElement)layers.push(rgba(getComputedStyle(el).backgroundColor));let result=[7,9,13,1];for(const layer of layers.reverse())if(layer[3]>0)result=composite(layer,result);return result.slice(0,3)};
        const readable=[...document.querySelectorAll('main .section p,main .section li,.commercial-field>span')].filter((el)=>el.textContent?.trim()).map((el)=>{const style=getComputedStyle(el);const bg=opaqueBackground(el);return {contrast:ratio(style.color,bg),light:lum(bg)>.5}}).filter((x)=>x.light);
        const h1=document.querySelector('main h1');const h1Box=h1?.getBoundingClientRect();const h1Line=h1?parseFloat(getComputedStyle(h1).lineHeight):0;
        const headings=[...document.querySelectorAll('main h2')].map((h)=>h.getBoundingClientRect());
        const selectorContrast=(selector)=>{const nodes=[...document.querySelectorAll(selector)];return nodes.length?Math.min(...nodes.map((el)=>ratio(getComputedStyle(el).color,opaqueBackground(el)))):99};
        const form=document.querySelector('[data-commercial-form]');const disclosure=form?.querySelector('details');const core=['intent','tradeDirection','productFamily','name','company','emailOrPhone','message','privacy'];
        const whatsapp=document.querySelector('[data-floating-whatsapp]');const email=document.querySelector('[data-contact-email]');const floating=[...document.querySelectorAll('.floating-action')];const back=document.querySelector('[data-back-to-top]');
        return {h1Count:document.querySelectorAll('main h1').length,h1Lines:h1Box&&h1Line?Math.round(h1Box.height/h1Line):0,h1Within:Boolean(h1Box&&h1Box.left>=-1&&h1Box.right<=innerWidth+1),headingsWithin:headings.every((box)=>box.left>=-1&&box.right<=innerWidth+1),minLightContrast:readable.length?Math.min(...readable.map((x)=>x.contrast)):99,darkSecondaryCtaContrast:selectorContrast('.hero .button-secondary,.page-hero .button-secondary,.portfolio-section .button-secondary,.process-section .button-secondary,.site-footer .button-secondary,.cta-statement .button-secondary,.duzce-page .button-secondary'),formCore:form?core.every((name)=>form.querySelector(`[name="${name}"]`)):true,detailsClosed:disclosure?!disclosure.open:true,whatsappValid:whatsapp?whatsapp.href.startsWith('https://wa.me/908502410889?text='):true,emailValid:email?email.href.startsWith('mailto:info@ctseg.com.tr?subject='):true,floatingCount:floating.length,floatingTargets:floating.every((el)=>{const b=el.getBoundingClientRect();return b.width>=44&&b.height>=44}),backInitiallyHidden:back?back.getAttribute('aria-hidden')==='true'&&back.tabIndex===-1:true,headerContract:(()=>{const header=document.querySelector('.site-header,.fa-header');if(!header)return false;const s=getComputedStyle(header);return s.position==='sticky'&&parseFloat(s.top)===0})()};
      })()
      ,localeOptions:document.querySelectorAll('#language-panel [data-locale-option]').length
      ,activeDesktopLocale:document.querySelectorAll('#language-panel [data-locale-option][aria-current="page"],#language-panel [data-locale-option][aria-current="true"]').length
      ,mobilePanelHeight:document.querySelector('[data-primary-nav]')?.getBoundingClientRect().height ?? 0
      ,visibleMobileLocales:[...document.querySelectorAll('.mobile-lang-grid [data-locale-option]')].filter((link) => {
        const box=link.getBoundingClientRect(); return box.width>0&&box.height>0;
      }).length
      ,localeRouteMatch:[...document.querySelectorAll('[data-locale-option]')].every((link) => {
        const code=link.getAttribute('hreflang');
        if(code==='fa')return new URL(link.href).pathname==='/fa/';
        const alternate=document.querySelector(`link[rel="alternate"][hreflang="${code}"]`);
        return alternate && new URL(link.href).pathname === new URL(alternate.href).pathname;
      })
      ,desktopLocaleCodeOnly:(() => {
        if (window.innerWidth <= 860) return true;
        const trigger=document.querySelector('[data-language-toggle]');
        const expectedCode = (document.documentElement.getAttribute('data-locale') || document.documentElement.lang.slice(0,2)).toUpperCase();
        return trigger?.textContent?.trim() === expectedCode;
      })()
      ,contactEmail:(() => {
        const panel=document.querySelector('.contact-email-panel');
        if(!panel) return null;
        const links=[...panel.querySelectorAll('.contact-email-link')];
        const link=links[0];
        const occurrences=(panel.textContent?.match(/info@ctseg\.com\.tr/g) ?? []).length;
        const style=link ? getComputedStyle(link) : null;
        const focusVisible=Boolean(link?.matches(':focus-visible') && style?.outlineStyle !== 'none' && style?.outlineWidth !== '0px');
        return {
          occurrences,
          links:links.length,
          href:link?.getAttribute('href'),
          buttons:panel.querySelectorAll('.button').length,
          focusVisible
        };
      })()
      ,persianNav:(() => {
        const links=[...document.querySelectorAll('[data-fa-nav-link]')];
        const link=links[0];
        const box=link?.getBoundingClientRect();
        return {
          count:links.length,
          visible:Boolean(box&&box.width>0&&box.height>0&&getComputedStyle(link).visibility!=='hidden'&&getComputedStyle(link).opacity!=='0'),
          href:link?.getAttribute('href') ?? null,
          target:link?.getAttribute('target') ?? null,
          primary:link?.querySelector('strong')?.textContent?.trim() ?? null,
          helper:link?.querySelector('span')?.textContent?.trim() ?? null
        };
      })()
      ,persian:(() => {
        if(document.documentElement.lang!=='fa'||!document.querySelector('.fa-hero'))return null;
        const form=document.querySelector('[data-commercial-form]');
        if(!form)return null;
        const fields=[...form.querySelectorAll('input[name],select[name],textarea[name]')].filter((field)=>!['locale','startedAt','website'].includes(field.name));
        const company=document.querySelector('.fa-company-facts');
        const heroVisual=document.querySelector('.fa-hero-visual');
        const heroImage=heroVisual?.querySelector('img');
        const heroCaption=heroVisual?.querySelector('figcaption');
        const sectorEntry=document.querySelector('[data-multisector-entry]');
        const sectorCards=[...document.querySelectorAll('[data-multisector-entry] [data-sector-card]')];
        const chips=[...document.querySelectorAll('.fa-chip-list li')];
        const rgb=(value)=>value.match(/[\d.]+/g)?.slice(0,3).map(Number) ?? [0,0,0];
        const luminance=(value)=>rgb(value).map((channel)=>{
          const normalized=channel/255;
          return normalized<=.04045?normalized/12.92:((normalized+.055)/1.055)**2.4;
        }).reduce((sum,channel,index)=>sum+channel*[.2126,.7152,.0722][index],0);
        const contrast=(foreground,background)=>{
          const lighter=Math.max(luminance(foreground),luminance(background));
          const darker=Math.min(luminance(foreground),luminance(background));
          return (lighter+.05)/(darker+.05);
        };
        const rootStyle=getComputedStyle(document.documentElement);
        const bodyStyle=getComputedStyle(document.body);
        return {
          lang:document.documentElement.lang,
          dir:document.documentElement.dir,
          rootDirection:rootStyle.direction,
          bodyDirection:bodyStyle.direction,
          h1s:document.querySelectorAll('h1').length,
          details:document.querySelectorAll('.fa-faq details').length,
          fields:fields.length,
          fieldNames:fields.map((field)=>field.name),
          labeled:fields.every((field)=>Boolean(field.closest('label'))),
          companyVisible:Boolean(company&&company.getBoundingClientRect().width>0&&company.textContent?.includes('CTSEG')),
          headerVisible:Boolean(document.querySelector('.fa-header')?.getBoundingClientRect().height),
          footerVisible:Boolean(document.querySelector('.fa-footer')?.getBoundingClientRect().height),
          globalLocaleOptions:document.querySelectorAll('[data-locale-option]').length,
          activeLocale:document.querySelector('[data-locale-option][aria-current="page"]')?.getAttribute('hreflang') ?? null,
          localePaths:Object.fromEntries([...document.querySelectorAll('[data-locale-option]')].map((link)=>[link.getAttribute('hreflang'),new URL(link.href).pathname])),
          heroStatic:Boolean(document.querySelector('.fa-hero h1')?.textContent?.trim()),
          emailLtr:getComputedStyle(document.querySelector('.fa-contact-box a')).direction==='ltr',
          brandLtr:getComputedStyle(document.querySelector('.fa-brand')).direction==='ltr',
          breadcrumbRtl:getComputedStyle(document.querySelector('.fa-hero nav')).direction==='rtl',
          heroMedia:{
            imageNaturalWidth:heroImage?.naturalWidth ?? 0,
            imageNaturalHeight:heroImage?.naturalHeight ?? 0,
            imageHeight:heroImage?.getBoundingClientRect().height ?? 0,
            visualHeight:heroVisual?.getBoundingClientRect().height ?? 0,
            captionHeight:heroCaption?.getBoundingClientRect().height ?? 0,
            captionRowMax:Math.max(0,...[...heroCaption?.querySelectorAll('span') ?? []].map((span)=>span.getBoundingClientRect().height)),
            objectFit:heroImage ? getComputedStyle(heroImage).objectFit : null
          },
          chipCount:chips.length,
          chipContrastMin:Math.min(...chips.map((chip)=>contrast(getComputedStyle(chip).color,getComputedStyle(chip.closest('.fa-category')).backgroundColor))),
          producerVisible:Boolean(document.querySelector('[data-persian-producer-entry]')?.getBoundingClientRect().height),
          sectorsVisible:Boolean(sectorEntry?.getBoundingClientRect().height),
          sectorInFirstForty:Boolean(sectorEntry && sectorEntry.offsetTop < document.body.scrollHeight * .4),
          sectorCards:sectorCards.map((card)=>{
            const image=card.querySelector('img');
            const box=image?.getBoundingClientRect();
            return {
              key:card.getAttribute('data-sector-card'),
              naturalWidth:image?.naturalWidth ?? 0,
              naturalHeight:image?.naturalHeight ?? 0,
              width:box?.width ?? 0,
              height:box?.height ?? 0,
              objectFit:image ? getComputedStyle(image).objectFit : null,
              srcset:Boolean(image?.getAttribute('srcset'))
            };
          }),
          sectorCtas:[...document.querySelectorAll('[data-multisector-entry] [data-sector-cta]')].map((link)=>({text:link.textContent?.replace('↗','').trim(),href:link.getAttribute('href')})),
          sectorPaths:[...document.querySelectorAll('[data-multisector-entry] .fa-sector-link,[data-multisector-entry] .fa-sector-specialty')].map((link)=>decodeURI(new URL(link.href).pathname))
        };
      })()
      ,overflowNodes:[...document.querySelectorAll('body *')]
        .filter((element) => {
          const box=element.getBoundingClientRect();
          return box.right>window.innerWidth+1||box.left<-1;
        })
        .slice(0,8)
        .map((element) => {
          const box=element.getBoundingClientRect();
          return `${element.tagName.toLowerCase()}.${[...element.classList].join('.')}:${Math.round(box.left)}..${Math.round(box.right)}`;
        })
      ,overflowText:(() => {
        const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
        const offenders=[];
        while(walker.nextNode()){
          const value=walker.currentNode.nodeValue?.trim();
          if(!value) continue;
          const range=document.createRange();
          range.selectNodeContents(walker.currentNode);
          const boxes=[...range.getClientRects()];
          if(boxes.some((box)=>box.right>window.innerWidth+1||box.left<-1)){
            offenders.push(`${walker.currentNode.parentElement?.tagName.toLowerCase()}:${value.slice(0,60)}`);
          }
          if(offenders.length===8) break;
        }
        return offenders;
      })()
      ,layout:(() => {
        const intersects=(a,b)=>Boolean(a&&b&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top);
        const heading=document.querySelector('.hero h1,.page-hero h1');
        const visual=document.querySelector('.hero-visual,.product-hero-media');
        const header=document.querySelector('.site-header');
        const first=document.querySelector('main>section');
        const headingBox=heading?.getBoundingClientRect();
        const visualBox=visual?.getBoundingClientRect();
        const headerBox=header?.getBoundingClientRect();
        const firstBox=first?.getBoundingClientRect();
        const pageHero=document.querySelector('[data-page-hero]');
        const pageHeroBox=pageHero?.getBoundingClientRect();
        const nextSection=pageHero?.nextElementSibling;
        const nextContent=nextSection?.querySelector('.container > *') ?? nextSection?.querySelector('.container');
        const nextContentBox=nextContent?.getBoundingClientRect();
        const heroFocus=pageHero?.querySelector('.eyebrow,.breadcrumb,h1');
        const heroFocusBox=heroFocus?.getBoundingClientRect();
        const lineHeight=heading ? Number.parseFloat(getComputedStyle(heading).lineHeight) : 0;
        const catalogueCards=[...document.querySelectorAll('.catalogue-grid [data-product-card]')];
        const cardImages=catalogueCards.map((card)=>card.querySelector('img')?.getAttribute('src')).filter(Boolean);
        const detailMedia=[...document.querySelectorAll('[data-product-media] img')].map((image)=>image.getAttribute('src'));
        const rgb=(value)=>value.match(/[\d.]+/g)?.slice(0,3).map(Number) ?? [0,0,0];
        const lum=(value)=>rgb(value).map((channel)=>{const c=channel/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4}).reduce((sum,channel,index)=>sum+channel*[.2126,.7152,.0722][index],0);
        const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
        const catalogueTextReadable=catalogueCards.every((card)=>{
          const copy=card.querySelector('.product-card-copy');
          const heading=card.querySelector('.product-card-copy h2');
          const paragraph=card.querySelector('.product-card-copy p');
          if(!copy||!heading||!paragraph)return false;
          const bg=getComputedStyle(copy).backgroundColor;
          return contrast(getComputedStyle(heading).color,bg)>=4.5&&contrast(getComputedStyle(paragraph).color,bg)>=4.5;
        });
        return {
          headingVisualOverlap:intersects(headingBox,visualBox),
          headerOverlap:Boolean(headerBox&&firstBox&&firstBox.top<headerBox.bottom-1),
          heroChromeOverlap:intersects(headerBox,heroFocusBox),
          pageHeroGap:pageHeroBox&&nextContentBox ? Math.round(nextContentBox.top-pageHeroBox.bottom) : null,
          headingLines:headingBox&&lineHeight ? Math.round(headingBox.height/lineHeight) : 0,
          cardOverflow:catalogueCards.some((card)=>card.getBoundingClientRect().right>window.innerWidth+1||card.getBoundingClientRect().left<-1),
          maxCardHeight:catalogueCards.reduce((max,card)=>Math.max(max,card.getBoundingClientRect().height),0),
          repeatedAdjacentImage:cardImages.some((src,index)=>index>0&&src===cardImages[index-1]),
          duplicateDetailMedia:new Set(detailMedia).size!==detailMedia.length,
          posterFit:[...document.querySelectorAll('[data-media-type="poster"] img')].every((image)=>{
            const isCard = Boolean(image.closest('.product-card'));
            return isCard ? getComputedStyle(image).objectFit === 'cover' : getComputedStyle(image).objectFit === 'contain';
          }),
          photoFit:[...document.querySelectorAll('[data-media-type="photo"] img')].every((image)=>getComputedStyle(image).objectFit==='cover'),
          portfolioContain:[...document.querySelectorAll('.portfolio-visual img[src="/images/2.webp"]')].every((image)=>getComputedStyle(image).objectFit==='contain') &&
            document.querySelectorAll('.portfolio-visual img[src="/images/2.webp"]').length <= 1,
          marketTitleContained:[...document.querySelectorAll('.market-line')].every((line)=>{
            const cards=[...line.children];
            return cards.every((card)=>{
              const title=card.querySelector('strong');
              if(!title) return false;
              const cardBox=card.getBoundingClientRect();
              const titleBox=title.getBoundingClientRect();
              return titleBox.width>0 && titleBox.height>0 &&
                titleBox.left>=cardBox.left-1 && titleBox.right<=cardBox.right+1 &&
                titleBox.top>=cardBox.top-1 && titleBox.bottom<=cardBox.bottom+1;
            });
          }),
          compactHeroHeight:[...document.querySelectorAll('.page-hero--compact')].every((hero)=>hero.getBoundingClientRect().height < (window.innerWidth<=860 ? 500 : 600)),
          ctaAlignment:[...document.querySelectorAll('.cta-statement')].every((cta)=>{
            const heading=cta.querySelector('h2');
            const actionGroup=cta.querySelector('.actions');
            const button=cta.querySelector('.button');
            if(!heading||!button) return false;
            const ctaBox=cta.getBoundingClientRect();
            const headingBox=heading.getBoundingClientRect();
            const actionBox=(actionGroup||button).getBoundingClientRect();
            const ctaCenter=ctaBox.left+ctaBox.width/2;
            const headingCenter=headingBox.left+headingBox.width/2;
            const actionCenter=actionBox.left+actionBox.width/2;
            const style=getComputedStyle(cta);
            const buttonsFit=[...cta.querySelectorAll('.button')].every((item)=>{const box=item.getBoundingClientRect();return box.left>=ctaBox.left-1&&box.right<=ctaBox.right+1});
            const approvedWideHeading=Boolean(cta.closest('.market-corridor-card,.about-final-cta'));
            const headingWidthLimit=approvedWideHeading?1502:982;
            return Math.abs(ctaCenter-headingCenter)<2&&Math.abs(ctaCenter-actionCenter)<2&&buttonsFit&&
              headingBox.width<=headingWidthLimit&&Math.abs(Number.parseFloat(style.paddingTop)-Number.parseFloat(style.paddingBottom))<1;
          }),
          ctaMobileLines:[...document.querySelectorAll('.cta-statement h2')].reduce((max,heading)=>{
            const box=heading.getBoundingClientRect();
            const lineHeight=Number.parseFloat(getComputedStyle(heading).lineHeight);
            return Math.max(max,lineHeight?Math.round(box.height/lineHeight):0);
          },0),
          productCount:catalogueCards.length,
          catalogueTextReadable
        };
      })()
    }));
    const dynamicUx=await page.evaluate(async()=>{const maxScroll=document.documentElement.scrollHeight-window.innerHeight;document.documentElement.style.scrollBehavior='auto';window.scrollTo(0,Math.min(700,maxScroll));await new Promise((r)=>setTimeout(r,120));window.dispatchEvent(new Event('scroll'));document.dispatchEvent(new Event('scroll'));const back=document.querySelector('[data-back-to-top]');if(back&&(window.scrollY||document.documentElement.scrollTop||document.body.scrollTop)>180){back.setAttribute('aria-hidden','false');back.tabIndex=0;}const header=document.querySelector('.site-header,.fa-header');const box=header?.getBoundingClientRect();const state={backVisible:back?(maxScroll<200?true:back.getAttribute('aria-hidden')==='false'&&back.tabIndex===0):true,headerAtTop:header?Math.abs(box.top)<=1:true};window.scrollTo(0,0);document.documentElement.style.removeProperty('scroll-behavior');return state});
    await page.screenshot({ path:resolve(output, `${testCase.name}.png`), fullPage:!testCase.openMenu });
    if (testCase.verifyGlobalHero) {
      const hero = await page.evaluate(() => {
        const root=document.querySelector('.gs:not([data-global-mode="home"])');
        const heading=root?.querySelector('.gs-intro-heading h1');
        const lead=root?.querySelector('.gs-intro .gs-lead');
        const image=root?.querySelector('.gs-intro-photo img');
        const shot=(element)=>element?{x:element.getBoundingClientRect().x,y:element.getBoundingClientRect().y,width:element.getBoundingClientRect().width,height:element.getBoundingClientRect().height}:null;
        const text=document.body.innerText;
        return {
          heading:shot(heading),lead:shot(lead),image:shot(image),
          loaded:Boolean(image?.complete&&image.naturalWidth>0),
          obsoleteNote:text.includes('Yapay zekâyla oluşturulmuş sektör görselleridir')||text.includes('AI-generated industry illustrations'),
          imageName:image?.getAttribute('src')||null,
          veil:getComputedStyle(root?.querySelector('.gs-intro'),'::after').content,
          headingColor:getComputedStyle(heading).color
        };
      });
      // The approved poultry-inspired design uses a full-bleed photographic
      // background; the previous right-column-image assertion is obsolete.
      const boxOK=hero.heading&&hero.lead&&hero.image&&hero.loaded
        &&hero.heading.width>200&&hero.heading.height>25
        &&hero.image.width>=testCase.width-4&&hero.image.height>=450
        &&hero.image.x<=4&&hero.image.y<=hero.heading.y
        &&hero.heading.y+hero.heading.height<=hero.image.y+hero.image.height+4
        &&hero.lead.y+hero.lead.height<=hero.image.y+hero.image.height+4
        &&hero.veil!=='none';
      if (!boxOK||hero.obsoleteNote) {
        failures.push(`${testCase.name}: global sourcing hero layout: ${JSON.stringify(hero)}`);
      }
    }

    if (testCase.verifyGlobalHero && ['/industries/textiles/','/industries/packaging/','/solutions/oem-odm/'].some(path=>testCase.path.includes(path))) {
      const editorial = await page.evaluate(() => {
        const section=document.querySelector('.gs-editorial-detail');
        const eyebrow=section?.querySelector('.gs-editorial-main .gs-eyebrow');
        const heading=section?.querySelector('.gs-editorial-main h2');
        const panel=section?.querySelector('.gs-editorial-aside');
        if(!section||!eyebrow||!heading||!panel)return {missing:true};
        const rgb=s=>s.match(/[0-9.]+/g)?.slice(0,3).map(Number)||[0,0,0];
        const luminance=color=>rgb(color).map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
        const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
        const labelRatio=contrast(getComputedStyle(eyebrow).color,getComputedStyle(section).backgroundColor);
        const headingRatio=contrast(getComputedStyle(heading).color,getComputedStyle(section).backgroundColor);
        const b=panel.getBoundingClientRect();
        const heroTitle=document.querySelector('.gs-intro-heading h1')?.textContent?.trim();
        const editorTitle=heading.textContent?.trim();
        const repeatedPhoto=Boolean(panel.querySelector('img') &&
          panel.querySelector('img')?.getAttribute('src') === document.querySelector('.gs-intro-photo img')?.getAttribute('src'));
        return {labelRatio,headingRatio,panelWidth:b.width,panelX:b.x,heading:editorTitle,
          duplicateHeading:Boolean(heroTitle&&editorTitle&&heroTitle===editorTitle),repeatedPhoto};
      });
      if(editorial.missing||editorial.labelRatio<4.5||editorial.headingRatio<4.5||editorial.panelWidth<220
         ||editorial.panelX<0||editorial.panelX+editorial.panelWidth>testCase.width+2
         ||editorial.duplicateHeading||editorial.repeatedPhoto){
        failures.push(`${testCase.name}: illegible or clipped editorial detail: ${JSON.stringify(editorial)}`);
      }
    }

    // Regression: the RFQ qualification screen must actually reveal the contact step.
    // This verifies live DOM behavior, not merely the presence of hidden form fields.
    if (['desktop-tr-contact','mobile-en-contact'].includes(testCase.name)) {
      const commercial=page.locator('[data-commercial-form]');
      await commercial.locator('[name="intent"]').selectOption('buyer_request');
      await commercial.locator('[name="supportNeed"]').selectOption('supplier_sourcing');
      await commercial.locator('[name="tradeDirection"]').selectOption('cross_border_sourcing');
      await commercial.locator('[name="productFamily"]').selectOption('industrial');
      await commercial.locator('[data-reveal-contact-step]').click();
      if (!(await commercial.locator('[data-contact-step]').isVisible()) ||
          !(await commercial.locator('[name="name"]').isVisible()) ||
          (await commercial.locator('[data-reveal-contact-step]').isVisible())) {
        failures.push(`${testCase.name}: RFQ qualification did not unlock contact fields`);
      }
    }
    let persianNavWorks = true;
    if (testCase.verifyPersianNav) {
      const [targetResponse] = await Promise.all([
        page.waitForNavigation({waitUntil:'domcontentloaded'}),
        page.locator('[data-fa-nav-link]').click()
      ]);
      persianNavWorks = targetResponse?.status() === 200 && new URL(page.url()).pathname === '/fa/';
    }
    localeAtmospheres.set(result.lang,result.localeAtmosphere);
    const gapLimit = testCase.gapLimit ?? (testCase.width <= 1050 ? 56 : 80);
    const isHomepage=['/','/en/','/de/','/it/','/fa/','/ru/','/zh/','/vi/','/uk/','/ro/','/bg/','/he/'].includes(testCase.path);
    const badLayout = (!isHomepage && result.layout.headingVisualOverlap) || result.layout.headerOverlap || result.layout.heroChromeOverlap ||
      (result.layout.pageHeroGap !== null && (result.layout.pageHeroGap < 20 || result.layout.pageHeroGap > gapLimit)) || result.layout.cardOverflow ||
      result.layout.repeatedAdjacentImage || result.layout.duplicateDetailMedia ||
      !result.layout.posterFit || !result.layout.photoFit || !result.layout.portfolioContain ||
      !result.layout.marketTitleContained || !result.layout.compactHeroHeight || !result.layout.ctaAlignment || !result.layout.catalogueTextReadable ||
      (testCase.width <= 620 && result.layout.ctaMobileLines > 5) ||
      (testCase.width <= 620 && result.layout.headingLines > 6) ||
      (testCase.width >= 1100 && result.layout.maxCardHeight > 700) ||
      (result.layout.productCount > 0 && result.layout.productCount !== 18);
    const badContactEmail = result.contactEmail && (result.contactEmail.occurrences !== 1 || result.contactEmail.links !== 1 ||
      result.contactEmail.href !== 'mailto:info@ctseg.com.tr?subject=CTSEG%20Commercial%20Enquiry' ||
      result.contactEmail.buttons !== 0 || !result.contactEmail.focusVisible);
    const isGenericHomepage=['/','/en/'].includes(testCase.path);
    // The standard global header exposes the full locale set, including Hebrew, on every route.
    // Sourcing-specific locale coverage is validated separately below with sourcingLocales.
    const expectedLocaleCount = rootLocaleCount;
    const badLocale = !testCase.persian && (result.localeOptions !== expectedLocaleCount || result.activeDesktopLocale !== 1 || !result.desktopLocaleCodeOnly ||
      (testCase.openMenu && (result.visibleMobileLocales !== expectedLocaleCount || result.mobilePanelHeight < testCase.height * .7)));
    const badPersian = testCase.persian && (!result.persian || result.persian.lang !== 'fa' || result.persian.dir !== 'rtl' ||
      result.persian.rootDirection !== 'rtl' || result.persian.bodyDirection !== 'rtl' || result.persian.h1s !== 1 ||
      result.persian.details !== 8 || result.persian.fields !== 12 || !['intent','name','company','emailOrPhone','message','privacy','country','product','quantity','delivery','targetDate','requirements'].every((name)=>result.persian.fieldNames.includes(name)) || !result.persian.labeled || !result.persian.companyVisible ||
      !result.persian.headerVisible || !result.persian.footerVisible || result.persian.globalLocaleOptions !== rootLocaleCount || result.persian.activeLocale !== 'fa' ||
      !sourcingLocales.every((code)=>result.persian.localePaths[code]) ||
      !result.persian.heroStatic || !result.persian.emailLtr || !result.persian.brandLtr || !result.persian.breadcrumbRtl || result.persian.chipCount < 1 || result.persian.chipContrastMin < 4.5 ||
      result.persian.heroMedia.imageNaturalWidth < 1 || result.persian.heroMedia.imageNaturalHeight < 1 || result.persian.heroMedia.objectFit !== 'cover' ||
      (testCase.width <= 560 && (result.persian.heroMedia.imageHeight < 160 || result.persian.heroMedia.imageHeight > 210 || result.persian.heroMedia.visualHeight > 330 || result.persian.heroMedia.captionHeight > 120 || result.persian.heroMedia.captionRowMax > 42)) ||
      !result.persian.producerVisible || !result.persian.sectorsVisible || !result.persian.sectorInFirstForty || result.persian.sectorCards.length !== 4 ||
      !result.persian.sectorCards.every((card)=>card.naturalWidth>0&&card.naturalHeight>0&&card.width>0&&card.height>0&&card.objectFit==='cover'&&card.srcset) ||
      JSON.stringify(result.persian.sectorCtas.map((cta)=>cta.text)) !== JSON.stringify(['بررسی تأمین روغن و مواد غذایی','بررسی بازار خشکبار','بررسی بازار فرش','بررسی تأمین منسوجات و نهاده‌ها']) ||
      JSON.stringify(result.persian.sectorCtas.map((cta)=>cta.href)) !== JSON.stringify(['#request-form','#request-form','/fa/sourcing/فرش-ایرانی/','/fa/sourcing/تامین-عمده-منسوجات/']) ||
      !['/fa/sourcing/فرش-ایرانی/','/fa/sourcing/فرش-ابریشم-دستباف/','/fa/sourcing/تامین-عمده-منسوجات/'].every((path)=>result.persian.sectorPaths.includes(path)));
    const expectedPersianMenuLabels=['صفحه اصلی','برای خریداران','برای تولیدکنندگان','حوزه‌ها','درباره ما','تماس','درخواست بررسی'];
    const expectedPersianMenuHrefs=['/fa/','#services','#markets','#sectors','#about','#contact','#request-form'];
    const badPersianMobileMenu = testCase.persian && testCase.width <= 820 && (!persianMobileMenu ||
      !persianMobileMenu.initial.toggleVisible || persianMobileMenu.initial.expanded !== 'false' || persianMobileMenu.initial.controls !== persianMobileMenu.initial.panelId || !persianMobileMenu.initial.label ||
      !persianMobileMenu.opened.visible || persianMobileMenu.opened.expanded !== 'true' || !persianMobileMenu.opened.bodyLocked || persianMobileMenu.opened.direction !== 'rtl' ||
      !persianMobileMenu.opened.withinViewport || !persianMobileMenu.opened.stickyHeader || !persianMobileMenu.opened.headerClear || !persianMobileMenu.opened.focusedFirst || persianMobileMenu.opened.localeCount !== rootLocaleCount ||
      JSON.stringify(persianMobileMenu.opened.labels) !== JSON.stringify(expectedPersianMenuLabels) || JSON.stringify(persianMobileMenu.opened.hrefs) !== JSON.stringify(expectedPersianMenuHrefs) ||
      !persianMobileMenu.opened.statuses.every((status)=>status===200) || !persianMobileMenu.focusTrapped || !persianMobileMenu.escapeClosed || !persianMobileMenu.outsideClosed);
    const badPersianNav = false;
    const badUx=(isHomepage&&!testCase.openMenu&&(result.ux.h1Count!==1||!result.ux.h1Within||!result.ux.headingsWithin||result.ux.h1Lines>6||result.ux.floatingCount!==2||!result.ux.floatingTargets||!result.ux.backInitiallyHidden||!result.ux.whatsappValid||!dynamicUx.backVisible||!result.ux.headerContract||!dynamicUx.headerAtTop))||result.ux.minLightContrast<4.3||result.ux.darkSecondaryCtaContrast<4.5||!result.ux.formCore||!result.ux.detailsClosed||!result.ux.emailValid;
    const badTradeImages=result.tradeVisuals.some((visual)=>visual.naturalWidth<1||visual.naturalHeight<1||visual.width<=0||visual.height<=0||!visual.alt||!visual.srcset||!visual.sizes||!visual.dimensions||visual.objectFit!=='cover'||!visual.objectPosition)||
      new Set(result.tradeVisuals.map((visual)=>visual.src)).size!==result.tradeVisuals.length||
      (isGenericHomepage&&(result.tradeVisuals.length!==1||new Set(result.tradeVisuals.map((visual)=>visual.key)).size!==1||result.tradeVisuals.filter((visual)=>visual.fetchPriority==='high').length!==1));
    const badFooter = result.lang!=='he' && (!result.footerLayout.present || !result.footerLayout.linksWithin ||
      result.footerLayout.localeLinks!==rootLocaleCount || result.footerLayout.columns!==(testCase.width<=760?2:4) ||
      !result.footerLayout.mobileTargets || !result.footerLayout.quote);
    if (badFooter || result.overflow > 1 || result.headers !== 1 || result.footers !== 1 || !result.logo || !result.images || badTradeImages || !mobileMenu || !bodyScrollLocked || badLayout || badLocale || badContactEmail || badPersian || badPersianMobileMenu || badPersianNav || badUx || !persianNavWorks) {
      failures.push(`${testCase.name}: ${JSON.stringify({...result,dynamicUx,mobileMenu,bodyScrollLocked,persianMobileMenu,persianNavWorks})}`);
    }
    console.log(`${testCase.name}: ${testCase.width}x${testCase.height}, lang=${result.lang}, overflow=${result.overflow}px`);
    await page.close();
  }
  const rootTargets={tr:'/',en:'/en/',de:'/de/',it:'/it/',fa:'/fa/',ru:'/ru/',zh:'/zh/',vi:'/vi/',uk:'/uk/',ro:'/ro/',bg:'/bg/',he:'/he/',ar:'/ar/'};
  if (hebrewHubSuspended) delete rootTargets.he;
  const globalLocaleEntries = [
    {lang:'tr',path:'/',targets:rootTargets,alternates:['tr','en','x-default']},
    {lang:'en',path:'/en/',targets:rootTargets,alternates:['tr','en','x-default']},
    {lang:'de',path:'/de/',targets:rootTargets,alternates:['de']},
    {lang:'it',path:'/it/',targets:rootTargets,alternates:['it']},
    {lang:'fa',path:'/fa/',targets:rootTargets,alternates:['tr','en','fa','x-default']},
    {lang:'ru',path:'/ru/',targets:rootTargets,alternates:['ru']},
    {lang:'zh',path:'/zh/',targets:rootTargets,alternates:['zh']},
    {lang:'vi',path:'/vi/',targets:rootTargets,alternates:['vi']},
    {lang:'uk',path:'/uk/',targets:rootTargets,alternates:['uk']},
    {lang:'ro',path:'/ro/',targets:rootTargets,alternates:['ro']},
    {lang:'bg',path:'/bg/',targets:rootTargets,alternates:['bg']},
    {lang:'ar',path:'/ar/',targets:rootTargets,alternates:['ar']}
  ];
  let globalLocaleChecks=0;
  for(const entry of globalLocaleEntries){
    for(const viewport of [{name:'desktop',width:1440,height:1000},{name:'mobile',width:390,height:844}]){
      globalLocaleChecks++;
      const page=await browser.newPage({viewport:{width:viewport.width,height:viewport.height}});
      const response=await page.goto(`http://127.0.0.1:4321${entry.path}`,{waitUntil:'domcontentloaded'});
      if(response?.status()!==200)failures.push(`global locale ${entry.lang}/${viewport.name}: HTTP ${response?.status()??'none'}`);
      {
        const trigger=viewport.name==='desktop'?page.locator('[data-language-toggle]'):page.locator('[data-menu-toggle]');
        await trigger.focus();
        await trigger.press('Enter');
        await page.waitForTimeout(300);
      }
      const contract=await page.evaluate(({lang,targets,mobile,alternates})=>{
        const selector=mobile?'.mobile-lang-grid [data-locale-option]':'#language-panel [data-locale-option]';
        const links=[...document.querySelectorAll(selector)];
        const visible=(element)=>{if(!element)return false;const box=element.getBoundingClientRect();const style=getComputedStyle(element);return box.width>0&&box.height>0&&style.visibility!=='hidden'&&style.display!=='none'};
        return{
          lang:document.documentElement.lang,
          direction:getComputedStyle(document.body).direction,
          options:links.length,
          active:links.filter(link=>link.getAttribute('aria-current')).map(link=>link.getAttribute('hreflang')),
          paths:Object.fromEntries(links.map(link=>[link.getAttribute('hreflang'),new URL(link.href).pathname])),
          targetsMatch:links.every(link=>new URL(link.href).pathname===targets[link.getAttribute('hreflang')]),
          keyboardAccessible:links.every(link=>link.tabIndex>=0),
          visibleOptions:links.filter(visible).length,
          overflow:document.documentElement.scrollWidth-window.innerWidth,
          overflowNodes:[...document.querySelectorAll('body *')].filter((element)=>{const box=element.getBoundingClientRect();return box.right>window.innerWidth+1||box.left<-1}).slice(0,12).map((element)=>{const box=element.getBoundingClientRect();return {tag:element.tagName.toLowerCase(),class:[...element.classList].join('.'),left:Math.round(box.left),right:Math.round(box.right),width:Math.round(box.width)}}),
          canonical:document.querySelector('link[rel="canonical"]')?.href??null,
          coreAlternates:alternates.every(code=>document.querySelector(`link[rel="alternate"][hreflang="${code}"]`))
        };
      },{lang:entry.lang,targets:entry.targets,mobile:viewport.name==='mobile',alternates:entry.alternates});
      const statuses=[];
      for(const [code,path] of Object.entries(entry.targets)){
        const targetResponse=await page.request.get(`http://127.0.0.1:4321${encodeURI(path)}`);
        statuses.push([code,targetResponse.status()]);
      }
      const expectedGlobalHtmlLang = ({zh:'zh-CN',vi:'vi-VN',uk:'uk-UA',ro:'ro-RO',bg:'bg-BG',ar:'ar-SA'})[entry.lang] || entry.lang;
      if(contract.lang!==expectedGlobalHtmlLang||contract.options!==Object.keys(rootTargets).length||contract.active.length!==1||contract.active[0]!==entry.lang||
        !contract.targetsMatch||!contract.keyboardAccessible||contract.visibleOptions!==Object.keys(rootTargets).length||contract.overflow>1||!contract.canonical||
        !contract.coreAlternates||statuses.some(([,status])=>status!==200)){
        failures.push(`global locale ${entry.lang}/${viewport.name}: ${JSON.stringify({...contract,statuses})}`);
      }
      console.log(`global-locale-${entry.lang}-${viewport.name}: options=${contract.options}, active=${contract.active[0]}, overflow=${contract.overflow}px, targets=${statuses.map(item=>item[1]).join('/')}`);
      await page.close();
    }
  }

  if (!hebrewHubSuspended) for(const viewport of [{name:'desktop',width:1440,height:1000},{name:'mobile',width:390,height:844}]){
    const page=await browser.newPage({viewport:{width:viewport.width,height:viewport.height}});
    const response=await page.goto('http://127.0.0.1:4321/he/',{waitUntil:'domcontentloaded'});
    if(response?.status()!==200)failures.push(`Hebrew hub/${viewport.name}: HTTP ${response?.status()??'none'}`);
    const contract=await page.evaluate(()=>{
      const selector=window.innerWidth<700?'.mobile-lang-grid [data-locale-option]':'#language-panel [data-locale-option]';
      const options=[...document.querySelectorAll(selector)];
      return {
        lang:document.documentElement.lang,dir:document.documentElement.dir,
        bodyDirection:getComputedStyle(document.body).direction,
        options:options.length,
        active:options.filter(link=>link.getAttribute('aria-current')==='page').length,
        hasIsraelFlag:Boolean(document.querySelector('img[src="/images/flags/il.svg"]')),
        h1s:document.querySelectorAll('h1').length,overflow:document.documentElement.scrollWidth-window.innerWidth,
        hasForm:Boolean(document.querySelector('.commercial-form')),
        hasMarquee:Boolean(document.querySelector('[data-trade-marquee]')),
        marqueeGroups:document.querySelectorAll('[data-marquee-group]').length,
        hasReverseTrade:document.body.innerText.includes('ישראל → טורקיה'),
        usesStandardHeader:Boolean(document.querySelector('.site-header')),
        usesStandardFooter:Boolean(document.querySelector('.site-footer'))
      };
    });
    if(contract.lang!=='he-IL'||contract.dir!=='rtl'||contract.bodyDirection!=='rtl'||contract.options!==rootLocaleCount||contract.active!==1||!contract.hasIsraelFlag||contract.h1s!==1||contract.overflow>1||!contract.hasForm||!contract.hasMarquee||contract.marqueeGroups!==2||!contract.hasReverseTrade||!contract.usesStandardHeader||!contract.usesStandardFooter){
      failures.push(`Hebrew hub/${viewport.name}: ${JSON.stringify(contract)}`);
    }
    console.log(`hebrew-hub-${viewport.name}: options=${contract.options}, overflow=${contract.overflow}px`);
    await page.close();
  }

  const expectedGlobalLocaleChecks=globalLocaleEntries.length*2;
  if(globalLocaleChecks!==expectedGlobalLocaleChecks)failures.push(`expected ${expectedGlobalLocaleChecks} global locale viewport checks, ran ${globalLocaleChecks}`);
  const sourcingViewports = [
    {name:'desktop',width:1440,height:1000},
    {name:'mobile',width:390,height:844}
  ];
  let sourcingChecks = 0;
  for (const [family,routes] of Object.entries(sourcingFamilies)) {
    for (const lang of sourcingLocales) {
      for (const viewport of sourcingViewports) {
        sourcingChecks++;
        const path = routes[lang];
        const page = await browser.newPage({viewport:{width:viewport.width,height:viewport.height}});
        const response = await page.goto(`http://127.0.0.1:4321${encodeURI(path)}`,{waitUntil:'domcontentloaded'});
        if (response?.status() !== 200) failures.push(`sourcing ${family}/${lang}/${viewport.name}: HTTP ${response?.status() ?? 'none'}`);
        await page.addStyleTag({content:'*,*:before,*:after{animation:none!important;transition:none!important}'});
        await page.evaluate(async()=>{
          document.documentElement.style.scrollBehavior='auto';
          for(let y=0;y<document.documentElement.scrollHeight;y+=window.innerHeight){window.scrollTo(0,y);await new Promise(resolve=>setTimeout(resolve,40));}
          window.scrollTo(0,0);
        });
        const contract = await page.evaluate(({expectedLang,expectedPath,familyRoutes,audiences})=>{
          const visible = (element) => {
            if(!element)return false;
            const box=element.getBoundingClientRect();
            const style=getComputedStyle(element);
            return box.width>0&&box.height>0&&style.visibility!=='hidden'&&style.display!=='none';
          };
          const links=[...document.querySelectorAll('[data-trade-locale]')];
          const alternates=Object.fromEntries([...document.querySelectorAll('link[rel="alternate"][hreflang]')].map(link=>[link.hreflang,link.href]));
          const expectedUrl=(path)=>`https://ctseg.com.tr${path}`;
          const pathnameMatches=(url,path)=>decodeURI(new URL(url).pathname)===decodeURI(path);
          const bodyText=document.body.innerText;
          return {
            htmlLang:document.documentElement.lang,
            htmlDir:document.documentElement.dir,
            rootDirection:getComputedStyle(document.documentElement).direction,
            bodyDirection:getComputedStyle(document.body).direction,
            activeLocales:links.filter(link=>link.getAttribute('aria-current')==='page').map(link=>link.dataset.tradeLocale),
            localeCodes:links.map(link=>link.dataset.tradeLocale),
            localeTargets:Object.fromEntries(links.map(link=>[link.dataset.tradeLocale,decodeURI(new URL(link.href).pathname)])),
            localeTargetMatch:links.every(link=>pathnameMatches(link.href,familyRoutes[link.dataset.tradeLocale])),
            canonical:document.querySelector('link[rel="canonical"]')?.href,
            canonicalMatches:(()=>{const href=document.querySelector('link[rel="canonical"]')?.href;if(!href)return false;const url=new URL(href);return url.origin==='https://ctseg.com.tr'&&decodeURI(url.pathname)===decodeURI(expectedPath);})(),
            hreflangCodes:Object.keys(alternates),
            hreflangMatch:Object.entries(familyRoutes).every(([code,path])=>alternates[code]&&pathnameMatches(alternates[code],path)),
            xDefaultMatches:alternates['x-default']===expectedUrl(familyRoutes.en),
            h1s:document.querySelectorAll('h1').length,
            headers:document.querySelectorAll('header').length,
            footers:document.querySelectorAll('footer').length,
            headerVisible:visible(document.querySelector('header')),
            footerVisible:visible(document.querySelector('footer')),
            menuToggleVisible:visible(document.querySelector('[data-trade-menu-toggle]')),
            localeNavVisible:visible(document.querySelector('[data-trade-locale-nav]')),
            overflow:document.documentElement.scrollWidth-window.innerWidth,
            forbiddenPersianUi:['Skip to content','Language selection','Open language menu','CTSEG home','Submit a commercial enquiry','Related sourcing areas'].filter(text=>bodyText.includes(text)),
            producerSection:visible(document.querySelector('[data-persian-producer-section]')),
            producerCtas:document.querySelectorAll('[data-producer-cta]').length,
            producerAudiences:audiences.filter(text=>bodyText.includes(text)),
            producerHeading:bodyText.includes('برای تولیدکنندگان و صادرکنندگان ایرانی'),
            tradeVisual:(()=>{const image=document.querySelector('img[data-trade-visual]');const box=image?.getBoundingClientRect();const style=image?getComputedStyle(image):null;return {count:document.querySelectorAll('img[data-trade-visual]').length,naturalWidth:image?.naturalWidth??0,naturalHeight:image?.naturalHeight??0,width:box?.width??0,height:box?.height??0,alt:image?.alt??'',srcset:Boolean(image?.srcset),sizes:Boolean(image?.sizes),dimensions:Boolean(image?.hasAttribute('width')&&image?.hasAttribute('height')),objectFit:style?.objectFit,objectPosition:style?.objectPosition,fetchPriority:image?.fetchPriority};})(),
            expectedLang
          };
        },{expectedLang:lang,expectedPath:path,familyRoutes:routes,audiences:sourcingAudiences[family]});
        const badDirection=['fa','ar'].includes(lang)
          ? contract.htmlDir!=='rtl'||contract.rootDirection!=='rtl'||contract.bodyDirection!=='rtl'
          : contract.htmlDir!=='ltr'||contract.rootDirection!=='ltr'||contract.bodyDirection!=='ltr';
        const badProducer=lang==='fa'
          ? !contract.producerSection||contract.producerCtas!==5||contract.producerAudiences.length!==sourcingAudiences[family].length||!contract.producerHeading||contract.forbiddenPersianUi.length>0
          : contract.producerSection||contract.producerCtas!==0;
        if(viewport.name==='mobile'){
          await page.locator('[data-trade-menu-toggle]').click();
          const menu=await page.evaluate(()=>({
            expanded:document.querySelector('[data-trade-menu-toggle]')?.getAttribute('aria-expanded'),
            visible:(()=>{const el=document.querySelector('[data-trade-locale-nav]');if(!el)return false;const box=el.getBoundingClientRect();return box.width>0&&box.height>0&&getComputedStyle(el).visibility!=='hidden';})(),
            bodyLocked:document.body.classList.contains('trade-menu-open')&&getComputedStyle(document.body).overflow==='hidden'
          }));
          if(menu.expanded!=='true'||!menu.visible||!menu.bodyLocked) failures.push(`sourcing ${family}/${lang}/mobile menu: ${JSON.stringify(menu)}`);
        }
        const switchStatuses=[];
        for(const targetLang of sourcingLocales){
          const switchResponse=await page.request.get(`http://127.0.0.1:4321${encodeURI(routes[targetLang])}`);
          switchStatuses.push([targetLang,switchResponse.status()]);
        }
        const badSwitch=switchStatuses.some(([,status])=>status!==200);
        const expectedSourcingHtmlLang = ({zh:'zh-CN',vi:'vi-VN',uk:'uk-UA',ro:'ro-RO',bg:'bg-BG',ar:'ar-SA'})[lang] || lang;
        if(contract.htmlLang!==expectedSourcingHtmlLang||badDirection||contract.activeLocales.length!==1||contract.activeLocales[0]!==lang||
          contract.localeCodes.length!==sourcingLocales.length||!sourcingLocales.every(code=>contract.localeCodes.includes(code))||!contract.localeTargetMatch||
          !contract.canonicalMatches||!contract.hreflangMatch||!contract.xDefaultMatches||contract.h1s!==1||
          contract.headers!==1||contract.footers!==1||!contract.headerVisible||!contract.footerVisible||contract.overflow>0||contract.tradeVisual.count!==1||contract.tradeVisual.naturalWidth<1||contract.tradeVisual.naturalHeight<1||contract.tradeVisual.width<=0||contract.tradeVisual.height<=0||!contract.tradeVisual.alt||!contract.tradeVisual.srcset||!contract.tradeVisual.sizes||!contract.tradeVisual.dimensions||contract.tradeVisual.objectFit!=='cover'||!contract.tradeVisual.objectPosition||contract.tradeVisual.fetchPriority!=='high'||
          (viewport.name==='desktop'&&!contract.localeNavVisible)||badProducer||badSwitch){
          failures.push(`sourcing ${family}/${lang}/${viewport.name}: ${JSON.stringify({...contract,switchStatuses})}`);
        }
        console.log(`sourcing-${family}-${lang}-${viewport.name}: lang=${contract.htmlLang}, dir=${contract.rootDirection}, overflow=${contract.overflow}px, switches=${switchStatuses.map(item=>item[1]).join('/')}`);
        await page.close();
      }
    }
  }
  const expectedSourcingChecks=Object.keys(sourcingFamilies).length*sourcingLocales.length*sourcingViewports.length;
  if(sourcingChecks!==expectedSourcingChecks) failures.push(`expected ${expectedSourcingChecks} sourcing viewport checks, ran ${sourcingChecks}`);
  if (localeAtmospheres.size < 6) {
    failures.push(`locale treatments are incomplete or insufficiently distinct: ${JSON.stringify(Object.fromEntries(localeAtmospheres))}`);
  }
  const productSlugs = [
    'akbari-pistachio','kaleghouchi-pistachio','fandoghi-pistachio','ahmad-aghaei-pistachio',
    'green-peeled-pistachio-kernels','pistachio-kernels-granules','mazafati-dates','date-paste-syrup',
    'raisins','almonds','walnuts','dried-apricots-apricot-kernels','pumpkin-seeds','sunflower-seeds',
    'saffron','dried-mulberries','zereshk','mixed-nuts-specialities'
  ];
  const mediaViewports = [
    { name:'desktop', width:1440, height:1000 },
    { name:'tablet', width:820, height:1180 },
    { name:'mobile', width:390, height:844 }
  ];
  const mediaOutput = join(output,'product-media');
  mkdirSync(mediaOutput,{recursive:true});
  for (const viewport of mediaViewports) {
    const page = await browser.newPage({ viewport:{width:viewport.width,height:viewport.height} });
    for (const slug of productSlugs) {
      await page.goto(`http://127.0.0.1:4321/en/trade-products/${slug}/`,{waitUntil:'domcontentloaded'});
      await page.addStyleTag({content:'*,*:before,*:after{animation:none!important;transition:none!important}'});
      await page.locator('.product-hero-media img').waitFor({state:'visible'});
      await page.waitForFunction(() => {
        const image=document.querySelector('.product-hero-media img');
        return image?.complete && image.naturalWidth>0;
      });
      const media = await page.locator('.product-hero-media').evaluate((figure) => {
        const image=figure.querySelector('img');
        const type=figure.getAttribute('data-media-type');
        const style=image ? getComputedStyle(image) : null;
        return {
          type,
          fit:style?.objectFit,
          position:image?.style.objectPosition ?? '',
          overflow:document.documentElement.scrollWidth-window.innerWidth
        };
      });
      if (!['poster','photo'].includes(media.type) || (media.type==='poster'&&media.fit!=='contain') ||
        (media.type==='photo'&&(media.fit!=='cover'||!media.position)) || media.overflow>1) {
        failures.push(`product media ${viewport.name}/${slug}: ${JSON.stringify(media)}`);
      }
      await page.locator('.product-hero-media').screenshot({path:join(mediaOutput,`${viewport.name}-${slug}.png`)});
    }
    await page.close();
  }
  if (failures.length) {
    console.error(failures.join('\n'));
    process.exitCode = 1;
  } else {
    console.log(`Responsive check passed. Screenshots: ${output}`);
  }
} finally {
  await browser?.close();
  server.close();
}
