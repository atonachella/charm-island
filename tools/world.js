/* ================= R1 WORLD ENGINE (shared): zones + bridges/gates, characters, dialogue, quests,
   day/night + weather, collection book, map/travel, save v2. Lives in save.world (Erase clears it). Offline only. ================= */
const WORLD=(()=>{
const GAME=window.WG,D=WDATA[GAME],V3=THREE.Vector3,TAU=Math.PI*2;
const ZB={},NB={},IB={},QB={};D.zones.forEach(z=>ZB[z.id]=z);D.npcs.forEach(n=>NB[n.id]=n);D.items.forEach(i=>{IB[i.id]=i;if(!i.spot&&!i.m)i.m={s:'ticket',c:'#d9c79c'}});D.quests.forEach(q=>QB[q.id]=q);
const DAY_SEC=960; /* one game day = 16 real minutes */
let W=null,G=null,ready=false;
const myCols=[],gates=[],bridges=[],npcs=[],finds=[],lamps=[],glows=[];
const nE=t=>typeof noEm==='function'?noEm(t):String(t);
const S=k=>{try{sfx[k]&&sfx[k]()}catch(e){}};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const zc=z=>ZB[z].c,abs=(z,p)=>[zc(z)[0]+p[0],zc(z)[1]+p[1]];

/* ---------- save v2 ---------- */
function loadSave(){
  W=save.world;
  if(!W||W.v!==2){const old=W||{};W=save.world={v:2,fl:{},q:{},done:{},book:{},seen:{home:1},met:{},tod:.32,day:1,wx:'clear',wxK:-1,ch:1,track:null,chDone:{},mys:{}};
    Object.assign(W,old.v===2?old:{});}
  for(const k of ['fl','q','done','book','seen','met','chDone','mys','shiny','decor'])W[k]=W[k]||{};
  if(!W.r2){if(GAME==='purrch')for(const [a,b] of [['p5','p6'],['p4','p5'],['p3','p4']])for(const k of ['q','done'])if(W[k][a]){W[k][b]=W[k][a];delete W[k][a]}
    for(const id in W.q)W.q[id]={s:0};if(W.track&&!W.q[W.track])W.track=null;W.r2=1}
  save.sv=2;
}

/* ---------- small builders ---------- */
const M=(c,k,o)=>REAL.mat(c,k||null,o||{});
function box(w,h,d,m,x,y,z,par){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;(par||G).add(o);return o}
function cyl(rt,rb,h,m,x,y,z,seg,par){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||16),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;(par||G).add(o);return o}
function sph(r,m,x,y,z,par){const o=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),m);o.position.set(x,y,z);o.castShadow=true;(par||G).add(o);return o}
function col(x0,y0,z0,x1,y1,z1){const c={min:new V3(x0,y0,z0),max:new V3(x1,y1,z1),w:1};myCols.push(c);colliders.push(c);return c}
function solid(x,z,w,d,h,y=0){return col(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2)}
let lampMat=null,glowTex=null;
const LM=()=>lampMat||(lampMat=new THREE.MeshStandardMaterial({color:'#fff1c8',emissive:'#ffb347',emissiveIntensity:0,roughness:.4}));
function glowSprite(x,y,z,s,colr){if(!glowTex){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);glowTex=new THREE.CanvasTexture(c)}
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:colr||'#ffc870',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,fog:false}));sp.position.set(x,y,z);sp.scale.setScalar(s);G.add(sp);glows.push(sp);return sp}
function lamp(x,z,h=3.2){
  cyl(.07,.1,h,M('#2e2a27','metal',{metal:.7,rough:.45}),x,h/2,z,8);const b=sph(.22,LM(),x,h+.15,z);b.castShadow=false;
  cyl(.28,.12,.14,M('#2e2a27','metal',{metal:.7,rough:.45}),x,h+.38,z,8);glowSprite(x,h+.15,z,2.6);solid(x,z,.3,.3,h)}
function sign(x,z,text,par){const g=new THREE.Group();g.position.set(x,0,z);const w=M('#5e4632','wood',{scale:2,local:true});
  box(.12,1.6,.12,w,-.9,.8,0,g);box(.12,1.6,.12,w,.9,.8,0,g);box(2.4,.7,.1,M('#e3dccd','wood',{scale:1.2,local:true}),0,1.45,0,g);
  const t=sprite(labelTex(text,{bg:null,fg:'#2b2622',size:46}),.3,true);t.position.set(0,1.45,.08);g.add(t);(par||G).add(g);return g}
function label3(text,x,y,z,h=.42){const t=sprite(labelTex(text,{bg:'rgba(24,21,19,.78)',fg:'#fff',size:40}),h,true);t.position.set(x,y,z);G.add(t);return t}
function adopt(fn){const n=world.children.length,c0=colliders.length;fn();world.children.slice(n).forEach(o=>{world.remove(o);G.add(o)});colliders.slice(c0).forEach(c=>myCols.push(c))}
function tree(x,z,s,big){if(typeof addTree==='function')return adopt(()=>addTree(x,z,s*(big?1.5:1)));
  cyl(.25*s,.35*s,3*s,M('#6b4e36','bark'),x,1.5*s,z);sph(1.6*s,M('#5d7a3e','grass'),x,3.6*s,z);solid(x,z,.6*s,.6*s,3*s)}
function palm(x,z,s){if(typeof addPalm==='function')return adopt(()=>addPalm(x,z,s));
  const p=REAL.palm({s});p.position.set(x,0,z);G.add(p);solid(x,z,.5,.5,3)}
function rockB(x,z,w,h,seed){solid(x,z,w,w,h);const r=REAL.rock(RKP()[seed%3],w*.62,h*.82,w*.62,seed);r.position.set(x,h*.1,z);G.add(r)}

/* ---------- R2 prop kit: real storefronts, street + beach furniture, lagoon water ---------- */
let winMat=null,cauTex=null;const anims=[];
const WM=()=>winMat||(winMat=new THREE.MeshStandardMaterial({color:'#5d7480',emissive:'#ffb866',emissiveIntensity:0,roughness:.12,metalness:.25}));
function stripeTex(a,b){const c=document.createElement('canvas');c.width=64;c.height=8;const g=c.getContext('2d');for(let i=0;i<8;i++){g.fillStyle=i%2?b:a;g.fillRect(i*8,0,8,8)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;return t}
const FACE={s:0,e:Math.PI/2,n:Math.PI,w:-Math.PI/2};
function plate(text,fg,h,par,x,y,z,maxW){const tx=labelTex(text,{bg:null,fg,size:44});let w=h*tx.userData.w/tx.userData.h;if(maxW&&w>maxW){h*=maxW/w;w=maxW}const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));m.position.set(x,y,z);par.add(m);return m}
function grp(x,z,rot){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot||0;G.add(g);return g}
function solidR(x,z,w,d,h,rot,y=0){const sw=Math.abs(Math.sin(rot||0))>.7;return sw?solid(x,z,d,w,h,y):solid(x,z,w,d,h,y)}
function shop(x,z,w,d,h,wall,trim,awn,lab,face){const r=FACE[face||'s'],g=grp(x,z,r);const wm=M(wall,'plaster',{scale:.45,bump:.8}),tm=M(trim,'wood',{scale:1,local:true}),st=M('#8d877c','rock',{scale:.5});
  box(w,h,d,wm,0,h/2,0,g);box(w+.12,.55,d+.12,st,0,.27,0,g);box(w+.3,.28,d+.3,M('#d8d0c0','plaster',{scale:.4}),0,h+.14,0,g);box(w+.1,.5,d+.1,wm,0,h+.53,0,g);
  const fz=d/2+.02;box(1.5,2.5,.14,tm,0,1.25,fz,g);box(1.2,2.25,.06,M('#3b2c22','wood',{scale:1,local:true}),0,1.15,fz+.05,g);
  const knob=sph(.05,M('#c9a24a','metal',{metal:.9,rough:.3}),.42,1.15,fz+.1,g);knob.castShadow=false;
  for(const s of [-1,1]){const wx=s*(w/2-1.55);if(w<5)continue;box(2.2,1.9,.12,tm,wx,1.75,fz,g);box(1.95,1.65,.06,WM(),wx,1.75,fz+.05,g);box(2.4,.12,.4,tm,wx,.78,fz+.15,g);
    for(let i=0;i<3;i++)sph(.12,M(['#c8674a','#e0b450','#8fae6a'][i],null,{rough:.7}),wx-.6+i*.6,.95,fz+.2,g)}
  for(const s of [-1,1])box(.18,.6,.18,tm,s*(w/2-.15),h-.2,fz,g);
  if(awn){const aw=new THREE.Mesh(new THREE.BoxGeometry(w-.6,.06,1.5),new THREE.MeshStandardMaterial({map:stripeTex(awn,'#efe6d6'),roughness:.9}));aw.material.map.repeat.set((w-.6)/1.2,1);aw.position.set(0,2.95,fz+.7);aw.rotation.x=.32;aw.castShadow=true;g.add(aw);
    const fr=new THREE.Mesh(new THREE.BoxGeometry(w-.6,.22,.04),aw.material);fr.position.set(0,2.62,fz+1.42);g.add(fr)}
  if(lab){const bd=box(Math.min(w-1,4.4),.7,.12,M('#2b2622','wood',{scale:1,local:true}),0,h-.7,fz+.08,g);plate(lab,'#f2e6cc',.42,g,0,h-.7,fz+.15,Math.min(w-1,4.4)-.3)}
  shopBack(g,w,d,h,tm,awn,trim,lab);solidR(x,z,w,d,h,r)}
function bench(x,z,rot){const g=grp(x,z,rot),wd=M('#7a5a3e','wood',{scale:1,local:true}),mt=M('#2e2a27','metal',{metal:.6,rough:.5});
  for(let i=0;i<3;i++)box(1.8,.06,.14,wd,0,.48,-.18+i*.17,g);for(let i=0;i<2;i++)box(1.8,.14,.05,wd,0,.72+i*.2,.27,g);for(const s of [-.75,.75]){box(.07,.48,.5,mt,s,.24,0,g);box(.07,.5,.06,mt,s,.75,.26,g)}solidR(x,z,1.8,.6,.55,rot)}
function planter(x,z,w,d){const g=grp(x,z,0);box(w,.55,d,M('#6e5236','wood',{scale:1,local:true}),0,.27,0,g);box(w-.15,.05,d-.15,M('#4a3a2a','grass',{scale:.5}),0,.53,0,g);
  const n=Math.round(w*d*3);for(let i=0;i<n;i++){const px=(hash(i*3+x*7|0)-.5)*(w-.4),pz=(hash(i*5+z*3|0)-.5)*(d-.4);sph(.1+hash(i)*.08,M(i%3?'#5d7a3e':['#c8674a','#e7c75a','#b78bc0','#e6e0d6'][i%4],'grass',{scale:.4}),px,.62+hash(i*11)*.12,pz,g)}solid(x,z,w,d,.55)}
function ctable(x,z,c){const g=grp(x,z,0),mt=M('#2e2a27','metal',{metal:.6,rough:.45});cyl(.45,.45,.05,M('#e2dccf','plaster',{scale:.5}),0,.76,0,20,g);cyl(.04,.04,.74,mt,0,.38,0,8,g);cyl(.25,.28,.04,mt,0,.02,0,12,g);
  for(const s of [-1,1]){box(.42,.05,.42,M('#7a5a3e','wood',{scale:1,local:true}),s*.72,.46,0,g);box(.05,.46,.05,mt,s*.72,.23,0,g);box(.42,.4,.05,M('#7a5a3e','wood',{scale:1,local:true}),s*.92,.7,0,g).rotation.y=Math.PI/2}
  if(c){cyl(.03,.03,2.4,mt,0,1.2,0,6,g);const u=new THREE.Mesh(new THREE.ConeGeometry(1.25,.5,8,1,true),new THREE.MeshStandardMaterial({map:stripeTex(c,'#efe6d6'),roughness:.9,side:THREE.DoubleSide}));u.material.map.repeat.set(4,1);u.position.y=2.35;u.castShadow=true;g.add(u)}solid(x,z,1.2,1.2,.8)}
function bunting(x1,z1,x2,z2,h){const L=Math.hypot(x2-x1,z2-z1),n=Math.floor(L/.7),cols=['#c8674a','#e0b450','#5f8fa8','#8fae6a','#efe6d6'];
  const ln=[];for(let i=0;i<=20;i++){const t=i/20;ln.push(new V3(x1+(x2-x1)*t,h-Math.sin(t*Math.PI)*.6,z1+(z2-z1)*t))}G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(ln),new THREE.LineBasicMaterial({color:'#3a332c'})));
  const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.Float32BufferAttribute([-.2,0,0,.2,0,0,0,-.38,0],3));tri.computeVertexNormals();
  for(let i=1;i<n;i++){const t=i/n,f=new THREE.Mesh(tri,new THREE.MeshStandardMaterial({color:cols[i%5],side:THREE.DoubleSide,roughness:.9}));f.position.set(x1+(x2-x1)*t,h-Math.sin(t*Math.PI)*.6,z1+(z2-z1)*t);f.rotation.y=Math.atan2(x2-x1,z2-z1)+Math.PI/2;G.add(f);anims.push({o:f,k:'flag',p:i})}}
function fence(x1,z1,x2,z2,c){const L=Math.hypot(x2-x1,z2-z1),a=Math.atan2(x2-x1,z2-z1),g=grp(x1,z1,a),wm=M(c||'#e9e3d6','wood',{scale:1,local:true});
  for(let t=0;t<=L+.01;t+=.42){const p=box(.09,.9,.05,wm,0,.45,t,g);p.castShadow=true}box(.05,.09,L,wm,.05,.32,L/2,g);box(.05,.09,L,wm,.05,.7,L/2,g);
  const n=Math.max(1,Math.ceil(L/1.2));for(let i=0;i<n;i++){const t=(i+.5)/n;solid(x1+(x2-x1)*t,z1+(z2-z1)*t,.4+Math.abs(Math.sin(a))*L/n,.4+Math.abs(Math.cos(a))*L/n,1)}}
function bed(x,z,w,d){const g=grp(x,z,0);box(w,.4,d,M('#7a5a3e','wood',{scale:1,local:true}),0,.2,0,g);box(w-.2,.06,d-.2,M('#4a3626','sand',{scale:.4,bump:1.5}),0,.4,0,g);
  for(let i=-w/2+.5;i<w/2-.3;i+=.55)for(let j=-d/2+.4;j<d/2-.3;j+=.5){const k=(i*7+j*3)|0;const cab=hash(k+99)>.5;sph(cab?.2:.12,M(cab?'#6f9a52':'#4f7a3a','grass',{scale:.4}),i,.55,j,g).scale.y=cab?.7:1.6}solid(x,z,w,d,.45)}
function flowers(x,z,r){for(let i=0;i<r*14;i++){const a=hash(i*13+x)*TAU,rr=Math.sqrt(hash(i*7+z))*r;const s=sph(.07,M(['#c8674a','#e7c75a','#b78bc0','#efe9df','#d98aa0'][i%5],null,{rough:.7}),x+Math.cos(a)*rr,.32+hash(i)*.15,z+Math.sin(a)*rr);s.castShadow=false;
  const st=cyl(.012,.012,.32,M('#4f7a3a'),x+Math.cos(a)*rr,.16,z+Math.sin(a)*rr,4);st.castShadow=false}}
function oven(x,z,rot){const g=grp(x,z,rot),br=M('#a0503a','terra',{scale:.5}),st=M('#8d877c','rock',{scale:.5});box(2.6,1,2.4,st,0,.5,0,g);
  const dm=new THREE.Mesh(new THREE.SphereGeometry(1.15,20,12,0,TAU,0,Math.PI/2),br);dm.position.y=1;dm.castShadow=true;g.add(dm);cyl(.22,.25,1.4,br,0,2.4,-.5,10,g);
  const mo=new THREE.Mesh(new THREE.CircleGeometry(.5,16,0,Math.PI),new THREE.MeshStandardMaterial({color:'#1a1210',emissive:'#ff6a2a',emissiveIntensity:0,roughness:1}));mo.position.set(0,1.02,1.13);g.add(mo);solidR(x,z,2.6,2.4,1.6,rot);return mo}
function mailbox(x,z){cyl(.05,.05,1,M('#2e2a27','metal'),x,.5,z,6);box(.35,.4,.55,M('#3f5f8a','metal',{metal:.5,rough:.4}),x,1.15,z);solid(x,z,.4,.4,1.3)}
function bin(x,z){cyl(.28,.24,.85,M('#3e4a42','metal',{metal:.5,rough:.5}),x,.43,z,12);solid(x,z,.55,.55,.9)}
function bikes(x,z){const mt=M('#2e2a27','metal',{metal:.6,rough:.4});for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.35,.03,6,16,Math.PI),mt);r.position.set(x+i*.6-.6,0,z);r.rotation.y=Math.PI/2;G.add(r)}
  for(const s of [-1,1]){const w=new THREE.Mesh(new THREE.TorusGeometry(.32,.05,8,18),M('#1d1b1a',null,{rough:.8}));w.position.set(x-.6,.33,z+s*.55);w.rotation.y=Math.PI/2;G.add(w)}box(.04,.04,1.1,M('#6a8aa0','metal',{metal:.5}),x-.6,.6,z)}
function xwalk(x,z,w,d){for(let i=0;i<Math.floor(w/.9);i++)box(.5,.02,d,M('#e9e3d6','tile',{scale:.6}),x-w/2+.45+i*.9,.04,z).castShadow=false}
function umb(x,z,c){const mt=M('#e9e3d6','wood');cyl(.04,.05,2.6,mt,x,1.3,z,6);const u=new THREE.Mesh(new THREE.ConeGeometry(1.5,.55,10,1,true),new THREE.MeshStandardMaterial({map:stripeTex(c,'#f3ecdf'),roughness:.9,side:THREE.DoubleSide}));u.material.map.repeat.set(5,1);u.position.set(x,2.5,z);u.castShadow=true;G.add(u);solid(x,z,.2,.2,2.5)}
function lounger(x,z,rot,c){const g=grp(x,z,rot),wd=M('#c9b08a','wood',{scale:1,local:true});box(.7,.08,1.9,wd,0,.3,0,g);const b=box(.7,.08,.8,wd,0,.55,-.95,g);b.rotation.x=-.9;
  for(const s of [-1,1])for(const t of [-.8,.8])box(.06,.3,.06,wd,s*.3,.15,t,g);box(.6,.06,1.7,M(c,'fabric',{scale:2}),0,.37,.1,g);solidR(x,z,.7,2,.5,rot)}
function kayak(x,z,rot,c){const g=grp(x,z,rot);const k=sph(.5,M(c,null,{rough:.35}),0,.18,0,g);k.scale.set(.75,.4,3.4);box(.5,.04,.8,M('#2b2622'),0,.3,0,g);const p=box(.05,.05,2.2,M('#c9b08a','wood'),.5,.12,0,g);p.rotation.y=.4}
function surf(x,z,rot){const g=grp(x,z,rot),wd=M('#6e5236','wood',{scale:1,local:true});for(const s of [-1,1])box(.1,1.6,.1,wd,s*1.1,.8,0,g);box(2.4,.1,.15,wd,0,1.3,0,g);
  ['#5fb7c4','#e9a25a','#efe6d6'].forEach((c,i)=>{const b=sph(.5,M(c,null,{rough:.3}),-.7+i*.7,1.05,.12,g);b.scale.set(.32,1.9,.05);b.rotation.z=.08});solidR(x,z,2.4,.4,1.6,rot)}
function torch(x,z){cyl(.05,.07,2,M('#6e5236','bark'),x,1,z,6);cyl(.14,.09,.3,M('#8a6a48','fabric'),x,2.1,z,8);const f=sph(.12,LM(),x,2.35,z);f.castShadow=false;glowSprite(x,2.35,z,1.8,'#ff9a4a');solid(x,z,.2,.2,2)}
function firepit(x,z){for(let i=0;i<10;i++){const a=i/10*TAU;const r=REAL.rock('#7d776c',.22,.16,.2,i);r.position.set(x+Math.cos(a)*.75,.05,z+Math.sin(a)*.75);G.add(r)}
  for(let i=0;i<3;i++){const l=cyl(.07,.07,.9,M('#5a4634','bark'),x,.15,z,6);l.rotation.z=Math.PI/2;l.rotation.y=i*1.05}const e=sph(.25,LM(),x,.18,z);e.scale.y=.5;e.castShadow=false;glowSprite(x,.6,z,2.6,'#ff8a3a');
  for(let i=0;i<4;i++){const a=i/4*TAU+.4;const lg=cyl(.18,.18,1.4,M('#7a5a3e','bark'),x+Math.cos(a)*2.2,.18,z+Math.sin(a)*2.2,8);lg.rotation.z=Math.PI/2;lg.rotation.y=-a+Math.PI/2}solid(x,z,1.4,1.4,.4)}
function pier(x1,z1,x2,z2,w){const L=Math.hypot(x2-x1,z2-z1),a=Math.atan2(x2-x1,z2-z1),g=grp(x1,z1,a),wd=M('#8a6c4e','wood',{scale:.45,bump:1.3}),pm=M('#5a4634','wood');
  for(let t=.25;t<L;t+=.5)box(w,.08,.44,wd,0,.32,t,g);for(let t=0;t<=L;t+=2.5)for(const s of [-1,1]){cyl(.1,.12,1.2,pm,s*(w/2-.08),-.2,t,8,g);cyl(.06,.06,.9,pm,s*(w/2-.08),.75,t,6,g)}
  for(const s of [-1,1])box(.06,.06,L,pm,s*(w/2-.08),1.15,L/2,g);
  const n=Math.ceil(L/1.5);for(let i=0;i<n;i++){const t=(i+.5)/n,cx=x1+(x2-x1)*t,cz=z1+(z2-z1)*t;col(cx-Math.max(w/2,Math.abs(Math.sin(a))*L/n/2+.1),0,cz-Math.max(w/2,Math.abs(Math.cos(a))*L/n/2+.1),cx+Math.max(w/2,Math.abs(Math.sin(a))*L/n/2+.1),.36,cz+Math.max(w/2,Math.abs(Math.cos(a))*L/n/2+.1))}}
function tower(x,z,rot,lab){const g=grp(x,z,rot),wd=M('#e9e3d6','wood',{scale:1,local:true}),rd=M('#b0473b','wood',{scale:1,local:true});
  for(const sx of [-1,1])for(const sz of [-1,1])box(.18,2.6,.18,wd,sx*1,1.3,sz*1,g);box(2.6,.2,2.6,wd,0,2.6,0,g);for(const s of [-1,1]){box(2.6,.7,.08,rd,0,3.05,s*1.26,g);box(.08,.7,2.6,rd,s*1.26,3.05,0,g)}
  for(const sx of [-1,1])for(const sz of [-1,1])box(.1,1.6,.1,wd,sx*1.2,3.5,sz*1.2,g);const rf=new THREE.Mesh(new THREE.ConeGeometry(2.2,.9,4),M('#e9e3d6','fabric',{scale:2}));rf.rotation.y=Math.PI/4;rf.position.y=4.7;rf.castShadow=true;g.add(rf);
  const c=Math.cos(rot),s=Math.sin(rot),P=(lx,lz)=>[x+lx*c+lz*s,z-lx*s+lz*c];
  for(let i=0;i<4;i++){const lz=2+i*.75,h=.65*(i+1);box(1.2,h,.75,wd,0,h/2,lz,g);const [px,pz]=P(0,lz);solid(px,pz,1.2,1.2,h)}
  {const [px,pz]=P(0,0);col(px-1.3,2.4,pz-1.3,px+1.3,2.7,pz+1.3)}
  for(const [lx,lz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const [px,pz]=P(lx,lz);solid(px,pz,.3,.3,2.5)}
  if(lab)plate(lab,'#ffffff',.36,g,0,3.05,1.32,2.4);}
function coral(x,z,s){const cols=['#d9694f','#e8a25a','#b56fa0','#e7d0a0','#6fb0a8'];const sd=(x*7+z*13)|0;
  for(let i=0;i<5;i++){const a=hash(i*5+sd)*TAU,r=(.2+hash(i*9+sd))*s*.9,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r,c=cols[(i+sd)%5],kd=(i+sd)%3,m=M(c,'rock',{scale:.3,rough:.85});
    if(kd===0){const b=sph(.3*s,m,px,-.02,pz);b.scale.set(1,.62,1);b.castShadow=false;for(let k=0;k<6;k++){const g2=new THREE.Mesh(new THREE.TorusGeometry(.13*s,.025*s,5,10,Math.PI),M(c,null,{rough:.9}));g2.position.set(px+(hash(k+i)-.5)*.3*s,.14*s,pz+(k-2.5)*.08*s);g2.rotation.y=Math.PI/2;G.add(g2)}}
    else if(kd===1){const f=new THREE.Mesh(new THREE.CircleGeometry(.42*s,14,0,Math.PI),new THREE.MeshStandardMaterial({color:c,roughness:.8,side:THREE.DoubleSide}));f.position.set(px,0,pz);f.rotation.y=a;f.scale.y=1.15;G.add(f);
      for(let k=0;k<5;k++){const v=box(.012,.4*s,.012,M('#f3ecdf'),0,0,0);G.remove(v);v.position.set(Math.cos(k/4*Math.PI)*.18*s,Math.sin(k/4*Math.PI)*.18*s,.005);v.rotation.z=k/4*Math.PI-Math.PI/2;f.add(v)}}
    else{const tr=cyl(.05*s,.08*s,.3*s,m,px,.12*s,pz,6);tr.castShadow=false;for(let k=0;k<5;k++){const ka=k/5*TAU+i,br=cyl(.025*s,.045*s,.32*s,m,px+Math.cos(ka)*.1*s,.36*s,pz+Math.sin(ka)*.1*s,5);br.rotation.set(Math.sin(ka)*.55,0,-Math.cos(ka)*.55);br.castShadow=false;
      const tip=sph(.045*s,M('#f3ecdf',null,{rough:.6}),px+Math.cos(ka)*.2*s,.5*s,pz+Math.sin(ka)*.2*s);tip.castShadow=false}}}}
function lagoon(x,z,r,c){if(!cauTex){const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1.5;
    for(let i=0;i<140;i++){g.beginPath();const cx=hash(i*3)*256,cy=hash(i*7)*256,rr=6+hash(i*11)*12;for(let k=0;k<=10;k++){const a=k/10*TAU,q=rr*(.7+hash(i*13+k)*.5);k?g.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q):g.moveTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}g.stroke()}
    cauTex=new THREE.CanvasTexture(cv);cauTex.wrapS=cauTex.wrapT=THREE.RepeatWrapping}
  const cv=document.createElement('canvas');cv.width=cv.height=128;const gg=cv.getContext('2d'),rg=gg.createRadialGradient(64,64,4,64,64,64);rg.addColorStop(0,'#13707e');rg.addColorStop(.55,'#2aa3ab');rg.addColorStop(.85,'#6fd0c6');rg.addColorStop(1,'#bfe8d8');gg.fillStyle=rg;gg.fillRect(0,0,128,128);
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;
  const bot=new THREE.Mesh(new THREE.CircleGeometry(r,48),M('#e6d3a8','sand',{scale:.3}));bot.rotation.x=-Math.PI/2;bot.position.set(x,-.02,z);bot.receiveShadow=true;G.add(bot);
  const w=new THREE.Mesh(new THREE.CircleGeometry(r,48),new THREE.MeshStandardMaterial({map:tx,roughness:.06,metalness:.05,transparent:true,opacity:.78}));w.rotation.x=-Math.PI/2;w.position.set(x,.035,z);G.add(w);anims.push({o:w,k:'lagw'});
  const ca=new THREE.Mesh(new THREE.CircleGeometry(r*.97,48),new THREE.MeshBasicMaterial({map:cauTex,transparent:true,opacity:.13,depthWrite:false,blending:THREE.AdditiveBlending}));ca.material.map.repeat.set(r/3,r/3);ca.rotation.x=-Math.PI/2;ca.position.set(x,.045,z);G.add(ca);anims.push({o:ca,k:'cau'});
  const fo=new THREE.Mesh(new THREE.RingGeometry(r-.25,r+.35,64),new THREE.MeshBasicMaterial({color:'#f4fbf6',transparent:true,opacity:.5,depthWrite:false}));fo.rotation.x=-Math.PI/2;fo.position.set(x,.05,z);G.add(fo);anims.push({o:fo,k:'foam'})}
function hut(x,z,w,d,c,lab,face){const r=FACE[face||'s'],g=grp(x,z,r),wd=M(c,'wood',{scale:.8,local:true});box(w,2.4,d,wd,0,1.2,0,g);
  const rf=new THREE.Mesh(new THREE.ConeGeometry(Math.max(w,d)*.82,1.5,4),M('#b89a62','fabric',{scale:3,bump:1.6}));rf.rotation.y=Math.PI/4;rf.position.y=3.15;rf.scale.z=d/w;rf.castShadow=true;g.add(rf);
  box(w-.6,1,.1,M('#2b2622'),0,1.7,d/2+.01,g);box(w-.2,.12,.7,M('#c9b08a','wood',{scale:1,local:true}),0,1.15,d/2+.3,g);if(lab)plate(lab,'#2b2622',.34,g,0,2.5,d/2+.04,w-.4);solidR(x,z,w,d+.6,2.4,r)}
