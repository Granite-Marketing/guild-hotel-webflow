# Fix stage report (round 2 review findings)

- P1: the hero load-order test is back to its original nav-delay check (nav starts before the 0.9s photo entrance ends). Only the approved photo-opacity changes remain in that file.
- P2 reduced motion: on room pages and /arts, visitors who turn off motion now also get the caption held back until it clears the docked booking button; it then appears at once. Removing the flag the reviewer named was not enough on its own (the caption was never hidden under reduced motion), so the module now hides and shows it directly.
- P2 padding test: now checks all four sides of the caption box keep the section's normal padding while the button is docked. The literal "gap to the top and right edge" check the reviewer suggested cannot pass by design (the caption sits bottom-left), noted in review-response.md.
- Checks: typecheck and build pass, room caption tests 8 of 8 (390 and 1440, normal and reduced motion), factory tests only the known red on main.
- Nothing for Stephen at merge from this stage.
