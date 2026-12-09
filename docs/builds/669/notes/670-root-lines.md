# Proposed root CLAUDE.md lines from #670 (services with a single lesson)

- Figma mobile handoff files: never read a render's `index.json` scale to place crops; derive it as `image.width / frame.width` (Figma clamps the long edge to 16384px), capture live pages one at a time with system Chrome (`channel: 'chrome'`, `waitUntil: 'load'`), and report diffs by class family, not page by page. Snapshot with `scripts/api/figma/snapshot-mobile.mjs` into `figma/mobile/`.
