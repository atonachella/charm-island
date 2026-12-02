/* ================= STITCH STUDIO (Cay only): crochet your own stuffie ================= */
/* Replaces the old timing-bar crochet. Circle a finger to make stitches (spinner momentum), double-tap
   on increase/decrease rounds, stuff it, sew on parts, decorate, name it. Uses S6 overlays. Offline only. */
const CRO=(()=>{
const X=S6,V3=THREE.Vector3,V2=THREE.Vector2,TAU=Math.PI*2,SPC=4; /* stitches per full circle */
const S=k=>{try{sfx[k]&&sfx[k]()}catch(e){}};
const YN=[['Cream','#e6dcc8'],['Oat','#c9ae86'],['Rust','#b0573b'],['Mustard','#cc9b38'],['Sage','#8ba27f'],['Teal','#3d7c79'],['Slate','#5a6d90'],['Plum','#774d6b'],['Blush','#d39791'],['Charcoal','#3c3b3d']];
const SHINY=[['Speckle','#ece4d2',1],['Glow','#cfeadb',2]];
const PAT=[
 {id:'pebble',t:'Pebble buddy',need:0,s:[6,12,18,24,24,24,24,18,12,6],acc:null,parts:[],tip:'A simple ball. Every amigurumi starts like this: 6 stitches in a magic ring, then increase.'},
 {id:'mush',t:'Mushroom',need:0,s:[6,12,12,12,12,24,30,36,36,30,18,6],acc:5,parts:[],tip:'Stem first, then a big increase round turns it out into the cap. Accent yarn is the cap.'},
 {id:'ghost',t:'Little ghost',need:1,s:[6,12,18,24,30,30,30,30,30,30,30],acc:null,flip:1,open:1,parts:['arms'],tip:'Worked top-down and left open at the bottom so it hangs like a sheet. No stuffing.'},
 {id:'frog',t:'Pond frog',need:2,s:[6,12,18,24,30,30,30,30,24,18,12,6],acc:null,parts:['frogeyes'],tip:'A wide, squat ball. The eye bumps are tiny balls sewn on top.'},
 {id:'octo',t:'Octopus',need:3,s:[6,12,18,24,24,24,24,24,18,12,6],acc:null,parts:['tent'],tip:'Head is a ball. The legs are long chains with a curl, sewn around the bottom. Accent yarn is the legs.'},
 {id:'hare',t:'Field hare',need:4,s:[6,12,18,18,18,18,18,18,12,6],acc:null,parts:['ears'],tip:'A tall egg shape: stop increasing early and work even rounds. Ears are flat ovals folded at the base.'}];
PAT.forEach(p=>{if(!PROJ.find(q=>q.id===p.id))PROJ.push({id:p.id,t:p.t})});
const NAMES=['Pip','Mochi','Biscuit','Juniper','Pebble','Toast','Fennel','Wren','Clove','Basil','Nori','Olive','Sprout','Maple','Tansy','Bean','Cricket','Fig','Plum','Moss'];
function D(){const s=X.D();if(!s.cro)s.cro={list:[],made:{}};const c=s.cro;c.list=c.list||[];c.made=c.made||{};if(c.day!==today()){c.day=today();c.shiny=Math.random()<.2?((Math.random()*2)|0):-1}return c}

/* ---------- three.js stage ---------- */
let R=null,scene,cam,grp,stage=null,ro=null,raf=0,cvs=null;
const texCache={};
function yarnTex(kind){const k='y'+kind;if(texCache[k])return texCache[k];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');
  x.fillStyle='#d8d8d8';x.fillRect(0,0,64,64);x.lineCap='round';
  for(const [ox,sh] of[[0,1],[32,1]]){x.strokeStyle='#8a8a8a';x.lineWidth=10;x.beginPath();x.moveTo(ox+6,6);x.lineTo(ox+16,56);x.lineTo(ox+26,6);x.stroke();
    x.strokeStyle='#ffffff';x.lineWidth=7;x.beginPath();x.moveTo(ox+6,5);x.lineTo(ox+16,54);x.lineTo(ox+26,5);x.stroke();
    x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=1;for(let i=0;i<6;i++){x.beginPath();x.moveTo(ox+5+i*.6,8+i*8);x.lineTo(ox+14,12+i*8);x.stroke();x.beginPath();x.moveTo(ox+27-i*.6,8+i*8);x.lineTo(ox+18,12+i*8);x.stroke()}}
  if(kind===1){const r=S7rng(9);const cols=['#c4553a','#3b7c78','#d3a23a','#6c5a95'];for(let i=0;i<26;i++){x.fillStyle=cols[i%4];x.fillRect(r()*64,r()*64,3,2)}}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;texCache[k]=t;return t}
const matC={};function yarnMat(y,rep){/* y: {c, k:0 plain|1 speckle|2 glow} */rep=Math.max(1,Math.round(rep));const mk=y.c+'|'+(y.k||0)+'|'+rep;if(matC[mk])return matC[mk];const base=yarnTex(y.k===1?1:0).clone();base.needsUpdate=true;base.repeat.set(rep,1);
  const m=new THREE.MeshStandardMaterial({color:y.c,map:base,bumpMap:base,bumpScale:.004,roughness:.95,metalness:0});if(y.k===2){m.emissive=new THREE.Color('#7fe0b5');m.emissiveIntensity=.28}return matC[mk]=m}
const felt=c=>new THREE.MeshStandardMaterial({color:c,roughness:1,metalness:0});
function ensureR(){if(R)return;R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
  scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(32,1,.01,10);cam.position.set(0,.2,1.05);cam.lookAt(0,.12,0);
  scene.add(new THREE.HemisphereLight('#fff6e8','#5a4a3c',1.1));const d=new THREE.DirectionalLight('#fff1dc',1.6);d.position.set(.6,1,.8);scene.add(d);const b=new THREE.DirectionalLight('#b8d4ff',.5);b.position.set(-.8,.3,-.5);scene.add(b);
  const tbl=new THREE.Mesh(new THREE.CircleGeometry(.6,48),new THREE.MeshStandardMaterial({color:'#6f5137',roughness:.8}));tbl.rotation.x=-Math.PI/2;tbl.position.y=-.002;scene.add(tbl);
  const sh=document.createElement('canvas');sh.width=sh.height=64;const sx=sh.getContext('2d'),g=sx.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');sx.fillStyle=g;sx.fillRect(0,0,64,64);
  const shm=new THREE.Mesh(new THREE.PlaneGeometry(.42,.42),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sh),transparent:true,depthWrite:false}));shm.rotation.x=-Math.PI/2;shm.position.y=.001;scene.add(shm);
  grp=new THREE.Group();scene.add(grp);cvs=R.domElement;cvs.className='croCv'}
