import { chromium } from '@playwright/test'
const bundle = process.argv[2]
const b = await chromium.launch()
for (const w of [390, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } })
  await p.route(/cdn\.jsdelivr\.net\/gh\/Granite-Marketing\/guild-hotel-webflow@[^/]+\/dist\/index\.js/, (r) => r.fulfill({ path: bundle, contentType: 'application/javascript' }))
  for (const path of ['/press', '/contact', '/guidelines', '/legal-corporate/legal']) {
    await p.goto('https://the-guild-hotel-c34e71.webflow.io' + path, { waitUntil: 'load' })
    await p.waitForTimeout(2500)
    const r = await p.evaluate(() => ({
      links: [...document.querySelectorAll('a[href^="mailto:"]')].map((a) => {
        const s = getComputedStyle(a); const rect = a.getBoundingClientRect()
        return [a.textContent.trim(), a.getAttribute('href'), s.display, s.visibility, rect.width > 0, a.closest('[data-nav]') ? 'nav' : 'content']
      }),
      plain: [...document.body.innerText.matchAll(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi)].map((m) => m[0]),
    }))
    console.log(w, path, JSON.stringify(r))
  }
}
await b.close()
