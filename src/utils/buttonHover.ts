/**
 * Button hover (feedback F34)
 *
 * Wraps each button label in two stacked spans so the button system CSS
 * (docs/reference/site-head/button-system.css, embed in Site Nav) can roll the
 * label up while a copy rolls in. The fill and outline need no
 * script. The module adds attributes only:
 *   [data-btn]        on the button (anchor, p, div): enables the label roll
 *   [data-btn-fill]   on input[type=submit]: marker only (inputs cannot hold spans)
 *   [data-btn-label]  wrapper around the label, holding the real label span
 *                     and an aria-hidden copy span ([data-btn-copy])
 *   [data-btn-art]    on chamfer buttons: an inline svg.btn-art draws the fill and
 *                     the 1px outline. Inline SVG is pixel-snapped like the box, so
 *                     diagonals match the straight edges; the CSS ring was soft and
 *                     lost corners at half-pixel positions (#190).
 *   [data-btn-input-art]  on chamfer submit inputs (no children, so no svg): the script bakes Omar's
 *                     shapes (docs/feedback/images/2026-11-28, N38) at the input's exact size into
 *                     --btn-art-mask (outer octagon) and --btn-art-ring (1px outline), and the CSS
 *                     paints them, so inputs get the same even 7px corners as the anchors.
 * No class toggling, so navTheme's class MutationObserver is unaffected.
 * Opt out per element with data-btn-hover="off".
 */
const BUTTON_SELECTOR = [
  '.button',
  '.overlay-detail-panel-modal_item-button:not(.is-booking)',
].join(',')

const CHAMFER_SELECTOR =
  '.button.is-chamfer, .overlay-detail-panel-modal_item-button:not(.is-booking,[class*="603a80753681"])'
const SVG_NS = 'http://www.w3.org/2000/svg'

/** Octagon inset by `inset` px on every side, diagonals kept parallel to the chamfer. */
export const chamferPoints = (width: number, height: number, cornerX: number, cornerY: number, inset: number) => {
  const diagonal = Math.hypot(cornerX, cornerY)
  const alongY = cornerY + (inset * (diagonal - cornerY)) / cornerX
  const alongX = cornerX + (inset * (diagonal - cornerX)) / cornerY
  return [
    [inset, alongY], [alongX, inset], [width - alongX, inset], [width - inset, alongY],
    [width - inset, height - alongY], [width - alongX, height - inset], [alongX, height - inset], [inset, height - alongY],
  ]
}

const toPoints = (points: number[][]) => points.map((point) => point.map((value) => +value.toFixed(3)).join(',')).join(' ')

const toDataUrl = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`

/**
 * Omar's button shapes (N38) at an exact pixel size: `mask` is the filled octagon with fixed
 * corners (cta-fill.svg), `ring` the same octagon outlined inside it (cta-outline.svg).
 * Built per size because a stretched SVG would stretch the corners too.
 */
export const buttonArt = (width: number, height: number, cornerX: number, cornerY: number, strokeWidth: number, colour: string) => {
  const open = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">`
  const outer = toPoints(chamferPoints(width, height, cornerX, cornerY, 0))
  const centre = toPoints(chamferPoints(width, height, cornerX, cornerY, strokeWidth / 2))
  return {
    mask: `${open}<polygon points="${outer}"/></svg>`,
    ring: `${open}<polygon points="${centre}" fill="none" stroke="${colour}" stroke-width="${strokeWidth}"/></svg>`,
  }
}

/** --cx / --cy are rem (fixed corners) or % of the box (outline buttons). */
const toPixels = (value: string, full: number) => {
  const number = parseFloat(value)
  if (value.trim().endsWith('%')) return (number * full) / 100
  if (value.trim().endsWith('rem')) return number * parseFloat(getComputedStyle(document.documentElement).fontSize)
  return number
}