function size(){if(!stage)return;const r=stage.getBoundingClientRect();if(!r.width)return;R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.setSize(r.width,r.height,false);cvs.style.width=r.width+'px';cvs.style.height=r.height+'px';cam.aspect=r.width/r.height;cam.updateProjectionMatrix()}

/* ---------- body geometry from stitch counts ---------- */
const H=.032,K=.0112;
function prof(p,n,stuff){const pts=[new V2(.0005,0)];let y=0,pr=0;const pf=1+stuff*.08;
  for(let i=0;i<n;i++){const r=p.s[i]*K*pf,dr=r-pr;y+=Math.sqrt(Math.max(H*H*.16,H*H-dr*dr));pts.push(new V2(r,y));pr=r}return pts}
function clear(){while(grp.children.length){const m=grp.children.pop();m.traverse(o=>{if(o.geometry)o.geometry.dispose()})}}
function buildBody(sp,n,frac,stuff,into){const p=PAT.find(q=>q.id===sp.p),g=into||grp,pts=prof(p,Math.min(p.s.length,n+1),stuff);const body=new THREE.Group();body.name='body';
  const ya={c:sp.c1,k:sp.k1||0},yb={c:sp.c2||sp.c1,k:sp.k2||0};
  for(let i=0;i<Math.min(n+(frac>0?1:0),p.s.length);i++){const a=pts[i],b=pts[i+1];if(!b)break;const ph=i<n?TAU:TAU*frac;
    const geo=new THREE.LatheGeometry([a,b],Math.max(12,p.s[i]*2),0,ph);const m=new THREE.Mesh(geo,yarnMat(p.acc!=null&&i>=p.acc?yb:ya,p.s[i]/2));m.userData.round=i;body.add(m)}
  const done=n>=p.s.length;if(done&&!p.open){const top=pts[pts.length-1];const cap=new THREE.Mesh(new THREE.CircleGeometry(Math.max(top.x,.001),16),yarnMat(p.acc!=null?yb:ya,2));cap.rotation.x=-Math.PI/2;cap.position.y=top.y;body.add(cap)}
  if(p.flip){body.rotation.x=Math.PI;body.position.y=pts[pts.length-1].y}
  g.add(body);return{pts,top:pts[pts.length-1].y,body}}
