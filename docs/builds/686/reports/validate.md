Checked 7 criteria, all pass; no implementation gaps found.
A real-browser check covered the four pages: every address (plain text, existing and other-address mailto) becomes an outreach link with the right subject.
Hidden fields (Page URL, three UTMs) fill, carry from /contact to /press, and are empty with no UTMs. The newsletter form is untouched.
Success text reads with the typed first name, or without it when empty.
Factory tests: 233 pass. Typecheck clean. The new test file fails on the old code, so it proves the change.
Only the 390 width was exercised in the DOM check; layout at 1440 was not separately measured (links are width-independent).
