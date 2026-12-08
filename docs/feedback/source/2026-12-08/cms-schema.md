# CMS schema: The Guild Hotel (staging, site 6ad6405eae8eac6d7b7c41a3)

Read-only pull via Webflow MCP, 2026-12-08. Nothing was changed or published. Note: a second site named "The Guild Hotel" (the-guild-hotel, id 6ad623b1f492d331e3e7f7d9) exists and was not touched.

Format: Display name | slug | type | required | help text (verbatim) | extras. "-" means no help text.

## 1. Art Collection (id 6aea1e6d64c7d7b0d10c4012, slug art)
Field groups: Settings, Card, Pop-up.

| Display name | Slug | Type | Req | Help text | Extras |
|---|---|---|---|---|---|
| Settings - Type | category | Option | no | Filter tab on the Arts page. | Painting, Photography, Sculpture, Artists |
| Card - Image | image | Image | no | Grid tile, popup and homepage hover image. | |
| Pop-up - Byline | artist-name | PlainText | no | Artworks only. Shown under the title exactly as written, for example: by eva struble | |
| Pop-up - Artist | artist | Reference | no | Artworks only. The artist item the "by" link opens. | target: Art Collection (self-reference) |
| Pop-up - Caption | caption | PlainText | no | Artworks only. Year \| size on the first line, medium on the second. | |
| Pop-up - Description | description | PlainText | no | Popup body text. | |
| Card - Tile Size | tile-size | Option | no | Width of the grid tile. | Standard, Narrow, Wide |
| Settings - Sort Order | sort-order | Number | no | Lower numbers show first. | integer, negatives allowed |
| Settings - Category | card---category | Reference | no | Filter tab this item sits under. | target: Art Categories |
| Video (Dropbox URL) | video-dropbox-url | Link | no | Paste the Dropbox share link. Leave empty for a photo. | |
| Video poster | video-poster | Image | no | The video's first frame, shown until the video plays. Filled automatically; leave empty to show the photo. | |
| Video poster source | video-poster-source | PlainText | no | Filled automatically: the video link the poster was made from. Leave it alone. | |
| Name | name | PlainText | yes | - | max 256 |
| Slug | slug | PlainText | yes | - | max 256 |

Note: "Settings - Type" is the Option field with slug `category`; "Settings - Category" is the Reference field with slug `card---category`. Easy to confuse.

### Items (19 total, all published, none draft/archived)
Settings - Category (`card---category`) is EMPTY on all 19 items. Sort Order and Tile Size are empty on all 19.

Type = Artists: 8 items. Type empty (artworks): 11 items. No item uses Painting, Photography or Sculpture.

Artists (Type = Artists, Pop-up - Artist not set, as expected):
1. tyrrell winston
2. tonia calderon
3. patrick deangelis
4. joe skoby
5. joana schneider
6. eva struble
7. elizabeth waggett
8. david mont virgen

Artworks (Type empty), all have Pop-up - Artist set:
| Item | Artist ref |
|---|---|
| glory in the grotesque | tyrrell winston |
| i can see how many things no longer trouble her. the way she makes her coffee. | tonia calderon |
| paris | patrick deangelis |
| untitled (slug untitled-3) | joe skoby |
| untitled (slug untitled-2) | joe skoby |
| little mermaid | joana schneider |
| alchemies | joana schneider |
| oceano | eva struble |
| untitled (slug untitled) | elizabeth waggett |
| lo que hacemos florecer | david mont virgen (no Card - Image; video via Dropbox URL + poster) |
| axis | david mont virgen |

Arts page Collection Lists (read): panel list = Media filtered Arts Page Panel is on; artworks lists = Art Collection with Type does not equal Artists (3 lists); artists list = Art Collection with Type equals Artists; a tab list = Art Categories, no filter. Because Settings - Category is empty on every artwork, no artwork sits under a filter tab category.

## 2. Dinings (id 6ad67d7316e13e66c2b760d7, slug dining)
Field groups: Settings, SEO, Home Card, Hero, Intro, Info, Explore, Image Pair, Press, Gallery, Other Dining.

