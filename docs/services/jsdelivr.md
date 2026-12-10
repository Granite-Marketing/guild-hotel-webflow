Match: jsdelivr, cdn.jsdelivr.net, changeset version, set_site_freeform_code
# jsDelivr releases

The bundle is one file served by tag from `cdn.jsdelivr.net/gh/Granite-Marketing/guild-hotel-webflow@vX.Y.Z/dist/index.js`. A tag is all or nothing.

- Cut a release only from the integration branch after merging. Feature branches and parallel worktree sessions commit a changeset and never run `changeset version` or tag; a tag cut on a feature branch holds only that branch, and pointing the footer at it silently removes the others' code from staging. Put "commit a changeset, do not version or tag" in every parallel session brief.
- Release order: `pnpm changeset version`, `pnpm run build`, commit, tag, push the tag. Changesets does not tag. On merge conflicts in `dist/index.js` take either side and rebuild; never hand-merge the minified file.
- Curl the new tag URL (expect 200, and grep a string from the new code) before editing the Webflow footer. A tag existing is not evidence it is live: read the staging HTML for the tag it names. If a feature branch already tagged, check `git merge-base --is-ancestor v<live> v<new>` first.
- Once staging serves the new tag, run `pnpm staging-check` with the pages the release touches: one browser error can stop every module.
- A 404 fetched before a push lands is cached for that exact ref string. Use 8+ character SHAs, and in zsh write `${SHA}:refs/...`.
- jsDelivr packages the whole repo at the ref and refuses over 50MB (403 "Package size exceeded"). Recent tags still serve 200 with the full tree. If a tag starts returning 403, tag a commit whose tree holds only `dist/` (built with `git mktree` and `git commit-tree` on top of the release commit) and point the footer at that tag.
