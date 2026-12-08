import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { roomsQuizPicks } from '../../src/utils/roomsQuizResults'

/**
 * #634 unit check: the client's table (docs/specs/rooms-quiz-lookup) as it
 * ships in code. Every one of its 100 answer sets resolves to its main room
 * first, with the client's room count, then its alternate (room and box),
 * and every card is one of the ten rooms the table names (so the accessible
 * rooms never show).
 */

interface ClientResult {
  room_id: string
  rooms_to_book: number
  alternate: string
}
interface ClientTable {
  rooms: { id: string; name: string }[]
  results: Record<string, ClientResult>
}

const table = JSON.parse(readFileSync('docs/specs/rooms-quiz-lookup/lookup-data.json', 'utf8')) as ClientTable
const knownRooms = new Set(table.rooms.map((room) => room.id))
const roomIdByName = new Map(table.rooms.map((room) => [room.name, room.id]))

const roomId = (name: string) => {
  const id = roomIdByName.get(name)
  if (!id) throw new Error(`Unknown room name in client table: "${name}"`)
  return id
}

// The client's free-text alternate as cards: "X with a high-floor request" is X boxed "High floor",
// "Two Xs" is X boxed "2x Rooms", "X plus Y" is both, "Room block", "Two or more rooms" and empty add none.
const alternatePicks = (alternate: string): { room: string; box?: string }[] => {
  if (alternate === '' || alternate === 'Room block' || alternate === 'Two or more rooms') return []
  const highFloor = alternate.match(/^(.+) with a high-floor request$/)
  if (highFloor) return [{ room: roomId(highFloor[1]), box: 'High floor' }]
  const two = alternate.match(/^Two (.+)s$/)
  if (two) return [{ room: roomId(two[1]), box: '2x Rooms' }]
  return alternate.split(' plus ').map((name) => ({ room: roomId(name) }))
}

// "Family & Friends" -> family-and-friends, "5+ guests" -> 5-plus-guests, as the Quiz Options slugs read.
const optionSlug = (label: string) =>
  label
    .toLowerCase()
    .replace('&', 'and')
    .replace('+', '-plus')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

test('the client table has 100 answer sets over ten rooms', () => {
  expect(Object.keys(table.results)).toHaveLength(100)
  expect(knownRooms.size).toBe(10)
})

for (const [key, result] of Object.entries(table.results)) {
  test(`${key} resolves to its main room, then its alternate, as the client table reads`, () => {
    const [guests, stay, priority] = key.split('|').map(optionSlug)
    const picks = roomsQuizPicks(guests, stay, priority)
    const main = { room: result.room_id, ...(result.rooms_to_book > 1 && { box: `${result.rooms_to_book}x Rooms` }) }
    expect(picks).toEqual([main, ...alternatePicks(result.alternate)])
    for (const pick of picks) expect(knownRooms.has(pick.room)).toBe(true)
    expect(new Set(picks.map((pick) => pick.room)).size).toBe(picks.length)
  })
}

test('the alternate parser covers every text shape and rejects unknown names', () => {
  expect(alternatePicks('Cozy King with a high-floor request')).toEqual([{ room: 'cozy-king', box: 'High floor' }])
  expect(alternatePicks('Two Cozy Kings')).toEqual([{ room: 'cozy-king', box: '2x Rooms' }])
  expect(alternatePicks('Guild Loft Suite plus Guild City Level Loft')).toEqual([
    { room: 'guild-loft-suite' },
    { room: 'guild-city-level-loft' },
  ])
  expect(alternatePicks('Room block')).toEqual([])
  expect(alternatePicks('Two or more rooms')).toEqual([])
  expect(alternatePicks('')).toEqual([])
  expect(() => alternatePicks('Penthouse')).toThrow()
})

test('an answer set outside the table resolves to no rooms', () => {
  expect(roomsQuizPicks('two-guests', 'business-trip', 'not-an-option')).toEqual([])
})
