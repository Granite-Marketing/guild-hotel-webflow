# Fix stage report (#633)

- Applied the one listed finding: the quiz table check now compares every one of the 100 answer sets with the client's table in full, the main room and its alternate, including the "2x Rooms" and "High floor" boxes.
- Result: all 100 match exactly, so the shipped quiz results are the client's table, alternates included. No code change was needed.
- The check fails loudly if the client's table ever names a room we do not know.
- Typecheck and preflight green. Nothing new for you at merge.
