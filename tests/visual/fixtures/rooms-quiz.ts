/**
 * Fixture entry for rooms-quiz.html: runs hoverImageSwap (F25) and roomsQuiz
 * (F26) against the /rooms quiz markup. Results come from the client's table
 * in code, so CMS Nest is neither loaded nor simulated: its targets stay empty
 * and its `cmsnest` callback never fires, proving results do not wait for it.
 */

import { hoverImageSwap } from '../../../src/utils/hoverImageSwap'
import { roomsQuiz } from '../../../src/utils/roomsQuiz'

gsap.registerPlugin(ScrollTrigger)
hoverImageSwap()
roomsQuiz()
