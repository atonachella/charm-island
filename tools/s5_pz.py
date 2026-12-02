import re,sys
# S5b: Purrch realism pass. Rebuilds purrch-src.html from purrch-src-s4.html. Rerunnable.
P='/home/claude/ci/purrch/src/purrch-src.html'
s=open('/home/claude/ci/purrch/src/purrch-src-s4.html').read()
def R(a,b,cnt=1):
    global s
    n=s.count(a)
    assert n>=1,('MISSING',a[:90])
    if cnt==1: assert n==1,('MULTI',n,a[:90])
    s=s.replace(a,b)
# ---------- engine hook
R('<script>/*__THREE__*/</script>','<script>/*__THREE__*/</script>\n<script>/*__REAL__*/</script>')
R("scene.add(sun,sun.target);","scene.add(sun,sun.target);\nREAL.setup(renderer,scene,{hemi,sun});if(Q.level==='high')sun.shadow.mapSize.set(2048,2048);")
R("renderer.shadowMap.type=THREE.PCFShadowMap;","renderer.shadowMap.type=THREE.PCFSoftShadowMap;")
R("ball:new THREE.SphereGeometry(1,14,10)","ball:new THREE.SphereGeometry(1,24,16)")
R("const dt=Math.min(clock.getDelta(),1/20);const t=clock.elapsedTime;","const dt=Math.min(clock.getDelta(),1/20);const t=clock.elapsedTime;REAL.tick(t);")
# ---------- roster: natural colors
for a,b in [("c:'#f4e6d4',c2:'#ffffff',ear:'#e9c9a9'","c:'#e6dac6',c2:'#f4efe6',ear:'#d8c4a8'"),
 ("c:'#8fe0b0',c2:'#ffe066',beak:'#f6a04d'","c:'#79b86a',c2:'#e3cf58',beak:'#d9a36a'"),
 ("c:'#f2a650',c2:'#fff1de',stripes:'#c96a1c'","c:'#c98642',c2:'#efe2cc',stripes:'#7e4a22'"),
 ("c:'#ff5a4e',c2:'#ffd23f',wing:'#4f8fe8',beak:'#3a3340'","c:'#c63a2e',c2:'#e2b336',wing:'#2f68b4',beak:'#3a3340'"),
 ("c:'#f2c66d',c2:'#fff1d6',mane:'#c27a32'","c:'#cfa25c',c2:'#ecdcc0',mane:'#7e4c22'"),
 ("c:'#3a3548',c2:'#ffffff',size:.56","c:'#242226',c2:'#ece8e2',size:.56"),
 ("c:'#2f7fd6',c2:'#7fd3c3',beak:'#e8c47a'","c:'#1f5a9e',c2:'#3c9484',beak:'#c9ae7a'"),
 ("c:'#f2f0f5',c2:'#ffffff',spots:'#6f6a80'","c:'#dcd7cd',c2:'#efebe4',spots:'#45424a'"),
 ("c:'#2a2633',c2:'#fff4d6',beak:'#ff9a2e'","c:'#1f1d22',c2:'#efe4c8',beak:'#e0862c'"),
 ("c:'#f5953a',c2:'#fff1de',stripes:'#2d2230'","c:'#d0742c',c2:'#efe2cc',stripes:'#24201f'"),
 ("c:'#c9b08a',c2:'#f4ead6',beak:'#e8a33a'","c:'#9c8463',c2:'#dccdb2',beak:'#5a4a3a'")]:
    R(a,b)
# ---------- labels: dark clean tags, emoji stripped
R("function labelTex(text,{bg='rgba(255,255,255,.92)',fg='#3b2a5c',size=44,pad=18,w=null}={}){\n  const k=text+bg+fg+size;if(texCache[k])return texCache[k];",
  "function labelTex(text,{bg='rgba(255,255,255,.92)',fg='#3b2a5c',size=44,pad=18,w=null}={}){\n  text=noEm(text);const k=text+bg+fg+size;if(texCache[k])return texCache[k];\n  if(bg!==null)return texCache[k]=REAL.label(text,{size:40});")
R("x.font=`700 ${size}px Fredoka,Nunito,system-ui,sans-serif`;\n  const tw","x.font=`700 ${size}px \"Segoe UI\",system-ui,sans-serif`;\n  const tw")
R("  x.font=`700 ${size}px Fredoka,Nunito,system-ui,sans-serif`;\n  if(bg)","  x.font=`700 ${size}px \"Segoe UI\",system-ui,sans-serif`;x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=6;\n  if(bg)")
R("function bubbleTex(em){return labelTex(em,{size:56,pad:14})}","function bubbleTex(em){return iconTex(em)}")
# ---------- materials: boxes, walls, trees, clouds, stars
R("function addBox(x,y,z,w,h,d,color,cap){\n  const m=mesh(new THREE.BoxGeometry(w,h,d),toon(color),x,y+h/2,z);world.add(m);\n  if(cap){m.add(mesh(new THREE.BoxGeometry(w*.96,.06,d*.96),toon(cap),0,h/2+.02,0,false))}",
  "function addBox(x,y,z,w,h,d,color,cap,kind='wood',capKind=kind,o={}){\n  const m=mesh(new THREE.BoxGeometry(w,h,d),REAL.mat(color,kind,Object.assign({scale:.55},o)),x,y+h/2,z);world.add(m);\n  if(cap){m.add(mesh(new THREE.BoxGeometry(w+.04,.06,d+.04),REAL.mat(cap,capKind,{scale:.55,rough:capKind==='rock'?.35:undefined}),0,h/2+.02,0,false))}")
R("const mat=new THREE.MeshToonMaterial({color,gradientMap:gtex,transparent:true,opacity:1});","const mat=REAL.mat(color,'plaster',{transparent:true,nocache:true,scale:.45,bump:.8});")
R("toon('#ffffff'),0,WALL_H/2,0,false);m.add(trim);","REAL.mat('#5e4632','wood',{scale:.5}),0,WALL_H/2,0,false);m.add(trim);")
R("function deco(m){world.add(m);return m}",
  "function deco(m){world.add(m);return m}\nfunction rockBox(x,y,z,w,h,d,col='#9a9488',seed=1){const c=addBox(x,y,z,w,h,d,col);c.mesh.visible=false;const r=REAL.rock(col,w*.62,h*.82,d*.62,seed);r.position.set(x,y+h*.1,z);world.add(r);return c}")
R(re.search(r"function addTree\(x,z,s=1\)\{.*?world\.add\(t\)\}",s,re.S).group(0),
"""function addTree(x,z,s=1){
  const t=new THREE.Group();t.position.set(x,0,z);const sd=Math.abs((x*13.7+z*7.1)|0);
  t.add(mesh(new THREE.CylinderGeometry(.13*s,.24*s,2.2*s,9),REAL.mat('#5a4636','bark',{scale:1.6}),0,1.1*s,0));
  for(const sgn of[-1,1]){const b=mesh(new THREE.CylinderGeometry(.05*s,.09*s,1*s,6),REAL.mat('#5a4636','bark',{scale:1.6}),.3*s*sgn,1.9*s,0);b.rotation.z=-.7*sgn;t.add(b)}
  const LC=['#4d6a36','#5b7a3e','#44602f','#64823f'];
  for(let i=0;i<6;i++){const a=i/6*6.28+sd,rr=i<5?.75*s:0;const c=new THREE.Mesh(REAL.rockGeo(sd+i,2),REAL.mat(LC[(i+sd)%4],'grass',{scale:2.2,rough:.95,bump:1.4}));
    const k=(i<5?.9:1.15)*s*(.85+((sd+i)%3)*.12);c.scale.set(k,k*.8,k);c.position.set(Math.cos(a)*rr,(i<5?2.55+(i%2)*.35:3.25)*s,Math.sin(a)*rr);c.rotation.y=i;c.castShadow=true;c.receiveShadow=true;t.add(c)}
  colliders.push({min:new THREE.Vector3(x-.3*s,0,z-.3*s),max:new THREE.Vector3(x+.3*s,2*s,z+.3*s)});world.add(t)}""")
R("function addCloud(x,y,z){const g=new THREE.Group();g.position.set(x,y,z);for(let i=0;i<4;i++)g.add(ball(flat('#ffffff'),1.2+i%2*.5,.8,1,i*1.1-1.6,(i%2)*.3,0));world.add(g);return g}",
  "function addCloud(x,y,z){const g=REAL.cloud(.8+((x*7)%5+5)%5*.12);g.position.set(x,y,z);world.add(g);return g}")
