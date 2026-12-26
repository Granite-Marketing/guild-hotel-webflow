/**
 * Styled Google map with list-linked markers (F13), ported from Editoria
 * (`~/editoria/src/utils/map.ts`).
 *
 * DOM contract (built in Webflow, see docs/reference/runtime-modules.md):
 *   - Root:  `[data-map]` on the element the map fills (the Map Feature
 *            figure). Its static image stays as the fallback: the map canvas
 *            is layered on top and removed again if the API fails.
 *            `data-map-key` holds the Google Maps browser key (referrer-
 *            restricted; kept out of source). Optional `data-map-zoom` sets
 *            the starting zoom (default 15, the map is centred on all
 *            markers). Optional `data-map-home="lat,lng"` and `data-map-home-title`
 *            add a distinct, non-interactive hotel marker.
 *   - Items: `[data-map-item]` in the same section, one per address
 *            (the 📍 Map Places collection list). Coordinates come from
 *            `data-map-coordinates="lat, lng"` (bound to the CMS field); any
 *            `[data-map-directions]` link inside is pointed at Google Maps
 *            directions for them. Static rows can instead carry the
 *            coordinates in a directions link (`a[href*="destination="]`).
 *            Items without coordinates get no marker.
 *
 * Hovering or focusing an item highlights its marker; hovering or clicking a
 * marker highlights its item (`is-active` on both). A click pins the
 * highlight until another item or marker is clicked.
 *
 * The API script is fetched and compiled once the page has loaded and the
 * browser is idle (so that work never lands mid-scroll), and the map itself
 * is built only when the root nears the viewport (a map load is billed).
 * Building a map makes Google add its Roboto font, which fires the document's
 * font loading events and re-splits every SplitText on the page; the line
 * mask only keeps near-screen text split (lineMaskReveal.ts), which keeps
 * that burst short. See
 * src/utils/CLAUDE.md.
 */

import { openInNewTab } from '$utils/directionsLinks'
import { mapNeeds } from '$utils/mapNeeds'

const ACTIVE_CLASS = 'is-active'
const DEFAULT_ZOOM = 15
const MAX_ZOOM = 18
const PANEL_GAP = 48

// Omar, 26 Dec (SW-04): copper places with the army green ring (OM1, 24 Dec), terracotta
// when picked; the hotel pin matches the army green panel.
const pinColors = {
  normal: { fill: '#906E58', stroke: '#29310C' },
  active: { fill: '#F26849', stroke: '#29310C' },
}

