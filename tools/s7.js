/* ================= S7: PUZZLE MAPS (connect-the-dots, Two Dots style) ================= */
/* Needs S6 (hub, codes, overlays) and the S7 engine (S7L, S7eng) above. Nothing touches the network. */
const S7=(()=>{
const X=S6,C=S6CFG,G=C.game==='purrch'?0:1,NL=S7L.length,W1=12,W2NEED=18;
const S=k=>{try{sfx[k]&&sfx[k]()}catch(e){}};
const tone=(n,v=.07)=>{try{blip(520*Math.pow(2,Math.min(n,14)/12),.09,'triangle',v)}catch(e){}};
const SK=G===0?{
  title:'Print Bed Puzzles',worlds:['The Workshop','Night Shift'],
  cols:[['terracotta','#c4694a'],['sage','#7c9f84'],['mustard','#d0a23c'],['lilac','#9481b5'],['denim','#56769f']],
  drop:'plush',drops:'plushies',crust:'fur',crusts:'fur tufts',rock:'box',rocks:'boxes',
  how:['Drag across touching prints of the same color.','Make a square to clear every print of that color.','Fur under a print gets cleaned when you clear it.','Get plushies to the bottom. Clearing next to one knocks it down.','Clear prints next to a box to open it. Some boxes are taped twice.']
}:{
  title:'Bead Tray Puzzles',worlds:['Low Tide','The Reef'],
  cols:[['teal','#3b8a86'],['coral','#d2714d'],['sand','#d8bb78'],['dusk','#7767a8'],['moss','#6c9354']],
  drop:'pearl',drops:'pearls',crust:'sand',crusts:'sand',rock:'coral rock',rocks:'coral rocks',
  how:['Drag across touching beads of the same color.','Make a square to clear every bead of that color.','Sand under a bead washes off when you clear it.','Get pearls to the bottom. Clearing next to one knocks it down.','Clear beads next to coral rock to break it. Some rocks take two hits.']};
const TEACH={0:0,1:1,3:2,4:3,12:4};

/* ---------- save ---------- */
function P(){const s=X.D();if(!s.pz||typeof s.pz!=='object')s.pz={st:[],best:[],ch:[]};const p=s.pz;p.st=p.st||[];p.best=p.best||[];p.ch=p.ch||[];
  if(p.day!==today()){p.day=today();p.rw=0;p.chrw=0}return p}
const total=()=>P().st.reduce((a,b)=>a+(b||0),0);
function open(i){const p=P();if(i===0)return true;if(i===W1)return (p.st[W1-1]||0)>0&&total()>=W2NEED;return (p.st[i-1]||0)>0}
const nextLv=()=>{for(let i=0;i<NL;i++)if(!(P().st[i]>0))return open(i)?i:-1;return -1};
C.tasks.push({k:'dots',n:3,t:'Win 3 puzzle levels'});

/* ---------- art ---------- */
const PZI='<svg class="s6i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6h6v6h6" stroke-width="3" opacity=".45"/><circle cx="6" cy="6" r="2.4" fill="currentColor"/><circle cx="12" cy="6" r="2.4" fill="currentColor"/><circle cx="12" cy="12" r="2.4" fill="currentColor"/><circle cx="18" cy="12" r="2.4" fill="currentColor"/><circle cx="6" cy="18" r="2.4"/><circle cx="18" cy="18" r="2.4"/></svg>';
const STAR='<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/></svg>';
const shade=(hex,f)=>{const n=parseInt(hex.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;const t=f<0?0:255,p=Math.abs(f);r=Math.round((t-r)*p+r);g=Math.round((t-g)*p+g);b=Math.round((t-b)*p+b);return`rgb(${r},${g},${b})`};
const MP=G===0?['Cat','Fish','Star','Heart','Paw'].map(n=>{const m=X.MOLD.find(m=>m[0]===n)[1];
  const d=(m.match(/d="([^"]+)"/g)||[]).map(d=>d.slice(3,-1));for(const c of m.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g)){const[x,y,r]=[+c[1],+c[2],+c[3]];d.push(`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`)}
  return new Path2D(d.join(' '))}):null;
function beadPath(k){const p=new Path2D();switch(k){
  case 0:p.arc(0,0,.37,0,7);break;
  case 1:p.roundRect(-.33,-.33,.66,.66,.13);break;
  case 2:p.moveTo(0,.36);p.bezierCurveTo(-.5,.02,-.36,-.42,0,-.18);p.bezierCurveTo(.36,-.42,.5,.02,0,.36);break;
  case 3:for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?.2:.41;i?p.lineTo(Math.cos(a)*r,Math.sin(a)*r):p.moveTo(Math.cos(a)*r,Math.sin(a)*r)}p.closePath();break;
  default:for(let i=0;i<6;i++){const a=i*Math.PI/3;p.moveTo(Math.cos(a)*.2+.17,Math.sin(a)*.2);p.arc(Math.cos(a)*.2,Math.sin(a)*.2,.17,0,7)}p.arc(0,0,.2,0,7)}return p}
function drawPiece(x,c,sz){const col=SK.cols[c][1];x.save();x.translate(sz/2,sz/2);
  if(G===1){const s=sz;x.scale(s,s);const pa=beadPath(c);x.lineJoin='round';
    x.save();x.translate(.02,.06);x.fillStyle='rgba(0,0,0,.28)';x.filter=`blur(${Math.max(1,sz*.03)}px)`;x.fill(pa);x.restore();
    x.fillStyle=col;x.fill(pa);if(c===3){x.strokeStyle=col;x.lineWidth=.07;x.stroke(pa)}
    x.save();x.clip(pa);let g=x.createRadialGradient(-.16,-.2,.02,-.05,-.05,.5);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.45,'rgba(255,255,255,.06)');g.addColorStop(1,'rgba(0,0,0,.28)');x.fillStyle=g;x.fillRect(-.5,-.5,1,1);
    g=x.createRadialGradient(.12,.16,.05,0,0,.5);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.22)');x.fillStyle=g;x.fillRect(-.5,-.5,1,1);x.restore();
    x.beginPath();x.arc(0,0,.085,0,7);x.fillStyle='rgba(12,10,9,.62)';x.fill();x.beginPath();x.arc(.012,.018,.085,.2,2.2);x.strokeStyle='rgba(255,255,255,.3)';x.lineWidth=.018;x.stroke();
    x.beginPath();x.ellipse(-.15,-.19,.075,.04,-.6,0,7);x.fillStyle='rgba(255,255,255,.75)';x.fill()}
  else{const k=sz/64*.86;x.translate(-32*k,-34*k);x.scale(k,k);const pa=MP[c];
    x.save();x.translate(0,4);x.fillStyle='rgba(0,0,0,.3)';x.filter=`blur(${Math.max(1,sz*.03)}px)`;x.fill(pa);x.restore();
    for(let d=4;d>0;d--){x.save();x.translate(0,d);x.fillStyle=shade(col,-.36);x.fill(pa);x.restore()}
    x.fillStyle=col;x.fill(pa);x.save();x.clip(pa);for(let y=0;y<64;y+=2.6){x.fillStyle=y%5.2<2.6?'rgba(0,0,0,.075)':'rgba(255,255,255,.05)';x.fillRect(0,y,64,1.1)}
    const g=x.createLinearGradient(0,6,0,58);g.addColorStop(0,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(0,0,0,.16)');x.fillStyle=g;x.fillRect(0,0,64,64);x.restore();
    x.strokeStyle='rgba(255,255,255,.22)';x.lineWidth=1.2;x.save();x.translate(0,-.6);x.stroke(pa);x.restore()}
  x.restore()}
function drawDrop(x,sz){x.save();x.translate(sz/2,sz/2);x.scale(sz,sz);
  if(G===1){x.save();x.translate(.02,.07);x.fillStyle='rgba(0,0,0,.3)';x.filter=`blur(${Math.max(1,sz*.03)}px)`;x.beginPath();x.arc(0,0,.34,0,7);x.fill();x.restore();
    let g=x.createRadialGradient(-.12,-.15,.02,0,0,.36);g.addColorStop(0,'#fffdf8');g.addColorStop(.5,'#ece3da');g.addColorStop(.85,'#cfc3c4');g.addColorStop(1,'#a99ea6');x.fillStyle=g;x.beginPath();x.arc(0,0,.34,0,7);x.fill();
    g=x.createLinearGradient(-.3,.3,.3,-.1);g.addColorStop(0,'rgba(170,200,230,.28)');g.addColorStop(.5,'rgba(255,200,215,.16)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fill();
    x.beginPath();x.ellipse(-.12,-.15,.08,.045,-.6,0,7);x.fillStyle='rgba(255,255,255,.95)';x.fill()}
  else{const fur='#b79473';x.save();x.translate(.02,.07);x.fillStyle='rgba(0,0,0,.3)';x.filter=`blur(${Math.max(1,sz*.03)}px)`;x.beginPath();x.arc(0,.02,.33,0,7);x.fill();x.restore();
    for(const s of[-1,1]){x.beginPath();x.arc(s*.24,-.24,.12,0,7);x.fillStyle=shade(fur,-.12);x.fill();x.beginPath();x.arc(s*.24,-.24,.06,0,7);x.fillStyle='#d9bfa6';x.fill()}
    let g=x.createRadialGradient(-.1,-.12,.03,0,0,.34);g.addColorStop(0,shade(fur,.22));g.addColorStop(1,shade(fur,-.18));x.fillStyle=g;x.beginPath();x.arc(0,.02,.31,0,7);x.fill();
    x.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<60;i++){const a=i*2.4,r=.29*Math.sqrt((i*37%60)/60);x.fillRect(Math.cos(a)*r,.02+Math.sin(a)*r,.012,.012)}
    x.beginPath();x.ellipse(0,.11,.13,.095,0,0,7);x.fillStyle='#dcc5ad';x.fill();x.fillStyle='#2b2320';for(const s of[-1,1]){x.beginPath();x.arc(s*.11,-.03,.028,0,7);x.fill()}
    x.beginPath();x.ellipse(0,.08,.035,.025,0,0,7);x.fill();x.strokeStyle='rgba(60,40,30,.5)';x.lineWidth=.012;x.setLineDash([.025,.02]);x.beginPath();x.moveTo(0,-.29);x.lineTo(0,-.12);x.stroke()}
  x.restore()}
function drawRock(x,sz,hp,seed){x.save();x.translate(sz/2,sz/2);x.scale(sz,sz);const r=S7rng(seed);
  if(G===1){const pa=new Path2D();const n=11;for(let i=0;i<n;i++){const a=i/n*6.283,rr=.36+r()*.07;i?pa.lineTo(Math.cos(a)*rr,Math.sin(a)*rr*.92):pa.moveTo(rr,0)}pa.closePath();
    x.save();x.translate(.02,.06);x.fillStyle='rgba(0,0,0,.35)';x.filter=`blur(${Math.max(1,sz*.03)}px)`;x.fill(pa);x.restore();
    const base=hp>1?'#8c7a77':'#b59f98';let g=x.createRadialGradient(-.12,-.15,.04,0,0,.45);g.addColorStop(0,shade(base,.25));g.addColorStop(1,shade(base,-.3));x.fillStyle=g;x.fill(pa);
    x.save();x.clip(pa);for(let i=0;i<26;i++){x.beginPath();x.arc((r()-.5)*.7,(r()-.5)*.7,.012+r()*.03,0,7);x.fillStyle=`rgba(40,25,25,${.25+r()*.25})`;x.fill()}x.restore();
    if(hp>1){x.strokeStyle='rgba(255,240,235,.35)';x.lineWidth=.025;x.stroke(pa)}}
  else{x.save();x.translate(.02,.06);x.fillStyle='rgba(0,0,0,.35)';x.filter=`blur(${Math.max(1,sz*.03)}px)`;x.fillRect(-.38,-.36,.76,.74);x.restore();
    let g=x.createLinearGradient(0,-.38,0,.38);g.addColorStop(0,'#c99c69');g.addColorStop(1,'#9c7246');x.fillStyle=g;x.beginPath();x.roundRect(-.38,-.38,.76,.76,.04);x.fill();
    x.strokeStyle='rgba(70,45,20,.35)';x.lineWidth=.015;x.beginPath();x.moveTo(-.38,-.05);x.lineTo(.38,-.05);x.stroke();
    x.fillStyle='rgba(236,226,200,.72)';x.fillRect(-.075,-.38,.15,.76);if(hp>1)x.fillRect(-.38,-.12,.76,.14);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(-.38,-.38,.76,.03)}
  x.restore()}
function drawCrust(x,sz){x.save();x.translate(sz/2,sz/2);x.scale(sz,sz);const r=S7rng(7);
  if(G===1){x.fillStyle='rgba(214,190,140,.92)';x.beginPath();x.roundRect(-.47,-.47,.94,.94,.12);x.fill();for(let i=0;i<120;i++){x.fillStyle=`rgba(${r()<.5?'120,95,60':'255,245,220'},${.2+r()*.3})`;x.fillRect((r()-.5)*.9,(r()-.5)*.9,.014,.014)}}
  else{x.lineCap='round';for(let i=0;i<70;i++){const a=r()*6.283,d=r()*.3,l=.05+r()*.07;x.strokeStyle=`rgba(${r()<.5?'215,208,196':'165,156,146'},${.35+r()*.3})`;x.lineWidth=.012+r()*.012;x.beginPath();x.moveTo(Math.cos(a)*d,Math.sin(a)*d);x.quadraticCurveTo(Math.cos(a)*(d+l*.6)+.03,Math.sin(a)*(d+l*.6),Math.cos(a)*(d+l),Math.sin(a)*(d+l));x.stroke()}}
  x.restore()}
const spr={};let sprSz=0;
function sprite(key,sz,fn){if(sz!==sprSz){for(const k in spr)delete spr[k];sprSz=sz}if(!spr[key]){const c=document.createElement('canvas');c.width=c.height=Math.ceil(sz);fn(c.getContext('2d'),sz);spr[key]=c}return spr[key]}
function goalIcon(q,sz=40){const c=document.createElement('canvas');c.width=c.height=sz*2;const x=c.getContext('2d');
  if(q.t==='col')drawPiece(x,q.c,sz*2);else if(q.t==='drop')drawDrop(x,sz*2);else if(q.t==='rock')drawRock(x,sz*2,1,3);else drawCrust(x,sz*2);c.className='s7gi';return c}

/* ---------- hub row + map ---------- */
function hubRow(){const t=total(),n=nextLv();return `<button class="s6row" data-go="pz">${PZI}<span><b>${SK.title}</b><small>${n<0&&t>=NL*3?'Every star found!':`${t} of ${NL*3} stars`}${P().ch.length?' · '+P().ch.length+' challenge'+(P().ch.length>1?'s':''):''}</small></span></button>`}
function node(i){const st=P().st[i]||0,ok=open(i),cur=ok&&!st;
  return `<button class="s7n${ok?'':' lock'}${cur?' cur':''}${st?' done':''}" data-l="${i}" style="left:${50+Math.sin(i*1.05)*30}%;top:${30+(i%W1)*84}px" ${ok?'':'aria-disabled="true"'}>
   <b>${ok?i+1:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="11" width="12" height="9" rx="2"/><path d="M9 11V8a3 3 0 0 1 6 0v3"/></svg>'}</b>
   <span class="s7ns">${[0,1,2].map(k=>`<i class="${k<st?'on':''}">${STAR}</i>`).join('')}</span></button>`}
function world(w){const a=w*W1,b=a+W1,ok=w===0||open(W1),H=60+W1*84-30;
  const pts=[];for(let i=a;i<b;i++)pts.push(`${50+Math.sin(i*1.05)*30},${30+(i%W1)*84+30}`);
  return `<div class="s7w w${w}${ok?'':' locked'}"><div class="s7wb"><b>World ${w+1}</b><span>${SK.worlds[w]}</span>${ok?'':`<small>Clear level 12 and earn ${W2NEED} stars to open</small>`}</div>
   <div class="s7path" style="height:${H}px"><svg viewBox="0 0 100 ${H}" preserveAspectRatio="none"><polyline points="${pts.join(' ')}" vector-effect="non-scaling-stroke"/></svg>${Array.from({length:W1},(_,k)=>node(a+k)).join('')}</div></div>`}
function map(){const p=P(),el=X.mk('s7map','s7m');const t=total();
  el.innerHTML=`<div class="card s6card s7mc"><div class="s7head"><h2>${SK.title}</h2><div class="s7tot">${STAR}<b>${t}</b>/${NL*3}</div></div>
   ${p.ch.length?`<div class="s7ch"><b>Challenges from your sister</b>${p.ch.map((c,k)=>`<button data-c="${k}"><span>Level ${c.l+1}</span><small>Beat ${c.m} move${c.m===1?'':'s'} left</small></button>`).join('')}</div>`:''}
   <div class="s7scroll">${world(0)}${world(1)}</div>
   <div class="crow2"><button class="big ghost" data-k="how">How to play</button><button class="big" data-k="back">Back</button></div></div>`;
  el.querySelectorAll('.s7n').forEach(b=>b.onclick=()=>{const i=+b.dataset.l;if(!open(i)){S('oops');toast(i>=W1&&!open(W1)?`World 2 opens at ${W2NEED} stars`:'Clear the level before this one first');return}S('tap');start(i,null)});
  el.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{S('tap');const c=p.ch[+b.dataset.c];start(c.l,c)});
  el.querySelector('[data-k="back"]').onclick=()=>{S('tap');X.hub()};el.querySelector('[data-k="how"]').onclick=()=>{S('tap');how(map)};
  X.openOv('s7map');const c=el.querySelector('.s7n.cur')||el.querySelector('.s7n.done:last-of-type');if(c)setTimeout(()=>{try{c.scrollIntoView({block:'center'})}catch(e){}},30)}
