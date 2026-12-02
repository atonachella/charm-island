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
  for(const k of ['fl','q','done','book','seen','met','chDone','mys'])W[k]=W[k]||{};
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
function rockB(x,z,w,h,seed){solid(x,z,w,w,h);const r=REAL.rock(['#9c968a','#867f73','#aaa294'][seed%3],w*.62,h*.82,w*.62,seed);r.position.set(x,h*.1,z);G.add(r)}

/* ---------- zones ---------- */
function buildZone(z){const [cx,cz]=z.c;if(z.home)return;
  const g=z.ground||['#cdb88f','sand',.3];
  cyl(z.r+.4,z.r+6,1.5,M('#bca67e','sand',{scale:.35}),cx,-.9,cz,64).castShadow=false;
  cyl(z.r+.6,z.r+1.6,.3,M(z.edge||'#cdb88f','sand',{scale:.3,bump:1.3}),cx,-.25,cz,64).castShadow=false;
  cyl(z.r-.6,z.r,.2,M(g[0],g[1],{scale:g[2],bump:1.1}),cx,-.1,cz,64).castShadow=false;
  for(let i=0;i<18;i++){const a=i*.37*TAU/1.9+cx,rr=z.r-1+(i%3)*.4;const r=REAL.rock(['#9c968a','#867f73','#aaa294'][i%3],.3+(i%4)*.12,.2+(i%3)*.08,.3,i+cx|0);r.position.set(cx+Math.cos(a)*rr,-.08,cz+Math.sin(a)*rr);G.add(r)}
  for(const p of z.props||[]){const t=p[0],x=cx+p[1],y0=0,zz=cz+p[2];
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
        const a2=(i+.5)/n*TAU,len=2*r*Math.sin(Math.PI/n);if(i<n-1){const rl=box(len,.1,.08,wm,x+Math.cos(a2)*r,.85,zz+Math.sin(a2)*r);rl.rotation.y=-a2+Math.PI/2;const rl2=rl.clone();rl2.position.y=.45;G.add(rl2)}}}
    else if(t==='dock'){const [,,,w,len]=p;box(w,.3,len,M('#7a6046','wood',{scale:.45,bump:1.3}),x,.15,zz+len/2-2);col(x-w/2,0,zz-2,x+w/2,.3,zz+len-2);
      for(let i=0;i<len;i+=3)for(const s of [-1,1])cyl(.14,.16,2,M('#5a4634','wood'),x+s*(w/2-.1),-.7,zz-2+i,8)}
    else if(t==='lh'){const wm=M('#ece6da','plaster',{scale:.45}),rm=M('#b0473b','plaster',{scale:.45});
      cyl(1.1,1.5,9,wm,x,4.5,zz,20);for(const yy of [2.2,5.2])cyl(1.32,1.38,1,rm,x,yy,zz,20);solid(x,zz,2.4,2.4,10);
      box(4,.4,4,M('#5a5650','metal',{metal:.6,rough:.5}),x,7.9,zz);col(x-2,7.7,zz-2,x+2,8.1,zz+2);
      const top=sph(.6,LM(),x,10.2,zz);top.castShadow=false;cyl(.75,.75,.15,M('#2e2a27','metal'),x,11,zz,16);glowSprite(x,10.2,zz,7,'#ffe2a0');
      for(let i=0;i<7;i++){const a=i*.9+.3,h=1.1*(i+1);const sx=x+Math.cos(a)*4.2,sz=zz+Math.sin(a)*4.2;box(1.4,h,1.4,M('#9a9488','rock',{scale:.6}),sx,h/2,sz);solid(sx,sz,1.4,1.4,h)}}
    else if(t==='wr'){const hm=M('#5a4634','wood',{scale:.4,bump:1.4});const g=new THREE.Group();g.position.set(x,0,zz);g.rotation.y=.5;g.rotation.z=.12;G.add(g);
      box(9,.3,3.4,hm,0,.15,0,g);for(const s of [-1,1]){const sd=box(9,1.8,.25,hm,0,1,s*1.7,g);if(s>0)sd.scale.x=.6,sd.position.x=-1.8}
      for(let i=-3;i<=3;i+=1.5)box(.25,2.4,3.6,hm,i,1.1,0,g);const mast=cyl(.15,.2,5,hm,1,2.5,0,8,g);mast.rotation.z=.5;
      col(x-4,0,zz-2,x+4,.3,zz+2)}
    else if(t==='cv'){const rk=M('#6e6a62','rock',{scale:.7,rough:.95});
      for(const s of [-1,1]){box(1.8,4.2,10,rk,x+s*4.6,2.1,zz-2);solid(x+s*4.6,zz-2,1.8,10,4.2)}
      box(11,1.8,1.8,rk,x,2.1,zz-7.2);solid(x,zz-7.2,11,1.8,4.2);box(11,1.2,10.5,rk,x,4.6,zz-2.2);
      const r=REAL.rock('#6e6a62',4.2,2.2,5,9);r.position.set(x,4.8,zz-2);G.add(r)}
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
  if(m.k==='critter'&&typeof critter==='function')return critter(m.a);
  if(m.k==='bunny'&&typeof makeBunny==='function')return makeBunny();
  if(m.k==='vis'&&typeof makeVisModel==='function')return makeVisModel(m.d).g;
  if(m.k==='pet'||m.k==='vis')return makePetModel(m.d).g;
 }catch(e){}const g=new THREE.Group();sph(.4,M('#c9b9a6','fur'),0,.5,0,g);return g}
