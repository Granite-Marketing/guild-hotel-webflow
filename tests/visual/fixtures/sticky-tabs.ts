/**
 * Fixture entry for sticky-tabs.html: puts the page shape named by ?page= in
 * place, then runs the scroll engine and stickyTabs in bundle order. Built in
 * memory by the Playwright spec.
 */

import { smoothScroll } from '../../../src/utils/smoothScroll'
import { stickyTabs } from '../../../src/utils/stickyTabs'

const pageName = new URLSearchParams(location.search).get('page') ?? 'neighborhood'
const template = document.querySelector<HTMLTemplateElement>(`template[data-page="${pageName}"]`)
if (template) document.getElementById('page')?.append(template.content.cloneNode(true))

smoothScroll.init()
stickyTabs()