function how(back){const el=X.mk('s7how','s7m');el.innerHTML=`<div class="card s6card"><h2>How to play</h2><ol class="s7howl">${SK.how.map(t=>`<li>${t}</li>`).join('')}</ol>
  <p class="small">Every level has a set number of moves. Finish with moves to spare for more stars. No lives, no waiting. Retry as much as you want.</p><button class="big" data-k="ok">Got it</button></div>`;
  el.querySelector('[data-k="ok"]').onclick=()=>{S('tap');back()};X.openOv('s7how')}

/* ---------- play ---------- */
let ro=null,E=null,L=-1,CH=null,el=null,cv=null,cx=null,dpr=1,cs=60,ox=0,oy=0,disp=new Map(),fx=[],path=[],loop=false,drag=false,finger=null,raf=0,ended=false,last=0,loopT=0,bgC=null,hint=0,idle=0;
function start(i,ch){L=i;CH=ch;E=S7eng(i);ended=false;path=[];loop=false;drag=false;fx=[];disp.clear();idle=0;
  el=X.mk('s7play','s7full');
  el.innerHTML=`<div class="s7bar"><button class="s7x" data-k="x" aria-label="Back to map"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></button>
   <div class="s7lv"><small>${SK.worlds[i<W1?0:1]}</small><b>Level ${i+1}</b>${ch?`<em>Challenge: beat ${ch.m} left</em>`:''}</div>
   <div class="s7mv"><b id="s7mv">${E.moves}</b><small>moves</small></div></div>
   <div class="s7goals" id="s7goals"></div><div class="s7stage"><canvas id="s7cv"></canvas><div class="s7tip" id="s7tip"></div><div class="s7end" id="s7end"></div></div>`;
  cv=el.querySelector('#s7cv');cx=cv.getContext('2d');
  el.querySelector('[data-k="x"]').onclick=()=>{S('tap');stop();map()};
  cv.addEventListener('pointerdown',pd);cv.addEventListener('pointermove',pm);cv.addEventListener('pointerup',pu);cv.addEventListener('pointercancel',pu);cv.addEventListener('lostpointercapture',pu);
  X.openOv('s7play');goalsUI();layout();sync(true);try{if(window.ResizeObserver){if(ro)ro.disconnect();ro=new ResizeObserver(()=>{if(E)layout()});ro.observe(el.querySelector('.s7stage'))}}catch(e){}
  const t=TEACH[i];const tip=el.querySelector('#s7tip');if(t!=null&&!(P().st[i]>0)){tip.textContent=SK.how[t];tip.classList.add('on');setTimeout(()=>tip.classList.remove('on'),6000)}
  cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(frame)}