function itemModel(m){const g=new THREE.Group();if(!m)return g;
  if(m.pet){try{const r=(typeof makeVisModel==='function'&&/turtle|crab/.test(m.pet.type))?makeVisModel(m.pet):makePetModel(m.pet);return r.g}catch(e){}}
  const c=m.c||'#ccc',s=m.s,mt=M(c,null,{rough:.45});
  if(s==='bell'){sph(.18,M(c,'metal',{metal:.9,rough:.25}),0,.2,0,g);cyl(.04,.04,.12,M('#5a4634','wood'),0,.42,0,6,g)}
  else if(s==='feather'||s==='map'||s==='ticket'){const f=box(s==='feather'?.08:.34,.02,s==='feather'?.5:.26,mt,0,.03,0,g);f.rotation.y=.6}
  else if(s==='acorn'){sph(.12,M(c,'wood'),0,.12,0,g).scale.y=.6}
  else if(s==='frog'){sph(.18,mt,0,.14,0,g).scale.set(1.2,.7,1);for(const x of [-.08,.08])sph(.05,M('#f2e27a'),x,.25,.1,g)}
  else if(s==='firefly'||s==='moth'||s==='butterfly'){const b=sph(.05,s==='firefly'?new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:2}):mt,0,0,0,g);for(const x of [-1,1]){const w=box(.18,.01,.12,M(s==='firefly'?'#ffffff':c,null,{rough:.6,transparent:true,opacity:.8}),x*.1,0,0,g);w.userData.wing=x}}
  else if(s==='lantern'||s==='lights'){const em=new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.2,roughness:.3});
    if(s==='lantern')cyl(.12,.14,.26,em,0,.14,0,10,g);else for(let i=0;i<6;i++)sph(.06,em,-.3+i*.12,.06+Math.sin(i)*.03,0,g)}
  else if(s==='crab'){sph(.16,mt,0,.1,0,g).scale.set(1.3,.6,1);for(const x of [-1,1])sph(.06,mt,x*.24,.12,.1,g)}
  else if(s==='conch'){const k=cyl(.02,.16,.4,M(c,null,{rough:.35}),0,.12,0,10,g);k.rotation.z=1.4}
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
function placeFinds(){for(const it of D.items){const [x,z]=abs(it.z,it.p);const y=it.y||0;const f={it,x,z,y,g:null,gl:null};
  if(!it.spot){f.g=itemModel(it.m);f.g.position.set(x,y,z);G.add(f.g);if(!it.m.pet)f.gl=glowSprite(x,y+.35,z,1.1,'#fff4c0')}
  finds.push(f)}}
const isNight=()=>W.tod<.22||W.tod>.8;
function whenOk(w){if(!w||w==='any')return true;if(w==='night')return isNight();if(w==='day')return !isNight();if(w==='rain')return W.wx==='rain';return true}
function findVisible(f){return !W.book[f.it.id]&&whenOk(f.it.when)}

