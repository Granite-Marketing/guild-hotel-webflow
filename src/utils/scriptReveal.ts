/**
 * Script Reveal (animation feedback, Trello "Script Reveal")
 *
 * Handwritten script headings (Morello Pen) write themselves in when they
 * scroll into view: each line is uncovered left to right, like a pen stroke,
 * one line after another. Found by computed font, so new script headings
 * need nothing in the Designer. Each gets [data-script-reveal], which
 * lineMaskReveal skips so a tagged container does not mask it twice.
 * Headings inside modules that run their own reveal (enlarge snap panels,
 * history landmark), the nav and dialogs are left alone; an enlarge snap
 * section's own header (tab-pills-intro) still draws in.
 *
 * The hidden state is never set here: this file runs seconds after the first
 * paint, so hiding from here made the finished heading flash. The CSS in
 * docs/reference/site-head/reveal-prehide.css hides the headings from the first
 * paint until .reveal-ready and clips the split lines. SplitText splits at once,
 * before .reveal-ready, and again in one go when a late font lands, so there is
 * no gap. A heading a visitor can already read is left as it is.
 */

import { trackSplit } from '$utils/splitRegistry'

const SCRIPT_FONT = 'morello'
const SKIP = '[data-scroll-enlarge-snap-content], [data-history-collapse], [role="dialog"], .nav_component, .w-nav, .swiper'
// Negative insets leave room for swashes that reach past the line box. The bottom
// inset is deeper (60%) than the top: the g of "the neighborhood" hangs about 0.55em
// below a one-line-height box, and 30% clipped its tip at 390 (N13, Omar 2026-11-28).
// The hidden start shape is in reveal-prehide.css.
const SHOWN = 'inset(-30% -10% -60% -10%)'

export const isScript = (element: HTMLElement) =>
  getComputedStyle(element).fontFamily.toLowerCase().includes(SCRIPT_FONT)

const scriptHeadings = () =>
  Array.from(document.querySelectorAll<HTMLElement>('h1, h2, h3, h4, h5, h6, p')).filter(
    (element) => isScript(element) && !element.closest(SKIP),
  )

const alreadyRead = new WeakSet<HTMLElement>()

/**
 * Remembers the headings on screen that the CSS no longer hides (its 3s fail-safe has run), so scriptReveal leaves
 * them alone. Runs first of all modules: later ones make the page longer and push the heading off screen.
 */
export const keepReadHeadings = () => {
  scriptHeadings().forEach((heading) => {
    const { top, bottom } = heading.getBoundingClientRect()
    if (bottom > 0 && top < window.innerHeight && getComputedStyle(heading).opacity !== '0') alreadyRead.add(heading)
  })
}

export const scriptReveal = () => {
  const headings = scriptHeadings()
  if (!headings.length) return
  headings.forEach((heading) => (heading.dataset.scriptReveal = ''))
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  headings.filter((heading) => !alreadyRead.has(heading)).forEach((heading) => {
    trackSplit(heading, {
      type: 'lines',
      linesClass: 'script-line',
      autoSplit: true,
      onSplit: (self) =>
        gsap.to(self.lines, {
          clipPath: SHOWN,
          // Script Reveal card (2026-11-12): slower and eased; plays on enter, reverses when scrolled back above.
          duration: 2,
          ease: 'power2.out',
          stagger: 0.5,
          scrollTrigger: { trigger: heading, start: 'top 85%', toggleActions: 'play none none reverse' },
        }),
    })
  })
}
