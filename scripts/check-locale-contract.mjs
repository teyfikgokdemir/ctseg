import { hebrewHubSuspended } from '../src/data/hebrew-hub-status.mjs';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const dist=resolve('dist');
const errors=[];
const active=['tr','en','de','it','fa','ru','zh','vi','uk','ro','bg','he','ar'].filter(code => !hebrewHubSuspended || code !== 'he');
const switchLocales=[...active];
const fullSiteLocales=active.filter((code)=>code!=='he');
const homes={tr:'index.html',en:'en/index.html',de:'de/index.html',it:'it/index.html',fa:'fa/index.html',ru:'ru/index.html',zh:'zh/index.html',vi:'vi/index.html',uk:'uk/index.html',ro:'ro/index.html',bg:'bg/index.html',he:'he/index.html',ar:'ar/index.html'};
const ruSourcing=['ru/sourcing/textiles/index.html'];
const ruCore=[
  'ru/materialy/index.html','ru/o-kompanii/index.html','ru/kontakty/index.html',
  'ru/uslugi/strategicheskiy-sorsing/index.html','ru/uslugi/poisk-i-verifikatsiya-postavshchikov/index.html',
  'ru/resheniya/poisk-proverka-postavshchikov-turciya/index.html','ru/resheniya/poisk-proizvoditelya-chastnoy-marki/index.html',
  'ru/resheniya/mezhdunarodnyi-rfq-sravnenie-predlozheniy/index.html','ru/resheniya/proiskhozhdenie-pishchevyh-produktov-dokumenty-partii/index.html',
  'ru/politika-konfidentsialnosti/index.html','ru/politika-cookie/index.html','ru/usloviya-ispolzovaniya/index.html','ru/uvedomlenie-o-zashhite-dannykh/index.html'
];
const read=(path)=>readFileSync(join(dist,path),'utf8');

if(!existsSync(dist))throw new Error('dist/ not found; run build first');
if(existsSync(join(dist,'fr')))errors.push('French build directory still exists');

for(const [locale,path] of Object.entries(homes).filter(([locale]) => active.includes(locale))){
  const html=read(path);
  const expectedLanguage=locale==='ar'?'ar-SA':locale==='he'?'he-IL':locale==='zh'?'zh-CN':locale==='vi'?'vi-VN':locale==='uk'?'uk-UA':locale==='ro'?'ro-RO':locale==='bg'?'bg-BG':locale;
  const direction=['ar','fa','he'].includes(locale)?'rtl':'ltr';
  if(!html.includes('<html lang="'+expectedLanguage+'" dir="'+direction+'"'))errors.push(path+': homepage language/direction incorrect');
  const canonical='https://ctseg.com.tr/'+(locale==='tr'?'':locale+'/');
  if(!html.includes('<link rel="canonical" href="'+canonical+'"'))errors.push(path+': homepage canonical incorrect');
  for(const alternate of [...active,'x-default']){
    const target='https://ctseg.com.tr/'+(alternate==='tr'?'':(alternate==='x-default'?'en':alternate)+'/');
    if(!html.includes('<link rel="alternate" hreflang="'+alternate+'" href="'+target+'"'))errors.push(path+': homepage reciprocal alternate incorrect for '+alternate);
  }
  if(!html.includes('data-global-sourcing')||!html.includes('data-global-mode="home"'))errors.push(path+': global homepage missing');
  const links=[...html.matchAll(/<a\b[^>]*data-locale-option[^>]*>/g)].map((match)=>match[0]);
  for(const code of switchLocales)if(!links.some((tag)=>tag.includes(`hreflang="${code}"`)))errors.push(`${path}: locale switcher missing ${code}`);
  if(links.some((tag)=>tag.includes('hreflang="fr"')))errors.push(`${path}: French remains in locale switcher`);
  const requiredAlternates = [...active,'x-default'];
  for(const code of requiredAlternates)if(!html.includes(`hreflang="${code}"`))errors.push(`${path}: homepage hreflang ${code} missing`);
}

