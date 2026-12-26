import { expect, test } from '@playwright/test'
import * as esbuild from 'esbuild'

/** map: pin colours (SW-04), run against a stand-in for the Google Maps API, so no map load is billed. */

const bundle = async () => {
  const { outputFiles } = await esbuild.build({
    stdin: { contents: "import { map } from '$utils/map'; map()", resolveDir: '.' },
    bundle: true,
    write: false,
    tsconfig: 'tsconfig.json',
  })
  return outputFiles[0].text
}

const googleStandIn = `
  class GoogleMap { constructor(canvas) { this.canvas = canvas } getZoom() { return 15 } setZoom() {} fitBounds() {} panTo() {} }
  class OverlayView {
    setMap(map) { this.map = map; this.onAdd(); this.draw() }
    getPanes() { return { overlayMouseTarget: this.map.canvas } }
    getProjection() { return { fromLatLngToDivPixel: ({ lat, lng }) => ({ x: lng, y: lat }) } }
  }
  class LatLngBounds { extend() {} }
  window.google = { maps: { importLibrary: async () => ({ Map: GoogleMap, OverlayView, LatLngBounds }), event: { addListenerOnce() {} } } }`

test('places are copper with an army green ring, a selected place is terracotta, the hotel stays army green (SW-04)', async ({ page }) => {
  // MUTATION: the old ash green fill turns this red.
  await page.setContent(`
    <section><div data-map data-map-key="none" data-map-home="100,100" style="position:relative;width:600px;height:400px"></div>
      <div data-map-item="One" data-map-coordinates="200,200">One</div>
      <div data-map-item="Two" data-map-coordinates="300,400">Two</div></section>
    <script>${googleStandIn}</script>`)
  await page.addScriptTag({ content: await bundle() })
  const pins = () =>
    page.locator('.map_pin circle').evaluateAll((circles) => circles.map((circle) => [(circle as SVGElement).style.fill, (circle as SVGElement).style.stroke]))
  const copper = ['rgb(144, 110, 88)', 'rgb(41, 49, 12)']
  await expect.poll(pins).toEqual([copper, copper])
  expect(await page.locator('.map-home-pin').evaluate((pin) => getComputedStyle(pin).backgroundColor)).toBe('rgb(41, 49, 12)')
  await page.locator('.map_pin').first().click()
  expect(await pins()).toEqual([['rgb(242, 104, 73)', 'rgb(41, 49, 12)'], copper])
})
