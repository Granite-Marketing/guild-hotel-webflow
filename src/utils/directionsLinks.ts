/**
 * New-tab links (mobile feedback M31b, PK1)
 *
 * Every "Directions" link opens in a new tab, desktop and mobile. Matches the
 * CMS link (`data-map-directions`), static links that carry coordinates
 * (`href*="destination="`) and any Google Maps directions URL. Links to a
 * Marriott offer (`marriott.com/offers/`, the package Book now buttons) open
 * in a new tab too, so the package page stays open; other Marriott links are
 * left alone.
 */

const SELECTOR =
  'a[data-map-directions], a[href*="destination="], a[href*="google.com/maps/dir"], a[href*="marriott.com/offers/"]'

export const openInNewTab = (link: HTMLAnchorElement) => {
  link.target = '_blank'
  link.rel = 'noopener'
}

export const directionsLinks = () => {
  document.querySelectorAll<HTMLAnchorElement>(SELECTOR).forEach(openInNewTab)
}