/* ---------- quests ---------- */
const qAvail=q=>!W.q[q.id]&&!W.done[q.id]&&(q.req||[]).every(r=>W.done[r]);
const qStep=q=>W.q[q.id]?q.steps[W.q[q.id].s]:null;
function active(){return D.quests.filter(q=>W.q[q.id]&&!W.done[q.id])}
function startQuest(q){W.q[q.id]={s:0};W.track=q.id;toast('New quest: '+q.t);S('star');autoAdvance();persist();refreshMarks()}
function advance(q){const st=W.q[q.id];st.s++;if(st.s>=q.steps.length)return finish(q);persist();autoAdvance();refreshMarks()}
function finish(q){delete W.q[q.id];W.done[q.id]=1;const rw=q.rw||{};if(rw.fl)W.fl[rw.fl]=1;
  if(rw.h&&typeof addHearts==='function')addHearts(rw.h,new V3(player.pos.x,player.pos.y+1.6,player.pos.z));
  banner('Quest complete',q.t);S('yay');if(W.track===q.id)W.track=(active()[0]||{}).id||null;syncGates(true);
  const ch=D.quests.filter(x=>x.ch===W.ch);if(ch.every(x=>W.done[x.id])&&!W.chDone[W.ch]){W.chDone[W.ch]=1;const done=D.chapters[W.ch-1];W.ch++;setTimeout(()=>banner('Chapter '+done.n+' complete',done.t+' · more is coming soon'),2600)}
  persist();refreshMarks()}
function autoAdvance(){let moved=true;while(moved){moved=false;for(const q of active()){const s=qStep(q);if(!s)continue;
  if((s.do==='find'&&W.book[s.it])||(s.do==='go'&&W.seen[s.z])||(s.do==='flag'&&W.fl[s.fl])){W.q[q.id].s++;if(W.q[q.id].s>=q.steps.length){finish(q)}moved=true}}}}
function refreshMarks(){for(const o of npcs){const id=o.n.id;let m=null;
  if(D.quests.some(q=>q.giver===id&&qAvail(q)))m=markTexQ;else if(active().some(q=>{const s=qStep(q);return s&&s.do==='talk'&&s.npc===id}))m=markTexE;
  o.mk.visible=!!m;if(m&&o.mk.material.map!==m){o.mk.material.map=m;o.mk.scale.set(.5*m.userData.w/m.userData.h,.5,1);o.mk.material.needsUpdate=true}}}
function target(){const q=QB[W.track]||active()[0];if(!q)return null;const s=qStep(q);if(!s)return null;
  if(s.do==='talk'){const o=npcs.find(o=>o.n.id===s.npc);return o&&{x:o.x,z:o.z,y:o.h+1.4,t:s.t}}
  if(s.do==='find'){const f=finds.find(f=>f.it.id===s.it);return f&&{x:f.x,z:f.z,y:(f.it.minY||f.y)+1.6,t:s.t}}
  if(s.do==='go'){const [x,z]=abs(s.z,ZB[s.z].spawn||[0,0]);return{x,z,y:2,t:s.t}}return{t:s.t}}

/* ---------- dialogue ---------- */
let dlg=null;
function talk(o){const n=o.n;W.met[n.id]=1;o.hop=.5;
  for(const q of active()){const s=qStep(q);if(s&&s.do==='talk'&&s.npc===n.id){return say(n,s.say||['Thanks!'],()=>advance(q))}}
  const q=D.quests.find(q=>q.giver===n.id&&qAvail(q));
  if(q)return say(n,q.start,()=>startQuest(q),'Okay, I will help!');
  const iq=active().find(q=>q.giver===n.id);if(iq){const s=qStep(iq);return say(n,[s?s.t+'?':'Thanks again!'])}
  o.i=((o.i==null?-1:o.i)+1)%n.idle.length;say(n,[n.idle[o.i]])}
function say(n,lines,done,okLabel){const el=$('wDlg');dlg={n,lines,i:0,done,ok:okLabel,typ:0,full:false};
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
  stars.material.opacity=Math.max(0,1-L*1.6)*(1-wxk);const ni=Math.max(0,1-L*1.4);if(lampMat)lampMat.emissiveIntensity=ni*3.2;for(const g of glows)g.material.opacity=ni*.85;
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
  const key=near?near.label:'';if(key!==nearKey){nearKey=key;const b=$('wAct');b.classList.toggle('on',!!near);if(near)b.innerHTML=ICO.hand+'<span>'+esc(near.label)+'</span>'}}
