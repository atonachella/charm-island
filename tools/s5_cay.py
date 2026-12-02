import re,sys
P='/home/claude/ci/cay/src/cay-src.html'
s=open('/home/claude/ci/cay/src/cay-src-s4.html').read()
def R(a,b,cnt=1):
    global s
    n=s.count(a)
    assert n>=1,('MISSING',a[:80])
    if cnt==1: assert n==1,('MULTI',n,a[:80])
    s=s.replace(a,b)
# ---- engine hook
R('<script>/*__THREE__*/</script>','<script>/*__THREE__*/</script>\n<script>/*__REAL__*/</script>')
R("scene.add(sun,sun.target);","scene.add(sun,sun.target);\nREAL.setup(renderer,scene,{hemi,sun});if(Q.level==='high')sun.shadow.mapSize.set(2048,2048);")
R("renderer.shadowMap.type=THREE.PCFShadowMap;","renderer.shadowMap.type=THREE.PCFSoftShadowMap;")
R("ball:new THREE.SphereGeometry(1,14,10)","ball:new THREE.SphereGeometry(1,24,16)")
# labels -> clean dark tags
R("function labelTex(text,{bg='rgba(255,255,255,.92)',fg='#3b2a5c',size=44,pad=18,w=null}={}){\n  const k=text+bg+fg+size;if(texCache[k])return texCache[k];",
  "function labelTex(text,{bg='rgba(255,255,255,.92)',fg='#3b2a5c',size=44,pad=18,w=null}={}){\n  const k=text+bg+fg+size;if(texCache[k])return texCache[k];\n  if(bg!==null)return texCache[k]=REAL.label(text,{size:40});")
R("x.font=`700 ${size}px Fredoka,Nunito,system-ui,sans-serif`;\n  const tw","x.font=`700 ${size}px \"Segoe UI\",system-ui,sans-serif`;\n  const tw")
R("  x.font=`700 ${size}px Fredoka,Nunito,system-ui,sans-serif`;\n  if(bg)","  x.font=`700 ${size}px \"Segoe UI\",system-ui,sans-serif`;x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=6;\n  if(bg)")
# addBox / walls textured
R("function addBox(x,y,z,w,h,d,color,cap){\n  const m=mesh(new THREE.BoxGeometry(w,h,d),toon(color),x,y+h/2,z);world.add(m);\n  if(cap){m.add(mesh(new THREE.BoxGeometry(w*.96,.06,d*.96),toon(cap),0,h/2+.02,0,false))}",
  "function addBox(x,y,z,w,h,d,color,cap,kind='wood'){\n  const m=mesh(new THREE.BoxGeometry(w,h,d),REAL.mat(color,kind,{scale:.55}),x,y+h/2,z);world.add(m);\n  if(cap){m.add(mesh(new THREE.BoxGeometry(w+.04,.06,d+.04),REAL.mat(cap,kind,{scale:.55}),0,h/2+.02,0,false))}")
R("const mat=new THREE.MeshToonMaterial({color,gradientMap:gtex,transparent:true,opacity:1});","const mat=REAL.mat(color,'wood',{transparent:true,nocache:true,scale:.42,bump:1.2});")
R("toon('#ffffff'),0,WALL_H/2,0,false);m.add(trim);","REAL.mat('#e8e2d6','wood',{scale:.5}),0,WALL_H/2,0,false);m.add(trim);")
# rock-shaped colliders helper + palms + clouds
R("function deco(m){world.add(m);return m}",
  "function deco(m){world.add(m);return m}\nfunction rockBox(x,y,z,w,h,d,col='#9a9488',seed=1){const c=addBox(x,y,z,w,h,d,col);c.mesh.visible=false;const r=REAL.rock(col,w*.62,h*.82,d*.62,seed);r.position.set(x,y+h*.1,z);world.add(r);return c}")
R(re.search(r"function addPalm\(x,z,s=1,lean=\.25\)\{.*?world\.add\(t\)\}",s,re.S).group(0),
  "function addPalm(x,z,s=1,lean=.25){const t=REAL.palm({s,lean:.35+((x*7+z*3)%5+5)%5*.12});t.position.set(x,0,z);t.rotation.y=(x*13+z*7)%6.28;\n  colliders.push({min:new THREE.Vector3(x-.3*s,0,z-.3*s),max:new THREE.Vector3(x+.3*s,2.5*s,z+.3*s)});world.add(t)}")
