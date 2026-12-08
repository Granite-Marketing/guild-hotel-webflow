# Implement: arts and gallery boards never end on a lone photo

- Built and merged the one ticket: when two or more photos show, no row of the photo board ever holds a single photo, at phone, tablet and desktop widths and after every filter change.
- How it works: the board packs rows as today; only when that leaves a lone photo does it repack, keeping photo order and every row within 15% of its natural shape in all new test cases.
- Two choices for you at merge: a very small board (5 or 6 photos) may now sit on one row, and in rare repacks the board can get somewhat wider or narrower so photos are not cropped heavily.
- New tests cover desktop, tablet, phone and a filter case; they failed on the old code and pass now.
- Three older board tests (zoom label, filter, phone joystick) already fail on main, unrelated to this change; filed as a follow-up (issue 661).
- Nothing touched Webflow; the live check on staging comes after release.
