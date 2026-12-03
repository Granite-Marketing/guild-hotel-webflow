# Review response, build 532 fix round

- P2 #1 (offers auto-play stops at last offer): applied. Auto-advance now calls `swiper.slideNext()`, which runs loopFix. Headless check at 1440 on the offers fixture: counter went 01, 02, 03, 04, 05, 01. Existing offers slider spec: 12 passed.

No findings pushed back.
