# Implement #661

- Two of the three failures were old tests: the 19 Nov design moved the zoom level into the screen-reader label and replaced the phone joystick with "tap to enter". The tests now check that design, including a full tap, drag and exit journey on a phone.
- Fixing them uncovered a real bug: since the "no lone photo" change, the zoomed-out view no longer showed the whole gallery at desktop (board 38px too wide). Rows now wrap before they pass that width, so zoom-out shows everything again.
- At merge: rows on /gallery and /arts may wrap one photo earlier on desktop and tablet (assumption 1). Phones are unchanged.
- All gallery tests (23) and factory checks (291) pass.
