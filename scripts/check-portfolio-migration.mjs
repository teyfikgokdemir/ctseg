import { hebrewHubSuspended, isHebrewPath } from '../src/data/hebrew-hub-status.mjs';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { onRequest } from '../functions/_middleware.js';

import { gscLegacyRedirects } from '../src/data/gsc-legacy-redirects.mjs';

const retired = JSON.parse(readFileSync('docs/migrations/2026-11-08-retired-glass-routes.json', 'utf8'));
const baseline = JSON.parse(readFileSync('docs/migrations/2026-11-08-baseline-url-decisions.json', 'utf8'));
const walk = dir => readdirSync(dir, { withFileTypes:true }).flatMap(entry => entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]);
for (const record of baseline.filter(record => record.status === 200 && !(hebrewHubSuspended && isHebrewPath(record.path)))) {
  assert(existsSync(join('dist', record.path, 'index.html')), `Retained baseline URL missing: ${record.path}`);
}
const redirects = new Map(readFileSync('dist/_redirects','utf8').split(/\r?\n/).filter(line=>line && !line.startsWith('#')).map(line=>line.trim().split(/\s+/)).map(([source,target,status])=>[source,{target,status}]));
for (const record of baseline.filter(record => record.status === 301 && !(hebrewHubSuspended && isHebrewPath(record.path)))) {
  assert(!existsSync(join('dist',record.path,'index.html')), `Redirect source still emitted: ${record.path}`);
  assert(existsSync(join('dist',record.target,'index.html')), `Redirect target missing: ${record.target}`);
  for (const source of [record.path,record.path.replace(/\/$/,'')]) {
    assert.deepEqual(redirects.get(source),{target:record.target,status:'301'},`Missing direct canonical redirect: ${source}`);
  }
  assert(!redirects.has(record.target),`Redirect chain at ${record.target}`);
  for (const path of [record.path,record.path.replace(/\/$/,'')]) {
    for (const method of ['GET','HEAD']) {
      const response = await onRequest({request:new Request(`https://preview.ctseg.pages.dev${path}?source=audit`, {method}),next:()=>{throw Error(`Overview reached asset fallback: ${path}`);}});
      assert.equal(response.status,301,`${method} ${path}`);
      assert.equal(response.headers.get('location'),`${record.target}?source=audit`);
      assert.equal(await response.text(),'');
    }
  }
}
for (const [path,target] of gscLegacyRedirects) {
  if (hebrewHubSuspended && isHebrewPath(path)) continue;
  assert(!existsSync(join('dist',path,'index.html')), `Legacy source still emitted: ${path}`);
  assert(existsSync(join('dist',target,'index.html')), `Missing legacy destination: ${target}`);
  assert.equal(path.split('/')[1], target.split('/')[1], `Redirect changes language: ${path}`);
  for (const source of [path,path.slice(0,-1)]) {
    assert.deepEqual(redirects.get(source),{target,status:'301'});
    for (const method of ['GET','HEAD']) {
      const resp = await onRequest({
        request:new Request(`https://preview.ctseg.pages.dev${source}?intent=buyer_request`,{method}),
        next:()=>{throw Error(`Legacy redirect reached asset fallback: ${source}`);}
      });
      assert.equal(resp.status,301);
      assert.equal(resp.headers.get('location'),`${target}?intent=buyer_request`);
      assert.equal(await resp.text(),'');
    }
  }
}
if (hebrewHubSuspended) {
  assert(!existsSync('dist/he'), 'Suspended Hebrew content emitted');
  for (const source of ['/he','/he/','/he/*']) assert.deepEqual(redirects.get(source), {target:'/en/',status:'302'});
  for (const source of redirects.keys()) {
    if (isHebrewPath(source)) assert(['/he','/he/','/he/*'].includes(source), `Additional Hebrew redirect: ${source}`);
  }
  for (const path of ['/he','/he/','/he/industries/food/','/he/שירותים/','/he/glass/','/he/former-unknown/']) {
    for (const method of ['GET','HEAD']) {
      const response = await onRequest({ request:new Request('https://ctseg.com.tr'+path+'?source=audit',{method}), next:()=>{throw Error(`Paused route reached assets: ${path}`)} });
      assert.equal(response.status,302,`${method} ${path}`);
      assert.equal(response.headers.get('location'),'/en/');
      assert.equal(response.headers.get('cache-control'),'no-store');
      assert.equal(await response.text(),'');
    }
  }
  for (const file of walk('dist').filter(file => /\.(html|xml)$/.test(file) || /(?:llms\.txt|ai-fact-sheet\.(?:md|txt))$/.test(file))) {
    const source = readFileSync(file,'utf8');
    assert(!/(?:href|src)=["'](?:https:\/\/ctseg\.com\.tr)?\/he(?:\/|["'])|hreflang=["']he(?:-IL)?["']|data-footer-locale=["']he["']|<loc>https:\/\/ctseg\.com\.tr\/he(?:\/|<)|https:\/\/ctseg\.com\.tr\/he\//i.test(source), `Suspended Hebrew published link or discovery in ${file}`);
  }
  console.log('Hebrew suspension passed: 12 temporary HTTP cases, static rules, no published source pages, links or search discovery.');
}
const oldContactPost = await onRequest({
  request:new Request('https://ctseg.com.tr/uk/contact/', {method:'POST'}),
  next:()=> 'unchanged'
});
assert.equal(oldContactPost,'unchanged');
for (const route of retired) {
  assert(!existsSync(join('dist', route, 'index.html')), `Retired page still emitted: ${route}`);
  for (const path of [route, route.replace(/\/$/, '')]) {
    for (const method of ['GET','HEAD']) {
      const response = await onRequest({ request:new Request(`https://ctseg.com.tr${path}`, {method}), next:() => { throw Error(`Retired route reached assets: ${path}`); } });
      if (hebrewHubSuspended && isHebrewPath(path)) {
        assert.equal(response.status, 302, `${method} ${path}`);
        assert.equal(response.headers.get('Location'), '/en/');
        continue;
      }
      assert.equal(response.status, 410, `${method} ${path}`);
      assert.equal(response.headers.get('X-Robots-Tag'), 'noindex');
      if (method === 'HEAD') assert.equal(await response.text(), '', `HEAD body: ${path}`);
    }
  }
}
const head = await onRequest({request:new Request('https://ctseg.com.tr/en/glass/', {method:'HEAD'}),next:()=>null});
assert.equal(await head.text(), '');
for (const path of ['/api/contact','/en/industries/packaging/','/en/contact/']) {
  const passthrough = await onRequest({request:new Request(`https://ctseg.com.tr${path}`),next:()=> 'unchanged'});
  assert.equal(passthrough, 'unchanged');
}
for (const file of walk('dist').filter(file => /\.(html|xml)$/.test(file))) {
  const source = readFileSync(file,'utf8');
  assert(!/(?:href|src)=["'][^"']*\/(?:[a-z]{2}\/)?glass(?:\/|["'])/i.test(source), `Retired glass link in ${file}`);
  assert(!/<option\b[^>]*value=["']architectural_glass["']/i.test(source), `Retired glass qualification option in ${file}`);
  if (file.endsWith('.xml')) assert(!/<loc>[^<]*\/glass(?:\/|<)/i.test(source), `Retired glass sitemap URL in ${file}`);
}
console.log(`Portfolio migration passed: ${retired.length} retired URLs, ${baseline.filter(record=>record.status===301).length} direct overview redirects, ${baseline.filter(record=>record.status===200).length} retained URLs; slashless/HEAD HTTP semantics, API passthrough and published link/sitemap checks.`);
