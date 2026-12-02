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
function stal(x,z,s){const m=M('#7d776c','rock',{scale:.6,rough:.95});for(let i=0;i<5;i++){const h=(.6+hash(i*7+(x|0))*1.6)*s,c=new THREE.Mesh(new THREE.ConeGeometry((.18+hash(i)*.2)*s,h,7),m);c.position.set(x+(hash(i*3)-.5)*1.2*s,h/2,z+(hash(i*5)-.5)*1.2*s);c.castShadow=true;G.add(c)}solid(x,z,1*s,1*s,1.2*s)}
function moss(x,z,r,y){const m=GLOW('#3fd0b0',.55);m.roughness=.9;for(let i=0;i<Math.round(r*7);i++){const a=hash(i*11+(x|0))*TAU,rr=Math.sqrt(hash(i*3))*r;const b=sph(.12+hash(i*7)*.12,m,x+Math.cos(a)*rr,(y||0)+.02,z+Math.sin(a)*rr);b.scale.y=.35;b.castShadow=false}glows.push(glowSprite(x,(y||0)+.4,z,r*2.2,'#5fe0c0'))}
function crys(x,z,s,y,c){const m=GLOW(c||'#9a7ae0',.8);m.transparent=true;m.opacity=.88;m.roughness=.15;for(let i=0;i<6;i++){const h=(.5+hash(i*9+(z|0))*.9)*s,k=new THREE.Mesh(new THREE.OctahedronGeometry(.22*s,0),m);k.scale.y=h/(.22*s)*.5;
  k.position.set(x+(hash(i*4)-.5)*.6*s,(y||0)+h*.45,z+(hash(i*6)-.5)*.6*s);k.rotation.set((hash(i)-.5)*.6,hash(i*2)*3,(hash(i*8)-.5)*.6);k.castShadow=false;G.add(k)}glows.push(glowSprite(x,(y||0)+.6*s,z,2.4*s,c||'#b49aff'))}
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
function pdoor(x,z,w,h,rot,fl){const g=grp(x,z,rot),rk=M('#5e5a54','rock',{scale:.5,rough:.95});const slab=box(w,h,.7,rk,0,h/2,0,g);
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
  else return false;return true}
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
