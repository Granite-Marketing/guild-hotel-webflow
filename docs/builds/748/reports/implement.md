All four code fixes are built and checked on staging with the new code swapped in. Nothing is released.

- **Header:** it stays dark over the cream gaps between sections and turns cream only across photos. It also fixes one spot you had not reported: the "More around town" strip on wellness events.
- **Underlines:** they now draw in with their text on all five pages, phone and desktop.
- **Package Book now:** opens Marriott in a new tab on all three packages. The header Book now still opens the menu.
- **Book your stay in Safari:** the fault showed up in the Safari test browser on all 14 room pages, and it is fixed on all of them. It has not been seen on a real iPhone yet.

At merge: two small choices to confirm, underlines draw left to right, and hovering does nothing to a line until it has drawn in.
Five older browser tests still fail, exactly as they do without this work; they are already filed.
The four Webflow tickets are not part of this build.
