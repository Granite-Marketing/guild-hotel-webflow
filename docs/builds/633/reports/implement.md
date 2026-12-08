# Implement: rooms quiz from the client's table (#633)

- The quiz now shows the client's main room, then its alternate, for all 100 answer sets; the table ships in code (src/utils/roomsQuizResults.ts) and no longer waits for CMS Nest or room tags.
- Cards needing more than one room fill the corner box ("2x Rooms", "3x Rooms", "High floor"); the 5+ room block line shows only for 5+. Back to the quiz clears both.
- The four accessible rooms never show, as agreed until the client answers.
- Rooms pages get the sticky booking button (added on request mid-build): one line in the page list.
- Until "Elevator proximity" is renamed to "Best value" in the CMS, the old option still gives the best value results (assumption 1).
- Not done by this build: the Q3 rename and Q4 guest counts in the CMS, and the Designer elements; the code works without them but the boxes and 5+ line only appear once the Designer elements exist.
- All new tests pass; ten older test failures are the same on main and are unrelated.
