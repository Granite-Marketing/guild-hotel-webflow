import json,sys
# usage: set-item-alts.py <plan.json> <item name> <out.js>
# plan rows: {item, field (CMS field slug), alt}. Writes JS for chrome-js-main.sh to run in the open Designer item.
plan_path,name,out=sys.argv[1:4]
plan=[[r['field'],r['alt']] for r in json.load(open(plan_path)) if r['item']==name]
open(out,'w').write('''const fib=e=>e[Object.keys(e).find(k=>k.startsWith('__reactFiber'))];const up=(f,n)=>{for(let i=0;i<n;i++)f=f.return;return f};
const N=%s,P=%s;if(![...document.querySelectorAll('textarea,input')].some(i=>i.value===N))return 'wrong item';const out=[];
for(const [s,a] of P){const pv=document.querySelector(`[data-automation-id="dyn-item-${s}-image-preview"]`);if(!pv){out.push(s+': no image');continue}const im=up(fib(pv),10).memoizedProps;if(im.alt===a){out.push(s+': already');continue}im.onAltChange(a);const f=up(fib(pv),24).memoizedProps;f.focusField();f.blurField();out.push(s+': sent')}
return out''' % (json.dumps(name),json.dumps(plan)))