R("if(c.position.x>60)c.position.x=-60","if(c.position.x>170)c.position.x=-170")
R("const m=mesh(STAR_G,toon(T.star),p[0],p[1],p[2]);","const m=mesh(STAR_G,REAL.mat('#ffc83d',null,{metal:.85,rough:.25,emissive:'#4a3000'}),p[0],p[1],p[2]);")
# ---------- world top
old=s[s.index("  scene.background=skyTexture();scene.fog=new THREE.Fog(T.fog,45,130);"):s.index("  // walls\n")]
R(old,"""  scene.background=null;scene.fog=new THREE.Fog(REAL.SKY.hor,60,190);REAL.skyVisible(true);
  water=REAL.water({size:420,seg:Q.level==='low'?48:128,r:ISLAND_R+.6,depthR:30});water.position.y=-.6;world.add(water);
  world.add(mesh(new THREE.CylinderGeometry(ISLAND_R+.4,ISLAND_R+6,1.5,64),REAL.mat('#bca67e','sand',{scale:.35}),0,-.9,0,false));
  world.add(mesh(new THREE.CylinderGeometry(ISLAND_R+.6,ISLAND_R+1.6,.3,64),REAL.mat('#cdb88f','sand',{scale:.3,bump:1.3}),0,-.25,0,false));
  world.add(mesh(new THREE.CylinderGeometry(ISLAND_R-.6,ISLAND_R,.2,64),REAL.mat('#6d8a47','grass',{scale:.35,bump:1.2}),0,-.1,0,false));
  for(let i=0;i<34;i++){const a=i*2.39,r=11+(i*7.3)%(ISLAND_R-13);const tf=REAL.tuft(['#5d7a3e','#6f8a48','#7d9152'][i%3],.7+(i%3)*.2);tf.position.set(Math.cos(a)*r,0,Math.sin(a)*r);world.add(tf)}
  for(let i=0;i<26;i++){const a=i*1.7+.3,r=ISLAND_R-1.2-(i%3)*.6;const p=REAL.rock(['#9c968a','#867f73','#aaa294'][i%3],.25+(i%4)*.12,.18+(i%3)*.08,.25+(i%3)*.1,i+5);p.position.set(Math.cos(a)*r,-.08,Math.sin(a)*r);world.add(p)}
  [[-15,-11,1.2],[-19,3,1],[14,13,1.3],[19,-3,1],[-9,16,1.1],[4,-15,1],[-19,-14,.9],[16,-12,1.1],[20,7,.9]].forEach(t=>addTree(t[0],t[1],t[2]));
  // floors
  const FK={living:['#8a6545','wood'],kitchen:['#cbc3b4','tile'],petroom:['#a07c58','wood'],cafe:['#a65f43','terra'],printer:['#9fa3a6','tile']};
  for(const k in ZONES){const z=ZONES[k];const f=mesh(new THREE.BoxGeometry(z.x1-z.x0,.06,z.z1-z.z0),REAL.mat(FK[k][0],FK[k][1],{scale:.5,rough:FK[k][1]==='tile'?.5:.7}),(z.x0+z.x1)/2,.03,(z.z0+z.z1)/2,false);world.add(f)}
  // stepping-stone path to front door
  for(let i=0;i<6;i++){const p=REAL.rock(['#a39b8c','#958d80'][i%2],.42,.06,.36,i+31);p.position.set(-4.5+Math.sin(i)*.3,-.01,5+i*1.3);p.receiveShadow=true;world.add(p)}
""")
R("const WC='#e3d4fb',WC2='#d2f0dc';","const WC='#e6ddcf',WC2='#c4cdbd';")
R("toon(r.id==='cafe'?'#ffd6e6':'#d6f0ff'),cx,WALL_H+.15,cz);","REAL.mat(r.id==='cafe'?'#8f533a':'#56606a',r.id==='cafe'?'terra':'tile',{scale:.6}),cx,WALL_H+.15,cz);")
R("const dc=addBox(cx,0,-2,1.8,2.3,.2,r.id==='cafe'?'#ff9ec7':'#8fc8f2');\n    dc.mesh.add(ball(toon('#ffe37a'),.08,.08,.08,.6,0,.12));",
  "const dc=addBox(cx,0,-2,1.8,2.3,.2,r.id==='cafe'?'#6e4a32':'#4a5d6a');\n    dc.mesh.add(ball(REAL.mat('#c9a24a',null,{metal:.9,rough:.3}),.07,.07,.07,.6,0,.12));")
R("const lk=sprite(labelTex('🔒 '+r.need+' 💖',{bg:'rgba(255,240,248,.95)'}),.36,true);","const lk=sprite(labelTex('Opens at '+r.need+' hearts'),.32,true);")
R("const sg=sprite(labelTex(r.em+' '+r.label),.42,true);","const sg=sprite(labelTex(r.label.toUpperCase()),.4,true);")
R("d.lock.material.map=labelTex(id==='cafe'?'🍕 Open!':'🖨️ Open!',{bg:'rgba(225,250,232,.95)'});","d.lock.material.map=labelTex('Open');")
# adoption board
R("adoptBoard.add(prim(G.cyl,toon('#b58fa8'),.08,1.6,.08,-.9,.8,0),prim(G.cyl,toon('#b58fa8'),.08,1.6,.08,.9,.8,0));\n  adoptBoard.add(prim(G.box,toon('#ffffff'),2.3,1.2,.14,0,1.7,0));\n  adoptBoard.add(prim(G.box,toon('#b79ce8'),2.4,.24,.2,0,2.36,0));",
  "{const pw=REAL.mat('#5e4632','wood',{scale:2,local:true});adoptBoard.add(prim(G.cyl,pw,.07,1.6,.07,-.9,.8,0),prim(G.cyl,pw,.07,1.6,.07,.9,.8,0))}\n  adoptBoard.add(prim(G.box,REAL.mat('#e3dccd','wood',{scale:1.2,local:true}),2.3,1.2,.1,0,1.7,0));\n  adoptBoard.add(prim(G.box,REAL.mat('#3f5a4c','wood',{scale:1.2,local:true}),2.42,.2,.22,0,2.36,0));")
R("const at=sprite(labelTex('🐾 Pet Pals',{bg:null,size:52}),.42,true);","const at=sprite(labelTex('PET PALS',{bg:null,fg:'#2b2622',size:52}),.36,true);")
R("for(let i=0;i<3;i++)pp.add(ball(toon(['#ff9ec7','#8fd9a8','#ffe37a'][i]),.12,.12,.04,-.5+i*.5,0,0));",
  "for(let i=0;i<3;i++)pp.add(prim(G.box,REAL.mat(['#cfc6b4','#d9d2c2','#c8bfae'][i],'fabric',{scale:3,local:true}),.42,.32,.02,-.62+i*.62,-.02,0));")
R("arrow.add(prim(G.cone,toon('#ff8fb8'),","arrow.add(prim(G.cone,REAL.mat('#ffcf4a',null,{emissive:'#7a4d00',rough:.4}),")
R("addBox(-4,0,12,1.8,.6,1.8,T.plat[0],'#ffffff');addBox(-1.6,0,13.4,1.6,1.3,1.6,T.plat[1],'#ffffff');addBox(1,0,13,1.6,2.1,1.6,T.plat[0],'#ffffff');\n  addBox(0,0,14.8,2.2,3,2.2,T.plat[2],T.plat[1]);",
  "rockBox(-4,0,12,1.8,.6,1.8,'#a39b8c',2);rockBox(-1.6,0,13.4,1.6,1.3,1.6,'#958d80',5);rockBox(1,0,13,1.6,2.1,1.6,'#a39b8c',7);\n  addBox(0,0,14.8,2.2,3,2.2,'#8f877a','#9d9587','rock','rock',{scale:.7,rough:.92});")
R("for(let i=0;i<6;i++)clouds.push(addCloud(-40+i*16,14+i%3*3,-30+(i%2)*55));","for(let i=0;i<7;i++)clouds.push(addCloud(-150+i*45,38+i%3*8,(i%2?-1:1)*(110+i*7)));")
# ---------- course pilings + islets + cottages
R("function pillar(x,z,w,d,top,col){return addBox(x,-1.6,z,w,top+1.6,d,col,'#ffffff')}","function pillar(x,z,w,d,top,col){return addBox(x,-1.6,z,w,top+1.6,d,col,'#8a7458','wood','wood',{scale:.45,bump:1.3})}")
R("const C=['#ffd6e6','#d9c8ff','#bfe8c9','#fff2b8'];\n  pillar(27.4","const C=['#6a5642','#5f4d3b','#71604c','#665240'];\n  pillar(27.4")
R("const C=['#d9c8ff','#ffd6e6','#bfe8c9','#fff2b8'];\n  pillar(-27.2","const C=['#5f4d3b','#6a5642','#71604c','#665240'];\n  pillar(-27.2")
for fl in ["#ff8fb8","#8fd9a8"]:
    R(f"cpFlag{'2' if fl=='#8fd9a8' else ''}.add(prim(G.cyl,toon('#ffffff'),.05,1.6,.05,0,.8,0));const fl=prim(G.box,toon('{fl}'),",
      f"cpFlag{'2' if fl=='#8fd9a8' else ''}.add(prim(G.cyl,REAL.mat('#cfcac0',null,{{metal:.6,rough:.35}}),.04,1.6,.04,0,.8,0));const fl=prim(G.box,REAL.mat('{'#c4513a' if fl=='#ff8fb8' else '#3f7a5a'}','fabric',{{scale:3,local:true,side:THREE.DoubleSide}}),")
