import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, extname } from 'node:path';
import { chromium } from 'playwright-core';
const executablePath = [process.env.CHROME_BIN,'/usr/bin/chromium','/usr/bin/google-chrome','C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].filter(Boolean).find(existsSync);
assert(executablePath,'Chrome or Edge required');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png'};
const server=createServer((req,res)=>{
  let file=join('dist',decodeURI(new URL(req.url,'http://127.0.0.1').pathname));
  try{if(statSync(file).isDirectory())file=join(file,'index.html');res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');res.end(readFileSync(file));}
  catch{res.writeHead(404);res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath,headless:true});
let cases=0;
const settled=async(page)=>{await page.waitForLoadState('load');await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(1400)};
const position=async(page)=>page.evaluate(()=>scrollY);
const jump=async(page,y)=>{await page.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),y);await page.waitForTimeout(250)};
const fraction=async(page,selector)=>page.locator(selector).evaluate(el=>{
 const r=el.getBoundingClientRect(), header=document.querySelector('header');
 const ref=Math.min(header.getBoundingClientRect().height+8,innerHeight/3);
 return (ref-r.top)/r.height;
});
const jumpSection=async(page,selector,f=.34)=>{
 const y=await page.locator(selector).evaluate((el,f)=>{
   const r=el.getBoundingClientRect(),header=document.querySelector('header');
   return scrollY+r.top+r.height*f-Math.min(header.getBoundingClientRect().height+8,innerHeight/3);
 },f);
 await jump(page,y);
};
const newPage=async(width)=>{
 const context=await browser.newContext({viewport:{width,height:850},reducedMotion:'reduce'});
 await context.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 await context.addInitScript(()=>{try{localStorage.setItem('ctseg-traffic-notice-v1','read')}catch{}});
 const page=await context.newPage();
 return {page,context};
};
try {
 for(const width of [390,1440]){
   const {page,context}=await newPage(width);
   await page.goto(base+'/en/');await settled(page);
   await jumpSection(page,'#sectors');
   const before=await position(page);
   await page.reload();await settled(page);
   assert(Math.abs(await position(page)-before)<=6,'reload must restore exact pixel on same viewport '+width);cases++;
   const f=await fraction(page,'#sectors');
   if(width>760){
     await page.locator('[data-language-toggle]').click();
     await page.locator('#language-panel [data-locale="tr"]').click();
   }else{
     await page.locator('[data-menu-toggle]').click();
     const langDetails=page.locator('details:has(.mobile-lang-grid)');
     if(!(await langDetails.evaluate(el=>el.open))) await langDetails.locator('summary').click();
     await langDetails.locator('[data-locale="tr"]').click();
   }
   await settled(page);
   assert.equal(new URL(page.url()).pathname,'/','language link retains existing target');
   assert(Math.abs(await fraction(page,'#sectors')-f)<.10,'language change retains corresponding section '+width);cases++;
   await page.reload();await settled(page);
   assert(Math.abs(await fraction(page,'#sectors')-f)<.10,'reload after language change '+width);cases++;
   // The explicit ordinary navigation must start a fresh page.
   await page.locator('footer a[href="/tr/iletisim/"]').last().click();
   await settled(page);
   assert((await position(page))<5,'ordinary navigation must start at top '+width);cases++;
   await jump(page,500);
   const inner=await position(page);
   await page.reload();await settled(page);
   assert(Math.abs(await position(page)-inner)<=6,'inner page reload '+width);cases++;
   await context.close();
 }
 const {page,context}=await newPage(1440);
 await page.goto(base+'/en/');await settled(page);
 await page.locator('footer [data-footer-locale="tr"]').scrollIntoViewIfNeeded();
 await page.locator('footer [data-footer-locale="tr"]').click();
 await settled(page);
 assert.equal(new URL(page.url()).pathname,'/');
 assert(await page.evaluate(()=>scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))>.8,'footer locale remains near footer');cases++;
 await page.goto(base+'/en/sourcing/wholesale-textile-sourcing/');await settled(page);
 await jumpSection(page,'.trade-assurance',.30);
 const source=await fraction(page,'.trade-assurance');
 await page.locator('[data-trade-locale="tr"]').click();
 await settled(page);
 assert(Math.abs(await fraction(page,'.trade-assurance')-source)<.15,'specialized locale section');cases++;
 // A long desktop language dropdown can scroll the source page before the link's
 // click event. The reading position at menu open is the one to transfer.
 await page.goto(base+'/en/');await settled(page);await jumpSection(page,'#sectors');
 const beforeMenu=await fraction(page,'#sectors');
 await page.locator('[data-language-toggle]').click();
 await page.locator('#language-panel [data-locale="de"]').click();
 await settled(page);
 assert(Math.abs(await fraction(page,'#sectors')-beforeMenu)<.10,'desktop long dropdown retains reading location');cases++;
 // A direct fragment remains authoritative; a user-clicked normal link was already checked above.
 await page.goto(base+'/#sectors');await settled(page);
 assert((await position(page))>100,'explicit fragment still works');cases++;
 await context.close();
 console.log('Reading position passed: '+cases+' desktop/mobile reload, translated section, footer, standalone and normal/fragment navigation checks.');
} finally {await browser.close();await new Promise(resolve=>server.close(resolve));}
