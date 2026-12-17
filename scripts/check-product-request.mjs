import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const paths = [
  ['/tr/ticari-urunler/yesil-soyulmus-ic-fistik/', 'green-peeled-pistachio'],
  ['/en/trade-products/green-peeled-pistachio-kernels/', 'green-peeled-pistachio'],
  ['/ru/tovary/ochishchennye-zelenye-yadra-fistash/', 'green-peeled-pistachio'],
  ['/zh/trade-products/date-paste-syrup/', 'date-paste-syrup'],
];
const root = 'https://ctseg.com.tr';
const page = path => readFileSync('dist' + path + 'index.html', 'utf8');
for (const [path, key] of paths) {
  const source = page(path);
  const links = [...source.matchAll(/href="([^"]*#commercial-form)"/g)]
    .map(m => new URL(m[1].replaceAll('&amp;', '&'), root))
    .filter(url => url.searchParams.get('product') === key);
  assert.equal(links.length, 2, path + ' routes hero and detail CTAs with the selected product');
  assert.equal(links[0].href, links[1].href, 'both CTAs share one address');
  assert.equal(links[0].searchParams.get('intent'), 'buyer_request');
  assert.equal(links[0].origin, root, 'contact stays on CTSEG');
  assert.equal(links[0].pathname.split('/')[1], path.split('/')[1], 'contact stays in the active locale');
  const schema = [...source.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap(match => [].concat(JSON.parse(match[1])));
  assert.ok(schema.some(node => node['@type'] === 'Service' && node['@id']?.endsWith('#product-sourcing-service')), path + ' describes the sourcing service');
  assert.ok(!schema.some(node => ['Product', 'Offer', 'AggregateOffer'].includes(node['@type'])), path + ' does not advertise an unverified product offer');
  const target = page(links[0].pathname);
  assert.match(target, /action="\/api\/contact" method="post"/);
  assert.ok(target.includes('catalogueProductNames') && target.includes(key), 'known product mapping in the rendered form');
}
console.log('Catalogue RFQ: four localized product forms share the correct buyer deep link and keep the existing POST endpoint.');