function buoys(x1,z1,x2,z2){const n=Math.ceil(Math.hypot(x2-x1,z2-z1)/1.4);for(let i=0;i<=n;i++){const t=i/n,b=sph(.18,M(i%2?'#e9e3d6':'#c8674a',null,{rough:.4}),x1+(x2-x1)*t,.1,z1+(z2-z1)*t);anims.push({o:b,k:'bob',p:i})}}
function kit(t,p,x,zz){
  if(t==='shop')shop(x,zz,p[3],p[4],p[5],p[6],p[7],p[8],p[9],p[10]);else if(t==='bench')bench(x,zz,p[3]||0);else if(t==='plant')planter(x,zz,p[3],p[4]);else if(t==='ctab')ctable(x,zz,p[3]);
  else if(t==='bunt')bunting(x,zz,x+p[3],zz+p[4],p[5]||3.4);else if(t==='fence')fence(x,zz,x+p[3],zz+p[4],p[5]);else if(t==='bed')bed(x,zz,p[3],p[4]);else if(t==='flow')flowers(x,zz,p[3]);
  else if(t==='oven')oven(x,zz,p[3]||0);else if(t==='mail')mailbox(x,zz);else if(t==='bin')bin(x,zz);else if(t==='bikes')bikes(x,zz);else if(t==='xw')xwalk(x,zz,p[3],p[4]);
  else if(t==='walk')box(p[3],.06,p[4],M(p[5]||'#b3aca0','tile',{scale:.5,rough:.7}),x,.03,zz).castShadow=false;
  else if(t==='umb')umb(x,zz,p[3]);else if(t==='lng')lounger(x,zz,p[3]||0,p[4]||'#5f8fa8');else if(t==='kayak')kayak(x,zz,p[3]||0,p[4]||'#e0763a');else if(t==='surf')surf(x,zz,p[3]||0);
  else if(t==='torch')torch(x,zz);else if(t==='fire')firepit(x,zz);else if(t==='pier')pier(x,zz,x+p[3],zz+p[4],p[5]||2);else if(t==='tower')towerR8(x,zz,p[3]||0,p[4]);
  else if(t==='coral')coral(x,zz,p[3]||1);else if(t==='lag')lagoon(x,zz,p[3]);else if(t==='hut')hut(x,zz,p[3],p[4],p[5],p[6],p[7]);else if(t==='buoy')buoys(x,zz,x+p[3],zz+p[4]);
  else return kit3(t,p,x,zz);return true}
function kitTick(dt,t){for(const a of anims){if(a.k==='cau'){a.o.material.map.offset.x=t*.012;a.o.material.map.offset.y=Math.sin(t*.2)*.05;a.o.material.opacity=.13*(1-dark*.9)}else if(a.k==='foam')a.o.material.opacity=(.38+Math.sin(t*1.3)*.12)*(1-dark*.75);
  else if(a.k==='lagw')a.o.material.color.setScalar(1-dark*.62);
  else if(a.k==='dj')a.o.material.color.setHSL(((t*.25+a.p*.13)%1),.9,.35+night*.25*(.6+.4*Math.sin(t*8+a.p)));
  else if(a.k==='beam'){a.o.material.opacity=night*.16*(.5+.5*Math.sin(t*2+a.p*1.7));a.o.material.color.setHSL((t*.08+a.p*.25)%1,.8,.6);a.o.rotation.z=Math.sin(t*.7+a.p)*.45}
  else if(a.k==='bob')a.o.position.y=.08+Math.sin(t*1.6+a.p)*.06;else if(a.k==='flag')a.o.rotation.x=Math.sin(t*2.2+a.p)*.25}}

/* ---------- R3 prop kit: park, sanctuary, caves, night market. Flag-gated decor ('if'), stone doors ('pdoor'). ---------- */
const lantMats={},iffs=[],sdoors=[];let night=0;
const LT=c=>lantMats[c]||(lantMats[c]=new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.1,roughness:.7,side:THREE.DoubleSide}));
const GLOW=(c,i)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i||.9,roughness:.35});
function path(x1,z1,x2,z2,c){const L=Math.hypot(x2-x1,z2-z1),n=Math.max(1,Math.floor(L/1.05));for(let i=0;i<=n;i++){const t=i/n,j=hash(i*31+(x1|0))-.5;
  const s=cyl(.42+hash(i*7)*.1,.46+hash(i*7)*.1,.08,M(c||'#b3ab9c','rock',{scale:.5,rough:.8}),x1+(x2-x1)*t+j*.25,.03,z1+(z2-z1)*t+j*.2,9);s.rotation.y=hash(i)*3;s.castShadow=false}}
function lily(x,z,r){for(let i=0;i<Math.round(r*2.2);i++){const a=hash(i*17+(x|0))*TAU,rr=Math.sqrt(hash(i*5+(z|0)))*(r-.8);
  const p=new THREE.Mesh(new THREE.CircleGeometry(.32+hash(i*3)*.2,14,.3,TAU-.5),M('#4f7a3a',null,{rough:.6}));p.rotation.x=-Math.PI/2;p.rotation.z=hash(i*9)*TAU;p.position.set(x+Math.cos(a)*rr,.06,z+Math.sin(a)*rr);G.add(p);
  if(i%3===0){for(let k=0;k<5;k++){const pe=sph(.06,M(i%2?'#efe6ef':'#e8a6b8',null,{rough:.5}),p.position.x+Math.cos(k/5*TAU)*.07,.11,p.position.z+Math.sin(k/5*TAU)*.07);pe.scale.y=.5;pe.castShadow=false}sph(.04,M('#e7c75a'),p.position.x,.13,p.position.z).castShadow=false}}}
function reeds(x,z,r){const m=M('#7a8a4a',null,{rough:.8}),t=M('#6a4a2e','fabric',{rough:.9});for(let i=0;i<Math.round(r*3);i++){const a=hash(i*13+(z|0))*TAU;if(Math.cos(a)>.55&&Math.sin(a)>-.3)continue;
  for(let k=0;k<4;k++){const h=.7+hash(i*7+k)*.7,px=x+Math.cos(a)*(r+.1)+(hash(i+k*3)-.5)*.5,pz=z+Math.sin(a)*(r+.1)+(hash(i*2+k)-.5)*.5;const s=cyl(.012,.02,h,m,px,h/2,pz,4);s.rotation.z=(hash(k+i)-.5)*.3;s.castShadow=false;if(k===1)cyl(.04,.04,.2,t,px,h-.05,pz,6).castShadow=false}}}
function willow(x,z,s){const bk=M('#5a4a3a','bark');cyl(.28*s,.42*s,3*s,bk,x,1.5*s,z,10);solid(x,z,.7*s,.7*s,3*s);const lm=M('#7d9a4e','grass',{scale:.6,rough:.85});
  const cr=sph(1.7*s,lm,x,3.6*s,z);cr.scale.y=.55;for(let i=0;i<34;i++){const a=i/34*TAU+hash(i)*.2,r=(1.45+hash(i*3)*.35)*s,h=(1.6+hash(i*7)*1.1)*s;
    const st=box(.32*s,h,.06,M(i%3?'#86a456':'#6f8c44','grass',{scale:.6,rough:.85}),x+Math.cos(a)*r,3.4*s-h/2,z+Math.sin(a)*r);st.rotation.y=-a;st.castShadow=i%3===0}}
function feeder(x,z){const wd=M('#7a5a3e','wood',{scale:1,local:true});cyl(.05,.05,1.8,wd,x,.9,z,6);box(.6,.05,.6,wd,x,1.8,z);const r=new THREE.Mesh(new THREE.ConeGeometry(.5,.3,4),M('#a0503a','wood'));r.rotation.y=Math.PI/4;r.position.set(x,2.1,z);r.castShadow=true;G.add(r);
  for(let i=0;i<6;i++)sph(.04,M('#d9b56a'),x+(hash(i)-.5)*.4,1.85,z+(hash(i*3)-.5)*.4).castShadow=false;solid(x,z,.2,.2,1.8)}
function bhouse(x,z,c){const wd=M('#6e5236','wood',{scale:1,local:true});cyl(.05,.05,2.4,wd,x,1.2,z,6);box(.4,.45,.4,M(c||'#b9b2a4','plaster',{scale:.4}),x,2.6,z);const r=new THREE.Mesh(new THREE.ConeGeometry(.38,.28,4),wd);r.rotation.y=Math.PI/4;r.position.set(x,2.96,z);G.add(r);
  const h=new THREE.Mesh(new THREE.CircleGeometry(.07,10),M('#1d1b1a'));h.position.set(x,2.65,z+.205);G.add(h);solid(x,z,.2,.2,2.4)}
function picnic(x,z,rot){const g=grp(x,z,rot),wd=M('#8a6c4e','wood',{scale:1,local:true});box(1.8,.07,.8,wd,0,.76,0,g);for(const s of [-1,1]){box(1.8,.06,.28,wd,0,.45,s*.62,g);box(.07,.76,.7,wd,s*.7,.38,0,g)}solidR(x,z,1.8,1.6,.8,rot)}
function blind(x,z,rot){const g=grp(x,z,rot),wd=M('#6a5a42','wood',{scale:.9,local:true});box(3.2,2.2,2.2,wd,0,1.1,0,g);box(2.4,.28,.1,M('#1d1b1a'),0,1.55,1.11,g);
  box(3.5,.18,2.5,M('#4e5a3a','grass',{scale:.5}),0,2.29,0,g);for(let i=0;i<9;i++){const b=sph(.35,M('#5f7d3f','grass',{scale:.5}),-1.5+hash(i)*3,2.38,-1+hash(i*5)*2,g);b.scale.y=.4}
  solidR(x,z,3.2,2.2,2.3,rot);const c=Math.cos(rot),s=Math.sin(rot),px=x+2.2*c,pz=z-2.2*s;box(1.1,1.1,1.1,M('#8a6a48','wood',{scale:1.2,local:true}),px,.55,pz);solid(px,pz,1.1,1.1,1.1);plate('BIRD BLIND','#efe6d6',.3,g,0,1.95,1.12,2.4)}
function deck(x,z,rot,lab){const g=grp(x,z,rot),wd=M('#8a6c4e','wood',{scale:1,local:true}),dk=M('#a88c66','wood',{scale:.45,bump:1.3});
  for(const sx of [-1.8,1.8])for(const sz of [-1.3,1.3])box(.2,2.6,.2,wd,sx,1.3,sz,g);box(4,.2,3,dk,0,2.6,0,g);
  for(const s of [-1,1]){box(4,.08,.08,wd,0,3.5,s*1.46,g);box(.08,.08,3,wd,s*1.96,3.5,0,g);for(let i=-2;i<=2;i++)box(.06,.9,.06,wd,i*.95,3.05,s*1.46,g)}
  const tp=cyl(.07,.07,.9,M('#2e2a27','metal',{metal:.6}),1.2,3.15,-.9,8,g);const sc=cyl(.1,.14,.7,M('#c9a24a','metal',{metal:.8,rough:.3}),1.2,3.7,-.9,10,g);sc.rotation.x=1.1;
  const c=Math.cos(rot),s=Math.sin(rot),P=(lx,lz)=>[x+lx*c+lz*s,z-lx*s+lz*c];
  for(let i=0;i<4;i++){const lz=1.9+i*.75,h=.65*(i+1);box(1.3,h,.75,wd,0,h/2,lz,g);const [px,pz]=P(0,lz);solid(px,pz,1.3,1.3,h)}
  {const [px,pz]=P(0,0);const sw=Math.abs(s)>.7;col(px-(sw?1.5:2),2.4,pz-(sw?2:1.5),px+(sw?1.5:2),2.7,pz+(sw?2:1.5))}
  for(const [lx,lz] of [[-1.8,-1.3],[1.8,-1.3],[-1.8,1.3],[1.8,1.3]]){const [px,pz]=P(lx,lz);solid(px,pz,.3,.3,2.5)}if(lab)plate(lab,'#2b2622',.3,g,0,1.6,1.4,3)}
function hay(x,z,rot){const h=cyl(.55,.55,1.1,M('#c9a95a','fabric',{scale:3,bump:2,rough:.95}),x,.55,z,14);h.rotation.z=Math.PI/2;h.rotation.y=rot||0;solid(x,z,1.2,1.2,1)}
function trough(x,z,rot){const g=grp(x,z,rot);box(2,.6,.7,M('#7a776f','metal',{metal:.5,rough:.5}),0,.3,0,g);box(1.85,.04,.55,new THREE.MeshStandardMaterial({color:'#5a8a96',roughness:.05}),0,.58,0,g);solidR(x,z,2,.7,.6,rot)}
function log(x,z,rot,len){const l=cyl(.32,.36,len||3,M('#6a5040','bark',{scale:1}),x,.32,z,12);l.rotation.z=Math.PI/2;l.rotation.y=rot||0;for(const s of [-1,1]){const e=new THREE.Mesh(new THREE.CircleGeometry(.3,12),M('#b08a5a','wood'));const L=(len||3)/2+.01;e.position.set(x+Math.cos(rot||0)*L*s,.32,z-Math.sin(rot||0)*L*s);e.rotation.y=(rot||0)+Math.PI/2*s;G.add(e)}
  solidR(x,z,len||3,.7,.6,rot||0)}
function hole(x,z){const h=new THREE.Mesh(new THREE.CircleGeometry(.55,18),new THREE.MeshBasicMaterial({color:'#120e0b'}));h.rotation.x=-Math.PI/2;h.position.set(x,.04,z);G.add(h);
  for(let i=0;i<7;i++){const a=i/7*TAU+.3;const d=sph(.28,M('#6a5038','sand',{scale:.3}),x+Math.cos(a)*.75,0,z+Math.sin(a)*.75);d.scale.y=.45;d.castShadow=false}}
function stal(x,z,s){const m=M(CAVE()?'#5d7f7e':'#7d776c','rock',{scale:.6,rough:.95});for(let i=0;i<5;i++){const h=(.6+hash(i*7+(x|0))*1.6)*s,c=new THREE.Mesh(new THREE.ConeGeometry((.18+hash(i)*.2)*s,h,7),m);c.position.set(x+(hash(i*3)-.5)*1.2*s,h/2,z+(hash(i*5)-.5)*1.2*s);c.castShadow=true;G.add(c)}solid(x,z,1*s,1*s,1.2*s)}
function moss(x,z,r,y){const m=GLOW('#3fd0b0',.55);m.roughness=.9;for(let i=0;i<Math.round(r*7);i++){const a=hash(i*11+(x|0))*TAU,rr=Math.sqrt(hash(i*3))*r;const b=sph(.12+hash(i*7)*.12,m,x+Math.cos(a)*rr,(y||0)+.02,z+Math.sin(a)*rr);b.scale.y=.35;b.castShadow=false}(glowSprite(x,(y||0)+.4,z,r*2.2,'#5fe0c0'))}
function crys(x,z,s,y,c){const m=GLOW(c||'#9a7ae0',.8);m.transparent=true;m.opacity=.88;m.roughness=.15;for(let i=0;i<6;i++){const h=(.5+hash(i*9+(z|0))*.9)*s,k=new THREE.Mesh(new THREE.OctahedronGeometry(.22*s,0),m);k.scale.y=h/(.22*s)*.5;
  k.position.set(x+(hash(i*4)-.5)*.6*s,(y||0)+h*.45,z+(hash(i*6)-.5)*.6*s);k.rotation.set((hash(i)-.5)*.6,hash(i*2)*3,(hash(i*8)-.5)*.6);k.castShadow=false;G.add(k)}(glowSprite(x,(y||0)+.6*s,z,2.4*s,c||'#b49aff'))}
function anem(x,z,r){const cols=['#e0563e','#e8879a','#b56fa0','#f0b45a','#5fb7c4'];for(let i=0;i<Math.round(r*3);i++){const a=hash(i*19+(z|0))*TAU,rr=r+.15+hash(i)*.3,px=x+Math.cos(a)*rr,pz=z+Math.sin(a)*rr,c=cols[i%5];
  cyl(.1,.13,.16,M(c,null,{rough:.5}),px,.08,pz,8).castShadow=false;for(let k=0;k<6;k++){const tq=cyl(.012,.02,.16,M(c,null,{rough:.5}),px+Math.cos(k)*.07,.22,pz+Math.sin(k)*.07,4);tq.rotation.set(Math.sin(k)*.5,0,Math.cos(k)*.5);tq.castShadow=false}}}
function lantStr(x1,z1,x2,z2,h,cols){const pm=M('#3a332c','wood');for(const [x,z] of [[x1,z1],[x2,z2]]){cyl(.06,.08,h+.3,pm,x,(h+.3)/2,z,6);solid(x,z,.2,.2,h)}
  const L=Math.hypot(x2-x1,z2-z1),n=Math.floor(L/1.1),C=cols||['#e0763a','#e8c35a','#c8574a','#e8879a','#5fb7c4'],wm=M('#2b2622');
  let prev=null;for(let i=0;i<=n;i++){const t=i/n,sag=Math.sin(t*Math.PI)*.7,px=x1+(x2-x1)*t,pz=z1+(z2-z1)*t,py=h-sag;
    if(prev){const dx=px-prev[0],dy=py-prev[1],dz=pz-prev[2],l=Math.hypot(dx,dy,dz),w=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,l,4),wm);w.position.set((px+prev[0])/2,(py+prev[1])/2,(pz+prev[2])/2);w.lookAt(px,py,pz);w.rotateX(Math.PI/2);G.add(w)}
    prev=[px,py,pz];if(i===0||i===n)continue;const c=C[i%C.length],l=sph(.2,LT(c),px,py-.32,pz);l.scale.y=1.25;l.castShadow=false;cyl(.09,.09,.05,wm,px,py-.08,pz,8)}}
function dj(x,z,rot){const g=grp(x,z,rot),bk=M('#1d1b1f','fabric',{scale:2}),mt=M('#2e2a27','metal',{metal:.6,rough:.4});box(3,1.05,1,bk,0,.53,0,g);box(3.1,.08,1.1,mt,0,1.08,0,g);
  for(const s of [-1,1]){cyl(.3,.3,.04,M('#111',null,{rough:.3}),s*.8,1.14,0,24,g);const sp=box(.8,1.6,.7,bk,s*2.1,.8,0,g);cyl(.25,.25,.04,M('#3a3640'),s*2.1,1.1,.36,18,g).rotation.x=Math.PI/2;cyl(.15,.15,.04,M('#3a3640'),s*2.1,.45,.36,14,g).rotation.x=Math.PI/2}
  box(.9,.06,.5,mt,0,1.13,0,g);for(let i=0;i<6;i++){const m=new THREE.MeshBasicMaterial({color:'#ff4f9a'});const b=box(.4,.06,.04,m,-1.25+i*.5,.75,.52,g);b.castShadow=false;anims.push({o:b,k:'dj',p:i})}
  for(let i=0;i<4;i++){const m=new THREE.MeshBasicMaterial({color:'#5fe0ff',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});const c=new THREE.Mesh(new THREE.ConeGeometry(.9,6,12,1,true),m);c.position.set(-1.5+i,3.6,-.6);c.rotation.x=-.4+(i%2)*.2;c.rotation.z=(i-1.5)*.25;g.add(c);anims.push({o:c,k:'beam',p:i})}
  solidR(x,z,5,1,1.1,rot)}
function cart(x,z,rot,c,lab){const g=grp(x,z,rot);box(2.2,1,1.2,M(c||'#c8674a','wood',{scale:.8,local:true}),0,.8,0,g);for(const s of [-1,1]){const w=cyl(.32,.32,.08,M('#2b2622'),s*.8,.32,.62,14,g);w.rotation.x=Math.PI/2}
  for(const s of [-1,1])box(.06,1.4,.06,M('#e9e3d6','wood'),s*1,2,0,g);const r=new THREE.Mesh(new THREE.BoxGeometry(2.6,.1,1.6),new THREE.MeshStandardMaterial({map:stripeTex(c||'#c8674a','#f3ecdf'),roughness:.9}));r.material.map.repeat.set(4,1);r.position.y=2.75;r.castShadow=true;g.add(r);
  for(let i=0;i<4;i++){const l=sph(.07,LM(),-.9+i*.6,2.6,.75,g);l.castShadow=false}if(lab)plate(lab,'#ffffff',.3,g,0,.9,.61,2);solidR(x,z,2.2,1.4,1.3,rot)}
function rug(x,z,w,d,c){const cv=document.createElement('canvas');cv.width=128;cv.height=64;const gg=cv.getContext('2d');gg.fillStyle=c;gg.fillRect(0,0,128,64);gg.strokeStyle='#efe6d6';gg.lineWidth=4;gg.strokeRect(6,6,116,52);gg.fillStyle='#2b2622';
  for(let i=0;i<7;i++){gg.beginPath();gg.moveTo(16+i*16,32);gg.lineTo(24+i*16,22);gg.lineTo(32+i*16,32);gg.lineTo(24+i*16,42);gg.fill()}const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;
  const r=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshStandardMaterial({map:t,roughness:.95}));r.rotation.x=-Math.PI/2;r.position.set(x,.045,z);r.receiveShadow=true;G.add(r)}
function cake(x,z){cyl(.6,.62,.3,M('#e9e3d6','plaster',{scale:.3}),x,.15,z,20);cyl(.45,.45,.35,M('#e8a6b8',null,{rough:.6}),x,.48,z,20);cyl(.3,.3,.3,M('#f4f1ea',null,{rough:.6}),x,.8,z,18);
  for(let i=0;i<5;i++){const a=i/5*TAU;cyl(.02,.02,.18,M('#5fb7c4'),x+Math.cos(a)*.18,1.04,z+Math.sin(a)*.18,6);sph(.04,LM(),x+Math.cos(a)*.18,1.16,z+Math.sin(a)*.18).castShadow=false}solid(x,z,1.2,1.2,1)}
function pdoor(x,z,w,h,rot,fl){const g=grp(x,z,rot),rk=M(CAVE()?'#4a6a6c':'#5e5a54','rock',{scale:.5,rough:.95});const slab=box(w,h,.7,rk,0,h/2,0,g);
  const cv=document.createElement('canvas');cv.width=256;cv.height=128;const gg=cv.getContext('2d');gg.strokeStyle='#7fe0d0';gg.lineWidth=5;for(let i=0;i<4;i++){gg.beginPath();gg.arc(128,64,14+i*14,Math.PI*.15,Math.PI*.85+i*.2);gg.stroke()}
  const tx=new THREE.CanvasTexture(cv);const gl=new THREE.Mesh(new THREE.PlaneGeometry(w*.7,h*.45),new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:.7,depthWrite:false}));gl.position.set(0,h*.55,.36);slab.add(gl);gl.position.y=h*.05;
  const c=solidR(x,z,w,.9,h,rot);sdoors.push({g:slab,c,fl,h,open:false,gl})}
function iff(fl,p,cx,cz){const g0=G,sub=new THREE.Group();g0.add(sub);G=sub;const c0=colliders.length,m0=myCols.length,gl0=glows.length;try{kit(p[0],p,cx+p[1],cz+p[2])}catch(e){}G=g0;
  const extra=colliders.splice(c0);myCols.splice(m0);sub.visible=false;iffs.push({g:sub,fl,gl:glows.slice(gl0)})}
function kit3(t,p,x,zz){
  if(t==='path')path(x,zz,x+p[3],zz+p[4],p[5]);else if(t==='lily')lily(x,zz,p[3]);else if(t==='reed')reeds(x,zz,p[3]);else if(t==='willow')willow(x,zz,p[3]||1);
  else if(t==='feeder')feeder(x,zz);else if(t==='bhouse')bhouse(x,zz,p[3]);else if(t==='pic')picnic(x,zz,p[3]||0);else if(t==='blind')blind(x,zz,p[3]||0);else if(t==='deck')deck(x,zz,p[3]||0,p[4]);
  else if(t==='hay')hay(x,zz,p[3]);else if(t==='trough')trough(x,zz,p[3]||0);else if(t==='log')log(x,zz,p[3]||0,p[4]);else if(t==='hole')hole(x,zz);else if(t==='stal')stal(x,zz,p[3]||1);
  else if(t==='moss')moss(x,zz,p[3]||1,p[4]);else if(t==='crys')crys(x,zz,p[3]||1,p[4],p[5]);else if(t==='anem')anem(x,zz,p[3]);else if(t==='lant')lantStr(x,zz,x+p[3],zz+p[4],p[5]||4,p[6]);
  else if(t==='dj')dj(x,zz,p[3]||0);else if(t==='cart')cart(x,zz,p[3]||0,p[4],p[5]);else if(t==='rug')rug(x,zz,p[3],p[4],p[5]);else if(t==='cake')cake(x,zz);else if(t==='pdoor')pdoor(x,zz,p[3],p[4],p[5]||0,p[6]);
  else return kit4(t,p,x,zz);return true}
function r3Tick(dt,t){for(const d of iffs){const v=!!W.fl[d.fl];if(d.g.visible!==v)d.g.visible=v}
  for(const d of sdoors){const o=!!W.fl[d.fl];if(o&&!d.open){d.open=true;d.c.min.y=-50;d.c.max.y=-49;if(ready&&W.zone){sparkle(new V3(d.g.parent.position.x,2,d.g.parent.position.z),'#7fe0d0');S('yay')}}
    if(d.open&&d.g.position.y>-d.h-.1)d.g.position.y=Math.max(-d.h-.1,d.g.position.y-dt*(ready?1.6:99));d.gl.material.opacity=d.open?0:.45+Math.sin(t*2.4)*.25}
  for(const c in lantMats)lantMats[c].emissiveIntensity=.12+night*1.7}
function ownModel(a){const g=new THREE.Group(),F=c=>M(c,'fur',{scale:6,local:true,bump:.4}),eye=(x,y,z,s,p)=>{sph(s,M('#141214',null,{rough:.2}),x,y,z,p);sph(s*.32,M('#ffffff'),x+s*.3,y+s*.35,z+s*.6,p).castShadow=false};
  if(a==='badger'){const gr=F('#8d8a84'),dk=F('#2a2826'),wh=F('#efebe4');const b=sph(.42,gr,0,.48,0,g);b.scale.set(1,.85,1.35);for(const x of [-.24,.24])for(const z of [-.32,.3])cyl(.09,.1,.3,dk,x,.15,z,8,g);
    const h=new THREE.Group();h.position.set(0,.68,.5);g.add(h);const hd=sph(.27,wh,0,0,0,h);hd.scale.set(1,.9,1.15);for(const s of [-1,1]){const st=sph(.12,dk,s*.13,.05,.03,h);st.scale.set(.6,.9,2.2)}
    sph(.11,wh,0,-.06,.27,h).scale.set(1,.8,1.1);sph(.045,M('#1a1616',null,{rough:.3}),0,-.03,.39,h);for(const s of [-1,1]){eye(s*.11,.05,.24,.04,h);const e=sph(.07,dk,s*.2,.2,-.06,h);e.scale.set(1,.8,.5)}
    const tl=sph(.12,gr,0,.5,-.6,g);tl.scale.set(1,.7,1.5)}
  else if(a==='gecko'){const sk=M('#5fae8a',null,{rough:.45}),bl=M('#d9e8c0',null,{rough:.5}),sp=M('#e0a040',null,{rough:.5});const b=sph(.25,sk,0,.42,0,g);b.scale.set(.9,1.5,.85);b.rotation.x=-.25;
    sph(.17,bl,0,.38,.14,g).scale.set(.8,1.3,.5);for(let i=0;i<5;i++)sph(.045,sp,(hash(i)-.5)*.3,.3+hash(i*3)*.35,-.18,g).castShadow=false;
    const h=new THREE.Group();h.position.set(0,.86,.05);g.add(h);const hd=sph(.2,sk,0,0,0,h);hd.scale.set(1.15,.85,1.1);sph(.12,sk,0,-.05,.16,h).scale.set(1.1,.6,1);for(const s of [-1,1]){sph(.085,M('#e8c35a',null,{rough:.2}),s*.15,.08,.1,h);sph(.04,M('#141214'),s*.18,.08,.16,h)}
    for(const s of [-1,1]){const ar=cyl(.04,.05,.3,sk,s*.2,.48,.12,6,g);ar.rotation.x=1;ar.rotation.z=s*.4;sph(.05,sk,s*.28,.36,.25,g);const lg=cyl(.06,.07,.28,sk,s*.15,.13,.02,6,g);sph(.07,sk,s*.17,.03,.12,g).scale.y=.4}
    let px=0,pz=-.22;for(let i=0;i<7;i++){const a2=i*.45,r=.06-i*.006;const nx=Math.sin(a2)*.32*(i/6),nz=-.22-i*.09;sph(Math.max(.02,r),sk,nx,.06,nz,g);px=nx;pz=nz}}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}

