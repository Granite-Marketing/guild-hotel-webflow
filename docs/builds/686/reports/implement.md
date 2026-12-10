# Implement report, build 686

- One ticket (#687) built: every email address on the site now shows and links to outreach@oramhotels.com with the page's subject (Contact, Press, Photoshoot; every other page uses Contact).
- The Contact, Press and Photoshoot forms now send the page address and the visit's UTMs; the thank-you line shows the visitor's first name, or "Thanks." when blank. Newsletter and the legal page form are untouched.
- Checked on staging with this build's script swapped in, at phone and desktop width: all four pages pass, no layout breaks.
- 14 new tests beside the existing ones; all 232 tests and the typecheck pass.
- At merge, four choices to confirm (ASSUMPTIONS.md): the script also changes the shown address text, it supplies the client's thank-you sentence until the Designer sets it, a new ad click replaces the stored UTMs, and the forms are found by name.
- The Designer work (form fields, notification settings, Happenings, homepage Book now) is not part of this code stage.