function stop(){cancelAnimationFrame(raf);raf=0;E=null}
addEventListener('resize',()=>{if(E&&el&&el.classList.contains('on')){layout()}});
function layout(){const st=el.querySelector('.s7stage'),r=st.getBoundingClientRect();dpr=Math.min(2,devicePixelRatio||1);
  cv.width=Math.max(1,r.width*dpr);cv.height=Math.max(1,r.height*dpr);cv.style.width=r.width+'px';cv.style.height=r.height+'px';
  cs=Math.floor(Math.min((r.width-16)/E.w,(r.height-16)/E.h,104));ox=(r.width-cs*E.w)/2;oy=(r.height-cs*E.h)/2;bgC=null}
function bg(){if(bgC)return bgC;const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const x=c.getContext('2d');x.scale(dpr,dpr);const pad=cs*.12;
  const on=i=>i>=0&&E.mask[i];
  for(let i=0;i<E.w*E.h;i++){if(!E.mask[i])continue;const X0=ox+(i%E.w)*cs,Y0=oy+((i/E.w)|0)*cs;
    x.fillStyle=G===1?'#8a6a49':'#2c2a28';x.fillRect(X0-pad*(on(i-1)&&i%E.w?0:1),Y0-pad*(on(i-E.w)?0:1),cs+pad*((on(i-1)&&i%E.w?0:1)+(on(i+1)&&(i+1)%E.w?0:1)),cs+pad*((on(i-E.w)?0:1)+(on(i+E.w)?0:1)))}
  x.globalCompositeOperation='source-atop';
  if(G===1){let g=x.createLinearGradient(0,oy,0,oy+cs*E.h);g.addColorStop(0,'#a07c55');g.addColorStop(1,'#6e5034');x.fillStyle=g;x.fillRect(0,0,c.width,c.height);
    for(let k=0;k<160;k++){x.fillStyle=`rgba(${k%2?'0,0,0':'255,230,190'},.05)`;x.fillRect(0,oy-pad+k*(cs*E.h+pad*2)/160,c.width,1)}}
  else{x.fillStyle='#34312d';x.fillRect(0,0,c.width,c.height);const r=S7rng(5);for(let k=0;k<2400;k++){x.fillStyle=`rgba(${r()<.5?'210,170,90':'0,0,0'},${r()*.22})`;x.fillRect(r()*c.width/dpr,r()*c.height/dpr,1.2,1.2)}
    x.strokeStyle='rgba(255,220,150,.07)';x.lineWidth=1;for(let k=0;k<=E.w;k++){x.beginPath();x.moveTo(ox+k*cs,oy);x.lineTo(ox+k*cs,oy+E.h*cs);x.stroke()}for(let k=0;k<=E.h;k++){x.beginPath();x.moveTo(ox,oy+k*cs);x.lineTo(ox+E.w*cs,oy+k*cs);x.stroke()}}
  x.globalCompositeOperation='source-over';
  for(let i=0;i<E.w*E.h;i++){if(!E.mask[i])continue;const X0=ox+(i%E.w+.5)*cs,Y0=oy+(((i/E.w)|0)+.5)*cs;
    const g=x.createRadialGradient(X0,Y0-cs*.06,cs*.05,X0,Y0,cs*.42);g.addColorStop(0,'rgba(0,0,0,.34)');g.addColorStop(.75,'rgba(0,0,0,.16)');g.addColorStop(1,'rgba(0,0,0,0)');
    if(G===1){x.fillStyle=g;x.beginPath();x.arc(X0,Y0,cs*.42,0,7);x.fill();x.strokeStyle='rgba(255,235,200,.14)';x.lineWidth=1;x.beginPath();x.arc(X0,Y0+1,cs*.42,.3,2.8);x.stroke()}}
  bgC=c;return c}
