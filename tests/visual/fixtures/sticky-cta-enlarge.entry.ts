/**
 * Fixture entry for sticky-cta-enlarge.html: the docked button and the
 * enlarging photo, wired as index.ts wires the Rooms template.
 */

import { scrollEnlargeSnap } from '$utils/scrollEnlargeSnap'
import { smoothScroll } from '$utils/smoothScroll'
import { stickyCta } from '$utils/stickyCta'

smoothScroll.init()
scrollEnlargeSnap()
stickyCta(undefined, undefined, { phoneShowAfter: 120 })
ScrollTrigger.sort()
ScrollTrigger.refresh()
