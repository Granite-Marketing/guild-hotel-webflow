# Unbuilt audit: decided or approved, never built (8 Dec 2026)

Read-only audit of `docs/feedback/*.md` and `docs/specs/**/*.md` on `origin/main` (71cc102), checked against git log, GitHub issues and PRs, the Designer-lane comments on #539 to #543, and the live staging pages. Spec #597 (C1 to C10) is excluded. Parked items and items waiting on Omar or the client are excluded.

## Unbuilt

| Item | Source doc | What was decided | Evidence it is not built | Code or Webflow |
|---|---|---|---|---|
| D18 | `docs/feedback/round-2026-12-02.md` | Hide the whole tab bar on /packages when no tab is left (Stephen: "Use your best judgement"; marked "Stephen's go"). | Only the docs commit #551. No issue was ever filed. `src/utils/categoryListing.ts` on main has no empty-bar handling. A fix branch `fix/d18-hide-empty-tab-bar` and open PR #604 exist now, not merged. Live /packages still renders `tab-pills-intro`. | Code |
| D16 follow-up | `round-2026-12-02.md`, #543 last comment | After the custom-properties rewrite, check the Custom properties panel in the Designer on `footer-links_list-item`, `article-card-staggered_content` and `tab-pills-intro_heading`. The API cannot read hover states or `color: inherit` on `article-card-staggered_content`. | #543 is still open and says "a glance ... in the Designer is still worth doing"; Chrome access was declined, nothing was checked. | Webflow |
| D17, link-is-set rule | `round-2026-12-02.md`, #539 | Hide the floating CTA when the item has no link. | Built as "hide when the bound button text is empty". The tools could not set Webflow's "link is set" conditional visibility; the comment says "one click per template" still to do on Packages, Happenings, Blog Posts and Wellness Events. A text-set, link-empty item would still show a dead button. | Webflow |

## Unclear

| Item | Source doc | Why unclear |
|---|---|---|
| P-D7 to D10, W-M27 (alt text) | `final-review-2026-11-25-fixes.md` ("Yes, fix them") | The 26 Nov check proved venue-card alts and listed offers-slider and Meetings hero alt as not done. No later commit or doc closes it. Live staging today (8 Dec) has `alt=""` on /meetings venue cards and pop-up photos and on the home Art Stories trail. May be a regression from the 2 to 3 Dec CMS image re-imports, or alt now lives on CMS items that were never filled. Needs a proper alt audit. |
| P-B8 floorplan, W-L6 | `final-review-2026-11-25-fixes.md`, `final-review-2026-11-26-check.md` | "Buttons hidden when their link is empty" was approved. Venue pop-up floorplans were hidden. "View Floorplan" on /rooms/cozy-king is still `href="#"` and visible live. `docs/figma/build-plans/W02/p8.md` skipped it as "content (no PDF)", so it may count as client-supplied. |
| D11 press logos | `round-2026-12-02.md`, #540 | Logos uploaded to a "Press logos" folder but not placed: no press item matches those outlets. Stephen was asked to decide (create items, or say where the logos go). Likely absorbed by #579 and #594 (press links and logos), which are open. |
| N26 "Filter by" animation | `mobile-in-progress-2026-11-28.md`, `round-report-2026-11-30.md` | 30 Nov report: "differs", /arts fades then pops, Photography has no fade. D2 (2 Dec) fixed the filter-menu flicker, but no doc says the Painting and Photography swap is now smooth. |
| N3 corporate wellness carousel | `round-report-2026-11-30.md` | "Differs": the Corporate wellness block is not a carousel on phones, so nothing auto-scrolls. No later decision found. |
| SEO field limits (Max length) | `docs/specs/client-gaps-2026-11-27.md` part B item 8 | "Not done": the API cannot set Max length, one click per field in the CMS settings. No ticket. Not clear that anyone decided to do it. |
| Offer "offer-1" | `client-gaps-2026-11-27.md` part A | Marked draft but still live. Left for the client; no owner or ticket. |

## Checked and fine (tracked or built)

- D1, D2, D5, D6, D7 code, D8, D9: merged in #559.
- D4, D7 fields, D10, D12, D13, D16, D17 (core): proven in the Designer-lane comments on #539 to #543. Those issues are still open only because nobody closed them.
- W-M13 footer and Book menu venue order: live order is now Zuma, Lobby Bar, Garden Terrace, Pool Lounge, Solana.
- #484 to #487 and #500 (N-items) are open but the 30 Nov report lists their items as proven; stale tickets.
- Open follow-ups with their own tickets (tracked, not lost): #471, #472, #495, #367, #354, #585, #593.
- Waiting and excluded: D12 Pool Lounge ResortPass link, D14, D15, D10 Happenings question, N4 nav design, C9, C10, day and night content, client copy.
