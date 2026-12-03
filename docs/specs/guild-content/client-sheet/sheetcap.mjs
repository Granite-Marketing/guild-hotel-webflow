// For the client copy sheet: every section of every page, its screenshot (1440 wide, day) and its text blocks in order.
// Pop-ups are listed after the page sections without a screenshot. Usage: node sheetcap.mjs <out-dir> <path>...
import { chromium } from '@playwright/test'
import fs from 'node:fs'
const [out, ...paths] = process.argv.slice(2)
fs.mkdirSync(`${out}/img`, { recursive: true })
const slug = (p) => (p === '/' ? 'home' : p.slice(1).replaceAll('/', '__'))
const browser = await chromium.launch({ headless: true })
const res = {}
const q = [...paths]
await Promise.all([0, 1, 2].map(async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  for (let p; (p = q.shift()); ) {
    try {
      await page.goto('https://the-guild-hotel-c34e71.webflow.io' + p + '?v=' + Date.now(), { waitUntil: 'load', timeout: 60000 })
      const h = await page.evaluate(() => document.body.scrollHeight)
      for (let y = 0; y < h; y += 500) { await page.evaluate((t) => window.scrollTo(0, t), y); await page.waitForTimeout(120) }
      await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(1200)
      const sections = await page.evaluate(() => {
        const BLOCKS = 'h1,h2,h3,h4,h5,h6,p,li,figcaption,blockquote,label,a,button,[class*="eyebrow"],[class*="tag"],[class*="label"]'
        const kind = (el) => {
          const t = el.tagName.toLowerCase()
          if (/^h[1-6]$/.test(t)) return 'Heading'
          if (t === 'a' || t === 'button') return 'Button / link'
          if (t === 'li') return 'List item'
          if (t === 'figcaption') return 'Caption'
          if (/eyebrow|tag|label/.test(el.className)) return 'Label'
          return 'Text'
        }
        const roots = [...document.querySelectorAll('main.main-wrapper > *, .page-wrapper > footer, .page-wrapper > .footer')]
        const dialogs = [...document.querySelectorAll('[role="dialog"]')].filter((d) => !roots.some((r) => r.contains(d)))
        const out = []
        for (const root of [...roots, ...dialogs]) {
          const isDialog = root.getAttribute('role') === 'dialog'
          const r = root.getBoundingClientRect()
          if (!isDialog && r.height < 2) continue
          const cls = (typeof root.className === 'string' ? root.className : '').split(' ')[0]
          const texts = new Set(); const blocks = []
          for (const el of root.querySelectorAll(BLOCKS)) {
            if (el.closest('.w-condition-invisible, script, style, .w-embed')) continue
            if ([...el.querySelectorAll(BLOCKS)].some((c) => c.textContent.trim())) continue
            const text = el.textContent.replace(/\s+/g, ' ').trim()
            if (!text || text.length < 2 || texts.has(text)) continue
            if (!isDialog && !el.getClientRects().length && !el.closest('[role="dialog"]')) continue
            texts.add(text)
            blocks.push({ kind: kind(el), text, night: el.closest('[data-night-text]')?.getAttribute('data-night-text') || '' })
          }
          const heading = root.querySelector('h1,h2,h3')?.textContent.replace(/\s+/g, ' ').trim() || ''
          out.push({ name: isDialog ? 'pop-up' : cls.replace('section_', '').replace(/-/g, ' '), dialog: isDialog, id: root.id || '', heading, top: r.top + window.scrollY, height: r.height, blocks })
        }
        return out
      })
      fs.mkdirSync(`${out}/img/${slug(p)}`, { recursive: true })
      for (const [i, s] of sections.entries()) {
        if (s.dialog || !s.blocks.length) continue
        s.img = `img/${slug(p)}/${String(i).padStart(2, '0')}.jpg`
        await page.screenshot({ path: `${out}/${s.img}`, type: 'jpeg', quality: 60, fullPage: true, clip: { x: 0, y: s.top, width: 1440, height: Math.min(s.height, 2200) } })
      }
      res[p] = sections
      console.log('ok', p, sections.length)
    } catch (e) { console.log('fail', p, e.message) }
  }
}))
fs.writeFileSync(`${out}/sections.json`, JSON.stringify(res))
await browser.close()