R("function addCloud(x,y,z){const g=new THREE.Group();g.position.set(x,y,z);for(let i=0;i<4;i++)g.add(ball(flat('#ffffff'),1.2+i%2*.5,.8,1,i*1.1-1.6,(i%2)*.3,0));world.add(g);return g}",
  "function addCloud(x,y,z){const g=REAL.cloud(.8+((x*7)%5+5)%5*.12);g.position.set(x,y,z);world.add(g);return g}")
R("if(c.position.x>60)c.position.x=-60","if(c.position.x>170)c.position.x=-170")
R("for(let i=0;i<5;i++)tent.push","for(let i=0;i<5;i++)tent.push") if False else None
R("  for(const s of[-1,1])g.add(ball(flat('#3a2440'),.05,.06,.03,.14*s,.22,.43));\n  g.userData={tent,m};","  g.userData={tent,m};")
# ---- world rebuild (top part)
old=s[s.index("  scene.background=skyTexture();scene.fog=new THREE.Fog(T.fog,45,130);"):s.index("  // shack floor + walls")]
R(old,"""  scene.background=null;scene.fog=new THREE.Fog(REAL.SKY.hor,55,190);REAL.skyVisible(true);
  water=REAL.water({size:380,seg:Q.level==='low'?48:128,r:ISLAND_R+.6,depthR:26});water.position.y=-.6;world.add(water);
  world.add(mesh(new THREE.CylinderGeometry(ISLAND_R+.4,ISLAND_R+6,1.5,64),REAL.mat('#bca67e','sand',{scale:.35}),0,-.9,0,false));
  world.add(mesh(new THREE.CylinderGeometry(ISLAND_R-.2,ISLAND_R+.4,.2,64),REAL.mat('#e3d2ac','sand',{scale:.3,bump:1.4}),0,-.1,0,false));
  for(let i=0;i<40;i++){const a=i*2.39,r=6+(i*7.3)%(ISLAND_R-7);const p=REAL.rock(['#d9cfc0','#bdb3a4','#e9e1d2'][i%3],.07+(i%4)*.03,.05,.07+(i%3)*.03,i+3);p.position.set(Math.cos(a)*r,-.02,Math.sin(a)*r);world.add(p)}
  for(let i=0;i<22;i++){const a=i*.29+(i%3)*.4,r=ISLAND_R-3.5-(i%4)*1.3;if(Math.abs(Math.atan2(Math.sin(a)*r+8,Math.cos(a)*r-28))<.3)continue;const t=REAL.tuft(['#8a9152','#7c8a4a','#a4a066'][i%3],.9+(i%3)*.25);t.position.set(Math.cos(a)*r,0,Math.sin(a)*r);world.add(t)}
  [[-15,-11,1.2],[-19,4,1],[14,13,1.1],[19,-1,1],[-9,17,1.1],[6,-15,1],[-20,-9,.9],[16,-11,1.1],[21,9,.9],[-2,20,1]].forEach(t=>addPalm(t[0],t[1],t[2]));
""")
R("world.add(mesh(new THREE.BoxGeometry(16,.06,10),toon('#fff7e6'),0,.05,-3,false));\n  const WC='#ffe3b3',WC2='#ffc9c2';",
  "world.add(mesh(new THREE.BoxGeometry(16,.06,10),REAL.mat('#a67d55','wood',{scale:.45,rough:.7}),0,.05,-3,false));\n  const WC='#e9e1d3',WC2='#9fbcbc';")
R("sprite(labelTex('🐚 Bead Shack'),.42,true)","sprite(labelTex('BEAD SHACK'),.42,true)")
R("addBox(-5,0,-5.6,2.6,.85,1.2,'#ff6b6b','#fff4dc');","addBox(-5,0,-5.6,2.6,.85,1.2,'#7d5a3e','#b8916a');")
R("new THREE.MeshToonMaterial({color:['#ff3b3b','#ffd23f','#9b5cf2','#2ec4c4','#ff7ab8','#4cd964'][i],gradientMap:gtex})","REAL.mat(['#e8413f','#f2c230','#8a5ad6','#2aa9a9','#e86aa0','#4cb860'][i],null,{rough:.3})")
R("sprite(labelTex('🎨 Design kandi'),.32,true)","sprite(labelTex('Design table'),.32,true)")
R("addBox(4.8,0,-6.6,1.6,.55,1.3,'#9b5cf2','#c9a8ff');addBox(4.8,0,-7.35,1.6,1.4,.35,'#8a4fe0','#c9a8ff');",
  "addBox(4.8,0,-6.6,1.6,.55,1.3,'#3f5a6e','#5b778a','fabric');addBox(4.8,0,-7.35,1.6,1.4,.35,'#35505f','#5b778a','fabric');")
