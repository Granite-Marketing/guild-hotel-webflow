/**
 * Fixture entry for line-mask-underline.html: underlined links inside text
 * revealed by both lineMaskReveal entry points (one-shot and reversible).
 * The spec plays each reveal itself.
 */

import { createLineMaskTimeline, prepareLineMaskReveal } from '../../../src/utils/lineMaskReveal'
import { underlineHover } from '../../../src/utils/underlineHover'

const text = (id: string) => document.querySelector<HTMLElement>(`[data-fixture-text="${id}"]`)!

underlineHover()
const reveals = {
  once: prepareLineMaskReveal(text('once')),
  toggle: createLineMaskTimeline(text('toggle')),
}

declare global {
  interface Window {
    fixtureReveals?: typeof reveals
  }
}
window.fixtureReveals = reveals
