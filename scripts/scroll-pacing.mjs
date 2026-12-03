// Headless scroll pacing check (docs/solutions/integration-issues/scroll-shake-mid-scroll-freezes-2026-12-03.md).
// Mouse-wheel notches at 60Hz and 1x pixel density (an office monitor). Lenis eases each notch out geometrically,
// so the ratio between consecutive frame steps should be constant; its spread is the judder. Also prints the
// frame times Lenis was given (they should be one refresh, 16.7ms, apart).
// Usage: node scripts/scroll-pacing.mjs [bundle or -] [dpr] [path]; V=1 prints the per-frame steps.
import { chromium } from '@playwright/test'
import { readFileSync } from 'node:fs'
const [bundle, dpr = '1', path = '/rooms/guild-corner-loft-suite'] = process.argv.slice(2)
const b = await chromium.launch({ headless: true })
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: +dpr })
const p = await ctx.newPage()
if (bundle && bundle !== '-') await p.route(/guild-hotel-webflow@[^/]+\/dist\/index\.js/, (r) => r.fulfill({ body: readFileSync(bundle), contentType: 'application/javascript' }))
await p.addInitScript(() => {
  window.__s = []; window.__on = false
  const h = setInterval(() => { if (!window.Lenis) return; clearInterval(h); const L = window.Lenis; window.Lenis = class extends L { constructor(o) { super(o); const raf = this.raf; this.raf = (t) => { const r = raf(t); if (window.__on) window.__s.push([t, this.animatedScroll, scrollY, performance.now()]); return r } } } }, 0)
  const loop = (t) => { if (window.__on) (window.__v ||= []).push(t); requestAnimationFrame(loop) }; requestAnimationFrame(loop)
})
await p.goto('https://the-guild-hotel-c34e71.webflow.io' + path, { waitUntil: 'load' })
await p.waitForTimeout(2500)
await p.mouse.move(700, 400)
await p.evaluate(() => (window.__on = true))
// mouse wheel: discrete 100px notches every 100ms
for (let i = 0; i < 12; i++) { await p.mouse.wheel(0, 100); await p.waitForTimeout(100) }
await p.waitForTimeout(800)
const { s, v } = await p.evaluate(() => ({ s: window.__s, v: window.__v }))
const vs = v.slice(1).map((t, i) => t - v[i])
const dts = s.slice(1).map((x, i) => x[0] - s[i][0])
const dAnim = s.slice(1).map((x, i) => x[1] - s[i][1])
const dY = s.slice(1).map((x, i) => x[2] - s[i][2])
// smoothness: second difference of on-screen position (px/frame change), ideal is a smooth curve
const jerk = (d) => d.slice(1).map((x, i) => Math.abs(x - d[i]))
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length
const sd = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((x) => (x - m) ** 2))) }
console.log(JSON.stringify({ dpr, vsyncSd: +sd(vs).toFixed(2), lenisDtSd: +sd(dts).toFixed(2), lenisDtRange: [Math.min(...dts).toFixed(1), Math.max(...dts).toFixed(1)], meanJerkAnimated: +mean(jerk(dAnim)).toFixed(2), meanJerkScreen: +mean(jerk(dY)).toFixed(2), sign: dY.filter((x) => x < 0).length }))
const ratios = dAnim.slice(1).map((x, i) => x / dAnim[i]).filter((r, i) => dAnim[i] > 2 && r > 0.5 && r < 1)
console.log('decay-ratio spread (sd, lower = steadier):', +sd(ratios).toFixed(4), 'n', ratios.length)
if (process.env.V) console.log('screen deltas:', dY.slice(0, 60).map((x) => x.toFixed(1)).join(' '))
if (process.env.V) console.log('lenis dt:', dts.slice(0, 40).map((x) => x.toFixed(1)).join(' '))
await b.close()
