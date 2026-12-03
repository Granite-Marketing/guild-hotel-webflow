# Retrospective: guild-feedback-review-setup-837d32-build-532-spec-2-dec-feedback-round-d1-to-d17-form#532 (2026-12-02)

tokens_or_cost: 151261k tokens across 998 tool calls in 5 session(s) (out 192k, cache read 150107k, cache write 962k, $20.50 spent so far (transcripts, subagents included), headless runs reported $8.42); stages: implement 598, review 204, visual 121, validate 41, fix 22, pr 12
cost_by_stage: $20.50 = implement $8.81 (sonnet-5-5 5.39+opus-5-5 3.42), review $7.79 (sonnet-5-5 4.76+opus-5-5 3.03), visual $1.23 (sonnet-5-5 1.02+opus-5-5 0.21), validate $0.86 (sonnet-5-5 0.55+opus-5-5 0.31), fix $0.79 (opus-5-5 0.79), pr $0.59 (sonnet-5-5 0.37+opus-5-5 0.22), ? $0.43 (sonnet-5-5 0.43); run total $8.42, gap $-12.09
lane: spec   variant: b   packs: none   review_cap: 3   review_mode: full (21 file(s), 600 changed line(s); full panel: 21 files > 3; 600 lines > 80)
validate_attempts: 2   review_rounds: 2   escalations: 1   follow-ups: 1 (#558, 13 findings)
supervisor: on   runs: 0   skipped: 0   unusable: 0   notes: 0   routine: 0   assumptions: 0   follow-ups: 0   escalations: 0

## What cost attempts or rounds
- Implement attempt 2 was a re-run only to apply an escalation answer: the #537 Done-when asked the Image Trio to auto-advance every 3s at 1440, but on desktop it is a scroll stack, not a slider (ESCALATION.md). Root cause: the spec was written without checking what the component does at desktop width.
- Review round 1 found the Offers slider auto-play used `slideTo(activeIndex + 1)` on a `loop: true` Swiper, which can stop at the last offer. Fixed in one fix stage (0c7c6e7).
- Review round 2 re-listed the same P2/P3 findings (desktop press released outside the slider, refused video autoplay leaving the hero empty, stale module reference); none are auto-fixable, so they went to #558.
- Visual rounds 1 and 2 could not judge several Done-when lines (zoomed hex buttons, filter menu open/close frames, one room page only, hero video never plays headless, no seeded video item); 5 P2 gaps carried to merge.
- Validate: one older held-out check expected pre-fix slider wording (stale, not a build fault).

## What a hook, rule, KB entry, or skill change would have prevented
- Evidence: the Image Trio escalation. promote-to: skill (to-spec / to-tickets): for any clause naming a behaviour at a breakpoint ("auto-advance at 1440"), the spec author checks the component's behaviour at that width before writing it, so the question is settled in planning, not mid-build.
- Evidence: review round 1 P2 #1 (loop Swiper slideTo). promote-to: kb: on a `loop: true` Swiper, auto-advance uses `slideNext()` (it runs loopFix); `slideTo(activeIndex + 1)` can stop at the last slide.
- Evidence: P2 #4 module reference stale in both rounds, only deferred to #558. promote-to: rule: a ticket that changes a module's behaviour updates its section in `docs/reference/runtime-modules.md` in the same ticket (CLAUDE.md names it the home of each module's DOM contract).
- Evidence: visual rounds 1 and 2 gaps (zoom shots, timed open/close frames, seeded video item, multiple room pages). promote-to: skill (spec-build visual spec): when Done-when says "zoomed in" or "timed frames", the visual spec must include zoom crops and click-open/click-close frame sequences, and the ticket seeds a video item, so the visual stage can judge them instead of deferring to staging.
- Evidence: stale held-out check in validation. promote-to: drop (one-off).

## What worked and should stay
- Six tickets merged cleanly into the build branch, 178 of 178 tests, new tests fail on old code (none vacuous).
- Escalation was a single clear question with a recommended option; the answer applied with no code change.
- The two-round review caught a real loop bug that a headless counter check then confirmed fixed.
- Residuals filed as one issue (#558) rather than absorbed into the build.
