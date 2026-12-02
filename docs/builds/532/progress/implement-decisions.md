# Implement decisions

- One Sonnet implementer per ticket in parallel, all six independent; alternatives: sequential; why: no blocking edges; landed: merges 9b9b340..9b4ed1f
- Resolved mediaVideo.ts conflict by keeping #536's hero imports plus #538's frameVideoUrl; alternatives: none; why: both additive; landed: 9b4ed1f
- Escalate Image Trio Text desktop auto-advance (part of #537), keep the rest of #537 merged; alternatives: build a desktop cycle (design change), drop the clause silently; why: changes what passes; landed: docs/builds/532/ESCALATION.md
- Accepted implementers' own headless Playwright swap in place of build.py visual-capture, which refuses outside an active build; landed: docs/builds/532/implement.md
