// Runs the real `pnpm staging-check` command, as package.json spells it, against a local server.
import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { IGNORE_LIST, ignoreListProblems } from '../../scripts/api/webflow/staging-check.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const PAGES = {
  '/': '<h1>Home</h1>',
  '/clean': '<h1>Clean</h1><script>console.log("fine"); console.warn("only a warning")</script>',
  '/throws': '<h1>Throws</h1><script>throw new TypeError("swiper is not ready")</script>',
  '/rejects': '<h1>Rejects</h1><script>Promise.reject(new Error("menu data never came"))</script>',
  '/console-error': '<h1>Logs</h1><script>console.error("gallery has no slides")</script>',
  '/missing-file': '<h1>Missing file</h1><script src="/gone.js"></script>',
  '/late': '<h1>Late</h1><div style="height:4000px"></div><p>End</p><script>new IntersectionObserver(([entry]) => { if (entry.isIntersecting) throw new Error("broke on scroll") }).observe(document.querySelector("p"))</script>',
  '/phone-only': '<h1>Phone</h1><script>if (matchMedia("(hover: none)").matches) throw new Error("tap code broke")</script>',
  '/desktop-only': '<h1>Desktop</h1><script>if (matchMedia("(hover: hover)").matches) throw new Error("hover code broke")</script>',
  '/dropdown-lowercase': '<h1>Form</h1><style>select{text-transform:lowercase}</style><select name="Topic"><option value="">topic</option><option value="Stay">Stay</option></select>',
  '/dropdown-fine': '<h1>Form</h1><select name="Topic"><option value="">Topic</option><option value="Stay">Stay</option></select>',
  '/handwriting-missing': '<h1>Page</h1><h2 class="new-heading" data-script-reveal="">Come and stay</h2>',
  '/handwriting-covered': '<style>html:not(.reveal-ready) .listed{animation:script-failsafe 0s 3s forwards}@keyframes script-failsafe{to{opacity:1}}</style><h1>Page</h1><h2 class="listed" data-script-reveal="">Come and stay</h2>',
  '/noisy': '<h1>Noisy</h1><script src="NOISE/widget.js"></script>',
  '/noisy-and-broken': '<h1>Noisy</h1><script src="NOISE/widget.js"></script><script>console.error("widget noise")</script>',
  '/noisy-and-widget-broken': '<h1>Noisy</h1><script src="NOISE/widget.js"></script><script src="NOISE/broken.js"></script>',
}

const listen = (handler) => new Promise((resolve) => {
  const server = http.createServer(handler)
  server.listen(0, '127.0.0.1', () => resolve(server))
})
const urlOf = (server) => `http://127.0.0.1:${server.address().port}`

let site
let noiseHost // a second origin, standing in for a third-party script
let temporaryDirectory
let requestedPaths = []
before(async () => {
  temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'staging-check-'))
  noiseHost = await listen((request, response) => {
    response.writeHead(200, { 'content-type': 'text/javascript' })
    response.end(request.url === '/widget.js' ? 'console.error("widget noise")' : 'console.error("widget really broke")')
  })
  site = await listen((request, response) => {
    requestedPaths.push(request.url)
    if (request.url === '/moved') {
      response.writeHead(301, { location: '/clean' })
      response.end()
      return
    }
    const body = PAGES[request.url]?.replaceAll('NOISE', urlOf(noiseHost))
    response.writeHead(body ? 200 : 404, { 'content-type': 'text/html' })
    response.end(`<!doctype html><link rel="icon" href="data:,">${body ?? 'not here'}`)
  })
})
after(() => {
  site.close()
  noiseHost.close()
  fs.rmSync(temporaryDirectory, { recursive: true, force: true })
})

const writeIgnoreList = (name, entries) => {
  const file = path.join(temporaryDirectory, name)
  fs.writeFileSync(file, JSON.stringify(entries))
  return file
}

/** Runs the command and resolves with its exit code and everything it printed. */
const runCheck = (...commandArguments) => new Promise((resolve, reject) => {
  requestedPaths = []
  const { scripts } = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))
  const [program, ...scriptArguments] = (scripts['staging-check'] ?? 'false').split(' ')
  const child = spawn(program, [...scriptArguments, '--base', urlOf(site), ...commandArguments], { cwd: ROOT })
  let output = ''
  child.stdout.on('data', (chunk) => { output += chunk })
  child.stderr.on('data', (chunk) => { output += chunk })
  child.on('error', reject)
  child.on('close', (exitCode) => resolve({ exitCode, output }))
})

