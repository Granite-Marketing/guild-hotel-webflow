#!/usr/bin/env node
// Staging check: opens Home and every page path given, headless at 390 (as a touch phone) and 1440 wide, and fails on any
// uncaught page error, any console error, any page that does not load, any dropdown choice shown in lowercase
// and any handwriting heading that would flash before it draws. Read only: page loads (GET) are the only network use.
// Usage: pnpm staging-check [/meetings /rooms/cozy-king ...] [--base <url>] [--ignore <list.json>]
// Exit code 0 means every page loaded without an error. Third-party noise is ignored only through
// staging-check-ignore.json: an entry needs the exact error text, the start of the URL it comes from, and a reason.
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { readJson } from './lib/catalogue-helpers.mjs'
import { openAndSettle, openBrowser } from './lib/copy-check-browser.mjs'
import { dropdownCaseProblems } from './lib/dropdown-case.mjs'
import { handwritingCoverProblems } from './lib/handwriting-cover.mjs'
import { STAGING } from './copy-check.mjs'

export const IGNORE_LIST = path.join(path.dirname(fileURLToPath(import.meta.url)), 'staging-check-ignore.json')
const PHONE_WIDTH = 390 // opened as a touch phone, so modules that branch on hover or pointer type run their phone code
const WIDTHS = [PHONE_WIDTH, 1440]
const WORKERS = 4
// Places that serve our own code and content. An ignore entry may never reach any of them.
const FIRST_PARTY = [`${STAGING}/`, 'https://cdn.jsdelivr.net/gh/Granite-Marketing/', 'https://cdn.prod.website-files.com/']

const withoutTrailingSlash = (pathname) => pathname.replace(/\/+$/, '') || '/'

export function parseArguments(argv) {
  const options = { base: STAGING, ignore: IGNORE_LIST }
  const requested = ['/']
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index]
    if (argument === '--') continue // pnpm passes its own separator through
    if (!argument.startsWith('--')) {
      requested.push(argument)
      continue
    }
    index += 1
    if (!['--base', '--ignore'].includes(argument) || argv[index] === undefined) throw new Error(`unknown or incomplete option ${argument}`)
    options[argument.slice(2)] = argv[index]
  }
  const base = new URL(options.base).origin
  const pagePaths = requested.map((pagePath) => {
    const url = new URL(pagePath, base)
    if (url.origin !== base) throw new Error(`${pagePath} is not a page on ${base}`)
    return withoutTrailingSlash(url.pathname) + url.search
  })
  return { base, ignore: path.resolve(options.ignore), pagePaths: [...new Set(pagePaths)] }
}

/** Everything wrong with an ignore list, as sentences. An empty array means the list may be used. */
export function ignoreListProblems(entries, firstParty = FIRST_PARTY) {
  return entries.flatMap(({ text, sourceStartsWith, reason }, index) => {
    const problems = []
    if (!text?.trim()) problems.push('has no text')
    if (!reason?.trim()) problems.push('has no reason')
    if (!/^https?:\/\/[^/]+\//.test(sourceStartsWith ?? '')) problems.push('needs a sourceStartsWith URL with a host and a path')
    else if (firstParty.some((address) => address.startsWith(sourceStartsWith) || sourceStartsWith.startsWith(address))) problems.push('covers our own code or pages')
    return problems.map((problem) => `ignore entry ${index + 1} ${problem}`)
  })
}

const isIgnored = (found, ignoreList) =>
  ignoreList.some((entry) => found.text === entry.text && found.source.startsWith(entry.sourceStartsWith))

/** Opens one page at one width. Returns its failures as printable text, and how many listed noise messages it skipped. */
async function checkPage(browser, { base, pagePath, width }, ignoreList) {
  const isPhone = width === PHONE_WIDTH
  const context = await browser.newContext({ viewport: { width, height: 900 }, isMobile: isPhone, hasTouch: isPhone })
  const found = []
  // Attached before the page exists, so an error during the very first script is caught.
  context.on('weberror', (webError) => found.push({ kind: 'uncaught error', text: String(webError.error()), source: webError.location().url }))
  context.on('console', (message) => {
    if (message.type() === 'error') found.push({ kind: 'console error', text: message.text(), source: message.location().url })
  })
  const loadFailures = []
  try {
    const page = await context.newPage()
    const visit = await openAndSettle(page, base + pagePath)
    if (visit.status === 'failed') loadFailures.push(`page did not load: ${visit.error}`)
    const landed = new URL(page.url())
    if (landed.origin !== base || withoutTrailingSlash(landed.pathname) !== pagePath.split('?')[0]) {
      loadFailures.push(`page was not checked: it redirects to ${landed.href}`)
    }
    loadFailures.push(...(await page.evaluate(dropdownCaseProblems)), ...(await page.evaluate(handwritingCoverProblems)))
  } catch (error) {
    loadFailures.push(`page did not load: ${String(error.message).split('\n')[0]}`)
  } finally {
    await context.close()
  }
  const failures = found.filter((item) => !isIgnored(item, ignoreList))
    .map(({ kind, text, source }) => `${kind}: ${text.replace(/\s+/g, ' ').trim() || '(no text)'}${source ? ` (${source})` : ''}`)
  return { failures: [...new Set([...loadFailures, ...failures])], ignoredCount: found.length - failures.length }
}

export async function main(argv) {
  const { base, ignore, pagePaths } = parseArguments(argv)
  const ignoreList = readJson(ignore)
  const problems = ignoreListProblems(ignoreList, [...FIRST_PARTY, `${base}/`])
  if (problems.length > 0) throw new Error(`${ignore}: ${problems.join('; ')}`)

  const visits = pagePaths.flatMap((pagePath) => WIDTHS.map((width) => ({ base, pagePath, width })))
  console.log(`Checking ${pagePaths.length} page(s) on ${base} at ${WIDTHS.join(' and ')}`)
  const browser = await openBrowser()
  const queue = [...visits]
  const worker = async () => {
    for (let visit; (visit = queue.shift()); ) Object.assign(visit, await checkPage(browser, visit, ignoreList))
  }
  try {
    await Promise.all(Array.from({ length: WORKERS }, worker))
  } finally {
    await browser.close()
  }

  for (const { pagePath, width, failures, ignoredCount } of visits) {
    if (failures.length === 0) console.log(`ok   ${pagePath} at ${width}${ignoredCount ? ` (${ignoredCount} listed noise messages ignored)` : ''}`)
    for (const failure of failures) console.log(`FAIL ${pagePath} at ${width}: ${failure}`)
  }
  const failedCount = visits.filter((visit) => visit.failures.length > 0).length
  console.log(failedCount === 0 ? `Passed: ${visits.length} page loads, no browser errors.` : `Failed: ${failedCount} of ${visits.length} page loads.`)
  return failedCount === 0
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).then(
    (passed) => { process.exitCode = passed ? 0 : 1 },
    (error) => { console.error(`Staging check could not run: ${error.message}`); process.exitCode = 1 },
  )
}
