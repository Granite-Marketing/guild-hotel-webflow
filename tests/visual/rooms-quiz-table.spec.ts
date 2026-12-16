import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { roomsQuizRoom } from '../../src/utils/roomsQuizResults'

/**
 * RQ1 unit check (#794): the client's table of 14 Dec as it ships in code.
 * Every one of its 100 answer sets resolves to exactly the room it names.
 */

interface ClientTable {
  rooms: { id: string }[]
  results: Record<string, { room_id: string }>
}

const table = JSON.parse(
  readFileSync('docs/feedback/source/2026-12-16/rooms-quiz-lookup-data.json', 'utf8'),
) as ClientTable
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
  test(`${key} resolves to ${result.room_id}`, () => {
    const [guests, stay, priority] = key.split('|').map(optionSlug)
    expect(knownRooms.has(result.room_id)).toBe(true)
    expect(roomsQuizRoom(guests, stay, priority)).toBe(result.room_id)
  })
}

test('an answer set outside the table resolves to no room', () => {
  expect(roomsQuizRoom('two-guests', 'business-trip', 'not-an-option')).toBeUndefined()
})
