# R5 patch: world.js = world.r4.js + r5kit.js + hooks; s6.js = s6.r4.js + kind-3 codes (sister collectibles, ferry stage codes). Rerun-safe.
import os,shutil
h=os.path.dirname(os.path.abspath(__file__))
def base(n,b):
  W=os.path.join(h,n);B=os.path.join(h,b)
  if not os.path.exists(B):shutil.copy(W,B)
  return W,open(B,encoding='utf-8').read()
W,s=base('world.js','world.r4.js')
def rep(a,b):
  global s
  assert s.count(a)==1,('patch miss',a[:70]);s=s.replace(a,b)
kit=open(os.path.join(h,'r5kit.js'),encoding='utf-8').read()
rep("/* ---------- zones ---------- */",kit+"\n/* ---------- zones ---------- */")
rep("    if(t==='if'){iff(p[1],p[2],cx,cz);continue}","    if(t==='if'){iff(p[1],p[2],cx,cz);continue}\n    if(t==='ifc'){ifc(p[1],p[2],cx,cz,p[3]);continue}")
rep("'mys','shiny'])","'mys','shiny','decor'])")
rep("  const key=near?near.label+(near.o&&near.k==='knob'?near.o.x:'')+(near.st?near.st.x:''):'';","  if(!near||near.k==='stn'){const r5=r5Near();if(r5)near=r5}\n  const key=near?near.label+(near.o&&near.k==='knob'?near.o.x:'')+(near.st?near.st.x:'')+(near.s&&near.s.x!=null?near.s.x:''):'';")
rep("r3Tick(dt,t);r4Tick(dt,t);","r3Tick(dt,t);r4Tick(dt,t);r5Tick(dt,t);")
rep("r4Init();","r4Init();r5Init();")
rep("put(S2,2);put(P2,0)","put(S2.slice(0,12),2);put(P2.slice(0,12),0)")
rep("return{PZ,needRain,","return{PZ,needRain,sisGot,ferryGot,ferryReady,sendList,sisList,sisThumb,sisCounts,sisSync(){autoAdvance();refreshMarks()},openHome,openDecor,homeLvl,dslots,sdoorsR5,homeBoards,ifcs,refreshDecor,decorList,")
open(W,'w',encoding='utf-8').write(s);print('world.js',len(s))
c=os.path.join(h,'world.css');cs=open(c,encoding='utf-8').read()
if '.r5lv' not in cs:open(c,'a',encoding='utf-8').write("""
/* R5 home plans + decor */
.r5lv{display:flex;flex-direction:column;gap:10px;margin:8px 0}.r5row{display:flex;gap:12px;align-items:center;justify-content:space-between;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08)}
.r5row b{display:block;font-size:16px}.r5row small{opacity:.75}.r5row ul{list-style:none;margin:8px 0 0;padding:0;font-size:13px}.r5row li{opacity:.7;margin:3px 0}.r5row li.ok{opacity:1;color:#9fd38a}
.r5row.done{opacity:.6}.r5row.next{border-color:#e0b450}.r5row em{font-style:normal;font-size:12px;opacity:.7;white-space:nowrap}.r5row .big{width:auto;min-width:92px;margin:0}
.r5dec .wcell{cursor:pointer;font:inherit;color:inherit}.r5dec .wcell.on{box-shadow:0 0 0 2px #e0b450 inset}
.r5send{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0}.r5send button{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:6px;color:inherit;font:inherit}
.r5send button img{width:100%;aspect-ratio:1;object-fit:contain}.r5send button small{display:block;font-size:11px}.r5send button[disabled]{opacity:.3}.r5send button.shy{box-shadow:0 0 0 2px #e8c35a inset}
""")
# ---------- s6.js ----------
S,s=base('s6.js','s6.r4.js')
rep("if(!r||r.kind>2||(r.kind===2&&typeof S7==='undefined'))","if(!r||(r.kind===3&&typeof WORLD==='undefined')||(r.kind===2&&typeof S7==='undefined'))")
rep("  if(r.kind===2){s.used.push(r.v);persist();return S7.got(r)}","""  if(r.kind===2){s.used.push(r.v);persist();return S7.got(r)}
  if(r.kind===3){const bad=()=>{S('oops');return msg('Hmm, that code doesn’t work','Check the pictures with your sister and try again.',false)};
    if(r.item>=32){const n=r.item-32;if(n<1||n>3)return bad();s.used.push(r.v);persist();WORLD.ferryGot(n);S('yay');return msg('Your sister finished ferry stage '+n+'!','Gil says thanks. If you finished your part too, go see him.',true)}
    const res=WORLD.sisGot(r.item&15,!!(r.item&16));if(!res)return bad();s.used.push(r.v);persist();S('yay');
    return msg((res.isNew?'New from your sister: ':'From your sister: ')+res.it.name,((r.item&16)?'It’s SHINY! ':'')+'It’s in your book, under Sister. Show it off on a decor stand at home.',true,'<img src="'+WORLD.sisThumb(res.it)+'" style="width:130px;height:130px;object-fit:contain" alt="">')}""")
