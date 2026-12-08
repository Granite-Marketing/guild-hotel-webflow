# Two-axis review, round 1 (inline)

## Standards
- Webflow IDs used by fix-room-sizes.mjs match docs/reference/webflow-ids.md (collection and size-label field). OK.
- Clean naming, one module per concern, tests beside the factory tests: OK.
- CLAUDE.md "Never mutate Webflow without approval": --apply also publishes items directly; other CMS scripts leave items staged for the next site publish (seed-rooms-quiz.mjs:271). Finding #1.
- Learning recorded in docs/solutions/conventions with frontmatter, per "Record learnings": OK.

## Spec
- DW1 (rooms checked on staging at 390 and 1440, list on the ticket) and DW3 (every room page and card shows one size on staging): staging work, not visible in the diff; the validator must evidence them.
- DW2 (cause named and fixed at the cause): cause named (doubled CMS content, joined with |). Guard against a repeat is the field help text, the shared writer and a --check script; an editor can still type two sizes in the Designer, and the detector misses three sizes or a non-| separator. Partial. Finding #2.
- DW4 (nothing else on the template changes): no template change in the diff; the plain-hyphen to non-breaking-hyphen rewrite only touches room size-label values. OK.
