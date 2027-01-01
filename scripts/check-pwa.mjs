import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {resolve,extname,sep} from 'node:path';
import {runInNewContext} from 'node:vm';
import sharp from 'sharp';
import {chromium,webkit} from 'playwright-core';
const dist=resolve('dist');
const locales=['tr','en','de','it','fa','ru','zh','vi','uk','ro','bg','ar'];
const manifest=JSON.parse(await readFile(resolve(dist,'site.webmanifest'),'utf8'));
assert.equal(manifest.id,'/');assert.equal(manifest.scope,'/');assert.equal(manifest.start_url,'/');assert.equal(manifest.display,'standalone');
for(const n of [192,512])assert(manifest.icons.some(i=>i.src==='/icons/pwa-app-'+n+'.png' && i.sizes===n+'x'+n));
for(const n of [180,192,512]){
 const info=await sharp(resolve(dist,'icons/pwa-app-'+n+'.png')).metadata();assert.equal(info.width,n);assert.equal(info.height,n);assert.equal(info.format,'png');
}
for(const lang of locales){
 const html=await readFile(resolve(dist,lang==='tr'?'index.html':lang+'/index.html'),'utf8');
 assert.equal((html.match(/rel="manifest" href="\/site.webmanifest"/g)||[]).length,1,lang);
 assert.equal((html.match(/rel="apple-touch-icon" sizes="180x180" href="\/icons\/pwa-app-180.png"/g)||[]).length,1,lang);
 assert.equal((html.match(/src="\/pwa-register.js"/g)||[]).length,1,lang);
}
const handlers={};let fail=false;
const origin='https://ctseg.example';
const networkOk=new Response('live',{status:200});
runInNewContext(await readFile(resolve(dist,'sw.js'),'utf8'),{
 self:{location:{origin},clients:{claim:()=>Promise.resolve()},addEventListener:(type,fn)=>handlers[type]=fn},
 URL,Response,fetch:()=>fail?Promise.reject(new Error('network failure')):Promise.resolve(networkOk)
});
function request(path,method='GET',mode='navigate'){
 let result;handlers.fetch({request:{url:path.startsWith('https:')?path:origin+path,method,mode},respondWith:p=>result=p});return result;
}
assert.equal(await request('/en/'),networkOk);
for(const [url,method,mode] of [['/api/contact/'],['/en/api/contact/'],['/auth/'],['/en/private/'],['/en/%61dmin/'],['/en/?utm=x'],['/en/','POST'],['/en/','GET','cors'],['https://example.com/en/'],['/images/foo.png'],['/en/.well-known/']]){
 assert.equal(request(url,method,mode),undefined,url);
}
fail=true;
for(const lang of locales){
 const path=lang==='tr'?'/':'/'+lang+'/';const result=await request(path);
 assert.equal(result.status,503);assert.equal(result.headers.get('Cache-Control'),'no-store');
 const offline=await result.text();assert(offline.includes('lang="'+lang+'"'));assert(!offline.includes('<form'));
}
console.log('PASS: manifest, icons, all 12 locale entries, network bypass and localized no-data fallback');
const disconnected=new Set();
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
 try{
 const p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 if(disconnected.has(p)){req.socket.destroy();return;}
 const file=resolve(dist,'.'+p+(p.endsWith('/')?'index.html':''));
 if(!file.startsWith(dist+sep)){res.writeHead(403);res.end();return;}
 const bytes=await readFile(file);res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(bytes);
 }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const local='http://127.0.0.1:'+server.address().port;
try{
 for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
 const browser=await engine.launch();
 try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await context.route('**/*',r=>r.request().url().startsWith(local+'/')?r.continue():r.abort());
 const page=await context.newPage();
 assert.equal((await page.goto(local+'/',{waitUntil:'domcontentloaded'})).status(),200);
 await page.evaluate(()=>navigator.serviceWorker.ready);
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:15000});
 if(name==='chromium'){
 const cdp=await context.newCDPSession(page);
 const errors=await cdp.send('Page.getInstallabilityErrors');assert.deepEqual(errors.installabilityErrors,[]);
 await context.setOffline(true);
 }else {for(const p of ['/en/','/ar/','/zh/'])disconnected.add(p);}
 for(const [path,lang] of [['/en/','en'],['/ar/','ar'],['/zh/','zh']]){
 const response=await page.goto(local+path);assert.equal(response.status(),503);
 assert.equal(await page.locator('html').getAttribute('lang'),lang);assert.equal(await page.locator('form').count(),0);
 }
 if(name==='chromium')await context.setOffline(false);
 disconnected.clear();assert.equal((await page.goto(local+'/en/',{waitUntil:'domcontentloaded'})).status(),200);
 assert.deepEqual(await page.evaluate(()=>caches.keys()),[]);
 console.log(name+': installability/control, localized network failure and online recovery PASS');
 await context.close();
 }finally{await browser.close();}
 }
}finally{server.close();}
