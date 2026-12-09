/**
 * Fixture entry for sticky-book.html: the same wiring index.ts uses for the
 * Sticky Book component, plus the modals script so the booking dialog opens.
 */

import { modals } from '../../../src/utils/modals'
import { stickyBook } from '../../../src/utils/stickyCta'

modals()
stickyBook()
