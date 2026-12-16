/**
 * Fixture entry for section-links.html: the page engine, modals and
 * anchorScroll in bundle order, then a stand-in for Webflow.js's own section
 * link handler (a document click listener that takes every same-page link with
 * a hash, full address or not, even with a modifier key held).
 */

import { anchorScroll } from '../../../src/utils/anchorScroll'
import { modals } from '../../../src/utils/modals'
import { smoothScroll } from '../../../src/utils/smoothScroll'

smoothScroll.init()
modals()
anchorScroll()

document.addEventListener('click', (event) => {
  const link = (event.target as Element).closest<HTMLAnchorElement>('a[href*="#"]:not([href="#"])')
  if (!link || !/^(?:_self|_top|_parent)?$/i.test(link.target)) return
  if (link.host + link.pathname !== location.host + location.pathname) return
  if (!/^#[a-zA-Z0-9][\w:.-]*$/.test(link.hash) || !document.getElementById(link.hash.slice(1))) return
  event.preventDefault()
  document.documentElement.dataset.webflowScroll = link.hash
})
