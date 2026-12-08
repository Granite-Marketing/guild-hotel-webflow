import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { roomsQuizPicks } from '../../src/utils/roomsQuizResults'

/**
 * #634 unit check: the client's table (docs/specs/rooms-quiz-lookup) as it
 * ships in code. Every one of its 100 answer sets resolves to its main room
 * first, with the client's room count, and every card is one of the ten
 * rooms the table names (so the accessible rooms never show).
 */

interface ClientResult {
  room_id: string
  rooms_to_book: number
}
interface ClientTable {
  rooms: { id: string }[]
  results: Record<string, ClientResult>
}

const table = JSON.parse(readFileSync('docs/specs/rooms-quiz-lookup/lookup-data.json', 'utf8')) as ClientTable
const knownRooms = new Set(table.rooms.map((room) => room.id))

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
  test(`${key} resolves to its main room, then known rooms only`, () => {
    const [guests, stay, priority] = key.split('|').map(optionSlug)
    const picks = roomsQuizPicks(guests, stay, priority)
    expect(picks.length).toBeGreaterThan(0)
    expect(picks[0].room).toBe(result.room_id)
    expect(picks[0].box).toBe(result.rooms_to_book > 1 ? `${result.rooms_to_book}x Rooms` : undefined)
    for (const pick of picks) expect(knownRooms.has(pick.room)).toBe(true)
    expect(new Set(picks.map((pick) => pick.room)).size).toBe(picks.length)
  })
}

test('an answer set outside the table resolves to no rooms', () => {
  expect(roomsQuizPicks('two-guests', 'business-trip', 'not-an-option')).toEqual([])
})
