---
"@granite-marketing/webflow-mcp-starter": patch
---

Smoother scrolling, mostly on 60Hz monitors: Lenis now eases by the display's frame time instead of GSAP's millisecond clock, so every frame's scroll step is even. Text that splits mid-scroll is measured before it is written and splits one block per frame, and ScrollTrigger no longer re-measures the whole page the moment the last images load while the visitor scrolls.
