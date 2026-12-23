## Question

**Can I take the reference image line off this spec?** The three code fixes are built, tested and look right on screen, but the pipeline refuses to pass the visual check because the spec points at three reference images (MM1, N1, N2) that belong to the Designer tickets, not to any code fix.

## Options

1. Yes: remove the line from the spec here and on GitHub, and keep it for the Designer session (recommended)
2. Change the pipeline so images that belong only to the Designer tickets are skipped, then finish
3. Stop the build here

## Why this is a critical branch

The visual gate cannot pass while the spec names refs.json and no code ticket cites one of its ids; no fix round can change the spec, and the driver may not loosen a gate. Editing the spec is Stephen's call.

## What decisions.md said

Nothing on a Refs line covering only Designer items.

## Answer (2026-12-23 18:37)

Yes, remove it (Recommended): remove the Refs line from the spec here and on GitHub; the images stay for the Designer session.
