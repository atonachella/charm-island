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
    put(S2,2);put(P2,0)}regSpin=false}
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
