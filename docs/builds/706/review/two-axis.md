# Two-axis review (granite `review` skill), round 1, head 5bdf9f1

## Standards

No hard violations found. Checked: no new dependency (Zyte over fetch, package.json untouched); no em dashes in copy (the one in NAMED_ENTITIES is a decoder value); script is dry-run in effect (plain run writes only a local CSV, --apply needs approved rows and re-checks the live item, --publish needs --apply); fixtures are unit-test HTML with example.com ids, not user-visible output; stickyCta follows GSAP/module conventions (autoAlpha, call once in Webflow.push, full identifiers, no page-id list, no inline display:none).

Judgement calls:
1. docs/reference/where-used.md not regenerated for the new shared attribute `data-sticky-book` (CLAUDE.md "Shared changes reach every page"). The component is not on any page yet, so regenerate once the Designer ticket places it.
2. src/utils/stickyCta.ts:58-65: the phoneOnly early return sits inside the comment block about lifting the z-indexed ancestor, separating that comment from the loop it describes. Readability only.
3. scripts/api/webflow/press-excerpts.mjs:20: SITE_ID hardcoded; matches sibling scripts and docs/reference/webflow-ids.md:10, so follows local precedent.
4. press-excerpts.mjs:274-281: uses the paid Zyte key with no count or cost line before the run (global rule: chunky paid runs need a dollar figure). Process point; a cheap estimate line would settle it.

## Spec

(a) Missing or partial
- "No console errors on /." is only covered on the fixture (tests/visual/sticky-book.spec.ts:114); the live / check belongs to the visual/live stage.
- "Existing sticky CTA tests stay green": not run by this reviewer (sticky-cta.spec.ts, sticky-cta-m21.spec.ts unchanged; stickyCta changes are additive).
- "never shows at desktop widths": the 992px check runs once at init (stickyCta.ts:62); a window widened or a tablet rotated past 992px after load keeps the button live.

(b) Not asked for
- Active on tablets 768-991px via phoneOnly; follows the repo's 992 desktop breakpoint, reasonable.
- Archived items skipped (press-excerpts.mjs:35); apply re-checks link and eligibility (:219-220). Harmless safety nets.

(c) Implemented but looks wrong
- "the first sentence that names the Guild, Zuma or the artist programme ... at most about 30 words": proposeSentence (press-excerpts.mjs:114-124) skips a first match over 30 words for a later one; strict <=30 where spec says "about". Reason text says so; long-first test locks it in. Judgement call.
- "Omar's existing sentences stay" / "empty or only the outlet name": isEligibleItem (:33-39) treats any <=4-word unpunctuated paragraph as an outlet name; a short Omar line like "Best new hotels of 2026" is listed, a 5+ word outlet name is missed; apply reuses the same heuristic.
- "a page that blocks a plain fetch is retried through Zyte": only 403/429/503 and a challenge regex (:128-131); 401, 451, 5xx are labelled "Dead link" and never retried.
- Hide trigger reuses END_SELECTOR ('.section_cta-booking-newsletter, .section_footer-links', stickyCta.ts:35): correct for "booking CTA or footer".

Summary: Standards 0 hard, 4 judgement calls; Spec 3 partial, 2 unasked, 4 questionable. Worst: eligibility heuristic can list (and apply can overwrite) a short Omar line.
