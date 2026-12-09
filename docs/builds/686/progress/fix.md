status: done
approach: round 2: rewrite address text only inside mailto links; leave other links' text alone; test the predicate
- [x] fix gate feedback: P2 #1 in-link branch narrowed to mailto links: src/utils/emailLinks.ts
- [x] adversarial test for non-mailto hrefs: tests/factory/email-links.test.mjs
- [x] preflight and check: pass (tsc, 233 tests)
- [x] report: docs/builds/686/reports/fix.md
