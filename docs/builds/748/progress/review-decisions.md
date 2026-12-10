# Review decisions

## Round 1
- full review depth (helper floor: uncounted binary evidence files); alternatives: lite, focused; why: the skill's floor cannot be talked down; landed: /tmp/compound-engineering-1000/ce-code-review/20261210-130621-77dfea47
- adversarial lens runs in-process on Sonnet, no external cross-model peer; alternatives: codex or grok peer; why: it would send private client code to another company without an explicit request, and this stage allows Sonnet helpers only; landed: review/ce-code-review.json coverage
- builder files (implement, assumptions, progress, reports) cut from the diff given to reviewers; alternatives: full diff; why: blank-slate rule; landed: /tmp/compound-engineering-1000/ce-code-review/20261210-130621-77dfea47/full.diff
- step 1's merge, validator and report leaves skipped; alternatives: launch all three; why: no reviewer returned a finding and the lead checked the only one directly; landed: review/ce-code-review.json coverage notes
- footer tag selector graded P2 gated_auto; alternatives: P1, P3; why: breaks a written repo rule, no visible effect on staging today, fix stays on changed lines; landed: review.md #1
- 4 red sticky-cta.spec.ts tests not counted as a finding; alternatives: P1 for an unmet Done-when line; why: identical failures on base, already tracked in #718; landed: review.md Spec

## Round 2
- finding #1 resolved; alternatives: unresolved because src/utils/CLAUDE.md says `.footer`; why: staging has `.section_footer-links` on all 12 pages read, and round 1 asked for that class; landed: review.md Previous round
- no new findings; alternatives: raise the wrong class in src/utils/CLAUDE.md; why: protected file, outside the delta, already filed as #762; landed: review.md Standards
