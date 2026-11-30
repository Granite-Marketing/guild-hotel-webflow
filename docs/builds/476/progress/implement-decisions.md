# Implement decisions

- All seven tickets start at once in separate worktrees; alternatives: sequential; why: none is blocked by another and their modules are mostly disjoint; landed: progress/implement.md
- Implementers run on Sonnet; alternatives: Opus; why: build rule (Sonnet helpers) and $45 budget; landed: Agent calls
- Kept #481's edits to two existing hero visual tests; alternatives: revert and drop the dissolve; why: N33's Done-when requires the dissolve and overrides the old M23 no-fade rule those tests encoded; flagged for Stephen in ASSUMPTIONS row 3; landed: 26f785e
- Designer-embed CSS (gallery-canvas.css, button-system.css) recorded as ACTION rows for the Designer session rather than moved into site.css; alternatives: bundle them in site.css; why: CLAUDE.md requires Designer-visible CSS in embeds; landed: ASSUMPTIONS rows 1-2
- modalImageSlider reuses AUTO_ADVANCE_MS instead of its own 3000 constant; alternatives: keep the copy; why: one shared interval; landed: bba60c6

## Round 2

- N37 closes as fixed, not "already fixed by v1.3.32"; alternatives: keep the round-1 verdict; why: gate feedback and fresh measurements (bisect shows v1.3.29 to v1.3.32 worse than v1.3.28 on today's pages; traces show whole-page recalcs mid-scroll); landed: 31665d7. Replaces the round-1 #481 N37 verdict.
- Fix the :has() rules at the source instead of deferring splits during scroll; alternatives: hold IO-fallback splits while Lenis moves; why: removing the full-page recalcs made each split cheap (no long tasks left in traces), and holding splits risks unsplit text reaching its reveal; landed: underline-hover.css, mobile-variant-overrides.css.
- Lenis root class reduced to lenis and lenis-stopped via a replaced updateClassName; alternatives: leave Lenis as is; why: nothing styles lenis-scrolling or lenis-smooth, and each toggle restyled the page; landed: src/utils/lenisRootClass.ts, lenisGsap.ts.
- dist/ not committed; alternatives: commit rebuilt dist; why: earlier tickets on this branch left dist for the release step; landed: none.