/* ---------- R4 kit: harbor + cliff props, real lighthouse stairs, in-world making stations, stuffies + spinners collections ---------- */
const COLC={stuf:1,spin:1};let stations=[],shelves=[],boatsA=[],spinA=[],regSpin=false;
function boat(x,z,rot,c){const g=grp(x,z,rot),hm=M(c||'#c8674a','wood',{scale:.6,local:true}),wd=M('#8a6c4e','wood',{scale:.45,bump:1.2}),wh=M('#e9e3d6','plaster',{scale:.5});
  const h=sph(1,hm,0,.12,0,g);h.scale.set(1.1,.55,2.5);box(1.85,.08,4,wd,0,.62,0,g);box(1.1,.95,1.2,wh,0,1.1,-.7,g);box(1.35,.1,1.45,M('#3f5560','tile',{scale:.6}),0,1.62,-.7,g);
  for(const s of [-1,1])box(.5,.4,.05,M('#9fb7c4',null,{metal:.2,rough:.15}),s*.56,1.2,-.7,g).rotation.y=Math.PI/2;
  cyl(.05,.06,3,M('#5a4634','wood'),0,2.1,1,6,g);box(.08,.08,1.6,M('#5a4634','wood'),0,1.1,1.6,g);sph(.18,M('#e9e3d6',null,{rough:.5}),.95,.55,.6,g);
  solidR(x,z,1.9,4.2,.66,rot);boatsA.push({g,ph:x*.7+z})}
function traps(x,z){const wm=new THREE.MeshStandardMaterial({color:'#47574e',wireframe:true}),wd=M('#7a5a3e','wood',{scale:1,local:true});
  const at=[[-.55,0,0],[.55,0,.05],[0,.62,0],[-.1,0,.8]];for(const [dx,dy,dz] of at){const b=new THREE.Mesh(new THREE.BoxGeometry(1,.6,.7,4,3,3),wm);b.position.set(x+dx,dy+.3,z+dz);G.add(b);box(.98,.05,.68,wd,x+dx,dy+.02,z+dz)}
  sph(.16,M('#e0763a',null,{rough:.5}),x+.7,1.05,z+.2);sph(.16,M('#e9e3d6',null,{rough:.5}),x-.6,.75,z+1.1);solid(x,z+.3,2.2,1.5,1.2)}
function nets(x,z,rot){const g=grp(x,z,rot),wd=M('#6e5236','wood',{scale:1,local:true});for(const s of [-1,1])cyl(.06,.07,2.2,wd,s*1.4,1.1,0,6,g);box(3,.08,.08,wd,0,2.15,0,g);
  const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d');c.strokeStyle='#3a4a46';c.lineWidth=3;for(let i=0;i<=64;i+=10){c.beginPath();c.moveTo(i,0);c.lineTo(i,64);c.stroke();c.beginPath();c.moveTo(0,i);c.lineTo(64,i);c.stroke()}
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(5,3);const n=new THREE.Mesh(new THREE.PlaneGeometry(2.8,1.7),new THREE.MeshStandardMaterial({map:t,transparent:true,alphaTest:.3,side:THREE.DoubleSide,roughness:.9}));n.position.y=1.25;g.add(n);
  for(let i=0;i<5;i++)sph(.09,M(i%2?'#e0763a':'#e9e3d6',null,{rough:.5}),-1.1+i*.55,2.05,.05,g);solidR(x,z,3,.3,2.2,rot)}
function boll(x,z){cyl(.18,.22,.6,M('#2e2a27','metal',{metal:.5,rough:.5}),x,.3,z,10);cyl(.26,.26,.08,M('#2e2a27','metal'),x,.62,z,10);const r=new THREE.Mesh(new THREE.TorusGeometry(.32,.07,6,18),M('#b9a27a','fabric',{scale:3}));r.rotation.x=Math.PI/2;r.position.set(x+.55,.08,z);G.add(r);solid(x,z,.45,.45,.66)}
function barrel(x,z){const b=cyl(.38,.34,1,M('#7a5a3e','wood',{scale:1,local:true}),x,.5,z,14);for(const y of [.2,.8])cyl(.39,.39,.06,M('#3a3530','metal',{metal:.6,rough:.5}),x,y,z,14);solid(x,z,.7,.7,1)}
function gullRock(x,z){const S=[[0,0,2.6,1.2],[1.7,1.5,2.1,2.4],[2.8,3.1,1.9,3.4]];S.forEach(([dx,dz,w,h],i)=>rockB(x+dx,z+dz,w,h,i+2))}
function seabird(kind,par){const g=new THREE.Group(),w=M(kind==='puffin'?'#1d1b1f':'#f2f0ea',null,{rough:.7}),gr=M(kind==='puffin'?'#1d1b1f':'#9aa0a4',null,{rough:.7});
  const b=sph(.16,w,0,.2,0,g);b.scale.set(.85,.9,1.3);if(kind==='puffin'){sph(.12,M('#f2f0ea',null,{rough:.7}),0,.18,.08,g);sph(.1,w,0,.38,.06,g);sph(.07,M('#efe9df'),0,.38,.1,g).scale.set(1.1,.8,.6);const bk=sph(.05,M('#e0763a'),0,.36,.17,g);bk.scale.set(.7,1,1.4)}
  else{sph(.1,w,0,.36,.12,g);const bk=box(.04,.04,.12,M('#e0b450'),0,.35,.24,g);for(const s of [-1,1]){const wg=box(.04,.08,.32,gr,s*.13,.24,-.04,g);wg.rotation.z=s*.2}}
  for(const s of [-1,1])cyl(.012,.012,.1,M('#e0763a'),s*.05,.05,0,4,g);(par||G).add(g);return g}
function birds(x,z,kind,n,y,r){for(let i=0;i<n;i++){const a=hash(i*31+(x|0))*TAU,rr=(r||1)*Math.sqrt(hash(i*7+(z|0)));const b=seabird(kind);b.position.set(x+Math.cos(a)*rr,y||0,z+Math.sin(a)*rr);b.rotation.y=hash(i*3)*TAU}}
function flagp(x,z){cyl(.07,.09,5.2,M('#e9e3d6','metal',{metal:.4,rough:.4}),x,2.6,z,8);box(1.6,.06,.06,M('#e9e3d6','metal'),x,4.6,z);sph(.12,M('#c9a24a','metal',{metal:.8,rough:.3}),x,5.25,z);solid(x,z,.3,.3,5)}
function flags(x,z,cols){cols.forEach((c,i)=>{const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(.9,-.3);s.lineTo(0,-.6);const m=new THREE.Mesh(new THREE.ShapeGeometry(s),M(c,'fabric',{scale:2}));m.material.side=THREE.DoubleSide;m.position.set(x+.05,4.5-i*.75,z);G.add(m)})}
function chest(x,z,rot){const g=grp(x,z,rot),wd=M('#6e4a2e','wood',{scale:1,local:true}),mt=M('#c9a24a','metal',{metal:.8,rough:.3});box(1,.5,.62,wd,0,.25,0,g);const l=box(1,.2,.62,wd,0,.6,0,g);for(const s of [-.32,.32])box(.06,.72,.66,mt,s,.36,0,g);box(.12,.14,.04,mt,0,.42,.33,g);solid(x,z,1,.7,.7)}
function scope(x,z,rot){const g=grp(x,z,rot),mt=M('#2e2a27','metal',{metal:.6,rough:.45});for(let i=0;i<3;i++){const l=cyl(.025,.03,1.3,mt,Math.sin(i*2.1)*.22,.62,Math.cos(i*2.1)*.22,5,g);l.rotation.set(Math.cos(i*2.1)*.3,0,-Math.sin(i*2.1)*.3)}
  const t=cyl(.07,.11,.9,M('#c9a24a','metal',{metal:.85,rough:.3}),0,1.35,.1,12,g);t.rotation.x=1.25;solid(x,z,.6,.6,1.2)}
function horn(x,z,rot){const g=grp(x,z,rot);cyl(.1,.12,1.8,M('#5e5a54','metal',{metal:.5,rough:.5}),0,.9,0,8,g);const h=new THREE.Mesh(new THREE.CylinderGeometry(.5,.12,1.2,18,1,true),M('#c9a24a','metal',{metal:.85,rough:.3}));h.material.side=THREE.DoubleSide;h.rotation.x=Math.PI/2;h.position.set(0,1.9,.4);h.castShadow=true;g.add(h);solid(x,z,.4,.4,1.8)}
function lhStairs(x,zz){const st=M('#9a9488','rock',{scale:.5,rough:.85}),tr=M('#b9b2a4','rock',{scale:.4}),rl=M('#2e2a27','metal',{metal:.6,rough:.45});
  const N=23,R=3.05,da=TAU*.9/N,a0=.3;for(let i=0;i<N;i++){const a=a0+i*da,h=.35*(i+1),sx=x+Math.cos(a)*R,sz=zz+Math.sin(a)*R;
    const b=box(1.25,h,.92,st,sx,h/2,sz);b.rotation.y=-a;const t=box(1.35,.08,.98,tr,sx,h+.04,sz);t.rotation.y=-a;solid(sx,sz,1.05,1.05,h);
    const ox=x+Math.cos(a)*(R+.62),oz=zz+Math.sin(a)*(R+.62);cyl(.03,.03,1,rl,ox,h+.5,oz,5)}
  const ae=a0+(N-1)*da,mx=x+Math.cos(ae)*2.2,mz=zz+Math.sin(ae)*2.2;const l=box(1.4,.3,1.4,tr,mx,7.95,mz);l.rotation.y=-ae;col(mx-.75,7.7,mz-.75,mx+.75,8.1,mz+.75);
  for(let k=0;k<20;k++){const a=k/20*TAU;cyl(.03,.03,.9,rl,x+Math.cos(a)*1.95,8.55,zz+Math.sin(a)*1.95,5)}
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.95,.035,6,40),rl);ring.rotation.x=Math.PI/2;ring.position.set(x,9,zz);G.add(ring)}
/* making stations: walk up, press, make (opens the same studio as at home) */
const STN={print:['Print here','#2f3a44'],pizza:['Bake a pizza','#a0503a'],kandi:['Make kandi','#b0573b'],stitch:['Stitch Studio','#5f8fa8']};
function stn(x,z,rot,kind,req){const g=grp(x,z,rot),wd=M('#7a5a3e','wood',{scale:1,local:true}),mt=M('#2e2a27','metal',{metal:.6,rough:.45});
  box(1.7,.08,.9,wd,0,.86,0,g);for(const a of [-.75,.75])for(const b of [-.35,.35])box(.07,.86,.07,wd,a,.43,b,g);
  if(kind==='print'){const f=M('#1d1b1f','metal',{metal:.5,rough:.4});for(const a of [-.4,.4])box(.06,.75,.06,f,a,1.28,-.1,g);box(.86,.06,.6,f,0,1.65,-.1,g);box(.7,.04,.5,M('#3a3a3c','metal',{metal:.3,rough:.6}),0,.95,-.1,g);
    sph(.08,M('#e0b450',null,{rough:.4}),0,1.05,-.1,g);const sp=cyl(.18,.18,.12,M('#c8674a',null,{rough:.5}),.62,1.15,-.25,16,g);sp.rotation.z=Math.PI/2;box(.12,.08,.06,M('#5fb7c4',null,{rough:.3}),.25,1.5,.2,g)}
  else if(kind==='pizza'){cyl(.32,.32,.04,M('#e3c08a','fabric',{scale:3}),-.2,.92,0,20,g);cyl(.27,.27,.03,M('#c8674a',null,{rough:.6}),-.2,.95,0,20,g);for(let i=0;i<5;i++)sph(.04,M('#f2e6c8',null,{rough:.6}),-.2+Math.cos(i*1.3)*.15,.97,Math.sin(i*1.3)*.15,g);
    const pe=box(.08,.03,.9,M('#c9a27a','wood'),.5,.92,.1,g);pe.rotation.y=.4;box(.36,.025,.36,M('#c9a27a','wood'),.38,.92,-.25,g)}
  else if(kind==='kandi'){const cs=['#e0563e','#f0b45a','#5fb7c4','#9a7ae0','#8fd06a','#e8879a'];for(let b=0;b<6;b++){const bx=-.6+b*.24;cyl(.1,.07,.07,M('#e9e3d6',null,{rough:.4}),bx,.94,-.2,12,g);for(let k=0;k<5;k++)sph(.03,M(cs[b],null,{rough:.25}),bx+(hash(k+b*9)-.5)*.1,.97,-.2+(hash(k*3+b)-.5)*.1,g).castShadow=false}
    const t=new THREE.Mesh(new THREE.TorusGeometry(.16,.03,6,20),M('#e8879a',null,{rough:.3}));t.rotation.x=Math.PI/2;t.position.set(.3,.93,.2);g.add(t)}
  else if(kind==='stitch'){const bk=cyl(.32,.26,.4,M('#9a7a52','fabric',{scale:2}),.55,1.1,-.1,14,g);const cs=['#e8879a','#5fb7c4','#e0b450','#8fae6a'];cs.forEach((c,i)=>sph(.11,M(c,'fabric',{scale:5}),.45+(i%2)*.2,1.33,-.2+(i>>1)*.2,g));
    const hk=cyl(.015,.015,.4,M('#c9ccd0','metal',{metal:.8,rough:.3}),-.3,.92,.1,5,g);hk.rotation.z=Math.PI/2;sph(.12,M('#e8879a','fabric',{scale:5}),-.55,.98,.05,g)}
  const [lab,cc]=STN[kind];plate(lab.toUpperCase(),'#efe6d6',.2,g,0,.6,.47,1.6);box(1.66,.3,.04,M(cc,'wood',{scale:1,local:true}),0,.6,.455,g);
  solidR(x,z,1.7,.9,.9,rot);const fx=x+Math.sin(rot)*1.15,fz=z+Math.cos(rot)*1.15;stations.push({x:fx,z:fz,kind,req})}
function stnOk(st){if(!st.req)return true;const [q,n]=st.req.split(':');return !!(W.done[q]||(W.q[q]&&W.q[q].s>=+n)||W.fl[st.req])}
function stnFor(ev){const k={print:'print',pizza:'pizza',design:'kandi',crochet:'stitch'}[ev];const p=player.pos;let b=null,bd=1e9;for(const s of stations){if(s.kind!==k||!stnOk(s))continue;const d=Math.hypot(p.x-s.x,p.z-s.z);if(d<bd){bd=d;b=s}}return b}
function openStation(st){audioUnlock();if(!stnOk(st)){wNudge(st.kind==='pizza'?'Big Toasty is cold. Dot needs help first.':'Not ready yet.');return}
  try{if(st.kind==='print')openPrinter();else if(st.kind==='pizza')openPizza();else if(st.kind==='kandi')openBeads('design');else if(st.kind==='stitch'){if(typeof CRO!=='undefined')CRO.open();else openCrochet()}}catch(e){console.warn('station',e)}}
/* collection shelf at home */
function shelfC(x,z,rot){const g=grp(x,z,rot),wd=M('#6e5236','wood',{scale:.8,local:true}),bk=M('#3a2e24','wood',{scale:.8,local:true});
  box(3.1,2.5,.08,bk,0,1.25,-.28,g);for(const s of [-1,1])box(.1,2.5,.6,wd,s*1.55,1.25,0,g);for(let r=0;r<5;r++)box(3.1,.06,.6,wd,0,.1+r*.56,0,g);box(3.3,.14,.7,wd,0,2.55,0,g);
  plate('COLLECTION','#efe6d6',.18,g,0,2.36,.31,2);const slots=new THREE.Group();g.add(slots);solidR(x,z,3.2,.7,2.6,rot);shelves.push({g,slots});}
function rebuildShelves(){if(!shelves.length)return;const S2=D.items.filter(i=>i.cat==='stuf'),P2=D.items.filter(i=>i.cat==='spin');regSpin=true;
  for(const sh of shelves){sh.slots.clear();const put=(L,row0)=>L.forEach((it,i)=>{if(!W.book[it.id])return;const r=row0+((i/6)|0),c=i%6;const m=itemModel(Object.assign({},it.m,{shiny:!!W.shiny[it.id]}));
      m.scale.setScalar(it.cat==='spin'?1.05:.8);m.position.set(-1.25+c*.5,.13+r*.56,0);sh.slots.add(m);if(W.shiny[it.id]){const s=glowSprite(0,0,0,.5,'#ffd75a');G.remove(s);s.position.copy(m.position).add(new V3(0,.25,.1));sh.slots.add(s)}});
    put(S2.slice(0,12),2);put(P2.slice(0,12),0)}regSpin=false}
/* models */
function F4(c,sh){return sh?M('#e8c35a','metal',{metal:.85,rough:.22}):M(c,'fabric',{scale:5,rough:.95,bump:.5})}
function plush(a,c,c2,sh){const g=new THREE.Group(),b=F4(c,sh),b2=F4(c2||c,sh),blk=M('#1a1618',null,{rough:.35});const eyes=(y,z,dx,p)=>{for(const s of [-1,1])sph(.028,blk,s*(dx||.055),y,z,p)};
  if(a==='octo'||a==='jelly'){const n=a==='octo'?8:6;const hd=sph(.2,b,0,.32,0,g);hd.scale.y=a==='jelly'?.7:1.1;for(let i=0;i<n;i++){const an=i/n*TAU;const l=cyl(.045,.022,.3,b2,Math.cos(an)*.12,.1,Math.sin(an)*.12,6,g);l.rotation.z=Math.cos(an)*.5;l.rotation.x=-Math.sin(an)*.5}eyes(.3,.19);return g}
  if(a==='whale'){const bd=sph(.22,b,0,.2,0,g);bd.scale.set(1,.8,1.45);sph(.15,b2,0,.12,.1,g).scale.set(1.1,.5,1.5);for(const s of [-1,1]){const f=box(.2,.03,.1,b,s*.14,.04,-.42,g);f.rotation.y=s*.4;const fl=box(.16,.03,.08,b,s*.22,.14,.1,g);fl.rotation.z=s*.5}eyes(.22,.27,.14);return g}
  if(a==='turtle'){const sh2=sph(.22,b2,0,.12,0,g);sh2.scale.set(1,.55,1.15);sph(.11,b,0,.16,.27,g);for(const s of [-1,1])for(const zz of [-.15,.15]){const f=sph(.07,b,s*.2,.06,zz,g);f.scale.set(1.4,.4,.8)}eyes(.2,.36,.045);return g}
  if(a==='crab'){const bd=sph(.18,b,0,.14,0,g);bd.scale.set(1.35,.65,1);for(const s of [-1,1]){sph(.08,b,s*.3,.2,.12,g);for(let k=0;k<3;k++){const l=cyl(.02,.02,.16,b,s*.22,.05,-.08+k*.08,4,g);l.rotation.z=s*1.1}sph(.04,M('#efe9df'),s*.06,.3,.1,g);sph(.022,blk,s*.06,.31,.13,g)}return g}
  const bd=sph(.17,b,0,.17,0,g);bd.scale.set(1,.95,.9);if(a!=='penguin')sph(.11,b2,0,.15,.08,g).scale.set(1,1.1,.6);else{const be=sph(.13,b2,0,.17,.06,g);be.scale.set(1,1.15,.8)}
  const hy=a==='seal'?.36:.42,h=new THREE.Group();h.position.set(0,hy,a==='seal'?.06:0);g.add(h);const hd=sph(.15,b,0,0,0,h);
  for(const s of [-1,1]){sph(.055,b,s*.17,.2,.04,g);sph(.06,b,s*.08,.03,.1,g).scale.set(1,.6,1.3)}
  if(a==='bear'||a==='pup'||a==='seal'||a==='fox'||a==='cat'){const mz=sph(.07,b2,0,-.04,.12,h);mz.scale.set(1.2,.8,.8);sph(.025,blk,0,-.02,.18,h)}
  if(a==='bear')for(const s of [-1,1])sph(.055,b,s*.1,.12,-.02,h);
  if(a==='bunny')for(const s of [-1,1]){const e=sph(.05,b,s*.06,.2,0,h);e.scale.set(.8,2.6,.6);e.rotation.z=s*-.15}
  if(a==='cat'||a==='fox'){for(const s of [-1,1]){const e=new THREE.Mesh(new THREE.ConeGeometry(.05,.11,4),b);e.position.set(s*.08,.14,0);e.rotation.z=s*-.25;h.add(e)}const t=sph(.06,b,0,.12,-.17,g);t.scale.set(.7,.7,a==='fox'?2.6:2);if(a==='fox')sph(.04,b2,0,.12,-.3,g)}
  if(a==='pup')for(const s of [-1,1]){const e=sph(.06,b2,s*.14,.02,0,h);e.scale.set(.5,1.4,.9)}
  if(a==='frog'){for(const s of [-1,1]){sph(.055,b,s*.07,.12,.03,h);sph(.03,M('#efe9df'),s*.07,.14,.07,h);sph(.017,blk,s*.07,.145,.095,h)}const m2=box(.12,.012,.01,blk,0,-.04,.15,h);return g}
  if(a==='duck'||a==='penguin'){const bk=sph(.05,M(a==='duck'?'#e0a040':'#e0763a',null,{rough:.5}),0,-.02,.15,h);bk.scale.set(1.3,.5,1.2)}
  if(a==='owl'){for(const s of [-1,1]){sph(.05,b2,s*.06,.02,.12,h).scale.z=.4;const e=new THREE.Mesh(new THREE.ConeGeometry(.035,.09,4),b);e.position.set(s*.08,.14,0);h.add(e)}const bk=new THREE.Mesh(new THREE.ConeGeometry(.02,.05,4),M('#e0a040'));bk.rotation.x=Math.PI/2;bk.position.set(0,-.03,.15);h.add(bk)}
  if(a==='axolotl'){for(const s of [-1,1])for(let k=0;k<3;k++){const gl=cyl(.012,.02,.12,b2,s*(.14+k*.01),.04+k*.05-.04,-.02,4,h);gl.rotation.z=s*(1-k*.4)}const t=sph(.06,b,0,.1,-.18,g);t.scale.set(.4,1,2.4)}
  if(a==='dino'){for(let k=0;k<4;k++){const sp=new THREE.Mesh(new THREE.ConeGeometry(.035,.08,4),b2);sp.position.set(0,.33-k*.06,-.08-k*.05);g.add(sp)}const t=sph(.07,b,0,.08,-.2,g);t.scale.set(.8,.7,2.4)}
  eyes(.02,.13);return g}
function spinnerM(st,c,c2,sh){const g=new THREE.Group(),inn=new THREE.Group();inn.position.y=.2;inn.rotation.x=-1.05;g.add(inn);
  const m=sh?M('#e8c35a','metal',{metal:.9,rough:.18}):st==='glow'?GLOW(c,.9):M(c,null,{rough:.35,metal:.15}),m2=M(c2||'#c9ccd0','metal',{metal:.85,rough:.22});
  const n=st==='star'?5:st==='duo'?2:st==='quad'?4:3,r=st==='star'?.15:.19;cyl(.1,.1,.05,m,0,0,0,20,inn);cyl(.06,.06,.06,m2,0,0,0,16,inn);
  for(let i=0;i<n;i++){const a=i/n*TAU,sx=Math.sin(a)*r,sz=Math.cos(a)*r;const arm=box(.09,.045,r,m,sx/2,0,sz/2,inn);arm.rotation.y=a;
    const lb=cyl(.095,.095,.05,m,sx,0,sz,18,inn);if(st==='wing'){lb.scale.set(.7,1,1.35);lb.rotation.y=a}cyl(.05,.05,.058,m2,sx,0,sz,14,inn)}
  if(st==='gear'){const t=new THREE.Mesh(new THREE.TorusGeometry(.27,.025,6,30),m);t.rotation.x=Math.PI/2;inn.add(t);for(let k=0;k<12;k++){const a=k/12*TAU;box(.05,.045,.06,m,Math.sin(a)*.3,0,Math.cos(a)*.3,inn).rotation.y=a}}
  inn.traverse(o=>{if(o.isMesh)o.castShadow=true});if(regSpin)spinA.push(inn);return g}
function smallThing(m){const g=new THREE.Group(),s=m.s,c=m.c||'#ccc';
  if(s==='rope'){for(let k=0;k<3;k++){const t=new THREE.Mesh(new THREE.TorusGeometry(.22-k*.05,.04,6,18),M(c,'fabric',{scale:3}));t.rotation.x=Math.PI/2;t.position.y=.04+k*.05;t.castShadow=true;g.add(t)}}
  else if(s==='cork'){cyl(.09,.11,.18,M(c,'wood',{scale:3}),0,.09,0,12,g)}
  else if(s==='paddle'){const p=new THREE.Group();p.rotation.z=1.45;p.position.y=.08;g.add(p);cyl(.03,.03,.9,M(c,'wood'),0,0,0,6,p);box(.2,.3,.03,M(c,'wood'),0,.55,0,p)}
  else if(s==='puffin'){const b=seabird('puffin',g);b.scale.setScalar(.85);const f=sph(.15,M('#6a6660','fur',{scale:5}),0,.16,0,g);f.scale.set(.9,.85,1);g.remove(b);sph(.1,M('#6a6660','fur',{scale:5}),0,.32,.05,g);for(const s2 of [-1,1])sph(.022,M('#141214'),s2*.045,.35,.13,g);const bk=sph(.035,M('#3a3530'),0,.31,.15,g);bk.scale.z=1.5}
  else if(s==='key'){const t=new THREE.Mesh(new THREE.TorusGeometry(.07,.025,6,14),M(c,'metal',{metal:.85,rough:.3}));t.rotation.x=Math.PI/2;t.position.set(-.12,.03,0);g.add(t);box(.24,.03,.04,M(c,'metal',{metal:.85,rough:.3}),.06,.03,0,g);box(.03,.03,.08,M(c,'metal',{metal:.85}),.15,.03,.04,g)}
  else return null;return g}
const _im0=itemModel;itemModel=function(m){if(m){if(m.s==='stuffie')return plush(m.a,m.c,m.c2,m.shiny);if(m.s==='spinner')return spinnerM(m.st,m.c,m.c2,m.shiny);const r=smallThing(m);if(r)return r}return _im0(m)};
const _om0=ownModel;ownModel=function(a){if(a!=='seal'&&a!=='pelican')return _om0(a);const g=new THREE.Group(),eye=(x,y,z,s,p)=>{sph(s,M('#141214',null,{rough:.2}),x,y,z,p);sph(s*.32,M('#ffffff'),x+s*.3,y+s*.35,z+s*.6,p).castShadow=false};
  if(a==='seal'){const sk=M('#7d776e','fur',{scale:8,local:true,bump:.2}),lt=M('#b5ab9c','fur',{scale:8,local:true,bump:.2});const b=sph(.42,sk,0,.5,0,g);b.scale.set(.85,1.15,1.15);b.rotation.x=-.45;sph(.3,lt,0,.45,.18,g).scale.set(.85,1.1,.7);
    for(let i=0;i<6;i++)sph(.05,M('#5a554e',null,{rough:.8}),(hash(i)-.5)*.6,.35+hash(i*5)*.5,-.15-hash(i*3)*.2,g).castShadow=false;
    const h=new THREE.Group();h.position.set(0,1.08,.22);g.add(h);sph(.27,sk,0,0,0,h).scale.set(1,.92,1);const mz=sph(.13,lt,0,-.07,.21,h);mz.scale.set(1.35,.8,.9);sph(.045,M('#1a1616',null,{rough:.3}),0,-.01,.32,h);
    for(const s of [-1,1]){eye(s*.11,.07,.2,.055,h);for(let k=0;k<3;k++){const w=box(.16,.006,.006,M('#efe9df'),s*.17,-.06+k*.025,.27,h);w.rotation.z=s*(-.15+k*.15)}
      const fl=sph(.16,sk,s*.36,.42,.2,g);fl.scale.set(.35,.9,.5);fl.rotation.z=s*.5;const rf=sph(.16,sk,s*.17,.08,-.5,g);rf.scale.set(.6,.25,1.1)}}
  else{const wh=M('#ece8e0','fur',{scale:6,local:true,bump:.3}),gr=M('#8d8a84','fur',{scale:6,local:true,bump:.3}),org=M('#e0a040',null,{rough:.45}),pk=M('#e8a07a',null,{rough:.6});
    for(const s of [-1,1]){cyl(.035,.035,.5,org,s*.13,.25,0,6,g);const ft=box(.14,.03,.18,org,s*.13,.02,.05,g)}
    const b=sph(.36,wh,0,.85,0,g);b.scale.set(.95,.95,1.3);for(const s of [-1,1]){const w=sph(.3,gr,s*.3,.88,-.08,g);w.scale.set(.25,.75,1.25);const tp=sph(.14,M('#2e2a27','fur',{scale:6}),s*.3,.8,-.45,g);tp.scale.set(.3,.6,1)}
    const nk=cyl(.1,.13,.5,wh,0,1.3,.22,10,g);nk.rotation.x=.25;const h=new THREE.Group();h.position.set(0,1.62,.3);g.add(h);sph(.15,wh,0,0,0,h);sph(.07,M('#e8d6a0','fur',{scale:6}),0,.12,-.05,h).scale.set(1.2,.6,1.6);
    const ub=box(.09,.05,.62,org,0,-.03,.42,h);sph(.04,M('#c8574a'),0,-.03,.73,h);const pu=sph(.12,pk,0,-.12,.36,h);pu.scale.set(.7,.6,2.1);for(const s of [-1,1])eye(s*.1,.04,.08,.035,h)}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g};
