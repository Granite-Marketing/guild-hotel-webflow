/**
 * Fixture entry for hover-follow-image.html: runs the real hoverFollowImage module.
 * `?figure=none` removes the old shared hover figure first (the V22 Designer state).
 */

import { hoverFollowImage } from '../../../src/utils/hoverFollowImage'

if (new URLSearchParams(window.location.search).get('figure') === 'none') {
  document.querySelector('[data-hover-image-media]')?.remove()
}

gsap.registerPlugin(SplitText)
hoverFollowImage()
;(window as unknown as { fixtureReady: boolean }).fixtureReady = true
