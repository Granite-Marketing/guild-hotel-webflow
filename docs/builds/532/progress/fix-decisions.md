## Round 1
- Declared `slideNext(speed?)` on the local OffersSwiperInstance interface rather than the ambient SwiperInstance; alternatives: edit src/types/gsap.d.ts; why: keeps the fix inside the file the diff already touches; landed: src/utils/offersSliderSplit.ts
