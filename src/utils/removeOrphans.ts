/**
 * Remove Orphans (V37, ported from Pier Point's removeOrphans)
 *
 * No paragraph or heading ends its last line on a single word. Body copy joins
 * its last two words with a no-break space. Headings and text set in the
 * display font (or wide-tracked) put the last two words, with a normal space,
 * in a `white-space: nowrap` span instead: that font draws the no-break space
 * as a double gap (Stephen, 24 Dec). `[data-scroll-text-reveal]` elements stay
 * plain, because that module reveals each child element on its own.
 *
 * Line breaks (`<br>`) are fine: the join happens in the last text after
 * them. Skipped: flex and grid elements (each child becomes its own item),
 * elements with any other child element (rich text, links, buttons keep their
 * markup), and any element that carries `[ignore-orphan]` or sits inside one.
 * Text is written through the text node, never `innerHTML`, so copy that
 * looks like markup stays text. A second run changes nothing.
 *
 * Runs right after dayNight (night copy is final) and before every module that
 * wraps or splits text into lines (buttonHover, opticalAlign, line masks,
 * SplitText), so their split sees the joined words.
 */

export const ORPHAN_SELECTOR = 'h1, h2, h3, h4, h5, h6, p, .orphan-free, [orphan-free]'
const IGNORE_SELECTOR = '[ignore-orphan]'
const HEADING_TAGS = new Set(['H1', 'H2', 'H3', 'H4', 'H5', 'H6'])
const NO_BREAK_SPACE = ' '
/** Breakable whitespace only: `\s` also matches the no-break space, which must count as part of a word. */
const SURROUNDING_SPACE = /^([ \t\n\r\f]*)([\s\S]*?)([ \t\n\r\f]*)$/
const LAST_GAP = /[ \t\n\r\f]+([^ \t\n\r\f]+)$/

/** Joins the last two words of `text` with a no-break space; leading and trailing whitespace is kept. */
export const joinLastTwoWords = (text: string): string => {
  const [, leading = '', words = '', trailing = ''] = SURROUNDING_SPACE.exec(text) ?? []
  const lastGap = LAST_GAP.exec(words)
  if (!lastGap) return text
  const lastWord = lastGap[1]
  // Already ends on joined words (a second run): leave it.
  if (lastWord.includes(NO_BREAK_SPACE)) return text
  return `${leading}${words.slice(0, lastGap.index)}${NO_BREAK_SPACE}${lastWord}${trailing}`
}

/** Splits `text` before its last two words; `tail` keeps their normal space. Null when there are fewer than two words. */
export const splitLastTwoWords = (text: string): { head: string; tail: string; trailing: string } | null => {
  const [, leading = '', words = '', trailing = ''] = SURROUNDING_SPACE.exec(text) ?? []
  const match = /^([\s\S]*?)([^ \t\n\r\f]+[ \t\n\r\f]+[^ \t\n\r\f]+)$/.exec(words)
  if (!match) return null
  return { head: `${leading}${match[1]}`, tail: match[2], trailing }
}

/** Wide-tracked display text (more than 1px letter-spacing) shows the no-break space as a double gap, so it is skipped. */
export const isWideTracked = (letterSpacing: string): boolean => parseFloat(letterSpacing) > 1

/** Flex and grid lay out each child as its own item, so a nowrap span becomes a separate column and the space before it collapses. */
export const laysOutChildrenAsItems = (display: string): boolean => /(^|-)(flex|grid)$/.test(display)

/** First family name, lowercased and unquoted, so a computed font-family compares with the heading font variable. */
export const firstFamily = (fontFamily: string): string => fontFamily.split(',')[0].trim().replace(/^["']|["']$/g, '').toLowerCase()

const headingFontFamily = () =>
  firstFamily(getComputedStyle(document.documentElement).getPropertyValue('--_typography---font-styles--heading'))

/** Joins one element's last two words (see the header); dayNight calls it again after a toggle writes new text. */
export const joinOrphan = (element: HTMLElement, headingFont = headingFontFamily()) => {
  if (Array.from(element.children).some((child) => child.tagName !== 'BR') || element.closest(IGNORE_SELECTOR)) return
  const style = getComputedStyle(element)
  if (laysOutChildrenAsItems(style.display)) return
  // The display (heading) font draws the no-break space as a double gap, so it takes the nowrap span path.
  const display =
    HEADING_TAGS.has(element.tagName) || isWideTracked(style.letterSpacing) || (!!headingFont && firstFamily(style.fontFamily) === headingFont)
  // Adjacent text nodes would hide the last gap between them; merging them leaves the visible text as it is.
  element.normalize()
  // The last line of copy sits in the text after the last <br>.
  const textNode = Array.from(element.childNodes)
    .reverse()
    .find((node): node is Text => node.nodeType === Node.TEXT_NODE && !!node.nodeValue?.trim())
  if (!textNode?.nodeValue) return
  if (display) {
    if (element.hasAttribute('data-scroll-text-reveal')) return
    const parts = splitLastTwoWords(textNode.nodeValue)
    if (!parts) return
    const span = document.createElement('span')
    span.style.whiteSpace = 'nowrap'
    // dayNight's textHost must not take this span for the element's only text holder.
    span.setAttribute('data-orphan-join', '')
    span.textContent = parts.tail
    textNode.replaceWith(document.createTextNode(parts.head), span, document.createTextNode(parts.trailing))
    return
  }
  const joined = joinLastTwoWords(textNode.nodeValue)
  if (joined !== textNode.nodeValue) textNode.nodeValue = joined
}

export const removeOrphans = () => {
  const elements = document.querySelectorAll<HTMLElement>(ORPHAN_SELECTOR)
  if (!elements.length) return
  const headingFont = headingFontFamily()
  elements.forEach((element) => joinOrphan(element, headingFont))
}
