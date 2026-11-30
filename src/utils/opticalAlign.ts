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
      // Phones put an icon (::before) ahead of the text; its edge is its ink.
      const before = getComputedStyle(firstText, '::before')
      const leadsWithIcon = before.content !== 'none' && before.display !== 'none' && parseFloat(before.width) > 0
      const offset = sideBearing(context, title) - (leadsWithIcon ? 0 : sideBearing(context, firstText))
      row.style.marginLeft = `${Math.round(offset * 10) / 10}px`
    })

  document.fonts.ready.then(align)
  window.addEventListener('resize', align, { passive: true })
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