R("deco(ball(toon(['#ff4f5e','#ffd23f','#2ec4c4','#ff9ec7'][i]),.22,.22,.22,","deco(ball(REAL.mat(['#d94a4a','#e8b630','#2a9d9d','#e08aa8'][i],'fabric',{scale:4,local:true}),.22,.22,.22,")
R("deco(prim(G.cyl,toon('#e0a970'),.5,.3,.5,6.8,.15,-5.1));","deco(prim(G.cyl,REAL.mat('#a37a4c','wood',{scale:2,local:true}),.5,.3,.5,6.8,.15,-5.1));")
R("sprite(labelTex('🧶 Crochet Corner'),.32,true)","sprite(labelTex('Crochet corner'),.32,true)")
R("deco(mesh(new THREE.CylinderGeometry(1.6,1.6,.03,28),toon('#ffd23f'),0,.08,-2,false));\n  addBox(-6.6,0,.4,1.4,.6,1.3,'#2ec4c4','#7fe0e0');",
  "deco(mesh(new THREE.CylinderGeometry(1.6,1.6,.03,40),REAL.mat('#b4563c','fabric',{scale:1.2}),0,.08,-2,false));\n  addBox(-6.6,0,.4,1.4,.6,1.3,'#2b6f70','#3d8584','fabric');")
R("addBox(KIOSK.x,0,KIOSK.z,3.2,1.1,1,'#ff4f5e','#ffd23f');\n  for(const s of[-1,1])deco(prim(G.cyl,toon('#ffffff'),","addBox(KIOSK.x,0,KIOSK.z,3.2,1.1,1,'#9c4a36','#d6c3a2');\n  for(const s of[-1,1])deco(prim(G.cyl,REAL.mat('#e6dfd0','wood'),")
R("deco(prim(G.box,toon(i%2?'#ffd23f':'#ff4f5e'),.56,.08,1.5,","deco(prim(G.box,REAL.mat(i%2?'#ece4d4':'#c4433a','fabric',{scale:1.5}),.56,.04,1.5,")
R("sprite(labelTex('📿 Kandi Stand'),.4,true)","sprite(labelTex('KANDI STAND'),.4,true)")
R("deco(prim(G.cyl,toon('#ffffff'),.05,2.4,.05,-12,1.2,4));const um=prim(G.cone,toon('#ffd23f'),1.6,.7,1.6,-12,2.5,4);deco(um);deco(prim(G.cone,toon('#ff4f5e'),.9,.42,.9,-12,2.68,4));\n  deco(prim(G.box,toon('#ff7ab8'),1,.03,2,-11,.06,5.6));deco(prim(G.box,toon('#2ec4c4'),1,.03,2,-13.2,.06,5.8));",
  "deco(prim(G.cyl,REAL.mat('#d8d4cc',null,{metal:.6,rough:.35}),.04,2.4,.04,-12,1.2,4));const um=prim(G.cone,REAL.mat('#e8e0d0','fabric',{scale:2,side:THREE.DoubleSide}),1.7,.6,1.7,-12,2.5,4);deco(um);\n  deco(prim(G.box,REAL.mat('#c8566a','fabric',{scale:2}),1,.03,2,-11,.06,5.6));deco(prim(G.box,REAL.mat('#2f8f9d','fabric',{scale:2}),1,.03,2,-13.2,.06,5.8));")
R("addBox(-12,0,12,1.8,.7,1.8,'#e8d9c4','#fff4dc');addBox(-14.5,0,13.2,1.6,1.4,1.6,'#dccbb4','#fff4dc');addBox(-17,0,12,1.6,2.1,1.6,'#e8d9c4','#fff4dc');",
  "rockBox(-12,0,12,1.8,.7,1.8,'#a39b8c',2);rockBox(-14.5,0,13.2,1.6,1.4,1.6,'#958d80',5);rockBox(-17,0,12,1.6,2.1,1.6,'#a39b8c',7);")
