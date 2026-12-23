status: done
approach: apply the three gated_auto review findings narrowly, then check, format, commit

- [x] P1 #1 restore nav-delay bound in hero-load-order test: tests/factory/hero-load-order.test.mjs
- [x] P2 #2 reduced-motion caption waits for docked button, plus test: src/utils/scrollEnlargeSnap.ts, tests/visual/room-caption.spec.ts
- [x] P2 #3 V6 padding test measures all four sides: tests/visual/room-caption.spec.ts
- [x] preflight, pnpm check, build, targeted tests: room-caption 8/8 pass, test:factory only the known docs-cleanup red
- [x] format and commit: see git log
- [x] stage report: docs/builds/854/reports/fix.md
