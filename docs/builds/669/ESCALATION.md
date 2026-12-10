## Question

Can this build delete the old plans folder? The clean-up you asked for removes it, and every plan already has a home in the new notes and decision records. The build's safety check blocked the deletion of eight old plan files, so I put them back for now and everything else is done.

## Options

1. Yes, delete the old plans folder (recommended)
2. Keep the old plans folder and drop that part of the clean-up

## Unlock

plan deletions

## Why this is a critical branch

The deterministic gate refused the deletion of plan files this build did not create (`docs/plans/.gitkeep` and seven plans). Spec #673 requires `docs/plans/` to be gone and `tests/factory/docs-cleanup.test.mjs` checks it, so restoring them fails two of that test's checks (old folders gone, no old-folder mentions). Only Stephen's yes unlocks plan deletions. Each of the eight files already has a row in `docs/cleanup-2026-12.md` naming its destination. After a yes: `git rm -r docs/plans`, commit, rerun `pnpm test:factory`.

## What decisions.md said

Nothing on plan deletions. The earlier settings-file escalation on this build (answered: runner copies the two staged files) still stands; its text is kept in `docs/builds/669/notes/escalation-4-settings.md`.

## Answer (2026-12-09 13:46)

Yes, delete it (Recommended)
