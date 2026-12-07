# Fix (round 2 review findings)

Both blocking findings applied, nothing pushed back.

1. The room size clean-up script no longer publishes on its own. It writes the change and leaves it staged for the next site publish, like the other content scripts; publishing straight away now needs an extra switch.
2. The "a new room cannot show two sizes" check is now complete. Any size text with more than one square-feet figure counts as doubled, whether joined with a bar, a new line or a slash, and however many there are. It becomes one smallest-to-largest range.

On the saved copy of the staging rooms the check flags exactly the same rooms as before, so nothing already fixed changes. New tests cover three sizes, a new line, a slash and the one-size case; all tests and the type check pass.

At merge: nothing new. The existing assumptions (range wording, the accessible King room) still stand.
