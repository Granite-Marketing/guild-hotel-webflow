# Review decisions
- ce-code-review: skip the cross-model peer, adversarial lens in-process on Sonnet; alternatives: start external peer; why: build guard requires Sonnet helpers and no off-machine egress of client code; landed: docs/builds/476/review/ce-code-review.json
- N2/N26 rated P2 (no closure record) not P1; alternatives: P1 unmet Done-when; why: issue allows "not reproduced"/"proven" closure and the record may exist in builder artefacts this reviewer cannot read, so unmet is unproven; landed: docs/builds/476/review.md #7
- Added #6 (:has() nav pre-hide) as P2 from learnings + standards agreement; alternatives: residual risk only; why: contradicts the branch's own documented rule; landed: docs/builds/476/review.md #6