function kit4(t,p,x,zz){
  if(t==='boat')boat(x,zz,p[3]||0,p[4]);else if(t==='traps')traps(x,zz);else if(t==='nets')nets(x,zz,p[3]||0);else if(t==='boll')boll(x,zz);else if(t==='barrel')barrel(x,zz);
  else if(t==='gull')gullRock(x,zz);else if(t==='birds')birds(x,zz,p[3],p[4],p[5],p[6]);else if(t==='flagp')flagp(x,zz);else if(t==='flags')flags(x,zz,p[3]);else if(t==='chest')chest(x,zz,p[3]||0);
  else if(t==='scope')scope(x,zz,p[3]||0);else if(t==='horn')horn(x,zz,p[3]||0);else if(t==='stn')stn(x,zz,p[3]||0,p[4],p[5]);else if(t==='shelfC')shelfC(x,zz,p[3]||0);
  else return false;return true}
/* collections: made (studio) + found (world; a shiny one shows up at night after you find the plain one) */
function grantMade(cat){const L=D.items.filter(i=>i.cat===cat&&i.made);if(!L.length)return;const un=L.filter(i=>!W.book[i.id]),ns=L.filter(i=>W.book[i.id]&&!W.shiny[i.id]);let it,sh=false;
  if(un.length&&(Math.random()<.85||!ns.length)){it=un[(Math.random()*un.length)|0];sh=Math.random()<.12}else if(ns.length){it=ns[(Math.random()*ns.length)|0];sh=true}else return;
  const isNew=!W.book[it.id];W.book[it.id]=1;if(sh)W.shiny[it.id]=1;const kind=cat==='spin'?'spinner':'stuffie';
  setTimeout(()=>{banner(sh?(isNew?'New shiny '+kind+'!':'It came out shiny!'):'New '+kind+' for your shelf',it.name);S('yay');$('wBookBtn').classList.add('ping');setTimeout(()=>$('wBookBtn').classList.remove('ping'),1600)},1500);persist();rebuildShelves()}
function giveCol(id){const it=IB[id];if(!it||W.book[id])return;W.book[id]=1;banner('New '+(it.cat==='spin'?'spinner':'stuffie'),it.name);S('yay');persist();rebuildShelves()}
function shinyFind(f){if(!f.it.z||!COLC[f.it.cat]||f.sh)return;const g=itemModel(Object.assign({},f.it.m,{shiny:true}));g.position.copy(f.g.position);G.add(g);G.remove(f.g);f.g=g;f.sh=1;if(f.gl)f.gl.material&&f.gl.material.color&&f.gl.material.color.set('#ffd75a')}
const _fv0=findVisible;findVisible=function(f){if(COLC[f.it.cat]&&W.book[f.it.id])return !!f.it.z&&isNight()&&!W.shiny[f.it.id];return _fv0(f)};
const _col0=collect;collect=function(f){const it=f.it;if(COLC[it.cat]&&W.book[it.id]){W.shiny[it.id]=1;if(f.g)f.g.visible=false;if(f.gl)f.gl.visible=false;banner('Shiny found!',it.name);S('yay');if(typeof addHearts==='function')addHearts(2,new V3(f.x,f.y+1.4,f.z));persist();rebuildShelves();return}
  _col0(f);if(COLC[it.cat]){shinyFind(f);rebuildShelves();if(it.z)setTimeout(()=>toast('Psst... shiny ones come out at night.'),2600)}};
const _fin0=finish;finish=function(q){_fin0(q);if(q.rw&&q.rw.col)setTimeout(()=>giveCol(q.rw.col),3400)};
const _oe0=onEvent;onEvent=function(k){_oe0(k);if(GAME==='purrch'&&k==='print')grantMade('spin');if(GAME==='cay'&&k==='crochet')grantMade('stuf')};
const _act0=act;act=function(){if(near&&near.k==='stn'&&state==='play'){openStation(near.st);nearKey='~';return}_act0()};
function r4Init(){W.shiny=W.shiny||{};for(const f of finds)if(COLC[f.it.cat]&&W.book[f.it.id])shinyFind(f);regSpin=true;for(const f of finds)if(f.it.m&&f.it.m.s==='spinner')f.g.traverse(o=>{if(o.parent===f.g&&o!==f.g)spinA.push(o)});regSpin=false;rebuildShelves()}
let r4N=false;function r4Tick(dt,t){for(const b of boatsA){b.g.position.y=Math.sin(t*1.1+b.ph)*.06;b.g.rotation.z=Math.sin(t*.8+b.ph)*.03}
  for(const s of spinA)s.rotation.y+=dt*5;const n=isNight();if(n!==r4N){r4N=n;refreshFinds()}}

/* ================= R5: THE LINK — sister items, sister doors, the ferry (shared project), homes that grow, decor slots, Gil the axolotl =================
   Pasted into world.js by s10.py (after the R4 block). Wraps existing engine functions the same way R4 does. */
let ifcs=[],sdoorsR5=[],homeBoards=[],dslots=[];
const SIS_CAT=GAME==='purrch'?'stuf':'spin',MY_CAT=GAME==='purrch'?'spin':'stuf';
const sisList=()=>D.items.filter(i=>i.cat==='sis');
const myMade=()=>D.items.filter(i=>i.made&&i.cat===MY_CAT);
function sisCounts(){const s=save.s6||{};return{g:(s.keep||[]).filter(k=>k.t==='gift').length,c:sisList().filter(i=>W.book[i.id]).length}}
function sisFlags(){const n=sisCounts();for(const k of [1,2,3]){if(n.g>=k)W.fl['sis_g'+k]=1;if(n.c>=k)W.fl['sis_c'+k]=1}if(n.g+n.c>=1)W.fl.sis_any=1;if(n.g+n.c>=2)W.fl.sis_any2=1}
function needOk(nd){if(!nd)return true;const n=sisCounts();return n.g>=(nd.gift||0)&&n.c>=(nd.col||0)}
const _aa5=autoAdvance;autoAdvance=function(){try{sisFlags()}catch(e){}_aa5()};
/* received from the sister (called by S6 when a kind-3 code is opened) */
function sisGot(idx,shiny){const it=sisList()[idx];if(!it)return null;const isNew=!W.book[it.id];W.book[it.id]=1;if(shiny)W.shiny[it.id]=1;
  persist();rebuildShelves();autoAdvance();refreshMarks();try{$('wBookBtn').classList.add('ping');setTimeout(()=>$('wBookBtn').classList.remove('ping'),1600)}catch(e){}return{it,isNew}}
function ferryGot(n){W.fl['sis_f'+n]=1;autoAdvance();persist();refreshMarks()}
/* a ferry stage code can be shown once you reach that stage's swap step (and forever after) */
function ferryReady(n){const q=QB['f'+n];if(!q)return false;if(W.done[q.id])return true;const st=W.q[q.id];if(!st)return false;const i=q.steps.findIndex(s=>s.do==='flag'&&s.fl==='sis_f'+n);return i>=0&&st.s>=i}
function sendList(){return myMade().map((it,i)=>({i,it,own:!!W.book[it.id],shiny:!!W.shiny[it.id],thumb:itemThumb(Object.assign({},it,{m:Object.assign({},it.m,{shiny:!!W.shiny[it.id]})}))}))}
function sisThumb(it){return itemThumb(it)}

/* ---------- props ---------- */
function ifc(fl,p,cx,cz,not){const g0=G,sub=new THREE.Group();g0.add(sub);G=sub;const c0=colliders.length;try{kit(p[0],p,cx+p[1],cz+p[2])}catch(e){console.warn('ifc',p[0],e)}G=g0;
  const cs=colliders.slice(c0).map(c=>({c,y0:c.min.y,y1:c.max.y}));for(const o of cs){o.c.min.y=-50;o.c.max.y=-49}sub.visible=false;ifcs.push({g:sub,fl,not,cs,on:false})}
function ifcTick(){for(const d of ifcs){const v=!!W.fl[d.fl]&&!(d.not&&W.fl[d.not]);if(v===d.on)continue;d.on=v;d.g.visible=v;for(const o of d.cs){o.c.min.y=v?o.y0:-50;o.c.max.y=v?o.y1:-49}}}
function ferry(x,z,rot,st){const g=grp(x,z,rot),wd=M('#8a6c4e','wood',{scale:.45,bump:1.2}),dk=M('#5a4634','wood',{scale:.8,local:true}),stn=M('#9a9488','rock',{scale:.6});
  const cradle=()=>{for(const s of [-1,1]){box(2.4,.5,.6,stn,0,.25,s*2.3,g);box(.25,.7,.25,dk,-1,.7,s*2.3,g);box(.25,.7,.25,dk,1,.7,s*2.3,g)}};
  if(st===1){cradle();box(.32,.32,7.2,dk,0,.85,0,g);box(.28,1.6,.28,dk,0,1.6,3.5,g).rotation.x=-.25;box(.28,1.3,.28,dk,0,1.5,-3.5,g).rotation.x=.3;
    for(let i=0;i<7;i++){const zz=-3+i,w=.7+Math.sin((i+.5)/7*Math.PI)*.75;for(const s of [-1,1]){const r=box(.13,1.4,.13,wd,s*w,1.45,zz,g);r.rotation.z=-s*.42}}
    box(2.2,.08,.9,wd,0,1,-.2,g);solidR(x,z,2.6,7.6,1.1,rot);return}
  const water=st===3,y0=water?-.15:.85,hc=water?'#3f5f8a':'#a0805e';
  if(!water)cradle();
  const hm=M(hc,'wood',{scale:.6,local:true});const h=sph(1,hm,0,y0+.15,0,g);h.scale.set(1.55,.72,3.9);
  if(water){const band=sph(1.005,M('#c8674a','wood',{scale:.6,local:true}),0,y0+.42,0,g);band.scale.set(1.56,.2,3.92)}
  box(2.9,.12,6.6,wd,0,y0+.72,0,g);
  const wh=M(water?'#efe9df':'#cdbfa8','plaster',{scale:.5});box(1.9,1.25,2.3,wh,0,y0+1.4,-.9,g);box(2.2,.12,2.6,M(water?'#5fb7c4':'#7a6046','tile',{scale:.6}),0,y0+2.08,-.9,g);
  for(const s of [-1,1])box(.05,.5,1.2,M('#9fb7c4',null,{metal:.2,rough:.15}),s*.96,y0+1.55,-.9,g);
  for(let i=0;i<9;i++){const zz=-3+i*.75;for(const s of [-1,1])cyl(.04,.04,.55,dk,s*1.38,y0+1,zz,6,g)}for(const s of [-1,1])box(.06,.06,6.2,dk,s*1.38,y0+1.27,0,g);
  if(water){cyl(.24,.28,1.1,M('#c8674a','metal',{metal:.3,rough:.5}),0,y0+2.6,-1.5,12,g);cyl(.26,.26,.16,M('#2e2a27'),0,y0+3.2,-1.5,12,g);
    for(const [lx,lz] of [[-1.38,2.9],[1.38,2.9],[-1.38,-3],[1.38,-3]]){cyl(.03,.03,.6,dk,lx,y0+1.55,lz,6,g);const l=sph(.12,LM(),lx,y0+1.9,lz,g);l.castShadow=false}
    cyl(.05,.05,2.6,dk,0,y0+2,2.4,6,g);const fl=new THREE.Mesh(new THREE.PlaneGeometry(.9,.55),new THREE.MeshStandardMaterial({color:'#e0b450',side:THREE.DoubleSide,roughness:.8}));fl.position.set(.45,y0+3,2.4);g.add(fl);
    plate('PURRCH & CAY','#2b2622',.26,g,0,y0+1.35,.27,1.7);boatsA.push({g,ph:x*.7+z})}
  else plate('GIL\'S FERRY','#efe6d6',.22,g,0,y0+1.35,.27,1.6);
  solidR(x,z,2.9,7.4,y0+.78,rot)}
function den(x,z,rot){const g=grp(x,z,rot);for(const s of [-1,1]){const r=REAL.rock('#8f877b',1.1,1.3,1.4,s+7);r.position.set(s*1.3,.5,0);g.add(r)}const t=REAL.rock('#978f82',2.4,.7,1.5,9);t.position.set(0,1.55,0);g.add(t);
  const hy=M('#d9c27a','fabric',{scale:.6});const b=sph(.8,hy,0,.05,.1,g);b.scale.set(1.2,.3,1);solidR(x,z,4,1.6,1.2,rot,0)}
function plushP(x,z,y,a,c,c2,s){const m=itemModel({s:'stuffie',a,c,c2});m.scale.setScalar(s||1);m.position.set(x,y||0,z);m.rotation.y=Math.random()*6;G.add(m)}
function sisdoor(x,z,id){const d=(D.sdoor||[]).find(o=>o.id===id);if(!d)return;const zn=zoneAt(x,z),rot=d.rot!=null?d.rot:Math.atan2((zn?zn.c[0]:0)-x,(zn?zn.c[1]:0)-z);
  const g=grp(x,z,rot),wood=d.style==='wood';
  if(!wood){const r=REAL.rock('#8a857a',2.6,2.4,1.8,17);r.position.set(0,1,-.6);g.add(r);const m=REAL.rock('#6f7a5a',1.2,.3,.8,3);m.position.set(.7,2.1,-.2);g.add(m);solidR(x,z,2.6,1.6,2.2,rot)}
  else{const fr=M('#4a3626','wood',{scale:1,local:true});box(1.7,.16,.3,fr,0,2.05,0,g);for(const s of [-1,1])box(.16,2.1,.3,fr,s*.85,1.05,0,g)}
  const nook=box(1.3,1.8,.2,M('#141110',null,{rough:1}),0,.9,wood?-.12:.12,g);nook.castShadow=false;
  const slab=new THREE.Group();g.add(slab);const dm=M(d.col||'#7a5a3e','wood',{scale:.7,local:true});box(1.36,1.86,.16,dm,0,.93,wood?.04:.26,slab);cyl(.07,.07,.08,M('#c9a24a','metal',{metal:.7,rough:.3}),.45,.95,wood?.14:.36,10,slab).rotation.x=Math.PI/2;
  const cv=document.createElement('canvas');cv.width=256;cv.height=128;const gg=cv.getContext('2d');gg.strokeStyle='#f0c8e0';gg.lineWidth=6;
  gg.beginPath();gg.arc(108,64,26,0,Math.PI*2);gg.stroke();gg.beginPath();gg.arc(148,64,26,0,Math.PI*2);gg.stroke();
  const tx=new THREE.CanvasTexture(cv);const gl=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.55),new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:.7,depthWrite:false}));gl.position.set(0,1.45,wood?.13:.35);slab.add(gl);
  const c=solidR(x,z,1.5,.6,2,rot);const o={g:slab,c,fl:d.fl,h:2.1,open:false,gl};sdoors.push(o);
  const fx=x+Math.sin(rot)*1.3,fz=z+Math.cos(rot)*1.3;sdoorsR5.push({d,x:fx,z:fz})}
function hboard(x,z,rot){const g=grp(x,z,rot),wd=M('#5e4632','wood',{scale:1,local:true});for(const s of [-1,1])box(.12,1.5,.12,wd,s*.6,.75,0,g);
  box(1.5,1,.08,wd,0,1.4,0,g);const cv=document.createElement('canvas');cv.width=256;cv.height=170;const c=cv.getContext('2d');c.fillStyle='#e9e2d0';c.fillRect(0,0,256,170);c.strokeStyle='#3f5f8a';c.lineWidth=4;
  c.strokeRect(40,60,110,80);c.beginPath();c.moveTo(30,62);c.lineTo(95,18);c.lineTo(160,62);c.stroke();c.strokeRect(170,90,50,50);c.strokeRect(80,95,30,45);c.fillStyle='#2b2622';c.font='bold 22px sans-serif';c.fillText('HOME PLANS',60,162);
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const pl=new THREE.Mesh(new THREE.PlaneGeometry(1.36,.9),new THREE.MeshStandardMaterial({map:tx,roughness:.85}));pl.position.set(0,1.4,.05);g.add(pl);
  solidR(x,z,1.5,.4,1.9,rot);homeBoards.push({x:x+Math.sin(rot)*1.1,z:z+Math.cos(rot)*1.1})}
function dslot(x,z,id,lvl){const g=grp(x,z,0);const st=M('#b8b0a2','rock',{scale:.5});cyl(.42,.48,.5,st,0,.25,0,18,g);cyl(.5,.5,.06,M('#6e5236','wood'),0,.53,0,18,g);
  const holder=new THREE.Group();holder.position.y=.56;g.add(holder);g.visible=false;dslots.push({id,x,z,lvl:lvl||0,g,holder,cur:null})}
function kit5(t,p,x,zz){
  if(t==='ferry')ferry(x,zz,p[3]||0,p[4]||1);else if(t==='den')den(x,zz,p[3]||0);else if(t==='plushP')plushP(x,zz,p[3],p[4],p[5],p[6],p[7]);else if(t==='sisdoor')sisdoor(x,zz,p[3]);
  else if(t==='hboard')hboard(x,zz,p[3]||0);else if(t==='dslot')dslot(x,zz,p[3],p[4]);else return false;return true}
const _k4r5=kit4;kit4=function(t,p,x,zz){if(kit5(t,p,x,zz))return true;return _k4r5(t,p,x,zz)};

/* ---------- homes that grow ---------- */
function homeLvl(){return W.fl.home3?3:W.fl.home2?2:W.fl.home1?1:0}
function bookN(){return Object.keys(W.book).length}
function homeReq(n){const L=D.home[n-1];if(!L)return null;const r=[];
  if(L.ch)r.push([`Finish Chapter ${L.ch}`,!!W.chDone[L.ch]]);if(L.book)r.push([`${L.book} things in your book (${Math.min(bookN(),L.book)}/${L.book})`,bookN()>=L.book]);
  if(L.sis){const n2=sisCounts();r.push([`${L.sis} things from your sister (${Math.min(n2.g+n2.c,L.sis)}/${L.sis})`,n2.g+n2.c>=L.sis])}
  r.push([`${L.cost} ${D.cur||'hearts'} (you have ${save.hearts})`,save.hearts>=L.cost]);return r}
function openHome(){const lv=homeLvl();let h=`<div class="whead"><h2>${esc(D.homeName||'Your home')}</h2><span>Level ${lv} / 3</span></div><div class="r5lv">`;
  D.home.forEach((L,i)=>{const n=i+1,done=lv>=n,next=n===lv+1,req=next?homeReq(n):null,ok=req&&req.every(x=>x[1]);
    h+=`<div class="r5row ${done?'done':''} ${next?'next':''}"><div><b>${n}. ${esc(L.name)}</b><small>${esc(L.d)}</small>`;
    if(next)h+='<ul>'+req.map(x=>`<li class="${x[1]?'ok':''}">${x[1]?'✓':'·'} ${esc(x[0])}</li>`).join('')+'</ul>';
    h+=`</div>${done?'<em>Built</em>':next?`<button class="big ${ok?'':'ghost'}" data-build="${n}" ${ok?'':'disabled'}>Build</button>`:'<em class="lk">Later</em>'}</div>`});
  h+=`</div><p class="small">Decor spots: ${dslots.filter(s=>s.lvl<=lv).length} open. Walk up to a stand and tap Decorate.</p><button class="s6x" data-x>Close</button>`;openO('wHome',h);
  const b=$('wHome').querySelector('[data-build]');if(b)b.onclick=()=>{const n=+b.dataset.build,L=D.home[n-1];if(!homeReq(n).every(x=>x[1]))return;
    save.hearts-=L.cost;try{updateHud()}catch(e){}W.fl['home'+n]=1;persist();closeO();S('yay');sparkle(new V3(player.pos.x,player.pos.y+1.5,player.pos.z),'#ffe08a');setTimeout(()=>{banner('Home upgraded',L.name);if(L.msg)toast(L.msg)},300);refreshDecor()}}
const DECOR_CATS={stuf:1,spin:1,sis:1,find:1,charm:1,pets:1,life:1,crit:1};
function decorList(){return D.items.filter(i=>W.book[i.id]&&DECOR_CATS[i.cat]&&i.m&&!i.spot)}
function openDecor(sl){const L=decorList(),cur=W.decor[sl.id];
  let h=`<div class="whead"><h2>Decorate</h2><span>${L.length} things</span></div><p class="small">Pick something to show off on this stand.</p><div class="wgrid r5dec">`;
  h+=`<button class="wcell got ${!cur?'on':''}" data-it=""><div class="wsec">×</div><b>Empty</b></button>`;
  for(const it of L){const th=itemThumb(Object.assign({},it,{m:Object.assign({},it.m,{shiny:!!W.shiny[it.id]})}));h+=`<button class="wcell got ${cur===it.id?'on':''} ${W.shiny[it.id]?'shiny':''}" data-it="${it.id}">${th?`<img src="${th}" alt="">`:''}<b>${esc(it.name)}</b></button>`}
  h+='</div><button class="s6x" data-x>Close</button>';openO('wDecor',h);
  $('wDecor').querySelectorAll('[data-it]').forEach(b=>b.onclick=()=>{const v=b.dataset.it;if(v)W.decor[sl.id]=v;else delete W.decor[sl.id];persist();refreshDecor();closeO();if(v){S('yay');toast(IB[v].name+' looks great there.')}})}
function refreshDecor(){const lv=homeLvl();for(const s of dslots){s.g.visible=s.lvl<=lv;const v=s.lvl<=lv?W.decor[s.id]||null:null;if(v===s.cur)continue;s.cur=v;s.holder.clear();if(!v||!IB[v])continue;const it=IB[v];
  regSpin=true;let m;try{m=itemModel(Object.assign({},it.m,{shiny:!!W.shiny[it.id]}))}catch(e){m=null}regSpin=false;if(!m)continue;
  const bb=new THREE.Box3().setFromObject(m),sz=bb.getSize(new V3()),k=Math.min(1.6,.75/Math.max(.05,sz.y,sz.x*.8,sz.z*.8));m.scale.multiplyScalar(k);m.position.y=-bb.min.y*k;s.holder.add(m);
  if(W.shiny[it.id]){const gsp=glowSprite(0,0,0,.6,'#ffd75a');G.remove(gsp);gsp.position.set(0,.5,0);s.holder.add(gsp)}}}

/* ---------- interaction: sister doors, home board, decor stands ---------- */
function r5Near(){if(state!=='play')return null;const p=player.pos;let bd=2.4,nn=null;
  for(const s of sdoorsR5){if(W.fl[s.d.fl])continue;const d=Math.hypot(p.x-s.x,p.z-s.z);if(d<bd&&p.y<2){bd=d;nn={k:'sdoor',s,label:needOk(s.d.need)?s.d.label:'Locked: '+s.d.lock}}}
  for(const b of homeBoards){const d=Math.hypot(p.x-b.x,p.z-b.z);if(d<bd){bd=d;nn={k:'hb',label:'Home plans'}}}
  const lv=homeLvl();for(const s of dslots){if(s.lvl>lv)continue;const d=Math.hypot(p.x-s.x,p.z-s.z);if(d<Math.min(bd,1.9)){bd=d;nn={k:'ds',s,label:'Decorate'}}}
  return nn}
const _act5=act;act=function(){if(near&&state==='play'){
  if(near.k==='sdoor'){const s=near.s;audioUnlock();if(!needOk(s.d.need)){wNudge(s.d.lockMsg||('This needs '+s.d.lock+'. Ask your sister on Sister Link!'));return}
    W.fl[s.d.fl]=1;banner('Sister door opened',s.d.name);if(s.d.msg)setTimeout(()=>toast(s.d.msg),900);S('yay');persist();refreshFinds();autoAdvance();nearKey='~';return}
  if(near.k==='hb'){audioUnlock();openHome();nearKey='~';return}
  if(near.k==='ds'){audioUnlock();openDecor(near.s);nearKey='~';return}}
  _act5()};
/* Gil the axolotl */
const _om5=ownModel;ownModel=function(a){if(a!=='axolotl')return _om5(a);const g=new THREE.Group(),sk=M('#e8a6b8','fur',{scale:10,local:true,bump:.12}),bl=M('#f2c4d0','fur',{scale:10,local:true,bump:.1}),gm=M('#d9506e',null,{rough:.6});
  const b=sph(.36,sk,0,.38,0,g);b.scale.set(.95,.8,1.45);sph(.3,bl,0,.3,.08,g).scale.set(.85,.6,1.3);
  const t=sph(.22,sk,0,.4,-.6,g);t.scale.set(.5,.9,1.8);const fin=sph(.2,M('#f0b8c8',null,{rough:.7,transparent:true,opacity:.85}),0,.48,-.75,g);fin.scale.set(.12,1.1,2.1);
  for(const x of [-.28,.28])for(const z of [-.3,.3]){const l=cyl(.07,.06,.3,sk,x,.14,z,8,g);l.rotation.z=x>0?-.5:.5;for(const f of [-1,0,1])sph(.035,sk,x*1.35+f*.03,.02,z+f*.05,g)}
  const h=new THREE.Group();h.position.set(0,.62,.42);g.add(h);const hd=sph(.33,sk,0,0,0,h);hd.scale.set(1.25,.82,1);
  for(const s of [-1,1])for(let i=0;i<3;i++){const st=new THREE.Group();st.position.set(s*.36,.1-i*.06,-.08+i*.02);st.rotation.z=s*(.55+i*.45);st.rotation.y=s*-.3;h.add(st);
    cyl(.025,.03,.36,gm,0,.18,0,6,st);for(let k=0;k<5;k++){const f=sph(.045,gm,0,.08+k*.06,0,st);f.scale.set(1.6,.5,.8)}}
  for(const s of [-1,1]){sph(.05,M('#141214',null,{rough:.2}),s*.2,.07,.27,h);sph(.016,M('#ffffff'),s*.2+.015,.09,.31,h).castShadow=false}
  const sm=new THREE.Mesh(new THREE.TorusGeometry(.13,.014,6,16,Math.PI),M('#7a3a4a'));sm.rotation.z=Math.PI;sm.position.set(0,-.05,.31);sm.rotation.x=.25;h.add(sm);
  for(const s of [-1,1])sph(.04,M('#f4b0c0',null,{rough:.8}),s*.24,-.03,.25,h).scale.set(1,.6,.4);
  return g};
function r5Init(){W.decor=W.decor||{};sisFlags();refreshDecor();ifcTick()}
let r5T=0;function r5Tick(dt,t){ifcTick();r5T+=dt;if(r5T>1){r5T=0;const lv=homeLvl();if(lv!==r5Init.lv){r5Init.lv=lv;refreshDecor()}}}

/* ================= R6: Chapter 3 + finale show, mystery slot (sealed door), run mode, Space = interact =================
   Pasted into world.js by s11.py (after the R5 block). Wraps engine functions the same way R4/R5 do. */
let gathered=false,mysDoors=[],finShow=null,fwList=[],crowdG=null,dotT=null;
/* ---------- run mode: Shift (PC) or the hold-to-run button under Jump (tablet) ---------- */
window.__run=false;let runKey=false,runBtn=false;
function setRun(){window.__run=runKey||runBtn;const b=$('wRun');if(b)b.classList.toggle('down',window.__run)}
addEventListener('keydown',e=>{if(e.code==='ShiftLeft'||e.code==='ShiftRight'){runKey=true;setRun()}});
addEventListener('keyup',e=>{if(e.code==='ShiftLeft'||e.code==='ShiftRight'){runKey=false;setRun()}});
addEventListener('blur',()=>{runKey=false;runBtn=false;setRun()});
function runUI(){const j=$('jump');if(!j||$('wRun'))return;const b=document.createElement('button');b.id='wRun';b.textContent='Run';b.setAttribute('aria-label','Hold to run');j.parentNode.insertBefore(b,j.nextSibling);
  b.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();runBtn=true;setRun();try{b.setPointerCapture(e.pointerId)}catch(_){}audioUnlock()});
  for(const t of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>{runBtn=false;setRun()})}
/* Space = tap whatever box is showing (world box first, then the game's own action bar) */
function spaceAct(){if(near){act();return}const b=document.querySelector('#act.on #actBtns button');if(b){audioUnlock();b.click()}}

