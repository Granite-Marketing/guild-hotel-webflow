# Custom properties kept (D16)

Audit of 2 Dec 2026 (feedback D16, ticket #543). Stephen's rule: style values Webflow can set in its own controls go in those controls; Custom properties only for values Webflow cannot express. Source: every class on site `6ad6405eae8eac6d7b7c41a3`, all four breakpoints, read through the style API (pseudo states such as hover were not read).

## What was moved to native controls

- Unitless `0` (margins, paddings, offsets, border widths and similar) rewritten as `0px`, which Webflow keeps in the native control. `0px` renders the same as `0`, so nothing on the page moves; removing the value instead could change headings, paragraphs and lists whose browser default is not zero.
- `row-gap` and `column-gap` rewritten as Webflow's native `grid-row-gap` and `grid-column-gap` (same CSS output).

## What stays as a Custom property, and why

### calc/min/max (89)

Webflow controls take one fixed value with a unit; `calc()`, `min()` and `max()` mix units or pick between values.

- `.button.is-chamfer.is-outline.is-dark-mobile` (small) `clip-path: polygon(0 0.75rem, 0.6875rem 0, calc(100% - 0.6875rem) 0, 100% 0.75rem, 100% calc(100% - 0.75rem), calc(100% - 0.6875rem) 100%, 0.6875rem 100%, 0 calc(100% - 0.75rem))`
- `.overlay-detail-panel-modal_item-figure.image-bg-42` (medium) `clip-path: polygon(0 0.75rem, 0.6875rem 0, calc(100% - 0.6875rem) 0, 100% 0.75rem, 100% calc(100% - 0.75rem), calc(100% - 0.6875rem) 100%, 0.6875rem 100%, 0 calc(100% - 0.75rem))`
- `.venue-card-fullbleed_media.is-media-center.is-bleed` (small) `clip-path: polygon(2.25rem 0, calc(100% - 2.25rem) 0, 100% 2.125rem, 100% calc(100% - 2.125rem), calc(100% - 2.25rem) 100%, 2.25rem 100%, 0 calc(100% - 2.125rem), 0 2.125rem)`
- `.venue-card-fullbleed_media.is-media-center.is-bleed` (tiny) `clip-path: polygon(1rem 0, calc(100% - 1rem) 0, 100% 1rem, 100% calc(100% - 1rem), calc(100% - 1rem) 100%, 1rem 100%, 0 calc(100% - 1rem), 0 1rem)`
- `.tab-pills-intro_frame.is-media` (main) `clip-path: polygon(1.5rem 0, calc(100% - 1.5rem) 0, 100% 1.5rem, 100% calc(100% - 1.5rem), calc(100% - 1.5rem) 100%, 1.5rem 100%, 0 calc(100% - 1.5rem), 0 1.5rem)`
- `.tab-pills-intro_frame.is-media` (small) `clip-path: polygon(0.75rem 0, calc(100% - 0.75rem) 0, 100% 0.75rem, 100% calc(100% - 0.75rem), calc(100% - 0.75rem) 100%, 0.75rem 100%, 0 calc(100% - 0.75rem), 0 0.75rem)`
- `.split-image-text-light_header.is-outdent` (main) `margin-left: calc((100% + 2rem) / -3)`
- `.overlay-detail-panel-modal_item-figure.image-bg-61` (medium) `clip-path: polygon(0 0.75rem, 0.6875rem 0, calc(100% - 0.6875rem) 0, 100% 0.75rem, 100% calc(100% - 0.75rem), calc(100% - 0.6875rem) 100%, 0.6875rem 100%, 0 calc(100% - 0.75rem))`
- `.overlay-detail-panel-modal_item-figure.image-bg-80` (medium) `clip-path: polygon(0 0.75rem, 0.6875rem 0, calc(100% - 0.6875rem) 0, 100% 0.75rem, 100% calc(100% - 0.75rem), calc(100% - 0.6875rem) 100%, 0.6875rem 100%, 0 calc(100% - 0.75rem))`
- `.split-card-pair-captioned_list` (main) `grid-template-columns: minmax(0, 1fr) minmax(0, 1fr)`
- `.split-card-pair-captioned_list` (small) `grid-template-columns: minmax(0, 1fr)`
- `.rooms-collection-quiz_component` (main) `grid-template-columns: minmax(0, 1fr) minmax(0, 1fr)`
- `.rooms-collection-quiz_component` (medium) `grid-template-columns: minmax(0, 1fr)`
- `.rooms-individual-amenities_grid` (main) `grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr)`
- `.rooms-individual-amenities_grid` (medium) `grid-template-columns: minmax(0, 1fr) minmax(0, 1fr)`
- `.rooms-individual-amenities_grid` (small) `grid-template-columns: minmax(0, 1fr)`
- `.overlay-detail-panel-modal_item-figure.image-bg-33` (medium) `clip-path: polygon(0 0.75rem, 0.6875rem 0, calc(100% - 0.6875rem) 0, 100% 0.75rem, 100% calc(100% - 0.75rem), calc(100% - 0.6875rem) 100%, 0.6875rem 100%, 0 calc(100% - 0.75rem))`
- `.offers-slider-split_item.home-press-25` (medium) `grid-template-columns: minmax(0, 1fr)`
- `.rooms-individual-description_component` (main) `grid-template-columns: minmax(0, 24.5rem) minmax(0, 38.5rem)`
- `.rooms-individual-description_component` (medium) `grid-template-columns: minmax(0, 1fr)`
- `.overlay-detail-panel-modal_panel` (main) `min-height: calc(100vh - 7.5rem)`
- `.overlay-detail-panel-modal_panel` (main) `clip-path: polygon(2.5rem 0, calc(100% - 2.5rem) 0, 100% 2.5rem, 100% 100%, 0 100%, 0 2.5rem)`
- `.overlay-detail-panel-modal_panel` (small) `clip-path: polygon(1.25rem 0, calc(100% - 1.25rem) 0, 100% 1.25rem, 100% 100%, 0 100%, 0 1.25rem)`
- `.venue-card-fullbleed_media` (main) `clip-path: polygon(2.25rem 0, calc(100% - 2.25rem) 0, 100% 2.125rem, 100% calc(100% - 2.125rem), calc(100% - 2.25rem) 100%, 2.25rem 100%, 0 calc(100% - 2.125rem), 0 2.125rem)`
- `.venue-card-fullbleed_media` (tiny) `clip-path: polygon(1rem 0, calc(100% - 1rem) 0, 100% 1rem, 100% calc(100% - 1rem), calc(100% - 1rem) 100%, 1rem 100%, 0 calc(100% - 1rem), 0 1rem)`
- `.venue-card-fullbleed_media.is-media-center` (small) `clip-path: polygon(0.75rem 0, calc(100% - 0.75rem) 0, 100% 0.75rem, 100% calc(100% - 0.75rem), calc(100% - 0.75rem) 100%, 0.75rem 100%, 0 calc(100% - 0.75rem), 0 0.75rem)`
- `.offers-slider-split_item.home-press-45` (medium) `grid-template-columns: minmax(0, 1fr)`
- `.venue-card-fullbleed_list` (small) `width: calc(100% + 5rem)`
- `.venue-card-fullbleed_list` (tiny) `width: calc(100% + 2.5rem)`
- `.rooms-collection-room-grid_list` (main) `grid-template-columns: minmax(0, 1fr) minmax(0, 1fr)`
- `.rooms-collection-room-grid_list` (small) `grid-template-columns: minmax(0, 1fr)`
- `.overlay-detail-panel-modal_item-button` (main) `clip-path: polygon(0 0.4375rem, 0.4375rem 0, calc(100% - 0.4375rem) 0, 100% 0.4375rem, 100% calc(100% - 0.4375rem), calc(100% - 0.4375rem) 100%, 0.4375rem 100%, 0 calc(100% - 0.4375rem))`
- `.overlay-detail-panel-modal_bar.is-art.is-art-piece` (main) `left: calc(56.049% + 3.85069rem)`
- `.history-timeline_label.is-static` (small) `clip-path: polygon(0.375rem 0, calc(100% - 0.375rem) 0, 100% 0.375rem, 100% calc(100% - 0.375rem), calc(100% - 0.375rem) 100%, 0.375rem 100%, 0 calc(100% - 0.375rem), 0 0.375rem)`
- `.overlay-detail-panel-modal_panel.is-booking` (medium) `clip-path: polygon(1.75rem 0, calc(100% - 1.75rem) 0, 100% 1.75rem, 100% 100%, 0 100%, 0 1.75rem)`
- `.overlay-detail-panel-modal_panel.is-booking` (small) `clip-path: polygon(1.25rem 0, calc(100% - 1.25rem) 0, 100% 1.25rem, 100% 100%, 0 100%, 0 1.25rem)`
- `.offers-slider-split_item` (main) `grid-template-columns: minmax(0, 1fr) minmax(0, 1fr)`
- `.offers-slider-split_item` (medium) `grid-template-columns: minmax(0, 1fr)`
- `.overlay-detail-panel-modal_item-figure.image-bg-52` (medium) `clip-path: polygon(0 0.75rem, 0.6875rem 0, calc(100% - 0.6875rem) 0, 100% 0.75rem, 100% calc(100% - 0.75rem), calc(100% - 0.6875rem) 100%, 0.6875rem 100%, 0 calc(100% - 0.75rem))`
- `.form-contact-fields_component` (main) `grid-template-columns: minmax(0, 0.735fr) minmax(0, 1fr)`
- `.form-contact-fields_component` (main) `width: min(90rem, 100vw - 4rem)`
- `.form-contact-fields_component` (main) `margin-left: calc((100% - min(90rem, 100vw - 4rem)) / 2)`
- `.form-contact-fields_component` (medium) `grid-template-columns: minmax(0, 1fr)`
- `.overlay-detail-panel-modal_item-figure.image-bg-70` (medium) `clip-path: polygon(0 0.75rem, 0.6875rem 0, calc(100% - 0.6875rem) 0, 100% 0.75rem, 100% calc(100% - 0.75rem), calc(100% - 0.6875rem) 100%, 0.6875rem 100%, 0 calc(100% - 0.75rem))`
- `.split-image-text-light_component` (main) `grid-template-columns: repeat(12, minmax(0, 1fr))`
- `.split-image-text-light_media.is-chamfer` (main) `clip-path: polygon(2.5rem 0, calc(100% - 2.5rem) 0, 100% 2.5rem, 100% calc(100% - 2.5rem), calc(100% - 2.5rem) 100%, 2.5rem 100%, 0 calc(100% - 2.5rem), 0 2.5rem)`
- `.split-image-text-light_media.is-chamfer` (tiny) `clip-path: polygon(1.5rem 0, calc(100% - 1.5rem) 0, 100% 1.5rem, 100% calc(100% - 1.5rem), calc(100% - 1.5rem) 100%, 1.5rem 100%, 0 calc(100% - 1.5rem), 0 1.5rem)`
- `.overlay-detail-panel-modal_panel.image-bg-3` (medium) `min-height: calc(100vh - 6.25rem)`
- `.overlay-detail-panel-modal_panel.image-bg-3` (medium) `clip-path: polygon(1.75rem 0, calc(100% - 1.75rem) 0, 100% 1.75rem, 100% 100%, 0 100%, 0 1.75rem)`
- `.offers-slider-split_item.home-press-35` (medium) `grid-template-columns: minmax(0, 1fr)`
- `.history-timeline_label` (main) `clip-path: polygon(0.75rem 0, calc(100% - 0.75rem) 0, 100% 0.75rem, 100% calc(100% - 0.75rem), calc(100% - 0.75rem) 100%, 0.75rem 100%, 0 calc(100% - 0.75rem), 0 0.75rem)`
- `.overlay-detail-panel-modal_bar.image-bg-4` (main) `left: calc(50% + 4.625rem)`
- `.static-template-privacy-policy_component` (main) `grid-template-columns: minmax(0, 42fr) minmax(0, 58fr)`
- `.static-template-privacy-policy_component` (medium) `grid-template-columns: minmax(0, 1fr)`
- `.tab-pills-intro_tabs` (main) `clip-path: polygon(0.4375rem 0, calc(100% - 0.4375rem) 0, 100% 0.4375rem, 100% calc(100% - 0.4375rem), calc(100% - 0.4375rem) 100%, 0.4375rem 100%, 0 calc(100% - 0.4375rem), 0 0.4375rem)`
- `.form-split-script-contact_component` (main) `grid-template-columns: minmax(0, 0.735fr) minmax(0, 1fr)`
- `.form-split-script-contact_component` (main) `width: min(90rem, 100vw - 4rem)`
- `.form-split-script-contact_component` (main) `margin-left: calc((100% - min(90rem, 100vw - 4rem)) / 2)`
- `.form-split-script-contact_component` (medium) `grid-template-columns: minmax(0, 1fr)`
- `.button.is-chamfer` (main) `clip-path: polygon(0 0.4375rem, 0.4375rem 0, calc(100% - 0.4375rem) 0, 100% 0.4375rem, 100% calc(100% - 0.4375rem), calc(100% - 0.4375rem) 100%, 0.4375rem 100%, 0 calc(100% - 0.4375rem))`
- `.overlay-detail-panel-modal_layout.is-art.is-art-piece` (main) `min-height: calc(100vh - 6.5rem)`
- `.overlay-detail-panel-modal_figure.is-art.is-art-piece` (main) `height: calc(100vh - 6.5rem)`
- `.venue-card-fullbleed_content.is-media-center` (small) `left: calc(50% - 50vw)`
- `.venue-card-fullbleed_content.is-media-center` (small) `right: calc(50% - 50vw)`
- `.venue-card-fullbleed_content.is-media-center` (tiny) `left: calc(50% - 50vw)`
- `.venue-card-fullbleed_content.is-media-center` (tiny) `right: calc(50% - 50vw)`
- `.article-card-staggered_header.is-right` (main) `padding-left: max(0rem, calc(100% - 51rem))`
- `.home-art-stories_figure` (small) `clip-path: polygon(1.25rem 0, calc(100% - 1.25rem) 0, 100% 1.25rem, 100% calc(100% - 1.25rem), calc(100% - 1.25rem) 100%, 1.25rem 100%, 0 calc(100% - 1.25rem), 0 1.25rem)`
- `.offers-slider-split_item.home-press-15` (medium) `grid-template-columns: minmax(0, 1fr)`
- `.overlay-detail-panel-modal_panel.is-art.is-art-piece` (small) `clip-path: polygon(1.25rem 0, calc(100% - 1.25rem) 0, 100% 1.25rem, 100% 100%, 0 100%, 0 1.25rem)`
- `.home-art-stories_trail-figure` (small) `clip-path: polygon(0.75rem 0, calc(100% - 0.75rem) 0, 100% 0.75rem, 100% calc(100% - 0.75rem), calc(100% - 0.75rem) 100%, 0.75rem 100%, 0 calc(100% - 0.75rem), 0 0.75rem)`
- `.article-card-staggered_component.is-tall` (main) `grid-template-columns: minmax(0, 1fr) 30.25rem`
- `.article-card-staggered_component.is-tall` (medium) `grid-template-columns: minmax(0, 1fr) 24rem`
- `.venue-card-fullbleed_tabs` (main) `clip-path: polygon(0.4375rem 0, calc(100% - 0.4375rem) 0, 100% 0.4375rem, 100% calc(100% - 0.4375rem), calc(100% - 0.4375rem) 100%, 0.4375rem 100%, 0 calc(100% - 0.4375rem), 0 0.4375rem)`
- `.venue-card-fullbleed_tabs` (small) `clip-path: polygon(0.4375rem 0, calc(100% - 0.4375rem) 0, 100% 0.4375rem, 100% calc(100% - 0.4375rem), calc(100% - 0.4375rem) 100%, 0.4375rem 100%, 0 calc(100% - 0.4375rem), 0 0.4375rem)`
- `.venue-card-fullbleed_intro.u-top-increased` (small) `margin-bottom: calc(3rem - (100vh - 12.0625rem) / 2)`
- `.guidelines-process_component` (main) `grid-template-columns: minmax(0, 1fr) minmax(0, 40.5rem)`
- `.guidelines-process_component` (medium) `grid-template-columns: minmax(0, 1fr)`
- `.home-art-stories_media` (main) `clip-path: polygon(2.25rem 0, calc(100% - 2.25rem) 0, 100% 2.125rem, 100% calc(100% - 2.125rem), calc(100% - 2.25rem) 100%, 2.25rem 100%, 0 calc(100% - 2.125rem), 0 2.125rem)`
- `.home-art-stories_media` (small) `clip-path: polygon(1.25rem 0, calc(100% - 1.25rem) 0, 100% 1.25rem, 100% calc(100% - 1.25rem), calc(100% - 1.25rem) 100%, 1.25rem 100%, 0 calc(100% - 1.25rem), 0 1.25rem)`
- `.form-split-script-contact_fields` (main) `grid-template-columns: minmax(0, 1fr) minmax(0, 1fr)`
- `.form-split-script-contact_fields` (small) `grid-template-columns: minmax(0, 1fr)`
- `.history-landmark_caption` (medium) `width: calc(100% - 4rem)`
- `.history-landmark_caption` (small) `width: calc(100% - 2.5rem)`
- `.venue-card-fullbleed_media.is-media-center.is-strip` (small) `clip-path: polygon(0.75rem 0, calc(100% - 0.75rem) 0, 100% 0.75rem, 100% calc(100% - 0.75rem), calc(100% - 0.75rem) 100%, 0.75rem 100%, 0 calc(100% - 0.75rem), 0 0.75rem)`
- `.meetings-collection-features_component` (main) `grid-template-columns: minmax(0, 1fr) minmax(0, 30.25rem)`
- `.meetings-collection-features_component` (medium) `grid-template-columns: minmax(0, 1fr)`
- `.tab-pills-intro_tabs.is-media` (main) `max-width: calc(100% - 2rem)`
- `.offers-slider-split_item.home-press-5` (medium) `grid-template-columns: minmax(0, 1fr)`

### transform string (23)

Free-form transform strings (several functions or percentages in one value) that the native 2D/3D transform panel cannot hold as written; left as is to avoid changing motion code that reads them.

- `.cta-script-centered-dark_header` (main) `transform: rotate(-7.5deg)`
- `.cta-script-centered-dark_header` (tiny) `transform: rotate(-6deg)`
- `.tab-pills-intro_heading` (small) `transform: rotate(-7.38deg)`
- `.meetings-collection-venues_heading` (small) `transform: rotate(-7.4deg)`
- `.accordion_icon` (main) `transform: rotate(180deg)`
- `.hero-fullbleed-centered_logo-wrapper` (main) `transform: translate(-50%, -50%)`
- `.history-landmark_overlay` (main) `transform: translate(-50%, -50%)`
- `.map-feature_header` (main) `transform: rotate(-8deg)`
- `.article-card-staggered_logo-wrapper` (main) `transform: translate(-50%, -50%)`
- `.map-feature_header.is-image-bg` (main) `transform: none`
- `.history-timeline_label.is-static` (small) `transform: translateX(-50%)`
- `.form-split-script-contact_header.is-rotated` (main) `transform: rotate(-7.5deg)`
- `.form-split-script-contact_header.is-rotated` (tiny) `transform: rotate(-6deg)`
- `.history-timeline_label` (main) `transform: translateY(-50%)`
- `.text-style-script.is-contact` (small) `transform: rotate(-6deg)`
- `.script-intro-centered_heading` (main) `transform: rotate(-7.38deg)`
- `.venue-card-fullbleed_tabs` (main) `transform: translateX(-50%)`
- `.venue-card-fullbleed_tabs` (small) `transform: none`
- `.map-feature_header.is-centered` (main) `transform: none`
- `.tab-pills-intro_tabs.is-media` (main) `transform: translateX(-50%)`
- `.form-split-script-contact_header.is-rotated.is-contact` (main) `rotate: 7.5deg`
- `.form-split-script-contact_header.is-rotated.is-contact` (small) `transform: none`
- `.form-split-script-contact_header.is-rotated.is-contact` (tiny) `rotate: 6deg`

### clip-path (19)

The chamfered (cut-corner) shapes are polygons; Webflow has no clip-path control.

- `.overlay-detail-panel-modal_item-button.image-bg-59` (medium) `clip-path: none`
- `.venue-card-fullbleed_media.is-media-center.is-bleed` (main) `clip-path: none`
- `.overlay-detail-panel-modal_item-button.image-bg-77` (medium) `clip-path: none`
- `.overlay-detail-panel-modal_item-button.is-booking` (main) `clip-path: none`
- `.section_footer-links` (small) `clip-path: inset(0)`
- `.u-sr-only` (main) `clip-path: inset(50%)`
- `.cta-booking-newsletter_label.u-sr-only` (main) `clip-path: inset(50%)`
- `.overlay-detail-panel-modal_item-button.image-bg-49` (medium) `clip-path: none`
- `.section_cta-booking-newsletter` (small) `clip-path: inset(0)`
- `.rooms-individual-amenities_grid` (small) `clip-path: inset(0 0 1px 0)`
- `.overlay-detail-panel-modal_item-button.image-bg-68` (medium) `clip-path: none`
- `.overlay-detail-panel-modal_panel.is-booking` (main) `clip-path: none`
- `.overlay-detail-panel-modal_item-button.image-bg-86` (medium) `clip-path: none`
- `.overlay-detail-panel-modal_panel.image-bg-3` (main) `clip-path: none`
- `.feature-grid-dark-eyebrow_list` (small) `clip-path: inset(1px 0 0 0)`
- `.overlay-detail-panel-modal_item-button.image-bg-40` (medium) `clip-path: none`
- `.venue-card-fullbleed_media.is-left` (main) `clip-path: none`
- `.overlay-detail-panel-modal_panel.is-art.is-art-piece` (main) `clip-path: none`
- `.venue-card-fullbleed_media.is-tall` (main) `clip-path: none`

### clamp (2)

`clamp()` (fluid size between a minimum and maximum) has no native control.

- `.venue-card-fullbleed_tabs.is-compact` (medium) `column-gap: clamp(1rem, 2.83vw, 1.75rem)`
- `.venue-card-fullbleed_tab.text-style-eyebrow-caps.is-compact` (medium) `font-size: clamp(0.75rem, 1.55vw, 0.875rem)`

### color: inherit (42)

Kept: Webflow's colour control has no `inherit` keyword, and these are links, buttons and headings that must take the colour of the section they sit in (day and night, light and dark sections). Removing it would turn links the browser's default colour.

- `.site-nav_mode`
- `.card-stagger-header-left_link`
- `.overlay-detail-panel-modal_wordmark`
- `.footer-links_link`
- `.footer-links_credit-link`
- `.overlay-detail-panel-modal_item-arrow`
- `.room-list-hover-preview_back`
- `.accordion_header`
- `.overlay-detail-panel-modal_back`
- `.guidelines-process_link`
- `.image-trio-text_heading`
- `.map-feature_link`
- `.image-trio-text_item-heading`
- `.button.is-link.text-style-caps-caption-16`
- `.venue-card-fullbleed_tab`
- `.overlay-detail-panel-modal_close`
- `.article-card-staggered_item.is-link`
- `.room-list-hover-preview_tab`
- `.image-trio-text_link`
- `.map-feature_header.is-image-bg`
- `.overlay-detail-panel-modal_heading`
- `.text-columns-info_link`
- `.overlay-detail-panel-modal_subheading`
- `.site-nav_logo`
- `.overlay-detail-panel-modal_link`
- `.card-carousel-header-left_arrow`
- `.image-trio-text_item-text`
- `.room-list-hover-preview_link`
- `.venue-card-fullbleed_list-link`
- `.footer-links_column-heading`
- `.site-nav_menu-detail`
- `.rooms-collection-recommendations_link`
- `.card-carousel-header-left_link`
- `.rooms-collection-quiz_link`
- `.site-nav_menu-link`
- `.room-list-hover-preview_close`
- `.map-feature_aside.is-image-bg`
- `.card-stagger-header-left_card`
- `.offers-slider-split_arrow`
- `.site-nav_toggle`
- `.site-nav_book`
- `.overlay-detail-panel-modal_eyebrow-link`

### Not changed: overflow and transition

`overflow` and `transition` are stored under these names by Webflow's own controls too, so they were left as they are.
