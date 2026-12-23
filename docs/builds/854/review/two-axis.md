# Two-axis review, round 1 (fixed point 86449123, head 423096f)

Spec source: docs/builds/854/issue.md (tickets #855 to #860). Both axes ran as separate Sonnet sub-agents.

## Standards

No hard violations in src, CSS or tests; no em dashes in added lines; tooling-enforced rules skipped.

Judgement calls:
1. src/utils/hoverFollowImage.ts:78-110 (createFrame) builds the frame and its tint with inline styles the Designer cannot show (CLAUDE.md "The Designer must show what ships"). The V21/V22 spec line asks the module to create the frame itself, so this is the approved exception; the tint moved from hover-follow-text.css into the module.
2. src/utils/tabDropdown.ts:267-272 (rowWidth) forces a layout read on every rAF-debounced resize and restores inline styles via cssText; no rule bans it, matches buttonHover/navContrast practice. Nit.
3. src/utils/galleryCanvas.ts randomOrder uses Math.random per visit, as V27 asks; packRows invariants (#661) unaffected by order.
4. .changeset/: only wide-tab-bars-compact.md (V16) exists; V9, V6, V15, V21/V22, V27-V29 bundle changes have no changeset entry (CLAUDE.md Deploy: "bump a changeset"). Release notes would list V16 only.

Stale reference docs:
5. docs/reference/webflow-ids.md:231-232 still describes data-hover-image-media and per-item data-hover-image-src/-alt as live.
6. docs/reference/webflow-ids.md:1059 still says the floating-bar-clearance embed adds 3.25rem.
7. docs/reference/where-used.md:66-67 lists the retired hover attributes (generated; regenerate after the Designer clean-up).
8. src/utils/heroImageScale.ts:35-36 two stacked doc comments; HERO_IMAGE_FADE_DURATION kept for the D6 video, which the comment says.

## Spec

(a) Missing or partial
1. V6 "the caption's top, bottom, left and right padding are equal to the section's normal padding at 390 and 1440": tests/visual/room-caption.spec.ts:85-106 checks bottom and left only (plus header margin 0). Top and right untested.
2. V6 reduced motion: src/utils/scrollEnlargeSnap.ts:215 `captionWaits = !reduce && ...`; under reduced motion the caption shows at full size at once and is not held back for the docked button, while the 3.25rem lift was removed for every visitor. Spec silent; regression for that audience.

(b) Scope creep
- galleryCanvas glideTo(camera(), 0) on enter/exit and the rewritten centred(): V28 support, acceptable.
- New fixtures (sticky-tabs, room-caption, hover-follow-image) are required by the spec's testing decisions.

(c) Implemented but suspect
1. tests/factory/hero-load-order.test.mjs:11 changed `HERO_NAV_DELAY < HERO_IMAGE_FADE_DURATION` (0.9) to `< HERO_IMAGE_DURATION` (1.8). The approved list covers only "hero photo opacity and failsafe opacity assertions"; "the nav ... assertions stay". The new bound would pass a 1.5s nav delay, so it no longer pins "today's delays". Main finding.
2. V15, V16, V27, V28 read as implemented: stickyTabs pin ends at the last tab's section; tabDropdown 800px measure, resize and phone query in, canvas bar excluded; items reordered before galleryLightbox runs (gallery-canvas.spec.ts:395-401); insets read from live elements.
3. V21/V22: no data-hover-image-src read in src; legacy figure removed; nothing below 768px, touch or reduced motion.
4. Header and runtime notes updated for V6, #855 (runtime-modules.md:493) and #860 (runtime-modules.md:1122).

Summary: Standards 0 hard, 4 judgement calls, 4 stale docs. Spec 2 partial, 1 suspect. Worst: the unapproved loosening of the pinned nav-delay assertion.