/* ---------- mystery slot: a sealed door in each world. Adam's Chapter 4 opens it with flag 'mys_open'. ---------- */
function mysdoor(x,z,rot){const g=grp(x,z,rot);const r=REAL.rock('#6f6a62',2.6,2.6,1.6,23);r.position.set(0,1.1,-1.9);g.add(r);for(const sx of [-1,1]){const pl=REAL.rock('#77726a',.8,2.4,.9,30+sx);pl.position.set(sx*1.15,1,-.3);g.add(pl)}box(2.6,.35,.9,M('#5e5a54','rock',{scale:.5}),0,2.2,-.25,g);
  const nook=box(1.4,2,.2,M('#0e0c0b',null,{rough:1}),0,1,.15,g);nook.castShadow=false;
  const slab=new THREE.Group();g.add(slab);box(1.46,2.06,.18,M('#5a5650','rock',{scale:.5,rough:.9}),0,1.03,.3,slab);{const gs=glowSprite(0,0,0,1.6,'#9fd0ff');G.remove(gs);gs.position.set(0,1.15,.6);slab.add(gs)}
  const cv=document.createElement('canvas');cv.width=128;cv.height=128;const c=cv.getContext('2d');c.strokeStyle='#9fd0ff';c.lineWidth=7;c.lineCap='round';
  c.beginPath();c.arc(64,46,22,Math.PI*1.05,Math.PI*2.25);c.stroke();c.beginPath();c.moveTo(70,66);c.lineTo(64,80);c.stroke();c.beginPath();c.arc(64,100,4,0,7);c.fillStyle='#9fd0ff';c.fill();
  c.beginPath();c.arc(64,64,58,0,7);c.lineWidth=3;c.globalAlpha=.5;c.stroke();
  const tx=new THREE.CanvasTexture(cv);const gl=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));gl.position.set(0,1.15,.4);slab.add(gl);
  const cl=solidR(x,z,1.6,.7,2.2,rot);sdoors.push({g:slab,c:cl,fl:'mys_open',h:2.2,open:false,gl});solidR(x-Math.sin(rot)*1.6,z-Math.cos(rot)*1.6,3,2,2.6,rot);
  mysDoors.push({x:x+Math.sin(rot)*1.4,z:z+Math.cos(rot)*1.4,gl})}
const _k5r6=kit4;kit4=function(t,p,x,zz){if(t==='mysdoor'){mysdoor(x,zz,p[3]||0);return true}return _k5r6(t,p,x,zz)};
function r6Near(){if(state!=='play')return null;const p=player.pos;for(const m of mysDoors){if(W.fl.mys_open)continue;if(Math.hypot(p.x-m.x,p.z-m.z)<2.3&&p.y<2)return{k:'mys',label:'A sealed door'}}return null}

/* ---------- finale: a 'use' step with fin:1 starts the show ---------- */
const _act6=act;act=function(){if(near&&state==='play'){
  if(near.k==='mys'){audioUnlock();W.mys.seen=(W.mys.seen||0)+1;persist();S('tap');toast((D.mys&&D.mys.line)||'It will not open. Not yet...');nearKey='~';return}
  if(near.k==='use'&&near.s.fin){const r=near;audioUnlock();if(r.s.msg)toast(r.s.msg);advance(r.q);nearKey='~';startFinale();return}}
  _act6()};
function finSpot(){const f=D.finale;const [x,z]=abs(f.z,f.stage);return{x,z,f}}
function gatherNPCs(on){const {x,z,f}=finSpot();const L=npcs.slice(),n=L.length;
  L.forEach((o,i)=>{if(on){if(!o.home)o.home={x:o.x,z:o.z,yaw:o.g.rotation.y};const a=f.arc[0]+(f.arc[1]-f.arc[0])*(n<2?.5:i/(n-1)),rr=f.rad+(i%2)*1.6;
      const nx=x+Math.sin(a)*rr,nz=z+Math.cos(a)*rr;mvNpc(o,nx,nz,Math.atan2(x-nx,z-nz))}
    else if(o.home){mvNpc(o,o.home.x,o.home.z,o.home.yaw);o.home=null}})}
function mvNpc(o,x,z,yaw){o.g.position.set(x,o.g.position.y,z);o.g.rotation.y=yaw;o.yaw0=yaw;if(o.mk)o.mk.position.set(x,o.h+.7,z);if(o.nt)o.nt.position.set(x,o.h+.25,z);o.x=x;o.z=z}
function buildCrowd(){if(crowdG){scene.remove(crowdG);crowdG=null}const {x,z,f}=finSpot();const L=D.items.filter(i=>i.cat===f.crowdCat&&W.book[i.id]&&i.m);if(!L.length)return;
  crowdG=new THREE.Group();scene.add(crowdG);L.forEach((it,i)=>{let m;try{m=itemModel(Object.assign({},it.m,{shiny:!!W.shiny[it.id]}))}catch(e){return}
    const bb=new THREE.Box3().setFromObject(m),sz=bb.getSize(new V3()),k=Math.min(1.8,(f.crowdCat==='pets'?.9:.6)/Math.max(.1,sz.y));m.scale.multiplyScalar(k);
    const a=f.carc[0]+(f.carc[1]-f.carc[0])*(L.length<2?.5:i/(L.length-1)),rr=f.crad+(i%3)*.7;const px=x+Math.sin(a)*rr,pz=z+Math.cos(a)*rr;m.position.set(px,-bb.min.y*k,pz);m.rotation.y=Math.atan2(x-px,z-pz);m.userData.ph=i*.7;crowdG.add(m)})}
function dotTex(){if(dotT)return dotT;const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.7)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32);dotT=new THREE.CanvasTexture(c);return dotT}
function fwBurst(x,y,z,col){const n=80,pos=new Float32Array(n*3),vel=[];for(let i=0;i<n;i++){pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;const u=Math.random()*2-1,th=Math.random()*6.283,s=Math.sqrt(1-u*u),sp=5+Math.random()*2.2;vel.push([s*Math.cos(th)*sp,u*sp,s*Math.sin(th)*sp])}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));const m=new THREE.PointsMaterial({color:col,size:.55,map:dotTex(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
  const p=new THREE.Points(geo,m);p.frustumCulled=false;scene.add(p);fwList.push({p,vel,t:0});try{blip(180+Math.random()*80,.35,'sine',.08,.4)}catch(e){}}
function fwTick(dt){for(let i=fwList.length-1;i>=0;i--){const f=fwList[i];f.t+=dt;const a=f.p.geometry.attributes.position;for(let k=0;k<f.vel.length;k++){const v=f.vel[k];v[1]-=3.2*dt;v[0]*=.985;v[1]*=.985;v[2]*=.985;a.array[k*3]+=v[0]*dt;a.array[k*3+1]+=v[1]*dt;a.array[k*3+2]+=v[2]*dt}
  a.needsUpdate=true;f.p.material.opacity=Math.max(0,1-f.t/1.9);if(f.t>1.9){scene.remove(f.p);f.p.geometry.dispose();f.p.material.dispose();fwList.splice(i,1)}}}
function startFinale(){if(finShow)return;W.fl.fin3=1;persist();if(W.tod>.2&&W.tod<.8)W.tod=.88;gatherNPCs(true);buildCrowd();finShow={t:0,t0:performance.now(),next:.6};const {x,z}=finSpot();
  camYaw=Math.atan2(player.pos.x-x,player.pos.z-z);camPitch=.12;camDist=Math.max(camDist,9);banner(D.finale.title,D.finale.sub);S('yay');try{refreshFinds()}catch(e){}}
function finTick(dt){if(!finShow)return;const s=finShow;s.t=(performance.now()-s.t0)/1000;const {x,z,f}=finSpot();
  if(s.t>s.next&&s.t<13){s.next=s.t+.45+Math.random()*.5;const cols=f.cols;{const dx=x-player.pos.x,dz=z-player.pos.z,dl=Math.hypot(dx,dz)||1,ux=dx/dl,uz=dz/dl,d=9+Math.random()*7,sd=(Math.random()-.5)*16;fwBurst(x+ux*d-uz*sd,7.5+Math.random()*5,z+uz*d+ux*sd,cols[(Math.random()*cols.length)|0])}}
  if(s.t>13.5&&!s.card){s.card=1;finCard()}}
function finCard(){const f=D.finale;const pets=D.items.filter(i=>i.cat===f.crowdCat),pg=pets.filter(i=>W.book[i.id]).length,sec=D.items.filter(i=>i.cat==='sec'),sg=sec.filter(i=>W.book[i.id]).length;
  openO('wFin',`<div class="r6fin"><small>Chapter 3 complete</small><h2>${esc(f.title)}</h2><p>${esc(f.thanks)}</p>
   <div class="r6st"><div><b>${pg}/${pets.length}</b><span>${esc(f.crowdName)}</span></div><div><b>${sg}/${sec.length}</b><span>Secrets</span></div><div><b>${Object.keys(W.book).length}</b><span>In your book</span></div></div>
   <p class="r6m">${esc(f.next)}</p><button class="big" data-x>Keep exploring</button></div>`);
  const el=$('wFin');const done=()=>{if(!finShow)return;finShow=null;gathered=true};el.querySelectorAll('[data-x]').forEach(b=>b.addEventListener('click',done));el.addEventListener('click',e=>{if(e.target===el)done()})}
function r6Tick(dt,t){fwTick(dt);finTick(dt);if(gathered&&curZone!==D.finale.z){gathered=false;gatherNPCs(false)}if(crowdG)for(const m of crowdG.children)m.rotation.z=Math.sin(t*4+m.userData.ph)*.06;
  for(const m of mysDoors)m.gl.material.opacity=.7+Math.sin(t*1.7)*.3}
/* storm: while the storm is on (before the finale), rain rolls in a lot more */
const _wr6=weatherRoll;weatherRoll=function(){_wr6();if(W.fl.storm&&!W.fl.fin3&&W.wx!=='rain'&&((W.day*4+((W.tod*4)|0))%3!==0)){W.wx='rain';if(ready)toast('The storm rolls in. Rain again!')}};
function r6Init(){runUI();if(W.fl.fin3)buildCrowd()}

/* ---------- zones ---------- */
function buildZone(z){const [cx,cz]=z.c;BZ=z.id;
  const g=z.ground||['#cdb88f','sand',.3];
  if(!z.home){cyl(z.r+.4,z.r+6,1.5,M('#bca67e','sand',{scale:.35}),cx,-.9,cz,64).castShadow=false;
  cyl(z.r+.6,z.r+1.6,.3,M(z.edge||'#cdb88f','sand',{scale:.3,bump:1.3}),cx,-.25,cz,64).castShadow=false;
  cyl(z.r-.6,z.r,.2,M(g[0],g[1],{scale:g[2],bump:1.1}),cx,-.1,cz,64).castShadow=false;
  for(let i=0;i<18;i++){const a=i*.37*TAU/1.9+cx,rr=z.r-1+(i%3)*.4;const r=REAL.rock(RKP()[i%3],.3+(i%4)*.12,.2+(i%3)*.08,.3,i+cx|0);r.position.set(cx+Math.cos(a)*rr,-.08,cz+Math.sin(a)*rr);G.add(r)}}
  for(const p of z.props||[]){const t=p[0],x=cx+p[1],y0=0,zz=cz+p[2];
    if(t==='if'){iff(p[1],p[2],cx,cz);continue}
    if(t==='ifc'){ifc(p[1],p[2],cx,cz,p[3]);continue}
    if(kit(t,p,x,zz))continue;
    if(t==='b'){const [,,,w,d,h,c,roof,lab]=p;const wm=M(c,'plaster',{scale:.45,bump:.8});box(w,h,d,wm,x,h/2,zz);solid(x,zz,w,d,h);
      const rf=box(w+.6,.35,d+.6,M(roof,'tile',{scale:.6}),x,h+.17,zz);rf.castShadow=true;
      const face=zz<cz?1:-1;box(1.3,2.1,.08,M('#4a3626','wood',{scale:1,local:true}),x,1.05,zz+face*(d/2+.03));
      for(const s of [-1,1])box(1.1,.9,.06,M('#9fb7c4',null,{metal:.2,rough:.15}),x+s*(w/2-1.4),2,zz+face*(d/2+.03));
      if(lab)label3(lab,x,h+1.1,zz+face*(d/2))}
    else if(t==='road'){box(p[3],.05,p[4],M(p[5],'tile',{scale:.7,rough:.6}),x,.02,zz).castShadow=false}
    else if(t==='t'||t==='T')tree(x,zz,p[3],t==='T');
    else if(t==='p')palm(x,zz,p[3]);
    else if(t==='r')rockB(x,zz,p[3],p[4],(p[1]*7+p[2]*3)&7);
    else if(t==='c')rockB(x,zz,p[3],p[4],3);
    else if(t==='l')lamp(x,zz);
    else if(t==='s')sign(x,zz,p[3]);
    else if(t==='f'){box(p[3],p[5],p[4],M(p[6],'wood',{scale:1.2,local:true}),x,p[5]/2,zz);solid(x,zz,p[3],p[4],p[5])}
    else if(t==='w'){const w=new THREE.Mesh(new THREE.CircleGeometry(p[3],40),new THREE.MeshStandardMaterial({color:p[4]||'#4f8a9a',roughness:.08,metalness:.1,transparent:true,opacity:.82}));w.rotation.x=-Math.PI/2;w.position.set(x,.03,zz);w.receiveShadow=true;G.add(w);
      for(let i=0;i<10;i++){const a=i/10*TAU;const r=REAL.rock('#8d877b',.35,.18,.3,i+3);r.position.set(x+Math.cos(a)*p[3],0,zz+Math.sin(a)*p[3]);G.add(r)}}
    else if(t==='ft'){const st=M('#b9b2a4','rock',{scale:.6,rough:.6});cyl(2.4,2.6,.5,st,x,.25,zz,24);const w=cyl(2.1,2.1,.06,new THREE.MeshStandardMaterial({color:'#6aa0b0',roughness:.05,transparent:true,opacity:.85}),x,.48,zz,24);w.castShadow=false;cyl(.35,.45,1.6,st,x,.8,zz,12);cyl(.9,.6,.2,st,x,1.6,zz,16);
      col(x-2.4,0,zz-2.4,x+2.4,.5,zz+2.4)}
    else if(t==='fe'){const r=p[3],n=Math.round(r*2.2),wm=M('#6a5038','wood',{scale:1,local:true});for(let i=0;i<n;i++){const a=i/n*TAU;if(i===0)continue;box(.14,1.1,.14,wm,x+Math.cos(a)*r,.55,zz+Math.sin(a)*r);
        const a2=(i+.5)/n*TAU,len=2*r*Math.sin(Math.PI/n);if(i<n-1){const rl=box(len,.1,.08,wm,x+Math.cos(a2)*r,.85,zz+Math.sin(a2)*r);rl.rotation.y=-a2+Math.PI/2;const rl2=rl.clone();rl2.position.y=.45;G.add(rl2);solid(x+Math.cos(a2)*r,zz+Math.sin(a2)*r,.5+Math.abs(Math.sin(a2))*len*.7,.5+Math.abs(Math.cos(a2))*len*.7,1.1)}}}
    else if(t==='dock'){const [,,,w,len]=p;box(w,.3,len,M('#7a6046','wood',{scale:.45,bump:1.3}),x,.15,zz+len/2-2);col(x-w/2,0,zz-2,x+w/2,.3,zz+len-2);
      for(let i=0;i<len;i+=3)for(const s of [-1,1])cyl(.14,.16,2,M('#5a4634','wood'),x+s*(w/2-.1),-.7,zz-2+i,8)}
    else if(t==='lh'){const wm=M('#ece6da','plaster',{scale:.45}),rm=M('#b0473b','plaster',{scale:.45});
      cyl(1.1,1.5,9,wm,x,4.5,zz,20);for(const yy of [2.2,5.2])cyl(1.32,1.38,1,rm,x,yy,zz,20);solid(x,zz,2.4,2.4,10);
      box(4,.4,4,M('#5a5650','metal',{metal:.6,rough:.5}),x,7.9,zz);col(x-2,7.7,zz-2,x+2,8.1,zz+2);
      const top=sph(.6,LM(),x,10.2,zz);top.castShadow=false;cyl(.75,.75,.15,M('#2e2a27','metal'),x,11,zz,16);glowSprite(x,10.2,zz,7,'#ffe2a0');
      lhStairs(x,zz)}
    else if(t==='wr'){const hm=M('#5a4634','wood',{scale:.4,bump:1.4});const g=new THREE.Group();g.position.set(x,0,zz);g.rotation.y=.5;g.rotation.z=.12;G.add(g);
      box(9,.3,3.4,hm,0,.15,0,g);for(const s of [-1,1]){const sd=box(9,1.8,.25,hm,0,1,s*1.7,g);if(s>0)sd.scale.x=.6,sd.position.x=-1.8}
      for(let i=-3;i<=3;i+=1.5)box(.25,2.4,3.6,hm,i,1.1,0,g);const mast=cyl(.15,.2,5,hm,1,2.5,0,8,g);mast.rotation.z=.5;
      col(x-4,0,zz-2,x+4,.3,zz+2)}
    else if(t==='cv'){const rk=M(CAVE()?'#58807f':'#6e6a62','rock',{scale:.7,rough:.95});
      for(const s of [-1,1]){box(1.8,4.2,10,rk,x+s*4.6,2.1,zz-2);solid(x+s*4.6,zz-2,1.8,10,4.2)}
      box(11,1.8,1.8,rk,x,2.1,zz-7.2);solid(x,zz-7.2,11,1.8,4.2);box(11,1.2,10.5,rk,x,4.6,zz-2.2);
      const r=REAL.rock(CAVE()?'#5b8584':'#6e6a62',4.2,2.2,5,9);r.position.set(x,4.8,zz-2);G.add(r);caveDress(x,zz)}
    else if(t==='st'){const [,,,c,lab]=p;const wm=M('#5e4632','wood',{scale:1,local:true});const back=zz>cz?1:-1;
      for(const sx of [-1.6,1.6])for(const sz of [-1,1])box(.12,2.6,.12,wm,x+sx,1.3,zz+sz);
      box(3.6,.12,2.6,M(c,'fabric',{scale:2}),x,2.65,zz);box(3.4,1,1,M('#7a5a3e','wood',{scale:1,local:true}),x,.5,zz-back*.6);solid(x,zz-back*.6,3.4,1,1);
      for(let i=0;i<4;i++){const b=sph(.09,LM(),x-1.35+i*.9,2.45,zz-back*1.25);b.castShadow=false;glowSprite(x-1.35+i*.9,2.45,zz-back*1.25,1.2)}
      label3(lab,x,3.25,zz)}
  }
}
function buildBridge(b){const [a,bz,fl,msg]=b;const A=ZB[a],B=ZB[bz];const dx=B.c[0]-A.c[0],dz=B.c[1]-A.c[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L;
  const sx=A.c[0]+ux*(A.r-1.5),sz=A.c[1]+uz*(A.r-1.5),ex=B.c[0]-ux*(B.r-1.5),ez=B.c[1]-uz*(B.r-1.5),len=Math.hypot(ex-sx,ez-sz),yaw=Math.atan2(ux,uz);
  const grp=new THREE.Group();grp.position.set((sx+ex)/2,0,(sz+ez)/2);grp.rotation.y=yaw;G.add(grp);
  box(3.2,.25,len,M('#7a6046','wood',{scale:.45,bump:1.3}),0,-.12,0,grp).castShadow=false;
  const pm=M('#5a4634','wood');for(let t=0;t<len;t+=4)for(const s of [-1,1]){cyl(.13,.15,2.6,pm,s*1.5,-.6,-len/2+t,8,grp);if(t>0)box(.08,.08,4,pm,s*1.5,.65,-len/2+t-2,grp)}
  const gx=sx+ux*4,gz=sz+uz*4,gg=new THREE.Group();gg.position.set(gx,0,gz);gg.rotation.y=yaw;G.add(gg);
  const gm=M('#4a3626','wood',{scale:1,local:true});box(.25,2.4,.25,gm,-1.75,1.2,0,gg);box(.25,2.4,.25,gm,1.75,1.2,0,gg);
  const bar=new THREE.Group();gg.add(bar);for(const yy of [.5,1.1,1.7])box(3.3,.16,.12,gm,0,yy,0,bar);
  const c=col(gx-1.8,0,gz-1.8,gx+1.8,2.6,gz+1.8);const lk=label3('LOCKED',gx,2.9,gz,.32);
  const br={sx,sz,ux,uz,len,a,b:bz,fl,msg,gate:{bar,c,lk,gx,gz,open:false}};bridges.push(br);gates.push(br.gate);return br}
function setGate(br,open,anim){const g=br.gate;if(g.open===open)return;g.open=open;g.lk.visible=!open;
  if(open){g.c.min.y=-50;g.c.max.y=-49;if(anim){g.anim=1;sparkle(new V3(g.gx,1.6,g.gz),'#ffe08a');S('yay')}else g.bar.position.y=-3}}

/* ---------- models ---------- */
function model(m){try{
  if(m.k==='own')return ownModel(m.a);
  if(m.k==='critter'&&typeof critter==='function')return critter(m.a);
  if(m.k==='bunny'&&typeof makeBunny==='function')return makeBunny();
  if(m.k==='vis'&&typeof makeVisModel==='function')return makeVisModel(m.d).g;
  if(m.k==='pet'||m.k==='vis')return makePetModel(m.d).g;
 }catch(e){}const g=new THREE.Group();sph(.4,M('#c9b9a6','fur'),0,.5,0,g);return g}
function itemModel(m){const g=new THREE.Group();if(!m)return g;
  if(m.pet){try{const r=(typeof makeVisModel==='function'&&/turtle|crab/.test(m.pet.type))?makeVisModel(m.pet):makePetModel(m.pet);return r.g}catch(e){}}
  const c=m.c||'#ccc',c0=c,s=m.s,mt=M(c,null,{rough:.45});
  if(s==='bell'){sph(.18,M(c,'metal',{metal:.9,rough:.25}),0,.2,0,g);cyl(.04,.04,.12,M('#5a4634','wood'),0,.42,0,6,g)}
  else if(s==='feather'||s==='map'||s==='ticket'){const f=box(s==='feather'?.08:.34,.02,s==='feather'?.5:.26,mt,0,.03,0,g);f.rotation.y=.6}
  else if(s==='acorn'){sph(.12,M(c,'wood'),0,.12,0,g).scale.y=.6}
  else if(s==='frog'){sph(.18,mt,0,.14,0,g).scale.set(1.2,.7,1);for(const x of [-.08,.08])sph(.05,M('#f2e27a'),x,.25,.1,g)}
  else if(s==='firefly'||s==='moth'||s==='butterfly'){const b=sph(.05,s==='firefly'?new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:2}):mt,0,0,0,g);for(const x of [-1,1]){const w=box(.18,.01,.12,M(s==='firefly'?'#ffffff':c,null,{rough:.6,transparent:true,opacity:.8}),x*.1,0,0,g);w.userData.wing=x}}
  else if(s==='lantern'||s==='lights'){const em=new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.2,roughness:.3});
    if(s==='lantern')cyl(.12,.14,.26,em,0,.14,0,10,g);else for(let i=0;i<6;i++)sph(.06,em,-.3+i*.12,.06+Math.sin(i)*.03,0,g)}
  else if(s==='crab'){sph(.16,mt,0,.1,0,g).scale.set(1.3,.6,1);for(const x of [-1,1])sph(.06,mt,x*.24,.12,.1,g)}
  else if(s==='conch'){const k=cyl(.02,.16,.4,M(c,null,{rough:.35}),0,.12,0,10,g);k.rotation.z=1.4}
  else if(s==='card'){const c=box(.36,.02,.24,M(c0,'fabric',{scale:2}),0,.03,0,g);c.rotation.y=.4;for(let i=0;i<3;i++)box(.06,.022,.06,M(['#c8674a','#e0b450','#c8674a'][i]),-.08+i*.08,.045,0,g)}
  else if(s==='treat'){const f=sph(.11,M(c,null,{rough:.6}),0,.1,0,g);f.scale.set(1.8,.7,1);const t=new THREE.Mesh(new THREE.ConeGeometry(.08,.14,4),M(c));t.rotation.z=Math.PI/2;t.position.set(-.24,.1,0);g.add(t)}
  else if(s==='pearl'){sph(.1,M(c,null,{metal:.3,rough:.12}),0,.1,0,g)}
  else if(s==='glass'){box(.16,.06,.12,new THREE.MeshStandardMaterial({color:c,roughness:.2,transparent:true,opacity:.75}),0,.04,0,g)}
  else if(s==='jelly'){const j=sph(.28,new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.9,transparent:true,opacity:.7}),0,.2,0,g);j.scale.y=.6}
  else if(s==='urchin'){sph(.14,mt,0,.1,0,g);for(let i=0;i<10;i++){const sp=cyl(.005,.02,.28,mt,0,.1,0,4,g);sp.rotation.set(i*1.3,i*2.1,0)}}
  else if(s==='snail'){const sh=sph(.14,M(c,null,{rough:.4}),0,.16,0,g);sph(.07,M('#a89a8a'),.16,.07,0,g).scale.x=2}
  else if(s==='star'){for(let i=0;i<5;i++){const a=box(.08,.04,.3,mt,0,.03,0,g);a.rotation.y=i/5*TAU;a.translateZ(.14)}}
  else if(s==='octo'){sph(.18,mt,0,.25,0,g);for(let i=0;i<8;i++){const l=cyl(.03,.015,.3,mt,Math.cos(i/8*TAU)*.12,.08,Math.sin(i/8*TAU)*.12,5,g);l.rotation.z=Math.cos(i)*.6}}
  else if(s==='bottle'){const b=cyl(.07,.08,.32,new THREE.MeshStandardMaterial({color:c,roughness:.15,transparent:true,opacity:.7}),0,.08,0,10,g);b.rotation.z=1.5}
  else if(s==='compass'){cyl(.14,.14,.05,M(c,'metal',{metal:.8,rough:.3}),0,.03,0,16,g);box(.02,.02,.2,M('#b0473b'),0,.07,0,g)}
  else if(s==='charm'){const t=new THREE.Mesh(new THREE.TorusGeometry(.12,.035,8,20),M(c,'metal',{metal:.7,rough:.25}));t.position.y=.16;t.castShadow=true;g.add(t);sph(.06,M(c,null,{metal:.4,rough:.2}),0,.02,0,g)}
  else if(s==='duckling'){for(let i=0;i<3;i++){const d=new THREE.Group();d.position.set(i*.28-.28,0,(i%2)*.18);g.add(d);sph(.1,M('#e7c75a','fur',{scale:4}),0,.1,0,d).scale.z=1.3;sph(.07,M('#e7c75a','fur',{scale:4}),0,.2,.08,d);const b=sph(.03,M('#d68a3a'),0,.19,.15,d);b.scale.z=1.4}}
  else if(s==='hermit'){const sh=new THREE.Mesh(new THREE.ConeGeometry(.13,.3,9),M(c,null,{rough:.4}));sh.rotation.z=1.2;sh.position.set(-.05,.14,0);g.add(sh);sph(.07,M('#e0563e'),.12,.07,0,g);for(const z of [-.06,.06])sph(.03,M('#141214'),.17,.13,z,g)}
  else if(s==='anem'){cyl(.12,.15,.14,M(c,null,{rough:.5}),0,.07,0,10,g);for(let k=0;k<12;k++){const tq=cyl(.012,.022,.2,M(c,null,{rough:.5}),Math.cos(k)*.08,.22,Math.sin(k)*.08,4);tq.rotation.set(Math.sin(k)*.5,0,Math.cos(k)*.5)}}
  else if(s==='slug'){const b=sph(.12,new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.8,roughness:.3}),0,.07,0,g);b.scale.set(2,.6,.8);for(let k=0;k<5;k++)sph(.03,new THREE.MeshStandardMaterial({color:'#ffd27a',emissive:'#ffd27a',emissiveIntensity:1}),-.12+k*.06,.13,0,g)}
  else if(s==='echo'){const k=new THREE.Mesh(new THREE.TorusKnotGeometry(.1,.04,48,8,2,3),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.7,roughness:.2,metalness:.3}));k.position.y=.18;k.castShadow=true;g.add(k)}
  else if(s==='page'){const p=box(.3,.01,.38,M('#efe6d2','fabric',{scale:2}),0,.03,0,g);p.rotation.y=.5;for(let k=0;k<4;k++){const l=box(.2,.012,.015,M('#2b2622'),0,.036,-.1+k*.06,g);l.rotation.y=.5}}
  else if(s==='spyglass'){const t=cyl(.05,.07,.5,M(c,'metal',{metal:.85,rough:.3}),0,.08,0,10,g);t.rotation.z=Math.PI/2;cyl(.075,.075,.1,M('#2b2622'),.22,.08,0,10,g).rotation.z=Math.PI/2}
  else if(s==='crystal'){const k=new THREE.Mesh(new THREE.OctahedronGeometry(.14,0),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.8,roughness:.15,transparent:true,opacity:.9}));k.scale.y=1.6;k.position.y=.22;g.add(k)}
  else if(s==='egg'){const e=sph(.12,M(c,null,{rough:.4}),0,.13,0,g);e.scale.y=1.3;for(let k=0;k<6;k++)sph(.025,M('#8a7a5a'),Math.cos(k)*.1,.1+k*.03,Math.sin(k)*.1,g).castShadow=false}
  else sph(.12,mt,0,.12,0,g);
  return g}

