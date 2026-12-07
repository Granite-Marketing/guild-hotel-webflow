// Room sizes shown on room cards (size-label) and on the room page (the size line of the details list).
// The client doc gives several rooms two sizes on two lines (the smallest and largest room of that type).
// Joined as "180sqft / 16sqm | 206sqft / 19sqm." they read as the dimensions shown twice and break the
// card layout (#577, Omar's N12). One size is shown instead: a range in the house style of the rooms that
// were already right, "180‑206sqft / 16‑19sqm". The range uses a non-breaking hyphen (U+2011, drawn the
// same as a hyphen in Sackers Gothic) so the narrow card column never breaks a line after it: two lines, like
// "1809sqft | 163sqm.". Every path that writes a room size (copy-upload, fix-room-sizes) goes through oneRoomSize.

const SQFT = /(\d[\d,]*)\s*(?:sq\.?\s?ft|sqft)/i
const SQM = /(\d[\d,]*)\s*(?:sq\.?\s?m(?:eters?)?\b|sqm)/i

export const ROOM_SIZE_FIELDS = ['size-label', 'room-description---details']

const SQFT_ALL = new RegExp(SQFT.source, 'gi')
const SQM_ALL = new RegExp(SQM.source, 'gi')
const figures = (text, pattern) => [...(text || '').matchAll(pattern)].map((match) => match[1])

// Two sizes means more than one square-feet figure, however they are joined ("|", a new line, " / ")
// and however many there are. "1809sqft | 163sqm." is one size in two units; "180‑206sqft" is one range.
export function hasTwoRoomSizes(text) {
  return figures(text, SQFT_ALL).length > 1
}

export const RANGE_HYPHEN = '\u2011'
const byValue = (figure) => Number(figure.replace(/,/g, ''))
// Smallest to largest of the figures, as one range ("446‑463sqft"), or the figure alone when they agree.
const range = (values, unit) => {
  const sorted = [...values].sort((first, second) => byValue(first) - byValue(second))
  const [from, to] = [sorted[0], sorted[sorted.length - 1]]
  return byValue(from) === byValue(to) ? `${from}${unit}` : `${from}${RANGE_HYPHEN}${to}${unit}`
}

export function oneRoomSize(text) {
  if (!hasTwoRoomSizes(text)) return (text || '').replace(/(\d)\s*[-\u2013]\s*(\d)/g, `$1${RANGE_HYPHEN}$2`) || text
  const feet = range(figures(text, SQFT_ALL), 'sqft')
  const metres = figures(text, SQM_ALL)
  return metres.length > 1 ? `${feet} / ${range(metres, 'sqm')}` : feet
}

// The details rich text: rewrite only list lines that hold two sizes.
export function oneRoomSizeInHtml(html) {
  return (html || '').replace(/(<li[^>]*>)([^<]*)(<\/li>)/gi, (whole, open, text, close) => (hasTwoRoomSizes(text) ? `${open}${oneRoomSize(text)}${close}` : whole))
}

// The value to write for a Rooms field: sizes collapsed to one, every other field as given.
export function roomFieldValue(fieldSlug, value) {
  if (fieldSlug === 'size-label') return oneRoomSize(value)
  if (fieldSlug === 'room-description---details') return oneRoomSizeInHtml(value)
  return value
}

const listLines = (html) => [...(html || '').matchAll(/<li[^>]*>([^<]*)<\/li>/gi)].map((match) => match[1])

// Every room card or room page that would show two sizes, one entry per field.
export function roomSizeProblems(items) {
  const problems = []
  for (const item of items) {
    const fields = item.fieldData
    if (hasTwoRoomSizes(fields['size-label'])) problems.push({ slug: fields.slug, field: 'size-label', text: fields['size-label'] })
    const doubledLine = listLines(fields['room-description---details']).find(hasTwoRoomSizes)
    if (doubledLine) problems.push({ slug: fields.slug, field: 'room-description---details', text: doubledLine })
  }
  return problems
}