function sync(first){const seen=new Set(),nw={};
  for(let i=0;i<E.w*E.h;i++){const e=E.cell[i];if(e&&!disp.has(e.id)){const x=i%E.w;nw[x]=(nw[x]||0)+1}}
  for(let i=0;i<E.w*E.h;i++){const e=E.cell[i];if(!e)continue;seen.add(e.id);const tx=i%E.w,ty=(i/E.w)|0;let d=disp.get(e.id);
    if(!d){d={x:tx,y:first?ty:ty-nw[tx]-.4,vy:0};disp.set(e.id,d)}d.tx=tx;d.ty=ty;d.e=e}
  for(const k of [...disp.keys()])if(!seen.has(k))disp.delete(k)}
function goalsUI(){const g=el.querySelector('#s7goals');g.innerHTML='';for(const q of E.goals()){const d=document.createElement('div');d.className='s7g'+(q.have>=q.n?' ok':'');d.appendChild(goalIcon(q));
    const s=document.createElement('b');s.textContent=q.have>=q.n?'✓':(q.n-q.have);d.appendChild(s);g.appendChild(d)}
  el.querySelector('#s7mv').textContent=E.moves;el.querySelector('.s7mv').classList.toggle('low',E.moves<=3)}
const settled=()=>{for(const d of disp.values())if(Math.abs(d.y-d.ty)>.01)return false;return true};
function cellAt(ev,strict){const r=cv.getBoundingClientRect(),fx_=(ev.clientX-r.left-ox)/cs,fy=(ev.clientY-r.top-oy)/cs,x=Math.floor(fx_),y=Math.floor(fy);
  if(x<0||y<0||x>=E.w||y>=E.h)return -1;if(strict){const dx=fx_-x-.5,dy=fy-y-.5;if(dx*dx+dy*dy>.44*.44)return -1}const i=y*E.w+x;return E.mask[i]?i:-1}
