Retro for #718 written: docs/builds/718/retrospective.md.
Cost: $5.12 across all stages (implement $2.27, review $1.25, validate $0.69).
Lesson 1 (everywhere, queued for skill): a test-drift ticket should say so and pre-list the test files to unlock; this build spent an escalation on it.
Lesson 2 (this repo, note in src/utils/CLAUDE.md): fixtures are not type-checked, so removed options linger; typecheck follow-up is #786.
Elsewhere: docs/reference/runtime-modules.md still describes the removed dockFromLoad option.
Nothing to decide at merge.
