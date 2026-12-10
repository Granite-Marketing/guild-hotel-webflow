# Implement decisions

- Run #707 and #708 in parallel, no exploration subagent; alternatives: sequential, or a shared exploration note; why: tickets touch disjoint files (src/utils sticky CTA vs scripts/api/webflow press) and each has clear existing patterns to read; landed: progress/implement.md
- Accept the publication field as the press card paragraph; alternatives: escalate; why: spec says the 7 Dec script set "that line" to the outlet name, and press-wording.mjs writes `publication`; landed: ASSUMPTIONS row 3
- Treat 4 sticky-cta.spec.ts failures as pre-existing and file #718 instead of fixing; alternatives: fix in this build; why: they fail identically on untouched main 5fc6fde (lead re-ran); landed: implement.md
- Skip visual-capture for #707; alternatives: capture staging; why: the component is not on staging until the Designer ticket, so the page is unchanged; landed: implement.md