// Omar, 24 Dec (OM1): a black and white map so the brand colours stand out,
// with a very light blue sea. POIs and transit hidden.
const mapStyles: google.maps.MapTypeStyle[] = [
  { elementType: 'geometry', stylers: [{ color: '#F2F2F2' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#6E6E6E' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#FFFFFF' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'administrative.land_parcel', stylers: [{ visibility: 'off' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#FFFFFF' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#FFFFFF' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#DADADA' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#D4E6F4' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#7C93A6' }] },
]

interface MapPoint {
  title: string
  position: google.maps.LatLngLiteral
  item: HTMLElement | null
}

const parseLatLng = (value: string | null): google.maps.LatLngLiteral | null => {
  if (!value) return null
  const [lat, lng] = value.split(',').map((part) => Number(part.trim()))
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  return { lat, lng }
}

const directionsUrl = ({ lat, lng }: google.maps.LatLngLiteral) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`

// CMS rows carry `data-map-coordinates`; static rows keep them in the link.
const coordinatesOf = (item: HTMLElement) => {
  const fromAttribute = parseLatLng(item.getAttribute('data-map-coordinates'))
  if (!fromAttribute) return coordinatesFromLink(item)
  item.querySelectorAll<HTMLAnchorElement>('[data-map-directions]').forEach((link) => {
    link.href = directionsUrl(fromAttribute)
    openInNewTab(link)
  })
  return fromAttribute
}

const coordinatesFromLink = (item: HTMLElement) => {
  const link = item.querySelector<HTMLAnchorElement>('a[href*="destination="]')
  if (!link) return null
  try {
    return parseLatLng(new URL(link.href).searchParams.get('destination'))
  } catch {
    return null
  }
}

const itemTitle = (item: HTMLElement) =>
  item.getAttribute('data-map-item') || item.firstElementChild?.textContent?.trim() || ''

const pinMarkup = (size: number) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" aria-hidden="true" style="display:block;overflow:visible">` +
  `<circle cx="18" cy="18" r="17" stroke-width="2" style="transition:fill 300ms ease,stroke 300ms ease"/></svg>`

const paintPin = (pin: HTMLElement, colors: { fill: string; stroke: string }, scale: number) => {
  const circle = pin.querySelector('circle')
  if (circle) {
    circle.style.fill = colors.fill
    circle.style.stroke = colors.stroke
  }
  pin.style.transform = `translate(-50%, -50%) scale(${scale})`
}

const collectPoints = (root: HTMLElement) => {
  const scope = root.closest('section') ?? document
  const points: MapPoint[] = []
  scope.querySelectorAll<HTMLElement>('[data-map-item]').forEach((item) => {
    const position = coordinatesOf(item)
    if (position) points.push({ title: itemTitle(item), position, item })
  })
  return points
}

// Padding so markers clear the content panel that overlaps the map (left on desktop, bottom when stacked).
const boundsPadding = (root: HTMLElement): google.maps.Padding => {
  const padding = { top: 96, right: 96, bottom: 96, left: 96 }
  const rootRect = root.getBoundingClientRect()
  // The panel is the widest ancestor of a row that is still under half the map.
  let panel: HTMLElement | null = null
  let outer: HTMLElement | null = null
  let ancestor = root.closest('section')?.querySelector<HTMLElement>('[data-map-item]')?.parentElement
  while (ancestor && !ancestor.contains(root)) {
    if (ancestor.getBoundingClientRect().width < rootRect.width / 2) panel = ancestor
    outer = ancestor
    ancestor = ancestor.parentElement
  }
  // Stacked phone layout (#294): a full-width panel covers the bottom of the map, so markers sit above it.
  const outerRect = outer?.getBoundingClientRect()
  if (!panel && outerRect && outerRect.width >= rootRect.width * 0.8 && outerRect.top > rootRect.top + PANEL_GAP) {
    return { top: 80, right: PANEL_GAP, bottom: Math.max(PANEL_GAP, rootRect.bottom - outerRect.top + PANEL_GAP), left: PANEL_GAP }
  }
  if (!panel) return padding
  const panelRect = panel.getBoundingClientRect()
  const overlap = panelRect.right - rootRect.left
  if (overlap > 0 && overlap < rootRect.width / 2) padding.left = overlap + PANEL_GAP
  return padding
}

const buildMap = async (root: HTMLElement, points: MapPoint[]) => {
  const { Map: GoogleMap, OverlayView } = await google.maps.importLibrary('maps')
  const { LatLngBounds } = await google.maps.importLibrary('core')

  const canvas = document.createElement('div')
  canvas.className = 'map_canvas'
  canvas.style.cssText = 'position:absolute;inset:0;'
  root.append(canvas)

  // Google calls this on key or referrer errors; drop back to the image.
  window.gm_authFailure = () => canvas.remove()

  const home = parseLatLng(root.getAttribute('data-map-home'))
  const zoomAttribute = Number(root.getAttribute('data-map-zoom'))
  const startZoom = zoomAttribute > 0 ? zoomAttribute : DEFAULT_ZOOM
  const googleMap = new GoogleMap(canvas, {
    center: home ?? points[0].position,
    zoom: startZoom,
    maxZoom: MAX_ZOOM,
    styles: mapStyles,
    disableDefaultUI: true,
    zoomControl: true,
    gestureHandling: 'cooperative',
    clickableIcons: false,
  })

  class PinOverlay extends OverlayView {
    constructor(
      private readonly position: google.maps.LatLngLiteral,
      readonly element: HTMLElement,
    ) {
      super()
      element.style.position = 'absolute'
      element.style.transition = 'transform 300ms ease'
    }

    onAdd() {
      this.getPanes()?.overlayMouseTarget.append(this.element)
    }

    draw() {
      const pixel = this.getProjection().fromLatLngToDivPixel(this.position)
      if (!pixel) return
      this.element.style.left = `${pixel.x}px`
      this.element.style.top = `${pixel.y}px`
    }

    onRemove() {
      this.element.remove()
    }
  }

  const bounds = new LatLngBounds()

  if (home) {
    // F88, desktop feedback: the hotel's own marker is a burgundy chamfered
    // hexagon, a little larger than the venue dots, so it reads first without
    // covering the map.
    const homePin = document.createElement('div')
    homePin.title = root.getAttribute('data-map-home-title') ?? ''
    homePin.className = 'map-home-pin'
    Object.assign(homePin.style, {
      // Above the resting venue dots (2), level with a highlighted one (3).
      zIndex: '3',
      transform: 'translate(-50%, -50%)',
      width: '2.75rem',
      height: '2.75rem',
      background: '#29310C',
      clipPath: 'polygon(0 30%, 30% 0, 70% 0, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0 70%)',
      pointerEvents: 'none',
    })
    new PinOverlay(home, homePin).setMap(googleMap)
    bounds.extend(home)
  }

  const pins = points.map((point) => {
    const pin = document.createElement('button')
    pin.type = 'button'
    pin.className = 'map_pin'
    pin.title = point.title
    pin.setAttribute('aria-label', point.title)
    pin.style.cssText = 'padding:0;border:0;background:none;cursor:pointer;z-index:2;'
    pin.innerHTML = pinMarkup(36)
    paintPin(pin, pinColors.normal, 1)
    new PinOverlay(point.position, pin).setMap(googleMap)
    bounds.extend(point.position)
    return pin
  })

  let pinnedIndex: number | null = null

  const highlight = (activeIndex: number | null) => {
    points.forEach((point, index) => {
      const isActive = index === activeIndex
      point.item?.classList.toggle(ACTIVE_CLASS, isActive)
      pins[index].classList.toggle(ACTIVE_CLASS, isActive)
      pins[index].style.zIndex = isActive ? '3' : '2'
      paintPin(pins[index], isActive ? pinColors.active : pinColors.normal, isActive ? 1.3 : 1)
    })
  }

  const pinHighlight = (index: number) => {
    pinnedIndex = index
    highlight(index)
  }

  points.forEach((point, index) => {
    const pin = pins[index]
    // css-impossible: highlights the matching list item and repaints the pin icon on the map
    pin.addEventListener('mouseenter', () => highlight(index))
    // css-impossible: returns the highlight to the clicked place, which is script state
    pin.addEventListener('mouseleave', () => highlight(pinnedIndex))
    pin.addEventListener('focus', () => highlight(index))
    pin.addEventListener('blur', () => highlight(pinnedIndex))
    pin.addEventListener('click', () => pinHighlight(index))

    const item = point.item
    if (!item) return
    item.style.cursor = 'pointer'
    // css-impossible: highlights the matching pin on the Google map
    item.addEventListener('mouseenter', () => highlight(index))
    // css-impossible: returns the highlight to the clicked place, which is script state
    item.addEventListener('mouseleave', () => highlight(pinnedIndex))
    item.addEventListener('focusin', () => highlight(index))
    item.addEventListener('focusout', () => highlight(pinnedIndex))
    item.addEventListener('click', (event) => {
      // The directions link keeps its own job.
      if ((event.target as Element).closest('a')) return
      pinHighlight(index)
      googleMap.panTo(point.position)
    })
  })

  // Phone accordion (#294): the first place starts open, so its pin starts highlighted.
  if (root.hasAttribute('data-map-accordion') && window.matchMedia('(max-width: 767px)').matches) pinHighlight(0)

  // Centre on every marker, but never closer than the starting zoom.
  if (points.length + (home ? 1 : 0) > 1) {
    google.maps.event.addListenerOnce(googleMap, 'idle', () => {
      if ((googleMap.getZoom() ?? startZoom) > startZoom) googleMap.setZoom(startZoom)
    })
    googleMap.fitBounds(bounds, boundsPadding(root))
  }
}

/**
 * Google adds Roboto and Google Sans stylesheets when it builds the map. That font load fires
 * `document.fonts` loadingdone mid-scroll, and SplitText autoSplit re-splits
 * every live text block in one long task (660 ms on Meetings, 19 Nov). Roboto
 * only styles Google's own controls, which fall back to Arial without it.
 * See src/utils/CLAUDE.md.
 */
const blockGoogleFonts = () => {
  const head = document.head
  const insertBefore = head.insertBefore
  head.insertBefore = function <T extends Node>(node: T, child: Node | null): T {
    if (node instanceof HTMLLinkElement && node.href.startsWith('https://fonts.googleapis.com/')) return node
    return insertBefore.call(this, node, child) as T
  }
}

/** Fetches the Maps API script after load, in an idle moment, without creating a map. */
const warmUpApi = () => {
  const warm = () => {
    const run = () => {
      Promise.all([google.maps.importLibrary('maps'), google.maps.importLibrary('core')]).catch(() => undefined)
    }
    // Safari has no requestIdleCallback.
    const idle = (window as { requestIdleCallback?: (callback: () => void, options: { timeout: number }) => void }).requestIdleCallback
    if (idle) idle.call(window, run, { timeout: 4000 })
    else setTimeout(run, 1000)
  }
  if (document.readyState === 'complete') warm()
  else window.addEventListener('load', warm, { once: true })
}

export const map = () => {
  const root = document.querySelector<HTMLElement>('[data-map]')
  if (!root) return

  const apiKey = root.getAttribute('data-map-key')
  const points = collectPoints(root)
  if (!apiKey || !points.length) return

  blockGoogleFonts()
  mapNeeds(apiKey)
  warmUpApi()

  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      observer.disconnect()
      buildMap(root, points).catch((error) => console.warn('[map]', error))
    },
    { rootMargin: '400px 0px' },
  )
  observer.observe(root)
}