ISL="""world.add(mesh(new THREE.CylinderGeometry(ISLETX.r+.3,ISLETX.r+3,1.5,40),REAL.mat('#bca67e','sand',{scale:.35}),ISLETX.x,-.9,ISLETX.z,false));
  world.add(mesh(new THREE.CylinderGeometry(ISLETX.r-.4,ISLETX.r+.2,.2,40),REAL.mat('#6d8a47','grass',{scale:.35,bump:1.2}),ISLETX.x,-.1,ISLETX.z,false));
  for(let i=0;i<8;i++){const a=i*.8,rr=ISLETX.r-.3;const p=REAL.rock(['#9c968a','#867f73'][i%2],.3,.2,.28,i+60);p.position.set(ISLETX.x+Math.cos(a)*rr,-.08,ISLETX.z+Math.sin(a)*rr);world.add(p)}"""
for nm in ['ISLET','ISLET2']:
    R(f"world.add(mesh(new THREE.CylinderGeometry({nm}.r+.3,{nm}.r+1.4,1.5,32),toon(T.ground2),{nm}.x,-.9,{nm}.z,false));\n  world.add(mesh(new THREE.CylinderGeometry({nm}.r-.2,{nm}.r,.2,32),toon(T.ground),{nm}.x,-.1,{nm}.z,false));",ISL.replace('ISLETX',nm))
R("addBox(51.2,0,3.6,3,2.2,2.6,'#fff2b8','#ffffff');\n  const roof=prim(G.cone4,toon('#ff9ec7'),","addBox(51.2,0,3.6,3,2.2,2.6,'#e3d9c6','#5e4632','plaster','wood');\n  const roof=prim(G.cone4,REAL.mat('#8a4e36','terra',{scale:.7,side:THREE.DoubleSide}),")
R("deco(prim(G.box,toon('#b58fa8'),.8,1.3,.06,51.2,.65,2.27));","deco(prim(G.box,REAL.mat('#5e4632','wood',{scale:1.5,local:true}),.8,1.3,.06,51.2,.65,2.27));")
R("const sg=sprite(labelTex(\"🐰 Clover's\"),.4,true);","const sg=sprite(labelTex(\"CLOVER'S\"),.36,true);")
R("deco(mesh(new THREE.CylinderGeometry(1.4,1.4,.04,4),toon('#ff9ec7'),-15,.04,7,false)).rotation.y=Math.PI/4;\n  deco(mesh(new THREE.CylinderGeometry(.9,.9,.05,4),toon('#ffffff'),-15,.05,7,false)).rotation.y=0;\n  addBox(-16.2,0,6.4,.7,.5,.5,'#c98a5c','#e9b98a');",
  "deco(mesh(new THREE.CylinderGeometry(1.4,1.4,.04,4),REAL.mat('#8e3a30','fabric',{scale:1.4}),-15,.04,7,false)).rotation.y=Math.PI/4;\n  deco(mesh(new THREE.CylinderGeometry(.9,.9,.05,4),REAL.mat('#e3dccd','fabric',{scale:1.4}),-15,.05,7,false)).rotation.y=0;\n  addBox(-16.2,0,6.4,.7,.5,.5,'#8a6440','#9a7450');")
R("const ms=sprite(labelTex(\"🦊 Maple's picnic\"),.36,true);","const ms=sprite(labelTex(\"Maple's picnic\"),.32,true);")
R("addBox(-51.5,0,-3.8,2.2,1.6,2.2,'#fff6ec','#ffffff');\n  const cap=mesh(new THREE.SphereGeometry(1.8,20,12,0,Math.PI*2,0,Math.PI/2),toon('#ff7b8f'),",
  "addBox(-51.5,0,-3.8,2.2,1.6,2.2,'#ddd3c0','#ddd3c0','plaster');\n  const cap=mesh(new THREE.SphereGeometry(1.8,32,16,0,Math.PI*2,0,Math.PI/2),REAL.mat('#9a4430','plaster',{scale:.8,rough:.6}),")
