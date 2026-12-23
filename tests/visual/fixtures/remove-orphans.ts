/**
 * Fixture entry for remove-orphans.html: exposes the real removeOrphans module
 * and, for the masked heading, runs it before the line mask reveal the way
 * src/index.ts orders removeOrphans before scrollReveal.
 */

import { prepareLineMaskReveal } from '../../../src/utils/lineMaskReveal'
import { removeOrphans } from '../../../src/utils/removeOrphans'

declare global {
  interface Window {
    fixtureReady?: boolean
    fixtureRemoveOrphans?: () => void
    fixtureStart?: () => void
    fixtureMaskedReveal?: { play: () => void }
  }
}

gsap.registerPlugin(ScrollTrigger)

window.fixtureRemoveOrphans = removeOrphans
window.fixtureStart = () => {
  removeOrphans()
  const masked = document.querySelector<HTMLElement>('#masked')
  if (!masked) return
  masked.setAttribute('data-line-mask', 'text')
  window.fixtureMaskedReveal = prepareLineMaskReveal(masked)
}
window.fixtureReady = true