R("addBox(24.6+i*1.05,-1,-8,1,1.3,2.2,i%2?'#d9a26a':'#c98f5a',i%2?'#e9b98a':'#dda877');","addBox(24.6+i*1.05,-1,-8,1,1.3,2.2,i%2?'#7d6247':'#735a42',i%2?'#8f7354':'#86694c');")
R("deco(prim(G.cyl,toon('#b07a4a'),.1,1.6,.1,","deco(prim(G.cyl,REAL.mat('#5c4834','bark',{scale:2}),.12,1.6,.12,")
R("for(let i=0;i<6;i++)clouds.push(addCloud(-40+i*16,14+i%3*3,-30+(i%2)*55));","for(let i=0;i<7;i++)clouds.push(addCloud(-150+i*45,38+i%3*8,(i%2?-1:1)*(110+i*7)));")
R("arrow.add(prim(G.cone,toon('#ff4f5e'),","arrow.add(prim(G.cone,REAL.mat('#ffcf4a',null,{emissive:'#7a4d00',rough:.4}),")
R("addBox(DECOR_SPOT.x+.4,0,DECOR_SPOT.z+.5,1.2,1,.5,'#2ec4c4','#ffffff');","addBox(DECOR_SPOT.x+.4,0,DECOR_SPOT.z+.5,1.2,1,.5,'#2f6668','#d8d0c0');")
R("sprite(labelTex('🛋️ Decorate'),.32,true)","sprite(labelTex('Decorate'),.32,true)")
R("const m=mesh(STAR_G,toon(T.star),p[0],p[1],p[2]);","const m=mesh(STAR_G,REAL.mat('#ffc83d',null,{metal:.85,rough:.25,emissive:'#4a3000'}),p[0],p[1],p[2]);")
# ---- dive
R("D.add(mesh(new THREE.CylinderGeometry(DIVE_R+6,DIVE_R+8,.4,40),toon('#e7c98a'),0,-.2,0,false));\n  D.add(mesh(new THREE.CylinderGeometry(DIVE_R,DIVE_R,.06,40),toon('#f6dfa6'),0,.02,0,false));",
  "D.add(mesh(new THREE.CylinderGeometry(DIVE_R+6,DIVE_R+8,.4,48),REAL.mat('#b7a47c','sand',{scale:.4,caus:'#bfefff'}),0,-.2,0,false));\n  D.add(mesh(new THREE.CylinderGeometry(DIVE_R,DIVE_R,.06,48),REAL.mat('#d3c095','sand',{scale:.4,caus:'#cff6ff',bump:1.6}),0,.02,0,false));")
R("at(ball(toon(['#7d8c99','#94a3ad','#6e7d8a'][i%3]),1.4+(i%3)*.5,1+(i%2)*.8,1.4,0,0,0),Math.cos(a)*r,.4,Math.sin(a)*r)",
  "at(REAL.rock(['#6f7a74','#7f8780','#5f6a66'][i%3],1.5+(i%3)*.5,1.2+(i%2)*.9,1.5,i+1),Math.cos(a)*r,.4,Math.sin(a)*r)")
R("D.add(ball(flat(['#fff4f8','#ffd6e6','#ffe3b3'][i%3]),.12,.06,.1,Math.cos(a)*r,.06,Math.sin(a)*r))","{const p=REAL.rock(['#e9dfd2','#cfc4b5','#ddd2c3'][i%3],.1,.06,.09,i+20);p.position.set(Math.cos(a)*r,.04,Math.sin(a)*r);D.add(p)}")
R("const H='#6b4a35',H2='#8a5a3a';","const H='#4f3c2d',H2='#5f4733';")
R("new THREE.MeshToonMaterial({color:'#fff4dc',gradientMap:gtex,side:THREE.DoubleSide})","REAL.mat('#cfc6b0','fabric',{scale:1.2,side:THREE.DoubleSide})")
R("sprite(labelTex('⚓ The Sandpiper',{bg:'rgba(255,244,220,.9)'}),.36,true)","sprite(labelTex('THE SANDPIPER'),.36,true)")
R("box(-12,0,8,2,2.2,1,'#7d8c99');box(-14.6,0,8,1,2.2,3.4,'#6e7d8a');box(-12.8,2.2,8.9,3.4,.6,2.2,'#94a3ad');",
  "{const rb=(x,y,z,w,h,d,c,k)=>{const cc=box(x,y,z,w,h,d,c);cc.mesh.material=REAL.mat(c,'rock',{scale:.7,rough:.92});return cc};rb(-12,0,8,2,2.2,1,'#68736f');rb(-14.6,0,8,1,2.2,3.4,'#5f6a66');rb(-12.8,2.2,8.9,3.4,.6,2.2,'#737d78')}")
