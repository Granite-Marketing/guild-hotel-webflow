# RM1: the docked button in Safari (#752)

Checked 10 Dec 2026 on the staging site, Playwright WebKit 27.2 (webkit-2370), headless. "Before" is the live bundle (v1.3.66); "after" is the same live page with this branch's bundle swapped in. Not checked on a real iPhone or in Stephen's own Safari.

## Reproduced

Yes, on every run: 393 plain, iPhone 15 profile with touch, and 1440; scrolling by wheel (393) and by script; down and up. The button goes when the photo pins and returns when the pin lets go. Mobile WebKit in Playwright has no wheel, so the iPhone profile was scrolled by script only.

While it is gone its visibility, opacity, position and `elementFromPoint` are all healthy, and `page.screenshot()` shows it too, because a screenshot repaints the page. Only video or `page.screencast` frames show what a visitor sees. All captures here are screencast frames.

## Cause

Two things that only fail together:

1. `stickyCta` lifts the hero component holding the button to `z-index: 90`.
2. That component sits inside `.section_hero-fullbleed-centered`, which has `overflow: hidden`.

When the pinned photo paints on top, WebKit clips the whole lifted component, fixed button included, to the hero, which is off screen.

One factor removed at a time on the live page, read at the pinned photo:

| Removed | Button |
|---|---|
| nothing | gone |
| hero `overflow: hidden` | visible |
| the lifted component's z-index | visible |
| the photo stage (hidden) | visible |
| hero `overflow: clip` instead of `hidden` | gone |
| button clip-path, isolation, transform; `will-change` or `translate3d` added | gone |
| the button holder's overflow or `display: contents` | gone |
| photo clip-path, stage overflow, `will-change`, image transform | gone |

## Fix

`src/utils/stickyCta.ts`: once the clipping ancestor has left the top of the screen, the lifted layer goes to `z-index: auto`, and the button's own `z-index: 90` keeps it on top. While the hero is in view nothing changes. No Webflow style needs to change.

## Captures

Top row before, bottom row after.

- `rm1-webkit-393-down-before-top-after-bottom.webp`: before the pin, 10, 25, 50, 75, 95 percent open, fully open, past it
- `rm1-webkit-393-up-before-top-after-bottom.webp`: fully open, 75, 50, 25 percent, before the pin. The slider holds the photo fully open when entered from below, so some steps show it full.
- `rm1-chromium-393-before-top-after-bottom.webp`, `rm1-chromium-1440-before-top-after-bottom.webp`

## Pages that pair a docked button with an enlarging section

From a crawl of all 45 staging pages, 10 Dec. Each read at 18 scroll positions in WebKit at 393.

| Page | Button | Before | After |
|---|---|---|---|
| /rooms/apprentice-king-ada | sticky CTA | gone while pinned | visible |
| /rooms/apprentice-queen-ada | sticky CTA | gone while pinned | visible |
| /rooms/artisan-king-ada | sticky CTA | gone while pinned | visible |
| /rooms/city-level-below-ground | sticky CTA | gone while pinned | visible |
| /rooms/cozy-courtyard-king | sticky CTA | gone while pinned | visible |
| /rooms/cozy-courtyard-queen | sticky CTA | gone while pinned | visible |
| /rooms/cozy-king | sticky CTA | gone while pinned | visible |
| /rooms/cozy-queen | sticky CTA | gone while pinned | visible |
| /rooms/guild-city-level-loft | sticky CTA | gone while pinned | visible |
| /rooms/guild-corner-loft-suite | sticky CTA | gone while pinned | visible |
| /rooms/guild-double | sticky CTA | gone while pinned | visible |
| /rooms/guild-loft-suite | sticky CTA | gone while pinned | visible |
| /rooms/society-king-ada | sticky CTA | gone while pinned | visible |
| /rooms/two-bedroom-loft-suite | sticky CTA | gone while pinned | visible |
| / | Sticky Book | visible | visible |

Home was never affected: its button is not inside a lifted, clipped component. One home sample before the pin caught the button mid fade-in.

Dining (5), wellness experiences (3) and package pages (3) have a docked button but no enlarging section. Arts, Blog, Dining, Happenings, Legal (2), Meetings, Packages, Press and Wellness have the section attribute but no docked button.

## Chromium

/rooms/guild-corner-loft-suite, /dining/zuma and /wellness-experiences/fitness-center at 393 and 1440 read the same before and after, and the button still hides at the carousel, booking CTA and footer.

## Tests

- New: `WEBKIT=1 npx playwright test --project=webkit`. On the old code it fails at all six pinned steps; it passes now.
- The default run lists no WebKit test.
- `sticky-cta.spec.ts` has 4 failing tests (2 checks at 2 widths) on this branch and on untouched d6f51ec alike. They expect the button docked at load through the `dockFromLoad` option, which no longer exists in `StickyCtaOptions`. Left alone: not part of this ticket.
- `sticky-cta-m21`, `sticky-book`, `scroll-enlarge-snap` and `scroll-length-toolbar` pass. The last two each failed once while other sessions were running tests on the machine; the toolbar spec passed when run serially and the snap spec passed 3 of 3 repeats.

## Running WebKit on this laptop

It does not launch as installed. The system packages libevent-2.1-7t64, libgstreamer-plugins-bad1.0-0 and libavif16 (and what they pull in) are missing; `sudo npx playwright install-deps webkit` adds them. These checks used a scratch copy of WebKit in /tmp with those libraries unpacked beside it, so nothing was installed on the system.
