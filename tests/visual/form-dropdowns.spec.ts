import { expect, test } from '@playwright/test'
import * as esbuild from 'esbuild'

import { dropdownCaseProblems } from '../../scripts/api/webflow/lib/dropdown-case.mjs'

// Choices read in sentence case BEFORE anything is picked (#839 fixed this on 23 Dec 2026 and a class edit undid it).
// The class below is the live one, lowercase included, so the embed has to win over it. Also runs in WebKit (WEBKIT=1).
const LIVE_CLASS = `
  .u-sr-only{position:absolute;clip-path:inset(50%)}
  select{display:block}
  .form-split-script-contact_input{font-family:Georgia}
  .form-split-script-contact_input.is-placeholder{font-family:monospace;letter-spacing:-.05em;text-transform:lowercase}`

const bundle = async (options: esbuild.BuildOptions) =>
  (await esbuild.build({ bundle: true, write: false, ...options })).outputFiles![0].text

test.beforeEach(async ({ page }) => {
  const css = await bundle({ entryPoints: ['src/layout-styles.css'] })
  const script = await bundle({
    stdin: {
      contents: `import { formPlaceholders } from './src/utils/formPlaceholders'; formPlaceholders()`,
      resolveDir: process.cwd(),
    },
  })
  await page.setContent(`<style>:root{--_typography---font-styles--body:Georgia;--_primitives---colors--accent:rgb(90, 20, 30)}${LIVE_CLASS}</style><style>${css}</style>
    <form><div><label for="topic">shoot Type</label>
      <select id="topic" name="Topic" class="form-split-script-contact_input is-select">
        <option value="">Select an option</option>
        <option value="Stay">Stay</option>
        <option value="film">film / Video for TV</option>
        <option>no value set</option>
      </select></div></form>`)
  await page.addScriptTag({ content: script })
})

// MUTATION: without the form-dropdowns.css import, or without the capitalising line in formPlaceholders.ts, this is red.
test('choices read in sentence case before anything is picked', async ({ page }) => {
  const select = page.locator('select')
  await expect(select).toHaveClass(/is-placeholder/)
  expect(await page.evaluate(dropdownCaseProblems)).toEqual([])
  expect(await select.locator('option').allTextContents()).toEqual([
    'Shoot Type', // the prompt starts with a capital in the open list too (28 Dec 2026)
    'Stay',
    'Film / Video for TV', // only the first letter changes
    'No value set',
  ])
  await expect(select.locator('option').nth(1)).toHaveCSS('font-family', 'Georgia')
})

test('the submitted values stay exactly as authored', async ({ page }) => {
  const values = await page.locator('option').evaluateAll((options) => options.map((option) => (option as HTMLOptionElement).value))
  expect(values).toEqual(['', 'Stay', 'film', 'no value set'])
})

// The open list starts with a capital, the closed field still reads like the text field beside it, until a choice is made.
test('the closed prompt looks like the neighbouring field and goes once something is picked', async ({ page }) => {
  const prompt = page.locator('[data-select-prompt]')
  const select = page.locator('select')
  await expect(prompt).toBeVisible()
  await expect(prompt).toHaveCSS('text-transform', 'lowercase')
  await expect(prompt).toHaveCSS('font-family', 'monospace')
  await expect(select).toHaveCSS('color', 'rgba(0, 0, 0, 0)')
  await expect(select.locator('option').first()).not.toHaveCSS('color', 'rgba(0, 0, 0, 0)')
  const [promptBox, selectBox] = [await prompt.boundingBox(), await select.boundingBox()]
  expect(Math.abs(promptBox!.x - selectBox!.x)).toBeLessThanOrEqual(1)
  expect(Math.abs(promptBox!.y - selectBox!.y)).toBeLessThanOrEqual(1)
  await select.selectOption('Stay')
  await expect(prompt).toBeHidden()
  await expect(select).not.toHaveCSS('color', 'rgba(0, 0, 0, 0)')
})
