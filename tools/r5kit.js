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
