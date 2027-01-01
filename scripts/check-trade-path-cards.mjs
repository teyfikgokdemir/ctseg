import assert from 'node:assert/strict';
import {existsSync,mkdirSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright-core';
const browserPath=[process.env.CHROME_BIN,'/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome'].filter(Boolean).find(existsSync);
if(!browserPath)throw new Error('Chromium executable unavailable');
const dist=resolve('dist');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.jpg':'image/jpeg','.mp4':'video/mp4'};
const server=createServer(async(req,res)=>{
 try{
 const p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 const file=resolve(dist,'.'+p+(p.endsWith('/')?'index.html':''));
 if(!file.startsWith(dist+sep)){res.writeHead(403);res.end();return;}
 const bytes=await readFile(file);res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'});res.end(bytes);
 }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const expected={ 'for-buyers':['buyer_request','manufacturer-buyer-meeting-640.webp'], 'for-producers':['supplier_market_entry','container-shipment-coordination.webp'], 'external-trade-desk':['external_trade_desk','external-trade-desk-640.webp'] };
const locales=['tr','en','de','it','fa','ru','zh','vi','uk','ro','bg','ar'];
const browser=await chromium.launch({headless:true,executablePath:browserPath});
let count=0;
try{
 mkdirSync('.artifacts/visual',{recursive:true});
 for(const locale of locales)for(const width of [320,390,1440]){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce',isMobile:width<600,hasTouch:width<600,serviceWorkers:'block'});
  await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  try{
   const page=await context.newPage();
   const response=await page.goto(origin+(locale==='tr'?'/':'/'+locale+'/'),{waitUntil:'domcontentloaded'});assert.equal(response.status(),200);
   const cards=page.locator('#trade-paths .trade-paths-grid > article');assert.equal(await cards.count(),3);
   for(const c of await cards.all()){await c.scrollIntoViewIfNeeded();await c.locator('img').evaluate(img=>img.decode());}
   const info=await cards.evaluateAll(nodes=>nodes.map(c=>{
    const bounds=c.getBoundingClientRect(),img=c.querySelector('img'),h=c.querySelector('h3'),p=c.querySelector('p'),a=c.querySelector('a.text-link');
    const rect=e=>{const b=e.getBoundingClientRect();return {top:b.top,bottom:b.bottom,left:b.left,right:b.right,width:b.width,height:b.height};};
    const css=getComputedStyle(c),ctaCss=getComputedStyle(a),imgCss=getComputedStyle(img);
    return {id:c.id,box:rect(c),photo:rect(img),h:rect(h),p:rect(p),a:rect(a),href:a.href,image:img.currentSrc||img.src,natural:img.naturalWidth,bodyOverflow:c.scrollWidth>c.clientWidth+2,linkOverflow:a.scrollWidth>a.clientWidth+2,bg:css.backgroundImage,ctaBg:ctaCss.backgroundColor,ctaColor:ctaCss.color,imageFilter:imgCss.filter};
   }));
   for(const c of info){
    const [intent,image]=expected[c.id];assert(c.image.endsWith(image),c.id+' correct photograph');
    assert(c.natural>0 && c.imageFilter==='none',c.id+' image visible and clear');
    const u=new URL(c.href);assert.equal(u.searchParams.get('intent'),intent,c.id);
    assert.equal(u.hash,'#commercial-form');if(c.id==='external-trade-desk'){assert.equal(u.searchParams.get('direction'),'other');assert.equal(u.searchParams.get('category'),'other');}
    assert(c.bg.includes('linear-gradient'),c.id+' dark editorial surface');assert(!c.ctaBg.includes('196, 240, 0)'),'CTA neon solid');
    assert(c.a.height>=43 && c.a.width>=43,'accessible CTA');
    assert(c.photo.top<=c.h.top-2 && c.photo.bottom<=c.h.top+2,'photo above title');
    assert(c.h.bottom<=c.p.top+2&&c.p.bottom<=c.a.top+2,'no content overlap');
    assert(!c.bodyOverflow&&!c.linkOverflow,c.id+' overflow');
    for(const b of [c.photo,c.h,c.p,c.a])assert(b.left>=c.box.left-1&&b.right<=c.box.right+1,c.id+' content bounds');
    if(width<600)assert(c.photo.height>=107&&c.photo.height<=133,'compact mobile photo');
   }
   if(width===1440){assert(Math.max(...info.map(c=>c.box.top))-Math.min(...info.map(c=>c.box.top))<2,'all three desktop cards aligned');assert(Math.max(...info.map(c=>c.box.width))-Math.min(...info.map(c=>c.box.width))<2,'equal widths');assert(Math.max(...info.map(c=>c.box.height))-Math.min(...info.map(c=>c.box.height))<2,'equal heights');}
   else for(let i=1;i<info.length;i++)assert(info[i].box.top>=info[i-1].box.bottom,'mobile stack');
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),locale+' viewport overflow');
   if(locale==='tr'&&[390,1440].includes(width)){await page.locator('#trade-paths').screenshot({path:'.artifacts/visual/trade-paths-'+width+'.png'});}
   count++;
  }finally{await context.close();}
 }
 console.log('PASS: '+count+' trade path locale/viewport cases; clear lazy photos, balanced cards, safe links, RTL/mobile overflow and quiet touch CTA');
}finally{await browser.close();server.close();}