const arHome=read(homes.ar);
if(!arHome.includes('<html lang="ar-SA" dir="rtl"'))errors.push('Arabic homepage lang/direction incorrect');
const arH1Text=([...arHome.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)][0]?.[1]??'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
if(!/[\u0600-\u06FF]/.test(arH1Text))errors.push('Arabic homepage H1 is not localized');
if(!/[\u0600-\u06FF]/.test(arHome))errors.push('Arabic homepage has no Arabic content');
for(const englishMarker of ['Trade needs disciplined coordination','We turn international trade','Quick contact','Global Sourcing Capacity','Glass sourcing from Türkiye for global B2B markets','Glass product & processing groups','Commercial market coverage','CTSEG GLASS SOURCING NETWORK'])if(arHome.includes(englishMarker))errors.push('Arabic homepage contains English fallback marker: '+englishMarker);
// Global homepage contract is checked below; retained detail routes keep their locale assertions.
const arCore=[
  'ar/insights/index.html','ar/about/index.html','ar/contact/index.html',
  'ar/services/strategic-sourcing/index.html','ar/services/supplier-sourcing-and-verification/index.html','ar/services/international-trade-advisory/index.html','ar/services/cost-optimisation-tco/index.html','ar/services/market-entry/index.html',
  'ar/solutions/turkiye-supplier-sourcing/index.html','ar/solutions/private-label-manufacturer/index.html','ar/solutions/rfq-bid-comparison/index.html','ar/solutions/food-origin-batch-documents/index.html',
  'ar/privacy/index.html','ar/cookies/index.html','ar/terms/index.html','ar/data-protection/index.html',
  'ar/how-we-work/index.html','ar/representative-work-scenarios/index.html',
  'ar/trade-products/akbari-pistachio/index.html','ar/insights/strategic-sourcing-vs-procurement/index.html',
  'ar/sourcing/wholesale-textile-sourcing/index.html','ar/natural-oils/index.html'
];
for(const path of arCore){
  if(!existsSync(join(dist,path))){errors.push(`${path}: Arabic parity route missing`);continue}
  const html=read(path);
  if(!html.includes('dir="rtl"'))errors.push(`${path}: Arabic direction missing`);
  if(!html.includes('lang="ar-SA"')&&!html.includes('lang="ar"'))errors.push(`${path}: Arabic lang missing`);
  const visibleText=html.replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<style[\s\S]*?<\/style>/gi,'').replace(/<[^>]+>/g,' ');
  if(!/[\u0600-\u06FF]/.test(visibleText))errors.push(`${path}: Arabic visible content missing`);
  for(const marker of ['Commercial assessment information','Related resources','Explore sourcing insights','Trade Intelligence','Submit Commercial Request','Quick contact'])if(visibleText.includes(marker))errors.push(`${path}: English fallback marker remains (${marker})`);
}
const arService=read('ar/services/strategic-sourcing/index.html');
if((arService.match(/class="content-block/g)||[]).length<6||!arService.includes('الأسئلة الشائعة'))errors.push('Arabic strategic-sourcing detail depth incomplete');
const arProduct=read('ar/trade-products/akbari-pistachio/index.html');
if((arProduct.match(/<dt>/g)||[]).length<12||!arProduct.includes('معلومات التقييم التجاري'))errors.push('Arabic product-detail commercial facts incomplete');
for(const marker of ['CTSEG Trade Verification & Sourcing Governance','CTSEG acts as an independent trade and sourcing coordinator','alternate product view'])if(arProduct.includes(marker))errors.push('Arabic product detail contains English fallback marker: '+marker);
const arAbout=read('ar/about/index.html');
for(const marker of ['Trade Architecture','Institutional Registry'])if(arAbout.includes(marker))errors.push('Arabic about page contains English fallback marker: '+marker);
const arContact=read('ar/contact/index.html');
for(const marker of ['I need CTSEG as an ongoing external trade function','External Trade Desk'])if(arContact.includes(marker))errors.push('Arabic contact page contains English fallback marker: '+marker);

const arInsight=read('ar/insights/strategic-sourcing-vs-procurement/index.html');
if((arInsight.match(/class="content-block article-block"/g)||[]).length<4||!arInsight.includes('التوريد الاستراتيجي'))errors.push('Arabic insight detail content/category incomplete');
const arPrivacy=read('ar/privacy/index.html');
const arCookies=read('ar/cookies/index.html');
for(const [path,html] of [['ar/privacy/index.html',arPrivacy],['ar/cookies/index.html',arCookies]])if(!html.includes('ملفات تعريف الارتباط الضرورية')||!html.includes('إلا بعد الموافقة'))errors.push(`${path}: Arabic analytics disclosure missing`);

const ruHome=read(homes.ru);
if(!ruHome.includes('<html lang="ru" dir="ltr"'))errors.push('Russian homepage lang/direction incorrect');
const ruH1Matches=[...ruHome.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)];
const ruH1Text=(ruH1Matches[0]?.[1]??'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
if(ruH1Matches.length!==1||!/[А-Яа-яЁё]/.test(ruH1Text))errors.push('Russian homepage H1 missing, duplicated or not localized');
if(!/[А-Яа-яЁё]/.test(ruHome))errors.push('Russian homepage has no Cyrillic content');
for(const marker of ['Accueil','Français','Demander une offre','Tous droits réservés','Politique de confidentialité'])if(ruHome.includes(marker))errors.push(`Russian homepage contains French marker: ${marker}`);
if(!ruHome.includes('data-global-sourcing'))errors.push('Russian global sourcing homepage missing');
if(!ruHome.includes('property="og:locale" content="ru_RU"'))errors.push('Russian OG locale missing');

for(const path of ruSourcing){
  const html=read(path);
  const canonical=`https://ctseg.com.tr/${path.replace(/index\.html$/,'')}`;
  if(!html.includes(`<link rel="canonical" href="${canonical}"`))errors.push(`${path}: canonical incorrect`);
  for(const code of [...fullSiteLocales,'x-default'])if(!html.includes(`hreflang="${code}"`))errors.push(`${path}: hreflang ${code} missing`);
  if(!html.includes('property="og:locale" content="ru_RU"'))errors.push(`${path}: OG locale incorrect`);
  if(!html.includes('<html lang="ru" dir="ltr"'))errors.push(`${path}: lang/direction incorrect`);
  if((html.match(/<h1\b/g)||[]).length!==1)errors.push(`${path}: expected one H1`);
  for(const block of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))try{JSON.parse(block[1])}catch{errors.push(`${path}: invalid schema JSON`)}
}

for(const path of ruCore){
  if(!existsSync(join(dist,path))){errors.push(`${path}: Russian parity route missing`);continue}
  const html=read(path);
  if(!html.includes('<html lang="ru" dir="ltr"'))errors.push(`${path}: Russian lang/direction incorrect`);
  for(const code of [...fullSiteLocales,'x-default'])if(!html.includes(`hreflang="${code}"`))errors.push(`${path}: hreflang ${code} missing`);
}
const walk=(dir)=>readdirSync(dir,{withFileTypes:true}).flatMap((entry)=>entry.isDirectory()?walk(join(dir,entry.name)):[join(dir,entry.name)]);
const ruHtml=walk(join(dist,'ru')).filter((path)=>path.endsWith('.html'));
// Route identity is more meaningful than the previous total, which included retired glass pages.
const globalRoutes=['industries/','solutions/','global-markets/',...['industrial','textiles','beauty','agriculture','construction','packaging','food'].map(id=>'industries/'+id+'/'),...['import-sourcing','export-development','buyer-supplier-matching','oem-odm','private-label','distributor-discovery','industrial-procurement'].map(id=>'solutions/'+id+'/')];
for(const locale of active)for(const route of globalRoutes){
  const path=locale+'/'+route+'index.html';
  if(!existsSync(join(dist,path))){errors.push(path+': global route missing');continue}
  const html=read(path);
  const canonical='https://ctseg.com.tr/'+locale+'/'+route;
  if(!html.includes('<link rel="canonical" href="'+canonical+'"'))errors.push(path+': global route canonical incorrect');
  for(const alternate of active){
    const target='https://ctseg.com.tr/'+alternate+'/'+route;
    if(!html.includes('<link rel="alternate" hreflang="'+alternate+'" href="'+target+'"'))errors.push(path+': global route reciprocal alternate missing '+alternate);
  }
  if((html.match(/<h1\b/g)||[]).length!==1)errors.push(path+': expected one H1');
}

const frenchLeak=/\b(?:Accueil|Français|fournisseurs?|produits?|marchés?|données|confidentialité|conditions|utilisation|recherche|approvisionnement|conformité|origine|demander|offre|politique|notre|votre|avec|pour|dans|sur|une|des|les)\b/i;
for(const path of ruHtml){
  const visibleText=readFileSync(path,'utf8').replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<style[\s\S]*?<\/style>/gi,'').replace(/<[^>]+>/g,' ');
  const leak=visibleText.match(frenchLeak)?.[0];
  if(leak)errors.push(`${path.slice(dist.length+1)}: French marker remains (${leak})`);
}

const sitemapFiles=readdirSync(dist).filter((name)=>name.startsWith('sitemap-')&&name.endsWith('.xml'));
const sitemap=sitemapFiles.map((name)=>readFileSync(join(dist,name),'utf8')).join('\n');
if(!sitemap.includes('https://ctseg.com.tr/ru/'))errors.push('Russian homepage missing from sitemap');
if(!sitemap.includes('https://ctseg.com.tr/ar/'))errors.push('Arabic homepage missing from sitemap');
for(const path of arCore)if(!sitemap.includes(`https://ctseg.com.tr/${path.replace(/index\.html$/,'')}`))errors.push(`${path}: missing from sitemap`);
for(const path of ruSourcing)if(!sitemap.includes(`https://ctseg.com.tr/${path.replace(/index\.html$/,'')}`))errors.push(`${path}: missing from sitemap`);
for(const path of ruCore)if(!sitemap.includes(`https://ctseg.com.tr/${path.replace(/index\.html$/,'')}`))errors.push(`${path}: missing from sitemap`);
if(sitemap.includes('https://ctseg.com.tr/fr/'))errors.push('French URL remains in sitemap');

const redirects=readFileSync(join(dist,'_redirects'),'utf8');
const migratedHubs={
  '/ar/services/':'/ar/solutions/','/ar/markets/':'/ar/global-markets/',
  '/ru/uslugi/':'/ru/solutions/','/ru/rynki/':'/ru/global-markets/'
};
for(const [source,target] of Object.entries(migratedHubs)){
  for(const from of [source,source.slice(0,-1)])if(!redirects.split(/\r?\n/).includes(from+' '+target+' 301'))errors.push('migrated hub redirect missing: '+from);
  if(!existsSync(join(dist,target,'index.html')))errors.push('migrated hub destination missing: '+target);
  if(sitemap.includes('<loc>https://ctseg.com.tr'+source+'</loc>'))errors.push('retired hub remains in sitemap: '+source);
}
// Restored product portfolios have distinct content and canonical 200 URLs.
for(const url of ['/ar/trade-products/','/ru/tovary/']){
  if(!existsSync(join(dist,url,'index.html')))errors.push('restored portfolio page missing: '+url);
  if(!sitemap.includes('<loc>https://ctseg.com.tr'+url+'</loc>'))errors.push('restored portfolio sitemap URL missing: '+url);
  // The slashless variant must 301 to its own canonical trailing-slash URL.
  const matching=redirects.split(/\r?\n/).map(line=>line.trim().split(/\s+/))
    .filter(([source])=>source===url||source===url.slice(0,-1));
  if(matching.some(([source,target])=>source===url||(source===url.slice(0,-1)&&target!==url)))
    errors.push('restored portfolio redirects to the wrong destination: '+url);
}
const requiredRedirects=[
  '/fr /en/ 301','/fr/ /en/ 301',
  '/fr/sourcing/tapis-persans/ /en/sourcing/wholesale-textile-sourcing/ 301',
  '/fr/sourcing/tapis-en-soie-noues-main/ /en/sourcing/wholesale-textile-sourcing/ 301',
  '/fr/sourcing/sourcing-textile-en-gros/ /en/sourcing/wholesale-textile-sourcing/ 301',
  '/fr/* /en/ 301'
];
for(const rule of requiredRedirects)if(!redirects.split(/\r?\n/).includes(rule))errors.push(`redirect missing: ${rule}`);
for(const rule of requiredRedirects){
  const target=rule.split(/\s+/)[1];
  if(target.startsWith('/fr'))errors.push(`redirect chain risk: ${rule}`);
}

if(errors.length){console.error(errors.join('\n'));process.exit(1)}
console.log('Locale contract passed: reciprocal active global homepage locales, correct language/direction and canonical, retained Arabic/Russian detail and legal parity, legacy cleanup and one-hop redirects.');

