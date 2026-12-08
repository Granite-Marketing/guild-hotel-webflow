# Fix report, #597 round 1 (visual findings)

- The one listed finding (visual P1 #1) said the screenshots could not prove the scroll fix: the booking widget never loaded in them and staging does not run this branch's code.
- No code change needed. I re-ran the factory's own scroll check with this branch's code swapped into the staging page, and the old code for comparison, at desktop and phone width.
- Result with the fix: every scroll reaches the page (92 of 92, was 78), no jumps (was 5 to 6 jumps of 60px), and the widget is clickable once scrolling stops. Detail: docs/builds/597/c4-iframe-scroll-evidence.md.
- Nothing was published; the live bundle still needs its release (follow-up #605).
- At merge: the ticket's page address /dining/dining-gardenterrace does not exist on staging; the check ran on /dining/garden-terrace (assumption 1).
- Pushed back: the page-address P2 and the header-logo P3 were not in the list to apply; see review-response.md.
