# R4 patch for world.js: pastes r4kit.js before the zones block + small hooks. Rerun-safe (rebuilds from world.r3.js).
import os,shutil
h=os.path.dirname(os.path.abspath(__file__));W=os.path.join(h,'world.js');B=os.path.join(h,'world.r3.js')
if not os.path.exists(B):shutil.copy(W,B)
s=open(B,encoding='utf-8').read();kit=open(os.path.join(h,'r4kit.js'),encoding='utf-8').read()
def rep(a,b):
  global s
  assert s.count(a)==1,('patch miss',a[:60]);s=s.replace(a,b)
rep("/* ---------- zones ---------- */",kit+"\n/* ---------- zones ---------- */")
rep("pdoor(x,zz,p[3],p[4],p[5]||0,p[6]);\n  else return false;","pdoor(x,zz,p[3],p[4],p[5]||0,p[6]);\n  else return kit4(t,p,x,zz);")
# real lighthouse stairs instead of 7 big blocks
rep("for(let i=0;i<7;i++){const a=i*.9+.3,h=1.1*(i+1);const sx=x+Math.cos(a)*4.2,sz=zz+Math.sin(a)*4.2;box(1.4,h,1.4,M('#9a9488','rock',{scale:.6}),sx,h/2,sz);solid(sx,sz,1.4,1.4,h)}","lhStairs(x,zz)")
rep("function placeFinds(){for(const it of D.items){","function placeFinds(){for(const it of D.items){if(!it.z)continue;")
rep("for(const k of ['fl','q','done','book','seen','met','chDone','mys'])","for(const k of ['fl','q','done','book','seen','met','chDone','mys','shiny'])")
rep("const ch=D.quests.filter(x=>x.ch===W.ch);if(ch.every(","const ch=D.quests.filter(x=>x.ch===W.ch);if(ch.length&&D.chapters[W.ch-1]&&ch.every(")
rep("r3Tick(dt,t);","r3Tick(dt,t);r4Tick(dt,t);")
rep("buildPuz();buildTrails();accessorize();","buildPuz();buildTrails();accessorize();r4Init();")
# make steps: point at the nearest making station (town or home)
rep("  if(s.do==='use'||s.do==='make'){","  if(s.do==='make'){const st=stnFor(s.ev);if(st){const a=at(s),p=player.pos;if(!a||Math.hypot(p.x-st.x,p.z-st.z)<Math.hypot(p.x-a[0],p.z-a[1]))return{x:st.x,z:st.z,y:2.2,t:s.t}}}\n  if(s.do==='use'||s.do==='make'){")
# stations in the interact list
rep("  const key=near?near.label+(near.o&&near.k==='knob'?near.o.x:''):'';","  if(!near){let sd=2.3;for(const s of stations){const d=Math.hypot(p.x-s.x,p.z-s.z);if(d<sd&&p.y<1.6){sd=d;near={k:'stn',st:s,label:stnOk(s)?STN[s.kind][0]:'Not ready yet'}}}}\n  const key=near?near.label+(near.o&&near.k==='knob'?near.o.x:'')+(near.st?near.st.x:''):'';")
# book: made items say how to get them, shiny badge, shiny count
rep("const hint=W.seen[it.z]?zn.name:'A place you have not been';","const hint=it.how||(W.seen[it.z]?zn.name:'A place you have not been');const shy=COLC[it.cat]&&W.shiny[it.id];")
rep("h+=`<div class=\"wcell ${has?'got':''}\">","h+=`<div class=\"wcell ${has?'got':''} ${shy?'shiny':''}\">${shy?'<em class=\"wshy\">SHINY</em>':''}")
rep("h+=`<button data-tab=\"${k}\" class=\"${k===bookTab?'on':''}\">${esc(t)} <small>${g}/${n.length}</small></button>`","const sy=COLC[k]?n.filter(i=>W.shiny[i.id]).length:0;h+=`<button data-tab=\"${k}\" class=\"${k===bookTab?'on':''}\">${esc(t)} <small>${g}/${n.length}${sy?' · '+sy+'✦':''}</small></button>`")
rep("return{PZ,needRain,","return{PZ,needRain,stations,grantMade,rebuildShelves,openStation,")
open(W,'w',encoding='utf-8').write(s);print('world.js',len(s))
c=os.path.join(h,'world.css');cs=open(c,encoding='utf-8').read()
if '.wshy' not in cs:open(c,'a',encoding='utf-8').write("\n/* R4 shiny */\n.wcell{position:relative}.wcell.shiny{box-shadow:0 0 0 2px #e8c35a inset,0 0 14px rgba(232,195,90,.35)}.wshy{position:absolute;top:4px;right:4px;font:700 9px/1 system-ui;letter-spacing:.08em;color:#2b2622;background:#e8c35a;border-radius:6px;padding:3px 5px;font-style:normal}\n")