| Display name | Slug | Type | Req | Help text | Extras |
|---|---|---|---|---|---|
| Hero - Heading | hero-heading | PlainText | no | - | |
| Hero - Intro | hero-intro | PlainText | no | - | |
| Intro - Image | intro-image | Image | no | - | |
| Other Dining - Heading | other-dining-heading | PlainText | no | - | |
| Other Dining - Intro | other-dining-intro | PlainText | no | - | |
| Press - Quote | press-quote | PlainText | no | Optional quote band below the image pair (shown only when filled). Zuma only in the design. | |
| Press - Show Quote | show-press-quote | Switch | no | Turn on to show the press quote band. | |
| Hero - Image | hero-image | Image | no | Full-bleed hero photo for this venue. | |
| Hero - Logo | hero-logo | Image | no | Optional venue wordmark shown in the hero (Zuma in the design). | |
| Hero - Show Logo | show-hero-logo | Switch | no | Turn on when Hero logo is filled. | |
| Press - Logo | press-logo | Image | no | Publication logo under the press quote. | |
| Info - Menu Link | menu-link | Link | no | URL for the browse the menu link. | |
| Info - Venue Site Link | venue-site-link | Link | no | Venue's own website (for example discover zuma). | |
| Gallery - Heading | gallery-heading | PlainText | no | Heading over the gallery mosaic. | |
| Settings - Sort Order | sort-order | Number | no | Lower numbers show first in lists such as the footer | integer |
| Home Card - Image | home-card-image | Image | no | Photo for this venue's panel in the home page dining section. | |
| Home Card - Tagline | home-card-tagline | PlainText | no | One line shown under the name on the home page dining panel. | |
| Home Card - Logo | home-card-logo | Image | no | Optional wordmark shown instead of the name on the home page dining panel. | |
| Home Card - Show Logo | show-home-card-logo | Switch | no | Turn on to show the Home card logo instead of the venue name. | |
| Home Card - Show Name | show-home-card-name | Switch | no | Turn on to show the venue name on the home page dining panel. Keep opposite of Show home card logo. | |
| Info - Show Discover Link | show-discover-link | Switch | no | Shows the Discover link under Browse the menu. Turn on only when Venue site link is set. | |
| Intro - Video Link | section-video | Link | no | Optional. Paste a YouTube or Vimeo link, or a direct video file link (.mp4). It plays silently on a loop in place of the second section's image. Vimeo needs a paid Vimeo plan to hide its player buttons. Leave empty to keep the image. | |
| Gallery - Media | gallery---media | MultiReference | no | Photos or videos in this venue's gallery. | target: Media |
| Intro - Heading | intro---heading | PlainText | no | - | |
| Intro - Text | intro---text | PlainText | no | - | |
| Intro - Caption | intro---caption | PlainText | no | - | |
| Info - Dress Code | info---dress-code | PlainText | no | - | |
| Info - Hours | info---hours | PlainText | no | - | |
| Explore - Text | explore---text | PlainText | no | - | |
| Explore - Image | explore---image | Image | no | - | |
| Image Pair - Image 1 | image-pair---image-1 | Image | no | - | |
| Image Pair - Image 2 | image-pair---image-2 | Image | no | - | |
| Image Pair - Text | image-pair---text | PlainText | no | - | |
| Booking - External Link | booking---reserve-link | Link | no | Only for venues booked on their own site (Zuma, Pool Lounge): opens in a new tab and hides this page's booking section. Leave empty to use the OpenTable booking section. | |
| Home Card - Image (Night) | night---home-card-image | Image | no | Optional. Shown on the home page card at night; empty keeps the day image. | |
| Home Card - Name (Night) | night---home-card-heading | PlainText | no | Optional. Empty keeps the day name. | |
| Home Card - Tagline (Night) | night---home-card-tagline | PlainText | no | Optional. Empty keeps the day tagline. | |
| Settings - Page Colour | split-section---look | Option | no | Colour of the hero split section for this venue. | Navy, Olive |
| Card - Video Link | home-card---video-link | Link | no | Plays on this venue's panel on the home and dining pages. Paste a Dropbox, YouTube or Vimeo link. Leave empty to show the image. | |
| Group Dining - Heading | group-dining---heading | PlainText | no | Bind to: Image Trio Text heading (component prop Header/Heading) on the Dinings template | |
| SEO - Meta Title | seo---meta-title | PlainText | no | Search result title, 75 characters max. Used as the page title tag. | max 75 |
| SEO - Meta Description | seo---meta-description | PlainText | no | Search result description, 150 characters max. | max 150 |
| Name | name | PlainText | yes | - | max 256 |
| Slug | slug | PlainText | yes | - | max 256 |

### Group Dining fields
Only ONE Group Dining field exists: `group-dining---heading`. There is NO CMS field for Group Dining text, images or enquire link. Those are static on the template component (see section 7).

`group-dining---heading` value on all 5 items: "group dining & events".

