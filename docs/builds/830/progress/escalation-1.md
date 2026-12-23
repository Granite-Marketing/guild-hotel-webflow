## Question

The visual reviewer flagged a P0 because the spec's Refs line points at reference images that no Done-when line cites. Should the code tickets (RQ3, BK1, E3) be judged without reference images?

## Options

1. Yes: the three reference images (MM1, N1, N2) belong to the Designer tickets, not to this build; judge the code tickets without them (recommended)
2. No: stop the build until the spec is changed

## Why this is a critical branch

The visual stage returned FAILED on a spec-level finding that no fix round can change: the fixer cannot edit the spec. It is answerable by a check: refs.json holds only MM1, N1 and N2, and none of the three code tickets (#841, #842, #843) or their criteria name those ids.

## What decisions.md said

Not checked yet.

## Answer (2026-12-23 18:21)

Answered by a check, not by Stephen: refs.json holds only MM1, N1 and N2, all Designer-lane items; none of the code tickets #841, #842, #843 or their criteria cite them. Judge the code tickets without reference images; the Refs line applies to the Designer session only, so an uncited reference is not a finding for this build.
