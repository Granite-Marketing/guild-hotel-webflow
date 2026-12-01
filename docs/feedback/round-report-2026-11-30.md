# Round report: Omar's In Progress feedback (spec 476), 30 Nov 2026

Independent check on staging (bundle v1.3.34), headless at 390 and 1440 (1000 for nav items), timed frames for motion. The checker saw only the notes, images and live pages.

## Proven
N1, N3, N6, N7, N8, N9 (font size), N10, N12, N13, N14, N15, N17, N19, N21, N22, N23, N24, N25, N27, N28, N29, N30, N31, N33, N35, N36, N38, N39, N40, N41, N42 (2019 photo).

## Not done
- N42, pale photo: over the near-white YMCA letterhead photo on /history, the cream nav ("HOTEL", "BOO" of book now) disappears. Cause: Stephen's 26 Nov rule "all photos white" keeps the nav cream over every photo. Needs Stephen's call.
- N5: arrow uses the site arrow but sits 0.9px low at 1440 and 1.4px high at 390. Sent back to the Designer session.

## Differs from what was asked
- N3: the corporate page wellness block is not a carousel on phones, so nothing auto-scrolls there.
- N26: /arts "Painting" fades old photos out then pops new ones in; "Photography" has no fade at all. /gallery behaves the same, so it matches the gallery but is not smooth.

## Look at these (taste)
- N2 newsletter fields fade (now steady), N16 caption numbers on phones land with the caption rather than just before, N33 hero order (text starts as the nav finishes), N34 Book a table order (Zuma, Lobby Bar, Garden Terrace, Pool Lounge, Solana), N37 smooth scroll on a real trackpad.
- N9 gap, N11, N18, N20: spacing reduced; check by eye (23/70px, 48/89px, 40px, 115px at 390/1440).

No page or console errors.

## Final check, 30 Nov evening (bundle v1.3.39)

Independent headless check of the fixes made after the report above.

- **N42 pale photo: proven.** Over the YMCA letterhead the whole bar is dark at 1440 and 390; over the dark 2019 and vintage-car photos the nav stays cream. Stephen, 30 Nov: "Yes, dark over pale" (v1.3.35).
- **N5: proven.** "Reserve a table" arrow ink sits 0 to 0.25px from the text's centre at 1440, 991 and 390, and it is the same arrow as "back to rooms".
- **N43 (new, Stephen): proven.** Room details line up with the title by eye on the /rooms cards and the All Rooms pop-up, at 1440 and 390 (v1.3.36 to v1.3.38).
- **/arts venue card: fixed.** The checker found "BOOK NOW" losing "OW" and the logo cut while the card grows from its inset frame; the nav now honours the frame's sides (v1.3.39), checked at 1440.
- **Open, needs Stephen:** over the lighter parts of ordinary photos (not near-white overall), "BOOK NOW" stays cream and is hard to read: /history at about 4000, 9400, 16800 and 21200px down, /arts at about 3900, 7200 and 7500px, at 1440.


## Update, 1 Dec (bundle v1.3.48)

- **N43 room details alignment:** proven at 1024 and 390 on /rooms (independent check, v1.3.47).
- **N45 venue card descriptions:** proven, all wrap at the same width at 390 on /dining.
- **N42 and N44 nav colour:** reverted to the simple rule, cream over every photo and dark elsewhere. Stephen: "it looks much better now - I'm happy". Single photos that need the dark nav get `data-header-theme="dark"` in the Designer.
- **Not done:** production publish; everything is on staging only.
