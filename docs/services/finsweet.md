Match: finsweet, fs-cmsfilter, fs-cmsnest, cmsnest, cmsfilter, fsattributes
# Finsweet Attributes (CMS Filter v1, CMS Nest v1)

Attribute reference: `docs/reference/finsweet-cms-filter.md`.

## CMS Filter
- Filter controls must sit in a Form Block (`fs-cmsfilter-element="filters"`); Link elements do not trigger. "All" is `fs-cmsfilter-element="clear"`, lists are `list`, the checkbox label carries `fs-cmsfilter-field`.
- Webflow allows 2 nested Collection Lists per page and a multi-reference cannot bind to plain text. For a per-item filter value add a single Reference field ("Primary Category") bound to a hidden text element with `fs-cmsfilter-field`.
- Finsweet puts `fs-cmsfilter_active` on the labelled element, not its wrapper; promote it in script after `fsAttributes.push(['cmsfilter', ...])` (`src/utils/filterActiveState.ts`).
- `fs-cmsfilter-showquery` writes lowercase query params whatever the field casing (`?category=Residential`). Build deep links in lowercase or you get duplicates.
- Going back to "all" flashes twice (fade out and in, then images pop). Set `fs-cmsfilter-duration="0"` on every list wrapper and fade in once yourself after the leading images `decode()` (cap about 700ms). Never bind full-size CMS images to tiles; API-imported images have no `srcset`, so use a thumbnail field.
- Webflow publishes every radio as `name="radio"`; separate filter groups uncheck each other while Finsweet still filters by both. Copy `data-name` into `name` at the start of the filter module.
- A filter that looks dead in a hidden tab is paused Web Animations: finish them (`document.getAnimations().forEach(a => a.finish())`) or test in a visible tab. `renderitems` fires while the list is still `display: none`, so measure nothing there.

## CMS Nest
- The only `fs-cmsnest-element` values are `list`, `nest-target` and `slugs`, plus `fs-cmsnest-collection`, `-empty` and `-cache="false"`. There is no `nest-source` or `template-reference`; doc summaries invent them. Check the minified `cmsnest.js` when unsure.
- Fetch mode (card has `nest-target`, no `slugs`) needs a source list (whole child collection, `fs-cmsnest-collection="<id>"`) and, on the parent template page, a nested list bound to the multi-reference. Items match by exact href.
- Empty nests with no console error nearly always mean an item link set to `#` instead of the collection page. Set every item link, on the source list and the template-page list, to Current item (collection page) in the Designer; the MCP cannot.
- Fetch mode reads the published page and caches it in IndexedDB: republish after Designer edits; use `fs-cmsnest-cache="false"` while debugging. Changing the parent collection slug 404s every card fetch.
- The `nest-target` element is replaced by the fetched list, so attributes on it vanish. Read injected items through the parent list's own markers, and make test fixtures swap the target the same way.
