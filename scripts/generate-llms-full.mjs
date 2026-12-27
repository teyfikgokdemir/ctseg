import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { hebrewHubSuspended, isHebrewPath } from '../src/data/hebrew-hub-status.mjs';

const origin = 'https://ctseg.com.tr';
const fullUrl = origin + '/llms-full.txt';
const labels = {
  tr: 'Türkçe', en: 'English', de: 'Deutsch', it: 'Italiano', fa: 'فارسی',
  ru: 'Русский', zh: '中文', vi: 'Tiếng Việt', uk: 'Українська', ro: 'Română',
  bg: 'Български', he: 'עברית', ar: 'العربية',
};
const entityNames = { amp:'&', quot:'"', apos:"'", lt:'<', gt:'>', nbsp:' ', ndash:'–', mdash:'—', lsquo:'‘', rsquo:'’', ldquo:'“', rdquo:'”' };
const decode = (value) => value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (matched, name) => {
  if (name.startsWith('#')) {
    const hex = name[1]?.toLowerCase() === 'x';
    const code = Number.parseInt(name.slice(hex ? 2 : 1), hex ? 16 : 10);
    if (Number.isInteger(code) && code > 0 && code <= 0x10ffff) return String.fromCodePoint(code);
  }
  return entityNames[name] ?? matched;
});
const clean = (value) => decode(value.replace(/<[^>]+>/g, ' ')).replace(/\s+/gu, ' ').trim();
const md = (value) => value.replace(/[\\\[\]]/g, '\\$&');
const normalized = (value) => value.toLocaleLowerCase().replace(/[\s\p{P}]/gu, '');
const canonicalUrl = (value) => new URL(decode(value), origin).href;
const field = (html, re) => html.match(re)?.[1] ?? '';