/* ---------- thumbnails (own renderer; works in both games) ---------- */
const TC={};let tR,tS,tC;
function wThumb(key,build){if(TC[key])return TC[key];try{if(!tR){tR=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});tR.setSize(144,144,false);tR.toneMapping=renderer.toneMapping;tR.outputColorSpace=renderer.outputColorSpace;
    tS=new THREE.Scene();tS.add(new THREE.HemisphereLight(0xfff4e6,0x6a5a4a,1.6));const dl=new THREE.DirectionalLight(0xfff0d8,3);dl.position.set(2,3,4);tS.add(dl);tS.environment=scene.environment;tC=new THREE.PerspectiveCamera(26,1,.05,50)}
  const g=build();tS.add(g);g.rotation.y=.55;g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g),sz=b.getSize(new V3()),ct=b.getCenter(new V3());const d=Math.max(sz.x,sz.y,sz.z,.2)*2.6;
  tC.position.set(ct.x,ct.y+sz.y*.25,ct.z+d);tC.lookAt(ct);tR.render(tS,tC);TC[key]=tR.domElement.toDataURL('image/png');tS.remove(g)}catch(e){TC[key]='data:image/gif;base64,R0lGODlhAQABAAAAACw='}return TC[key]}
const npcThumb=n=>wThumb('n_'+n.id,()=>model(n.m));
const itemThumb=it=>it.spot?null:wThumb('i_'+it.id,()=>itemModel(it.m));

/* ---------- characters + finds ---------- */
let markTexQ,markTexE;
function placeNPCs(){markTexQ=labelTex('!',{bg:'#c8674a',fg:'#fff',size:56,pad:20});markTexE=labelTex('?',{bg:'rgba(24,21,19,.82)',fg:'#fff',size:56,pad:20});
  for(const n of D.npcs){const [x,z]=abs(n.z,n.p);const g=model(n.m);g.position.set(x,0,z);g.rotation.y=Math.atan2(zc(n.z)[0]-x,zc(n.z)[1]-z);G.add(g);
    const h=new THREE.Box3().setFromObject(g).max.y;const mk=sprite(markTexQ,.5,true);mk.position.set(x,h+.7,z);mk.visible=false;G.add(mk);
    const nt=label3(n.name,x,h+.25,z,.26);npcs.push({n,g,mk,nt,x,z,h,yaw0:g.rotation.y,hop:0})}}
function placeFinds(){for(const it of D.items){if(!it.z)continue;const [x,z]=abs(it.z,it.p);const y=it.y||0;const f={it,x,z,y,g:null,gl:null};
  if(!it.spot){f.g=itemModel(it.m);f.g.position.set(x,y,z);G.add(f.g);if(!it.m.pet)f.gl=glowSprite(x,y+.35,z,1.1,'#fff4c0')}
  finds.push(f)}}
const isNight=()=>W.tod<.22||W.tod>.8;
function whenOk(w){if(!w||w==='any')return true;if(w==='night')return isNight();if(w==='day')return !isNight();if(w==='rain')return W.wx==='rain';return true}
function findVisible(f){return !W.book[f.it.id]&&whenOk(f.it.when)&&(!f.it.reveal||!!W.fl[f.it.reveal])}

/* ---------- quests ---------- */
const qAvail=q=>!W.q[q.id]&&!W.done[q.id]&&(q.req||[]).every(r=>W.done[r]);
const qStep=q=>W.q[q.id]?q.steps[W.q[q.id].s]:null;
function active(){return D.quests.filter(q=>W.q[q.id]&&!W.done[q.id])}
function startQuest(q){W.q[q.id]={s:0};W.track=q.id;toast('New quest: '+q.t);S('star');onStep(q);autoAdvance();persist();refreshMarks();refreshFinds()}
function advance(q){const st=W.q[q.id];if(!st)return;const s0=q.steps[st.s];if(s0&&s0.setfl)W.fl[s0.setfl]=1;st.s++;st.k=0;st.n=0;if(st.s>=q.steps.length)return finish(q);onStep(q);persist();autoAdvance();refreshMarks();refreshFinds();for(const id in trails)showTrail(id)}
function finish(q){delete W.q[q.id];W.done[q.id]=1;const rw=q.rw||{};if(rw.fl)W.fl[rw.fl]=1;
  if(rw.h&&typeof addHearts==='function')addHearts(rw.h,new V3(player.pos.x,player.pos.y+1.6,player.pos.z));
  banner('Quest complete',q.t);S('yay');if(W.track===q.id)W.track=(active()[0]||{}).id||null;syncGates(true);
  const ch=D.quests.filter(x=>x.ch===W.ch);if(ch.length&&D.chapters[W.ch-1]&&ch.every(x=>W.done[x.id])&&!W.chDone[W.ch]){W.chDone[W.ch]=1;const done=D.chapters[W.ch-1];W.ch++;setTimeout(()=>banner('Chapter '+done.n+' complete',done.t+' · more is coming soon'),2600)}
  persist();refreshMarks()}
function autoAdvance(){let moved=true;while(moved){moved=false;for(const q of active()){const s=qStep(q);if(!s)continue;
  if((s.do==='find'&&W.book[s.it])||(s.do==='finds'&&s.its.every(i=>W.book[i]))||(s.do==='go'&&W.seen[s.z])||(s.do==='flag'&&W.fl[s.fl])){if(s.setfl)W.fl[s.setfl]=1;W.q[q.id].s++;if(W.q[q.id].s>=q.steps.length){finish(q)}else onStep(q);moved=true}}}}
function refreshMarks(){for(const o of npcs){const id=o.n.id;let m=null;
  if(D.quests.some(q=>q.giver===id&&qAvail(q)))m=markTexQ;else if(active().some(q=>{const s=qStep(q);return s&&s.do==='talk'&&s.npc===id}))m=markTexE;
  o.mk.visible=!!m;if(m&&o.mk.material.map!==m){o.mk.material.map=m;o.mk.scale.set(.5*m.userData.w/m.userData.h,.5,1);o.mk.material.needsUpdate=true}}}
function target(){const q=QB[W.track]||active()[0];if(!q)return null;const s=qStep(q);if(!s)return null;
  if(s.do==='talk'){const o=npcs.find(o=>o.n.id===s.npc);return o&&{x:o.x,z:o.z,y:o.h+1.4,t:s.t}}
  if(s.do==='find'){const f=finds.find(f=>f.it.id===s.it);return f&&{x:f.x,z:f.z,y:(f.it.minY||f.y)+1.6,t:s.t}}
  if(s.do==='finds'){const n=s.its.filter(i=>W.book[i]).length,tt=s.t+' ('+n+'/'+s.its.length+')',p=player.pos;let b=null,bd=1e9;for(const f of finds){if(!s.its.includes(f.it.id)||!findVisible(f))continue;const d=Math.hypot(p.x-f.x,p.z-f.z);if(d<bd){bd=d;b=f}}
    return b?{x:b.x,z:b.z,y:(b.it.minY||b.y)+1.6,t:tt}:{t:tt}}
  if(s.do==='go'){const [x,z]=abs(s.z,ZB[s.z].spawn||[0,0]);return{x,z,y:2,t:s.t}}
  if(s.do==='make'){const st=stnFor(s.ev);if(st){const a=at(s),p=player.pos;if(!a||Math.hypot(p.x-st.x,p.z-st.z)<Math.hypot(p.x-a[0],p.z-a[1]))return{x:st.x,z:st.z,y:2.2,t:s.t}}}
  if(s.do==='use'||s.do==='make'){const a=at(s);return a?{x:a[0],z:a[1],y:(s.at[3]||0)+2,t:s.t}:{t:s.t}}
  if(s.do==='trail'){const T=trails[s.trail],k=(W.q[q.id].k||0)+1,p=T&&T.pts[Math.min(k,T.pts.length-1)];return p?{x:p[0],z:p[1],y:1.6,t:s.t}:{t:s.t}}
  if(s.do==='seq'||s.do==='dial'){const P=PZ[s.puz];if(!P||!P.objs.length)return{t:s.t};const o=P.objs[0],cx=P.objs.reduce((a,o)=>a+o.x,0)/P.objs.length,cz=P.objs.reduce((a,o)=>a+o.z,0)/P.objs.length;return{x:cx,z:cz,y:(o.y||0)+2.2,t:s.t}}
  return{t:s.t}}

/* ---------- R2 quest steps: use / make / trail / seq (step-on pads) / dial (turn knobs) + reveal finds ---------- */
const PZ={};const trails={};let uses=[];
const at=s=>s.at?abs(s.at[0],[s.at[1],s.at[2]]):null;
function stepOf(type){for(const q of active()){const s=qStep(q);if(s&&s.do===type)return{q,s}}return null}
function tone(i,d=0){try{blip([523,659,784,988,1175][i%5],.22,'triangle',.14,0,d)}catch(e){}}
function buzz(){try{blip(180,.25,'sawtooth',.08,.7)}catch(e){}}
function onStep(q){const s=qStep(q);if(!s)return;if(s.door){W.fl['door_'+s.door]=1;if(typeof openDoor==='function')openDoor(s.door,true)}
  if(s.do==='seq'&&PZ[s.puz]){PZ[s.puz].inp=[];PZ[s.puz].showT=0}if(s.do==='trail'){W.q[q.id].k=W.q[q.id].k||0;showTrail(s.trail)}if(s.toast)toast(s.toast)}
/* puzzles */
function buildPuz(){for(const P of D.puz||[]){const z=P.z;P.objs=[];P.inp=[];P.showT=-1;P.flash=[];
  if(P.type==='seq'){for(let i=0;i<P.pads.length;i++){const [x,zz]=abs(z,P.pads[i]);const g=new THREE.Group();g.position.set(x,0,zz);G.add(g);
      const base=REAL.rock('#a8a294',.75,.22,.75,i+5);base.position.y=-.05;g.add(base);
      const m=new THREE.MeshStandardMaterial({color:P.cols[i],emissive:P.cols[i],emissiveIntensity:.08,roughness:.35});const top=new THREE.Mesh(new THREE.CylinderGeometry(.48,.52,.1,20),m);top.position.y=.16;g.add(top);
      const ic=sprite(labelTex(P.syms?P.syms[i]:String(i+1),{bg:null,fg:'#fff',size:52}),.32,true);ic.position.y=.75;ic.visible=false;g.add(ic);P.objs.push({g,m,ic,x,z:zz,on:false,lit:0})}}
   else if(P.type==='dial'){for(let i=0;i<P.knobs.length;i++){const k=P.knobs[i],[x,zz]=abs(z,k);const y=k[2]||0;const g=new THREE.Group();g.position.set(x,y,zz);G.add(g);
      cyl(.09,.12,1,M('#2e2a27','metal',{metal:.6,rough:.45}),0,.5,0,10,g);const m=new THREE.MeshStandardMaterial({color:P.cols[0],roughness:.35,emissive:P.cols[0],emissiveIntensity:.15});
      const cap=new THREE.Mesh(new THREE.CylinderGeometry(.26,.26,.16,16),m);cap.position.y=1.05;cap.castShadow=true;g.add(cap);const ptr=box(.06,.05,.22,M('#f2ece2'),0,.09,.12,cap);
      P.objs.push({g,m,cap,ptr,x,z:zz,y,v:0})}
    if(P.card){const [x,zz]=abs(z,P.card);const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.fillStyle='#efe6d2';g.fillRect(0,0,256,128);g.strokeStyle='#7a5a3e';g.lineWidth=6;g.strokeRect(3,3,250,122);
      g.fillStyle='#2b2622';g.font='bold 22px sans-serif';g.textAlign='center';g.fillText(P.cardT||'RECIPE',128,30);P.target.forEach((v,i)=>{g.fillStyle=P.cols[v];g.beginPath();g.arc(128+(i-(P.target.length-1)/2)*62,80,22,0,TAU);g.fill();g.strokeStyle='#2b2622';g.lineWidth=3;g.stroke()});
      const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const cg=grp(x,zz,P.cardRot||0);box(.08,1.5,.08,M('#5e4632','wood'),0,.75,0,cg);const pl=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.6),new THREE.MeshStandardMaterial({map:tx,roughness:.8,side:THREE.DoubleSide}));pl.position.y=1.6;cg.add(pl);P.cardG=cg}}
  PZ[P.id]=P}}
function puzLive(id){const r=stepOf('seq');if(r&&r.s.puz===id)return r;const r2=stepOf('dial');if(r2&&r2.s.puz===id)return r2;return null}
let puzLast=0;function puzTick(dt,t){const p=player.pos;const now=performance.now();dt=puzLast?Math.min(.25,(now-puzLast)/1000):dt;puzLast=now;
  for(const id in PZ){const P=PZ[id],live=puzLive(id);if(P.cardG)P.cardG.visible=!P.cardFl||!!W.fl[P.cardFl];
    if(P.type==='seq'){for(const o of P.objs){o.lit=Math.max(0,o.lit-dt*1.6);o.m.emissiveIntensity=.08+o.lit*1.8+(live?.06+Math.sin(t*2+o.x)*.04:0);o.ic.visible=!!live&&o.lit>.2;o.g.children[1].position.y=.16-(o.on?.05:0)}
      if(!live||!whenOk(P.when))continue;const cx=P.objs.reduce((a,o)=>a+o.x,0)/P.objs.length,cz=P.objs.reduce((a,o)=>a+o.z,0)/P.objs.length,dd=Math.hypot(p.x-cx,p.z-cz);
      if(P.showT===-1&&dd<P.near){P.showT=0;P.flash=P.order.slice();P.inp=[];toast(P.watch||'Watch the order...')}
      if(P.showT>=0&&P.flash.length){P.showT-=dt;if(P.showT<=0){const i=P.flash.shift();P.objs[i].lit=1;tone(i);P.showT=.75;if(!P.flash.length)P.showT=-2}continue}
      if(P.showT===-2&&dd>P.near+4)P.showT=-1;
      for(let i=0;i<P.objs.length;i++){const o=P.objs[i],on=Math.hypot(p.x-o.x,p.z-o.z)<.75&&p.y<.6;if(on&&!o.on){o.lit=1;tone(i);P.inp.push(i);const k=P.inp.length-1;
          if(P.order[k]!==i){buzz();toast(P.miss||'Oops! Wrong one. Watch again.');P.inp=[];P.showT=1.4;P.flash=P.order.slice()}
          else if(P.inp.length===P.order.length){P.inp=[];sparkle(new V3(cx,1.2,cz),'#ffe08a');S('yay');const r=live;setTimeout(()=>advance(r.q),400)}}o.on=on}}
    else for(const o of P.objs){o.cap.rotation.y+=((o.v*TAU/P.cols.length)-o.cap.rotation.y)*Math.min(1,dt*10);o.m.emissiveIntensity=live?.25+Math.sin(t*3)*.1:.1}}}
function turnKnob(P,o){o.v=(o.v+1)%P.cols.length;o.m.color.set(P.cols[o.v]);o.m.emissive.set(P.cols[o.v]);S('tap');tone(o.v);
  if(P.target.every((v,i)=>P.objs[i].v===v)){const r=puzLive(P.id);sparkle(new V3(o.x,(o.y||0)+1.5,o.z),'#ffe08a');if(P.onSolve)toast(P.onSolve);if(r)setTimeout(()=>advance(r.q),500)}}
/* trails: prints that show the way, one stretch at a time */
let printGeo=null;
function buildTrails(){for(const q of D.quests)for(const s of q.steps)if(s.do==='trail'){const T={pts:s.pts.map(pt=>abs(pt[0],[pt[1],pt[2]])),segs:[],kind:s.kind||'paw',col:s.col};
  let prev=T.pts[0];for(let k=1;k<T.pts.length;k++){const cur=T.pts[k],L=Math.hypot(cur[0]-prev[0],cur[1]-prev[1]),a=Math.atan2(cur[0]-prev[0],cur[1]-prev[1]),seg=new THREE.Group();seg.visible=false;G.add(seg);
    for(let d=.6,i=0;d<L;d+=.75,i++){const side=i%2?.16:-.16,px=prev[0]+(cur[0]-prev[0])*d/L+Math.cos(a)*side,pz=prev[1]+(cur[1]-prev[1])*d/L-Math.sin(a)*side;seg.add(printMesh(T.kind,px,pz,a,T.col))}T.segs.push(seg);prev=cur}
  trails[s.trail]=T}}
function printMesh(kind,x,z,a,pc){const g=new THREE.Group();g.position.set(x,.05,z);g.rotation.y=a;
  if(kind==='feather'){const f=box(.06,.015,.34,M(pc||'#e7c75a',null,{rough:.6}),0,0,0,g);f.rotation.y=.5;f.castShadow=false;return g}
  if(kind==='bits'){for(let i=0;i<2;i++){const b=box(.09,.05,.07,M(pc||'#d0742c',null,{rough:.6}),(i-.5)*.14,.02,i*.1,g);b.rotation.y=i*1.3;b.castShadow=false}return g}
  const m=new THREE.MeshBasicMaterial({color:pc||'#3d2f26',transparent:true,opacity:.7,depthWrite:false});const pad=new THREE.Mesh(new THREE.CircleGeometry(.09,12),m);pad.rotation.x=-Math.PI/2;pad.scale.y=1.2;g.add(pad);
  for(let i=0;i<4;i++){const tq=new THREE.Mesh(new THREE.CircleGeometry(.035,8),m);tq.rotation.x=-Math.PI/2;tq.position.set((i-1.5)*.055,0,.13-Math.abs(i-1.5)*.02);g.add(tq)}return g}
function showTrail(id){const r=stepOf('trail');const T=trails[id];if(!T)return;const k=r&&r.s.trail===id?W.q[r.q.id].k||0:-1;T.segs.forEach((s,i)=>s.visible=k>=0&&i<=k)}
function trailTick(){const r=stepOf('trail');if(!r)return;const T=trails[r.s.trail],st=W.q[r.q.id];st.k=st.k||0;const nx=T.pts[st.k+1];if(!nx)return;
  if(Math.hypot(player.pos.x-nx[0],player.pos.z-nx[1])<1.8){st.k++;tone(st.k);if(st.k>=T.pts.length-1){toast(r.s.done||'The trail ends here!');advance(r.q)}else{showTrail(r.s.trail);persist()}}}
/* make: real making stations fire goalTick(k) */
function onEvent(k){for(const q of active()){const s=qStep(q);if(s&&s.do==='make'&&s.ev===k){const st=W.q[q.id];st.n=(st.n||0)+1;if(st.n>=(s.n||1)){st.n=0;setTimeout(()=>{toast(s.done||'Nice work!');advance(q)},900)}else persist()}}}

/* ---------- R2 character looks: small props on each friend ---------- */
function headOf(g){g.updateMatrixWorld(true);let best=null,by=-1;g.traverse(o=>{if(o.isMesh){const b=new THREE.Box3().setFromObject(o);if(b.max.y>by){by=b.max.y;best=b}}});
  if(!best)return{c:new V3(0,.5,0),r:.2,top:.7};const c=best.getCenter(new V3()),sz=best.getSize(new V3());g.worldToLocal(c);return{c,r:Math.max(sz.x,sz.z)/2,top:c.y+sz.y/2}}
function accessorize(){for(const o of npcs){const A=o.n.acc;if(!A)continue;const g=o.g,yaw=g.rotation.y;g.rotation.y=0;g.position.set(0,0,0);const H=headOf(g);g.position.set(o.x,0,o.z);g.rotation.y=yaw;const {c,r,top}=H;
  for(const a of A){const [k,col]=a,m=M(col||'#e9e3d6',k==='cap'||k==='scarf'||k==='bandana'?'fabric':null,{rough:.6});
    if(k==='hat'||k==='straw'){cyl(r*1.5,r*1.6,.04,M(col||'#d9c08a','fabric',{scale:3}),c.x,top-.01,c.z,18,g);cyl(r*.75,r*.85,r*.7,M(col||'#d9c08a','fabric',{scale:3}),c.x,top+r*.33,c.z,16,g);cyl(r*.86,r*.86,r*.15,M(a[2]||'#7a4a36','fabric'),c.x,top+r*.1,c.z,16,g)}
    else if(k==='chef'){cyl(r*.75,r*.7,r*.6,M('#f4f1ea','fabric',{scale:2}),c.x,top+r*.25,c.z,16,g);const p=sph(r*.85,M('#f4f1ea','fabric',{scale:2}),c.x,top+r*.75,c.z,g);p.scale.y=.6}
    else if(k==='cap'){const d=new THREE.Mesh(new THREE.SphereGeometry(r*.9,16,8,0,TAU,0,Math.PI/2),m);d.position.set(c.x,top-r*.35,c.z);d.castShadow=true;g.add(d);box(r*1.1,.03,r*.9,m,c.x,top-r*.33,c.z+r*1.1,g)}
    else if(k==='glasses'||k==='shades'){const fm=M(k==='shades'?'#1d1b1a':(col||'#2b2622'),null,{metal:.3,rough:.3});for(const s of [-1,1]){const l=new THREE.Mesh(new THREE.TorusGeometry(r*.28,.018,6,14),fm);l.position.set(c.x+s*r*.38,c.y+r*.12,c.z+r*.95);g.add(l);if(k==='shades'){const gl=new THREE.Mesh(new THREE.CircleGeometry(r*.28,14),M('#1d1b1a',null,{metal:.6,rough:.1}));gl.position.copy(l.position);gl.position.z+=.005;g.add(gl)}}box(r*.3,.02,.02,fm,c.x,c.y+r*.14,c.z+r*.95,g)}
    else if(k==='goggles'){const t=new THREE.Mesh(new THREE.TorusGeometry(r*.95,.03,6,24),M('#3a332c'));t.rotation.x=Math.PI/2;t.position.set(c.x,c.y+r*.55,c.z);g.add(t);for(const s of [-1,1]){const l=cyl(r*.25,r*.25,r*.25,M('#9fd0dc',null,{metal:.4,rough:.1}),c.x+s*r*.35,c.y+r*.62,c.z+r*.78,14,g);l.rotation.x=Math.PI/2}}
    else if(k==='scarf'||k==='bandana'){const t=new THREE.Mesh(new THREE.TorusGeometry(r*.85,r*.22,8,20),m);t.rotation.x=Math.PI/2;t.position.set(c.x,c.y-r*.95,c.z-r*.1);g.add(t)}
    else if(k==='binos'){const bm=M('#2b2622',null,{rough:.5});for(const s of [-1,1]){const b=cyl(r*.16,r*.16,r*.45,bm,c.x+s*r*.2,c.y-r*1.4,c.z+r*.8,10,g);b.rotation.x=Math.PI/2}}
    else if(k==='whistle'){const t=new THREE.Mesh(new THREE.TorusGeometry(r*.8,.012,4,20),M('#e9e3d6'));t.rotation.x=Math.PI/2.4;t.position.set(c.x,c.y-r*1.1,c.z);g.add(t);box(r*.22,r*.12,r*.3,M(col||'#e0b450',null,{metal:.5,rough:.3}),c.x,c.y-r*1.5,c.z+r*.75,g)}
    else if(k==='shell'){const s=new THREE.Mesh(new THREE.ConeGeometry(r*.8,r*1.5,10),M(col||'#e8d6c8',null,{rough:.4}));s.position.set(c.x,top+r*.6,c.z);s.rotation.z=.25;s.castShadow=true;g.add(s)}
    else if(k==='flower'){for(let i=0;i<5;i++){const p=sph(r*.13,M(col||'#e8879a'),c.x+r*.6+Math.cos(i/5*TAU)*r*.15,top-r*.1+Math.sin(i/5*TAU)*r*.15,c.z+r*.3,g);p.castShadow=false}sph(r*.09,M('#f2d14a'),c.x+r*.6,top-r*.1,c.z+r*.32,g)}
    else if(k==='keys'){const t=new THREE.Mesh(new THREE.TorusGeometry(r*.25,.02,6,14),M('#c9a24a','metal',{metal:.9,rough:.3}));t.position.set(c.x+r*.9,c.y-r*1.6,c.z);g.add(t)}
    else if(k==='barn'){for(let i=0;i<6;i++){const b=sph(r*.12,M('#d8d0c0','rock',{scale:.4}),c.x+(hash(i*3)-.5)*r*1.8,c.y-r*(1.6+hash(i)*.8),c.z-r*(.5+hash(i*7))*1.2,g);b.scale.y=.5}}
  }o.h=new THREE.Box3().setFromObject(g).max.y;o.mk.position.y=o.h+.7;o.nt.position.y=o.h+.25}}

/* ---------- dialogue ---------- */
let dlg=null;
function talk(o){const n=o.n;W.met[n.id]=1;o.hop=.5;
  for(const q of active()){const s=qStep(q);if(s&&s.do==='talk'&&s.npc===n.id){return say(n,s.say||['Thanks!'],()=>advance(q))}}
  const q=D.quests.find(q=>q.giver===n.id&&qAvail(q));
  if(q)return say(n,q.start,()=>startQuest(q),'Okay, I will help!');
  const iq=active().find(q=>q.giver===n.id);if(iq){const s=qStep(iq);return say(n,s&&s.nag?s.nag:[s?s.t+'?':'Thanks again!'])}
  if(n.after&&D.quests.some(q=>q.giver===n.id&&W.done[q.id])&&Math.random()<.5){o.j=((o.j==null?-1:o.j)+1)%n.after.length;return say(n,[n.after[o.j]])}
  o.i=((o.i==null?-1:o.i)+1)%n.idle.length;say(n,[n.idle[o.i]])}
/*R8SPLIT*/function r8split(lines){const MAX=GAME==='purrch'?64:130,out=[];for(const L of lines){if(typeof L!=='string'||L.length<=MAX){out.push(L);continue}const parts=L.match(/[^.!?]+(?:[.!?]+|$)(?:\s+|$)/g)||[L];let cur='';for(const pt of parts){const t=pt.trim();if(!t)continue;if(cur&&(cur+' '+t).length>MAX){out.push(cur);cur=t}else cur=cur?cur+' '+t:t}if(cur)out.push(cur)}return out}
function say(n,lines,done,okLabel){const el=$('wDlg');lines=r8split(lines);dlg={n,lines,i:0,done,ok:okLabel,typ:0,full:false};
  $('wDlgFace').src=npcThumb(n);$('wDlgName').innerHTML=esc(n.name)+'<small>'+esc(n.role)+'</small>';
  if(state==='play'){state='modal';modalReturn='play'}el.classList.add('on');$('act').classList.remove('on');$('wAct').classList.remove('on');showLine()}
function showLine(){const d=dlg,t=nE(d.lines[d.i]),last=d.i>=d.lines.length-1;d.full=false;d.typ=0;$('wDlgText').textContent='';
  $('wDlgNext').textContent=last?(d.ok||'Bye!'):'Next';$('wDlgNext').classList.toggle('accept',last&&!!d.ok);d.t=t}
function dlgTap(){if(!dlg)return;if(!dlg.full){dlg.typ=dlg.t.length;return}S('tap');if(dlg.i<dlg.lines.length-1){dlg.i++;showLine()}else closeDlg()}
function closeDlg(){const d=dlg;dlg=null;$('wDlg').classList.remove('on');if(state==='modal'&&modalReturn==='play')closeModal();if(d&&d.done)d.done()}

/* ---------- day/night + weather ---------- */
let skyU=null,base=null,stars=null,rain=null;
const C=(a)=>new THREE.Color(a);
const PAL={day:{top:C(REAL.SKY.top),hor:C(REAL.SKY.hor),bot:C(REAL.SKY.bot)},dusk:{top:C('#3c4f86'),hor:C('#e59a6c'),bot:C('#6e5a4c')},night:{top:C('#070b1c'),hor:C('#1b2440'),bot:C('#0d1018')},grey:{top:C('#7d8792'),hor:C('#b9bec2'),bot:C('#8c8a84')}};
function setupSky(){scene.traverse(o=>{if(!skyU&&o.material&&o.material.uniforms&&o.material.uniforms.sunDir)skyU=o.material.uniforms});
  base={sun:sun.intensity,hemi:hemi.intensity,exp:renderer.toneMappingExposure,sunDir:REAL.SKY.sun.clone()};
  const n=500,pos=new Float32Array(n*3);for(let i=0;i<n;i++){const a=Math.random()*TAU,y=.15+Math.random()*.85,r=Math.sqrt(1-y*y);pos.set([Math.cos(a)*r*200,y*200,Math.sin(a)*r*200],i*3)}
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(pos,3));stars=new THREE.Points(sg,new THREE.PointsMaterial({color:'#fff',size:1.4,sizeAttenuation:false,fog:false,transparent:true,opacity:0,depthWrite:false}));stars.frustumCulled=false;scene.add(stars);
  const rn=700,rp=new Float32Array(rn*6);rain=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:'#b8c6d4',transparent:true,opacity:.45,fog:false}));rain.geometry.setAttribute('position',new THREE.BufferAttribute(rp,3));rain.frustumCulled=false;rain.visible=false;scene.add(rain);
  for(let i=0;i<rn;i++){rp[i*6]=rp[i*6+3]=(Math.random()-.5)*40;rp[i*6+1]=Math.random()*18;rp[i*6+4]=rp[i*6+1]+.55;rp[i*6+2]=rp[i*6+5]=(Math.random()-.5)*40}}
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
function hash(n){n=Math.imul(n^61^(n>>>16),9);n^=n>>>4;n=Math.imul(n,0x27d4eb2d);return ((n^(n>>>15))>>>0)/4294967296}
function weatherRoll(){const k=W.day*4+((W.tod*4)|0);if(k===W.wxK)return;W.wxK=k;const r=hash(k*7+(GAME==='cay'?3:1));const was=W.wx;
  W.wx=W.day===1&&W.tod<.6?'clear':r<.58?'clear':r<.8?'cloudy':'rain';if(was!==W.wx&&ready){if(W.wx==='rain')toast('It started to rain');else if(was==='rain')toast('The rain stopped')}}
