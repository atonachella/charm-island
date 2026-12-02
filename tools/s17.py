# R8c-2: runs s16 (world.js = world.r8b.js + r8ckit), then patches world.js with r8c2kit.js:
# shop backs/sides, real lifeguard-tower stairs, teal sea-glass caves (Cay). Rerun-safe (always starts from s16 output).
import os,subprocess,sys
here=os.path.dirname(os.path.abspath(__file__));J=lambda f:os.path.join(here,f)
subprocess.run([sys.executable,J('s16.py')],check=True)
w=open(J('world.js'),encoding='utf-8').read();kit=open(J('r8c2kit.js'),encoding='utf-8').read()
def rep(a,b):
  global w
  assert w.count(a)==1,('patch target not found once',a[:60],w.count(a));w=w.replace(a,b)
rep("  solidR(x,z,w,d,h,r)}\nfunction bench","  shopBack(g,w,d,h,tm,awn,trim,lab);solidR(x,z,w,d,h,r)}\nfunction bench")
rep("else if(t==='tower')tower(x,zz,p[3]||0,p[4]);","else if(t==='tower')towerR8(x,zz,p[3]||0,p[4]);")
rep("function buildZone(z){const [cx,cz]=z.c;","function buildZone(z){const [cx,cz]=z.c;BZ=z.id;")
rep("const r=REAL.rock(['#9c968a','#867f73','#aaa294'][i%3],.3+(i%4)*.12","const r=REAL.rock(RKP()[i%3],.3+(i%4)*.12")
rep("const r=REAL.rock(['#9c968a','#867f73','#aaa294'][seed%3],w*.62","const r=REAL.rock(RKP()[seed%3],w*.62")
rep("function stal(x,z,s){const m=M('#7d776c'","function stal(x,z,s){const m=M(CAVE()?'#5d7f7e':'#7d776c'")
rep("rk=M('#5e5a54','rock',{scale:.5,rough:.95});const slab","rk=M(CAVE()?'#4a6a6c':'#5e5a54','rock',{scale:.5,rough:.95});const slab")
rep("else if(t==='cv'){const rk=M('#6e6a62',","else if(t==='cv'){const rk=M(CAVE()?'#58807f':'#6e6a62',")
rep("const r=REAL.rock('#6e6a62',4.2,2.2,5,9);r.position.set(x,4.8,zz-2);G.add(r)}","const r=REAL.rock(CAVE()?'#5b8584':'#6e6a62',4.2,2.2,5,9);r.position.set(x,4.8,zz-2);G.add(r);caveDress(x,zz)}")
i=w.index('return{R8,');w=w[:i]+kit+'\n'+w[i:]
open(J('world.js'),'w',encoding='utf-8').write(w);print('s17 ok')
