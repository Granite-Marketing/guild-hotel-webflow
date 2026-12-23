# Implement decisions

- Unit cases split into a pure text function (node:test in tests/factory, no DOM library) plus DOM cases in a Playwright fixture; alternatives: add jsdom or linkedom; why: no approved libraries, existing unit tests are node:test on pure functions and DOM tests use Playwright fixtures; landed: brief for #877
- The live Done-when line (after release) is not done in this stage: release and footer URL change are an external side effect handled after merge; alternatives: release now; why: D2 tier 1 and CLAUDE.md publish approval; landed: implement.md
- Call placed right after dayNight() (night copy in place first) and before buttonHover, opticalAlign and all line-mask modules; alternatives: first call of all; why: dayNight swaps text, so orphans must be fixed on the final text; landed: brief for #877
- trackSplit sets reduceWhiteSpace: false for all tracked splits; alternatives: per-module option, accept split breaking the join; why: only setting that kept the join in the fixture; landed: 46da7db