R("world.add(ball(flat('#ffffff'),.22,.12,.22,-51.5+Math.cos(a)*1.1,2.7,-3.8+Math.sin(a)*1.1))","world.add(ball(REAL.mat('#e6dccb','plaster',{scale:3}),.2,.07,.2,-51.5+Math.cos(a)*1.1,2.78,-3.8+Math.sin(a)*1.1))")
R("deco(prim(G.box,toon('#b58fa8'),.7,1.1,.06,-50.38,.55,-3.8)).rotation.y=Math.PI/2;","deco(prim(G.box,REAL.mat('#5e4632','wood',{scale:1.5,local:true}),.7,1.1,.06,-50.38,.55,-3.8)).rotation.y=Math.PI/2;")
R("const js=sprite(labelTex(\"🦔 Juniper's\"),.4,true);","const js=sprite(labelTex(\"JUNIPER'S\"),.36,true);")
# ---------- furniture (full rewrite, same layout)
a=s.index("function buildFurniture(){");b=s.index("  shelfG=new THREE.Group();world.add(shelfG);rebuildShelf();\n}",a)
R(s[a:b],"""function buildFurniture(){
  const F=(c,k,o)=>REAL.mat(c,k,Object.assign({scale:1.2,local:true},o||{}));
  // living room
  addBox(-6.5,0,1.8,3,.75,1.1,'#4c5967','#5a6878','fabric');           // couch seat
  addBox(-6.5,0,2.55,3,1.4,.4,'#46525f','#5a6878','fabric');           // couch back
  for(const sx of[-1,1])addBox(-6.5+sx*1.45,0,1.95,.25,.95,1.3,'#46525f','#5a6878','fabric');
  for(const sx of[-1,1])deco(prim(G.box,F('#b08a3e','fabric',{scale:3}),.5,.42,.14,-6.5+sx*.8,1.05,2.25)).rotation.x=-.2;
  deco(mesh(new THREE.CylinderGeometry(1.5,1.5,.03,40),REAL.mat('#9a4f38','fabric',{scale:1.1}),-5,.07,-.2,false));  // rug
  addBox(-4.8,0,-.4,1.4,.45,.9,'#5e4130','#6e4e38');          // coffee table
  addBox(-8.4,0,-1,1,2.2,1.6,'#5a4232','#664c3a');            // bookshelf
  for(let i=0;i<8;i++)deco(prim(G.box,F(['#7a3b34','#3f5e52','#b08a3e','#3d5672','#6b4a5a','#8a8070'][i%6],'fabric',{scale:4}),.36,.42+(i%3)*.06,.07,-7.85,.82+((i/4)|0)*.7+(i%3)*.03,-1.55+(i%4)*.3));
  deco(prim(G.cyl,REAL.mat('#2a2826',null,{metal:.7,rough:.4}),.03,1.8,.03,-1,.9,3.3));deco(prim(G.cyl,REAL.mat('#2a2826',null,{metal:.7,rough:.4}),.22,.04,.22,-1,.02,3.3));
  deco(prim(G.cyl,REAL.mat('#e8dcc4','fabric',{scale:3,emissive:'#3a2a10',side:THREE.DoubleSide}),.32,.42,.32,-1,1.95,3.3));  // lamp
  // kitchen
  addBox(4.5,0,3.3,8.4,1,.9,'#d8d1c4','#4e5052','plaster','rock');    // counter, stone top
  for(let i=0;i<7;i++)deco(prim(G.box,REAL.mat('#2a2826',null,{metal:.8,rough:.3}),.3,.03,.03,1.1+i*1.15,.82,2.83));
  addBox(8.3,0,1,1,2.3,1.2,'#cfd2d3','#cfd2d3','metal','metal',{rough:.3,metal:.5}); // fridge
  deco(prim(G.box,REAL.mat('#2a2826',null,{metal:.8,rough:.3}),.04,.6,.04,7.77,1.5,1.3));
  addBox(4,0,.3,1.8,.85,1.8,'#7d5a3c','#8a6644');             // table
  for(const[x,z]of[[2.6,.3],[5.4,.3],[4,-1.2]])addBox(x,0,z,.6,.5,.6,'#5e4130','#7a3b34','wood','fabric');
  deco(prim(G.cyl,REAL.mat('#c99657','sand',{scale:4,local:true}),.3,.06,.3,4,.89,.3));deco(prim(G.cyl,REAL.mat('#a8402c',null,{rough:.6}),.26,.02,.26,4,.93,.3)); // pizza
  // pet room
  for(const[x,z,c]of[[-8,-7,'#7a3b34'],[-5.8,-7,'#3f5e52'],[-3.6,-7,'#8a7350']]){deco(mesh(new THREE.CylinderGeometry(.8,.72,.3,28),REAL.mat(c,'fabric',{scale:2}),x,.15,z));deco(mesh(new THREE.CylinderGeometry(.62,.62,.1,28),REAL.mat('#e3dccd','fur',{scale:3}),x,.3,z,false));spots.push({type:'bed',p:new THREE.Vector3(x,.32,z)})}
  addBox(-1.2,0,-6.8,.5,1.8,.5,'#b89c70','#5a6878','fabric','fabric',{scale:4,bump:1.6});    // scratching post (sisal)
  addBox(-2,0,-5.6,1.4,.9,1,'#5a6878','#66778a','fabric');              // cat tower step
  deco(prim(G.cyl,REAL.mat('#5a4636','bark',{scale:2,local:true}),.05,2.2,.05,-8.2,1.1,-3.2));const perch=prim(G.cyl,REAL.mat('#5a4636','bark',{scale:2,local:true}),.045,1.4,.045,-8.2,2.0,-3.2);perch.rotation.z=Math.PI/2;deco(perch); // bird perch
  for(let i=0;i<3;i++){deco(mesh(new THREE.CylinderGeometry(.28,.22,.14,24),REAL.mat(['#3d5672','#3f5e52','#9c5a3c'][i],null,{rough:.35}),-6.5+i*.8,.07,-3));}
  spots.push({type:'bowl',p:new THREE.Vector3(-5.7,0,-3)});
  // pizza café
  addBox(2.6,0,-7.3,3,1,.9,'#d8d1c4','#6e4e38','plaster','wood');      // counter
  addBox(.75,0,-7.2,1.1,1.6,1.1,'#94523a','#7a4630','terra');           // brick oven
  deco(ball(flat('#ff9a3c'),.3,.2,.05,.75,.75,-6.62));
  deco(prim(G.cyl,REAL.mat('#c99657','sand',{scale:4,local:true}),.4,.06,.4,2.6,1.03,-7.3));deco(prim(G.cyl,REAL.mat('#a8402c',null,{rough:.6}),.34,.02,.34,2.6,1.07,-7.3));
  for(const[x,z]of[[1.2,-3.6],[3.4,-3.6]]){addBox(x,0,z,.9,.75,.9,'#5e4130','#6e4e38')}
  const mb=sprite(labelTex('Pizza counter'),.3,true);mb.position.set(2.6,2,-7.7);world.add(mb);
  // printer room
  addBox(6.75,0,-7.35,2.2,1,1,'#3a3d40','#2c2f33','metal','metal',{rough:.5});
  const PM=REAL.mat('#2c2f33',null,{metal:.6,rough:.4});
  for(const x of[5.8,7.7])deco(prim(G.box,PM,.1,1.3,.1,x,1.65,-7.35));
  deco(prim(G.box,PM,2.1,.12,.3,6.75,2.3,-7.35));
  deco(prim(G.box,REAL.mat('#b8bcc0',null,{metal:.8,rough:.3}),.22,.28,.22,6.75,2.05,-7.35));
  deco(prim(G.cyl,REAL.mat('#6f8f9c',null,{rough:.4}),.2,.3,.2,5.3,1.25,-7.6)).rotation.x=Math.PI/2;
  deco(mesh(new THREE.CylinderGeometry(1.2,1.2,.03,40),REAL.mat('#3d5672','fabric',{scale:1.1}),6.6,.07,-4.8,false));
  // display shelf on right wall
  addBox(8.5,0,-4.8,.7,.1,4.4,'#6e4e38');
  for(const y of[.8,1.5])deco(prim(G.box,REAL.mat('#7d5a3c','wood',{scale:.8}),.62,.06,4.4,8.52,y,-4.8));
  deco(prim(G.box,REAL.mat('#5e4632','wood',{scale:.8}),.06,2.1,4.4,8.86,1.05,-4.8));
  colliders.push({min:new THREE.Vector3(8.1,0,-7.05),max:new THREE.Vector3(8.95,2,-2.55)});
  const ps=sprite(labelTex('3D printer'),.3,true);ps.position.set(6.75,2.75,-7.7);world.add(ps);
  // gifted-toy corner in the pet room
  deco(mesh(new THREE.CylinderGeometry(1.1,1.1,.03,32),REAL.mat('#8a7350','fabric',{scale:1.1}),-7.2,.07,-5,false));
""")
# ---------- prints read as single-colour PLA
R("g.traverse(o=>{if(o.isMesh&&o.material.isMeshToonMaterial)o.material=toon(pr.c)});","g.traverse(o=>{if(o.isMesh)o.material=REAL.mat(pr.c,null,{rough:.5})});")
# ---------- pets: proportions, fur, eyes
R("function petFace(head,r,z,eyeY,sp){ // cute eyes\n  const dk=flat('#1d1430'),wh=flat('#ffffff');",
  "function petFace(head,r,z,eyeY,sp){ // natural eyes: smaller, glossy\n  const dk=REAL.mat('#14110f',null,{rough:.15}),wh=flat('#ffffff');r*=.8;")
R("const fur=toon(d.c),belly=toon(d.c2),pink=flat('#ffb3c7');","const FUR=c=>REAL.mat(c,'fur',{scale:5,local:true,bump:.5});const fur=FUR(d.c),belly=FUR(d.c2),pink=REAL.mat('#c98f8f',null,{rough:.5});")
R("body.add(ball(fur,.42,.36,.62,0,.62,0));\n  body.add(ball(belly,.3,.24,.42,0,.52,.12));",
  "const BW=big?.36:.31;body.add(ball(fur,BW,BW,.66,0,.64,0));\n  body.add(ball(belly,BW*.74,.2,.44,0,.55,.08));")
R("if(d.stripes){for(let i=0;i<3;i++){const s=prim(G.box,toon(d.stripes),.86,.08,.12,0,.86,-.25+i*.22);s.rotation.x=0;body.add(s)}}",
  "if(d.stripes){const sm=FUR(d.stripes);for(let i=0;i<5;i++){const z=-.4+i*.18,k=Math.sqrt(1-(z/.66)**2)*BW+.012;const s=ball(sm,k,k,.035,0,.64,z);s.scale.y=k*.98;body.add(s)}}")
R("if(d.spots){for(let i=0;i<9;i++){const a=i*2.1;body.add(ball(toon(d.spots),.07,.05,.07,Math.cos(a)*.36,.72+Math.sin(i)*.1,-.35+i*.08))}}",
  "if(d.spots){const sm=FUR(d.spots);for(let i=0;i<18;i++){const th=i*2.399,ph=.35+((i*.618)%1)*1.0,z=-.5+((i*.37)%1)*.95;const k=Math.sqrt(1-(z/.66)**2)*BW;body.add(ball(sm,.055,.03,.06,Math.sin(ph)*Math.cos(th)*k*.98,.64+Math.cos(ph)*k*.98,z))}}")
R("const l=new THREE.Group();l.position.set(x,.4,z);l.add(prim(G.cyl,fur,.1,.4,.1,0,-.2,0));l.add(ball(belly,.12,.08,.14,0,-.38,.03));",
  "const l=new THREE.Group();l.position.set(x*.78*(BW/.31),.5,z*1.22);l.add(prim(G.cyl,fur,big?.1:.085,.5,big?.1:.085,0,-.25,0));l.add(ball(big?fur:belly,big?.11:.095,.055,big?.14:.12,0,-.5,.04));")
R("const head=new THREE.Group();head.position.set(0,1.0,.5);body.add(head);P.head=head;\n  const hr=big?1.15:1;",
  "const head=new THREE.Group();head.position.set(0,.98,.64);body.add(head);P.head=head;\n  const hr=big?.82:.66;")
R("head.add(ball(belly,.2*hr,.14*hr,.12*hr,0,-.1*hr,.27*hr));","head.add(ball(belly,.2*hr,.15*hr,.16*hr,0,-.1*hr,.27*hr));")
R("petFace(head,hr,.31,.06,.15);","petFace(head,hr*.8,.38,.08,.17);")
R("const earM=toon(d.ear||d.c);","const earM=FUR(d.ear||d.c);")
R("if(d.mane){const mm=toon(d.mane);for(let i=0;i<12;i++){const a=i/12*Math.PI*2;head.add(ball(mm,.17,.17,.12,Math.cos(a)*.42,Math.sin(a)*.4,-.1))}}",
  "if(d.mane){const mm=REAL.mat(d.mane,'fur',{scale:4,local:true,bump:1.2});head.add(ball(mm,.5*hr,.5*hr,.36*hr,0,-.04*hr,-.1*hr));body.add(ball(mm,.3,.32,.26,0,.82,.46))}")
