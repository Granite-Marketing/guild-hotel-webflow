status: complete

## Tickets
- #634: merge commit 6a38a7b (work d3b9268). Tests added: tests/visual/rooms-quiz-table.spec.ts (100 client rows: main room first, client count, known rooms only, no duplicates; unknown key gives none); tests/visual/rooms-quiz.spec.ts rewritten for table results (Q1 at 390 and 1440, no-alternate full width, main before alternate against CMS order, no Nest wait and old lines never show, Q2 accessible rooms, Q5 2x and 3x boxes, Q6 5+ line only for 5+, Q7 high floor, Two X, plus, room block, restart clears boxes and 5+ line, elevator-proximity alias); fixture now holds the ten table rooms plus the four accessible rooms, count boxes and the 5+ line.
- #633 Q8 (added by the coordinator mid-stage): Rooms Template page id joined the stickyCta page id list in src/index.ts, same commit.

## Red runs
- New rooms-quiz.spec against the old roomsQuiz.ts: 6 of 7 sampled tests red (Q1 1440, no alternate, no Nest wait, Q5 2x, Q6, Q7 high floor).
- rooms-quiz-table.spec before roomsQuizResults.ts existed: module not found.
- Q2 guard (MUTATION comment): planting society-king into the two-guests|business-trip|best-value row turned it red; reverted, green.

## Suite
- pnpm check, build:check, test:factory (218 pass) green.
- Playwright: all new quiz tests green. Pre-existing failures, identical on main code: rooms-quiz "focuses its question" and heading-tags-420 focus (flaky), gallery-canvas x3, media-video x2, sticky-cta x4, history-sticky-year x1, scroll-enlarge-snap and scroll-length-toolbar under load.
- No eslint or prettier installed in the repo; no lint run.
- visual-capture: /rooms and /rooms/cozy-king at 390 and 1440 captured, no layout breaks (staging, quiz unanswered).

## Assumptions
- ASSUMPTIONS.md rows 1 (elevator-proximity alias) and 2 (shown cards moved to table order).