R("sprite(labelTex('⬆ Back to the dock'),.34,true)","sprite(labelTex('Back to the dock'),.34,true)")
R("scene.background=diveSky();scene.fog=new THREE.Fog('#2fb1c6',12,60);","REAL.skyVisible(false);scene.background=diveSky();scene.fog=new THREE.Fog('#1f8ea6',10,55);")
R("scene.background=skyTexture();scene.fog=new THREE.Fog(T.fog,45,130);if(avatar","REAL.skyVisible(true);scene.background=null;scene.fog=new THREE.Fog(REAL.SKY.hor,55,190);if(avatar")
R("const dt=Math.min(clock.getDelta(),1/20);const t=clock.elapsedTime;","const dt=Math.min(clock.getDelta(),1/20);const t=clock.elapsedTime;REAL.tick(t);")
# ---- animal proportions (cats): smaller head, longer legs, leaner body, smaller eyes
R("body.add(ball(fur,.42,.36,.62,0,.62,0));\n  body.add(ball(belly,.3,.24,.42,0,.52,.12));","body.add(ball(fur,.3,.31,.66,0,.74,0));\n  body.add(ball(belly,.22,.2,.44,0,.64,.08));")
R("const l=new THREE.Group();l.position.set(x,.4,z);l.add(prim(G.cyl,fur,.1,.4,.1,0,-.2,0));l.add(ball(belly,.12,.08,.14,0,-.38,.03));",
  "const l=new THREE.Group();l.position.set(x*.75,.62,z*1.25);l.add(prim(G.cyl,fur,.07,.6,.07,0,-.3,0));l.add(ball(belly,.08,.05,.1,0,-.6,.03));")
R("const head=new THREE.Group();head.position.set(0,1.0,.5);body.add(head);P.head=head;\n  const hr=big?1.15:1;",
  "const head=new THREE.Group();head.position.set(0,1.08,.66);body.add(head);P.head=head;\n  const hr=big?.82:.66;")
R("petFace(head,hr,.31,.06,.15);","petFace(head,hr*.8,.38,.08,.17);")
R("const tail=new THREE.Group();tail.position.set(0,.75,-.55);","const tail=new THREE.Group();tail.position.set(0,.86,-.62);")
R("const tm=prim(G.caps,toon(d.stripes&&!big?d.stripes:d.c),.07,.28,.07,0,.3,-.08);tm.rotation.x=-.4;","const tm=prim(G.caps,toon(d.stripes&&!big?d.stripes:d.c),.045,.42,.045,0,.38,-.12);tm.rotation.x=-.5;")
R("function petFace(head,r,z,eyeY,sp){ // cute eyes\n  const dk=flat('#1d1430'),wh=flat('#ffffff');",
  "function petFace(head,r,z,eyeY,sp){ // natural eyes: smaller, glossy\n  const dk=REAL.mat('#14110f',null,{rough:.15}),wh=flat('#ffffff');r*=.8;")