// MUTATION: dropping the handwriting check from checkPage turns this red.
test('a handwriting heading missing from the pre-hide list fails', async () => {
  const { exitCode, output } = await runCheck('/handwriting-missing', '/handwriting-covered')
  assert.equal(exitCode, 1, output)
  assert.match(output, /FAIL \/handwriting-missing at 390: handwriting heading "Come and stay" \(\.new-heading\) is missing/)
  assert.match(output, /ok   \/handwriting-covered at 1440/)
})

// MUTATION: run on 10 Dec without the `weberror` listener, and again with the exit code fixed at 0 or width 390 dropped: red each time.
test('a page that throws fails the check at both widths, naming page, width and error text', async () => {
  const { exitCode, output } = await runCheck('/throws')
  assert.equal(exitCode, 1, output)
  for (const width of [390, 1440]) {
    assert.match(output, new RegExp(`FAIL /throws at ${width}: uncaught error: TypeError: swiper is not ready`))
    assert.match(output, new RegExp(`ok   / at ${width}`))
  }
})

// MUTATION: removing the Set that collapses repeated paths (10 Dec run) turned this red. Dropping Home from the
// list turned the throwing-page test above red.
test('clean pages pass, and Home is always opened; repeated paths are opened once per width', async () => {
  const { exitCode, output } = await runCheck('/clean', 'clean/', '/', '/clean')
  assert.equal(exitCode, 0, output)
  assert.deepEqual(requestedPaths.toSorted(), ['/', '/', '/clean', '/clean'])
  assert.match(output, /Passed: 4 page loads/)
})

// MUTATION: run on 10 Dec without the `console` listener, then without the scroll in openAndSettle (/late no longer breaks): red both times.
test('console errors, rejected promises, missing files and errors on scroll all fail', async () => {
  const { exitCode, output } = await runCheck('/console-error', '/rejects', '/missing-file', '/late')
  assert.equal(exitCode, 1, output)
  for (const width of [390, 1440]) {
    assert.match(output, new RegExp(`FAIL /console-error at ${width}: console error: gallery has no slides`))
    assert.match(output, new RegExp(`FAIL /rejects at ${width}: uncaught error: Error: menu data never came`))
    assert.match(output, new RegExp(`FAIL /missing-file at ${width}: console error: Failed to load resource.*404.*${urlOf(site)}/gone.js`))
    assert.match(output, new RegExp(`FAIL /late at ${width}: uncaught error: Error: broke on scroll`))
  }
})

// MUTATION: dropping the dropdown check from checkPage turns this red.
test('a dropdown whose choices show in lowercase before anything is picked fails', async () => {
  const { exitCode, output } = await runCheck('/dropdown-lowercase', '/dropdown-fine')
  assert.equal(exitCode, 1, output)
  for (const width of [390, 1440]) {
    assert.match(output, new RegExp(`FAIL /dropdown-lowercase at ${width}: dropdown "Topic" choice "Stay": text-transform is lowercase`))
    assert.match(output, new RegExp(`ok   /dropdown-fine at ${width}`))
  }
})

// MUTATION: run on 10 Dec without `isMobile` and `hasTouch` on the 390 context, then with both on at every width: red both times.
test('390 runs as a touch phone and 1440 as a desktop with a mouse, so code for only one of them is checked', async () => {
  const { exitCode, output } = await runCheck('/phone-only', '/desktop-only')
  assert.equal(exitCode, 1, output)
  assert.match(output, /FAIL \/phone-only at 390: uncaught error: Error: tap code broke/)
  assert.match(output, /ok   \/phone-only at 1440/)
  assert.match(output, /ok   \/desktop-only at 390/)
  assert.match(output, /FAIL \/desktop-only at 1440: uncaught error: Error: hover code broke/)
})