function hgt(sp){const p=PAT.find(q=>q.id===sp.p);return prof(p,p.s.length,1).pop().y}
function maxR(sp){const p=PAT.find(q=>q.id===sp.p);return Math.max(...p.s)*K*1.08}
/* auto-sewn parts */
function parts(sp,g,t=1){const p=PAT.find(q=>q.id===sp.p),h=hgt(sp),R0=maxR(sp),ya={c:sp.c1,k:sp.k1||0},yb={c:sp.c2||sp.c1,k:sp.k2||0},out=[];
  const ball=(r,y)=>new THREE.Mesh(new THREE.SphereGeometry(r,14,10),yarnMat(y,4));
  for(const k of p.parts){
    if(k==='frogeyes')for(const s of[-1,1]){const m=ball(.034,ya);m.position.set(s*R0*.42,h-.012,R0*.32);out.push(m)}
    if(k==='arms')for(const s of[-1,1]){const m=ball(.024,ya);m.scale.set(1,.8,.8);m.position.set(s*(R0+.006),h*.42,0);out.push(m)}
    if(k==='ears')for(const s of[-1,1]){const m=new THREE.Mesh(new THREE.SphereGeometry(.03,12,10),yarnMat(ya,3));m.scale.set(.75,2.6,.4);m.position.set(s*.032,h+.055,0);m.rotation.z=-s*.18;out.push(m)}
    if(k==='tent')for(let i=0;i<8;i++){const a=i/8*TAU+.2,r=R0*.78;const c=new THREE.CatmullRomCurve3([new V3(Math.cos(a)*r,.03,Math.sin(a)*r),new V3(Math.cos(a)*(r+.05),.012,Math.sin(a)*(r+.05)),new V3(Math.cos(a)*(r+.09),.012,Math.sin(a)*(r+.09)),new V3(Math.cos(a+.35)*(r+.1),.03,Math.sin(a+.35)*(r+.1))]);
      out.push(new THREE.Mesh(new THREE.TubeGeometry(c,16,.012,7),yarnMat(yb,6)))}}
  for(const m of out){m.userData.part=1;m.userData.sc=m.scale.clone();m.scale.multiplyScalar(t||.001);g.add(m)}return out}
/* decorations */
const DECO=[['eye','Eyes'],['bigeye','Big eyes'],['cheek','Cheeks'],['smile','Smile'],['spot','Spots'],['star','Star patch']];
function decoMesh(k){const g=new THREE.Group();
  if(k==='eye'||k==='bigeye'){const r=k==='eye'?.014:.022;const e=new THREE.Mesh(new THREE.SphereGeometry(r,16,10,0,TAU,0,Math.PI/2),new THREE.MeshStandardMaterial({color:'#121012',roughness:.12,metalness:.1}));e.rotation.x=Math.PI/2;g.add(e);
    const hl=new THREE.Mesh(new THREE.SphereGeometry(r*.28,8,6),new THREE.MeshBasicMaterial({color:'#ffffff'}));hl.position.set(-r*.35,r*.35,r*.75);g.add(hl)}
  else if(k==='cheek'){const m=new THREE.Mesh(new THREE.CircleGeometry(.016,18),felt('#d98a8a'));m.position.z=.001;g.add(m)}
  else if(k==='smile'){const m=new THREE.Mesh(new THREE.TorusGeometry(.014,.0028,6,14,Math.PI),felt('#2c2224'));m.rotation.z=Math.PI;m.position.z=.002;g.add(m)}
  else if(k==='spot'){const m=new THREE.Mesh(new THREE.CircleGeometry(.024,20),felt('#efe6d4'));m.position.z=.001;g.add(m)}
  else{const sh=new THREE.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.011:.026;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),felt('#d1a33f'));m.position.z=.001;g.add(m)}
  return g}
function placeDeco(d,g){const m=decoMesh(d.k);const p=new V3(...d.p),n=new V3(...d.n);m.position.copy(p).addScaledVector(n,.0015);m.lookAt(p.clone().add(n));m.userData.deco=1;g.add(m);return m}
function buildFull(sp,g){buildBody(sp,PAT.find(q=>q.id===sp.p).s.length,0,1,g);parts(sp,g,1);for(const d of sp.deco||[])placeDeco(d,g)}

