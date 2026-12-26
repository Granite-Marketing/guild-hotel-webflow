/** Fixture entry for hero-on-load.html: runs the real scrollReveal and heroImageScale in src/index.ts order. */

import { heroImageScale } from '../../../src/utils/heroImageScale'
import { scrollReveal } from '../../../src/utils/scrollReveal'

gsap.registerPlugin(ScrollTrigger)
scrollReveal()
heroImageScale()
// ?busy=1 stands in for the rest of the real bundle and the first layout, which hold the first frame back.
if (/busy=1/.test(location.search)) {
  const end = performance.now() + 350
  while (performance.now() < end);
}
document.documentElement.classList.add('reveal-ready')
;(window as unknown as { fixtureReady: boolean }).fixtureReady = true
