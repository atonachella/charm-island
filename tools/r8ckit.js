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