/* ---------- screens ---------- */
let st=null; /* {sp,pat,n(stitches done float),round,stage,omega,...} */
let el=null;
function shell(inner,cls=''){el=X.mk('croS','s7full croFull');el.innerHTML=inner;X.openOv('croS');return el}
function open(){audioUnlock();S('tap');stop();const c=D();const made=save.crochets||0;
  const sh=c.shiny>=0?SHINY[c.shiny]:null;const yarns=YN.map(y=>({n:y[0],c:y[1],k:0}));if(sh)yarns.push({n:sh[0],c:sh[1],k:sh[2],shiny:1});
  pick.yarns=yarns;if(pick.a>=yarns.length)pick.a=0;if(pick.b>=yarns.length)pick.b=2;
  const e=shell(`<div class="s7bar"><button class="s7x" data-k="x" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></button>
   <div class="s7lv"><small>Crochet corner</small><b>Stitch Studio</b></div><button class="croMine" data-k="mine">My stuffies <b>${c.list.length}</b></button></div>
   <div class="croPick"><h3>Pick a pattern</h3><div class="croPats">${PAT.map((p,i)=>{const ok=made>=p.need;return `<button class="croPat${i===pick.p?' on':''}${ok?'':' lock'}" data-p="${i}"><canvas width="160" height="160" data-th="${i}"></canvas><b>${p.t}</b><small>${ok?(c.made[p.id]?'Made '+c.made[p.id]:p.s.reduce((a,b)=>a+b,0)+' stitches'):'Make '+p.need+' first'}</small></button>`}).join('')}</div>
   <h3>Main yarn</h3><div class="croYarns" data-y="a">${yarns.map((y,i)=>sw(y,i,pick.a)).join('')}</div>
   ${PAT[pick.p].acc!=null||PAT[pick.p].parts.includes('tent')?`<h3>Accent yarn <small>${PAT[pick.p].id==='mush'?'(cap)':'(legs)'}</small></h3><div class="croYarns" data-y="b">${yarns.map((y,i)=>sw(y,i,pick.b)).join('')}</div>`:''}
   ${sh?`<p class="croShiny">Rare yarn today: <b>${sh[0]}</b>. It won’t be here tomorrow.</p>`:''}
   <p class="croTip">${PAT[pick.p].tip}</p>
   <button class="big" data-k="go">Start crocheting</button></div>`);
  e.querySelectorAll('.croPat').forEach(b=>b.onclick=()=>{const i=+b.dataset.p;if(made<PAT[i].need){S('oops');toast(`Make ${PAT[i].need} stuffie${PAT[i].need>1?'s':''} to unlock`);return}S('tap');pick.p=i;open()});
  e.querySelectorAll('.croYarns button').forEach(b=>b.onclick=()=>{S('tap');pick[b.parentElement.dataset.y]=+b.dataset.i;open()});
  e.querySelector('[data-k="x"]').onclick=()=>{S('tap');close()};e.querySelector('[data-k="mine"]').onclick=()=>{S('tap');mine()};
  e.querySelector('[data-k="go"]').onclick=()=>{S('tap');begin()};
  ensureR();requestAnimationFrame(()=>e.querySelectorAll('[data-th]').forEach(cv=>{const i=+cv.dataset.th;thumb({p:PAT[i].id,c1:yarns[pick.a].c,k1:yarns[pick.a].k,c2:yarns[pick.b].c,k2:yarns[pick.b].k,deco:dflt(PAT[i].id)},cv)}))}
const pick={p:0,a:0,b:2,yarns:[]};
const sw=(y,i,on)=>`<button class="${i===on?'on':''}${y.shiny?' shiny':''}" data-i="${i}" style="--c:${y.c}" aria-label="${y.n}"><i></i><small>${y.n}</small></button>`;
function dflt(id){const h=id==='frog'?.6:.66;return[{k:'eye',p:[-.035,0,0],n:[0,0,1],auto:h},{k:'eye',p:[.035,0,0],n:[0,0,1],auto:h}]}
function thumb(sp,cv){const g=new THREE.Group();buildFull(fixAuto(sp),g);grp.visible=false;scene.add(g);const h=hgt(sp);
  const cp=cam.position.clone(),r=Math.max(h,maxR(sp)*1.6)*1.9;cam.position.set(0,h*.75,r+.12);cam.lookAt(0,h*.42,0);
  R.setPixelRatio(1);R.setSize(cv.width,cv.height,false);R.render(scene,cam);const x=cv.getContext('2d');x.clearRect(0,0,cv.width,cv.height);x.drawImage(R.domElement,0,0,cv.width,cv.height);
  scene.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose()});grp.visible=true;cam.position.copy(cp);size()}
/* default eyes are stored as "auto": snap onto the front of the finished body */
function fixAuto(sp){const out=Object.assign({},sp);out.deco=(sp.deco||[]).map(d=>{if(!d.auto)return d;const h=hgt(sp);const ray=new THREE.Raycaster(new V3(d.p[0],h*d.auto,1),new V3(0,0,-1));
  const g=new THREE.Group();buildBody(sp,PAT.find(q=>q.id===sp.p).s.length,0,1,g);g.updateMatrixWorld(true);const hit=ray.intersectObject(g,true)[0];g.traverse(o=>{if(o.geometry)o.geometry.dispose()});
  return hit?{k:d.k,p:hit.point.toArray(),n:hit.face.normal.clone().transformDirection(hit.object.matrixWorld).toArray()}:null}).filter(Boolean);return out}

