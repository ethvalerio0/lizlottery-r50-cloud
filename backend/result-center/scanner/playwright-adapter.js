'use strict';

const { assertPublicHttpUrl } = require('./url-safety');

function capability() {
  try {
    require.resolve('playwright');
    return { available: true, reason: null };
  } catch {
    return {
      available: false,
      reason: 'Playwright no está instalado en este despliegue. El escáner continuará con JSON, HTML, JSON incrustado y APIs/XHR detectables.'
    };
  }
}

async function tryApplyDateControl(page, requestedDate) {
  if (!requestedDate) return false;
  const selectors=[
    'input[type="date"]',
    'input[name*="date" i]',
    'input[name*="fecha" i]',
    'input[id*="date" i]',
    'input[id*="fecha" i]'
  ];
  for(const selector of selectors){
    const loc=page.locator(selector).first();
    try{
      if(await loc.count()===0||!(await loc.isVisible()))continue;
      await loc.fill(requestedDate);
      await loc.dispatchEvent('input');
      await loc.dispatchEvent('change');
      const form=loc.locator('xpath=ancestor::form[1]');
      if(await form.count()){
        const method=String(await form.getAttribute('method')||'GET').toUpperCase();
        if(method==='GET'){
          const submit=form.locator('button[type="submit"],input[type="submit"]').first();
          if(await submit.count()&&await submit.isVisible())await submit.click();
          else await loc.press('Enter').catch(()=>{});
          await page.waitForLoadState('networkidle',{timeout:5000}).catch(()=>{});
        }
      }
      return true;
    }catch{}
  }
  return false;
}

async function scanWithPlaywright(url, options = {}) {
  const cap = capability();
  if (!cap.available) return { ok: false, unavailable: true, ...cap, candidates: [], responses: 0 };

  await assertPublicHttpUrl(url, options);

  const { chromium } = require('playwright');
  let browser;
  const bodies = [];
  const approvedHosts = new Set();

  async function assertBrowserUrl(value) {
    let parsed;
    try { parsed = new URL(String(value || '')); } catch { throw new Error('BROWSER_URL_INVALID'); }
    if (['data:', 'blob:', 'about:'].includes(parsed.protocol)) return true;
    if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('BROWSER_PROTOCOL_BLOCKED');
    const hostKey = `${parsed.protocol}//${parsed.hostname}:${parsed.port || ''}`;
    if (approvedHosts.has(hostKey)) return true;
    await assertPublicHttpUrl(parsed.toString(), options);
    approvedHosts.add(hostKey);
    return true;
  }

  try {
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    await page.route('**/*', async route => {
      const request = route.request();
      try {
        await assertBrowserUrl(request.url());
        const type = request.resourceType();
        if (['image', 'media', 'font'].includes(type)) return route.abort('blockedbyclient');
        return route.continue();
      } catch {
        return route.abort('blockedbyclient');
      }
    });

    page.on('response', async response => {
      const type = response.request().resourceType();
      if (!['xhr', 'fetch'].includes(type)) return;
      if (bodies.length >= 40) return;
      try {
        await assertBrowserUrl(response.url());
        const ct = String(response.headers()['content-type'] || '');
        if (!ct.includes('json') && !ct.includes('text')) return;
        const text = await response.text();
        bodies.push({ url: response.url(), contentType: ct, text: text.slice(0, 2_000_000) });
      } catch {}
    });

    await page.goto(url, { waitUntil: 'networkidle', timeout: Number(options.timeoutMs || 15000) });
    await assertBrowserUrl(page.url());
    const dateControlApplied=await tryApplyDateControl(page,options.requestedDate||options.date||'');
    await assertBrowserUrl(page.url());
    const html = await page.content();
    return { ok: true, available: true, html, bodies, responses: bodies.length, finalUrl: page.url(), dateControlApplied };
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}

module.exports = { capability, scanWithPlaywright, tryApplyDateControl };
