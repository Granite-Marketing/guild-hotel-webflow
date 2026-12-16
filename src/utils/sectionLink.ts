/**
 * Section links written with their full address (EV1, #796).
 *
 * `/meetings#request-for-proposal` clicked on /meetings is a link to a section
 * of the page the visitor is already on. modals.ts (a dialog is open) and
 * anchorScroll.ts (none is) both ask here, so they agree on which links count.
 * Links that start with `#` keep their own rules in those modules.
 */

/** The id in a `#id` hash; a malformed escape is read as written. */
export const hashId = (hash: string): string => {
  const id = hash.slice(1)
  try {
    return decodeURIComponent(id)
  } catch {
    return id
  }
}

const pagePath = (pathname: string) => pathname.replace(/\/+$/, '')

/** True for a plain primary-button click (or Enter), which stays in this tab. */
export const isPlainClick = (event: MouseEvent) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

/**
 * The section of the current page that the clicked full-address link names, or
 * null when the link is something else: another page, a new tab, a download, a
 * missing section, a dialog or a place inside one, or a dialog trigger.
 *
 * Query strings: a link without one matches whatever the page was opened with
 * (tracking parameters must not cause a reload); a link with its own query
 * must match exactly, since it may ask for different content.
 */
export const fullAddressSection = (event: MouseEvent): HTMLElement | null => {
  if (event.defaultPrevented) return null
  const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href*="#"]:not([href^="#"])')
  // An SVG link has no plain `hash`.
  if (!(link instanceof HTMLAnchorElement) || link.hash.length < 2) return null
  if (link.origin !== location.origin || pagePath(link.pathname) !== pagePath(location.pathname)) return null
  if (link.search && link.search !== location.search) return null
  if ((link.target && link.target.toLowerCase() !== '_self') || link.hasAttribute('download')) return null
  // Webflow button components carry an empty data-modal-open; only a filled one is a trigger.
  if (link.closest('[data-modal-open]:not([data-modal-open=""])')) return null
  const section = document.getElementById(hashId(link.hash))
  return section && !section.closest('[role="dialog"]') ? section : null
}