/* ---------- crochet phase ---------- */
function begin(){const y=pick.yarns,p=PAT[pick.p];st={pat:p,sp:{p:p.id,c1:y[pick.a].c,k1:y[pick.a].k,c2:y[pick.b].c,k2:y[pick.b].k,shiny:!!(y[pick.a].shiny||((p.acc!=null||p.parts.includes('tent'))&&y[pick.b].shiny)),deco:[]},
    n:0,round:0,stuff:0,omega:0,spin:0,phase:'stitch',wait:null,taps:[],built:-1,lastA:null,drag:false};
  const e=shell(`<div class="s7bar"><button class="s7x" data-k="x" aria-label="Back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></button>
   <div class="s7lv"><small>${p.t}</small><b id="croR">Round 1</b><em id="croRi"></em></div><div class="s7mv"><b id="croN">0</b><small id="croNs">stitches</small></div></div>
   <div class="croBar"><i id="croP"></i></div>
   <div class="s7stage croStage" id="croSt"><div class="croRing" id="croRing"></div><div class="croPrompt" id="croPr"></div><div class="croFoot" id="croFt"></div></div>`);
  stage=e.querySelector('#croSt');ensureR();stage.insertBefore(cvs,stage.firstChild);size();if(ro)ro.disconnect();try{ro=new ResizeObserver(size);ro.observe(stage)}catch(er){}
  clear();cam.position.set(0,.26,.9);
  cvs.onpointerdown=pd;cvs.onpointermove=pm;cvs.onpointerup=cvs.onpointercancel=pu;
  e.querySelector('[data-k="x"]').onclick=()=>{S('tap');if(st&&st.phase!=='done'&&st.n>4){confirmQuit()}else{stop();open()}};
  roundInfo();cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop)}
function confirmQuit(){const pr=el.querySelector('#croPr');pr.innerHTML=`<div class="croQ"><b>Stop this one?</b><span>Your stitches won’t be saved.</span><div><button class="big ghost" data-q="n">Keep going</button><button class="big" data-q="y">Stop</button></div></div>`;pr.classList.add('on','solid');
  pr.querySelector('[data-q="n"]').onclick=()=>{S('tap');pr.classList.remove('on','solid');pr.innerHTML=''};pr.querySelector('[data-q="y"]').onclick=()=>{S('tap');stop();open()}}
const total=p=>p.s.reduce((a,b)=>a+b,0);
const roundStart=(p,r)=>p.s.slice(0,r).reduce((a,b)=>a+b,0);
function roundKind(p,r){if(r===0)return'ring';const a=p.s[r-1],b=p.s[r];return b>a?'inc':b<a?'dec':'even'}
function roundInfo(){if(!el||!st)return;const p=st.pat,r=Math.min(st.round,p.s.length-1),k=roundKind(p,r);
  el.querySelector('#croR').textContent=`Round ${r+1} of ${p.s.length}`;
  el.querySelector('#croRi').textContent=k==='ring'?'Magic ring: 6 single crochet':k==='inc'?`Increase round → ${p.s[r]} stitches`:k==='dec'?`Decrease round → ${p.s[r]} stitches`:`Even round: ${p.s[r]} stitches, no change`;
  const ft=el.querySelector('#croFt');ft.textContent=st.phase==='stitch'?(st.n<1?'Circle your finger around the hook to crochet. Flick it to spin.':''):'';}
function setPrompt(h,solid){const pr=el.querySelector('#croPr');pr.innerHTML=h;pr.classList.toggle('on',!!h);pr.classList.toggle('solid',!!solid)}
function center(){const r=cvs.getBoundingClientRect(),v=new V3(0,(st.phase==='decor'?hgt(st.sp)*.45:Math.min(st.top||.05,.2)),0).project(cam);return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]}
let last=0,hist=[];
function pd(ev){if(!st)return;try{cvs.setPointerCapture(ev.pointerId)}catch(e){}st.drag=true;const c=center();st.lastA=Math.atan2(ev.clientY-c[1],ev.clientX-c[0]);hist=[];st.down=[ev.clientX,ev.clientY,performance.now()];
  if(st.phase==='stitch')st.omega*=.3;
  if(st.phase==='wait'){const t=performance.now();st.taps=st.taps.filter(x=>t-x<450);st.taps.push(t);if(st.taps.length>=2){st.taps=[];doWait()}else{try{blip(660,.06,'triangle',.07)}catch(e){}}}
  if(st.phase==='stuff')stuffTap();
  if(st.phase==='decor'){st.rotA=ev.clientX;st.rot0=st.spin}}
function pm(ev){if(!st||!st.drag)return;
  if(st.phase==='stitch'){const c=center(),a=Math.atan2(ev.clientY-c[1],ev.clientX-c[0]);if(Math.hypot(ev.clientX-c[0],ev.clientY-c[1])<18){st.lastA=a;return}
    let d=a-st.lastA;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;st.lastA=a;const t=performance.now();hist.push([t,d]);while(hist.length&&t-hist[0][0]>120)hist.shift();addTurn(Math.abs(d));st.spin+=d}
  if(st.phase==='decor'&&st.rotA!=null){st.spin=st.rot0+(ev.clientX-st.rotA)*.012}}
