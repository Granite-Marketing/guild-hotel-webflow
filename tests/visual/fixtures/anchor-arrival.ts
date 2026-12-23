/**
 * Fixture entry for anchor-arrival.html: the page engine and anchorScroll,
 * plus content above the target that gains height 300ms after the scroll
 * starts, the way lazy images and late embeds do on the live pages.
 */

import { anchorScroll } from '../../../src/utils/anchorScroll'
import { smoothScroll } from '../../../src/utils/smoothScroll'

smoothScroll.init()
anchorScroll()

window.addEventListener('guild:anchor-scroll', () => {
  window.setTimeout(() => {
    const lateContent = document.getElementById('late-content')
    if (lateContent) lateContent.style.height = '1500px'
  }, 300)
})
