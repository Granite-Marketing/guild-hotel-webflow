#!/bin/bash
# usage: chrome-js.sh <tab index in Chrome window 1> <file.js>: runs JS in that tab (isolated world). Needs Chrome > View > Developer > Allow JavaScript from Apple Events.
js=$(python3 -c "import json,sys;print(json.dumps(open(sys.argv[1]).read()))" "$2")
osascript -e "tell application \"Google Chrome\" to execute tab $1 of window 1 javascript $js"