let dark=0;
function light(dt){const L=sm(.19,.29,W.tod)*(1-sm(.73,.83,W.tod));const dusk=Math.max(0,1-Math.abs(W.tod-.78)/.06)+Math.max(0,1-Math.abs(W.tod-.24)/.05);
  const wxk=W.wx==='rain'?.75:W.wx==='cloudy'?.45:0;dark=1-L;const inDive=GAME==='cay'&&typeof diving!=='undefined'&&diving;
  if(skyU){for(const k of ['top','hor','bot']){const c=skyU[k].value;c.copy(PAL.night[k]).lerp(PAL.day[k],L);c.lerp(PAL.dusk[k],Math.min(1,dusk)*.7*L+Math.min(1,dusk)*.3);c.lerp(PAL.grey[k],wxk*L*.8)}
    skyU.sunDir.value.copy(base.sunDir);if(L<.05)skyU.sunDir.value.set(0,-1,0)}
  if(inDive){renderer.toneMappingExposure=base.exp;return}
  sun.intensity=base.sun*(.06+.94*L)*(1-wxk*.65);hemi.intensity=base.hemi*(.35+.65*L);sun.color.set(L<.6&&dusk>0?'#ffc89a':'#fff0d8');
  renderer.toneMappingExposure=base.exp*(.5+.5*L);if(scene.fog&&skyU)scene.fog.color.copy(skyU.hor.value);
  stars.material.opacity=Math.max(0,1-L*1.6)*(1-wxk);const ni=Math.max(0,1-L*1.4);night=ni;if(lampMat)lampMat.emissiveIntensity=ni*3.2;if(winMat)winMat.emissiveIntensity=ni*.9;for(const g of glows)g.material.opacity=ni*.85;
  rain.visible=W.wx==='rain';if(rain.visible){const p=rain.geometry.attributes.position.array,cx=player.pos.x,cz=player.pos.z;for(let i=0;i<p.length;i+=6){p[i+1]-=dt*26;p[i+4]-=dt*26;if(p[i+1]<-1){const x=cx+(Math.random()-.5)*40,z=cz+(Math.random()-.5)*40,y=14+Math.random()*4;p[i]=p[i+3]=x;p[i+2]=p[i+5]=z;p[i+1]=y;p[i+4]=y+.55}}rain.geometry.attributes.position.needsUpdate=true}}
const PART=t=>t<.22?'Night':t<.3?'Dawn':t<.45?'Morning':t<.6?'Midday':t<.72?'Afternoon':t<.8?'Evening':'Night';
function waitUntil(to){const now=W.tod;let d=to-now;if(d<=0)d+=1;W.tod=to;if(now+d>=1)W.day++;weatherRoll();sparkle(new V3(player.pos.x,player.pos.y+1.2,player.pos.z),'#cfd8ff');toast('Day '+W.day+' · '+PART(W.tod));persist();refreshFinds()}

/* ---------- zones: where am I ---------- */
function zoneAt(x,z){for(const zn of D.zones){if(Math.hypot(x-zn.c[0],z-zn.c[1])<zn.r)return zn}return null}
function onBridge(x,z){for(const b of bridges){const px=x-b.sx,pz=z-b.sz,t=px*b.ux+pz*b.uz,d=Math.abs(px*b.uz-pz*b.ux);if(t>-.5&&t<b.len+.5&&d<1.55)return b}return null}
function ground(p){if(!ready)return null;for(const zn of D.zones){if(zn.home)continue;if(Math.hypot(p.x-zn.c[0],p.z-zn.c[1])<zn.r-.2)return 0}if(onBridge(p.x,p.z))return 0;return null}
function syncGates(anim){for(const b of bridges)setGate(b,!!W.fl[b.fl],anim)}
let curZone='home',banT=0,nT=0;
function wNudge(t){if(performance.now()-nT<2600)return;nT=performance.now();toast(t);S('tap')}
function banner(a,b){const el=$('wBan');el.innerHTML='<small>'+esc(a)+'</small><b>'+esc(b)+'</b>';el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(banT);banT=setTimeout(()=>el.classList.remove('on'),3400)}
function enterZone(zn){curZone=zn.id;W.zone=zn.id;if(!W.seen[zn.id]){W.seen[zn.id]=1;banner('New place',zn.name);S('star');autoAdvance();persist()}else banner(zn.sub,zn.name)}

/* ---------- interaction ---------- */
let near=null,nearKey='';
function collect(f){const it=f.it;W.book[it.id]=1;if(f.g){f.g.visible=false;sparkle(f.g.position.clone().add(new V3(0,.4,0)),'#ffe08a')}if(f.gl)f.gl.visible=false;
  const cn=(D.cats.find(c=>c[0]===it.cat)||['',''])[1];
  if(it.cat==='pets'){banner('Rescued!',it.name);S('yay')}else if(it.cat==='sec'){banner('Secret found',it.name);S('yay')}else{toast(cn+': '+it.name+' added to your book');S('star')}
  if(typeof addHearts==='function')addHearts(it.cat==='sec'?3:it.cat==='pets'?2:1,new V3(f.x,(f.it.minY||f.y)+1.4,f.z));
  $('wBookBtn').classList.add('ping');setTimeout(()=>$('wBookBtn').classList.remove('ping'),1600);autoAdvance();persist();refreshMarks()}
function refreshFinds(){for(const f of finds){const v=findVisible(f);if(f.g)f.g.visible=v;if(f.gl)f.gl.visible=v}}
function interactables(){near=null;let bd=2.7;const p=player.pos;
  for(const o of npcs){const d=Math.hypot(p.x-o.x,p.z-o.z);if(d<bd){bd=d;near={k:'npc',o,label:'Talk to '+o.n.name}}}
  for(const f of finds){if(f.it.spot||!findVisible(f))continue;const d=Math.hypot(p.x-f.x,p.z-f.z);if(d<Math.min(bd,2.2)&&Math.abs(p.y-f.y)<1.8){bd=d;near={k:'find',f,label:f.it.cat==='pets'?'Rescue '+f.it.name:'Pick up'}}}
  for(const q of active()){const s=qStep(q);if(!s)continue;if(s.do==='use'&&whenOk(s.when)){const a=at(s);const d=Math.hypot(p.x-a[0],p.z-a[1]);if(d<Math.min(bd+.4,2.4)&&p.y>=(s.at[3]||0)-.4){bd=d;near={k:'use',q,s,label:s.label||'Use'}}}
    if(s.do==='dial'){const P=PZ[s.puz];for(const o of P.objs){const d=Math.hypot(p.x-o.x,p.z-o.z);if(d<Math.min(bd+.4,1.8)){bd=d;near={k:'knob',P,o,label:P.lab||'Turn'}}}}}
  if(!near){let sd=2.3;for(const s of stations){const d=Math.hypot(p.x-s.x,p.z-s.z);if(d<sd&&p.y<1.6){sd=d;near={k:'stn',st:s,label:stnOk(s)?STN[s.kind][0]:'Not ready yet'}}}}
  if(!near||near.k==='stn'){const r5=r5Near();if(r5)near=r5}
  if(!near){const r6=r6Near();if(r6)near=r6}
  const key=near?near.label+(near.o&&near.k==='knob'?near.o.x:'')+(near.st?near.st.x:'')+(near.s&&near.s.x!=null?near.s.x:''):'';if(key!==nearKey){nearKey=key;const b=$('wAct');b.classList.toggle('on',!!near);if(near)b.innerHTML=ICO.hand+'<span>'+esc(near.label)+'</span>'}}
function act(){if(!near||state!=='play')return;audioUnlock();if(near.k==='npc')talk(near.o);else if(near.k==='use'){const r=near;sparkle(new V3(player.pos.x,player.pos.y+1.2,player.pos.z),'#ffe08a');S('yay');if(r.s.msg)toast(r.s.msg);advance(r.q)}else if(near.k==='knob'){turnKnob(near.P,near.o);return}else collect(near.f);nearKey='~'}

/* ---------- overlays: book, map, journal ---------- */
const ICO={book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5z"/></svg>',
 map:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/></svg>',
 quest:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 3h9l3 3v15H6z"/><path d="M9 10h6M9 14h6M9 18h3"/></svg>',
 hand:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8"/></svg>',
 moon:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
 sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/></svg>',
 rain:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 15a4 4 0 0 1 .5-8A5 5 0 0 1 17 8a3.5 3.5 0 0 1 0 7z"/><path d="M8 18l-1 2M12 18l-1 2M16 18l-1 2"/></svg>',
 lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'};
let ovOpen=null;
function openO(id,html){const el=S6.mk(id,'wov');el.innerHTML='<div class="card wcard">'+html+'</div>';el.onclick=e=>{if(e.target===el)closeO()};el.querySelectorAll('[data-x]').forEach(b=>b.onclick=closeO);S6.openOv(id);ovOpen=id;S('tap')}
function closeO(){S6.closeOv();ovOpen=null}
let bookTab=null;
function openBook(){bookTab=bookTab||D.cats[0][0];const tot=D.items.length,got=D.items.filter(i=>W.book[i.id]).length;
  let h=`<div class="whead"><h2>Collection book</h2><span>${got} / ${tot}</span></div><div class="wtabs">`;
  for(const [k,t] of D.cats){const n=D.items.filter(i=>i.cat===k),g=n.filter(i=>W.book[i.id]).length;const sy=COLC[k]?n.filter(i=>W.shiny[i.id]).length:0;h+=`<button data-tab="${k}" class="${k===bookTab?'on':''}">${esc(t)} <small>${g}/${n.length}${sy?' · '+sy+'✦':''}</small></button>`}
  h+='</div><div class="wgrid">';
  for(const it of D.items.filter(i=>i.cat===bookTab)){const has=W.book[it.id],zn=ZB[it.z],th=itemThumb(it);
    const hint=it.how||(W.seen[it.z]?zn.name:'A place you have not been');const shy=COLC[it.cat]&&W.shiny[it.id];const when=it.when==='night'?ICO.moon:it.when==='rain'?ICO.rain:it.when==='day'?ICO.sun:'';
    h+=`<div class="wcell ${has?'got':''} ${shy?'shiny':''}">${shy?'<em class="wshy">SHINY</em>':''}${th?`<img src="${th}" alt="">`:`<div class="wsec">${has?'★':'?'}</div>`}<b>${has?esc(it.name):'???'}</b><small>${has?esc(it.d):esc(hint)}</small>${when?`<i>${when}</i>`:''}</div>`}
  h+='</div><button class="s6x" data-x>Close</button>';openO('wBook',h);
  $('wBook').querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{bookTab=b.dataset.tab;openBook()})}
function openMap(){const P=player.pos,ext=150,sc=v=>((v+ext)/(2*ext)*300).toFixed(1);
  let svg=`<svg viewBox="0 0 300 300" class="wmap"><rect width="300" height="300" rx="16" fill="#2d4a5a"/>`;
  for(const b of bridges){const A=ZB[b.a].c,B=ZB[b.b].c;svg+=`<line x1="${sc(A[0])}" y1="${sc(A[1])}" x2="${sc(B[0])}" y2="${sc(B[1])}" stroke="${b.gate.open?'#c9a77a':'#6d7c84'}" stroke-width="3" stroke-dasharray="${b.gate.open?'':'4 4'}"/>`}
  for(const z of D.zones){const s=W.seen[z.id],x=sc(z.c[0]),y=sc(z.c[1]),r=(z.r/(2*ext)*300).toFixed(1);
    svg+=`<g class="wz ${s?'seen':''}" data-z="${z.id}"><circle cx="${x}" cy="${y}" r="${r}" fill="${s?(z.ground||['#6d8a47'])[0]:'#3c5664'}" stroke="${z.id===curZone?'#fff':'rgba(255,255,255,.35)'}" stroke-width="${z.id===curZone?3:1.5}"/><text x="${x}" y="${(+y+ +r+12).toFixed(1)}" text-anchor="middle">${esc(s?z.name:'???')}</text></g>`}
  svg+=`<circle cx="${sc(P.x)}" cy="${sc(P.z)}" r="5" fill="#ff5a4f" stroke="#fff" stroke-width="2"/></svg>`;
  const wxI=W.wx==='rain'?ICO.rain:isNight()?ICO.moon:ICO.sun;
  const h=`<div class="whead"><h2>Map</h2><span class="wclock">${wxI}Day ${W.day} · ${PART(W.tod)}${W.wx!=='clear'?' · '+(W.wx==='rain'?'Rain':'Cloudy'):''}</span></div>${svg}
   <p class="wsmall">Tap a place you have been to travel there.</p><div class="wrow"><button class="wbtn" data-w=".33">Wait for morning</button><button class="wbtn" data-w=".74">Wait for evening</button><button class="wbtn" data-w=".9">Wait for night</button>${needRain()?'<button class="wbtn" data-rain>Wait for rain</button>':''}</div><button class="s6x" data-x>Close</button>`;
  openO('wMap',h);const el=$('wMap');
  el.querySelectorAll('.wz.seen').forEach(g=>g.onclick=()=>{const z=ZB[g.dataset.z];const [x,zz]=abs(z.id,z.spawn||[0,0]);closeO();player.pos.set(x,.1,zz);player.vel.set(0,0,0);player.cp=player.pos.clone();camYaw=Math.atan2(x-z.c[0],zz-z.c[1]);sparkle(new V3(x,1,zz),'#ffffff');S('star')});
  el.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{closeO();waitUntil(+b.dataset.w)});const rb=el.querySelector('[data-rain]');if(rb)rb.onclick=()=>{closeO();W.wx='rain';W.wxK=W.day*4+((W.tod*4)|0);toast('Clouds roll in... it starts to rain');refreshFinds();persist()}}
function needRain(){if(W.wx==='rain')return false;for(const q of active()){const s=qStep(q);if(!s)continue;const ids=s.do==='find'?[s.it]:s.do==='finds'?s.its:[];if(ids.some(i=>!W.book[i]&&IB[i]&&IB[i].when==='rain'))return true;if(s.do==='use'&&s.when==='rain')return true}return false}
function openJournal(){const ch=D.chapters[Math.min(W.ch,D.chapters.length)-1];let h=`<div class="whead"><h2>Quests</h2><span>Chapter ${ch.n}: ${esc(ch.t)}</span></div>`;
  const act=active(),done=D.quests.filter(q=>W.done[q.id]);
  if(!act.length)h+=`<p class="wsmall">${D.quests.some(qAvail)?'Look for friends with a <b class="wbang">!</b> over their head.':'All quests done for now. More are coming.'}</p>`;
  for(const q of act){const s=qStep(q);h+=`<button class="wq ${W.track===q.id?'on':''}" data-q="${q.id}"><b>${esc(q.t)}</b><small>${esc(s?s.t:'')}</small><i>${W.track===q.id?'Tracking':'Track'}</i></button>`}
  for(const q of done)h+=`<div class="wq done"><b>${esc(q.t)}</b><small>Done</small></div>`;
  h+='<button class="s6x" data-x>Close</button>';openO('wJour',h);$('wJour').querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{W.track=b.dataset.q;persist();openJournal()})}

/* ---------- HUD + tracker beam ---------- */
let beam=null;
function hud(){const tr=document.querySelector('#hud .tr');
  for(const [id,ic,fn,lab] of [['wJourBtn','quest',openJournal,'Quests'],['wBookBtn','book',openBook,'Collection book'],['wMapBtn','map',openMap,'Map']]){const b=document.createElement('button');b.className='icon wbtnI';b.id=id;b.setAttribute('aria-label',lab);b.innerHTML=ICO[ic];b.onclick=e=>{e.stopPropagation();audioUnlock();if(state==='play')fn()};tr.insertBefore(b,tr.firstChild)}
  if($('hint'))$('hint').style.display='none';
  const h=$('hud');const t=document.createElement('div');t.id='wTrack';h.appendChild(t);const a=document.createElement('button');a.id='wAct';h.appendChild(a);
  a.addEventListener('pointerdown',e=>{e.stopPropagation();act()});t.onclick=()=>{if(state==='play')openJournal()};
  const d=document.createElement('div');d.id='wDlg';d.innerHTML='<div class="wdin"><img id="wDlgFace" alt=""><div class="wdtx"><div id="wDlgName"></div><div id="wDlgText"></div></div><button id="wDlgNext">Next</button></div>';document.body.appendChild(d);
  d.addEventListener('pointerdown',e=>{e.stopPropagation();dlgTap()});
  const b=document.createElement('div');b.id='wBan';document.body.appendChild(b);
  addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(dlg&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();dlgTap();return}
    if(state!=='play')return;if(e.code==='Space'){e.preventDefault();spaceAct()}else if(e.code==='KeyM')openMap();else if(e.code==='KeyB')openBook();else if(e.code==='KeyJ')openJournal()},true);
  const bm=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,40,8,1,true),new THREE.MeshBasicMaterial({color:'#ffd27a',transparent:true,opacity:.35,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));
  beam=new THREE.Group();beam.add(bm);bm.position.y=20;const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.32),new THREE.MeshBasicMaterial({color:'#ffd27a',fog:false}));gem.name='gem';beam.add(gem);beam.visible=false;scene.add(beam)}
let trackKey='';
function updTrack(t){const tg=target();const ch=D.chapters[Math.min(W.ch,D.chapters.length)-1];
  const wxI=W.wx==='rain'?ICO.rain:isNight()?ICO.moon:ICO.sun;const oh=($('hint')&&$('hint').textContent)||'';const txt=tg?tg.t:D.quests.some(qAvail)?'Find a friend with a quest marker (!)':(oh&&!W.chDone[1])?oh:'Explore! Secrets hide at night and in the rain';
  const k=txt+'|'+W.day+PART(W.tod)+W.wx;if(k!==trackKey){trackKey=k;$('wTrack').innerHTML=`<span class="wclk">${wxI}Day ${W.day} · ${PART(W.tod)}</span><span class="wobj">${esc(nE(txt))}</span>`}
  const show=tg&&tg.x!=null&&Math.hypot(player.pos.x-tg.x,player.pos.z-tg.z)>3.5&&state==='play';beam.visible=!!show;
  if(show){beam.position.set(tg.x,tg.y-1,tg.z);const g=beam.getObjectByName('gem');g.position.y=.6+Math.sin(t*3)*.15;g.rotation.y=t*2}}

/* ---------- per-frame ---------- */
let acc=0,lastZ=null;
function tick(dt,t){if(!ready)return;const inDive=GAME==='cay'&&typeof diving!=='undefined'&&diving;G.visible=!inDive;
  if(state==='play'||state==='modal'){const before=W.tod;W.tod+=dt/DAY_SEC;if(W.tod>=1){W.tod-=1;W.day++}if(isNight()!==(before<.22||before>.8))refreshFinds();weatherRoll()}
  light(dt);
  if(dlg&&!dlg.full){dlg.typ+=dt*42;const n=Math.min(dlg.t.length,dlg.typ|0);$('wDlgText').textContent=dlg.t.slice(0,n);if(n>=dlg.t.length)dlg.full=true}
  for(const b of bridges){const g=b.gate;if(g.anim){g.bar.position.y-=dt*2.2;if(g.bar.position.y<-3){g.anim=0}}}
  for(const o of npcs){o.hop=Math.max(0,o.hop-dt);o.g.position.y=Math.abs(Math.sin(o.hop*12))*.25*(o.hop>0?1:0);const d=Math.hypot(player.pos.x-o.x,player.pos.z-o.z);
    const ty=d<5?Math.atan2(player.pos.x-o.x,player.pos.z-o.z):o.yaw0;let dy=ty-o.g.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));o.g.rotation.y+=dy*Math.min(1,4*dt);
    if(o.mk.visible)o.mk.position.y=o.h+.75+Math.sin(t*3+o.x)*.08;o.nt.visible=d<9}
  for(const f of finds){if(!f.g||!f.g.visible)continue;if(!f.it.m.pet){f.g.rotation.y+=dt*1.2;f.g.position.y=f.y+.05+Math.sin(t*2+f.x)*.05;f.g.traverse(o=>{if(o.userData.wing)o.rotation.z=Math.sin(t*20)*.6*o.userData.wing})}}
  if(inDive||!avatar)return;
  const p=player.pos;
  if(state==='play'){
    const zn=zoneAt(p.x,p.z);const zid=zn?zn.id:null;if(zid&&zid!==lastZ){lastZ=zid;if(zid!==curZone||!W.seen[zid])enterZone(zn)}else if(!zid&&!onBridge(p.x,p.z))lastZ=null;
    if(zn&&!zn.home&&player.grounded&&p.y<.05){const [x,z]=abs(zn.id,zn.spawn||[0,0]);if(!player.cp||player.cp.x!==x||player.cp.z!==z)player.cp=new V3(x,.1,z)}
    else if(!zn&&player.grounded&&onBridge(p.x,p.z)){const b=onBridge(p.x,p.z);const fromHome=b.a==='home';const [x,z]=fromHome?abs('home',ZB.home.spawn):abs(b.a,ZB[b.a].spawn||[0,0]);if(!player.cp||player.cp.x!==x)player.cp=new V3(x,.1,z)}
    for(const f of finds){if(!f.it.spot||W.book[f.it.id]||!whenOk(f.it.when))continue;if(Math.hypot(p.x-f.x,p.z-f.z)<(f.it.r||1.5)&&p.y>=(f.it.minY||-1)&&player.grounded)collect(f)}
    for(const b of bridges){const g=b.gate;if(!g.open&&Math.hypot(p.x-g.gx,p.z-g.gz)<2.9)wNudge(b.msg)}
    interactables()}else if($('wAct').classList.contains('on')&&state!=='play'){$('wAct').classList.remove('on');nearKey=''}
  if(state==='play')trailTick();puzTick(dt,t);kitTick(dt,t);r3Tick(dt,t);r4Tick(dt,t);r5Tick(dt,t);r6Tick(dt,t);updTrack(t);acc+=dt;if(acc>1){acc=0;refreshMarks()}}

/* ---------- boot ---------- */
function init(){loadSave();G=new THREE.Group();G.name='WORLD';scene.add(G);
  for(const z of D.zones)buildZone(z);for(const b of D.bridges)buildBridge(b);placeNPCs();placeFinds();
  buildPuz();buildTrails();accessorize();r4Init();r5Init();r6Init();setupSky();hud();syncGates(false);
  for(const k in W.fl)if(k.startsWith('door_')&&typeof openDoor==='function')openDoor(k.slice(5),false);
  if(typeof goalTick==='function'){const _g=goalTick;goalTick=function(k){const r=_g.apply(this,arguments);try{onEvent(k)}catch(e){}return r}}
  for(const q of active()){const s=qStep(q);if(s&&s.do==='trail')showTrail(s.trail)}
weatherRoll();refreshFinds();refreshMarks();ready=true;curZone=W.zone||'home';lastZ=null;
  curZone='home';W.zone='home'}
