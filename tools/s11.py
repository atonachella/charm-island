# R6 patch: world.js = world.r5.js + r6kit.js + hooks (Space interact, finale, mystery door). Srcs: run speed + E jump. Rerun-safe.
import os,shutil
h=os.path.dirname(os.path.abspath(__file__))
def base(n,b):
  W=os.path.join(h,n);B=os.path.join(h,b)
  if not os.path.exists(B):shutil.copy(W,B)
  return W,open(B,encoding='utf-8').read()
W,s=base('world.js','world.r5.js')
def rep(a,b):
  global s
  assert s.count(a)==1,('patch miss',a[:70]);s=s.replace(a,b)
kit=open(os.path.join(h,'r6kit.js'),encoding='utf-8').read()
rep("/* ---------- zones ---------- */",kit+"\n/* ---------- zones ---------- */")
rep("if(dlg&&(e.code==='Space'||e.code==='Enter'||e.code==='KeyE'))","if(dlg&&(e.code==='Space'||e.code==='Enter'))")
rep("if(e.code==='KeyE')act();else if","if(e.code==='Space'){e.preventDefault();spaceAct()}else if")
rep("  if(!near||near.k==='stn'){const r5=r5Near();if(r5)near=r5}","  if(!near||near.k==='stn'){const r5=r5Near();if(r5)near=r5}\n  if(!near){const r6=r6Near();if(r6)near=r6}")
rep("r5Tick(dt,t);","r5Tick(dt,t);r6Tick(dt,t);")
rep("r5Init();","r5Init();r6Init();")
rep("return{PZ,needRain,","return{PZ,needRain,startFinale,get finShow(){return finShow},mysDoors,spaceAct,")
open(W,'w',encoding='utf-8').write(s);print('world.js',len(s))
c=os.path.join(h,'world.css');cs=open(c,encoding='utf-8').read()
if '#wRun' not in cs:open(c,'a',encoding='utf-8').write("""
/* R6 run button (under Jump) + finale card */
#jump{bottom:calc(112px + env(safe-area-inset-bottom))!important}
#wRun{pointer-events:auto;position:absolute;right:calc(36px + env(safe-area-inset-right));bottom:calc(22px + env(safe-area-inset-bottom));width:68px;height:68px;border-radius:50%;
 background:rgba(24,21,19,.7);color:#fff;border:2px solid rgba(255,255,255,.28);font:600 13px/1 inherit;letter-spacing:.06em;text-transform:uppercase;box-shadow:0 4px 14px rgba(0,0,0,.25);
 backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);touch-action:none;user-select:none;-webkit-user-select:none}
#wRun.down{background:var(--a);border-color:transparent;transform:scale(.95)}
.r6fin{text-align:center}.r6fin small{text-transform:uppercase;letter-spacing:.14em;opacity:.7;font-size:12px}.r6fin h2{margin:4px 0 10px;font-size:30px}
.r6st{display:flex;gap:10px;justify-content:center;margin:14px 0}.r6st div{flex:1;padding:12px 8px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1)}
.r6st b{display:block;font-size:24px}.r6st span{font-size:12px;opacity:.75}.r6m{opacity:.8;font-size:14px}
""")
# srcs: run speed multiplier + E = jump, Space no longer jumps (Space = interact, handled in world.js)
for f in ['../purrch/src/purrch-src.html','../cay/src/cay-src.html']:
  P=os.path.join(h,f);B=P.replace('.html','.r5.html')
  if not os.path.exists(B):shutil.copy(P,B)
  t=open(B,encoding='utf-8').read()
  a="const tvx=dl>.01?dx/dl*SPEED*mag:0,tvz=dl>.01?dz/dl*SPEED*mag:0;";assert t.count(a)==1
  t=t.replace(a,"const _sp=SPEED*(window.__run?1.7:1);const tvx=dl>.01?dx/dl*_sp*mag:0,tvz=dl>.01?dz/dl*_sp*mag:0;")
  a="if(e.code==='Space'){input.jump=true;e.preventDefault()}";assert t.count(a)==1
  t=t.replace(a,"if(e.code==='KeyE'&&!e.repeat){input.jump=true}if(e.code==='Space')e.preventDefault();")
  open(P,'w',encoding='utf-8').write(t);print(f,len(t))