function pd(ev){if(!E||ended||!settled())return;audioUnlock&&audioUnlock();const i=cellAt(ev,false);if(i<0||!E.isP(i))return;
  try{cv.setPointerCapture(ev.pointerId)}catch(e){}drag=true;path=[i];loop=false;fp(ev);tone(0);idle=0}
function fp(ev){const r=cv.getBoundingClientRect();finger=[ev.clientX-r.left,ev.clientY-r.top]}
function pm(ev){if(!drag||!E)return;fp(ev);const i=cellAt(ev,true);if(i<0)return;const n=path.length,lst=path[n-1];
  if(n>=2&&i===path[n-2]){path.pop();if(loop)loop=false;tone(path.length-1,.05);return}
  if(loop||i===lst)return;
  if(path.includes(i)){if(n>=3&&E.adj(lst).includes(i)&&E.cell[i].c===E.cell[path[0]].c){loop=true;path.push(i);loopT=0;try{blip(392,.18,'sine',.1);blip(587,.22,'sine',.09,0,.07);blip(784,.3,'sine',.08,0,.14)}catch(e){}}return}
  if(E.canAdd(path,i)){path.push(i);tone(path.length-1)}}
function pu(){if(!drag)return;drag=false;finger=null;const u=[...new Set(path)];if(u.length>=2&&E&&!ended)commit(u,loop);path=[];loop=false}
function commit(u,lp){const before=E.goals();const ev=E.apply(u,lp);if(!ev)return;
  const col=SK.cols[ev.c][1];
  for(const q of ev.cleared){const d=disp.get(q.id);if(!d)continue;fx.push({t:0,k:'pop',x:d.x,y:d.y,c:q.c});for(let k=0;k<(lp?3:2);k++)fx.push({t:0,k:'bit',x:d.x+.5,y:d.y+.5,vx:(Math.random()-.5)*4,vy:-Math.random()*3-1,c:col})}
  for(const q of ev.broke){const d=disp.get(q.id);if(d)for(let k=0;k<6;k++)fx.push({t:0,k:'bit',x:d.x+.5,y:d.y+.5,vx:(Math.random()-.5)*5,vy:-Math.random()*4-1,c:G?'#a8918a':'#b98a58'})}
  for(const q of ev.hits){fx.push({t:0,k:'ring',x:q.i%E.w+.5,y:((q.i/E.w)|0)+.5,c:'#fff'})}
  for(const i of ev.crust)fx.push({t:0,k:'crust',x:i%E.w,y:(i/E.w)|0});
  for(const q of ev.got){const d=disp.get(q.id);fx.push({t:0,k:'got',x:d?d.x:q.i%E.w,y:d?d.y:E.h-1})}
  if(lp){loopT=.01;S('yay')}else try{blip(330+u.length*30,.12,'sine',.08)}catch(e){}
  if(ev.got.length)setTimeout(()=>{try{blip(880,.12,'triangle',.1);blip(1175,.2,'triangle',.08,0,.08)}catch(e){}},250);
  if(ev.broke.length)try{blip(180,.15,'square',.05)}catch(e){}
  sync(false);goalsUI();if(ev.shuffled){const t=el.querySelector('#s7tip');t.textContent='No matches left. Shaking things up.';t.classList.add('on');setTimeout(()=>t.classList.remove('on'),1800)}
  if(E.won())end(true);else if(E.moves<=0)end(false)}
