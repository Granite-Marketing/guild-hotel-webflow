---
title: "Grid written as repeat() collapses in the Webflow Designer"
date: "2026-12-09"
category: "ui-bugs"
module: "split-image-text-light"
problem_type: "ui_bug"
tags: [webflow, designer, css-grid]
symptoms:
  - "A grid component renders tiny in the Designer (narrow text column, small image) but correctly on the published page"
  - "Designer canvas computes 23 column tracks: 12 at 0px and 11 at 75px"
---

## Problem

`split-image-text-light_component` had `grid-template-columns: repeat(12, minmax(0px, 1fr))`, written through the Data API. The published page was correct. In the Designer, the grid editor read the value as one track and padded it with eleven `minmax(75px, 1fr)` tracks (its default), so the twelve real columns got 0px and the children (placed on lines 2 to 13) shrank to a few pixels. Found on the Blog template and Mindful dining night (#711).

## Fix

Write the tracks out explicitly: twelve `minmax(0px, 1fr)` separated by spaces. Same layout when published, and the Designer's grid editor understands it. Reload the Designer after a Data API style write to see the change.

## Rule

Never write `repeat()` in a grid template through the API or MCP. List every track.
