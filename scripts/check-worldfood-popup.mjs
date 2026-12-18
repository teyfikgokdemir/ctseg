import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const base = process.argv[2] || 'http://127.0.0.1:4817';
const before = new Date('2026-12-31T20:59:00.000Z');
const cutoff = new Date('2026-12-31T21:00:00.000Z');
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox'],
});

async function pageAt(path, date, viewport, consent = 'rejected') {
  const context = await browser.newContext({ viewport });
  if (consent) await context.addInitScript(v => localStorage.setItem('ctseg-consent-v2', v), consent);
  // Do not depend on third-party scripts or traffic for this first-party UI.
  await context.route('**/*', route => new URL(route.request().url()).origin === new URL(base).origin ? route.continue() : route.abort());
  const page = await context.newPage();
  await page.clock.install({ time: date });
  const response = await page.goto(new URL(path, base).href, { waitUntil: 'domcontentloaded' });
  assert.equal(response.status(), 200);
  return { context, page, popup: page.locator('[data-worldfood-popup]') };
}

try {
  for (const [path, viewport, title] of [
    ['/', { width: 390, height: 844 }, 'CTSEG, WorldFood İstanbul’u Ziyaret Etti'],
    ['/en/', { width: 1440, height: 900 }, 'CTSEG Visited WorldFood Istanbul'],
  ]) {
    const { context, page, popup } = await pageAt(path, before, viewport);
    await popup.waitFor({ state: 'visible', timeout: 5000 });
    assert.equal(await popup.locator('h2').textContent(), title);
    await popup.locator('img').evaluate(img => img.decode());
    assert.equal(await popup.locator('img').evaluate(img => img.naturalWidth > 500), true);
    const rect = await popup.boundingBox();
    assert(rect.x >= 0 && rect.y >= 0 && rect.x + rect.width <= viewport.width && rect.y + rect.height <= viewport.height);
    if (path === '/') await popup.locator('button').click();
    else await page.keyboard.press('Escape');
    await popup.waitFor({ state: 'hidden' });
    const languageToggle = page.locator(path === '/' ? '[data-menu-toggle]' : '[data-language-toggle]');
    await languageToggle.click();
    assert.equal(await languageToggle.getAttribute('aria-expanded'), 'true', 'Underlying navigation works after dismissal');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.clock.runFor(2200);
    assert.equal(await popup.isVisible(), false);
    await context.close();
  }

  {
    const { context, page, popup } = await pageAt('/', before, { width: 390, height: 844 }, '');
    await page.locator('[data-cookie-consent]').waitFor({ state: 'visible' });
    await page.clock.runFor(2200);
    assert.equal(await popup.isVisible(), false);
    await page.locator('[data-cookie-reject]').click();
    await popup.waitFor({ state: 'visible', timeout: 5000 });
    await page.clock.runFor(59000);
    assert.equal(await popup.isVisible(), false, 'An open popup must close at expiry');
    await context.close();
  }

  {
    const { context, page, popup } = await pageAt('/', cutoff, { width: 390, height: 844 });
    await page.clock.runFor(2200);
    assert.equal(await popup.isVisible(), false, 'The popup must stay closed at expiry');
    assert.equal(await popup.locator('img').count(), 0, 'The photo must not be inserted or fetched after expiry');
    await context.close();
  }

  for (const path of ['/tr/hakkimizda/', '/404.html']) {
    const { context, popup } = await pageAt(path, before, { width: 390, height: 844 });
    assert.equal(await popup.count(), 0, 'The popup must only mount on indexed homepages');
    await context.close();
  }
  console.log('WorldFood popup tests passed: mobile/desktop, TR/EN, photo, close/Escape, once per session, cookie priority, exact deadline, homepage only.');
} finally {
  await browser.close();
}
