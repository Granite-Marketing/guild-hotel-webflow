/**
 * Remove Orphans (V37, ported from Pier Point's removeOrphans)
 *
 * No paragraph or heading ends its last line on a single word: the last two
 * words of every `p`, `.orphan-free` and `[orphan-free]` (not headings)
 * element are joined by a no-break space, so they wrap together.
 *
 * Skipped: elements with child elements (rich text, links, buttons keep their
 * markup), and any element that carries `[ignore-orphan]` or sits inside one.
 * Text is written through the text node, never `innerHTML`, so copy that
 * looks like markup stays text. A second run changes nothing.
 *
 * Runs right after dayNight (night copy is final) and before every module that
 * wraps or splits text into lines (buttonHover, opticalAlign, line masks,
 * SplitText), so their split sees the joined words.
 */

// Headings are left out: in the wide-tracked display font the no-break space renders as a double gap (Stephen, 24 Dec).
export const ORPHAN_SELECTOR = 'p, .orphan-free, [orphan-free]'
const IGNORE_SELECTOR = '[ignore-orphan]'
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

/** Wide-tracked display text (more than 1px letter-spacing) shows the no-break space as a double gap, so it is skipped. */
export const isWideTracked = (letterSpacing: string): boolean => parseFloat(letterSpacing) > 1

/** First family name, lowercased and unquoted, so a computed font-family compares with the heading font variable. */
export const firstFamily = (fontFamily: string): string => fontFamily.split(',')[0].trim().replace(/^["']|["']$/g, '').toLowerCase()

export const removeOrphans = () => {
  const elements = document.querySelectorAll<HTMLElement>(ORPHAN_SELECTOR)
  if (!elements.length) return

  // The display (heading) font draws the no-break space as a double gap, so text set in it is skipped.
  const headingFont = firstFamily(getComputedStyle(document.documentElement).getPropertyValue('--_typography---font-styles--heading'))

  elements.forEach((element) => {
    if (element.children.length > 0 || element.closest(IGNORE_SELECTOR)) return
    const style = getComputedStyle(element)
    if (isWideTracked(style.letterSpacing)) return
    if (headingFont && firstFamily(style.fontFamily) === headingFont) return
    // Adjacent text nodes would hide the last gap between them; merging them leaves the visible text as it is.
    element.normalize()
    const textNode = Array.from(element.childNodes).find((node): node is Text => node.nodeType === Node.TEXT_NODE)
    if (!textNode?.nodeValue) return
    const joined = joinLastTwoWords(textNode.nodeValue)
    if (joined !== textNode.nodeValue) textNode.nodeValue = joined
  })
}