rep("persist();S('yay');\n  msg('A gift from your sister!'","persist();try{WORLD.sisSync()}catch(e){}S('yay');\n  msg('A gift from your sister!'")
rep("""   <button class="big" data-k="send">Send a gift""","""   ${R5btns(left)}<button class="big" data-k="send">Send a gift""")
rep("""  const mc=el.querySelector('[data-k="mycode"]');""","""  const sc=el.querySelector('[data-k="sendc"]');if(sc)sc.onclick=()=>{S('tap');if(left<=0){toast('3 gifts a day. More tomorrow!');return}sendCol()};
  el.querySelectorAll('[data-fy]').forEach(b=>b.onclick=()=>{S('tap');const n=+b.dataset.fy;showCode(encode(G,3,32+n),'ferry',n)});
  const mc=el.querySelector('[data-k="mycode"]');""")
rep("function maker(){","""function R5btns(left){if(typeof WORLD==='undefined'||!WORLD.sendList)return '';let h=`<button class="big alt" data-k="sendc">Send a ${G===0?'spinner':'stuffie'} <small>(${left} left today)</small></button>`;
  for(const n of [1,2,3])if(WORLD.ferryReady(n))h+=`<button class="big ghost" data-fy="${n}">Ferry stage ${n}: show my code</button>`;return h}
function sendCol(){const L=WORLD.sendList(),own=L.filter(o=>o.own);const what=G===0?'spinner':'stuffie';
  const el=shell(`<h2>Send a ${what}</h2><p class="small">${own.length?`Your sister gets a copy for her book. You keep yours. Shiny ones stay shiny.`:`You don’t have any yet. ${G===0?'Print one at the Print Shop or at home.':'Crochet one in a Stitch Studio.'}`}</p>
   <div class="r5send">${L.map(o=>`<button data-i="${o.i}" ${o.own?'':'disabled'} class="${o.shiny?'shy':''}">${o.own&&o.thumb?`<img src="${o.thumb}" alt="">`:'<div style="aspect-ratio:1;display:grid;place-items:center;opacity:.5">?</div>'}<small>${o.own?o.it.name:'???'}</small></button>`).join('')}</div>
   <button class="big ghost" data-k="back">Back</button>`);
  el.querySelector('[data-k="back"]').onclick=()=>{S('tap');home()};
  el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const s=D();if((s.sent||0)>=3)return toast('3 gifts a day. More tomorrow!');const o=L[+b.dataset.i];s.sent=(s.sent||0)+1;persist();S('yay');showCode(encode(G,3,o.i|(o.shiny?16:0)),'col',o.thumb)})}
function maker(){""")
rep("""function showCode(code,what,it){const el=shell(`<h2>${what==='board'?'Your board code':'Gift code'}</h2>
   ${what==='gift'?`<div class="mkPrev sm">${giftSVG(G,it,'s6ks')}</div>`:''}""","""function showCode(code,what,it){const el=shell(`<h2>${what==='board'?'Your board code':what==='ferry'?'Ferry stage '+it+' code':what==='col'?(G===0?'Spinner code':'Stuffie code'):'Gift code'}</h2>
   ${what==='gift'?`<div class="mkPrev sm">${giftSVG(G,it,'s6ks')}</div>`:what==='col'&&it?`<div class="mkPrev sm"><img src="${it}" style="width:90px;height:90px;object-fit:contain" alt=""></div>`:what==='ferry'?'<p class="small">Your sister types this in her game. You type in hers. Both ferries need both codes.</p>':''}""")
open(S,'w',encoding='utf-8').write(s);print('s6.js',len(s))
