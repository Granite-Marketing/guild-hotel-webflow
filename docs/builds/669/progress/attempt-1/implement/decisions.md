- Treat this attempt as verify-and-finish: tickets #670-#674 are merged and the plans deletion Stephen approved is commit 968c366; alternatives: rebuild tickets; why: commits on the branch stay and match the issue; landed: progress/implement.md

## Round 8
- Revert CLAUDE.md, .claude/build.json and .claude/settings.json to base and hand the prepared versions to follow-up #682; alternatives: escalate again citing Stephen's unlock; why: the gate feedback is deterministic and says the pipeline never edits repo guidance mid-build, so this replaces the round-7 entry that kept them; landed: 01d4f2d, docs/builds/669/prepared-guidance/
- Accept two failing factory checks (CLAUDE.md size, old-folder mentions in CLAUDE.md and build.json) rather than edit the tests; why: tests are the contract and the failures are caused only by the required revert; landed: implement.md Fix round 1

## Round 9
- Rerun with no gate feedback: keep every round-8 decision; re-ran gates only (preflight 0, pnpm check 0, test:factory 261 pass / 2 expected fails pending #682, build:check 0, no em dash in added lines); alternatives: re-apply guidance edits; why: round 8 entry stands and the guard forbids them; landed: implement.md Fix round 1
