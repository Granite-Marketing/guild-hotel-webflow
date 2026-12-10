---
title: A wrapper Div for conditional visibility breaks position-based CSS
date: 2026-12-09
category: ui-bugs
module: cms-templates
tags: [conditional-visibility, sibling-selectors, site-head-css, components]
problem_type: layout regression
---

## Problem
To hide a component instance that has no "Show Section" prop, it was wrapped in a plain Div carrying the CMS condition. On the room template the second Split Image Text Edge block lost its mobile layout, and on Legal & Corporate the "tailored packages" heading went from left aligned to centred. Both are styled in `docs/reference/site-head/mobile-variant-overrides.css` with sibling selectors (`.section_split-image-text-light ~ .section_split-image-text-light`, `.section_image-trio-text.is-left ~ .section_image-trio-text.is-left`). A wrapper makes the sections cousins, not siblings, so the rules stop matching.

## Fix
Do not wrap. Add a boolean "Show Section" prop to the component, bind the root element's visibility to it (MCP: `create_prop`, then `set_visibility` with a prop binding inside the component), and set the conditional on the instance's prop in the Designer. Where the block's images are static it never needs hiding, so no rule at all.

## Check
Before wrapping anything, grep the site-head CSS for `~` and `+` between `.section_` classes. After any visibility change, compare full-page screenshot heights with every field filled: they must not change.
