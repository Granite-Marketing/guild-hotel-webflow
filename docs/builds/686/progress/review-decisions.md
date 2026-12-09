# Review decisions

## Round 1
- ce-code-review ran the full spine (helper hard_block_full: size_band large, 204 exec lines); alternatives: lite/focused; why: the helper floor cannot be talked down; landed: docs/builds/686/review/ce-code-review.json
- adversarial lens runs in-process on Sonnet, no cross-model peer; alternatives: Codex peer via acpx; why: the build stage pins every helper to Sonnet and this is a client repo, so no code leaves the machine through another provider; landed: ce-code-review coverage
- roster: correctness, project-standards (CLAUDE.md + canon), testing, maintainability, julik-frontend-races, adversarial; skipped security (no auth/secret surface, DOM writes use textContent), learnings (no docs/solutions match), api-contract, performance, reliability; no plan passed (stage forbids it); landed: same
- DOM-wiring test gap graded P2, not P1; alternatives: P1 as an unmet Done-when line; why: each behaviour the Done-when test line names (address to link with subject, UTMs carried across pages, thanks with and without a name) is tested at helper level; only the input insertion and listener wiring are not; landed: docs/builds/686/review.md finding #2
- non-mailto anchor finding marked gated_auto; alternatives: manual; why: the fix stays on the touched line 105 (skip text in non-mailto anchors); landed: review.md #1
- verdict fix-first; alternatives: ready; why: two P2s are cheap and one is a visible site-wide mismatch; landed: review.md

## Round 2
- #1 graded resolved; alternatives: unresolved because the fix is not the literal one-line swap; why: the literal swap would nest a link inside a non-mailto anchor, the applied version returns for all links and rewrites text only for mailto ones, with a test; landed: docs/builds/686/review.md Previous round
- non-mailto-link address left as plain text not raised as a Done-when regression; alternatives: P1 for F6 "every address is an outreach link"; why: it is round 1's own recommended fix and keeps label and target honest; landed: review.md Spec
- verdict ready; alternatives: fix-first on unresolved P2 #2; why: #2 is manual (not auto-fixed by the next round), the remaining are P3 residuals; landed: review.md Verdict