R("if(d.stripes&&big){for(const s of[-1,1])head.add(prim(G.box,toon(d.stripes),.05,.18,.05,.3*s,.05,.15))}",
  "if(d.stripes&&big){for(const s of[-1,1])for(let i=0;i<2;i++){const st=ball(FUR(d.stripes),.03,.11*hr,.03,.3*s*hr,(.06-i*.12)*hr,.12*hr);st.rotation.z=.5*s;head.add(st)}}")
R("for(const s of[-1,1])for(let i=0;i<2;i++){const w=prim(G.cyl,flat('#ffffff'),.006,.22,.006,.2*s,-.08-i*.05,.33*hr);",
  "for(const s of[-1,1])for(let i=0;i<2;i++){const w=prim(G.cyl,flat('#e8e4dc'),.004,.22,.004,.2*s*hr/.66*.62,-.08*hr-i*.04,.33*hr);")
R("const tail=new THREE.Group();tail.position.set(0,.75,-.55);","const tail=new THREE.Group();tail.position.set(0,.76,-.62);")
R("const tm=prim(G.caps,toon(d.stripes&&!big?d.stripes:d.c),.07,.28,.07,0,.3,-.08);tm.rotation.x=-.4;","const tm=prim(G.caps,FUR(d.c),big?.06:.045,.42,big?.06:.045,0,.38,-.12);tm.rotation.x=-.5;")
R("if(d.mane)tail.add(ball(toon(d.mane),.1,.1,.1,0,.62,-.2));","if(d.mane)tail.add(ball(REAL.mat(d.mane,'fur',{scale:4,local:true}),.07,.1,.07,0,.78,-.32));")
# birds: feather texture, slimmer
R("const fM=toon(d.c),bM=toon(d.c2),beakM=toon(d.beak||'#f6a04d'),legM=toon('#f0a35a');",
  "const FE=c=>REAL.mat(c,'fur',{scale:7,local:true,bump:.3,rough:.7});const fM=FE(d.c),bM=FE(d.c2),beakM=REAL.mat(d.beak||'#d9a36a',null,{rough:.35}),legM=REAL.mat('#b88a6a',null,{rough:.6});")
R("body.add(ball(fM,.32,.34,.42,0,.6,0));body.add(ball(bM,.24,.26,.22,0,.55,.2));","body.add(ball(fM,.27,.32,.42,0,.62,0));body.add(ball(bM,.2,.25,.2,0,.57,.2));")
R("w.add(ball(toon(d.wing||d.c),.08,.2,.3,.03*s,-.08,-.04));","w.add(ball(FE(d.wing||d.c),.06,.2,.32,.0*s,-.08,-.06));")
R("w.position.set(.3*s,.72,0);","w.position.set(.25*s,.72,0);")
R("f.add(prim(G.box,toon('#2fa86a'),.12,1.1,.03,0,.6,0));f.add(ball(toon(d.c2),.12,.14,.03,0,1.15,0));f.add(ball(flat('#2a3f9a'),.06,.07,.035,0,1.15,.01))",
  "f.add(prim(G.box,FE('#3d6a4a'),.1,1.1,.02,0,.6,0));f.add(ball(FE('#3c9484'),.12,.14,.025,0,1.15,0));f.add(ball(REAL.mat('#1d2f6e',null,{rough:.3}),.06,.07,.03,0,1.15,.01))")
R("else{const t=prim(G.box,toon(d.wing||d.c),.18,.06,.38,0,.52,-.45);","else{const t=prim(G.box,FE(d.wing||d.c),.16,.04,.42,0,.52,-.45);")
R("head.add(ball(toon(d.c2),.03,.03,.03,i*.05,.3,-.02))","head.add(ball(FE(d.c2),.03,.03,.03,i*.05,.3,-.02))")
R("head.add(ball(flat('#ffd23f'),.1,.1,.04,.15*s,0,.34));head.add(ball(flat('#1d1430'),.06,.07,.03,.15*s,0,.37));",
  "head.add(ball(REAL.mat('#d9a23a',null,{rough:.2}),.08,.08,.04,.15*s,0,.34));head.add(ball(REAL.mat('#111',null,{rough:.1}),.05,.06,.03,.15*s,0,.37));")
# bunny + critters muted & furred
R("function makeBunny(){const bunny=new THREE.Group();const bw=toon('#fff8f0'),bp=flat('#ffb3c7');\n  bunny.add(ball(bw,.42,.4,.38,0,.45,0));bunny.add(ball(toon('#ffe3ee'),.26,.24,.1,0,.42,.3));",
  "function makeBunny(){const bunny=new THREE.Group();const bw=REAL.mat('#e9e3d8','fur',{scale:5,local:true,bump:.5}),bp=REAL.mat('#c99a98',null,{rough:.5});\n  bunny.add(ball(bw,.36,.38,.4,0,.42,0));bunny.add(ball(REAL.mat('#f2eee6','fur',{scale:5,local:true}),.22,.22,.1,0,.4,.3));")
R("bunny.add(ball(toon('#ff8fb8'),.14,.06,.08,.18,1.32,.05));","bunny.add(ball(REAL.mat('#7a3b4a','fabric',{scale:4,local:true}),.12,.05,.07,.18,1.32,.05));")
R("if(kind==='duck'){const y=toon('#ffe066'),o=toon('#ffa94d');","const CF=c=>REAL.mat(c,'fur',{scale:6,local:true,bump:.4});\n  if(kind==='duck'){const y=CF('#e3cb5a'),o=REAL.mat('#d68a3a',null,{rough:.4});")
R("for(const s of[-1,1])g.add(ball(toon('#ffd23f'),.06,.16,.22,.28*s,.3,0));}","for(const s of[-1,1])g.add(ball(CF('#d4b84a'),.05,.15,.22,.27*s,.3,0));}")
R("if(kind==='fox'){const f=toon('#ff8a3d'),w=toon('#fff6ec'),dk=toon('#5a3a2e');","if(kind==='fox'){const f=CF('#c4622c'),w=CF('#efe6d6'),dk=CF('#3a2a22');")
R("g.add(ball(toon('#8fd9a8'),.3,.06,.08,0,.72,.22));}","g.add(ball(REAL.mat('#3f6a52','fabric',{scale:4,local:true}),.3,.06,.08,0,.72,.22));}")
R("if(kind==='hog'){const b=toon('#a8784f'),fc=toon('#ffe3c7');","if(kind==='hog'){const b=CF('#8a6444'),fc=CF('#e3cfb4');")
R("const sp=toon('#7a5236');","const sp=REAL.mat('#5a3e2a',null,{rough:.7});")
R("h.add(ball(toon('#3a2a30'),.035,.03,.03,0,-.03,.3));","h.add(ball(REAL.mat('#241a1a',null,{rough:.3}),.035,.03,.03,0,-.03,.3));")
R("g.add(ball(toon('#ff9ec7'),.12,.07,.08,.12,.72,.08));}","g.add(ball(REAL.mat('#7a3b4a','fabric',{scale:4,local:true}),.11,.06,.07,.12,.72,.08));}")
# pizza box + bowl
R("carryBox.add(prim(G.box,toon('#fff4e0'),.62,.12,.62,0,0,0));carryBox.add(prim(G.box,toon('#ff8fb8'),.64,.02,.64,0,.07,0));",
  "carryBox.add(prim(G.box,REAL.mat('#c8ad86','fabric',{scale:3,local:true}),.62,.12,.62,0,0,0));carryBox.add(prim(G.box,REAL.mat('#9c3b30',null,{rough:.8}),.3,.005,.3,0,.062,0));")
