Opened the PR for #793 (closes #794, #795, #796).
Built: the rooms quiz now shows exactly one room (all 100 answer sets checked), video slides in the carousel move on when the video ends, and full-address section links close dialogs and scroll to the section.
Validation: held-out checks all pass, typecheck and build pass, visual review ready at 390 and 1440.
Before merge: three assumptions to answer (6 second stuck-video limit, tracking tags on section links, full-width single room on desktop).
One P3 left: untested branches in the section link code.
Already red before this build: the factory docs byte-limit test.
