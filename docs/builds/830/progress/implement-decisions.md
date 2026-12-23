# Implement decisions

- Run all three tickets at once in nested worktrees (.claude/worktrees/t841, t842, t843); alternatives: sequential; why: no blocking edges and disjoint files (roomsQuiz, bookingLinks/index.ts, anchorScroll); landed: progress/implement.md
- #842 regenerated where-used.md/json from a read-only staging crawl (brings ~600 lines of unrelated drift); alternatives: hand edit; why: the file is generated and the drift is real staging state; landed: d5bc098
- #843 fix lives in lenisGsap.ts (capped duration 0.8s, re-aim on body resize, up to 3 arrival corrections); the subnav shares the same options so it also gets the shorter duration; alternatives: fix only in anchorScroll.ts; why: the measure-once fault is in the Lenis anchor path every anchor uses; landed: 98b8604
- visual-capture at 390/1440 on staging skipped: code changes are not live until a release and footer URL change, so staging would show the old bundle; fixtures cover both widths; landed: implement.md
