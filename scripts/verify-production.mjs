import { hebrewHubSuspended, isHebrewPath } from '../src/data/hebrew-hub-status.mjs';
const redirectChecks = [
  ...(hebrewHubSuspended ? ['/he', '/he/', '/he/industries/food/', '/he/%D7%A9%D7%99%D7%A8%D7%95%D7%AA%D7%99%D7%9D/'].map(path => ({
    url: 'https://ctseg.com.tr' + path, expected: 'https://ctseg.com.tr/en/', status:302, label:'Suspended Hebrew ' + path,
  })) : []),
  {
    url: 'https://ctseg.com.tr/medical/reflex-disposable-gloves/',
    expected: 'https://ctseg.com.tr/tr/industries/',
    label: 'retired REFLEX redirect',
  },
  {
    url: 'https://ctseg.com.tr/en/medical/reflex-disposable-gloves/',
    expected: 'https://ctseg.com.tr/en/industries/',
    label: 'retired English REFLEX redirect',
  },
  {
    url: 'https://ctseg.com.tr/en/terms/',
    expected: 'https://ctseg.com.tr/en/terms-of-use/',
    label: 'legacy English terms redirect',
  },
];

const pageChecks = [
  {
    url: 'https://ctseg.com.tr/',
    label: 'Turkish hub',
    verify: (response, body) =>
      response.ok &&
      body.includes('<html lang="tr"') &&
      body.includes('https://ctseg.com.tr/en/') &&
      body.includes('hreflang="fa"') &&
      body.includes('hreflang="he"') === !hebrewHubSuspended &&
      !/reflex/i.test(body),
  },
  {
    url: 'https://ctseg.com.tr/fa/',
    label: 'Persian hub',
    verify: (response, body) =>
      response.ok &&
      body.includes('<html lang="fa" dir="rtl"') &&
      body.includes('hreflang="tr"') &&
      body.includes('hreflang="en"') &&
      body.includes('/fa/privacy/') &&
      !/reflex/i.test(body),
  },
  {
    url: 'https://ctseg.com.tr/ru/',
    label: 'Russian hub',
    verify: (response, body) =>
      response.ok &&
      body.includes('<html lang="ru" dir="ltr"') &&
      /[А-Яа-яЁё]/.test(body) &&
      body.includes('КОМПЛАЕНС') &&
      !body.includes('Accueil'),
  },
  {
    url: 'https://ctseg.com.tr/zh/',
    label: 'Chinese market-entry hub',
    verify: (response, body) =>
      response.ok &&
      body.includes('<html lang="zh-CN"') &&
      body.includes('hreflang="vi"') &&
      body.includes('hreflang="uk"') &&
      !/reflex/i.test(body),
  },
  {
    url: 'https://ctseg.com.tr/vi/',
    label: 'Vietnam market-entry hub',
    verify: (response, body) =>
      response.ok &&
      body.includes('<html lang="vi-VN"') &&
      body.includes('hreflang="zh"') &&
      body.includes('hreflang="ro"') &&
      !/reflex/i.test(body),
  },
  {
    url: 'https://ctseg.com.tr/he/',
    label: 'Hebrew Israel-Türkiye hub',
    verify: (response, body) =>
      response.ok &&
      body.includes('<html lang="he-IL" dir="rtl"') &&
      body.includes('hreflang="he"') &&
      body.includes('/images/flags/il.svg') &&
      body.includes('ישראל ⇄ טורקיה') &&
      body.includes('RFQ') &&
      body.includes('כשרות') &&
      body.includes('data-trade-marquee') &&
      !/reflex/i.test(body),
  },
  {
    url: 'https://ctseg.com.tr/ar/',
    label: 'Arabic full-site hub',
    verify: (response, body) =>
      response.ok &&
      body.includes('<html lang="ar-SA" dir="rtl"') &&
      body.includes('hreflang="ar"') &&
      body.includes('/images/flags/sa.svg') &&
      body.includes('التوريد الاستراتيجي') &&
      body.includes('/ar/services/') &&
      body.includes('/ar/trade-products/') &&
      body.includes('/ar/insights/') &&
      !/reflex/i.test(body),
  },
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

for (const check of redirectChecks) {
  let passed = false;
  let last = '';
  for (let attempt = 1; attempt <= 20; attempt++) {
    try {
      const response = await fetch(check.url, {
        redirect: 'manual',
        headers: { 'user-agent': 'CTSEG-Production-QA/2.0', 'cache-control': 'no-cache' },
      });
      const location = response.headers.get('location');
      last = `status=${response.status} location=${location}`;
      const absolute = location ? new URL(location, check.url).toString() : '';
      if ((check.status ? response.status === check.status : [301, 302, 307, 308].includes(response.status)) && absolute === check.expected) {
        console.log(`PASS: ${check.label} (attempt ${attempt})`);
        passed = true;
        break;
      }
    } catch (error) {
      last = String(error);
    }
    await wait(15000);
  }
  if (!passed) throw new Error(`Production verification failed: ${check.label}. Last response: ${last}`);
}

for (const check of pageChecks) {
  if (hebrewHubSuspended && isHebrewPath(new URL(check.url).pathname)) continue;
  let passed = false;
  let last = '';
  for (let attempt = 1; attempt <= 20; attempt++) {
    try {
      const response = await fetch(check.url, {
        redirect: 'follow',
        headers: { 'user-agent': 'CTSEG-Production-QA/2.0', 'cache-control': 'no-cache' },
      });
      const body = await response.text();
      last = `status=${response.status} url=${response.url} body=${body.slice(0,180).replace(/\s+/g,' ')}`;
      if (check.verify(response, body)) {
        console.log(`PASS: ${check.label} (attempt ${attempt})`);
        passed = true;
        break;
      }
    } catch (error) {
      last = String(error);
    }
    await wait(15000);
  }
  if (!passed) throw new Error(`Production verification failed: ${check.label}. Last response: ${last}`);
}

{
  const response = await fetch('https://ctseg.com.tr/api/contact', {
    method: 'GET',
    headers: { 'user-agent': 'CTSEG-Production-QA/2.0', origin: 'https://ctseg.com.tr' },
  });
  if (response.status !== 405) throw new Error(`Production verification failed: contact API GET contract. status=${response.status}`);
  console.log('PASS: contact API method contract');
}

{
  const response = await fetch('https://ctseg.com.tr/robots.txt', { headers: { 'user-agent':'CTSEG-Production-QA/2.0', 'cache-control':'no-cache' } });
  const body = await response.text();
  if (!response.ok || !body.includes('Sitemap: https://ctseg.com.tr/sitemap-index.xml') || !body.includes('OAI-SearchBot') || !body.includes('GPTBot')) {
    throw new Error(`Production verification failed: robots/AI crawler discovery. status=${response.status}`);
  }
  console.log('PASS: robots and AI crawler discovery');
}

{
  const response = await fetch('https://ctseg.com.tr/llms.txt', { headers: { 'user-agent':'CTSEG-Production-QA/2.0', 'cache-control':'no-cache' } });
  const body = await response.text();
  if (!response.ok || !body.includes('https://ctseg.com.tr/ar/') || !body.includes('Global Sourcing and Trade Development')) {
    throw new Error(`Production verification failed: llms discovery file. status=${response.status}`);
  }
  console.log('PASS: llms discovery file');
}

{
  const response = await fetch('https://ctseg.com.tr/sitemap-index.xml', { headers: { 'user-agent':'CTSEG-Production-QA/2.0', 'cache-control':'no-cache' } });
  const body = await response.text();
  if (!response.ok || !body.includes('<sitemapindex') || !body.includes('sitemap-0.xml')) {
    throw new Error(`Production verification failed: sitemap index. status=${response.status}`);
  }
  console.log('PASS: sitemap index');
}

{
  const response = await fetch('https://ctseg.com.tr/api/contact', {
    method: 'POST',
    headers: {
      'user-agent': 'CTSEG-Production-QA/2.0',
      origin: 'https://ctseg.com.tr',
      'content-type': 'application/json',
    },
    body: 'null',
  });
  if (response.status !== 400) throw new Error(`Production verification failed: contact API payload contract. status=${response.status}`);
  console.log('PASS: contact API null-payload validation');
}
