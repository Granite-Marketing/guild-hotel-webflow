# Proposals for outside this repo from #670

- Every parallel build or worktree brief says: "commit a changeset, do not run `changeset version` and do not tag; the orchestrator releases once from the integration branch" (source: `parallel-branch-release-tag-collisions`; a tag from a feature branch drops the other branches' code from staging).