// MUTATION: run on 10 Dec with the HTTP status check, the caught load error, then the redirect check each switched off: red each time.
test('a page that cannot be checked fails: missing, redirected elsewhere, or no server at all', async () => {
  const { exitCode, output } = await runCheck('/nowhere', '/moved')
  assert.equal(exitCode, 1, output)
  assert.match(output, /FAIL \/nowhere at 390: page did not load: HTTP 404/)
  assert.match(output, /FAIL \/nowhere at 1440: page did not load: HTTP 404/)
  assert.match(output, /FAIL \/moved at 390: page was not checked: it redirects to .*\/clean/)

  const closed = await listen(() => {})
  const closedUrl = urlOf(closed)
  await new Promise((resolve) => closed.close(resolve))
  const unreachable = await runCheck('--base', closedUrl)
  assert.equal(unreachable.exitCode, 1, unreachable.output)
  assert.match(unreachable.output, /FAIL \/ at 390: page did not load: .*ERR_CONNECTION_REFUSED/)
})

// MUTATION: run on 10 Dec with the ignore match using the text only, the source only, then never matching: red each time.
test('listed noise is ignored; the same text from our own page, and other text from the same source, still fail', async () => {
  const ignoreList = writeIgnoreList('listed.json', [{ text: 'widget noise', sourceStartsWith: `${urlOf(noiseHost)}/`, reason: 'test noise' }])
  const listed = await runCheck('/noisy', '--ignore', ignoreList)
  assert.equal(listed.exitCode, 0, listed.output)
  assert.match(listed.output, /ok   \/noisy at 390 \(1 listed noise/)

  const broken = await runCheck('/noisy-and-broken', '--ignore', ignoreList)
  assert.equal(broken.exitCode, 1, broken.output)
  const failures = broken.output.split('\n').filter((line) => line.startsWith('FAIL'))
  assert.equal(failures.length, 2, broken.output)
  for (const failure of failures) assert.match(failure, new RegExp(`widget noise \\(${urlOf(site)}/noisy-and-broken\\)`))

  const widgetBroken = await runCheck('/noisy-and-widget-broken', '--ignore', ignoreList)
  assert.equal(widgetBroken.exitCode, 1, widgetBroken.output)
  assert.match(widgetBroken.output, /FAIL \/noisy-and-widget-broken at 390: console error: widget really broke/)
  assert.doesNotMatch(widgetBroken.output, /console error: widget noise/)

  const unlisted = await runCheck('/noisy')
  assert.equal(unlisted.exitCode, 1, unlisted.output)
})

// MUTATION: run on 10 Dec with the reason rule off, the list check not enforced, then the other-site check off: red each time.
test('the command refuses an ignore entry without a reason, and a path on another site', async () => {
  const ignoreList = writeIgnoreList('no-reason.json', [{ text: 'widget noise', sourceStartsWith: `${urlOf(noiseHost)}/` }])
  const noReason = await runCheck('--ignore', ignoreList)
  assert.equal(noReason.exitCode, 1, noReason.output)
  assert.match(noReason.output, /ignore entry 1 has no reason/)

  const otherSite = await runCheck('https://example.com/meetings')
  assert.equal(otherSite.exitCode, 1, otherSite.output)
  assert.match(otherSite.output, /is not a page on/)
})

// MUTATION: renaming `reason` in the second committed entry (10 Dec run) turned this red.
test('every committed ignore entry has text, a reason and a third-party source', () => {
  assert.deepEqual(ignoreListProblems(JSON.parse(fs.readFileSync(IGNORE_LIST, 'utf8'))), [])
})

// MUTATION: checking only that a source sits inside our addresses, not that it contains them (10 Dec run), let https://cdn.jsdelivr.net/ through: red.
test('an ignore entry may not reach our own bundle, pages or content, however broad its source', () => {
  for (const sourceStartsWith of [
    'https://cdn.jsdelivr.net/', 'https://cdn.jsdelivr.net/gh/Granite-Marketing/guild-hotel-webflow@v1.3.66/dist/index.js',
    'https://the-guild-hotel-c34e71.webflow.io/', 'https://cdn.prod.website-files.com/6ad6405eae8eac6d7b7c41a3/js/',
  ]) {
    assert.deepEqual(ignoreListProblems([{ text: 'boom', sourceStartsWith, reason: 'noise' }]), ['ignore entry 1 covers our own code or pages'])
  }
  assert.equal(ignoreListProblems([{ text: ' ', sourceStartsWith: 'https://', reason: 'noise' }]).length, 2)
})
