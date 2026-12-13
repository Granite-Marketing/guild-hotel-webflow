Ponytail read PR 787 and says ship.
Nothing must-fix or should-fix. The change only updates tests and shares one constant (120px); live behaviour is unchanged.
Two optional notes: the phone test does not check "still hidden just under the threshold", and test pages are not type-checked (the cause of this drift, already filed as issue 786).
Not run again by me; I relied on the earlier 8-of-8 green reports.
Nothing to decide at merge.
