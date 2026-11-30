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
 */

import { trackSplit } from '$utils/splitRegistry'

const SCRIPT_FONT = 'morello'
const SKIP = '[data-scroll-enlarge-snap-content], [data-history-collapse], [role="dialog"], .nav_component, .w-nav, .swiper'
// Negative insets leave room for swashes that reach past the line box. The bottom
// inset is deeper (60%) than the top: the g of "the neighborhood" hangs about 0.55em
// below a one-line-height box, and 30% clipped its tip at 390 (N13, Omar 2026-11-28).
// Right inset 110% meets the -10% left inset, so nothing (not even a left swash) shows before the draw.
const HIDDEN = 'inset(-30% 110% -60% -10%)'
const SHOWN = 'inset(-30% -10% -60% -10%)'

export const isScript = (element: HTMLElement) =>
  getComputedStyle(element).fontFamily.toLowerCase().includes(SCRIPT_FONT)

export const scriptReveal = () => {
  const headings = Array.from(document.querySelectorAll<HTMLElement>('h1, h2, h3, h4, h5, h6, p')).filter(
    (element) => isScript(element) && !element.closest(SKIP),
  )
  if (!headings.length) return
  headings.forEach((heading) => (heading.dataset.scriptReveal = ''))
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  headings.forEach((heading) => {
    trackSplit(heading, {
      type: 'lines',
      autoSplit: true,
      onSplit: (self) =>
        gsap.fromTo(
          self.lines,
          { clipPath: HIDDEN },
          {
            clipPath: SHOWN,
            // Script Reveal card (2026-11-12): slower and eased; plays on enter, reverses when scrolled back above.
            duration: 2,
            ease: 'power2.out',
            stagger: 0.5,
            scrollTrigger: { trigger: heading, start: 'top 85%', toggleActions: 'play none none reverse' },
          },
        ),
    })
  })
}