### Items (5, all published)
| Item | Slug | Sort | Page Colour | Booking - External Link | Group Dining - Heading |
|---|---|---|---|---|---|
| Zuma San Diego | dining-zuma | 1 | Navy | https://www.opentable.com/r/zuma-san-diego | group dining & events |
| Lobby Bar | dining-lobbybar | 2 | Olive | empty | group dining & events |
| Garden Terrace | dining-gardenterrace | 3 | Olive | empty | group dining & events |
| Pool Lounge | dining-poollounge | 4 | Olive | empty | group dining & events |
| Solana Coffee | solana-coffee | 5 | Olive | empty | group dining & events |

Gallery - Media counts: Zuma 4, Lobby Bar 8, Solana 4, Garden Terrace 0, Pool Lounge 0.
Observation: help text on Booking - External Link says Pool Lounge is booked on its own site, but Pool Lounge's field is empty.

## 3. Meeting Venues (id 6b0036f73a65bcfa50f491e9, slug meeting-venues)
Field groups: Settings, Card, Pop-up, Features (the Features group is empty; the Pop-up - Features field sits ungrouped).

| Display name | Slug | Type | Req | Help text | Extras |
|---|---|---|---|---|---|
| Card - Image | card---image | Image | no | - | |
| Card - Intro | card---intro | PlainText | no | - | |
| Pop-up - Image | pop-up---image | Image | no | - | |
| Pop-up - Text | pop-up---text | PlainText | no | - | |
| Pop-up - Layout Options | pop-up---layout-options | PlainText | no | One layout per line, e.g. Classroom: 21 | |
| Pop-up - Floorplan Link | pop-up---floorplan-link | Link | no | - | |
| Settings - Show On Meetings | pages---meetings | Switch | no | - | |
| Settings - Show On Legal & Corporate | pages---legal-corporate | Switch | no | - | |
| Settings - Sort Order | sort-order | Number | no | - | integer |
| Card - Image (Night) | night---card-image | Image | no | - | |
| Card - Name (Night) | night---card-heading | PlainText | no | - | |
| Card - Intro (Night) | night---card-intro | PlainText | no | - | |
| Card - Video Link | card---video-link | Link | no | Paste a Dropbox, YouTube or Vimeo link. Leave empty to show the image. | |
| Pop-up - Features | pop-up---features | MultiReference | no | Features listed in this venue pop-up, any number. Order follows each feature's Sort Order. | target: Venue Features |
| Name | name | PlainText | yes | - | max 256 |
| Slug | slug | PlainText | yes | - | max 256 |

### Items (7, all published)
| Sort | Item | Show On Meetings | Show On Legal & Corporate |
|---|---|---|---|
| 1 | council boardroom | true | true |
| 2 | garden terrace | true | false |
| 3 | one america plaza | true | false |
| 4 | small conference center | false | true |
| 5 | large conference center | false | true |
| 6 | one columbia place | false | true |
| 7 | lobby bar | true | false |

Meetings page shows 4 (council boardroom, garden terrace, one america plaza, lobby bar). Legal & Corporate shows 4 (council boardroom, small and large conference center, one columbia place). Observations: small/large conference center and one columbia place still carry placeholder-style pop-up text/layouts (one columbia place pop-up text is Lorem ipsum); layout options on one america plaza are on one line, not one per line as help text asks.

## 4. Media (id 6b00441f4488d60a1aa27565, slug media)
Field groups: Settings, Media.

| Display name | Slug | Type | Req | Help text |
|---|---|---|---|---|
| Media - Image | media---image | Image | no | Always set: it is the poster and the fallback when a video is set. |
| Media - Video Link | media---video-link | Link | no | Optional. A Dropbox, YouTube or Vimeo link (or an .mp4 file) plays silently in place of the image. |
| Media - Caption | media---caption | PlainText | no | - |
| Settings - Sort Order | media---sort-order | Number | no | - |
| Settings - Arts Page Panel | settings---arts-page-panel | Switch | no | On for the one item shown in the arts page hexagon panel. |
| Name | name | PlainText | yes | - |
| Slug | slug | PlainText | yes | - |

### Items (21, all published)
- Lobby Bar gallery: lobby-bar-1 to lobby-bar-8 (8 items, no caption, no sort order)
- Wellness gallery 1 to 4 (captions and sort order set)
- Arts page panel (Arts Page Panel switch = on; the only one)
- Dining gallery 1 to 4 (captions are Lorem ipsum, sort 1-4; images are not dining photos, e.g. dining gallery 1 is a guest suite; used by Zuma and Solana)
- Room gallery 1 to 4 (captions Lorem ipsum, sort 1-4)

