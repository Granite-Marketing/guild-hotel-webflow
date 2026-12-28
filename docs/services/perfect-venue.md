Match: perfectvenue, perfect venue, perfect-venue, pv-form, data-pv-venue
# Perfect Venue (events enquiry form)

- Never submit the form: it is the client's live booking system.
- Their script adds an iframe at `height="500px"`, then sets the real height once the form has drawn (563.5 at every width from 360 to 1440, 28 Dec 2026). Our embed reads that change with CSS `:has()`, so no script of ours watches it. If they change the starting height, the placeholder only goes earlier.
- Usercentrics holds unknown scripts until its settings load, then lets them run whatever the visitor chose. Perfect Venue is not in its service list, so the form loads after Deny all too. `data-uc-allowed="true"` on the script removes the wait only. If the client adds Perfect Venue to the consent tool, remove that attribute, or the choice will not apply.
- The form loads Stripe, which stores one cookie (`m` on m.stripe.com) in every consent state, before and after our change.
- `sdk.<hash>.js` changes name with their releases: never preload it.
