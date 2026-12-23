/**
 * Fixture entry for room-caption.html (V6): the expanding room photo and the
 * docked booking button, wired in index.ts order (scrollEnlargeSnap before
 * stickyCta, then one sort and refresh). The spec adds the floating bar
 * clearance source from docs/reference/site-head, as the Global Styles embed does live.
 */

import { scrollEnlargeSnap } from '$utils/scrollEnlargeSnap'
import { smoothScroll } from '$utils/smoothScroll'
import { END_SELECTOR, HERO_SHOW_AFTER, stickyCta } from '$utils/stickyCta'

import roomPhoto from '../../../figma/pages/rooms-individual/sections/04-section/section.webp'
import venueOne from '../../../figma/pages/home/sections/05-dress-up-for-the-rich-worldly/section.webp'
import venueTwo from '../../../figma/pages/home/sections/06-cocktail-classics-and-drinks-for-connaisseurs/section.webp'

declare global {
  interface Window {
    fixtureReady?: boolean
  }
}

const images: Record<string, string> = { room: roomPhoto, 'venue-one': venueOne, 'venue-two': venueTwo }
document.querySelectorAll<HTMLImageElement>('img[data-fixture-image]').forEach((image) => {
  image.src = images[image.dataset.fixtureImage ?? ''] ?? ''
})

smoothScroll.init()
scrollEnlargeSnap()
stickyCta('[data-sticky-cta]', END_SELECTOR, { showAfter: HERO_SHOW_AFTER })
ScrollTrigger.sort()
ScrollTrigger.refresh()
window.fixtureReady = true
