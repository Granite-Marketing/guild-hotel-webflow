# NV1: the header in gaps between sections (#749)

Staging with this branch's bundle swapped in, against the live bundle (v1.3.66), headless Chromium, 10 Dec 2026.

- `nv1-blog-1440-before-left-after-right.webp`: the holiday post scrolled in steps from the article into the split section. Before: the header vanishes over the 54px gap. After: dark over the gap and the cream half, cream only across the photo.
- Old and new code sampled side by side, the whole page down and up, on 26 pages at 1440 and 390. Every difference is a strip of light page that no section covers, and there the header went from cream to dark.

| Page | 1440 | 390 |
|---|---|---|
| /blog/holiday-parties-garden-terrace | 54px gap | same |
| /blog, /happenings, /wellness-events | 92px gap | same |
| /press | 192px gap | same |
| /happenings/historical-tours | 54px gap | same |
| /wellness-events/sound-bath-evening | 54px gap and the cream "More around town" strip | that strip |
| /history, landmark section included | same | same |
| /contact, /privacy-policy, /accessibility (Dark header) | same | same |
| home, /rooms, a room, /dining, a dining page, /gallery, /arts, /packages, a package, /guidelines, legal, /meetings, /neighborhood, /wellness, a wellness experience | same | same |

No console errors on the listed pages in a full scroll at 390 and 1440, on the old or the merged bundle. One `/press` run in the parallel sweep logged `Cannot read properties of undefined (reading 'querySelector')`; it did not come back in eight later full scrolls.