function frame(now){if(!E){raf=0;return}const dt=Math.min(.05,(now-last)/1000);last=now;idle+=dt;
  for(const d of disp.values()){if(d.y<d.ty){d.vy+=46*dt;d.y=Math.min(d.ty,d.y+d.vy*dt);if(d.y>=d.ty){d.y=d.ty;d.vy=0;d.land=.15}}else if(d.y>d.ty){d.y=Math.max(d.ty,d.y-7*dt)}else d.vy=0;if(d.land)d.land=Math.max(0,d.land-dt)}
  draw(dt);raf=requestAnimationFrame(frame)}
function draw(dt){const x=cx;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);x.drawImage(bg(),0,0);x.setTransform(dpr,0,0,dpr,0,0);
  const sz=cs*dpr,cr=sprite('crust',sz,drawCrust);
  for(let i=0;i<E.w*E.h;i++)if(E.crust[i])x.drawImage(cr,ox+(i%E.w)*cs,oy+((i/E.w)|0)*cs,cs,cs);
  const lc=path.length?SK.cols[E.cell[path[0]]?E.cell[path[0]].c:0][1]:null;
  if(loop&&lc){x.save();x.globalAlpha=.16+.06*Math.sin(performance.now()/120);x.fillStyle=lc;x.fillRect(ox-cs*.1,oy-cs*.1,E.w*cs+cs*.2,E.h*cs+cs*.2);x.restore()}
  if(loopT>0){loopT+=dt;if(loopT>.6)loopT=0}
  x.save();x.beginPath();x.rect(ox-cs*.2,oy-cs*.15,E.w*cs+cs*.4,E.h*cs+cs*.4);x.clip();
  const inPath=new Set(path),pulse=1+.07*Math.sin(performance.now()/90);
  for(const d of disp.values()){const e=d.e;let sp;if(e.k==='p')sp=sprite('p'+e.c,sz,(c,s)=>drawPiece(c,e.c,s));else if(e.k==='d')sp=sprite('d',sz,drawDrop);else sp=sprite('r'+e.hp+'_'+(e.id%5),sz,(c,s)=>drawRock(c,s,e.hp,e.id%5+1));
    let s=1;if(e.k==='p'){const idx=path.indexOf(E.cell.indexOf(e));if(idx>=0)s=pulse}if(d.land)s*=1+d.land*.25;
    const px=ox+d.x*cs+cs*(1-s)/2,py=oy+d.y*cs+cs*(1-s)/2+(d.land?cs*.03:0);x.drawImage(sp,px,py,cs*s,cs*s)}
  x.restore();
  if(path.length&&lc){x.save();x.lineCap='round';x.lineJoin='round';const pts=path.map(i=>[ox+(i%E.w+.5)*cs,oy+(((i/E.w)|0)+.5)*cs]);if(finger&&!loop)pts.push(finger);
    x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=cs*.2;x.beginPath();pts.forEach((p,k)=>k?x.lineTo(p[0],p[1]+3):x.moveTo(p[0],p[1]+3));x.stroke();
    x.strokeStyle=lc;x.lineWidth=cs*.16;x.beginPath();pts.forEach((p,k)=>k?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke();
    x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=cs*.04;x.stroke();x.restore()}
  for(let k=fx.length-1;k>=0;k--){const f=fx[k];f.t+=dt;const X0=ox+f.x*cs,Y0=oy+f.y*cs;
    if(f.k==='pop'){const a=Math.max(0,1-f.t/.28),s=1+f.t*1.6;if(!a){fx.splice(k,1);continue}x.globalAlpha=a;const sp=sprite('p'+f.c,sz,(c,s2)=>drawPiece(c,f.c,s2));x.drawImage(sp,X0+cs*(1-s)/2,Y0+cs*(1-s)/2,cs*s,cs*s);x.globalAlpha=1}
    else if(f.k==='bit'){f.vy+=9*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.t>.7){fx.splice(k,1);continue}x.globalAlpha=1-f.t/.7;x.fillStyle=f.c;x.beginPath();x.arc(ox+f.x*cs,oy+f.y*cs,cs*.06,0,7);x.fill();x.globalAlpha=1}
    else if(f.k==='ring'){if(f.t>.4){fx.splice(k,1);continue}x.strokeStyle=`rgba(255,255,255,${1-f.t/.4})`;x.lineWidth=3;x.beginPath();x.arc(X0,Y0,cs*(.3+f.t),0,7);x.stroke()}
    else if(f.k==='crust'){if(f.t>.45){fx.splice(k,1);continue}x.globalAlpha=1-f.t/.45;const s=1+f.t;x.drawImage(cr,X0+cs*(1-s)/2,Y0+cs*(1-s)/2-f.t*cs*.4,cs*s,cs*s);x.globalAlpha=1}
    else if(f.k==='got'){if(f.t>.6){fx.splice(k,1);continue}x.globalAlpha=1-f.t/.6;x.drawImage(sprite('d',sz,drawDrop),X0,Y0+f.t*cs*1.2,cs,cs);x.globalAlpha=1;x.fillStyle='rgba(255,240,200,'+(1-f.t/.6)+')';x.font=`700 ${cs*.3}px system-ui`;x.textAlign='center';x.fillText('+1',X0+cs/2,Y0-f.t*cs)}}
  /* idle hint: after 9s, softly pulse a playable pair */
  if(!drag&&!ended&&idle>9&&settled()){const t=(performance.now()/600)%2;if(t<1){for(let i=0;i<E.w*E.h;i++){if(!E.isP(i))continue;const j=E.adj(i).find(j=>E.isP(j)&&E.cell[j].c===E.cell[i].c);if(j!=null){x.strokeStyle=`rgba(255,255,255,${.5*Math.sin(t*Math.PI)})`;x.lineWidth=3;for(const q of[i,j]){x.beginPath();x.arc(ox+(q%E.w+.5)*cs,oy+(((q/E.w)|0)+.5)*cs,cs*.44,0,7);x.stroke()}break}}}}}

