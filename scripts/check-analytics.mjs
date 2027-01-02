import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const source = stripTypeScriptTypes(readFileSync('src/lib/analytics-stack.ts','utf8')).replace(/export /g,'');
const config = {hostname:'ctseg.com.tr',site:'ctseg',ga:'G-TEST',gtm:'GTM-TEST',clarity:'abcde123',cansu:true,advanced:true,clarityCookieless:true};
const forbidden = /googletagmanager|google-analytics|clarity\.ms|cansu-umami|cansu-source-beacon|privacy-traffic|cansu-events|yandex\.ru\/metrika/i;
let hits=0;
const fail=()=>{hits++;throw Error('Unexpected analytics browser side effect')};
const context={window:new Proxy({}, {set:fail,get:fail}),document:new Proxy({},{get:fail,set:fail}),location:new Proxy({},{get:fail}),sessionStorage:new Proxy({},{get:fail}),localStorage:new Proxy({},{get:fail}),fetch:fail,navigator:new Proxy({},{get:fail}),config};
vm.createContext(context);
vm.runInContext(source+'\nglobalThis.api = createAnalytics(config);',context);
for(const opts of [{analytics:false},{analytics:true,recording:true,marketing:true}]){context.api.setConsent(opts);context.api.page();assert.equal(context.api.track('form_submit',{email:'fixture@example.invalid'}),false);context.api.destroy();}
assert.equal(hits,0);console.log('PASS analytics runtime is inert for all settings, no browser state/requests');
const legacy=readFileSync('public/cansu-events.js','utf8');
vm.runInContext(legacy,context);assert.equal(hits,0);console.log('PASS legacy script URL is inert');
for(const file of ['src/layouts/BaseLayout.astro','src/layouts/HebrewLayout.astro','src/components/CookieNotice.astro','public/_headers'])assert.doesNotMatch(readFileSync(file,'utf8'),forbidden,file);
const notice=readFileSync('src/components/CookieNotice.astro','utf8');assert.match(notice,/data-cookie-dismiss/);assert.doesNotMatch(notice,/data-cookie-accept|data-cookie-reject/);console.log('PASS no false optional consent choice or third-party analytics permission');
if(existsSync('dist')){let assets=0;function scan(dir){for(const e of readdirSync(dir,{withFileTypes:true})){const p=dir+'/'+e.name;if(e.isDirectory())scan(p);else if(/\.(?:html|js|mjs)$/.test(e.name)&&!p.endsWith('/cansu-events.js')){assert.doesNotMatch(readFileSync(p,'utf8'),forbidden,p);assets++;}}}scan('dist');console.log('PASS '+assets+' built HTML/JS assets contain no legacy collector endpoint');}
