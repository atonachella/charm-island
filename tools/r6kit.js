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