/**
 * Everything the art draws is measured in device pixels, never CSS pixels (D5, 2 Dec 2026).
 * On a zoomed browser (Cmd +, or a non-integer display scale) one CSS pixel is 1.25, 1.5 or 3.1
 * device pixels, so a 1px outline and a 7px corner landed between pixels and the diagonals
 * stepped unevenly. The stroke is rounded to whole device pixels (at least 1) and the corner to
 * a whole number of device pixels, so every edge and every angled edge covers whole pixels.
 */
export const deviceArtMetrics = (cssWidth: number, cssHeight: number, cssCornerX: number, cssCornerY: number, cssStroke: number, pixelRatio: number) => ({
  width: Math.round(cssWidth * pixelRatio),
  height: Math.round(cssHeight * pixelRatio),
  cornerX: Math.round(cssCornerX * pixelRatio),
  cornerY: Math.round(cssCornerY * pixelRatio),
  strokeWidth: Math.max(1, Math.round(cssStroke * pixelRatio)),
})

const drawnButtons = new Set<HTMLElement>()

const redrawButton = (button: HTMLElement, cssWidth: number, cssHeight: number) => {
  if (!cssWidth || !cssHeight) return
  const style = getComputedStyle(button)
  const pixelRatio = window.devicePixelRatio || 1
  const cssStroke = parseFloat(style.getPropertyValue('--btn-outline-width')) || 1
  const cssCornerX = toPixels(style.getPropertyValue('--cx'), cssWidth)
  const cssCornerY = toPixels(style.getPropertyValue('--cy'), cssHeight)
  const metrics = deviceArtMetrics(cssWidth, cssHeight, cssCornerX, cssCornerY, cssStroke, pixelRatio)
  if (isSubmitInput(button)) {
    const colour = style.getPropertyValue('--btn-line').trim()
    if (!colour) return
    // The mask and ring stretch over the snapped box, so size them to that box's device pixels.
    const rect = button.getBoundingClientRect()
    const snappedWidth = Math.round(rect.right * pixelRatio) - Math.round(rect.left * pixelRatio)
    const snappedHeight = Math.round(rect.bottom * pixelRatio) - Math.round(rect.top * pixelRatio)
    const inputArt = buttonArt(snappedWidth || metrics.width, snappedHeight || metrics.height, metrics.cornerX, metrics.cornerY, metrics.strokeWidth, colour)
    button.style.setProperty('--btn-art-mask', toDataUrl(inputArt.mask))
    button.style.setProperty('--btn-art-ring', toDataUrl(inputArt.ring))
    button.dataset.btnInputArt = ''
    return
  }
  const art = button.querySelector<SVGSVGElement>(':scope > .btn-art')
  if (!art) return
  const points = toPoints(chamferPoints(metrics.width, metrics.height, metrics.cornerX, metrics.cornerY, metrics.strokeWidth / 2))
  art.setAttribute('viewBox', `0 0 ${metrics.width} ${metrics.height}`)
  // One viewBox unit is one device pixel: the svg is sized to that many device pixels, wherever the box sits.
  art.style.width = `${metrics.width / pixelRatio}px`
  art.style.height = `${metrics.height / pixelRatio}px`
  art.querySelectorAll('polygon').forEach((polygon) => polygon.setAttribute('points', points))
  // Inline, so it wins over the embed's `stroke-width: var(--btn-outline-width)`: in these user units 1 is a device pixel.
  art.querySelector<SVGPolygonElement>('.ring')?.style.setProperty('stroke-width', `${metrics.strokeWidth}`)
}

const redrawArt = (entries: ResizeObserverEntry[]) =>
  entries.forEach((entry) => {
    const box = entry.borderBoxSize?.[0]
    redrawButton(entry.target as HTMLElement, box ? box.inlineSize : entry.contentRect.width, box ? box.blockSize : entry.contentRect.height)
  })

