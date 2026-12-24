#!/bin/bash
# usage: chrome-js-main.sh <tab> <file.js>: runs the file as an async function body in the page's main world (React internals visible); prints its return value.
code=$(cat "$2")
python3 - "$code" > "${TMPDIR:-/tmp}/cjm_wrap.js" <<'PY'
import json,sys
code=sys.argv[1]
inner="(async()=>{let r;try{r=await (async()=>{"+code+"})()}catch(e){r='ERR '+e}document.documentElement.setAttribute('data-cjm',typeof r==='string'?r:JSON.stringify(r))})()"
print("(()=>{document.documentElement.removeAttribute('data-cjm');const s=document.createElement('script');s.textContent="+json.dumps(inner)+";document.documentElement.appendChild(s);s.remove();return 'injected'})()")
PY
"$(dirname "$0")/chrome-js.sh" $1 "${TMPDIR:-/tmp}/cjm_wrap.js" >/dev/null
for i in 1 2 3 4 5 6 7 8 9 10; do
  echo "document.documentElement.getAttribute('data-cjm')" > "${TMPDIR:-/tmp}/cjm_get.js"
  r=$("$(dirname "$0")/chrome-js.sh" $1 "${TMPDIR:-/tmp}/cjm_get.js")
  if [ "$r" != "missing value" ] && [ -n "$r" ]; then echo "$r"; exit 0; fi
  sleep 0.5
done
echo "NO RESULT (CSP?)"
