Validation: pass. I checked all 8 Done-when lines against the code, plus the factory suite (178 of 178 pass) and the build check.

1. Every line passes its code-level check: room amenity fade, newsletter field, /arts filter, button corners, history hero video, 3s auto-play, and art and gallery videos.
2. The 6 new test files all fail on the old code, so none is vacuous.
3. The Image Trio on desktop stays the scroll stack, as you answered, and its code is unchanged.
4. The "timed frames" and zoomed-in checks (flicker, jump, corner sharpness, real Webflow lightbox playback) can't be proved from code. The visual stage owns them.
5. One older held-out check still expects the pre-fix slider wording. It is stale, not a build fault, and a new check replaces it.

At merge: eyeball the /gallery lightbox video on staging, since that depends on Webflow.
