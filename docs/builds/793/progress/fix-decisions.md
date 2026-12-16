## Round 1
- `contextmenu` releases only a press made with a mouse; alternatives: release on every `contextmenu`, as the finding words it; why: a long press on Android also fires `contextmenu` while the finger is still down, which would restart the timer under the finger, and touch always gets `pointerup` or `pointercancel`; landed: src/utils/carouselVideo.ts `pointerdown` handler
- The same press fault in src/utils/autoAdvance.ts is filed, not fixed; alternatives: fix it here; why: the diff does not touch that file; landed: issue 812