open(P,'w').write(s);print('3d ok',len(s))
# ================= UI PASS =================
s=open(P).read()
HELP=r"""
/* ================= ICONS (S5b: clean line icons replace emoji; emoji stay as internal ids) ================= */
const EMRE=/(?:[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2190}-\u{21FF}\u{2300}-\u{23FF}][\u{FE0F}\u{200D}]*)+/gu;
const noEm=t=>String(t).replace(EMRE,'').replace(/[\u{FE0F}\u{200D}]/gu,'').replace(/\s{2,}/g,' ').replace(/\s+([!.,?])/g,'$1').trim();
const ICP={heart:'M12 20s-7-4.4-7-9.6A4 4 0 0 1 12 8a4 4 0 0 1 7 2.4C19 15.6 12 20 12 20z',
 star:'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z',
 paw:'M12 13.5c-2.8 0-5 2.4-5 4.4 0 1.4 1.1 2 2.3 2 1 0 1.8-.6 2.7-.6s1.7.6 2.7.6c1.2 0 2.3-.6 2.3-2 0-2-2.2-4.4-5-4.4z M4.9 10.5a1.6 2 0 1 0 3.2 0a1.6 2 0 1 0-3.2 0z M8.4 6.8a1.6 2 0 1 0 3.2 0a1.6 2 0 1 0-3.2 0z M12.4 6.8a1.6 2 0 1 0 3.2 0a1.6 2 0 1 0-3.2 0z M15.9 10.5a1.6 2 0 1 0 3.2 0a1.6 2 0 1 0-3.2 0z',
 bowl:'M3 12h18c0 4.4-4 7-9 7s-9-2.6-9-7z M8 12c0-2 1.8-3.5 4-3.5s4 1.5 4 3.5',
 fish:'M3 12c2.5-3.5 7.5-5 11.5-2.2L20 6.5v11l-5.5-3.3C10.5 17 5.5 15.5 3 12z M8 11.2v.01',
 seed:'M12 3c3.5 3.5 4.5 9 0 18-4.5-9-3.5-14.5 0-18z M12 7v10',
 yarn:'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16z M5.5 8.5c4 .5 8 3.5 10 10 M4.3 13c3.5-.5 7 1.5 8.8 6.5 M9 4.6c3.5 2 6.2 6 7 11.5',
 bell:'M6 16.5h12l-1.6-2.2V10a4.4 4.4 0 0 0-8.8 0v4.3z M10 19a2 2 0 0 0 4 0 M12 4v1.6',
 sparkle:'M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z M18.5 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z',
 moon:'M19.5 14.5A7.5 7.5 0 1 1 9.5 4.5a6 6 0 0 0 10 10z',
 bandage:'M4.6 15.4l10.8-10.8a3.3 3.3 0 0 1 4.7 4.7L9.3 20.1a3.3 3.3 0 0 1-4.7-4.7z M10 10l4 4',
 drop:'M12 3.5c3.3 4.2 5.2 7.3 5.2 10a5.2 5.2 0 0 1-10.4 0c0-2.7 1.9-5.8 5.2-10z',
 cross:'M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z',
 gift:'M4 10.5h16V20H4z M3 7h18v3.5H3z M12 7v13 M12 7C10.5 3.5 7 4 7.5 6.2 8 7 12 7 12 7z M12 7c1.5-3.5 5-3 4.5-.8C16 7 12 7 12 7z',
 pizza:'M12 21L3.5 6.2C9 3.3 15 3.3 20.5 6.2z M5.2 9.2c4.3-2 9.3-2 13.6 0 M10 11.5v.01 M14 13v.01 M12 16.5v.01',
 printer:'M7 9V3.5h10V9 M7 17.5H4.5V10h15v7.5H17 M7 14h10v6.5H7z',
 flame:'M12 3c.8 3.6 5 5.6 5 10.5a5 5 0 0 1-10 0c0-2.8 1.6-4.2 2.2-6.4 1.4 1.2 2.1 2.6 2.3 3.9.7-2.6.8-5.3.5-8z',
 box:'M3.5 8l8.5-4 8.5 4v8.5L12 20.5l-8.5-4z M3.5 8l8.5 4 8.5-4 M12 12v8.5',
 check:'M5 12.5l4.5 4.5L19 7.5', bulb:'M9.5 17.5h5 M10.2 20.5h3.6 M12 3.5a5.8 5.8 0 0 0-3.4 10.5v2h6.8v-2A5.8 5.8 0 0 0 12 3.5z',
 flag:'M5.5 21V4 M5.5 4.5h12l-2.5 4 2.5 4h-12', lock:'M6 11h12v9.5H6z M8.5 11V8a3.5 3.5 0 0 1 7 0v3'};
const EMI={'💖':'heart','💗':'heart','💕':'heart','⭐':'star','🐾':'paw','🍪':'bowl','🐟':'fish','🌻':'seed','🧶':'yarn','🔔':'bell','✨':'sparkle','💤':'moon','🤗':'heart','🩹':'bandage','🤧':'drop','💊':'cross','🎁':'gift','🍕':'pizza','🖨️':'printer','🖨':'printer','🔥':'flame','📦':'box','🎉':'check','💡':'bulb','🚩':'flag','🔒':'lock'};
const FILLED={heart:1,star:1,paw:1,drop:1};
const TOPI={'🍄':'<path d="M4 13a8 7 0 0 1 16 0z" fill="#c9b08e"/><path d="M10 13h4v6h-4z" fill="#e0d2b8"/>',
 '🫑':'<circle cx="12" cy="12" r="7" fill="none" stroke="#3f7a3a" stroke-width="3.2"/>',
 '🍍':'<path d="M5 8l14-2-2 12H7z" fill="#e3bd4a"/><path d="M7 10.5l10-1.2M7.4 14l9-.9" stroke="#c4962c" stroke-width="1.2"/>',
 '🫒':'<circle cx="12" cy="12" r="6.5" fill="none" stroke="#2a2a26" stroke-width="4"/>',
 '🍅':'<circle cx="12" cy="12" r="8" fill="#c8402e"/><circle cx="12" cy="12" r="5" fill="#e06a50"/><g fill="#f2d48a"><circle cx="9.5" cy="10.5" r="1"/><circle cx="14.5" cy="10.5" r="1"/><circle cx="12" cy="14.8" r="1"/></g>',
 '🌽':'<g fill="#e8c34a" stroke="#b88a28" stroke-width=".8"><rect x="4.5" y="6" width="6.5" height="5.5" rx="2.2"/><rect x="13" y="6" width="6.5" height="5.5" rx="2.2"/><rect x="8.8" y="13" width="6.5" height="5.5" rx="2.2"/></g>',
 '🥓':'<path d="M3 9c3-2 5 2 9 0s6-2 9 0v5c-3-2-5 2-9 0s-6-2-9 0z" fill="#a8443a"/><path d="M3 11.5c3-2 5 2 9 0s6-2 9 0" stroke="#efc9b0" stroke-width="1.5" fill="none"/>',
 '🍎':'<path d="M4 12a8 7 0 0 0 16 0z" fill="#efe0c0" stroke="#b8302a" stroke-width="2"/><circle cx="10" cy="14" r=".9" fill="#5a3a22"/><circle cx="14" cy="14" r=".9" fill="#5a3a22"/>'};
function ic(em,cls='ic'){if(TOPI[em])return `<svg class="${cls} topi" viewBox="0 0 24 24">${TOPI[em]}</svg>`;const k=EMI[em];if(!k)return '';const f=FILLED[k];
  return `<svg class="${cls}" viewBox="0 0 24 24" ${f?'fill="currentColor"':'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"'}><path d="${ICP[k]}"/></svg>`}
const icCache={};
function iconTex(em){if(icCache[em])return icCache[em];const k=EMI[em]||'heart';const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
  x.fillStyle='rgba(18,20,24,.78)';x.beginPath();x.arc(64,60,52,0,Math.PI*2);x.fill();x.beginPath();x.moveTo(40,100);x.lineTo(30,122);x.lineTo(60,108);x.fill();
  x.translate(64-38.4,60-38.4);x.scale(3.2,3.2);const p=new Path2D(ICP[k]);const col=k==='heart'?'#ff8a9a':k==='bandage'||k==='cross'||k==='drop'?'#9fd0ff':'#f3eee6';
  if(FILLED[k]){x.fillStyle=col;x.fill(p)}else{x.strokeStyle=col;x.lineWidth=1.9;x.lineCap=x.lineJoin='round';x.stroke(p)}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.userData={w:128,h:128};return icCache[em]=t}
/* 3D portrait thumbnails (pets, molds, friends) rendered once, cached as images */
const thumbCache={};let thumbR=null,thumbS=null,thumbC=null;
function thumb(key,build,o={}){if(thumbCache[key])return thumbCache[key];
  try{if(!thumbR){thumbR=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});thumbR.setSize(160,160,false);thumbR.toneMapping=renderer.toneMapping;thumbR.toneMappingExposure=renderer.toneMappingExposure;
      thumbS=new THREE.Scene();thumbS.add(new THREE.HemisphereLight(0xfff4e6,0x6a5a4a,1.6));const dl=new THREE.DirectionalLight(0xfff0d8,3);dl.position.set(2,3,4);thumbS.add(dl);thumbS.environment=scene.environment;thumbC=new THREE.PerspectiveCamera(26,1,.05,50)}
    const g=build();thumbS.add(g);g.rotation.y=o.yaw==null?.55:o.yaw;g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g),sz=b.getSize(new THREE.Vector3()),ct=b.getCenter(new THREE.Vector3());
    const d=Math.max(sz.x,sz.y,sz.z)*2.4;thumbC.position.set(ct.x,ct.y+sz.y*.18,ct.z+d);thumbC.lookAt(ct);thumbR.render(thumbS,thumbC);thumbCache[key]=thumbR.domElement.toDataURL('image/png');thumbS.remove(g);
  }catch(e){thumbCache[key]='data:image/gif;base64,R0lGODlhAQABAAAAACw='}return thumbCache[key]}
const petThumb=id=>thumb('p'+id,()=>makePetModel(RBY[id]).g);
const moldThumb=id=>thumb('m'+id,()=>makeFigure({m:id,c:'#cdbfa6',id:0}));
const custThumb=id=>thumb('c'+id,()=>id==='clover'?makeBunny():critter({pip:'duck',maple:'fox',juniper:'hog'}[id]));
const img=(src,cls='th')=>`<img class="${cls}" src="${src}" alt="">`;
"""
R("/* ================= LOOK OPTIONS ================= */",HELP+"\n/* ================= LOOK OPTIONS ================= */")
# toasts/hints strip emoji
R("let toastT;function toast(t){const el=$('toast');el.textContent=t;","let toastT;function toast(t){const el=$('toast');el.textContent=noEm(t);")
R("function setHint(t){$('hint').textContent=t||''}","function setHint(t){$('hint').textContent=noEm(t||'')}")
# action bar
R("""$('actName').textContent=c.name+' '+c.em;btns.innerHTML='<button class="ab wide" data-k="wave">👋 Say hi</button>'""","""$('actName').textContent=c.name;btns.innerHTML='<button class="ab wide" data-k="wave">Say hi</button>'""")
R("$('actName').textContent=data.name+(best.napping>0?' 💤':'');","$('actName').textContent=data.name+(best.napping>0?' · napping':'');")
R("h+=`<button class=\"ab help\" data-k=\"help\">${data.sick==='ouchie'?'🩹':'💊'}<small>Help</small></button>`;","h+=`<button class=\"ab help\" data-k=\"help\">${ic(data.sick==='ouchie'?'🩹':'💊')}<small>Help</small></button>`;")
R("h+=`<button class=\"ab\" data-k=\"${a.k}\">${em}<small>${a.t}</small></button>`","h+=`<button class=\"ab\" data-k=\"${a.k}\">${ic(em)}<small>${a.t}</small></button>`")
R("if(gifts)h+='<button class=\"ab help\" data-k=\"gift\">🎁<small>Gift</small></button>';","if(gifts)h+='<button class=\"ab help\" data-k=\"gift\">'+ic('🎁')+'<small>Gift</small></button>';")
for a,b in [("🐾 Adopt a pet","Adopt a pet"),("🍕 Make a pizza","Make a pizza"),("🖨️ Print a toy","Print a toy")]: R(a,b)
# 3d float icons
R("floatSprite(labelTex('💗',{bg:null,size:64}),pos,.5,1.3);","floatSprite(iconTex('💖'),pos,.45,1.3);")
R("floatSprite(labelTex('🍕💖',{bg:null,size:64}),pos,.6,1.4);","floatSprite(iconTex('🍕'),pos,.55,1.4);")
R("floatSprite(labelTex('+'+n+' 💖',{bg:null,fg:'#e0457f',size:52})","floatSprite(labelTex('+'+n,{bg:null,fg:'#ff8a9a',size:56})")
# lists
s=s.replace("<div class=\"em\">${open?r.em:'❔'}</div>","<div class=\"em\">${open?img(petThumb(r.id)):ic('🔒')}</div>")
s=s.replace("Needs '+r.need+' 💖'","Needs '+r.need+' hearts'")
R("<div class=\"prow\"><div class=\"em\">${r.em}</div>","<div class=\"prow\"><div class=\"em\">${img(petThumb(r.id))}</div>")
R("'Ouchie paw 🩹':'Has the sniffles 🤧'","'Sore paw':'Has the sniffles'")
R("<div class=\"prow locked\"><div class=\"em\">❔</div><div class=\"nm\"><b>Next friend</b><span>at ${nu.need} 💖</span>","<div class=\"prow locked\"><div class=\"em\">${ic('🔒')}</div><div class=\"nm\"><b>Next friend</b><span>at ${nu.need} hearts</span>")
R("${def.em} ${def.t}<b>","${ic(def.em)} ${def.t}<b>")
s=s.replace("Each goal gives 5 💖.","Each goal gives 5 hearts.")
R("$('nameEmoji').textContent=r.em;","$('nameEmoji').innerHTML=img(petThumb(kind),'th big');")
R("$('ideaBtn').textContent='💡 More ideas'","$('ideaBtn').textContent='More ideas'")
s=s.replace("'💡 Need ideas?'","'Need ideas?'")
s=s.replace("No pets yet. Visit the 🐾 Pet Pals sign!","No pets yet. Visit the Pet Pals sign.")
# pizza
R("$('pzGo').textContent='🔥 Bake it!';","$('pzGo').textContent='Bake';")
R("`<button data-e=\"${em}\" aria-label=\"${nm}\">${em}</button>`","`<button data-e=\"${em}\" aria-label=\"${nm}\">${ic(em)}<small>${nm}</small></button>`")
R("`<button data-c=\"${c.id}\" class=\"${c===pz.cust?'on':''}\">${c.em} ${c.name}</button>`","`<button data-c=\"${c.id}\" class=\"${c===pz.cust?'on':''}\">${img(custThumb(c.id),'th sm')}${c.name}</button>`")
R("pz.cust.name+' wants: '+pz.order.map(o=>`<span class=\"${o.c>=o.n?'ok':''}\">${o.em}×${o.n}</span>`)","'<b>'+pz.cust.name+'</b> wants '+pz.order.map(o=>`<span class=\"${o.c>=o.n?'ok':''}\">${ic(o.em)}<i>${o.c}/${o.n}</i></span>`)")
R("toast(`That's enough ${em}!`)","toast(`That's enough ${(TOPS.find(t=>t[0]===em)||['',''])[1]}`)")
R("sp.className='tp';sp.textContent=em;","sp.className='tp';sp.innerHTML=ic(em);")
R("$('pzGo').textContent='📦 Box it up!';","$('pzGo').textContent='Box it up';")
# printer
R("`<button data-m=\"${m.id}\" aria-label=\"${m.n}\">${m.em}</button>`","`<button data-m=\"${m.id}\" aria-label=\"${m.n}\">${img(moldThumb(m.id))}</button>`")
R("pr.miss?'Wobbly but cute! 💕':'Perfect print! ✨';g.style.display='';g.textContent='🎉 Put it on the shelf';","pr.miss?'A little wobbly. Still a keeper.':'Perfect print';g.style.display='';g.textContent='Put it on the shelf';")
R("`Tap when the dot is in the green! Layer ${pr.layers+1} of 8`;g.style.display='';g.textContent='🖨️ Tap!';","`Tap when the dot is in the green. Layer ${pr.layers+1} of 8`;g.style.display='';g.textContent='Tap';")
R("g.textContent='Start printing!';","g.textContent='Start print';")
# HTML
for a,b in [('<div class="paws">🐾🐾🐾</div>','<div class="kicker">A home for cats and birds</div>'),
 ('<p>Your cozy home for cats and birds.</p>','<p>Adopt pets, look after them, run the pizza café and print toys.</p>'),
 ('id="playBtn">Play!<','id="playBtn">Play<'),("id=\"doneBtn\">Let's go!<","id=\"doneBtn\">Start<"),
 ('<em>💖</em><span id="hearts">','<em class="h">'+"__HEART__"+'</em><span id="hearts">'),
 ('<em>⭐</em><span id="stars">','<em>'+"__STAR__"+'</em><span id="stars">'),
 ('aria-label="My pets">🐾<span','aria-label="My pets">__PAW__<span'),
 ('<div class="newpet" id="nameEmoji">🐱</div>','<div class="newpet" id="nameEmoji"></div>'),
 ('<h2 id="nameTitle">Name your pet!</h2>','<h2 id="nameTitle">Name your pet</h2>'),
 ('>💡 Need ideas?<','>Need ideas?<'),(">That's the name!<",">Done<"),
 ('<h2>🍕 Pizza time!</h2>','<h2>Pizza café</h2>'),('>🔥 Bake it!<','>Bake<'),
 ('<h2>🖨️ 3D Printer</h2>','<h2>3D printer</h2>'),('>Start printing!<','>Start print<'),
 ('<p>Pick a new friend!</p>','<p>Pick a new pet.</p>')]:
    R(a,b)
