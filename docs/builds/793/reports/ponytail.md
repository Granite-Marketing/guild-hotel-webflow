Ponytail read PR 816 and says ship. No must-fix findings.
One should-fix: a video on slide 1 of a looping carousel (3+ slides) may not replay after the wrap-around, because Swiper's cloned slides are not tracked. It is read from the code, not run. One extra test would settle it.
Two nice-to-haves: remove the old count-box clearing once #799 lands; the 100-row quiz table is fine as is.
The review is posted on the PR and saved in docs/builds/793/ponytail.md.
