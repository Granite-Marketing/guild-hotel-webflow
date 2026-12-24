/**
 * Fixture entry for remove-orphans.html: exposes the real removeOrphans module
 * and, for the masked heading, runs it before the line mask reveal the way
 * src/index.ts orders removeOrphans before scrollReveal.
 */

import { dayNight } from '../../../src/utils/dayNight'
import { prepareLineMaskReveal } from '../../../src/utils/lineMaskReveal'
import { removeOrphans } from '../../../src/utils/removeOrphans'

declare global {
  interface Window {
    fixtureReady?: boolean
    fixtureRemoveOrphans?: () => void
    fixtureStart?: () => void
    fixtureMaskedReveal?: { play: () => void }
    fixtureNewline?: () => void
    fixtureDayNight?: () => void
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
// #897: a heading with a newline and a double space, joined and then split through trackSplit.
window.fixtureNewline = () => {
  removeOrphans()
  const heading = document.querySelector<HTMLElement>('#newline')!
  heading.setAttribute('data-line-mask', 'text')
  prepareLineMaskReveal(heading)
}
// #897: dayNight first and removeOrphans second, as src/index.ts runs them.
window.fixtureDayNight = () => {
  dayNight()
  removeOrphans()
}
window.fixtureReady = true