SV=lambda k,f: f'<svg viewBox="0 0 24 24" width="22" height="22" '+('fill="currentColor"' if f else 'fill="none" stroke="currentColor" stroke-width="1.8"')+'><path d="'+re.search(k+r":'([^']*)'",HELP).group(1)+'"/></svg>'
s=s.replace('__HEART__',SV('heart',1)).replace('__STAR__',SV('star',1)).replace('__PAW__',SV('paw',1).replace('22','28'))
CSS='''
/* ===== S5b realism UI: warm, clean, grown-up ===== */
:root{--a:#c8674a;--b:#7fa58a;--ink:#1e1b18;--panel:rgba(24,21,19,.78);--card:#f6f2ec;--line:rgba(0,0,0,.08)}
html,body{font-family:"Segoe UI",system-ui,-apple-system,Roboto,"Helvetica Neue",sans-serif;background:#d8cfc2;letter-spacing:.005em}
.ic{width:26px;height:26px;vertical-align:middle;flex:none}
.big{border-radius:14px;box-shadow:none;font-weight:600;font-size:19px;letter-spacing:.02em}
.big:active{transform:scale(.97);box-shadow:none}
.big.alt{background:#2f3a36;color:#fff}
.big.ghost{background:rgba(0,0,0,.06);color:var(--ink)}
#title{background:linear-gradient(180deg,#2a2420 0%,#4a3a30 50%,#b89a78 100%);color:#f3efe6}
#title h1{color:#fff;font-weight:800;letter-spacing:-.01em;text-shadow:0 2px 24px rgba(0,0,0,.35)}
#title h1 span{color:#e8a27a}
#title p{opacity:.85;font-size:18px;max-width:34ch}
.kicker{text-transform:uppercase;letter-spacing:.32em;font-size:13px;font-weight:700;opacity:.7}
#title .big.ghost{background:rgba(255,255,255,.12);color:#fff}
.pill,.count,.icon,#hint,#act{background:var(--panel);color:#fff;box-shadow:0 4px 18px rgba(0,0,0,.18);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.count{border-radius:14px;font-size:20px;font-weight:600;padding:6px 14px 6px 10px}
.count em{display:grid;place-items:center;color:#f2c45a}
.count em.h{color:#ff8a9a}
.icon{border-radius:14px;width:54px;height:54px;display:grid;place-items:center}
.dot{border-color:#1e1b18;background:var(--a)}
#hint{border-radius:12px;font-size:17px;font-weight:500;top:78px}
#toast{background:rgba(24,21,19,.88);color:#fff;border-radius:12px;font-weight:600;font-size:19px;padding:12px 22px}
#jump{width:92px;height:92px;background:var(--a);color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.25);font-weight:600;letter-spacing:.04em;text-transform:uppercase;font-size:16px}
#jump.down{box-shadow:0 2px 8px rgba(0,0,0,.25)}
#stick{background:rgba(255,255,255,.14);border:2px solid rgba(255,255,255,.5)}
#act{border-radius:18px}
#actName{font-size:16px;font-weight:600;opacity:.9;letter-spacing:.02em}
.ab{background:rgba(255,255,255,.12);color:#fff;border-radius:12px;box-shadow:none;font-size:16px;font-weight:600;min-width:76px;height:68px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
.ab small{font-size:14px;margin:0;font-weight:600;opacity:.9}
.ab.wide{height:56px;font-size:17px;font-weight:600;flex-direction:row;padding:0 18px}
.ab.help{background:rgba(200,103,74,.55)}
.ab:active{transform:scale(.96);box-shadow:none}
.modal{background:rgba(14,12,10,.45);backdrop-filter:blur(3px)}
.card{background:var(--card);border-radius:20px;box-shadow:0 20px 60px rgba(0,0,0,.25);color:var(--ink)}
.card h2{font-size:24px;font-weight:700;letter-spacing:.01em}
.prow,.goal{background:#fff;border:1px solid var(--line);border-radius:14px}
.prow .em{width:64px;height:64px;display:grid;place-items:center;font-size:0;color:#8a8070}
.th{width:64px;height:64px;object-fit:contain;display:block}
.th.big{width:150px;height:150px;margin:0 auto}
.th.sm{width:34px;height:34px;display:inline-block;vertical-align:middle;margin:-6px 4px -6px -4px}
.newpet{font-size:0;line-height:0}
.prow .go{border-radius:10px}
.goal{font-size:16px;display:flex;align-items:center;gap:8px}
.goal .ic{color:var(--a)}
.goal.done{background:#eef2ec}
.meter{background:#ebe5dc}.meter i{background:var(--b)}
.seg button{border-radius:12px;background:rgba(0,0,0,.06)}
.seg button.on{background:#2f3a36;color:#fff}
#creator .panel{background:rgba(246,242,236,.96);border-radius:20px 20px 0 0}
#creator .pill{color:#fff}
.chip{border-radius:12px;box-shadow:none;border-width:3px;background:#fff}
.tab{border-radius:10px}.tab.on{background:#2f3a36;color:#fff}
#nameIn{border-radius:12px;border-width:2px}
.pz{background:#e9e1d4;border:3px dashed #cbbda6}
.pz .dough{background:radial-gradient(circle at 45% 40%,#e8c48c,#d9a964);box-shadow:inset 0 0 0 10px #c98f4e,inset 0 0 0 12px #b8783c}
.pz .sauce{background:radial-gradient(circle at 40% 40%,#c8462f,#a8352a)}
.pz .cheese{background:radial-gradient(circle at 30% 35%,#f4e2a8 0 18%,transparent 19%),radial-gradient(circle at 65% 60%,#f4e2a8 0 16%,transparent 17%),radial-gradient(circle at 40% 70%,#f0d890 0 14%,transparent 15%),radial-gradient(circle at 50% 45%,#eed48a,#e3c26c);opacity:.95}
.pz .tp .ic{width:30px;height:30px}
.pz.baked{filter:saturate(1.1) brightness(.92) sepia(.22)}
.order{background:#fff;border:1px solid var(--line);border-radius:14px;font-size:18px;font-weight:500}
.order span{display:inline-flex;align-items:center;gap:4px}
.order span i{font-style:normal;font-weight:700;font-size:16px}
.order span.ok{opacity:.45;text-decoration:none}
.tops button{height:66px;border-radius:12px;background:#fff;border:1px solid var(--line);box-shadow:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0}
.tops button .ic{width:32px;height:32px}
.tops button small{font-size:11px;font-weight:600;opacity:.65;letter-spacing:.02em}
.steps button{border-radius:12px;background:rgba(0,0,0,.06)}
.steps button.next{background:var(--a);box-shadow:none}
.steps button.done{background:#e3ebe0}
.bar{background:#e6ddd0}.bar i{background:linear-gradient(90deg,#d9a35a,#c8674a)}
.molds button{height:76px;border-radius:12px;background:#fff;border:1px solid var(--line);box-shadow:none;padding:4px}
.molds button img.th{width:100%;height:100%}
.molds button.on,.cols button.on{outline:4px solid var(--a);outline-offset:-1px}
.cols button{border-radius:12px;box-shadow:0 0 0 1px var(--line)}
.prView{background:linear-gradient(#2d3034,#1e2124);border:0;border-radius:16px}
.prView .bed{background:#55595e}
.prView .ly{box-shadow:inset 0 -2px 0 rgba(0,0,0,.18),inset 0 2px 0 rgba(255,255,255,.18);border-radius:4px}
.prView .nz{background:#b8bcc0}
.prTrack{background:#e6ddd0}.prTrack i{background:#a8c9a8}.prTrack b{background:#1e1b18}
.whoRow button{border-radius:12px;background:#fff;border:1px solid var(--line);display:inline-flex;align-items:center}
.whoRow button.on{background:#2f3a36;color:#fff}
#loading{background:#2a2420;color:#f3efe6;font-weight:500}
'''
s=s.replace('</style>',CSS+'</style>',1)
# leftover title/menu/adopt checks
open(P,'w').write(s);print('ui ok',len(s))
left=[l for l in s.split('\n') if re.search('[\U0001F300-\U0001FAFF]',l) and 'const EMI' not in l and 'const TOPI' not in l]
print('lines w/ emoji left:',len(left))
for l in left[:40]: print('  ',l.strip()[:150])
s=open(P).read()
s=re.sub(r" 💖(?=[`'\"])"," hearts",s)
open(P,'w').write(s);print('hearts ok')
s=open(P).read()
R("const FIL=[['#b8f0a8','light green'],['#c9b3f7','lavender'],['#ffb3d1','pink'],['#9fd6ff','sky blue'],['#fff08a','lemon'],['#ffc9a3','peach'],['#9ff0dc','mint'],['#ffffff','snow white']];",
  "const FIL=[['#6f9f5a','sage green'],['#7a6aa8','violet'],['#c8607a','rose'],['#4a7fb0','blue'],['#e0b83a','yellow'],['#d27a4a','orange'],['#3f8f86','teal'],['#ece8e0','white']];")
open(P,'w').write(s);print('fil ok')