/* ---------- end of level ---------- */
function end(win){ended=true;const p=P(),i=L,ml=E.moves,st=win?E.stars():0,prev=p.st[i]||0;
  setTimeout(()=>{if(!el)return;const box=el.querySelector('#s7end');let rw=0,sub='',chMsg='';
    if(win){const per=i<W1?2:3;if(st>prev){rw=(st-prev)*per;p.st[i]=st}else if((p.rw||0)<10){p.rw=(p.rw||0)+1;rw=1}
      if(ml>(p.best[i]||0)||p.best[i]==null)p.best[i]=Math.max(ml,p.best[i]||0);
      if(rw)addHearts(rw,null);try{X.onEvent('dots')}catch(e){}
      if(CH){const k=p.ch.indexOf(CH);if(ml>CH.m){chMsg='You beat her score!';if(k>=0)p.ch.splice(k,1);if((p.chrw||0)<5){p.chrw=(p.chrw||0)+1;addHearts(5,null);rw+=5}}else if(ml===CH.m)chMsg='Tied with your sister. One more move and you win it.';else chMsg=`She had ${CH.m} left. So close.`}
      if(total()>=NL*3&&!X.D().keep.some(k=>k.t==='pz')){X.D().keep.unshift({t:'pz',d:today()});sub='Every star found. A Puzzle medal went in your keepsake box.'}
      if(i===W1-1&&prev===0)sub=total()>=W2NEED?`World 2: ${SK.worlds[1]} is open.`:`Earn ${W2NEED} stars to open World 2. You have ${total()}.`;
      persist();S('yay')}
    else S('oops');
    const left=E.goals().filter(q=>q.have<q.n);
    box.innerHTML=`<div class="s7ec">${win?`<div class="s7es">${[0,1,2].map(k=>`<i class="${k<st?'on':''}" style="animation-delay:${.15+k*.22}s">${STAR}</i>`).join('')}</div><h2>Level ${i+1} cleared</h2>
       <p>${ml} move${ml===1?'':'s'} left${rw?` · +${rw} ${C.cur}`:''}</p>${chMsg?`<p class="s7chm">${chMsg}</p>`:''}${sub?`<p class="small">${sub}</p>`:''}`
      :`<h2>Out of moves</h2><p>${left.length?'Still to go: ':''}</p><div class="s7left"></div><p class="small">No lives here. Try again right away.</p>`}
     ${win&&i+1<NL&&open(i+1)?'<button class="big" data-k="next">Next level</button>':''}
     <button class="big${win&&i+1<NL&&open(i+1)?' alt':''}" data-k="again">${win?'Play again':'Try again'}</button>
     ${win?'<button class="big alt" data-k="dare">Challenge your sister</button>':''}
     <button class="big ghost" data-k="map">Map</button></div>`;
    if(!win){const lw=box.querySelector('.s7left');for(const q of left){const d=document.createElement('div');d.className='s7g';d.appendChild(goalIcon(q,32));const b=document.createElement('b');b.textContent=q.n-q.have;d.appendChild(b);lw.appendChild(d)}}
    box.classList.add('on');
    const on=(k,f)=>{const b=box.querySelector(`[data-k="${k}"]`);if(b)b.onclick=()=>{S('tap');f()}};
    on('next',()=>start(i+1,null));on('again',()=>start(i,CH&&p.ch.includes(CH)?CH:null));on('map',()=>{stop();map()});on('dare',()=>dare(i,ml))},win?650:500)}