function pu(ev){if(!st||!st.drag)return;st.drag=false;
  if(st.phase==='stitch'&&hist.length){const t=performance.now(),s=hist.reduce((a,h)=>a+h[1],0),dt=Math.max(.03,(t-hist[0][0])/1000);st.omega=Math.max(-26,Math.min(26,s/dt))}
  if(st.phase==='decor'&&st.down&&Math.hypot(ev.clientX-st.down[0],ev.clientY-st.down[1])<10&&performance.now()-st.down[2]<400)decoTap(ev);st.rotA=null}
function addTurn(a){if(st.phase!=='stitch')return;const p=st.pat,before=Math.floor(st.n);st.n=Math.min(total(p),st.n+a/(TAU/SPC));const now=Math.floor(st.n);
  if(now>before){const inR=now-roundStart(p,st.round);try{blip(480+(inR%6)*40+st.round*12,.05,'triangle',.05)}catch(e){}}
  const end=roundStart(p,st.round)+p.s[st.round];
  if(st.n>=end-1e-6){st.n=end;st.round++;st.omega=0;S('tap');try{blip(880,.08,'sine',.08)}catch(e){}
    if(st.round>=p.s.length){finishBody();return}
    const k=roundKind(p,st.round);
    if(!p.open&&k==='dec'&&roundKind(p,st.round-1)!=='dec'&&st.stuff<1){st.phase='stuff';st.stuffN=0;setPrompt(`<div class="croBig">Stuff it!</div><span>Tap ${8} times to push fiberfill in before you close it up.</span>`);roundInfo();return}
    if(k==='inc'||k==='dec'){st.phase='wait';st.wait=k;setPrompt(`<div class="croBig">${k==='inc'?'Increase':'Decrease'}</div><span>${k==='inc'?'Double-tap to work 2 stitches into one stitch.':'Double-tap to crochet 2 stitches together.'}</span>`)}
    roundInfo()}}
function doWait(){S('yay');st.phase='stitch';setPrompt('');roundInfo()}
function stuffTap(){st.stuffN++;st.stuff=Math.min(1,st.stuffN/8);st.built=-1;try{blip(300+st.stuffN*30,.1,'sine',.08)}catch(e){}
  puffs(3);if(st.stuffN>=8){st.phase='stitch';setPrompt('');const k=roundKind(st.pat,st.round);if(k==='dec'){st.phase='wait';st.wait='dec';setPrompt(`<div class="croBig">Decrease</div><span>Double-tap to crochet 2 stitches together.</span>`)}roundInfo()}}
let fluff=[];const HM=[new THREE.MeshStandardMaterial({color:'#b9bcc2',metalness:.85,roughness:.28}),new THREE.MeshStandardMaterial({color:'#b06a4a',roughness:.6})];function puffs(n){for(let i=0;i<n;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.012+Math.random()*.01,8,6),new THREE.MeshStandardMaterial({color:'#f4f1ea',roughness:1}));m.position.set((Math.random()-.5)*.06,(st.top||.1)+.04,(Math.random()-.5)*.06);m.userData.v=new V3((Math.random()-.5)*.1,.3,(Math.random()-.5)*.1);m.userData.t=0;scene.add(m);fluff.push(m)}}
function finishBody(){const p=st.pat;st.phase='sew';setPrompt('');st.sewT=0;st.built=-1;rebuild();st.partsM=parts(st.sp,grp,.001);
  el.querySelector('#croRi').textContent=p.parts.length?'Sewing on the parts…':'Closing it up…';el.querySelector('#croFt').textContent='';S('yay')}
function rebuild(){clear();const p=st.pat;const inR=st.round<p.s.length?(st.n-roundStart(p,st.round))/p.s[st.round]:0;const b=buildBody(st.sp,st.round,inR,st.stuff);st.top=b.top;st.built=Math.floor(st.n*2)+st.stuff*1000+st.round*1e5;
  /* hook + yarn tail at the working stitch */
  if(st.phase==='stitch'||st.phase==='wait'||st.phase==='stuff'){const i=Math.min(st.round,p.s.length-1),a=b.pts[i],bb=b.pts[i+1]||a,ang=TAU*inR;
    const pos=new V3(Math.sin(ang)*bb.x,bb.y,Math.cos(ang)*bb.x);if(p.flip){pos.y=b.top-pos.y;pos.x*=1;pos.z*=-1}
    const hk=new THREE.Group();const sh=new THREE.Mesh(new THREE.CylinderGeometry(.0045,.0045,.16,10),HM[0]);sh.position.y=.08;hk.add(sh);
    const hd=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.07,12),HM[1]);hd.position.y=.14;hk.add(hd);
    hk.position.copy(pos);hk.lookAt(pos.clone().multiplyScalar(2).setY(pos.y+.25));hk.rotateX(Math.PI/2);hk.rotation.z+=.2;grp.add(hk);
    const tail=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([pos,pos.clone().add(new V3(pos.x*.8,.05,pos.z*.8)),new V3(pos.x*3,.18,pos.z*3+.05),new V3(.25,.3,-.2)]),20,.004,6),yarnMat({c:p.acc!=null&&i>=p.acc?st.sp.c2:st.sp.c1,k:0},30));grp.add(tail)}}