function reattach(){for(const c of myCols)if(!colliders.includes(c))colliders.push(c)}
function mystery(){return W.mys} /* MYSTERY SLOT: chapter 3 hook. Adam fills this later; state lives in save.world.mys. */
/* ---------- R8c kit: TOY SHELF (flick spinners, squish stuffies), set bonuses, buddy, spin table, giant stuffie ---------- */
/* state: W.r8 = {best:{id:sec}, sets:{k:1}, buddy:id, fav:id, favS:id} */
const R8=(()=>{
const SP={tri:{a:.55,b:.06,wav:'triangle',f:110,name:'smooth'},star:{a:.7,b:.07,wav:'sine',f:220,name:'sparkly'},gear:{a:.9,b:.05,wav:null,f:0,name:'clicky'},
  glow:{a:.5,b:.055,wav:'sine',f:70,name:'humming'},wing:{a:.45,b:.11,wav:'sawtooth',f:55,name:'whooshy'},duo:{a:.35,b:.045,wav:'triangle',f:150,name:'zippy'},
  quad:{a:.8,b:.05,wav:'triangle',f:95,name:'wobbly'}};
const SQ={bear:330,bunny:620,pup:470,frog:260,duck:560,owl:390,axolotl:700,cat:540,penguin:500,seal:300,octo:420,jelly:760,whale:200,turtle:280,crab:650,fox:520,dino:240};
const SETS=[
 {k:'spin6',name:'Spinner Six',goal:'Own 6 spinners',n:()=>toys('spinner').length,need:6,doT:'Spin Race: flick two spinners at once',seeT:'A spin table at home with your favorite spinning on it'},
 {k:'stuf6',name:'Stuffie Six',goal:'Own 6 stuffies',n:()=>toys('stuffie').length,need:6,doT:'Buddy: take a stuffie with you everywhere',seeT:'A giant beanbag stuffie at home'},
 {k:'shiny5',name:'Shiny Five',goal:'Find or make 5 shiny ones',n:()=>D.items.filter(i=>W.shiny&&W.shiny[i.id]&&i.m&&(i.m.s==='spinner'||i.m.s==='stuffie')).length,need:5,doT:'Flip trick: tap a spinning spinner to toss it',seeT:'Gold trim and a glow on your shelf'}];
function st(){W.r8=W.r8||{};const r=W.r8;r.best=r.best||{};r.sets=r.sets||{};return r}
function toys(kind){return D.items.filter(i=>W.book[i.id]&&i.m&&i.m.s===kind&&!i.spot)}
const has=k=>!!st().sets[k];
/* ---- 3D play view ---- */
let pR=null,pS,pC,raf=0,open=false,mode='spin',sel=null,selB=null,race=false,pick='A',drag=null,last=0,snd=null;
const objs=[]; /* {it,g,inn,w,ang,t,run,best,flip,sq,hold} */
function view(){if(pR)return;pR=new THREE.WebGLRenderer({antialias:true,alpha:true});pR.toneMapping=renderer.toneMapping;pR.outputColorSpace=renderer.outputColorSpace;pR.setPixelRatio(Math.min(2,devicePixelRatio||1));
  pS=new THREE.Scene();pS.add(new THREE.HemisphereLight(0xfff4e6,0x6a5a4a,1.5));const dl=new THREE.DirectionalLight(0xfff0d8,2.6);dl.position.set(2,4,4);pS.add(dl);const fl=new THREE.DirectionalLight(0xffffff,1.6);fl.position.set(0,1.5,6);pS.add(fl);pS.add(new THREE.AmbientLight(0xffffff,.55));pS.environment=scene.environment;pC=new THREE.PerspectiveCamera(30,1,.05,50)}
function clear(){for(const o of objs)pS.remove(o.g);objs.length=0}
function addToy(it,x){const m=Object.assign({},it.m,{shiny:!!W.shiny[it.id]}),g=itemModel(m);g.position.x=x;pS.add(g);const o={it,g,w:0,ang:0,t:0,run:false,flip:0,sq:0,hold:0,x};
  if(m.s==='spinner'){o.inn=g.children[0];o.inn.rotation.x=-1.32;o.inn.position.y=.32;o.p=SP[m.st]||SP.tri;if(m.shiny)o.p=Object.assign({},o.p,{a:o.p.a*.8,b:o.p.b*.8});g.scale.setScalar(1.7)}
  else{g.scale.setScalar(1.9);g.rotation.y=.35}objs.push(o);return o}
function frame(){const multi=objs.length>1;pC.position.set(0,multi?1.15:1,multi?4.7:3.1);pC.lookAt(0,multi?.45:.38,0)}
function setToy(it){sel=it;mode=it.m.s==='spinner'?'spin':'stuf';if(mode!=='spin')race=false;if(mode==='spin')st().fav=it.id;else st().favS=it.id;build();ui()}
function build(){view();clear();if(!sel)return;if(race&&selB){addToy(sel,-.75);addToy(selB,.75)}else addToy(sel,0);frame();sndStop()}
/* ---- sound ---- */
function sndStart(o){if(!AC||!save.sound||!o.p.wav)return null;try{const os=AC.createOscillator(),g=AC.createGain(),lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;os.type=o.p.wav;os.frequency.value=o.p.f;g.gain.value=0;os.connect(lp);lp.connect(g);g.connect(AC.destination);os.start();return{os,g}}catch(e){return null}}
function sndStop(){for(const o of objs)if(o.snd){try{o.snd.g.gain.setTargetAtTime(0,AC.currentTime,.05);o.snd.os.stop(AC.currentTime+.3)}catch(e){}o.snd=null}}
function squeak(a,big){const f=SQ[a]||450;blip(f,.09,'sine',.14,1.6);blip(f*1.5,.12,'sine',.1,.7,.08);if(big)blip(f*.7,.25,'triangle',.08,1.3,.2)}
/* ---- input ---- */
function hit(e){const r=pR.domElement.getBoundingClientRect();const nx=(e.clientX-r.left)/r.width;let o=objs[0];if(objs.length>1)o=nx<.5?objs[0]:objs[1];return{o,x:e.clientX,y:e.clientY,t:performance.now(),nx,r,smp:[[e.clientX,e.clientY,e.timeStamp]]}}
function down(e){if(!objs.length)return;audioUnlock();drag=hit(e);drag.moved=0;if(mode==='stuf'){drag.o.hold=performance.now();drag.o.press=1}}
function move(e){if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved=Math.max(drag.moved,Math.hypot(dx,dy));drag.smp.push([e.clientX,e.clientY,e.timeStamp]);if(drag.smp.length>12)drag.smp.shift();if(mode==='stuf'&&drag.moved>8){drag.o.g.rotation.y+=dx*.012;drag.x=e.clientX;drag.y=e.clientY;drag.o.press=0}}
function up(e){if(!drag)return;const d=drag,o=d.o;drag=null;let s0=d.smp[0];for(const s of d.smp)if(e.timeStamp-s[2]<=250){s0=s;break}if(Math.hypot(e.clientX-s0[0],e.clientY-s0[1])<20)s0=d.smp[0];const dt=Math.max(16,e.timeStamp-s0[2]),dx=e.clientX-s0[0],dy=e.clientY-s0[1],sp=Math.hypot(dx,dy)/dt*1000;
  if(mode==='stuf'){const held=performance.now()-o.hold;if(o.press){o.sq=held>450?1.6:1;squeak(o.it.m.a,held>450);if(held>450)toast(o.it.name+' got a big hug')}o.press=0;return}
  if(d.moved<10){if(o.run&&has('shiny5')&&!o.flip){o.flip=1;S('tap')}else if(!o.run)wNudge('Swipe across it to flick it!');return}
  flick(o,sp,dx)}
function flick(o,sp,dx){const add=Math.min(60,sp/40);if(add<3){wNudge('Swipe faster to flick it!');return}
  o.w=Math.min(70,o.w+add);o.t=0;o.run=true;o.dir=dx<0?-1:1;if(!o.snd)o.snd=sndStart(o);S('tap');ui()}
/* ---- loop ---- */
function loop(now){if(!open)return;raf=requestAnimationFrame(loop);const dt=Math.min(.25,(now-(last||now))/1000);last=now;
  const cv=pR.domElement,w=cv.clientWidth|0,h=cv.clientHeight|0;if(w&&h&&(cv.width!==Math.round(w*pR.getPixelRatio())||cv.height!==Math.round(h*pR.getPixelRatio()))){pR.setSize(w,h,false);pC.aspect=w/h;pC.updateProjectionMatrix()}
  let changed=false;
  for(const o of objs){if(o.inn){if(o.run){o.t+=dt;o.w-=(o.p.a+o.p.b*o.w)*dt*2.2;if(o.w<=0){o.w=0;o.run=false;done(o);changed=true}
      const prev=o.ang;o.ang+=o.w*dt*(o.dir||1);o.inn.rotation.y=o.ang;
      if(o.it.m.st==='gear'&&AC&&save.sound&&Math.floor(Math.abs(o.ang)/(TAU/12))!==Math.floor(Math.abs(prev)/(TAU/12))&&o.w>1)blip(1800-Math.min(900,o.w*10),.02,'square',.03);
      const wob=o.it.m.st==='quad'?.09:.03;o.inn.rotation.z=Math.sin(o.ang*.5)*wob*Math.max(0,1-o.w/25);
      if(o.it.m.st==='glow')o.inn.traverse(m=>{if(m.material&&m.material.emissiveIntensity!=null&&m.material.emissive)m.material.emissiveIntensity=.4+Math.min(2,o.w/18)});
      if(o.snd){o.snd.os.frequency.setTargetAtTime(o.p.f+o.w*6,AC.currentTime,.05);o.snd.g.gain.setTargetAtTime(Math.min(.05,o.w*.002),AC.currentTime,.05)}}
     if(o.flip){o.flip+=dt*2.2;const k=Math.min(1,o.flip-1);o.inn.position.y=.32+Math.sin(k*Math.PI)*.9;o.inn.rotation.x=-1.32+k*TAU;if(k>=1){o.flip=0;o.inn.rotation.x=-1.32;o.inn.position.y=.32}}}
    else{o.sq=Math.max(0,o.sq-dt*2.2);const sy=o.press?.74:1-Math.sin(o.sq*Math.PI*3)*.22*o.sq;const b=1.9;o.g.scale.set(b*(1+(1-sy)*.6),b*sy,b*(1+(1-sy)*.6));o.g.position.y=o.sq>.2?Math.abs(Math.sin(o.sq*Math.PI*2))*.1:0;if(!o.press&&!drag)o.g.rotation.y+=dt*.15}}
  if(changed)ui();else if(objs.some(o=>o.run))tUI();pR.render(pS,pC)}
function done(o){if(o.snd){try{o.snd.g.gain.setTargetAtTime(0,AC.currentTime,.05);o.snd.os.stop(AC.currentTime+.3)}catch(e){}o.snd=null}
  const r=st(),t=Math.round(o.t*10)/10,b=r.best[o.it.id]||0;o.last=t;if(t>b){r.best[o.it.id]=t;o.nb=b>0;persist()}else o.nb=false;blip(330,.08,'sine',.08,.8)}
/* ---- UI ---- */
function tUI(){const el=$('r8time');if(!el)return;el.textContent=objs.map(o=>o.run?o.t.toFixed(1)+'s':(o.last!=null?o.last.toFixed(1)+'s':'')).join('  ·  ')}
function info(){if(!sel)return'<p class="wsmall">Pick a toy from your shelf.</p>';const r=st();
  if(mode==='spin'){const lines=objs.map(o=>{const b=r.best[o.it.id];return`<div class="r8l"><b>${esc(o.it.name)}</b> <small>${esc(o.p.name)}${W.shiny[o.it.id]?' · shiny spins longer':''}</small><span>${o.run?'Spinning...':o.last!=null?(o.nb?'New best! ':'')+o.last.toFixed(1)+'s':'Swipe to flick'}</span><em>Your best: ${b?b.toFixed(1)+'s':'none yet'}</em></div>`}).join('');
    let win='';if(objs.length>1&&!objs.some(o=>o.run)&&objs.every(o=>o.last!=null)){const [a,b2]=objs;win=`<p class="r8win">${a.last===b2.last?'A tie!':esc((a.last>b2.last?a:b2).it.name)+' spun longer'}</p>`}
    return lines+win+`<p class="r8t" id="r8time"></p>`}
  return`<div class="r8l"><b>${esc(sel.name)}</b><small>${esc(sel.d||'')}</small><span>Tap to squish. Hold for a hug. Drag to turn.</span></div>`}
function ui(){const el=$('r8Box');if(!el)return;const r=st();
  el.querySelector('.r8info').innerHTML=info();const ct=el.querySelector('.r8ctl');let c='';
  if(mode==='spin'&&has('spin6'))c+=`<button class="wbtn ${race?'on':''}" data-race>${race?'Race: on':'Spin Race'}</button>`+(race?`<button class="wbtn ${pick==='A'?'on':''}" data-pick="A">Left: ${esc(sel?sel.name:'?')}</button><button class="wbtn ${pick==='B'?'on':''}" data-pick="B">Right: ${esc(selB?selB.name:'pick one')}</button>`:'');
  if(mode==='stuf'&&has('stuf6'))c+=`<button class="wbtn ${r.buddy===sel.id?'on':''}" data-buddy>${r.buddy===sel.id?'Buddy: with you':'Take along as buddy'}</button>`+(r.buddy&&r.buddy!==sel.id?'':'')+(r.buddy?'<button class="wbtn" data-home>Buddy stays home</button>':'');
  ct.innerHTML=c;ct.querySelectorAll('[data-race]').forEach(b=>b.onclick=()=>{race=!race;pick='B';if(race&&!selB){const o=toys('spinner').find(i=>i!==sel);selB=o||null}build();ui()});
  ct.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{pick=b.dataset.pick;ui()});
  ct.querySelectorAll('[data-buddy]').forEach(b=>b.onclick=()=>{r.buddy=sel.id;persist();buddyBuild();toast(sel.name+' will come with you');ui()});
  ct.querySelectorAll('[data-home]').forEach(b=>b.onclick=()=>{r.buddy=null;persist();buddyBuild();ui()});
  el.querySelectorAll('.r8cell').forEach(b=>b.classList.toggle('on',!!sel&&b.dataset.id===sel.id||!!(race&&selB&&b.dataset.id===selB.id)));
  el.querySelectorAll('[data-tab8]').forEach(b=>b.classList.toggle('on',b.dataset.tab8===mode));tUI()}
function list(){const L=toys(mode==='spin'?'spinner':'stuffie');if(!L.length)return`<p class="wsmall">${mode==='spin'?'No spinners yet. '+(GAME==='purrch'?'Print one at the Print Shop.':'Find them around the island.'):'No stuffies yet. '+(GAME==='cay'?'Crochet one in a Stitch Studio.':'Find them around Purrch.')}</p>`;
  return L.map(i=>`<button class="r8cell ${W.shiny[i.id]?'shiny':''}" data-id="${i.id}"><img src="${itemThumb(i)}" alt=""><small>${esc(i.name)}</small></button>`).join('')}
function sets(){const r=st();return SETS.map(s=>{const n=Math.min(s.need,s.n()),ok=has(s.k);return`<div class="r8set ${ok?'ok':''}"><b>${esc(s.name)}</b><span>${ok?'Unlocked':n+' / '+s.need}</span><small>${esc(s.goal)}</small><small>Do: ${esc(s.doT)}</small><small>See: ${esc(s.seeT)}</small></div>`}).join('')}
function openShelf(tab){checkSets(true);mode=tab||mode;if(!sel||(sel.m.s==='spinner')!==(mode==='spin')){const L=toys(mode==='spin'?'spinner':'stuffie');const r=st();sel=L.find(i=>i.id===(mode==='spin'?r.fav:r.favS))||L[0]||null;selB=null;race=false}
  const h=`<div class="whead"><h2>Toy shelf</h2><span>${toys('spinner').length} spinners · ${toys('stuffie').length} stuffies</span></div>
   <div class="wtabs"><button data-tab8="spin">Spinners</button><button data-tab8="stuf">Stuffies</button><button data-tab8="sets">Sets</button></div>
   <div class="r8main"><div class="r8stage"><div class="r8cv"></div><div class="r8ctl wrow"></div><div class="r8info"></div></div><div class="r8list">${list()}</div></div>
   <div class="r8sets">${sets()}</div><button class="s6x" data-x>Close</button>`;
  openO('r8Box',h);const el=$('r8Box');el.classList.toggle('r8s',mode==='sets');view();el.querySelector('.r8cv').appendChild(pR.domElement);
  const cv=pR.domElement;cv.style.touchAction='none';cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);down(e)};cv.onpointermove=move;cv.onpointerup=up;cv.onpointercancel=()=>{drag=null};
  el.querySelectorAll('[data-tab8]').forEach(b=>b.onclick=()=>{if(b.dataset.tab8==='sets'){mode='sets';el.classList.add('r8s');el.querySelectorAll('[data-tab8]').forEach(x=>x.classList.toggle('on',x===b));return}sndStop();openShelf(b.dataset.tab8)});
  el.querySelectorAll('.r8cell').forEach(b=>b.onclick=()=>{const it=IB[b.dataset.id];if(race&&pick==='B'){if(it!==sel){selB=it;build();ui()}return}if(race&&pick==='A'){if(it!==selB){sel=it;build();ui()}return}setToy(it)});
  if(mode!=='sets'){build()}ui();if(mode==='sets')el.querySelectorAll('[data-tab8]').forEach(x=>x.classList.toggle('on',x.dataset.tab8==='sets'));
  if(!open){open=true;last=0;raf=requestAnimationFrame(loop);watch()}}
function watch(){const iv=setInterval(()=>{if(!$('r8Box')||!$('r8Box').classList.contains('on')||ovOpen!=='r8Box'){clearInterval(iv);open=false;cancelAnimationFrame(raf);sndStop();clear();shelfDeco()}},250)}
/* ---- set bonuses ---- */
function checkSets(quiet){const r=st();let any=false;for(const s of SETS){if(r.sets[s.k]||s.n()<s.need)continue;r.sets[s.k]=1;any=true;if(!quiet){banner('Set complete!',s.name);S('yay');setTimeout(()=>toast('Unlocked: '+s.doT+'. Open your toy shelf at home.'),1800)}}if(any){persist();shelfDeco()}}
/* ---- world: shelf near, spin table, giant stuffie, gold trim, buddy ---- */
let deco=null,tableSp=null,buddy=null,bv=new V3();
function shelfDeco(){if(!shelves.length)return;const sh=shelves[0],r=st();if(deco)sh.g.remove(deco);deco=new THREE.Group();sh.g.add(deco);tableSp=null;
  if(r.sets.shiny5){const gm=M('#e8c35a','metal',{metal:.85,rough:.25});box(3.34,.05,.06,gm,0,2.64,.36,deco);for(const s of [-1,1])box(.05,2.5,.06,gm,s*1.62,1.25,.31,deco);const gl=glowSprite(0,1.4,.6,3.2,'#ffd75a');G.remove(gl);gl.position.set(0,1.4,.6);gl.material.opacity=.35;deco.add(gl)}
  if(r.sets.spin6){const wd=M('#6e5236','wood',{scale:.8,local:true});const t=new THREE.Group();t.position.set(2.35,0,.55);deco.add(t);cyl(.45,.45,.06,wd,0,.78,0,20,t);cyl(.06,.08,.76,wd,0,.38,0,8,t);cyl(.3,.3,.04,wd,0,.02,0,16,t);
    const f=IB[r.fav]&&W.book[r.fav]?IB[r.fav]:toys('spinner')[0];if(f){const g=itemModel(Object.assign({},f.m,{shiny:!!W.shiny[f.id]}));g.position.y=.6;g.scale.setScalar(1.2);t.add(g);tableSp={inn:g.children[0],w:SP[f.m.st]?3+SP[f.m.st].f/60:4}}}
  if(r.sets.stuf6){const f=IB[r.favS]&&W.book[r.favS]?IB[r.favS]:toys('stuffie')[0];if(f){const g=itemModel(Object.assign({},f.m,{shiny:!!W.shiny[f.id]}));g.position.set(-2.45,0,.75);g.scale.setScalar(3.4);g.rotation.y=.4;deco.add(g)}}
  deco.traverse(o=>{if(o.isMesh)o.castShadow=true})}
function buddyBuild(){if(buddy){G.remove(buddy);buddy=null}const id=st().buddy;if(!id||!IB[id]||!W.book[id]||!has('stuf6'))return;const it=IB[id];buddy=itemModel(Object.assign({},it.m,{shiny:!!W.shiny[id]}));buddy.scale.setScalar(1.25);G.add(buddy);
  const p=player.pos;buddy.position.set(p.x-1,p.y,p.z-1);bv.copy(buddy.position)}
let hopT=0;
function tick(dt,t){if(tableSp&&tableSp.inn)tableSp.inn.rotation.y+=dt*tableSp.w;
  if(buddy){const p=player.pos,b=buddy.position,dx=p.x-bv.x,dz=p.z-bv.z,d=Math.hypot(dx,dz);
    if(d>12){bv.set(p.x-dx/d*1.1,p.y,p.z-dz/d*1.1)}else if(d>1.15){const k=Math.min(1,dt*Math.max(2.2,d*1.6));bv.x+=dx*(1-1.15/d)*k;bv.z+=dz*(1-1.15/d)*k;hopT+=dt*Math.min(12,d*5)}
    bv.y+=(p.y-bv.y)*Math.min(1,dt*6);b.set(bv.x,bv.y+Math.abs(Math.sin(hopT))*.18,bv.z);if(d>.2){const ty=Math.atan2(dx,dz);let dy=ty-buddy.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));buddy.rotation.y+=dy*Math.min(1,dt*6)}
    buddy.visible=G.visible}
  tick.acc=(tick.acc||0)+dt;if(tick.acc>1.2){tick.acc=0;checkSets(false)}}
function near(){if(state!=='play'||!shelves.length)return null;const p=player.pos,g=shelves[0].g.position;if(Math.hypot(p.x-g.x,p.z-g.z)<2.6&&p.y<1.6)return{k:'r8shelf',label:'Play with your toys'};return null}
function init(){st();if(W.r8.fav===undefined)W.r8.fav=null;shelfDeco();buddyBuild();checkSets(true)}
return{open:openShelf,tick,near,init,checkSets,SETS,toys,get objs(){return objs},flick,squeak,get sel(){return sel},setToy,buddyBuild,get buddy(){return buddy},shelfDeco}})();
/* shelf: toys sit still now (no endless spinning), fixes spinA growing on every rebuild */
const _rbs8=rebuildShelves;rebuildShelves=function(){const keep=spinA.slice();_rbs8();spinA.length=0;spinA.push(...keep);try{R8.shelfDeco()}catch(e){}};
const _r6n8=r6Near;r6Near=function(){return R8.near()||_r6n8()};
const _act8=act;act=function(){if(near&&near.k==='r8shelf'&&state==='play'){audioUnlock();R8.open();nearKey='~';return}_act8()};
const _r6t8=r6Tick;r6Tick=function(dt,t){_r6t8(dt,t);R8.tick(dt,t)};
const _r6i8=r6Init;r6Init=function(){_r6i8();R8.init()};

/* ---------- R8c-2: building backs, lifeguard tower stairs, sea-glass caves (applied by s17.py) ---------- */
let BZ='';const CAVE=()=>GAME==='cay'&&BZ==='caves';
const RKP=()=>CAVE()?['#5f8483','#4f7274','#6d9492']:['#9c968a','#867f73','#aaa294'];
if(GAME==='cay'){const zc=D.zones.find(z=>z.id==='caves');if(zc)zc.ground=['#7a928b','rock',.6]}
/* merge every mesh in a temp group into one mesh per material, then add to par (cuts draw calls) */
function mergeTo(tg,par,shadow=true){const by=new Map();tg.updateMatrixWorld(true);
  tg.traverse(o=>{if(!o.isMesh)return;const k=o.material.uuid;if(!by.has(k))by.set(k,{m:o.material,L:[]});by.get(k).L.push(o)});
  for(const {m,L} of by.values()){let nv=0,ni=0;const parts=L.map(o=>{let g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);nv+=g.attributes.position.count;ni+=g.index.count;return g});
    const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),I=new Uint32Array(ni);let vo=0,io=0;
    for(const g of parts){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;P.set(p.array,vo*3);if(n)N.set(n.array,vo*3);if(u)U.set(u.array,vo*2);
      const ix=g.index.array;for(let i=0;i<ix.length;i++)I[io+i]=ix[i]+vo;vo+=p.count;io+=ix.length;g.dispose()}
    const G2=new THREE.BufferGeometry();G2.setAttribute('position',new THREE.BufferAttribute(P,3));G2.setAttribute('normal',new THREE.BufferAttribute(N,3));G2.setAttribute('uv',new THREE.BufferAttribute(U,2));G2.setIndex(new THREE.BufferAttribute(I,1));G2.computeBoundingSphere();
    const me=new THREE.Mesh(G2,m);me.castShadow=shadow;me.receiveShadow=true;par.add(me)}}
function tmpG(){return new THREE.Group()}

/* ---- shop backs + sides: windows w/ shutters + flower boxes, back door + step + lamp, corner trim, downspout, chimney ---- */
function shopBack(g,w,d,h,tm,awn,trim,lab){const t=tmpG(),bz=-d/2,sh=M(awn||trim,'wood',{scale:1,local:true}),st=M('#8d877c','rock',{scale:.5}),dk=M('#3b2c22','wood',{scale:1,local:true}),pipe=M('#6f7478','metal',{metal:.6,rough:.45});
  const fl=['#c8674a','#e0b450','#8fae6a','#b78bc0','#e6e0d6'].map(c=>M(c,null,{rough:.7}));
  for(const sx of [-1,1])for(const sz of [-1,1])box(.22,h,.22,tm,sx*w/2,h/2,sz*d/2,t);
  const win=(wx)=>{box(1.3,1.25,.1,tm,wx,2.05,bz-.04,t);box(1.08,1.03,.06,WM(),wx,2.05,bz-.08,t);box(1.5,.1,.3,tm,wx,1.38,bz-.15,t);
    for(const s of [-1,1]){box(.48,1.25,.06,sh,wx+s*.92,2.05,bz-.06,t);for(let k=0;k<3;k++)box(.4,.04,.03,dk,wx+s*.92,1.65+k*.4,bz-.1,t)}
    box(1.2,.24,.26,tm,wx,1.2,bz-.2,t);for(let i=0;i<4;i++)sph(.11,fl[(i+Math.round(wx*3+w))%5],wx-.42+i*.28,1.38,bz-.2,t)};
  const door=w>=6,slots=Math.max(1,Math.floor(w/2.4)),xs=[];for(let i=0;i<slots;i++)xs.push(-w/2+(i+.5)*w/slots);
  xs.forEach((wx,i)=>{if(door&&i===xs.length-1){box(1.2,2.25,.1,tm,wx,1.12,bz-.04,t);box(.95,2.05,.06,dk,wx,1.02,bz-.08,t);sph(.05,M('#c9a24a','metal',{metal:.9,rough:.3}),wx-.33,1.05,bz-.13,t);
      box(1.5,.16,.55,st,wx,.08,bz-.3,t);box(.16,.24,.16,dk,wx+.8,2.45,bz-.1,t);sph(.12,LM(),wx+.8,2.3,bz-.14,t)}else win(wx)});
  if(d>=4.5)for(const s of [-1,1]){const sx=s*(w/2+.02);box(.1,1.25,1.3,tm,sx,2.05,0,t);box(.06,1.03,1.08,WM(),sx+s*.04,2.05,0,t);box(.3,.1,1.5,tm,sx+s*.12,1.38,0,t)}
  cyl(.07,.07,h+.5,pipe,w/2-.35,(h+.5)/2,bz-.1,6,t);box(.22,.12,.3,pipe,w/2-.35,.06,bz-.22,t);
  box(.75,1.2,.75,st,-w/2+1.1,h+1.2,-d/4,t);box(.92,.12,.92,M('#5a524a','rock',{scale:.5}),-w/2+1.1,h+1.84,-d/4,t);
  box(w+.04,.12,.06,tm,0,1.05*1,bz-.02,t);
  if(lab==='RESCUE HOUSE'){const pw=M('#c8674a',null,{rough:.6});const pd=sph(.42,pw,0,h-1.05,bz-.06,t);pd.scale.set(1,.85,.25);for(const [dx,dy] of [[-.5,.42],[-.18,.68],[.18,.68],[.5,.42]]){const to=sph(.17,pw,dx,h-1.05+dy,bz-.06,t);to.scale.z=.25}}
  if(lab==='MAKER STUDIO'){const bc=['#e8879a','#5fb7c4','#e0b450','#8fae6a','#b49aff','#e0763a','#7fe0d0'];for(let i=0;i<9;i++){const a=(i/8-.5)*2.2;sph(.16,M(bc[i%7],null,{rough:.35}),Math.sin(a)*1.6,h-1.45+Math.cos(a)*.7,bz-.08,t)}
    box(3.6,.05,.05,dk,0,h-.62,bz-.06,t)}
  mergeTo(t,g)}

/* ---- lifeguard tower: real walkable stairs (8 steps of .34, under the .42 step-up) + rails, open gap in the deck rail ---- */
function towerR8(x,z,rot,lab){const g=grp(x,z,rot),t=tmpG(),wd=M('#e9e3d6','wood',{scale:1,local:true}),rd=M('#b0473b','wood',{scale:1,local:true});
  for(const sx of [-1,1])for(const sz of [-1,1])box(.18,2.6,.18,wd,sx*1,1.3,sz*1,t);box(2.6,.2,2.6,wd,0,2.6,0,t);
  box(2.6,.7,.08,rd,0,3.05,-1.26,t);for(const s of [-1,1]){box(.08,.7,2.6,rd,s*1.26,3.05,0,t);box(.7,.7,.08,rd,s*.95,3.05,1.26,t)}
  for(const sx of [-1,1])for(const sz of [-1,1])box(.1,1.6,.1,wd,sx*1.2,3.5,sz*1.2,t);
  for(const sx of [-1,1])box(.12,.12,1.6,wd,sx*1.2,1.2,0,t),box(1.9,.1,.1,wd,0,1.2,sx*1,t);
  const c=Math.cos(rot),s=Math.sin(rot),P=(lx,lz)=>[x+lx*c+lz*s,z-lx*s+lz*c],N=8,H=2.7/N,DZ=.72,Z0=1.66;
  for(let i=0;i<N;i++){const lz=Z0+(N-1-i)*DZ,top=H*(i+1);box(1.1,.08,DZ+.04,wd,0,top-.04,lz,t);box(1.1,H,.05,rd,0,top-H/2,lz+DZ/2-.02,t);const [px,pz]=P(0,lz);solid(px,pz,1.2,DZ,top)}
  const L=N*DZ,ang=Math.atan2(2.7,L);for(const sx of [-1,1]){const sg=box(.1,.3,Math.hypot(L,2.7)+.2,wd,sx*.6,1.3,Z0+L/2-.15,t);sg.rotation.x=ang;
    const hr=box(.07,.07,Math.hypot(L,2.7),rd,sx*.62,2.25,Z0+L/2-.1,t);hr.rotation.x=ang;for(let k=0;k<5;k++){const lz=Z0+.1+k*(L-.2)/4,y0=2.7-(lz-Z0+DZ/2)*2.7/L;box(.06,.9,.06,wd,sx*.62,Math.max(.45,y0+.45),lz,t)}}
  const rf=new THREE.Mesh(new THREE.ConeGeometry(2.2,.9,4),M('#e9e3d6','fabric',{scale:2}));rf.rotation.y=Math.PI/4;rf.position.y=4.7;t.add(rf);
  mergeTo(t,g);
  {const [px,pz]=P(0,0);col(px-1.3,2.4,pz-1.3,px+1.3,2.7,pz+1.3)}
  for(const [lx,lz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const [px,pz]=P(lx,lz);solid(px,pz,.3,.3,2.5)}
  if(lab){box(2.3,.42,.06,rd,0,4.02,1.22,g);plate(lab,'#ffffff',.3,g,0,4.02,1.26,2.1)}}

/* ---- sea caves: teal stone strata, sea-glass bits (glow a little at night), barnacles ---- */
let seaGM=null;const SGM=c=>(seaGM||(seaGM={}),seaGM[c]||(seaGM[c]=new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.28,roughness:.18,metalness:.05,transparent:true,opacity:.88})));
function caveDress(x,zz){const t=tmpG(),band=M('#8fb6ae','rock',{scale:.6,rough:.9}),band2=M('#3f6265','rock',{scale:.6,rough:.95}),bar=M('#e9e3d6',null,{rough:.8});
  const gc=['#7fe0d0','#a8e6cf','#5fb7c4','#cfe9f2','#b49aff','#9fd8ff'],sd=(x*13+zz*7)|0;
  for(const s of [-1,1]){for(const [y,m] of [[.9,band2],[1.9,band],[3.1,band],[3.7,band2]])box(1.86,.14,10.06,m,x+s*4.6,y,zz-2,t)}
  for(const [y,m] of [[1.6,band],[2.7,band2]])box(11.06,.12,1.86,m,x,y,zz-7.2,t);
  for(let i=0;i<34;i++){const s=i%2?1:-1,h1=hash(i*7+sd),h2=hash(i*13+sd),h3=hash(i*17+sd),b=sph(.07+h3*.07,SGM(gc[(i+sd)%6]),x+s*3.68,.25+h1*3.6,zz-2+(h2-.5)*9.4,t);b.scale.set(.35,1,1.25)}
  for(let i=0;i<14;i++){const h1=hash(i*5+sd+3),h2=hash(i*9+sd+1),b=sph(.07+hash(i*3+sd)*.06,SGM(gc[(i+2)%6]),x+(h1-.5)*9.8,1.25+h2*1.7,zz-6.28,t);b.scale.set(1.25,1,.35)}
  for(let i=0;i<18;i++){const s=i%2?1:-1,b=new THREE.Mesh(new THREE.ConeGeometry(.08+hash(i*3+sd)*.05,.14,6),bar);b.position.set(x+s*(3.66-hash(i+sd)*.06),.07,zz-2+(hash(i*11+sd)-.5)*9.4);t.add(b)}
  mergeTo(t,G,false)}

return{R8,PZ,shelves,get spinN(){return spinA.length},closeO,needRain,startFinale,get finShow(){return finShow},mysDoors,spaceAct,sisGot,ferryGot,ferryReady,sendList,sisList,sisThumb,sisCounts,sisSync(){autoAdvance();refreshMarks()},openHome,openDecor,homeLvl,dslots,sdoorsR5,homeBoards,ifcs,refreshDecor,decorList,stations,grantMade,rebuildShelves,openStation,sdoors,__adv(id){advance(QB[id])},init,tick,ground,reattach,mystery,openBook,openMap,openJournal,waitUntil,get W(){return W},D,ZB,npcs,finds,bridges,talk,collect,dlgTap,act,zoneAt,
  get dlg(){return dlg},get near(){return near},startQuest,setWx(w){W.wx=w;W.wxK=W.day*4+((W.tod*4)|0);refreshFinds()}}})();
window.WORLD=WORLD;window.__wev=c=>eval(c); /* test/debug hook (same as __dbg) */