/* ---------- Sister Link: challenge codes (kind 2: level + moves left) ---------- */
function dare(i,ml){stop();const m=Math.min(31,ml),code=X.encode(G,2,i,(m<<2)|((Math.random()*4)|0));
  const s=X.Link.shell(`<h2>Challenge code</h2><p class="small">Level ${i+1}, ${m} move${m===1?'':'s'} left. Read these five pictures to your sister. She taps them in under <b>Sister Link → Enter a code</b> in ${C.other}, then tries to beat you.</p>
   <div class="cdShow">${code.map((v,k)=>`<div><span class="n">${k+1}</span>${X.sym(v,'s6sym lg')}<b>${X.SYM[v][0]}</b></div>`).join('')}</div>
   <button class="big" data-k="ok">Done</button>`);s.querySelector('[data-k="ok"]').onclick=()=>{S('tap');map()}}
function got(r){const p=P(),l=r.item,m=r.n>>2;if(l>=NL){S('oops');return X.Link.msg('Hmm, that code doesn’t work','Check the pictures with your sister and try again.',false)}
  const c={l,m,d:today()};p.ch.unshift(c);if(p.ch.length>6)p.ch.length=6;persist();S('yay');
  const s=X.Link.shell(`<div class="mkPrev">${PZI}</div><h2>Your sister challenges you!</h2><p>Level ${l+1} of ${SK.title}. She finished with <b>${m} move${m===1?'':'s'}</b> left. Finish with more to win it${open(l)?'':' (you can play it even though it’s not open on your map yet)'}.</p>
   <button class="big" data-k="go">Play it now</button><button class="big ghost" data-k="later">Later</button>`);
  s.querySelector('[data-k="go"]').onclick=()=>{S('tap');start(l,c)};s.querySelector('[data-k="later"]').onclick=()=>{S('tap');X.Link.home()}}

return{hubRow,map,start,got,P,total,open,get E(){return E},commit:(u,lp)=>commit(u,lp),settled,stop}})();
window.__s7=S7;
