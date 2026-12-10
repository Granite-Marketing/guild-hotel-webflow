# Fix report

- The one review finding is applied: the 390 pass now opens pages as a touch phone, not a narrow desktop window, so an error in phone-only code fails the check. The 1440 pass is still a desktop with a mouse.
- A new test proves both sides: a page that breaks only on phones fails at 390 and passes at 1440, and a page that breaks only with a mouse does the reverse. It failed before the fix.
- Checked live: Home and /meetings on staging pass at both widths in 17 seconds. All 291 factory tests, the preflight and the typecheck pass.
- Nothing pushed back, no new assumptions. Commit 2ce8fd2.
- At merge: the 390 pass copies a phone's touch and screen settings in Chromium. It is not Safari, so an error only iPhones hit would still pass.
