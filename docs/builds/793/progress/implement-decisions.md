# Decisions: implement
- all three tickets built in parallel, one worktree each; alternatives: sequential; why: no blockers between them, only docs/reference/runtime-modules.md overlaps; landed: .claude/worktrees/t79x
- count box: a short block empties and hides a box still on the page, nothing can fill it; alternatives: CSS only; why: the box ships with "2x Rooms" text and the ticket wants it hidden and empty; landed: src/utils/roomsQuiz.ts clearRoom
- single card full width from 768px through the bundled quiz CSS; alternatives: Designer; why: class is added by code and must ship with this release; landed: docs/reference/site-head/rooms-quiz-crossfade.css
- a loading or stalled slide video moves on after 6s without progress; alternatives: 3s; why: the Dropbox clip takes about 3s to start on a phone; landed: src/utils/carouselVideo.ts, ASSUMPTIONS 1
- a section link frees the venue slider's scroll lock; alternatives: leave it; why: EV1 fails on /meetings without it; landed: src/utils/scrollEnlargeSnap.ts
- query strings: a link without one matches any, with one must match exactly; landed: src/utils/sectionLink.ts, ASSUMPTIONS 2
