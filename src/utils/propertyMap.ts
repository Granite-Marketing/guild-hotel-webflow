/**
 * Property map (/history "Discover the Property", Omar para 70): hovering a
 * hotspot on desktop, or tapping it on touch, shows that area's highlighted
 * map, its name and its "learn more" link below the map.
 *
 * DOM contract (built in Webflow):
 *   - Root:   `[data-property-map]` around the map and the details.
 *   - Spot:   `[data-property-map-spot="{key}"]`, a button on the map.
 *   - Layer:  `[data-property-map-layer="{key}"]`, the highlighted map image
 *             stacked over the plain one.
 *   - Detail: `[data-property-map-detail="{key}"]`, name and link.
 * The active spot, layer and detail carry `is-active`; the Designer styles
 * hold the look (layer opacity, detail display). The element marked
 * `is-active` in the Designer is the resting area, so the page reads the
 * same without JS.
 */

const ROOT_SELECTOR = '[data-property-map]'
const ACTIVE_CLASS = 'is-active'
const HOVER_QUERY = '(hover: hover) and (pointer: fine)'

/** The resting key: the spot the Designer marked active, else the first. */
export const restingKey = (spots: { key: string; active: boolean }[]) =>
  (spots.find((spot) => spot.active) ?? spots[0])?.key ?? ''

const setupMap = (root: HTMLElement) => {
  const spots = Array.from(root.querySelectorAll<HTMLElement>('[data-property-map-spot]'))
  if (!spots.length) return
  const parts = Array.from(
    root.querySelectorAll<HTMLElement>('[data-property-map-layer], [data-property-map-detail]')
  )
  const keyOf = (element: HTMLElement) =>
    element.dataset.propertyMapSpot ??
    element.dataset.propertyMapLayer ??
    element.dataset.propertyMapDetail ??
    ''

  const show = (key: string) => {
    ;[...spots, ...parts].forEach((element) =>
      element.classList.toggle(ACTIVE_CLASS, keyOf(element) === key)
    )
    spots.forEach((spot) => spot.setAttribute('aria-pressed', String(keyOf(spot) === key)))
  }

  show(
    restingKey(
      spots.map((spot) => ({ key: keyOf(spot), active: spot.classList.contains(ACTIVE_CLASS) }))
    )
  )

  const hoverQuery = window.matchMedia(HOVER_QUERY)
  spots.forEach((spot) => {
    const key = keyOf(spot)
    // css-impossible: one hotspot drives a layer and a caption elsewhere
    spot.addEventListener('mouseenter', () => {
      if (hoverQuery.matches) show(key)
    })
    spot.addEventListener('focus', () => show(key))
    spot.addEventListener('click', () => show(key))
  })
}

export const propertyMap = () => {
  document.querySelectorAll<HTMLElement>(ROOT_SELECTOR).forEach(setupMap)
}
