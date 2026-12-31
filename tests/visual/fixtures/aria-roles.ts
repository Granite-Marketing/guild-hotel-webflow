/** Fixture entry for aria-roles.html: runs the modules that split text, build tabs and build sliders. */

import { cardCarouselHeaderLeft } from '../../../src/utils/cardCarouselHeaderLeft'
import { prepareLineMaskReveal } from '../../../src/utils/lineMaskReveal'
import { mediaTabs } from '../../../src/utils/mediaTabs'
import { offersSliderSplit } from '../../../src/utils/offersSliderSplit'
import { scriptReveal } from '../../../src/utils/scriptReveal'
import { scrollTextReveal } from '../../../src/utils/scrollTextReveal'
import { changeSplitText } from '../../../src/utils/splitRegistry'

declare global {
  interface Window {
    fixtureSwap?: () => void
  }
}

gsap.registerPlugin(ScrollTrigger, SplitText)
prepareLineMaskReveal(document.querySelector<HTMLElement>('[data-fixture-reveal]')!).play()
scriptReveal()
scrollTextReveal()
mediaTabs()
cardCarouselHeaderLeft()
offersSliderSplit()

const swapped = document.querySelector<HTMLElement>('#swapped')!
window.fixtureSwap = () => changeSplitText(swapped, () => (swapped.textContent = swapped.dataset.nightText!))
