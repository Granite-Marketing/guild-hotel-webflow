/**
 * Start when ready (NEW-02)
 *
 * Runs the bundle's start-up once, as soon as Webflow.js, GSAP, ScrollTrigger
 * and SplitText have all run on a parsed page.
 *
 * `Webflow.push` alone is about 1.1s late on the live site: the consent tool
 * (Usercentrics autoblocker) holds Webflow's own scripts, puts them back one by
 * one, then waits a fixed second before it lets jQuery report the page ready.
 * Every script it puts back is a DOM change, so an observer sees the moment the
 * last library is in. Nothing the tool blocks is touched or released early.
 *
 * `Webflow.push` stays as the other way in: without the tool, or if it changes,
 * start-up happens exactly as before.
 */
const librariesReady = () =>
  document.readyState !== 'loading' &&
  Boolean(window.Webflow?.require) &&
  ['gsap', 'ScrollTrigger', 'SplitText'].every((library) => library in window)

export const startWhenReady = (start: () => void) => {
  let started = false
  const run = () => {
    if (started) return
    started = true
    observer.disconnect()
    start()
  }
  const observer = new MutationObserver(() => librariesReady() && run())
  observer.observe(document.documentElement, { childList: true, subtree: true })

  window.Webflow ||= [] as unknown as WebflowQueue
  window.Webflow.push(run)
}