function loop(now){if(!st){raf=0;return}const dt=Math.min(.05,(now-last)/1000);last=now;
  if(st.phase==='stitch'&&!st.drag&&Math.abs(st.omega)>.2){const d=st.omega*dt;st.spin+=d;addTurn(Math.abs(d));st.omega*=Math.exp(-1.8*dt)}
  if(st.phase!=='decor')grp.rotation.y=st.spin*.5;else grp.rotation.y+=(st.spin-grp.rotation.y)*.25;
  if(st.phase==='sew'){st.sewT+=dt;const t=Math.min(1,st.sewT/1.1),e=1-Math.pow(1-t,3);for(const m of st.partsM||[])m.scale.copy(m.userData.sc).multiplyScalar(Math.max(.001,e));
    if(st.sewT>1.4){startDecor()}}
  if(st.built!==Math.floor(st.n*2)+st.stuff*1000+st.round*1e5&&(st.phase==='stitch'||st.phase==='wait'||st.phase==='stuff'))rebuild();
  for(let i=fluff.length-1;i>=0;i--){const m=fluff[i];m.userData.t+=dt;m.position.addScaledVector(m.userData.v,dt);m.userData.v.y-=1.2*dt;m.scale.setScalar(Math.max(.01,1-m.userData.t*1.4));if(m.userData.t>.7){scene.remove(m);m.geometry.dispose();fluff.splice(i,1)}}
  if(el){const p=st.pat,n=Math.floor(st.n);const ne=el.querySelector('#croN');if(ne&&ne.textContent!=String(n))ne.textContent=n;const pb=el.querySelector('#croP');if(pb)pb.style.width=(st.n/total(p)*100)+'%'}
  /* frame the work */
  const h=st.phase==='decor'||st.phase==='sew'||st.phase==='done'?hgt(st.sp):Math.max(.08,st.top||.05),r=Math.max(h*1.05,maxR(st.sp)*1.7)+.18;
  cam.position.lerp(new V3(0,h*.62+.06,r+.15),.06);cam.lookAt(0,h*.42,0);R.render(scene,cam);raf=requestAnimationFrame(loop)}

/* ---------- parts done -> decorate ---------- */
function startDecor(){st.phase='decor';st.spin=0;grp.rotation.y=0;const p=st.pat;for(const m of st.partsM||[])m.scale.copy(m.userData.sc);
  st.tool='eye';st.decoM=[];
  el.querySelector('#croR').textContent='Decorate';el.querySelector('#croRi').textContent='Pick a piece, then tap your stuffie to sew it on. Drag to turn it.';
  el.querySelector('.croBar').style.visibility='hidden';el.querySelector('.s7mv').style.visibility='hidden';
  const ft=el.querySelector('#croFt');ft.className='croTools';ft.innerHTML=DECO.map(d=>`<button data-t="${d[0]}" class="${d[0]===st.tool?'on':''}"><canvas width="96" height="96" data-dc="${d[0]}"></canvas><small>${d[1]}</small></button>`).join('')+'<button data-t="undo" class="u"><small>Undo</small></button><button data-t="done" class="d"><small>Done</small></button>';
  ft.querySelectorAll('button').forEach(b=>b.onclick=()=>{const t=b.dataset.t;S('tap');if(t==='undo'){const m=st.decoM.pop();if(m){grp.remove(m);st.sp.deco.pop()}return}if(t==='done')return nameIt();st.tool=t;ft.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))});
  /* little previews of each decoration */
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight('#fff','#888',1.4));const dl=new THREE.DirectionalLight('#fff',1.2);dl.position.set(.3,.5,1);sc.add(dl);const cm=new THREE.PerspectiveCamera(30,1,.01,2);cm.position.set(0,0,.2);
  const bg=new THREE.Mesh(new THREE.CircleGeometry(.04,24),yarnMat({c:st.sp.c1,k:0},2));sc.add(bg);
  ft.querySelectorAll('[data-dc]').forEach(cv=>{const m=decoMesh(cv.dataset.dc);m.position.z=.001;sc.add(m);R.setPixelRatio(1);R.setSize(96,96,false);R.render(sc,cm);cv.getContext('2d').drawImage(R.domElement,0,0,96,96);sc.remove(m)});size()}