function act(){if(!near||state!=='play')return;audioUnlock();if(near.k==='npc')talk(near.o);else collect(near.f);nearKey='~'}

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
  for(const [k,t] of D.cats){const n=D.items.filter(i=>i.cat===k),g=n.filter(i=>W.book[i.id]).length;h+=`<button data-tab="${k}" class="${k===bookTab?'on':''}">${esc(t)} <small>${g}/${n.length}</small></button>`}
  h+='</div><div class="wgrid">';
  for(const it of D.items.filter(i=>i.cat===bookTab)){const has=W.book[it.id],zn=ZB[it.z],th=itemThumb(it);
    const hint=W.seen[it.z]?zn.name:'A place you have not been';const when=it.when==='night'?ICO.moon:it.when==='rain'?ICO.rain:it.when==='day'?ICO.sun:'';
    h+=`<div class="wcell ${has?'got':''}">${th?`<img src="${th}" alt="">`:`<div class="wsec">${has?'★':'?'}</div>`}<b>${has?esc(it.name):'???'}</b><small>${has?esc(it.d):esc(hint)}</small>${when?`<i>${when}</i>`:''}</div>`}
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
   <p class="wsmall">Tap a place you have been to travel there.</p><div class="wrow"><button class="wbtn" data-w=".33">Wait for morning</button><button class="wbtn" data-w=".74">Wait for evening</button><button class="wbtn" data-w=".9">Wait for night</button></div><button class="s6x" data-x>Close</button>`;
  openO('wMap',h);const el=$('wMap');
  el.querySelectorAll('.wz.seen').forEach(g=>g.onclick=()=>{const z=ZB[g.dataset.z];const [x,zz]=abs(z.id,z.spawn||[0,0]);closeO();player.pos.set(x,.1,zz);player.vel.set(0,0,0);player.cp=player.pos.clone();camYaw=Math.atan2(x-z.c[0],zz-z.c[1]);sparkle(new V3(x,1,zz),'#ffffff');S('star')});
  el.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{closeO();waitUntil(+b.dataset.w)})}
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
  const h=$('hud');const t=document.createElement('div');t.id='wTrack';h.appendChild(t);const a=document.createElement('button');a.id='wAct';h.appendChild(a);
  a.addEventListener('pointerdown',e=>{e.stopPropagation();act()});t.onclick=()=>{if(state==='play')openJournal()};
  const d=document.createElement('div');d.id='wDlg';d.innerHTML='<div class="wdin"><img id="wDlgFace" alt=""><div class="wdtx"><div id="wDlgName"></div><div id="wDlgText"></div></div><button id="wDlgNext">Next</button></div>';document.body.appendChild(d);
  d.addEventListener('pointerdown',e=>{e.stopPropagation();dlgTap()});
  const b=document.createElement('div');b.id='wBan';document.body.appendChild(b);
  addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(dlg&&(e.code==='Space'||e.code==='Enter'||e.code==='KeyE')){e.preventDefault();dlgTap();return}
    if(state!=='play')return;if(e.code==='KeyE')act();else if(e.code==='KeyM')openMap();else if(e.code==='KeyB')openBook();else if(e.code==='KeyJ')openJournal()},true);
  const bm=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,40,8,1,true),new THREE.MeshBasicMaterial({color:'#ffd27a',transparent:true,opacity:.35,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));
  beam=new THREE.Group();beam.add(bm);bm.position.y=20;const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.32),new THREE.MeshBasicMaterial({color:'#ffd27a',fog:false}));gem.name='gem';beam.add(gem);beam.visible=false;scene.add(beam)}
let trackKey='';
function updTrack(t){const tg=target();const ch=D.chapters[Math.min(W.ch,D.chapters.length)-1];
  const wxI=W.wx==='rain'?ICO.rain:isNight()?ICO.moon:ICO.sun;const txt=tg?tg.t:(D.quests.some(qAvail)?'Find a friend with a quest marker (!)':'Explore! Fill your collection book');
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
  updTrack(t);acc+=dt;if(acc>1){acc=0;refreshMarks()}}

/* ---------- boot ---------- */
function init(){loadSave();G=new THREE.Group();G.name='WORLD';scene.add(G);
  for(const z of D.zones)buildZone(z);for(const b of D.bridges)buildBridge(b);placeNPCs();placeFinds();
  setupSky();hud();syncGates(false);weatherRoll();refreshFinds();refreshMarks();ready=true;curZone=W.zone||'home';lastZ=null;
  curZone='home';W.zone='home'}
function reattach(){for(const c of myCols)if(!colliders.includes(c))colliders.push(c)}
function mystery(){return W.mys} /* MYSTERY SLOT: chapter 3 hook. Adam fills this later; state lives in save.world.mys. */
return{init,tick,ground,reattach,mystery,openBook,openMap,openJournal,waitUntil,get W(){return W},D,ZB,npcs,finds,bridges,talk,collect,dlgTap,act,zoneAt,
  get dlg(){return dlg},get near(){return near},startQuest,setWx(w){W.wx=w;W.wxK=W.day*4+((W.tod*4)|0);refreshFinds()}}})();
window.WORLD=WORLD;window.__wev=c=>eval(c); /* test/debug hook (same as __dbg) */
