/**
 * The client's rooms quiz table (#634, docs/specs/rooms-quiz-lookup, 2 Dec):
 * every answer set, keyed `guests|stay|priority` by Quiz Options slug, lists
 * the cards to show in order: the main room, then its alternate. `box` is the
 * card's corner box text: the client's room count ("2x Rooms") or a request
 * ("High floor"). Text-only alternates are resolved here: "Two X" is X with
 * "2x Rooms", "X plus Y" is both, "Room block" and "Two or more rooms" add no
 * card (the 5+ line covers them). Room ids are the Rooms CMS slugs. The four
 * accessible rooms are not in the client's table, so they never show.
 * Changing a result means editing this table and releasing.
 */

export interface RoomsQuizPick {
  room: string
  box?: string
}

// The Quiz Options item "Elevator proximity" becomes "Best value" (spec Q3); until that CMS rename lands the old slug answers the same.
const PRIORITY_ALIASES: Record<string, string> = { 'elevator-proximity': 'best-value' }

const RESULTS: Record<string, RoomsQuizPick[]> = {
  'just-me|couples-getaway|spaciousness': [{ room: 'guild-city-level-loft' }, { room: 'guild-corner-loft-suite' }],
  'just-me|couples-getaway|best-value': [{ room: 'cozy-king' }, { room: 'cozy-queen' }],
  'just-me|couples-getaway|courtyard-view': [{ room: 'cozy-courtyard-king' }, { room: 'cozy-courtyard-queen' }],
  'just-me|couples-getaway|street-view': [{ room: 'guild-city-level-loft' }, { room: 'guild-loft-suite' }],
  'just-me|couples-getaway|quiet': [{ room: 'city-level-below-ground' }, { room: 'cozy-king', box: 'High floor' }],
  'just-me|business-trip|spaciousness': [{ room: 'city-level-below-ground' }, { room: 'guild-city-level-loft' }],
  'just-me|business-trip|best-value': [{ room: 'cozy-queen' }, { room: 'cozy-king' }],
  'just-me|business-trip|courtyard-view': [{ room: 'cozy-courtyard-queen' }, { room: 'cozy-courtyard-king' }],
  'just-me|business-trip|street-view': [{ room: 'guild-city-level-loft' }, { room: 'guild-loft-suite' }],
  'just-me|business-trip|quiet': [{ room: 'city-level-below-ground' }, { room: 'cozy-king', box: 'High floor' }],
  'just-me|family-and-friends|spaciousness': [{ room: 'guild-city-level-loft' }, { room: 'city-level-below-ground' }],
  'just-me|family-and-friends|best-value': [{ room: 'cozy-queen' }, { room: 'cozy-king' }],
  'just-me|family-and-friends|courtyard-view': [{ room: 'cozy-courtyard-queen' }, { room: 'cozy-courtyard-king' }],
  'just-me|family-and-friends|street-view': [{ room: 'guild-city-level-loft' }, { room: 'guild-loft-suite' }],
  'just-me|family-and-friends|quiet': [{ room: 'city-level-below-ground' }, { room: 'cozy-queen', box: 'High floor' }],
  'just-me|celebration|spaciousness': [{ room: 'guild-corner-loft-suite' }, { room: 'guild-loft-suite' }],
  'just-me|celebration|best-value': [{ room: 'cozy-queen' }, { room: 'cozy-king' }],
  'just-me|celebration|courtyard-view': [{ room: 'cozy-courtyard-king' }, { room: 'cozy-courtyard-queen' }],
  'just-me|celebration|street-view': [{ room: 'guild-loft-suite' }, { room: 'guild-corner-loft-suite' }],
  'just-me|celebration|quiet': [{ room: 'city-level-below-ground' }, { room: 'guild-corner-loft-suite', box: 'High floor' }],
  'just-me|extended-stay|spaciousness': [{ room: 'guild-loft-suite' }, { room: 'guild-corner-loft-suite' }],
  'just-me|extended-stay|best-value': [{ room: 'cozy-king' }, { room: 'city-level-below-ground' }],
  'just-me|extended-stay|courtyard-view': [{ room: 'cozy-courtyard-king' }, { room: 'cozy-courtyard-queen' }],
  'just-me|extended-stay|street-view': [{ room: 'guild-loft-suite' }, { room: 'guild-city-level-loft' }],
  'just-me|extended-stay|quiet': [{ room: 'city-level-below-ground' }, { room: 'cozy-king', box: 'High floor' }],
  'two-guests|couples-getaway|spaciousness': [{ room: 'guild-corner-loft-suite' }, { room: 'guild-loft-suite' }],
  'two-guests|couples-getaway|best-value': [{ room: 'cozy-king' }, { room: 'cozy-courtyard-king' }],
  'two-guests|couples-getaway|courtyard-view': [{ room: 'cozy-courtyard-king' }],
  'two-guests|couples-getaway|street-view': [{ room: 'guild-city-level-loft' }, { room: 'guild-loft-suite' }],
  'two-guests|couples-getaway|quiet': [{ room: 'city-level-below-ground' }, { room: 'cozy-king', box: 'High floor' }],
  'two-guests|business-trip|spaciousness': [{ room: 'guild-loft-suite' }, { room: 'city-level-below-ground' }],
  'two-guests|business-trip|best-value': [{ room: 'cozy-king' }, { room: 'guild-double' }],
  'two-guests|business-trip|courtyard-view': [{ room: 'cozy-courtyard-king' }],
  'two-guests|business-trip|street-view': [{ room: 'guild-city-level-loft' }, { room: 'guild-loft-suite' }],
  'two-guests|business-trip|quiet': [{ room: 'city-level-below-ground' }, { room: 'cozy-king', box: 'High floor' }],
  'two-guests|family-and-friends|spaciousness': [{ room: 'guild-loft-suite' }, { room: 'guild-double' }],
  'two-guests|family-and-friends|best-value': [{ room: 'guild-double' }, { room: 'cozy-king' }],
  'two-guests|family-and-friends|courtyard-view': [{ room: 'cozy-courtyard-king' }, { room: 'cozy-courtyard-queen', box: '2x Rooms' }],
  'two-guests|family-and-friends|street-view': [{ room: 'guild-loft-suite' }, { room: 'guild-city-level-loft' }],
  'two-guests|family-and-friends|quiet': [{ room: 'guild-double' }, { room: 'city-level-below-ground' }],
  'two-guests|celebration|spaciousness': [{ room: 'guild-corner-loft-suite' }, { room: 'two-bedroom-loft-suite' }],
  'two-guests|celebration|best-value': [{ room: 'cozy-king' }, { room: 'guild-city-level-loft' }],
  'two-guests|celebration|courtyard-view': [{ room: 'cozy-courtyard-king' }],
  'two-guests|celebration|street-view': [{ room: 'guild-loft-suite' }, { room: 'guild-corner-loft-suite' }],
  'two-guests|celebration|quiet': [{ room: 'city-level-below-ground' }, { room: 'guild-corner-loft-suite', box: 'High floor' }],
  'two-guests|extended-stay|spaciousness': [{ room: 'guild-corner-loft-suite' }, { room: 'guild-loft-suite' }],
  'two-guests|extended-stay|best-value': [{ room: 'cozy-king' }, { room: 'city-level-below-ground' }],
  'two-guests|extended-stay|courtyard-view': [{ room: 'cozy-courtyard-king' }],
  'two-guests|extended-stay|street-view': [{ room: 'guild-loft-suite' }, { room: 'guild-city-level-loft' }],
  'two-guests|extended-stay|quiet': [{ room: 'city-level-below-ground' }, { room: 'guild-loft-suite', box: 'High floor' }],
  '3-4-guests|couples-getaway|spaciousness': [{ room: 'two-bedroom-loft-suite' }, { room: 'guild-corner-loft-suite' }],
  '3-4-guests|couples-getaway|best-value': [{ room: 'guild-double' }, { room: 'cozy-king', box: '2x Rooms' }],
  '3-4-guests|couples-getaway|courtyard-view': [{ room: 'cozy-courtyard-king', box: '2x Rooms' }],
  '3-4-guests|couples-getaway|street-view': [{ room: 'guild-city-level-loft', box: '2x Rooms' }, { room: 'guild-loft-suite' }],
  '3-4-guests|couples-getaway|quiet': [{ room: 'city-level-below-ground', box: '2x Rooms' }, { room: 'guild-double' }],
  '3-4-guests|business-trip|spaciousness': [{ room: 'guild-corner-loft-suite' }, { room: 'two-bedroom-loft-suite' }],
  '3-4-guests|business-trip|best-value': [{ room: 'guild-double' }],
  '3-4-guests|business-trip|courtyard-view': [{ room: 'cozy-courtyard-king', box: '2x Rooms' }, { room: 'guild-double' }],
  '3-4-guests|business-trip|street-view': [{ room: 'guild-loft-suite' }],
  '3-4-guests|business-trip|quiet': [{ room: 'guild-double' }],
  '3-4-guests|family-and-friends|spaciousness': [{ room: 'guild-corner-loft-suite' }, { room: 'two-bedroom-loft-suite' }],
  '3-4-guests|family-and-friends|best-value': [{ room: 'guild-double' }],
  '3-4-guests|family-and-friends|courtyard-view': [{ room: 'cozy-courtyard-king', box: '2x Rooms' }, { room: 'guild-double' }],
  '3-4-guests|family-and-friends|street-view': [{ room: 'guild-loft-suite' }],
  '3-4-guests|family-and-friends|quiet': [{ room: 'guild-double' }],
  '3-4-guests|celebration|spaciousness': [{ room: 'two-bedroom-loft-suite' }, { room: 'guild-corner-loft-suite' }],
  '3-4-guests|celebration|best-value': [{ room: 'guild-double' }, { room: 'guild-loft-suite' }],
  '3-4-guests|celebration|courtyard-view': [{ room: 'cozy-courtyard-king', box: '2x Rooms' }, { room: 'guild-corner-loft-suite' }],
  '3-4-guests|celebration|street-view': [{ room: 'guild-loft-suite' }, { room: 'guild-corner-loft-suite' }],
  '3-4-guests|celebration|quiet': [{ room: 'two-bedroom-loft-suite' }, { room: 'guild-double' }],
  '3-4-guests|extended-stay|spaciousness': [{ room: 'two-bedroom-loft-suite' }, { room: 'guild-corner-loft-suite' }],
  '3-4-guests|extended-stay|best-value': [{ room: 'guild-double' }, { room: 'guild-loft-suite' }],
  '3-4-guests|extended-stay|courtyard-view': [{ room: 'cozy-courtyard-king', box: '2x Rooms' }, { room: 'guild-loft-suite' }],
  '3-4-guests|extended-stay|street-view': [{ room: 'guild-loft-suite' }],
  '3-4-guests|extended-stay|quiet': [{ room: 'guild-double' }, { room: 'guild-corner-loft-suite', box: 'High floor' }],
  '5-plus-guests|couples-getaway|spaciousness': [{ room: 'two-bedroom-loft-suite' }],
  '5-plus-guests|couples-getaway|best-value': [{ room: 'guild-double', box: '2x Rooms' }, { room: 'two-bedroom-loft-suite' }],
  '5-plus-guests|couples-getaway|courtyard-view': [{ room: 'cozy-courtyard-king', box: '3x Rooms' }, { room: 'two-bedroom-loft-suite' }],
  '5-plus-guests|couples-getaway|street-view': [{ room: 'two-bedroom-loft-suite' }, { room: 'guild-loft-suite' }, { room: 'guild-city-level-loft' }],
  '5-plus-guests|couples-getaway|quiet': [{ room: 'two-bedroom-loft-suite' }],
  '5-plus-guests|business-trip|spaciousness': [{ room: 'two-bedroom-loft-suite' }],
  '5-plus-guests|business-trip|best-value': [{ room: 'guild-double', box: '2x Rooms' }],
  '5-plus-guests|business-trip|courtyard-view': [{ room: 'cozy-courtyard-king', box: '3x Rooms' }, { room: 'two-bedroom-loft-suite' }],
  '5-plus-guests|business-trip|street-view': [{ room: 'two-bedroom-loft-suite' }, { room: 'guild-loft-suite' }, { room: 'guild-city-level-loft' }],
  '5-plus-guests|business-trip|quiet': [{ room: 'two-bedroom-loft-suite' }],
  '5-plus-guests|family-and-friends|spaciousness': [{ room: 'two-bedroom-loft-suite' }],
  '5-plus-guests|family-and-friends|best-value': [{ room: 'guild-double', box: '2x Rooms' }, { room: 'two-bedroom-loft-suite' }],
  '5-plus-guests|family-and-friends|courtyard-view': [{ room: 'cozy-courtyard-king', box: '3x Rooms' }, { room: 'two-bedroom-loft-suite' }],
  '5-plus-guests|family-and-friends|street-view': [{ room: 'two-bedroom-loft-suite' }, { room: 'guild-loft-suite' }, { room: 'guild-city-level-loft' }],
  '5-plus-guests|family-and-friends|quiet': [{ room: 'two-bedroom-loft-suite' }],
  '5-plus-guests|celebration|spaciousness': [{ room: 'two-bedroom-loft-suite' }],
  '5-plus-guests|celebration|best-value': [{ room: 'guild-double', box: '2x Rooms' }, { room: 'two-bedroom-loft-suite' }],
  '5-plus-guests|celebration|courtyard-view': [{ room: 'cozy-courtyard-king', box: '3x Rooms' }, { room: 'two-bedroom-loft-suite' }],
  '5-plus-guests|celebration|street-view': [{ room: 'two-bedroom-loft-suite' }, { room: 'guild-loft-suite' }, { room: 'guild-city-level-loft' }],
  '5-plus-guests|celebration|quiet': [{ room: 'two-bedroom-loft-suite' }],
  '5-plus-guests|extended-stay|spaciousness': [{ room: 'two-bedroom-loft-suite' }],
  '5-plus-guests|extended-stay|best-value': [{ room: 'guild-double', box: '2x Rooms' }, { room: 'two-bedroom-loft-suite' }],
  '5-plus-guests|extended-stay|courtyard-view': [{ room: 'cozy-courtyard-king', box: '3x Rooms' }, { room: 'two-bedroom-loft-suite' }],
  '5-plus-guests|extended-stay|street-view': [{ room: 'two-bedroom-loft-suite' }, { room: 'guild-loft-suite' }, { room: 'guild-city-level-loft' }],
  '5-plus-guests|extended-stay|quiet': [{ room: 'two-bedroom-loft-suite' }],
}

export const roomsQuizPicks = (guests: string, stay: string, priority: string): RoomsQuizPick[] =>
  RESULTS[`${guests}|${stay}|${PRIORITY_ALIASES[priority] ?? priority}`] ?? []