export function llmsFullFromBuild(dist = resolve('dist')) {
  const sitemapFiles = readdirSync(dist).filter(name => /^sitemap-\d+\.xml$/.test(name)).sort();
  if (!sitemapFiles.length) throw new Error('No generated URL sitemaps for llms-full.txt.');
  const listed = sitemapFiles.flatMap(name => [...readFileSync(join(dist, name), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => canonicalUrl(m[1])));
  if (!listed.length || new Set(listed).size !== listed.length) throw new Error('Missing or duplicate sitemap URLs in llms-full.txt generation.');

  const groups = new Map(Object.keys(labels).map(code => [code, []]));
  for (const url of listed) {
    const parsed = new URL(url);
    if (parsed.origin !== origin || parsed.search || parsed.hash || !parsed.pathname.endsWith('/')) {
      throw new Error('Unexpected sitemap URL for llms-full.txt: ' + url);
    }
    if (hebrewHubSuspended && isHebrewPath(parsed.pathname)) throw new Error('Paused Hebrew page in llms-full sitemap.');
    const filepath = join(dist, decodeURI(parsed.pathname), 'index.html');
    if (!existsSync(filepath)) throw new Error('Sitemap output missing for llms-full.txt: ' + url);
    const html = readFileSync(filepath, 'utf8');
    const rawCanonical = field(html, /<link rel="canonical" href="([^"]+)"/);
    const canonical = rawCanonical ? canonicalUrl(rawCanonical) : "";
    const robots = field(html, /<meta name="robots" content="([^"]+)"/).split(',').map(x => x.trim().toLowerCase());
    const lang = field(html, /<html lang="([^"]+)"/).split('-')[0];
    const title = clean(field(html, /<title>([\s\S]*?)<\/title>/));
    const description = clean(field(html, /<meta name="description" content="([^"]+)"/));
    const headingMatch = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
    const heading = clean(headingMatch?.[1] ?? '');
    if (canonical !== url || !robots.includes('index') || robots.includes('noindex') ||
        !groups.has(lang) || !title || !description || !heading) throw new Error('Incomplete self-canonical indexable page for llms-full.txt: ' + url);

    // Optional short visible copy: only the first paragraph after the H1 in the
    // same introductory section, not navigation, forms, footer or generated claims.
    const tail = html.slice(headingMatch.index + headingMatch[0].length)
      .split(/<h[1-6]\b|<form\b|<\/section>|<\/main>|<footer\b/i, 1)[0];
    const intro = clean(field(tail, /<p\b[^>]*>([\s\S]*?)<\/p>/i));
    const uniqueIntro = intro && intro.length <= 420 && intro.length >= 35 &&
      normalized(intro) !== normalized(description) && normalized(intro) !== normalized(heading) ? intro : '';
    let entry = '- [' + md(title) + '](' + url.replaceAll('(', '%28').replaceAll(')', '%29') + '): ' + md(description);
    if (normalized(heading) !== normalized(title)) entry += ' | ' + md(heading);
    if (uniqueIntro) entry += ' | ' + md(uniqueIntro);
    groups.get(lang).push({ url, entry });
  }
  const home = readFileSync(join(dist, 'llms.txt'), 'utf8');
  const scope = home.split('## Expanded reference', 1)[0].trim();
  const out = [
    scope,
    '',
    '## How to use this expanded reference',
    '',
    'This companion lists all published indexable URLs from the current XML sitemap, grouped by the actual HTML language. Titles, descriptions, headings and optional short introduction excerpts come directly from those rendered pages. Read the linked canonical source for complete context. Commercial, legal, compliance and logistical details require enquiry-specific verification; descriptions are not inventory, offers or commitments.',
    '',
    '- [Short AI information and sourcing overview](' + origin + '/llms.txt)',
    '- [XML sitemap index](' + origin + '/sitemap-index.xml)',
    '',
  ];
  for (const [lang, rows] of groups) {
    if (!rows.length) continue;
    out.push('## ' + labels[lang] + ' (' + lang + ')', '');
    for (const row of rows.sort((a,b) => a.url < b.url ? -1 : a.url > b.url ? 1 : 0)) out.push(row.entry);
    out.push('');
  }
  return { text: out.join('\n').trimEnd() + '\n', count: listed.length, languages: Object.fromEntries([...groups].filter(([,rows]) => rows.length).map(([lang,rows]) => [lang,rows.length])) };
}

export function generateLlmsFull(dist = resolve('dist')) {
  const result = llmsFullFromBuild(dist);
  writeFileSync(join(dist, 'llms-full.txt'), result.text, 'utf8');
  console.log('Generated llms-full.txt from ' + result.count + ' canonical sitemap pages across ' + Object.keys(result.languages).length + ' languages.');
  return result;
}

export function verifyLlmsFull(dist = resolve('dist')) {
  const result = llmsFullFromBuild(dist);
  if (readFileSync(join(dist, 'llms-full.txt'), 'utf8') !== result.text) throw new Error('llms-full.txt differs from deterministic rendered sitemap reference.');
  if (!readFileSync(join(dist, 'llms.txt'), 'utf8').includes(fullUrl)) throw new Error('llms.txt does not reference llms-full.txt.');
  for (const name of ['ard.json', 'ai-catalog.json']) {
    const catalog = JSON.parse(readFileSync(join(dist, '.well-known', name), 'utf8'));
    const entries = catalog.entries.filter(entry => entry.url === fullUrl);
    if (entries.length !== 1 || entries[0].type !== 'text/plain') throw new Error(name + ' missing the text/plain expanded discovery reference.');
  }
  const headers = readFileSync(join(dist, '_headers'), 'utf8');
  if (!/^\/llms-full\.txt\r?\n\s+Content-Type: text\/plain; charset=utf-8/m.test(headers)) throw new Error('Missing llms-full.txt text/plain header.');
  console.log('Expanded AI discovery verified: ' + result.count + ' exact canonical URLs; language counts ' + JSON.stringify(result.languages));
  return result;
}
