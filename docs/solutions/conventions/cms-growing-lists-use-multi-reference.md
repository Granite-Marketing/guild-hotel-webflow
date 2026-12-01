---
title: "CMS lists that vary in length use a multi-reference, not numbered fields"
date: "2026-12-01"
category: "conventions"
module: "Webflow CMS modelling"
problem_type: "convention"
severity: "medium"
applies_when:
  - "Designing a collection whose items carry a list (features, amenities, steps, gallery items)"
  - "A Figma block shows a repeating row whose count differs between items"
tags: [webflow-cms, multi-reference, collection-design]
---

# CMS lists that vary in length use a multi-reference, not numbered fields

## Problem

Meeting Venues stores its pop-up features as five numbered field sets (`features---1-title` to `features---5-image`). The Lobby Bar has two features, so its pop-up showed rows 3 to 5 as empty numbered lines with a placeholder photo, and a sixth feature would need five new fields and a component change.

## Rule (Stephen, 2026-12-01)

- When the number of rows can differ between items or may grow, model the rows as their own collection and link them with a **multi-reference** field. A nested Collection List renders exactly the rows an item has, in the order the editor picks, with no empty rows and no cap.
- Numbered field sets are only for a fixed count that the design guarantees (for example exactly two hero images).
- Mind the field cap: one multi-reference replaces many numbered fields.

## How Meeting Venues did it (2026-12-01)

- New collection **✨ Venue Features** (one item per feature: Name is the title, Text, Image with alt on the image, Sort Order). Meeting Venues links to it with the multi-reference **Pop-up - Features**.
- **A component cannot hold a Collection List when it sits inside another Collection List** (Webflow refuses it). So the Venue Detail Modal got a **slot**, and each page places the nested Collection List in that slot (Meetings, Legal & Corporate template). The list item keeps the old `overlay-detail-panel-modal_item` classes.
- Nested list source: `{ "collectionId": <features>, "fieldSlug": "pop-up---features" }`, sorted by `sort-order`. This works headlessly on a page (not inside a component definition).
- Numbers that used to be typed (1 to 5) come from a CSS counter in the modal's style embed (`docs/reference/site-head/venue-modal-feature-numbers.css`); it fills only empty number spans.
- Migration: back up the parent items, create the child items in one `POST /items` call (image `{ fileId, url, alt }`), PATCH the multi-reference, read everything back (count, text, alt, image URL loads), then publish and check before unbinding and deleting the numbered fields.
