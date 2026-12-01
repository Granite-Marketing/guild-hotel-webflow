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

## Stopgap in place

Until Meeting Venues moves to a multi-reference, `docs/reference/site-head/venue-modal-empty-items.css` (an HTML embed inside the Venue Detail Modal component) hides any feature row whose title is empty.