# fur materials get subtle texture
R("const fur=toon(d.c),belly=toon(d.c2),pink=flat('#ffb3c7');","const fur=REAL.mat(d.c,'fur',{scale:5,local:true,bump:.5}),belly=REAL.mat(d.c2,'fur',{scale:5,local:true,bump:.5}),pink=REAL.mat('#d99a9f',null,{rough:.5});")
open(P,'w').write(s);print('ok',len(s))
# ---- tune pass 2
s=open(P).read()
R("REAL.mat('#e3d2ac','sand',{scale:.3,bump:1.4})","REAL.mat('#d8c39a','sand',{scale:.3,bump:1.4})")
R("[-2,20,1]].forEach(t=>addPalm","[3,22.5,1]].forEach(t=>addPalm")
s=s.replace("new THREE.Fog(REAL.SKY.hor,55,190)","new THREE.Fog(REAL.SKY.hor,45,135)")
# ---- UI / tone
EMO=re.compile('(?:[\U0001F300-\U0001FAFF☀-➿⬆⭐↩✨❤✅\U0001F5DD][️‍]*)+')
lines=s.split('\n')
for i,l in enumerate(lines):
    if 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' in l: continue
    lines[i]=EMO.sub('',l)
s='\n'.join(lines)
s=s.replace("<span style=\"font-size:24px\"></span>","<span class=\"small\">Locked</span>")
fix={
 "'+'+n+' '":"'+'+n",
 "toast('Splash! Back to the beach')":"toast('Back on the beach')",
 "toast('Splash! Tap Swim to float up ')":"toast('Tap Swim to rise. Find the chests.')",
 "toast(pick(['Boing! ','Wheee! Bouncy jelly!','Jelly bounce! ']))":"toast(pick(['Jelly bounce','Bounced off a jelly','Watch the jellies']))",
 "toast('Back on the dock!')":"toast('Back on the dock')",
 "toast('Looks great! ')":"toast('Placed')",
 "toast('Saved! You are wearing it ')":"toast('Saved. You are wearing it.')",
 "toast('Goal done! +5 ')":"toast('Goal complete  +5 shells')",
 "toast('All goals done! +5 ')":"toast('All goals complete  +5 shells')",
 "toast('Almost! Try again')":"toast('Missed. Try again')",
 "toast('The jellies glow and wiggle!')":"toast('The jellies light up')",
 "toast('Stored in My stuff ')":"toast('Stored in My stuff')",
 "`You made a ${p.t.toLowerCase()}! Gift it `":"`Made a ${p.t.toLowerCase()}. Give it to a friend.`",
 "`Welcome, ${n}! Take their order `":"`Welcome, ${n}. Take their order.`",
 "`A new visitor is on the way! ${r.em}`":"`New visitor unlocked: ${r.label}`",
 "`${v.data.name} loves it!`":"`${v.data.name} loves it`",
 "labelTex('',{bg:null,size:64})":"labelTex('Hi',{bg:null,size:56})",
 ">Play!<":">Play<",
 ">Let's go!<":">Start<",
 ">Save it!<":">Save<",
 "> Tie it off!<":">Tie it off<",
 ">Stitch!<":">Stitch<",
 ">That's the name!<":">Done<",
 "<div class=\"paws\"></div>":"<div class=\"kicker\">Island craft shop</div>",
 "Run a tiny kandi shop on your own sunny island.":"Run a kandi stand on your own island. Take orders, design, dive for rare beads.",
 "<div class=\"newpet\" id=\"nameEmoji\"></div>":"<div class=\"newpet\" id=\"nameEmoji\" style=\"display:none\"></div>",
}
for a,b in fix.items():
    if a in s: s=s.replace(a,b)
    else: print('skip',a[:60])
