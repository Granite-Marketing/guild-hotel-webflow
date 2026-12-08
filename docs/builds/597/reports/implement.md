The scroll stutter over the dining booking widget is fixed in the shared scroll code, so every embed on every page, including ones that load late, now scrolls smoothly with nothing extra needed.
On staging with the new code swapped in (nothing published), the page no longer jumps over the widget at desktop or phone width, and the widget still works once scrolling stops.
All 209 checks and the typecheck pass; a short note explaining the cause sits with the other solution notes.
At merge: the ticket's page address does not exist on staging, so the check ran on the Garden Terrace page at its real address; please confirm that is the page meant.
The built script file is left as it was, since builds may not touch it; rebuilding and releasing it is filed as follow-up #605, and the site only gets the fix after that release.
