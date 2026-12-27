import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { generateLlmsFull } from './generate-llms-full.mjs';

import { gscLegacyRedirects } from '../src/data/gsc-legacy-redirects.mjs';

import { hebrewHubSuspended, hebrewHubDestination, isHebrewPath } from '../src/data/hebrew-hub-status.mjs';

const dist = resolve('dist');
const redirectsFile = join(dist, '_redirects');
if (!existsSync(dist) || !existsSync(redirectsFile)) {
  throw new Error('dist output or dist/_redirects is missing');
}

const walk = (dir) => readdirSync(dir, { withFileTypes:true }).flatMap((entry) =>
  entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]
);

// A retired URL must never ship as a static 200 page (which could bypass the
// edge retirement response on a preview/static host). Fail rather than editing
// generated page content or silently deleting URLs from a generated sitemap.
const retiredPortfolioRoutes = JSON.parse(readFileSync(resolve('docs/migrations/2026-11-08-retired-glass-routes.json'), 'utf8'));
for (const route of retiredPortfolioRoutes) {
  if (existsSync(join(dist, route, 'index.html'))) throw new Error(`Retired portfolio route emitted: ${route}`);
}

if (hebrewHubSuspended) {
  // Keep Hebrew source files intact; do not publish any paused content as static HTML.
  rmSync(join(dist, 'he'), { recursive: true, force: true });
  for (const name of ['llms.txt', 'ai-fact-sheet.md', 'ai-fact-sheet.txt']) {
    const path = join(dist, name);
    writeFileSync(path, readFileSync(path, 'utf8').split(/\r?\n/).filter(line => !line.includes('https://ctseg.com.tr/he/')).join('\n'));
  }
}
const legacyRules = [...gscLegacyRedirects].filter(([source]) => !hebrewHubSuspended || !isHebrewPath(source)).map(([source,target]) => `${source} ${target} 301`);
const publishedRedirects = readFileSync(redirectsFile, 'utf8').trimEnd().split(/\r?\n/)
  .filter(line => !hebrewHubSuspended || !isHebrewPath(line.trim().split(/\s+/)[0])).join('\n');
const temporaryRedirects = hebrewHubSuspended
  ? `/he ${hebrewHubDestination} 302\n/he/ ${hebrewHubDestination} 302\n/he/* ${hebrewHubDestination} 302\n\n` : '';
const original = `${temporaryRedirects}${publishedRedirects}\n\n# Verified exact same-language Search Console migrations\n${legacyRules.join('\n')}`;
const configuredSources = new Set(
  original.split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => line.split(/\s+/)[0])
);

const legacySlashlessRedirects = original.split(/\r?\n/)
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith('#'))
  .map((line) => line.split(/\s+/))
  .filter(([source,target,status]) => source?.endsWith('/') && source !== '/' && !source.includes('*') && target && status === '301')
  .map(([source,target]) => [source.slice(0,-1),target])
  .filter(([source]) => source && !configuredSources.has(source))
  .map(([source,target]) => `${source} ${target} 301`);

const slashRedirects = walk(dist)
  .filter((file) => file.endsWith(`${join('', 'index.html')}`))
  .map((file) => relative(dist, file).replaceAll('\\','/').replace(/\/index\.html$/, ''))
  .filter((route) => route && route !== 'index.html' && !route.startsWith('404'))
  .map((route) => `/${route}`)
  .filter((source) => !configuredSources.has(source))
  .sort((a,b) => a.localeCompare(b,'en'))
  .map((source) => `${source} ${source}/ 301`);

const output = `${original}\n\n# Slashless companions for explicit legacy routes\n${legacySlashlessRedirects.join('\n')}\n\n# Canonical trailing-slash redirects generated from public build routes\n${slashRedirects.join('\n')}\n`;
writeFileSync(redirectsFile, output, 'utf8');
console.log(`Added ${legacySlashlessRedirects.length} legacy slashless redirects and ${slashRedirects.length} deterministic canonical trailing-slash redirects to dist/_redirects.`);

// Expanded AI discovery uses the same generated, indexable sitemap and rendered pages.
generateLlmsFull(dist);
