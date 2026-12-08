Ponytail reviewed PR 618 (C4 iframe scroll fix): verdict ship.
No must-fix findings. Three minor notes, none blocking:
- An iframe injected mid-scroll is covered from the next scroll on.
- Restore on stop overwrites any inline pointer-events set by other code mid-scroll (nothing does this today).
- The Lenis 1.3.4 workaround is only tested against a fake; re-run scripts/iframe-scroll.mjs after any Lenis upgrade.
Full text: docs/builds/597/ponytail.md, posted on the PR.
