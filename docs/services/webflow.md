Match: mcp__claude_ai_webflow__, webflow_, api.webflow.com, data_element_builder, data_element_tool, data_element_settings_tool, data_style_tool, data_component_tool, data_whtml_builder, element_builder, designer api
# Webflow MCP and Designer

Rules for building through the Webflow MCP. Data API and CMS rules: `docs/services/webflow-data-api.md`.

## Before any write
- Present the plan (elements, classes, CMS writes) and wait for a yes; a ship-spec "yes, build it" covers every designer ticket's plan.
- Use the site ID in `docs/reference/webflow-ids.md`; after two failed calls run `sites_list` (a wrong ID looks like a connection error). Save new page, collection and component IDs there; recheck a cached ID before a delete.
- The Designer API needs the Designer open plus the companion app.

## Builders
- Create classes first with `data_style_tool`; `create_style` on an existing name errors, so query and reuse. Do not use `data_whtml_builder` for production sections: it renames a class with different CSS to `x-1`, drops classes with no rule, and does not resolve `<img src>` to an asset.
- A class stack (`a b`) needs its combo style to exist (even empty), or every class is dropped silently. Deep stacks need each level created.
- `TextBlock` ignores `set_text`: build text as `Paragraph` or `Heading`, then read the tree back (`query_elements`, `children_depth: 2`).
- `id`, `type` and `placeholder` are reserved builder attributes and reject the whole call, leaving a partial tree: read back and remove it before retrying. Set ids with `set_settings` key `domId`.
- Seeded content: `RichText`, `Form` and `ul` create sample children first. Replace or remove them; list items you pass come after the three seeded ones. Prefer `DOM` `ul` with `DOM` `li` children for an exact list.
- A `#hash` in builder `set_link` is dropped. Write hash links with `set_settings` key `link`. Page links go through `set_settings` `static_link` mode `page`.
- A bound attribute list is replaced whole: read first and re-include static attributes. CMS bindings fail inside the builder call; build, then bind with `set_settings`.
- Nothing can go `before` or `after` a component instance: append to the parent. Instances go in with `data_component_builder`.
- Give each parallel session its own `agent_id`, page and class family. Publishing is rate limited across sessions (429 once per minute): wait, make one call.

## Cannot be set headlessly (use the Designer)
- Input `placeholder` (the site sets it at runtime from labels, `src/utils/formPlaceholders.ts`; keep the visible label until it exists), `FormSelect` options (build a `DOM` `select` with `option` children), rich text child styling, "Link to current item", and a Reference or multi-reference filter on the current item.
- Slots: `create_prop` has no slot type; a published slot is an unclassed wrapper `div`. Use `display: contents` on `.parent > div:not([class])` and descendant selectors for nth-child rules.
- A Collection List inside a component definition takes a source but no CMS context. Bind it on a page, or create the component by hand in the Designer.
- Rich text content (add or edit) and per-element style overrides (use combo classes). Real form elements do build; check them.
- Deleting pages (no API route).
- Radios publish `name="radio"`; the group name lands only in `data-name`. Restore it at runtime or set each radio's Name field.

## Component props
- `update_prop` with several props in one call can write names onto the wrong props (seen 24 Dec 2026 on Split image text light: switches swapped in pairs). Rename one prop per action, use a temporary name when swapping two names, and read the prop list back after.

## Variants and unlinking
- `unlink_component_instance` on a variant can cut `url("https...` in generated combos and silently block every publish (202, `lastPublished` unchanged). Rewrite each combo from `get_variant_styles`, and after any unlink confirm `lastPublished` moved.
- Variant styles attach through the first class only. A base breakpoint rule beats a variant's desktop rule at that width.
- The Designer canvas can render API builds wrongly: check the published staging page.
- After each change on staging run `pnpm staging-check /page`; any browser error fails it.
