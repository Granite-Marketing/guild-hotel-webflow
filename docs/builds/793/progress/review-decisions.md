# Decisions

## Round 1
- Cross-model peer not started, adversarial lens runs as a local Sonnet reviewer; alternatives: send the diff to Codex; why: stage rules pin ce-code-review's adversarial reviewer to Sonnet, as earlier builds (748, 706) did; landed: run dir finish-input.json
- Full depth, six reviewers (correctness, project-standards, testing, maintainability, frontend races, adversarial); alternatives: focused; why: the skill's size floor forces full; landed: run dir
- Right-click freeze raised from residual risk to P2 gated_auto; alternatives: leave it in the JSON as a risk; why: two reviewers found it, the code path is certain and the fix is one guard on changed lines; landed: review.md #1
- Slide-clone claim dismissed; alternatives: P1; why: Swiper 12.2.0 source and the looping tests refute it; landed: review/two-axis.md
- scroll-enlarge-snap failures at :148, :168 and :204 not charged to the build; alternatives: P1; why: all three fail on the base commit too; landed: review.md Spec

## Round 2
- #1 resolved; alternatives: unresolved; why: button guard and mouse-only contextmenu release both land with a test each; landed: review.md
- #2 stays open as P3; alternatives: drop it; why: the delta does not touch the section link tests; landed: review.md
- The contextmenu listener left on window after an ordinary click is not raised; alternatives: P3; why: the next menu only restarts the timer; landed: review.md Standards
