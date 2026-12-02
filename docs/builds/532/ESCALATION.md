## Question

On desktop, the three-photo strip on the home and dining pages is not a carousel: it slides into a single stack as you scroll, so there is nothing to auto-play every 3 seconds. Everything else in this round is built. What should it do on desktop?

## Options

1. Leave it as the scroll stack on desktop; it already auto-plays on phones (recommended)
2. Make it cycle through the three photos every 3s on desktop too, a new design
3. Turn it into a desktop carousel like the phone one

## Defer

## Why this is a critical branch

Tier 4: the Done-when for #537 asks Image Trio Text on / and /dining/* to auto-advance every 3s at 1440, but at 768px and up the block is the imageStackCollapse scroll animation, not a slider. Passing needs either a new desktop motion (a design change) or dropping that clause, which changes what counts as passing. The rest of #537 (offers slider at every width, Meetings venues on desktop with hover pause) is built and merged.

## What decisions.md said

Nothing on Image Trio, imageStackCollapse or desktop auto-advance. The round notes (D8 reading) assumed the block already auto-plays on phones as a carousel and would simply do so on desktop too.

## Answer (2026-12-02 22:23)

Leave it as the scroll stack on desktop; it already auto-plays on phones (recommended)