### Where Media is used
Collections with a MultiReference "Gallery - Media" to Media: Dinings, Rooms, Wellness Experiences.
Pages binding a Collection List to Media:
- Dinings template (detail_dining): list 3 on the page, source Media via multi-reference `gallery---media`, sort Media sort-order ascending, limit 100.
- Arts page (/arts): a Collection List with source Media, filter Arts Page Panel is on (the hexagon panel).
- Rooms template and Wellness Experiences template: not inspected; presumably the same gallery pattern via their `gallery---media` field (unchecked).
- Wellness page: not inspected (unchecked).

## 5. Venue Features (id 6b0f4c7bab3383b23988e9c5, slug venue-feature)
No field groups. Template page detail_venue-feature is not published (shouldPublish false).

| Display name | Slug | Type | Req | Help text | Extras |
|---|---|---|---|---|---|
| Text | text | PlainText | no | Short line under the feature title in the venue pop-up. | multi-line |
| Image | image | Image | no | Photo for this feature. Set its alt text on the image itself. | |
| Sort Order | sort-order | Number | no | Order within the venue pop-up, lowest first. | integer |
| Name | name | PlainText | yes | - | max 256 |
| Slug | slug | PlainText | yes | - | max 256 |

Referenced by Meeting Venues - Pop-up - Features. Each meeting venue carries 2 to 5 feature ids (lobby bar 2, others 5). Items not listed here.

## 6. Art Categories (id 6b004a9fa6412b2e1b0da166, slug art-categories)
| Display name | Slug | Type | Req | Help text |
|---|---|---|---|---|
| Settings - Sort Order | sort-order | Number | no | - |
| Name | name | PlainText | yes | - |
| Slug | slug | PlainText | yes | - |

Items (3): Painting (sort 1), Photography (sort 2), Sculpture (sort 3). Referenced by Art Collection - Settings - Category, which no art item currently sets. There is no "Artists" category item (Artists exists only as a Type option).

## 7. Dinings template page (6ad67d7416e13e66c2b76107, slug detail_dining)

### Image Trio Text instance (element 58d5c5a8-7e22-04a2-886d-09b8d27c59b1)
Component name "Image Trio Text". Props and bindings:
| Prop | Value | Bound to |
|---|---|---|
| Variant | 0d31b24e-acf0-8dd5-cf1f-9e3e1163cd12 | static (overridden) |
| Heading | CMS | Dinings field f64a029791af73fed54cf52630963d91 = Group Dining - Heading |
| Paragraph | "Vivamus consequat tempus dolor, sed ullamcorper quam scelerisque eget. In hac habitasse platea dictumst. Etiam dapibus augue tortor, eget pharetra ex aliquam ut. Integer vel mi leo." | static override (placeholder; same text as Solana Explore - Text, not a CMS binding) |
| CTA Text | "enquire" | static override |
| CTA Link | url "#" | static default, no override (enquire link is a dead "#" link) |
| Image 1 | asset 6ad66feb58367429abb4835f | static default (no override) |
| Image 2 | asset 6ad67005cf42363c3ffe3c69 | static default |
| Image 3 | asset 6ad67000240d911fb18d77af | static default |
No slots. Only Heading is CMS bound. Paragraph, CTA text, CTA link and the three images are static, so every dining venue shows the same group dining text, "enquire" button pointing to "#", and the same images.

### Collection Lists on the template (4)
| # | Element | Source | Filter / sort | Empty state visible? |
|---|---|---|---|---|
| 1 | 84ef6103-...-c39327 | Dinings | Name equals current item AND Page Colour = Navy, limit 1 | hidden |
| 2 | 01c882e3-...-d4fc8182e930 | Dinings | Name equals current item AND Page Colour = Olive, limit 1 | hidden |
| 3 | 068354fe-130c-db37-03fd-26518a86699c | Media via Dinings.gallery---media | sort Media sort-order asc, limit 100 | VISIBLE ("No items found.") |
| 4 | 48676f29-a2c6-f5d8-4b9e-6fb2db7fe736 (classes card-carousel-header-left_slider, swiper, cards) | Dinings | Name does not equal current item, sort Settings sort-order asc, limit 100 | VISIBLE ("No items found.") |

Lists 1 and 2 are the Navy/Olive hero split-section switch (only one renders per item).
List 3 (the gallery mosaic) is the one that shows "No items found." in practice: Garden Terrace and Pool Lounge have an empty Gallery - Media, so their gallery section renders the empty state (list 4, other dining, always has 4 items so its empty state is not triggered). The empty-state element is not conditionally hidden for list 3.
