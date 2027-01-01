import assert from 'node:assert/strict';
import {existsSync,mkdirSync,readdirSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright-core';
const executablePath=[process.env.CHROME_BIN,'/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome'].filter(Boolean).find(existsSync);
if(!executablePath)throw new Error('Chromium executable unavailable');
const dist=resolve('dist');
const dark='.homepage-trade-hero .trade-gateway-banner > .trade-funnel-card,.b2b-sector-grid > .b2b-sector-card,.market-corridor-directory__grid > .market-corridor-teaser,.gs-solutions .gs-capability-list > article,.oils-product-grid > .oils-product-card,.oil-brief-grid > .oil-brief-card,.glass-hub .grid > .product-card,.section .brief-grid > article,.company-card';
const light='.insight-card,.guide-card,.related-insight-card,.article-service-card,.about-mandate-card,.about-pillar-card,.founder-panel-card,[data-product-card].product-card,.gs-industry-editorial > .gs-industry,.gs-focused-grid > .gs-focused-item,.ct-portfolio-items > .ct-portfolio-item,.oils-docs-grid > .oils-doc-card,.oil-specs-grid > .oil-spec-card,.buyer-rfq-grid > .buyer-rfq-card,.glass-hub .path-grid > a';
const photo='.oils-gallery-card,.oil-related-card,.application-grid > .application-card';
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.jpg':'image/jpeg','.mp4':'video/mp4'};
const server=createServer(async(req,res)=>{
 try{
  const p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file=resolve(dist,'.'+p+(p.endsWith('/')?'index.html':''));
  if(!file.startsWith(dist+sep)){res.writeHead(403);res.end();return;}
  const b=await readFile(file);res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'});res.end(b);
 }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const locales=['tr','en','de','it','fa','ru','zh','vi','uk','ro','bg','ar'];
const expected=[];
const aboutSlug={tr:'hakkimizda',en:'about',de:'ueber-uns',it:'chi-siamo',fa:'about',ru:'o-kompanii',zh:'about',vi:'about',uk:'pro-nas',ro:'despre-noi',bg:'za-nas',ar:'about'};
for(const locale of locales){
 const html=await readFile(resolve(dist,locale,aboutSlug[locale],'index.html'),'utf8');
 const registry=html.match(/<ul\b[^>]*class="[^"]*\bgs-company-facts\b[^"]*"[^>]*>([\s\S]*?)<\/ul>/)?.[1]||'';
 assert((registry.includes('Teyfik Gökdemir')||registry.includes('توفیق گوکدمیر'))&&/(2022|۲۰۲۲)/.test(registry)&&/(Tuzla|توزلا|Тузла|图兹拉)/i.test(registry)&&(registry.match(/<li\b/g)||[]).length===3,locale+' existing corporate identity retained on active About');
}
for(const entry of readdirSync(dist,{recursive:true,withFileTypes:true})){
 if(!entry.isFile()||!entry.name.endsWith('.html'))continue;
 const html=await readFile(resolve(entry.parentPath,entry.name),'utf8');
 assert(!/\bhref=["'][^"']*#company["']/i.test(html),'No dangling #company link: '+entry.name);
}
for(const lang of locales){
 expected.push({path:lang==='tr'?'/':'/'+lang+'/',families:'dark',home:true});
 expected.push({path:'/'+lang+'/industries/',families:'light'});
 expected.push({path:'/'+lang+'/natural-oils/',families:'dark'});
}
// Retain representative coverage of inner, product, editorial and light
// cards without loading unnecessary full-page screenshot artifacts.
for(const path of ['/tr/ticari-urunler/','/en/trade-products/','/ar/insights/','/tr/icgoruler/','/en/insights/','/tr/solutions/','/de/solutions/oem-odm/','/ar/solutions/oem-odm/','/glass/','/en/glass/']){
 const file=resolve(dist,'.'+path+'index.html');
 if(existsSync(file))expected.push({path,families:'any'});
}
for(const lang of ['tr','en','ar']){
 const folder=resolve(dist,lang,'natural-oils');
 const first=readdirSync(folder,{withFileTypes:true}).find(f=>f.isDirectory()&&existsSync(resolve(folder,f.name,'index.html')));
 assert(first,'natural oils product detail route '+lang);
 expected.push({path:'/'+lang+'/natural-oils/'+first.name+'/',families:'any'});
}
const browser=await chromium.launch({headless:true,executablePath});
let count=0, cards=0;
try{
 mkdirSync('.artifacts/visual',{recursive:true});
 for(const view of expected)for(const width of (view.home?[320,360,390,430,1440]:[390,1440])){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce',isMobile:width<720,hasTouch:width<720,serviceWorkers:'block'});
  await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  try{
   const page=await context.newPage();
   const response=await page.goto(origin+view.path,{waitUntil:'domcontentloaded'});assert.equal(response.status(),200,view.path);
   let wechatURL='';
   if(view.home){
    const social=await page.locator('footer .footer-social-icons').evaluate(e=>({overflow:e.scrollWidth>e.clientWidth+1,items:[...e.querySelectorAll('a')].map(a=>{const b=a.getBoundingClientRect(),s=a.querySelector('svg').getBoundingClientRect();return {name:a.getAttribute('aria-label'),url:a.href,text:a.textContent.trim(),w:b.width,h:b.height,left:b.left,right:b.right,icon:s.width,target:a.target,rel:a.rel};})}));
    assert(!social.overflow&&social.items.length===4,view.path+' '+width+' four social icons');
    for(const item of social.items)assert(item.name&&!item.text&&item.w>=44&&item.h>=44&&item.left>=-1&&item.right<=width+1&&item.icon>=28,view.path+' '+width+' accessible icon-only touch target '+JSON.stringify(item));
    const links=Object.fromEntries(social.items.map(i=>[i.name,i]));
    assert.equal(links.Telegram.url,'https://t.me/teyfikgokdemir');
    assert.equal(links.Instagram.url,'https://www.instagram.com/ctsegglobal/');
    assert.equal(links.Facebook.url,'https://www.facebook.com/profile.php?id=61597499760390');
    for(const item of [links.Telegram,links.Instagram,links.Facebook])assert(item.target==='_blank'&&item.rel.includes('noopener')&&item.rel.includes('noreferrer'),'external icon safety');
    wechatURL=links.WeChat.url;assert(wechatURL.startsWith(origin+'/')&&wechatURL.endsWith('#wechat-contact'),view.path+' localized WeChat contact route');
        const contactLayout=await page.locator('footer .footer-contact').evaluate(e=>{const box=x=>{const r=x.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,width:r.width,height:r.height,scroll:x.scrollWidth,client:x.clientWidth};};const p=box(e),items=[...e.querySelectorAll(':scope > a:not(.footer-contact-email)')].map(a=>({...box(a),textAlign:getComputedStyle(a).textAlign,justify:getComputedStyle(a).justifyContent}));const icons=[...e.querySelectorAll('.footer-social-icons a')].map(box);const head=e.querySelector(':scope > strong'),email=e.querySelector('.footer-contact-email');return {p,items,icons,heading:getComputedStyle(head).textAlign,email:getComputedStyle(email).justifyContent,rows:new Set(items.map(a=>Math.round(a.top))).size};});
    if(width<761){
      const {p,items,icons,heading,email,rows}=contactLayout;
      assert.equal(heading,'center',view.path+' centered footer contact heading');assert.equal(email,'center',view.path+' centered footer email');
      assert(items.length===2||items.length===3,view.path+' existing contact link count');
      assert.equal(rows,width<360?items.length:1,view.path+' '+width+' intentional balanced contact link rows');
      assert(items.every(a=>a.height>=44&&a.scroll<=a.client+2&&a.textAlign==='center'&&a.justify==='center'),view.path+' '+width+' readable links '+JSON.stringify(items));
      assert(Math.max(...items.map(a=>a.width))-Math.min(...items.map(a=>a.width))<2,view.path+' '+width+' equal widths');
      const l=Math.min(...icons.map(a=>a.left)),r=Math.max(...icons.map(a=>a.right));assert(Math.abs((l+r)-(p.left+p.right))<=3,view.path+' '+width+' social row centered');
    }
    if(view.path==='/')await page.locator('footer .footer-contact').screenshot({path:'.artifacts/visual/footer-social-'+width+'.png',animations:'disabled'});
    assert.equal(await page.locator('.company-trust-band,#company').count(),0,view.path+' redundant corporate identity section removed');
    const route=await page.locator('#markets').evaluate(e=>{
      const head=e.querySelector('.section-head'),h=head.querySelector('h2').getBoundingClientRect(),p=head.querySelector('p').getBoundingClientRect();
      const tiles=[...e.querySelectorAll('.market-line > div')].map(el=>{
        const r=el.getBoundingClientRect(),label=el.querySelector('strong'),cs=getComputedStyle(label);
        return {width:r.width,height:r.height,top:r.top,left:r.left,right:r.right,center:cs.textAlign==='center',overflow:label.scrollWidth>label.clientWidth+1||el.scrollWidth>el.clientWidth+3,geometry:[el.scrollWidth,el.clientWidth,label.scrollWidth,label.clientWidth,Math.round(label.getBoundingClientRect().left-r.left),Math.round(r.right-label.getBoundingClientRect().right),getComputedStyle(el,'::before').marginInlineStart],links:el.querySelectorAll('a,button').length};
      });
      return {tiles,gap:p.top-h.bottom};
    });
    assert.equal(route.tiles.length,3,view.path+' expected three markets');
    assert(route.gap>=0&&route.gap<=28,view.path+' '+width+' compact heading gap '+route.gap);
    assert(route.tiles.every(t=>t.center&&!t.overflow&&!t.links&&t.left>=-1&&t.right<=width+1&&t.height<=90),view.path+' '+width+' centered readable compact tiles '+JSON.stringify(route.tiles));
    assert(Math.max(...route.tiles.map(t=>t.width))-Math.min(...route.tiles.map(t=>t.width))<2,view.path+' '+width+' equal widths');
    assert(Math.max(...route.tiles.map(t=>t.height))-Math.min(...route.tiles.map(t=>t.height))<2,view.path+' '+width+' equal heights');
    const rows=new Set(route.tiles.map(t=>Math.round(t.top))).size;
    assert.equal(rows,width<375||(view.path==='/ro/'&&width<720)?3:1,view.path+' '+width+' no orphaned market tile');
    if(view.path==='/')await page.locator('#markets').screenshot({path:'.artifacts/visual/market-routes-'+width+'.png',animations:'disabled'});
    if(width!==390&&width!==1440)continue;
   }
   const result=await page.evaluate(({dark,light,photo})=>{
    const elements=(sel)=>[...document.querySelectorAll('main '+sel.split(',').join(',main '))].filter(e=>e.getBoundingClientRect().width>0);
    const info=(e,family)=>{
      const box=e.getBoundingClientRect(),css=getComputedStyle(e);
      const color=css.backgroundColor.match(/\d+/g)?.map(Number)||[];
      const darkBg=color.length>=3&&Math.max(...color.slice(0,3))<100;
      const lightBg=color.length>=3&&Math.min(...color.slice(0,3))>220;
      return {family,cls:e.className||e.parentElement?.className,geometry:[e.scrollWidth,e.clientWidth,box.left,box.right],overflow:e.scrollWidth>e.clientWidth+3,within:box.left>=-1&&box.right<=innerWidth+1, radius:parseFloat(css.borderTopLeftRadius),surface:css.backgroundImage,theme:family==='dark'?darkBg:family==='light'?lightBg:true};
    };
    const isHome=!!document.querySelector('main[data-global-mode="home"]');
    const specialDark=isHome?elements('.process-section .process-rail > li,.trade-video-section .trade-video-stages > span,.markets-editorial .market-line > div,.trade-house-statement__index > .trade-house-statement__row'):[];
    const specialLight=isHome?elements('.trade-corridors .corridor-list > div'):[];
    const stages=isHome?elements('.trade-video-section .trade-video-stages > span'):[];
    const stageRows=Object.values(stages.reduce((rows,e)=>{const y=Math.round(e.getBoundingClientRect().top);rows[y]=(rows[y]||0)+1;return rows;},{}));
    const counts=isHome?[elements('.process-section .process-rail > li').length,elements('.trade-corridors .corridor-list > div').length,stages.length]:[];
    return {counts,stageRows,cards:[...specialDark.map(e=>info(e,'dark')),...specialLight.map(e=>info(e,'light')),...elements(dark).map(e=>info(e,'dark')),...elements(light).map(e=>info(e,'light')),...elements(photo).map(e=>info(e,'photo'))],viewport:document.documentElement.scrollWidth<=innerWidth+2};
   },{dark,light,photo});
   assert(result.cards.length>0,view.path+' visible cards');
   if(view.families!=='any')assert(result.cards.some(c=>c.family===view.families),view.path+' expected '+view.families);
   for(const c of result.cards){
    assert(c.within && !c.overflow,view.path+' '+width+' '+c.cls+' overflow '+JSON.stringify(c.geometry));
    assert(c.radius>=14,view.path+' '+width+' '+c.cls+' premium frame');
    assert(c.theme,view.path+' '+width+' '+c.cls+' appropriate theme');
    if(c.family!=='photo')assert(c.surface.includes('linear-gradient'),view.path+' '+width+' '+c.cls+' surface');
   }
   assert(result.viewport,view.path+' page overflow');
   if(result.counts.length){assert.deepEqual(result.counts,[4,4,5],view.path+' homepage process/corridor/video tiles');assert(result.stageRows.every(n=>n>1),view.path+' no orphaned video stage');}
   const pwa=await page.locator('link[rel="manifest"]').count();assert.equal(pwa,1,view.path+' PWA unchanged');
   cards+=result.cards.length;count++;
   if(view.home&&width===390){
    const response=await page.goto(wechatURL,{waitUntil:'domcontentloaded'});assert.equal(response.status(),200,view.path+' WeChat contact available');
    const button=page.locator('#wechat-contact[data-contact-wechat]');assert.equal(await button.count(),1,view.path+' unique WeChat anchor');
    await button.scrollIntoViewIfNeeded();await button.click({timeout:5000});
    const dialog=page.locator('dialog[data-wechat-dialog]');assert(await dialog.evaluate(e=>e.open),view.path+' verified QR dialog opens');
    assert.equal(await dialog.locator('[data-wechat-id]').inputValue(),'ctseg_global');
    assert.equal(await dialog.locator('[data-wechat-open]').getAttribute('href'),'https://u.wechat.com/kAmy5U9Ic9FWxjr5ap85rgA?s=0');
    assert.equal(await dialog.locator('img').getAttribute('src'),'/images/wechat/ctseg-global-qr.jpeg');
   }
  }finally{await context.close();}
 }
 console.log('PASS: 60 icon-only footer viewport cases including balanced mobile contact layout; 12 localized WeChat contact anchors open the existing verified QR dialog; no messaging or external navigation.');
 console.log('PASS: corporate identity removed from 12 homepage locales; all 12 About registries retain facts and no dangling #company href in built HTML.');
 console.log('PASS: 60 market-route locale/viewport cases (320/360/390/430/1440), balanced tiles, heading gap and no fake links.');
 console.log('PASS: '+count+' cross-site card page/viewport cases, '+cards+' visual cards; dark/light themes, frame, responsive bounds and PWA intact');
}finally{await browser.close();server.close();}
