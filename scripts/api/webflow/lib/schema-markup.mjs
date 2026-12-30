import { isDeepStrictEqual } from 'node:util'

export const publishedSchemas = (html) =>
  [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map((match) => match[1])

// What is wrong with a published page's JSON-LD, or null when it has one block equal to its file.
export const schemaProblem = (html, expected) => {
  const found = publishedSchemas(html)
  if (found.length !== 1) return `${found.length} schema blocks, expected 1`
  try {
    return isDeepStrictEqual(JSON.parse(found[0]), expected) ? null : 'differs from its file'
  } catch {
    return 'schema does not parse'
  }
}
