/**
 * Swiper Sliders
 *
 * Swiper-based sliders. The text-animation variant runs a SplitText mask
 * reveal on hero titles as slides change (matches generalScrollTextReveal).
 *
 * The default variant moves on every 3 seconds. A slide with a file or Dropbox
 * video (`data-video-link`) stays until its video has played once (HC1, see
 * carouselVideo.ts). A YouTube or Vimeo slide keeps the 3 seconds: those
 * players give no end signal.
 */

import { CAROUSEL_STILL_MS, layCarouselVideos, runCarousel } from '$utils/carouselVideo'
import { splitDefaults } from '$utils/splitRegistry'

export const swiperSliders = () => {
  const sliderWrappers = document.querySelectorAll<HTMLElement>('.swiper_slider')
  if (!sliderWrappers.length) return

  const heroSplits = new Map<HTMLElement, SplitTypeInstance[]>()

  const getHeroTitles = (slide: HTMLElement) =>
    slide.querySelectorAll<HTMLElement>('.heading-style-h1.hero_title.is-slider')

  const splitHeroTitles = (slide: HTMLElement) => {
    const instances: SplitTypeInstance[] = []
    getHeroTitles(slide).forEach((title) => {
      const split = new SplitText(title, { ...splitDefaults(title), type: 'words, lines' })
      gsap.set(split.lines, { overflow: 'hidden' })
      gsap.set(split.words, { y: '110%' })
      instances.push(split)
    })
    if (instances.length) heroSplits.set(slide, instances)
  }

  const hideHeroTitles = (slide: HTMLElement) => {
    const instances = heroSplits.get(slide)
    if (!instances) return
    instances.forEach((split) => {
      gsap.set(split.words, { y: '110%' })
    })
  }

  const revealHeroTitles = (slide: HTMLElement) => {
    const instances = heroSplits.get(slide)
    if (!instances) return
    instances.forEach((split) => {
      gsap.to(split.words, {
        y: '0%',
        duration: 1,
        ease: 'power4.out',
        stagger: 0.05,
      })
    })
  }

  sliderWrappers.forEach((slider) => {
    const textAnimationSlider = slider.querySelector<HTMLElement>('.swiper.text-animation')
    const defaultSlider = slider.querySelector<HTMLElement>('.swiper.default')
    const nextButton = slider.querySelector<HTMLElement>('.slide-button.swiper-button-next')
    const prevButton = slider.querySelector<HTMLElement>('.slide-button.swiper-button-prev')
    const splitSlider = slider.querySelector<HTMLElement>('.swiper.split')
    const children = slider.querySelectorAll('.image-slider_item')
    const pagination = slider.querySelector<HTMLElement>('.swiper-pagination')

    if (textAnimationSlider) {
      if (children.length === 1) {
        nextButton?.classList.add('hide')
        nextButton?.setAttribute('aria-hidden', 'true')
        prevButton?.classList.add('hide')
        prevButton?.setAttribute('aria-hidden', 'true')
      }

      new Swiper(textAnimationSlider, {
        loop: true,
        speed: 1000,
        slidesPerView: 1,
        centeredSlides: true,
        grabCursor: true,
        autoplay: {
          delay: 5000,
          disableOnInteraction: false,
        },
        navigation: {
          nextEl: nextButton,
          prevEl: prevButton,
        },
        pagination: {
          el: pagination,
          clickable: true,
        },
        on: {
          init: function (swiper: SwiperInstance) {
            swiper.slides.forEach((slide: SwiperSlide) => {
              splitHeroTitles(slide)
            })
            const activeSlide = swiper.slides.find((slide: SwiperSlide) =>
              slide.classList.contains('swiper-slide-active'),
            )
            if (activeSlide) revealHeroTitles(activeSlide)
          },
          slideChangeTransitionStart: function (swiper: SwiperInstance) {
            const previousSlide = swiper.slides[swiper.previousIndex]
            if (previousSlide) hideHeroTitles(previousSlide)
            const activeSlide = swiper.slides[swiper.activeIndex]
            if (activeSlide) revealHeroTitles(activeSlide)
          },
        },
      })
    }

    // Slot slides (History "Slides") arrive inside the slot's unclassed div; Swiper only counts direct children.
    const defaultWrapper = defaultSlider?.querySelector<HTMLElement>('.swiper-wrapper')
    if (defaultWrapper && !defaultWrapper.querySelector(':scope > .swiper-slide')) {
      defaultWrapper.replaceChildren(...defaultWrapper.querySelectorAll('.swiper-slide'))
    }
    const defaultSlideCount = defaultSlider?.querySelectorAll('.swiper-slide').length ?? 0

    // Shared components can leave a default slider with one visible slide; a looping Swiper of one breaks.
    if (defaultSlider && defaultSlideCount > 1) {
      const videos = layCarouselVideos(defaultSlider)
      const swiper = new Swiper(defaultSlider, {
        // Loop duplicates slides; with two it glitches, so it starts at three.
        loop: defaultSlideCount > 2,
        speed: 1000,
        slidesPerView: 1,
        grabCursor: true,
        // With a video to wait for, runCarousel decides when to move on.
        autoplay: !videos.size && {
          delay: CAROUSEL_STILL_MS,
          disableOnInteraction: false,
        },
        pagination: {
          el: pagination,
          clickable: true,
        },
      })
      if (videos.size) runCarousel(swiper, defaultSlider, videos)
    }

    if (splitSlider) {
      new Swiper(splitSlider, {
        loop: false,
        speed: 1000,
        freeMode: true,
        grabCursor: true,
        mousewheel: {
          forceToAxis: true,
        },
        navigation: {
          nextEl: nextButton,
        },
        breakpoints: {
          0: { slidesPerView: 1.05 },
          767: { slidesPerView: 1.25 },
          992: { slidesPerView: 1.25 },
        },
      })
    }
  })
}
