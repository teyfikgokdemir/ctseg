import { gscLegacyRedirects } from '../src/data/gsc-legacy-redirects.mjs';

import { hebrewHubSuspended, hebrewHubDestination, isHebrewPath } from '../src/data/hebrew-hub-status.mjs';

// Exact approved overview decisions; check:migration verifies every entry against docs/migrations.
const overviewTargets = new Map([
  ["/tr/hizmetler/", "/tr/solutions/"],
  ["/tr/pazarlar/", "/tr/global-markets/"],
  ["/en/services/", "/en/solutions/"],
  ["/en/markets/", "/en/global-markets/"],
  ["/de/dienstleistungen/", "/de/solutions/"],
  ["/de/maerkte/", "/de/global-markets/"],
  ["/it/servizi/", "/it/solutions/"],
  ["/it/mercati/", "/it/global-markets/"],
  ["/ru/uslugi/", "/ru/solutions/"],
  ["/ru/rynki/", "/ru/global-markets/"],
  ["/fa/services/", "/fa/solutions/"],
  ["/fa/markets/", "/fa/global-markets/"],
  ["/zh/services/", "/zh/solutions/"],
  ["/zh/markets/", "/zh/global-markets/"],
  ["/vi/services/", "/vi/solutions/"],
  ["/vi/markets/", "/vi/global-markets/"],
  ["/uk/posluhy/", "/uk/solutions/"],
  ["/uk/rynky/", "/uk/global-markets/"],
  ["/ro/servicii/", "/ro/solutions/"],
  ["/ro/piete/", "/ro/global-markets/"],
  ["/bg/uslugi/", "/bg/solutions/"],
  ["/bg/pazari/", "/bg/global-markets/"],
  ["/ar/services/", "/ar/solutions/"],
  ["/ar/markets/", "/ar/global-markets/"],
  ["/he/שירותים/", "/he/solutions/"],
  ["/he/שווקים/", "/he/global-markets/"],
]);

// Retired commercial portfolio, with no equivalent replacement offering.
// Pages _redirects does not support 410; return the HTTP status at the edge.
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const pathname = url.pathname;
  // Explicitly precede all permanent legacy/retired rules for the paused locale.
  if (hebrewHubSuspended && isHebrewPath(pathname) && ['GET','HEAD'].includes(context.request.method)) {
    return new Response(null, {
      status: 302,
      headers: { Location: hebrewHubDestination, 'Cache-Control': 'no-store' }
    });
  }
  if (/^\/(?:[a-z]{2}\/)?glass(?:\/|$)/i.test(pathname)) {
    return new Response(context.request.method === 'HEAD' ? null : '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex"><title>Offering retired | CTSEG</title><main><h1>This offering has been retired</h1><p>CTSEG no longer offers commercial glass sourcing.</p><a href="/en/global-markets/">Explore current industries</a></main></html>', {
      status: 410,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex', 'Cache-Control': 'public, max-age=3600' }
    });
  }
  // Pages asset redirects do not cover every slashless request handled by a
  // Function. Apply only the approved equivalent overview migrations here.
  let decodedPath;
  try { decodedPath = decodeURI(pathname); } catch { return context.next(); }
  const overviewTarget = overviewTargets.get(decodedPath.endsWith('/') ? decodedPath : `${decodedPath}/`);
  if (overviewTarget) {
    return new Response(null, {status:301,headers:{Location:`${overviewTarget}${url.search}`}});
  }
  // Match exact moved HTML routes only; leave API and non-navigation methods alone.
  if (context.request.method === 'GET' || context.request.method === 'HEAD') {
    const canonicalPath = decodedPath.endsWith('/') ? decodedPath : `${decodedPath}/`;
    const legacyTarget = gscLegacyRedirects.get(canonicalPath);
    if (legacyTarget) {
      return new Response(null, { status:301, headers:{ Location:`${legacyTarget}${url.search}` } });
    }
  }
  return context.next();
}
