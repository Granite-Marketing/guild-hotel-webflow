// Client copy sheet capture v2: per page, each section with its own title, its screenshot, and its copy split into
// item groups (slides, cards, list items). UI controls (counters, form fields, filters, back links) are left out.
// Usage: node sheetcap2.mjs <out-dir> <path>...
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
        const BLOCKS = 'h1,h2,h3,h4,h5,h6,p,li,figcaption,blockquote,a,button,[class*="eyebrow"],[class*="tag"],[class*="label"],[class*="caption"]'
        const GROUP = '.w-dyn-item, .swiper-slide, [role="listitem"], [class*="_item"], [class*="_card"], [class*="_slide"], [class*="_option"]'
        const SKIP = 'form label, form input, form select, form textarea, nav, [data-category-tab], [data-category-tabs], [fs-cmsfilter-field], [class*="_filter"], [class*="_pagination"], .swiper-pagination, [class*="_counter"], [class*="_progress"], [data-modal-close], .swiper-button-prev, .swiper-button-next, [class*="_nav"], [class*="_arrow"], script, style, .w-embed, .w-condition-invisible'
        const UI = /^(\d+\s*\/\s*\d+|\d{1,2}|back|close|prev|previous|next|menu|view more|load more|read more|show more|all)$/i
        const kind = (el) => {
          const t = el.tagName.toLowerCase()
          if (/^h[1-6]$/.test(t)) return 'Heading'
          if (t === 'a' || t === 'button') return 'Button'
          if (t === 'li') return 'List item'
          if (t === 'figcaption' || /caption/.test(el.className)) return 'Caption'
          if (/eyebrow|tag|label/.test(el.className)) return 'Label'
          return 'Text'
        }
        const groupKind = (g) => g.matches('.swiper-slide, [class*="_slide"]') ? 'Slide' : g.matches('.w-dyn-item') ? 'Item' : g.matches('[class*="_option"]') ? 'Option' : 'Card'
        const roots = [...document.querySelectorAll('main.main-wrapper > *, .page-wrapper > footer, .page-wrapper > .footer')]
        const dialogs = [...document.querySelectorAll('[role="dialog"]')].filter((d) => !roots.some((r) => r.contains(d)))
        const out = []
        for (const root of [...roots, ...dialogs]) {
          const isDialog = root.getAttribute('role') === 'dialog'
          const r = root.getBoundingClientRect()
          if (!isDialog && r.height < 2) continue
          // An item is the highest group-like ancestor that sits in a run of similar siblings (a slide among slides, a card among cards).
          const isItem = (g) => g.matches('.w-dyn-item') || [...(g.parentElement?.children || [])].filter((c) => c !== g && c.matches(GROUP) && c.className.split(' ')[0] === g.className.split(' ')[0]).length > 0
          const outerGroup = (el) => { let g = el.closest(GROUP), top = null; while (g && root.contains(g) && g !== root) { if (isItem(g)) top = g; g = g.parentElement?.closest(GROUP) } return top }
          // The section's own title: the first heading that is not inside an item, slide or card.
          const own = [...root.querySelectorAll('h1,h2,h3,h4,[class*="eyebrow"]')].find((h) => !outerGroup(h) && h.textContent.trim())
          const groups = new Map(); const texts = new Set(); const blocks = []
          for (const el of root.querySelectorAll(BLOCKS)) {
            if (el.closest(SKIP)) continue
            if ([...el.querySelectorAll(BLOCKS)].some((c) => c.textContent.trim())) continue
            let text = el.textContent.replace(/\s+/g, ' ').trim()
            const half = text.length / 2
            if (text.length % 2 === 0 && text.slice(0, half) === text.slice(half)) text = text.slice(0, half)
            if (!text || text.length < 2 || UI.test(text) || text.startsWith('{') || text.startsWith('[')) continue
            const shown = el.getClientRects().length || [...el.children].some((c) => c.getClientRects().length) // display: contents headings have no box of their own
            if (!isDialog && !shown && !el.closest('[role="dialog"]')) continue
            const g = outerGroup(el)
            const key = (g ? [...groups.keys()].indexOf(g) : -1)
            if (g && key === -1) groups.set(g, groups.size)
            const gi = g ? groups.get(g) : null
            const dedupe = `${gi}|${text}`
            if (texts.has(dedupe)) continue
            texts.add(dedupe)
            blocks.push({ kind: kind(el), text, night: el.closest('[data-night-text]')?.getAttribute('data-night-text') || '', group: gi, groupKind: g ? groupKind(g) : null, cms: !!el.closest('.w-dyn-item'), href: el.closest('a')?.getAttribute('href') || '' })
          }
          out.push({ title: own ? own.textContent.replace(/\s+/g, ' ').trim() : '', cls: (typeof root.className === 'string' ? root.className : '').split(' ')[0], dialog: isDialog, id: root.id || '', top: r.top + window.scrollY, height: r.height, blocks })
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
