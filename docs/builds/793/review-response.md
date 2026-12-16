# Review response

- Round 1, P2 #1: applied in 72cec5e, narrower than worded in one place. `contextmenu` releases a mouse press only, because a long press on Android fires `contextmenu` with the finger still down, and releasing then would move the slide under the finger. A test covers it.
