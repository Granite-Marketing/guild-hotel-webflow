/**
 * Optical Align
 *
 * Lines up a room card's detail row ("4 guests", "280 sqft") with the first
 * letter of its title by eye, not by box. Each glyph carries its own space
 * before its ink (a 30px "G" about 2.9px, an 18px "4" about 1.1px, an 18px
 * "1" about 4.6px), so one fixed nudge cannot fit every card (Stephen,
 * 30 Nov). The row's left margin becomes the difference between the two
 * first glyphs' left side bearings, re-measured on resize because the font
 * sizes change by breakpoint.
 */

/** [title selector, detail row selector]; the title is found in the nearest ancestor that holds one. */
const PAIRS: Array<[string, string]> = [
  ['.rooms-collection-room-grid_heading', '.rooms-collection-room-grid_details'],
  ['.room-list-hover-preview_heading', '.room-list-hover-preview_specs'],
]

export const opticalAlign = () => {
  const rows = PAIRS.flatMap(([titleSelector, rowSelector]) =>
    Array.from(document.querySelectorAll<HTMLElement>(rowSelector)).flatMap((row) => {
      let node = row.parentElement
      while (node && !node.querySelector(titleSelector)) node = node.parentElement
      const title = node?.querySelector<HTMLElement>(titleSelector)
      return title ? [{ title, row }] : []
    }),
  )
  if (!rows.length) return

  const context = document.createElement('canvas').getContext('2d')
  if (!context) return

  const align = () =>
    rows.forEach(({ title, row }) => {
      const firstText = firstTextElement(row)
      if (!firstText) return
      // Phones put an icon (::before) ahead of the text; then the icon's drawn edge is what must line up.
      const before = getComputedStyle(firstText, '::before')
      const leadsWithIcon = before.content !== 'none' && before.display !== 'none' && parseFloat(before.width) > 0
      const lead = leadsWithIcon ? iconInset(before, align) : sideBearing(context, firstText)
      const offset = sideBearing(context, title) - lead
      row.style.marginLeft = `${Math.round(offset * 10) / 10}px`
    })

  document.fonts.ready.then(align)
  window.addEventListener('resize', align, { passive: true })
}

/** Empty space left of an icon's drawing, as a fraction of its width, per image URL; read once (async, then re-aligns). */
const iconInsets = new Map<string, number | null>()

/** Space between an icon pseudo-element's left edge and its drawing, in px (0 until read). */
const iconInset = (style: CSSStyleDeclaration, onRead: () => void) => {
  // Computed style escapes the quotes inside a data URI.
  const source = style.backgroundImage.match(/^url\("(.*)"\)$/)?.[1]?.replace(/\\(.)/g, '$1')
  if (!source) return 0
  if (!iconInsets.has(source)) {
    iconInsets.set(source, null)
    const image = new Image()
    image.onload = () => {
      const size = 240
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = size
      const context = canvas.getContext('2d', { willReadFrequently: true })
      if (!context) return
      context.drawImage(image, 0, 0, size, size)
      const { data } = context.getImageData(0, 0, size, size)
      let first = size
      for (let pixel = 3; pixel < data.length; pixel += 4) {
        if (data[pixel] > 60) first = Math.min(first, ((pixel - 3) / 4) % size)
      }
      iconInsets.set(source, first < size ? first / size : 0)
      onRead()
    }
    image.src = source
  }
  // shortcut: assumes a square icon drawn with background-size contain, as the room details use.
  return (iconInsets.get(source) ?? 0) * parseFloat(style.width)
}

/** The first element under the row that holds text directly (the first spec or detail). */
const firstTextElement = (row: HTMLElement) =>
  Array.from(row.querySelectorAll<HTMLElement>('*')).find((element) =>
    Array.from(element.childNodes).some((child) => child.nodeType === Node.TEXT_NODE && child.textContent?.trim()),
  ) ?? null

/** Space between the element's left edge and the ink of its first character, in px. */
const sideBearing = (context: CanvasRenderingContext2D, element: HTMLElement) => {
  const style = getComputedStyle(element)
  let character = element.textContent?.trim()[0] ?? ''
  if (style.textTransform === 'uppercase') character = character.toUpperCase()
  if (style.textTransform === 'lowercase') character = character.toLowerCase()
  if (!character) return 0
  context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  return -context.measureText(character).actualBoundingBoxLeft
}
