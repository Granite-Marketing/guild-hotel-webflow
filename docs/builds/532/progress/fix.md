status: done
approach: apply the one gated_auto P2 (Offers auto-play uses slideNext so loop wraps), typecheck, browser-check the wrap at 1440, commit
- [x] fix gate feedback: switch auto-advance to slideNext: src/utils/offersSliderSplit.ts
- [x] preflight and pnpm check: clean
- [x] browser check counter wraps last -> 01 at 1440: 01..05,01 (headless fixture)
- [x] commit: 0c7c6e7
- [x] stage report: docs/builds/532/reports/fix.md
