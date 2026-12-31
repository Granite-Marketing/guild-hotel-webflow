import json,sys
# usage: open-item.py <item name> <out.js>: writes JS that opens a CMS item from the Designer's collection list.
n,out=sys.argv[1:3]
open(out,'w').write('''const N=%s;const el=[...document.querySelectorAll('[data-automation-id="name-data-manager-row-cell"] *, [data-automation-id="name-data-manager-row-cell"]')].find(e=>e.childElementCount===0&&e.textContent.trim()===N);if(!el)return 'nf';
let e=el,hit=[];for(let i=0;i<10&&e;i++,e=e.parentElement){const k=Object.keys(e).find(k=>k.startsWith('__reactProps'));const p=k&&e[k];if(p&&(p.onClick||p.onMouseDown||p.onDoubleClick)){hit.push(i+':'+Object.keys(p).filter(x=>/^on(Click|MouseDown|DoubleClick)$/.test(x)).join('+'));const ev={preventDefault(){},stopPropagation(){},persist(){},target:el,currentTarget:e,button:0,detail:1,nativeEvent:new MouseEvent('click'),metaKey:false,ctrlKey:false,shiftKey:false};try{(p.onMouseDown||(()=>{}))(ev);(p.onClick||(()=>{}))(ev)}catch(x){hit.push('err '+x)}break}}
return hit''' % json.dumps(n))
