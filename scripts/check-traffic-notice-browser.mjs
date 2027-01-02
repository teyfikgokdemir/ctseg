import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, extname } from 'node:path';
import { chromium } from 'playwright-core';
const executablePath=[process.env.CHROME_BIN,'/usr/bin/chromium','/usr/bin/google-chrome'].filter(Boolean).find(existsSync);
assert(executablePath,'Chromium required');
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.json':'application/json'};
const csp=readFileSync('public/_headers','utf8').match(/^  Content-Security-Policy: (.*)$/m)?.[1];
assert(csp);
const server=createServer((req,res)=>{
  if(req.method!=='GET'){res.writeHead(405);res.end();return;}
  let file=join('dist',decodeURI(new URL(req.url,'http://127.0.0.1').pathname));
  try{if(statSync(file).isDirectory())file=join(file,'index.html');res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');res.setHeader('Content-Security-Policy',csp);res.end(readFileSync(file));}catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath,args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking']});
const forbidden=/googletagmanager|google-analytics|clarity\.ms|cansu-umami|cansu-source-beacon|privacy-traffic|cansu-events|cloudflareinsights|\/cdn-cgi\/rum|yandex\.ru\/metrika/i;
let checks=0;
async function context(width,old){
 const c=await browser.newContext({viewport:{width,height:850},reducedMotion:'reduce',serviceWorkers:'block'});
 const tracking=[];
 await c.route('**/*',r=>{let url=r.request().url();if(forbidden.test(url))tracking.push(url);return url.startsWith(base)&&r.request().method()==='GET'?r.continue():r.abort()});
 if(old)await c.addInitScript(()=>{localStorage.setItem('ctseg-consent-v2','accepted');localStorage.setItem('qct-recording-consent-v1','granted')});
 return {c,tracking,page:await c.newPage()};
}
try{
 for(const loc of ['tr','en','de','it','fa','ru','zh','vi','uk','ro','bg','ar'])for(const width of [320,390,1440]){
  const {c,tracking,page}=await context(width,true);
  let url=base+(loc==='tr'?'/':'/'+loc+'/');
  await page.goto(url,{waitUntil:'domcontentloaded'});
  const box=page.locator('[data-cookie-consent]');
  await box.waitFor({state:'visible'});
  const geometry=await box.evaluate(b=>{const rect=b.getBoundingClientRect();return{width:rect.width,left:rect.left,right:rect.right,w:innerWidth,scroll:b.scrollWidth,client:b.clientWidth,details:b.querySelector('a').getBoundingClientRect().height,dismiss:b.querySelector('button').getBoundingClientRect().height}});
  assert(geometry.left>=-1&&geometry.right<=geometry.w+1&&geometry.scroll<=geometry.client+1,loc+' '+width+' notice overflow');
  assert(geometry.details>=44&&geometry.dismiss>=44,loc+' '+width+' touch targets');
  assert.equal(await box.locator('input').count(),0);assert.equal(await box.locator('button').count(),1);
  assert.equal(await page.evaluate(()=>localStorage.getItem('ctseg-traffic-notice-v1')),null);
  if(width===390&&['tr','ar'].includes(loc))await page.screenshot({path:'../ctseg-'+loc+'-390.png'});
  await box.locator('[data-cookie-dismiss]').click();
  await box.waitFor({state:'hidden'});
  assert.equal(await page.evaluate(()=>localStorage.getItem('ctseg-traffic-notice-v1')),'read');
  await page.reload({waitUntil:'domcontentloaded'});assert.equal(await box.isVisible(),false);
  assert.equal(await page.evaluate(()=>typeof window.gtag+' '+typeof window.clarity+' '+typeof window.CansuEvents),'undefined undefined undefined');
  assert.deepEqual(tracking,[],loc+' '+width+' tracker request attempted');
  await c.close();checks++;console.log('PASS '+loc+' '+width);
 }
 const {c,tracking,page}=await context(390,false);
 await page.goto(base+'/en/sourcing/wholesale-textile-sourcing/',{waitUntil:'domcontentloaded'});
 await page.locator('[data-cookie-consent]').waitFor({state:'visible'});
 const policy=await page.locator('[data-cookie-consent] a').getAttribute('href');
 const response=await page.goto(base+policy,{waitUntil:'domcontentloaded'});assert.equal(response.status(),200);
 assert(await page.locator('body').innerText().then(x=>x.includes('not exact counts of unique people')));
 assert.deepEqual(tracking,[]);await c.close();checks++;
 console.log(checks+' browser cases passed; all external requests aborted, no real forms or analytics sent');
}finally{await browser.close();server.close();}
