verdict: ship

What this change does: `src/utils/emailLinks.ts` now turns every email address in page content into a link to outreach@oramhotels.com with the page's subject, and rewrites existing mailto links the same way. On the three kept forms it adds hidden Page URL and UTM fields (UTMs kept in session storage) and shows the typed first name in the success text. The newsletter is untouched. 13 unit tests sit beside the factory tests. The other ~35 files are build records under docs/builds/686.

Must fix: none.

Should fix:
1. A first name containing "$&" or "$1" is garbled in the thank-you text (`thanksText`, the `template.replace(FIRST_NAME_TOKEN, name)` line). JavaScript treats "$" patterns in a replacement string as special. Fix: pass a function, `.replace(FIRST_NAME_TOKEN, () => name)`. Output goes through textContent, so it is not a security issue. If skipped: rare, a visitor's odd name looks wrong on screen.
2. The DOM parts (`linkAddresses`, `keptForms`: the mailto href rewrite, hidden fields filled, submit hook) have no test. Only the pure helpers do. The build's own browser checks covered them once; a later edit could break them silently. One jsdom test would close it, but that adds a dev dependency, so it is Stephen's call.

Nice to have:
3. The page subject falls back to "Guild Contact Email" on every page not listed (home, dining, legal). This follows the spec's F6, but the product choice is in ASSUMPTIONS.md, rows 1 to 3. Stephen answers those at merge.

Lines it would cut: none in the source. The 13 tests are not padding.

Checked: the full diff against origin/main, the call site in `src/index.ts` (runs once on load, the site has no page-transition library, so no re-run is needed), the regex, the storage-blocked path, and the empty-name path.
Not checked: running the page live.
Lean: -0 lines possible.
