# Implement, #577 room sizes shown twice

- Found: 10 of the 14 rooms stored two sizes in one line ("180sqft / 16sqm | 206sqft / 19sqm."), which wrapped to five or six lines on the room cards. The page itself was fine: every size shows from one place.
- Why it came back: the 30 Nov fix was undone by the 3 Dec content restore, which put the client doc's text back word for word.
- Fixed on staging: those 10 rooms now show one range, like "180-206sqft / 16-19sqm", on cards and room pages, two lines like the rooms that were already right, at phone and desktop width.
- So it cannot return: the copy upload now writes sizes in that form, a check flags any room with two sizes, and the size field tells editors the rule.
- Rooms listed and cause posted on the issue.
- At merge, Stephen decides: is a range right, or should each room show one size? Also whether Apprentice King ADA's long "250 sq. ft. | 23 sq. meters" should be shortened.