# HUD icons: SVG shell/star/beads/friends
SH='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3c5 0 9 4 9 9H3c0-5 4-9 9-9z"/><path d="M12 3v9M8 4.2 10 12M16 4.2 14 12M5 7l3 5M19 7l-3 5M9 12l1 5h4l1-5"/></svg>'
ST='<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>'
BD='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><ellipse cx="12" cy="12" rx="8" ry="5"/><circle cx="4.5" cy="12" r="1.8" fill="currentColor"/><circle cx="8" cy="7.6" r="1.8" fill="currentColor"/><circle cx="12" cy="7" r="1.8" fill="currentColor"/><circle cx="16" cy="7.6" r="1.8" fill="currentColor"/><circle cx="19.5" cy="12" r="1.8" fill="currentColor"/></svg>'
FR='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c.8-3.4 3.2-5 6-5s5.2 1.6 6 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14c2.6 0 4.4 1.4 5 4"/></svg>'
s=s.replace('<div class="count"><em></em><span id="hearts">','<div class="count"><em>'+SH+'</em><span id="hearts">')
s=s.replace('<div class="count"><em></em><span id="stars">','<div class="count"><em>'+ST+'</em><span id="stars">')
s=s.replace('aria-label="My kandi"></button>','aria-label="My kandi">'+BD+'</button>')
s=s.replace('aria-label="Friends"><span','aria-label="Friends">'+FR+'<span')
s=s.replace('<b id="crHook"></b>','<b id="crHook" class="hook"></b>')
CSS='''
/* ===== S5 realism UI: clean, modern, teen ===== */
:root{--a:#ff5a4f;--b:#f4c430;--ink:#15181d;--panel:rgba(16,19,24,.78);--card:#f7f5f1;--line:rgba(0,0,0,.08)}
html,body{font-family:"Segoe UI",system-ui,-apple-system,Roboto,"Helvetica Neue",sans-serif;background:#c9dbe3;letter-spacing:.005em}
.big{border-radius:14px;box-shadow:none;font-weight:600;font-size:19px;letter-spacing:.02em}
.big:active{transform:scale(.97);box-shadow:none}
.big.ghost{background:rgba(0,0,0,.06)}
#title{background:linear-gradient(180deg,#0f2a36 0%,#174a57 55%,#d9c39a 100%);color:#f3efe6}
#title h1{color:#fff;font-weight:800;letter-spacing:-.01em;text-shadow:0 2px 24px rgba(0,0,0,.35)}
#title h1 span{color:var(--b)}
#title p{opacity:.85;font-size:18px;max-width:34ch}
.kicker{text-transform:uppercase;letter-spacing:.32em;font-size:13px;font-weight:700;opacity:.7}
#title .big.ghost{background:rgba(255,255,255,.12);color:#fff}
.pill,.count,.icon,#hint,#act{background:var(--panel);color:#fff;box-shadow:0 4px 18px rgba(0,0,0,.18);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.count{border-radius:14px;font-size:20px;font-weight:600;padding:6px 14px 6px 10px}
.count em{display:grid;place-items:center;color:var(--b)}
.icon{border-radius:14px;width:54px;height:54px}
.dot{border-color:#15181d;background:var(--a)}
#hint{border-radius:12px;font-size:17px;font-weight:500;top:78px}
#toast{background:rgba(16,19,24,.88);color:#fff;border-radius:12px;font-weight:600;font-size:19px;padding:12px 22px}
#jump{width:92px;height:92px;box-shadow:0 6px 20px rgba(0,0,0,.25);font-weight:600;letter-spacing:.04em;text-transform:uppercase;font-size:16px}
#jump.down{box-shadow:0 2px 8px rgba(0,0,0,.25)}
#stick{background:rgba(255,255,255,.14);border:2px solid rgba(255,255,255,.5)}
#act{border-radius:18px}
#actName{font-size:16px;font-weight:600;opacity:.9;letter-spacing:.02em}
.ab{background:rgba(255,255,255,.12);color:#fff;border-radius:12px;box-shadow:none;font-size:16px;font-weight:600;min-width:72px;width:auto;padding:0 14px;height:56px}
.ab small{font-size:16px;margin:0}
.ab.wide{height:56px;font-size:17px;font-weight:600}
.ab.help{background:rgba(255,90,79,.35)}
.ab:active{transform:scale(.96);box-shadow:none}
.modal{background:rgba(10,14,18,.45);backdrop-filter:blur(3px)}
.card{background:var(--card);border-radius:20px;box-shadow:0 20px 60px rgba(0,0,0,.25)}
.card h2{font-size:24px;font-weight:700;letter-spacing:.01em}
.prow,.krow,.ocard,#decor .drow{background:#fff;border:1px solid var(--line);border-radius:14px}
.prow .em,#decor .drow .em,.newpet{display:none}
.prow .go,#decor .drow button{border-radius:10px}
.goal{background:#fff;border:1px solid var(--line);border-radius:12px;font-size:16px}
.goal.done{background:#eef3ee}
.seg button{border-radius:12px;background:rgba(0,0,0,.06)}
#creator .panel{background:rgba(247,245,241,.96);border-radius:20px 20px 0 0}
#creator .pill{color:#fff}
.chip{border-radius:12px;box-shadow:none;border-width:3px;background:#fff}
.tab{border-radius:10px}
#nameIn{border-radius:12px;border-width:2px}
.pal button,.yarns button{box-shadow:none;background:#fff;border:1px solid var(--line)}
.track{border-radius:12px;background:#e9e5dd}
.track i{background:#9fd6b0;border-radius:8px}
.track b.hook{width:6px;height:44px;background:var(--ink);border-radius:3px}
.tip,.treas{background:#eef4f5;border-radius:12px}
#loading{background:#0f2a36;color:#fff;font-weight:500}
'''
s=s.replace('</style>',CSS+'</style>',1)
# action bar labels
s=s.replace("textContent='Treasure chest!'","textContent='Treasure chest'")
s=s.replace("$('actName').textContent=cust.data.name+' '+cust.d.em","$('actName').textContent=cust.data.name").replace("$('actName').textContent='New visitor '+cust.d.em","$('actName').textContent='New visitor'")
open(P,'w').write(s);print('ui ok',len(s))
s=open(P).read()
R("sprite(bubbleTex(''),.55)","sprite(labelTex('Order'),.3)")
R("floatSprite(labelTex('Hi',{bg:null,size:56}),pos,.6,1.4)","floatSprite(labelTex('Paid',{bg:null,fg:'#ffd75a',size:56}),pos,.5,1.4)")
open(P,'w').write(s);print('p3 ok')
s=open(P).read()
R("const CC=['#ff6b8b','#ff9a5c','#c27aff','#ffd23f','#ff7ab8','#5ce1c6'];","const CC=['#c8645c','#d58a5a','#8f6bb0','#c9a94a','#b8607f','#4e9e8e'];")
R("const col=toon(CC[(i+k)%CC.length]);if(k%2)c.add(ball(col,.45,.35,.45,(k-1.5)*.4,.3,(k%3-1)*.35));",
  "const col=REAL.mat(CC[(i+k)%CC.length],'rock',{scale:3,rough:.9,bump:1.6});if(k%2){const r=new THREE.Mesh(REAL.rockGeo(i*4+k),col);r.scale.set(.5,.38,.5);r.position.set((k-1.5)*.4,.2,(k%3-1)*.35);r.castShadow=true;c.add(r)}")
