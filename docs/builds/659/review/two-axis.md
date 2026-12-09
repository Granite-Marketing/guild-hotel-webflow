# Two-axis review (round 1, head 47fde2b)

## Standards (Sonnet sub-agent)
No hard violations. Judgement calls:
1. galleryCanvas.ts:61, 81-83: new constants sit mid-file in two groups instead of the constants block at lines 30-38; WIDTH_STEP / WIDTH_STEPS easy to confuse.
2. galleryCanvas.ts:90-117: short DP names (from, to, end), readable; not a violation.
3. galleryCanvas.ts:104: `best[from] === undefined` guard only matters for from === 1; uncommented.
4. galleryCanvas.ts:155: `packRows` exported but imported nowhere else (lead grep confirmed); drop the export.
5. galleryCanvas.ts:223-225: stale comment still describes the greedy-only packing.
6. gallery-canvas.spec.ts:250: hard waitForTimeout(1500), matches existing file pattern.
7. fixtures/gallery-canvas.ts:31: `?photos=0` falls back to 24 (minor).

## Spec (Sonnet sub-agent)
(a) Missing or partial: 15% bound not guaranteed when no flush width gets under 0.15 (packRows returns the least bad); tests do not themselves prove the counts fail under old packing (lead checked: 9 of 10 new tests fail on base code, all pass at head); 991 and 650 only in the live check, not Done-when.
(b) Scope creep: width search from -40% to +40% of targetWidth changes boardWidth, against "board width rules unchanged" and the Non-goal; full DP repack instead of the default "move the previous row's last photo down" can change rows far above the last (spec allows "or repack"); packRows exported with a new fixedWidth parameter.
(c) Looks wrong: last-row compression (stretch below 1) only charged by the log cost, not capped; worstDistortion ignores a natural last row; repack also triggers on a lone middle row (consistent with "no row holds a single photo").
Matches: filter and resize go through layout; a single photo stays alone; row heights untouched.

Summary: Standards 7 judgement calls, 0 hard; Spec 3 concerns, worst is the board width change.