// Created on first use so the pure helpers above can be imported without a browser (tests).
let artObserver: ResizeObserver | undefined
const redrawAllOnZoom = () => {
  drawnButtons.forEach((button) => {
    if (!button.isConnected) return drawnButtons.delete(button)
    // Re-observing delivers a fresh entry, so a zoom or a move to another screen redraws at the new pixel ratio.
    artObserver?.unobserve(button)
    artObserver?.observe(button)
  })
}
const observeArt = (button: HTMLElement) => {
  if (!artObserver) {
    artObserver = new ResizeObserver(redrawArt)
    window.addEventListener('resize', redrawAllOnZoom)
  }
  drawnButtons.add(button)
  artObserver.observe(button)
}

const drawArt = (button: HTMLElement) => {
  if (!button.matches(CHAMFER_SELECTOR)) return
  // Swiper clones arrive with the svg already inside; reuse it.
  if (!button.querySelector(':scope > .btn-art')) {
    const art = document.createElementNS(SVG_NS, 'svg')
    art.setAttribute('class', 'btn-art')
    art.setAttribute('aria-hidden', 'true')
    art.setAttribute('focusable', 'false')
    art.setAttribute('preserveAspectRatio', 'none')
    ;['fill', 'ring'].forEach((name) => {
      const polygon = art.appendChild(document.createElementNS(SVG_NS, 'polygon'))
      polygon.setAttribute('class', name)
    })
    button.prepend(art)
  }
  button.dataset.btnArt = ''
  observeArt(button)
}

const isSubmitInput = (element: HTMLElement): element is HTMLInputElement =>
  element instanceof HTMLInputElement && ['submit', 'button'].includes(element.type)

const hasText = (node: ChildNode) => node.nodeType === Node.TEXT_NODE && !!node.textContent?.trim()

const buildLabel = (text: string) => {
  const label = document.createElement('span')
  label.dataset.btnLabel = ''
  const main = document.createElement('span')
  main.textContent = text
  const copy = document.createElement('span')
  copy.textContent = text
  copy.dataset.btnCopy = ''
  copy.setAttribute('aria-hidden', 'true')
  label.append(main, copy)
  return label
}

const enhance = (button: HTMLElement) => {
  if (button.dataset.btnHover === 'off') return
  // Submit inputs cannot hold children: no label roll and no inline svg. Chamfer inputs get their
  // shapes baked into custom properties instead (see the artObserver).
  if (isSubmitInput(button)) {
    button.dataset.btnFill = ''
    if (button.matches(CHAMFER_SELECTOR)) observeArt(button)
    return
  }
  if (!button.hasAttribute('data-btn')) labelRoll(button)
  drawArt(button) // after the label (the svg would count as a child); idempotent, so Swiper clones get observed too
}

const labelRoll = (button: HTMLElement) => {
  // Label host: the button itself, or its single text-only child (div.text-style-button).
  const ownText = Array.from(button.childNodes).some(hasText)
  const onlyChild = button.children.length === 1 ? (button.children[0] as HTMLElement) : null
  const host =
    !ownText && onlyChild && !onlyChild.children.length && onlyChild.textContent?.trim()
      ? onlyChild
      : button
  const textNodes = Array.from(host.childNodes).filter(hasText)
  if (!textNodes.length) return // icon-only button
  textNodes.forEach((node) =>
    node.replaceWith(buildLabel((node.textContent ?? '').replace(/\s+/g, ' ').trim())),
  )
  button.dataset.btn = ''
}

const enhanceWithin = (root: ParentNode) => {
  if (root instanceof HTMLElement && root.matches(BUTTON_SELECTOR)) enhance(root)
  root.querySelectorAll<HTMLElement>(BUTTON_SELECTOR).forEach(enhance)
}

export const buttonHover = () => {
  const buttons = document.querySelectorAll<HTMLElement>(BUTTON_SELECTOR)
  if (!buttons.length) return
  buttons.forEach(enhance)
  // Buttons inserted later (modals, CMS nest, Swiper clones made after init).
  new MutationObserver((records) =>
    records.forEach((record) =>
      record.addedNodes.forEach((node) => {
        if (node instanceof HTMLElement) enhanceWithin(node)
      }),
    ),
  ).observe(document.body, { childList: true, subtree: true })
}