function decoTap(ev){if(st.sp.deco.length>=24){toast('That’s plenty of decorations');return}const r=cvs.getBoundingClientRect(),m=new V2((ev.clientX-r.left)/r.width*2-1,-(ev.clientY-r.top)/r.height*2+1);
  const rc=new THREE.Raycaster();rc.setFromCamera(m,cam);const hit=rc.intersectObjects(grp.children,true).find(h=>!h.object.parent.userData.deco&&!h.object.userData.deco);if(!hit){S('oops');return}
  grp.updateMatrixWorld(true);const inv=grp.matrixWorld.clone().invert();const p=hit.point.clone().applyMatrix4(inv),n=hit.face.normal.clone().transformDirection(hit.object.matrixWorld).transformDirection(inv);
  const tools=st.tool==='eye'||st.tool==='bigeye'||st.tool==='cheek'?2:1;const ds=[{k:st.tool,p:p.toArray(),n:n.toArray()}];
  if(tools===2&&Math.abs(p.x)>.008){/* mirror pair for eyes and cheeks */const q=p.clone();q.x=-q.x;const nn=n.clone();nn.x=-nn.x;ds.push({k:st.tool,p:q.toArray(),n:nn.toArray()})}
  for(const d of ds){st.sp.deco.push(d);st.decoM.push(placeDeco(d,grp))}try{blip(720,.07,'triangle',.08);blip(960,.08,'triangle',.06,0,.05)}catch(e){}}
function nameIt(){st.phase='done';const sugg=[...NAMES].sort(()=>Math.random()-.5).slice(0,4);
  setPrompt(`<div class="croQ"><b>Name your ${st.pat.t.toLowerCase()}</b><input id="croNm" maxlength="14" placeholder="Name" autocomplete="off"><div class="croSug">${sugg.map(n=>`<button data-n="${n}">${n}</button>`).join('')}</div><div><button class="big" data-q="ok">Finish</button></div></div>`,true);
  el.querySelector('#croFt').style.visibility='hidden';const inp=el.querySelector('#croNm');
  el.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{S('tap');inp.value=b.dataset.n});
  el.querySelector('[data-q="ok"]').onclick=()=>{const nm=(inp.value||'').replace(/[^\p{L}\p{N} '\-]/gu,'').trim().slice(0,14)||sugg[0];save1(nm)}}
function save1(nm){const c=D(),p=st.pat,first=!c.made[p.id];st.sp.name=nm;st.sp.d=today();c.list.unshift(st.sp);if(c.list.length>40)c.list.length=40;c.made[p.id]=(c.made[p.id]||0)+1;
  save.crochets=(save.crochets||0)+1;save.made.push({p:p.id,c:st.sp.c1});const rw=first?8:4;persist();
  setPrompt(`<div class="croQ"><b>${nm} is done!</b><span>${st.sp.shiny?'Made with rare yarn. ':''}+${rw} shells${first?' (first '+p.t.toLowerCase()+')':''}. ${nm} is on your shelf, and you can give one to a friend on the island.</span><div><button class="big ghost" data-q="mine">My stuffies</button><button class="big" data-q="more">Make another</button></div></div>`,true);
  S('yay');addHearts(rw,null);goalTick('crochet');
  el.querySelector('[data-q="mine"]').onclick=()=>{S('tap');stop();mine()};el.querySelector('[data-q="more"]').onclick=()=>{S('tap');stop();open()}}
function stop(){cancelAnimationFrame(raf);raf=0;st=null;if(ro){ro.disconnect();ro=null}for(const m of fluff)scene&&scene.remove(m);fluff=[];if(grp)clear()}
function close(){stop();X.closeOv()}

/* ---------- shelf ---------- */
function mine(){const c=D();const e=shell(`<div class="s7bar"><button class="s7x" data-k="x" aria-label="Back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></button>
  <div class="s7lv"><small>Stitch Studio</small><b>My stuffies</b></div><div class="s7mv"><b>${c.list.length}</b><small>made</small></div></div>
  <div class="croShelf">${c.list.length?c.list.map((s,i)=>`<div class="croItem${s.shiny?' shiny':''}"><canvas width="200" height="200" data-i="${i}"></canvas><b>${s.name}</b><small>${PAT.find(p=>p.id===s.p).t}${s.shiny?' · rare yarn':''}</small></div>`).join(''):'<p class="croEmpty">Nothing on the shelf yet. Crochet your first stuffie!</p>'}</div>`);
  e.querySelector('[data-k="x"]').onclick=()=>{S('tap');open()};ensureR();let k=0;const cvsL=[...e.querySelectorAll('[data-i]')];
  const step=()=>{if(k>=cvsL.length)return;const cv=cvsL[k++];thumb(c.list[+cv.dataset.i],cv);requestAnimationFrame(step)};requestAnimationFrame(step)}

/* hook into the game: the Crochet Corner opens the studio */
openCrochet=open;
return{open,mine,PAT,get st(){return st},addTurn:a=>addTurn(a),tap:()=>{if(!st)return;if(st.phase==='wait')doWait();else if(st.phase==='stuff')stuffTap()},decoAt:(x,y)=>decoTap({clientX:x,clientY:y}),done:()=>nameIt(),D,stop}})();
window.__cro=CRO;