R("const br=prim(G.caps,col,.12,.5+k*.12,.12,","const br=prim(G.caps,col,.08,.5+k*.12,.08,")
R("const w=prim(G.caps,toon('#3fbf7f'),.07,","const w=prim(G.caps,REAL.mat('#3d7a52',null,{rough:.6}),.04,")
R("const w=prim(G.caps,toon(i%2?'#2fa86a':'#58d68d'),.08,","const w=prim(G.caps,REAL.mat(i%2?'#2f6a48':'#4a8a5a',null,{rough:.6}),.045,")
open(P,'w').write(s);print('p4 ok')
# ---- S5b pass: cat proportions (less stilt-legged), real calico patches, dbg spawn
s=open(P).read()
R("body.add(ball(fur,.3,.31,.66,0,.74,0));","body.add(ball(fur,.31,.31,.66,0,.64,0));")
R("body.add(ball(belly,.22,.2,.44,0,.64,.08));","body.add(ball(belly,.23,.2,.44,0,.55,.08));")
R("body.add(ball(toon(d.spots),.07,.05,.07,Math.cos(a)*.36,.72+Math.sin(i)*.1,-.35+i*.08))","if(i%3==2)continue;body.add(ball(REAL.mat(d.spots,'fur',{scale:5,local:true,bump:.5}),.15,.1,.19,Math.cos(a)*.16,.82,-.42+i*.1))")
R("l.position.set(x*.75,.62,z*1.25);l.add(prim(G.cyl,fur,.07,.6,.07,0,-.3,0));l.add(ball(belly,.08,.05,.1,0,-.6,.03));",
  "l.position.set(x*.78,.5,z*1.22);l.add(prim(G.cyl,fur,.085,.5,.085,0,-.25,0));l.add(ball(belly,.095,.055,.12,0,-.5,.04));")
R("head.position.set(0,1.08,.66);","head.position.set(0,.98,.64);")
R("tail.position.set(0,.86,-.62);","tail.position.set(0,.76,-.62);")
R("forceCust(){custClock=99}};","forceCust(){custClock=99},spawnVis,ROSTER};")
open(P,'w').write(s);print('p5b ok')
