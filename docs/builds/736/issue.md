# Staging check fails on any browser error

Issue: https://github.com/Granite-Marketing/guild-hotel-webflow/issues/736
Snapshot: 2026-12-10 10:46

### Intent

A staging check that fails on any browser error. Today several scripts under `scripts/` and `tests/visual/` listen for page errors on their own, but no single check covers Home plus the changed page. One Swiper error once silently broke every module. Approved by Stephen on 10 Dec 2026.

### Done-when

- #736: One command opens Home and the page paths it is given, headless at 390 and 1440, and exits non-zero on any uncaught page error or console error.
- #736: Each failure names the page, the width and the error text.
- #736: Known third-party noise is ignored only through a short committed list with a reason per entry.
- #736: A test proves it fails on a page that throws and passes on a clean one.
- #736: The repo's notes say to run it on staging after each change.

### Constraints

_No response_

### Entry points

_No response_

### Non-goals

_No response_

### Tickets

- #736 Staging check fails on any browser error (open)

### Spec (as filed)

## What to build

A staging check that fails on any browser error. Today several scripts under `scripts/` and `tests/visual/` listen for page errors on their own, but no single check covers Home plus the changed page. One Swiper error once silently broke every module. Approved by Stephen on 10 Dec 2026.

## Acceptance criteria

- [ ] One command opens Home and the page paths it is given, headless at 390 and 1440, and exits non-zero on any uncaught page error or console error.
- [ ] Each failure names the page, the width and the error text.
- [ ] Known third-party noise is ignored only through a short committed list with a reason per entry.
- [ ] A test proves it fails on a page that throws and passes on a clean one.
- [ ] The repo's notes say to run it on staging after each change.

#### Ticket #736: Staging check fails on any browser error

## What to build

A staging check that fails on any browser error. Today several scripts under `scripts/` and `tests/visual/` listen for page errors on their own, but no single check covers Home plus the changed page. One Swiper error once silently broke every module. Approved by Stephen on 10 Dec 2026.

## Acceptance criteria

- [ ] One command opens Home and the page paths it is given, headless at 390 and 1440, and exits non-zero on any uncaught page error or console error.
- [ ] Each failure names the page, the width and the error text.
- [ ] Known third-party noise is ignored only through a short committed list with a reason per entry.
- [ ] A test proves it fails on a page that throws and passes on a clean one.
- [ ] The repo's notes say to run it on staging after each change.

