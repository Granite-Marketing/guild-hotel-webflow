- Fix approach for C4: toggle pointer-events on each iframe from the existing Lenis updateClassName hook (queried at scroll start, so late iframes are covered), no html class or global stylesheet change; alternatives: restore lenis-scrolling class (spec forbids), a head CSS rule (needs a Webflow head paste, a hand step), MutationObserver registry (more code, same effect); why: per-element writes restyle only the iframes, and querying at each scroll start covers injected embeds; landed: implementer brief for #598
- Staging check path /dining/garden-terrace instead of the 404 ticket path; alternatives: escalate; why: same venue page, product value; landed: ASSUMPTIONS.md row 1

## Round 2

- Revert dist/index.js to base and leave the bundle rebuild to follow-up #605; alternatives: escalate an unlock for dist/index.js; why: the gate names it protected and the tests run against src, so nothing in the build needs the rebuilt bundle; landed: 69254fe, issue #605
