status: done
approach: apply P2 #1 as written, after checking the new selector on every live page

- [x] check the selector on staging: 45 pages, all carry `.section_footer-links`
- [x] apply P2 #1: src/utils/navTheme.ts, tests/visual/nav-theme.spec.ts
- [x] checks: 2 footer tests fail without the class and pass with it; nav 10 of 10, factory 291 of 291, preflight and typecheck pass
- [x] stage report: docs/builds/748/reports/fix.md; commit f56babd
