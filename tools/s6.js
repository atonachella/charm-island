/* ================= S6: PLAY TIME · SHELL MANCALA · SISTER LINK ================= */
/* Shared by Purrch and Hook & Bead Cay. Needs S6CFG (per game) declared before this.
   Uses the game's: save, persist, addHearts, toast, sfx, blip, audioUnlock, state, modalReturn,
   closeModal, goalTick, today, $. Nothing here touches the network. */
const S6=(()=>{
const C=S6CFG,G=C.game==='purrch'?0:1;
const sleep=ms=>new Promise(r=>setTimeout(r,window.__s6fast?ms/10:ms));
const S=k=>{try{sfx[k]&&sfx[k]()}catch(e){}};
const h=(t,a='',inner='')=>`<${t} ${a}>${inner}</${t}>`;
function D(){if(!save.s6||typeof save.s6!=='object')save.s6={};const s=save.s6;
  s.used=s.used||[];s.keep=s.keep||[];s.mc=s.mc||{w:[0,0,0],p:0,best:0};
  if(s.day!==today()){s.day=today();s.sent=0;s.giftRw=0;s.mcRw=0}return s}

/* ---------- overlay plumbing ---------- */
let prevState=null,openId=null;
function mk(id,cls=''){let el=document.getElementById(id);if(!el){el=document.createElement('div');el.id=id;el.className='s6ov '+cls;document.body.appendChild(el)}return el}
function openOv(id){if(openId&&openId!==id)document.getElementById(openId).classList.remove('on');
  if(!openId){prevState=state;if(state==='play'){state='modal';modalReturn='play'}}
  openId=id;document.getElementById(id).classList.add('on');try{$('act').classList.remove('on')}catch(e){}}
function closeOv(){if(!openId)return;document.getElementById(openId).classList.remove('on');openId=null;
  if(prevState==='play')closeModal();prevState=null}

/* ---------- icons ---------- */
const SYM=[['Shell','<path d="M12 4c5 0 8 4 8 9H4c0-5 3-9 8-9z"/><path d="M12 4v9M8 5l2 8M16 5l-2 8M9 13l1 6h4l1-6"/>'],
 ['Star','<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>'],
 ['Leaf','<path d="M5 19C5 10 11 5 19 5c0 8-5 14-14 14z"/><path d="M5 19l8-8"/>'],
 ['Moon','<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/>'],
 ['Sun','<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>'],
 ['Fish','<path d="M3 12c3-4 7-5 11-5 3 0 5 2 7 5-2 3-4 5-7 5-4 0-8-1-11-5z"/><path d="M3 12L1 8M3 12l-2 4"/><circle cx="16" cy="11" r=".8" fill="currentColor"/>'],
 ['Flower','<circle cx="12" cy="12" r="2.2"/><path d="M12 9.8C9 7 10.5 3 12 3s3 4 0 6.8zM12 14.2c3 2.8 1.5 6.8 0 6.8s-3-4 0-6.8zM9.8 12C7 15 3 13.5 3 12s4-3 6.8 0zM14.2 12c2.8-3 6.8-1.5 6.8 0s-4 3-6.8 0z"/>'],
 ['Heart','<path d="M12 20s-7-4.4-7-9.6A4 4 0 0 1 12 8a4 4 0 0 1 7 2.4C19 15.6 12 20 12 20z"/>'],
 ['Cloud','<path d="M7 18h10a4 4 0 0 0 0-8 5 5 0 0 0-9.6-1.4A4.5 4.5 0 0 0 7 18z"/>'],
 ['Wave','<path d="M2 10c3-3 5 3 8 0s5 3 8 0 3-1 4 0M2 16c3-3 5 3 8 0s5 3 8 0 3-1 4 0"/>'],
 ['Bead','<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/>'],
 ['Paw','<path d="M12 13c-3 0-5 3-5 5 0 2 2 2 5 2s5 0 5-2c0-2-2-5-5-5z"/><circle cx="6.5" cy="11" r="1.7"/><circle cx="9.7" cy="7" r="1.7"/><circle cx="14.3" cy="7" r="1.7"/><circle cx="17.5" cy="11" r="1.7"/>'],
 ['Feather','<path d="M20 4C12 4 6 10 6 18M6 18c8 0 14-6 14-14M6 18l-2 2M9.5 14.5l5-5"/>'],
 ['Key','<circle cx="7.5" cy="12" r="3.8"/><path d="M11.3 12H21M18 12v3M21 12v2.5"/>'],
 ['Drop','<path d="M12 3c3 5 6 8 6 11a6 6 0 0 1-12 0c0-3 3-6 6-11z"/>'],
 ['Bell','<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>']];
const sym=(i,cls='s6sym')=>`<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${SYM[i][1]}</svg>`;
const SBY=Object.fromEntries(SYM.map((s,i)=>[s[0].toLowerCase(),i]));
const ICON={board:'<svg class="s6i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="8" cy="10.2" r="1.3"/><circle cx="12" cy="10.2" r="1.3"/><circle cx="16" cy="10.2" r="1.3"/><circle cx="8" cy="13.8" r="1.3"/><circle cx="12" cy="13.8" r="1.3"/><circle cx="16" cy="13.8" r="1.3"/></svg>',
 link:'<svg class="s6i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
 box:'<svg class="s6i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 8l9-4 9 4v9l-9 4-9-4z"/><path d="M3 8l9 4 9-4M12 12v9"/></svg>',
 clock:'<svg class="s6i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'};

/* ---------- keepsake art ---------- */
let uid=0;
const PLA=[['Terracotta','#c06a4c'],['Sage','#86a48c'],['Navy','#34496b'],['Mustard','#d0a640'],['Lilac','#9a86b8'],['Bone','#e4dccb'],['Charcoal','#3a3a3c'],['Rose','#cf8c8e']];
const MOLD=[['Cat','<path d="M18 56c0-12 4-19 14-19s14 7 14 19z"/><path d="M19 31l2-15 8 8h6l8-8 2 15c0 7-6 11-13 11s-13-4-13-11z"/>'],
 ['Bunny','<path d="M18 56c0-11 5-18 14-18s14 7 14 18z"/><path d="M23 30c0-6 4-10 9-10s9 4 9 10-4 9-9 9-9-3-9-9z"/><path d="M26 22c-2-8-1-16 2-16s4 8 3 15zM38 22c2-8 1-16-2-16s-4 8-3 15z"/>'],
 ['Owl','<path d="M17 56V30c0-9 6-17 15-17s15 8 15 17v26z"/><path d="M17 16l7 7M47 16l-7 7" stroke="currentColor" stroke-width="3"/>','<circle cx="26" cy="28" r="5" fill="rgba(0,0,0,.22)"/><circle cx="38" cy="28" r="5" fill="rgba(0,0,0,.22)"/>'],
 ['Fish','<path d="M8 34c6-10 14-13 24-13 8 0 14 6 16 13-2 7-8 13-16 13-10 0-18-3-24-13z"/><path d="M48 34l12-10v20z"/>','<circle cx="18" cy="31" r="2" fill="rgba(0,0,0,.3)"/>'],
 ['Star','<path d="M32 7l7.5 15.5 17 2.4-12.3 12 3 17L32 46l-15.2 8 3-17-12.3-12 17-2.4z"/>'],
 ['Heart','<path d="M32 55S9 41 9 25a11.5 11.5 0 0 1 23-3 11.5 11.5 0 0 1 23 3c0 16-23 30-23 30z"/>'],
 ['Bird','<path d="M12 42c0-11 9-19 20-19 3-8 13-9 17-2l8 2-7 4c1 14-9 24-22 24-9 0-16-3-16-9z"/>','<circle cx="43" cy="22" r="1.8" fill="rgba(0,0,0,.35)"/>'],
 ['Paw','<path d="M32 33c-8 0-14 8-14 13 0 5 5 6 14 6s14-1 14-6c0-5-6-13-14-13z"/><circle cx="15" cy="28" r="5"/><circle cx="25" cy="17" r="5"/><circle cx="39" cy="17" r="5"/><circle cx="49" cy="28" r="5"/>']];
const PAL=[['Lagoon',['#2f6470','#7fb2ac','#e6dcc6','#c8674a']],['Dusk',['#3b3a5a','#8a7fb0','#d8cfe8','#d9b25c']],['Coral',['#c8674a','#e8a487','#f2e6d6','#4f6f6a']],['Moss',['#4f6a45','#9bb38a','#e3dcc2','#8a5a3c']],
 ['Sand',['#b89a72','#e2d2b4','#f6efe2','#6b5844']],['Berry',['#7a3348','#c46a83','#efd5dc','#2f2b3a']],['Night',['#1f2a3c','#4b6283','#c6d0de','#e0c068']],['Sea glass',['#6fa39a','#a9cdc4','#dcebe6','#3e6a70']]];
const PAT=['Solid','Stripe','Triple','Blocks','Accent','Fade','Pairs','Mixed'];
function beadCol(pat,p,i,n){switch(pat){case 0:return p[0];case 1:return p[i%2];case 2:return p[i%3];case 3:return p[Math.floor(i/3)%2];case 4:return i%4===0?p[3]:p[0];
  case 5:return p[Math.min(2,Math.floor(i/n*3))];case 6:return p[Math.floor(i/2)%2];default:return p[i%4]}}
function printSVG(m,c,cls='s6ks'){const id='s6g'+(uid++),col=PLA[c][1],M=MOLD[m];
  return `<svg class="${cls}" viewBox="0 0 64 64"><defs><linearGradient id="${id}" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
  <pattern id="${id}l" width="4" height="2.2" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="rgba(0,0,0,.09)"/></pattern></defs>
  <ellipse cx="32" cy="58" rx="20" ry="3" fill="rgba(0,0,0,.14)"/><g fill="${col}" color="${col}">${M[1]}</g><g fill="url(#${id})" color="transparent">${M[1]}</g><g fill="url(#${id}l)" color="transparent">${M[1]}</g>${M[2]||''}</svg>`}
function braceletSVG(pat,pal,cls='s6ks'){const p=PAL[pal][1],n=16;let back='',front='';
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=32+Math.cos(a)*25,y=31+Math.sin(a)*15,r=5.6+Math.sin(a)*.9,c=beadCol(pat,p,i,n);
    const s=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width=".6"/><circle cx="${(x-r*.35).toFixed(1)}" cy="${(y-r*.4).toFixed(1)}" r="${(r*.32).toFixed(1)}" fill="#fff" opacity=".45"/>`;
    if(Math.sin(a)<0)back+=s;else front+=s}
  return `<svg class="${cls}" viewBox="0 0 64 64"><ellipse cx="32" cy="57" rx="25" ry="3.5" fill="rgba(0,0,0,.12)"/><ellipse cx="32" cy="31" rx="25" ry="15" fill="none" stroke="rgba(60,50,40,.35)" stroke-width="1"/>${back}${front}</svg>`}
function charmSVG(si,metal='#b8925a',cls='s6ks'){const id='s6c'+(uid++);
  return `<svg class="${cls}" viewBox="0 0 64 64"><defs><radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff6dc"/><stop offset=".45" stop-color="${metal}"/><stop offset="1" stop-color="#5a4426"/></radialGradient></defs>
  <ellipse cx="32" cy="58" rx="16" ry="3" fill="rgba(0,0,0,.14)"/><path d="M32 4v6" stroke="#7a6040" stroke-width="2"/><circle cx="32" cy="5" r="3" fill="none" stroke="#7a6040" stroke-width="2"/>
  <circle cx="32" cy="32" r="21" fill="url(#${id})" stroke="#6b5230" stroke-width="1.5"/><circle cx="32" cy="32" r="16" fill="none" stroke="rgba(80,60,30,.45)" stroke-width="1"/>
  <g transform="translate(20 20)" color="#4a3518"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${SYM[si][1]}</svg></g></svg>`}
function giftName(g,it){const a=it>>3,b=it&7;return g===0?`${PLA[b][0].toLowerCase()} ${MOLD[a][0].toLowerCase()} print`:`${PAL[b][0].toLowerCase()} ${PAT[a].toLowerCase()} bracelet`}
function giftSVG(g,it,cls){return g===0?printSVG(it>>3,it&7,cls):braceletSVG(it>>3,it&7,cls)}

/* ---------- codes (5 symbols, 20 bits, typed by hand; nothing goes online) ---------- */
const chk=v=>(Math.imul(v,0x9E3779B1)>>>28)&15;
const K=0x5A3C9,rotl=(x,r)=>((x<<r)|(x>>>(20-r)))&0xFFFFF,rotr=(x,r)=>((x>>>r)|(x<<(20-r)))&0xFFFFF;
function encode(g,kind,item,nn){const nonce=nn==null?(Math.random()*128)|0:nn&127;const top=(g<<15)|(kind<<13)|(item<<7)|nonce;const v=(top<<4)|chk(top);
  const x=rotl(v^K,7);return [0,1,2,3,4].map(i=>(x>>>(16-i*4))&15)}
function decode(syms){let x=0;for(const s of syms)x=(x<<4)|s;const v=rotr(x,7)^K;const top=v>>>4;if(chk(top)!==(v&15))return null;
  return{v,g:top>>>15,kind:(top>>>13)&3,item:(top>>>7)&63,n:top&127}}

/* ---------- week board ---------- */
const BOARDS=[['Beach Picnic','sun'],['Lantern Night','moon'],['Tide Pool Fair','shell'],['Kite Day','cloud'],['Starfall','star'],['Garden Party','flower'],['Fishing Derby','fish'],['Bell Festival','bell']];
function weekIdx(){const d=new Date();return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,0,5))/864e5/7)}
function board(){const s=D(),w=weekIdx();if(!s.board||s.board.w!==w){const pool=C.tasks.filter(t=>!t.need||save.hearts>=t.need);const t=pool[((w%pool.length)+pool.length)%pool.length];
  s.board={w,k:t.k,n:t.n,t:t.t,c:0,mine:false,sis:false,done:false};persist()}return s.board}
function onEvent(k){const b=board();if(b.mine||b.k!==k)return;b.c++;if(b.c>=b.n){b.mine=true;setTimeout(()=>{toast('Your half of the week board is done. Give your sister your code.');S('yay')},2600);checkBoard()}persist()}
function checkBoard(){const b=board();if(b.mine&&b.sis&&!b.done){b.done=true;const s=D();s.keep.unshift({t:'charm',b:((b.w%8)+8)%8,d:today()});
  setTimeout(()=>{addHearts(20,null);toast(`Week board complete! ${BOARDS[((b.w%8)+8)%8][0]} charm +20 ${C.cur}`);S('yay')},400);persist()}}

/* ---------- hub ---------- */
function hub(){const el=mk('s6hub','s6m');const s=D(),b=board(),tl=Timer.left();
  el.innerHTML=`<div class="card s6card"><h2>Games &amp; Sister Link</h2>
  ${typeof S7!=='undefined'?S7.hubRow():''}
  <button class="s6row" data-go="mc">${ICON.board}<span><b>Shell Mancala</b><small>Play the computer, or your sister on one tablet</small></span></button>
  <button class="s6row" data-go="link">${ICON.link}<span><b>Sister Link</b><small>${b.done?'Week board done!':'Gifts, codes and the week board'}</small></span></button>
  <button class="s6row" data-go="box">${ICON.box}<span><b>Keepsake box</b><small>${s.keep.length?s.keep.length+' saved':'Gifts and charms show up here'}</small></span></button>
  ${tl!=null?`<div class="small s6left">${ICON.clock} ${tl} min of play left today</div>`:''}
  <button class="big" data-go="x">Back</button></div>`;
  el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{S('tap');const g=b.dataset.go;if(g==='x')return closeOv();if(g==='mc')return Mc.menu();if(g==='link')return Link.home();if(g==='box')return Link.box();if(g==='pz')return S7.map()});
  openOv('s6hub')}

/* ================= SHELL MANCALA (Kalah: 6 pits, 4 each) ================= */
const Mc=(()=>{
let g=null,busy=false;const STONES=C.stones;
const sideOf=i=>i<6?0:i>6&&i<13?1:-1,storeOf=s=>s?13:6;
function sim(b,p,side){b=b.slice();let n=b[p];b[p]=0;let i=p;const skip=side?6:13;while(n>0){i=(i+1)%14;if(i===skip)continue;b[i]++;n--}
  const st=storeOf(side);let cap=0;if(sideOf(i)===side&&b[i]===1&&b[12-i]>0){cap=b[12-i]+1;b[st]+=cap;b[12-i]=0;b[i]=0}
  const over=endCheck(b);return{b,extra:!over&&i===st,over,last:i,cap}}
function endCheck(b){let a=0,c=0;for(let k=0;k<6;k++)a+=b[k];for(let k=7;k<13;k++)c+=b[k];if(a&&c)return false;for(let k=0;k<6;k++){b[6]+=b[k];b[k]=0}for(let k=7;k<13;k++){b[13]+=b[k];b[k]=0}return true}
const moves=(b,s)=>{const r=[];for(let k=0;k<6;k++){const i=s?7+k:k;if(b[i])r.push(i)}return r};
function mm(b,side,depth,al,be){const ms=moves(b,side);if(depth===0||!ms.length)return b[13]-b[6];
  if(side){let v=-1e9;for(const m of ms){const r=sim(b,m,1);const x=r.over?(r.b[13]-r.b[6])*10:mm(r.b,r.extra?1:0,depth-1,al,be);if(x>v)v=x;if(v>al)al=v;if(al>=be)break}return v}
  let v=1e9;for(const m of ms){const r=sim(b,m,0);const x=r.over?(r.b[13]-r.b[6])*10:mm(r.b,r.extra?0:1,depth-1,al,be);if(x<v)v=x;if(v<be)be=v;if(al>=be)break}return v}
function aiPick(b,lvl){const ms=moves(b,1);if(lvl===0)return ms[(Math.random()*ms.length)|0];
  if(lvl===1&&Math.random()<.35)return ms[(Math.random()*ms.length)|0];
  const depth=lvl===1?2:7;let best=ms[0],bv=-1e9;for(const m of ms){const r=sim(b,m,1);const x=r.over?(r.b[13]-r.b[6])*10:mm(r.b,r.extra?1:0,depth,-1e9,1e9)+(Math.random()*.2);if(x>bv){bv=x;best=m}}return best}
/* stones keep their own colors as they move around the board */
function newGame(mode,lvl){const pits=[];for(let i=0;i<14;i++)pits.push([]);let k=0;for(let i=0;i<14;i++)if(i!==6&&i!==13)for(let j=0;j<4;j++)pits[i].push({c:STONES[(k++*7+i)%STONES.length],r:Math.random()});
  const two=mode==='two';const starter=two?((D().mc.p||0)%2):0;g={mode,lvl,pits,turn:starter,two,over:false};render();say();if(!two&&g.turn===1)aiTurn()}
const cnt=()=>g.pits.map(p=>p.length);
function stoneHTML(list,store){const n=list.length;return list.map((s,j)=>{const ga=j*2.39996,rad=store?Math.min(.42,.1+Math.sqrt(j)*.075):Math.min(.33,.04+Math.sqrt(j)*.1);
  const x=50+Math.cos(ga)*rad*100*(store?.62:1),y=50+Math.sin(ga)*rad*100*(store?1:1);return `<i class="st" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--c:${s.c};--r:${(s.r*360)|0}deg;z-index:${j}"></i>`}).join('')}
function render(){const el=mk('s6mc','s6m');const c=cnt(),two=g.two;
  const pit=i=>`<button class="pit${g.over||busy||sideOf(i)!==g.turn||(!two&&g.turn===1)||!c[i]?'':' can'}" data-i="${i}"><span class="hole">${stoneHTML(g.pits[i])}</span><em class="n${two&&i>6?' flip':''}">${c[i]}</em></button>`;
  let top='',bot='';for(let k=12;k>=7;k--)top+=pit(k);for(let k=0;k<6;k++)bot+=pit(k);
  const nmB=two?'Top player':'Computer',nmA=two?'Bottom player':'You';
  el.innerHTML=`<div class="card s6card mcCard"><div class="mcHead"><h2>Shell Mancala</h2><button class="s6x" data-k="menu">Back</button></div>
   ${two?`<div class="mcSay flip" id="mcSayT"></div>`:''}
   <div class="mcBoard"><div class="store" data-i="13"><span class="hole">${stoneHTML(g.pits[13],1)}</span><em class="n${two?' flip':''}">${c[13]}</em><small class="lbl${two?' flip':''}">${nmB}</small></div>
    <div class="rows"><div class="row top">${top}</div><div class="row">${bot}</div></div>
    <div class="store" data-i="6"><span class="hole">${stoneHTML(g.pits[6],1)}</span><em class="n">${c[6]}</em><small class="lbl">${nmA}</small></div></div>
   <div class="mcSay" id="mcSay"></div></div>`;
  el.querySelectorAll('.pit.can').forEach(b=>b.onclick=()=>{audioUnlock();play(+b.dataset.i)});
  el.querySelector('[data-k="menu"]').onclick=()=>{S('tap');if(busy)return;menu()};
  openOv('s6mc')}
function say(t){if(!g)return;const def=g.over?'':g.two?(g.turn?'Your turn, top player':'Your turn, bottom player'):(g.turn?'Computer is thinking…':'Your turn. Tap one of your cups.');t=t||def;
  const a=document.getElementById('mcSay'),b=document.getElementById('mcSayT');if(!a)return;if(!g.two){a.textContent=t;return}
  if(g.turn===1){b.textContent=t;a.textContent='Top player is going'}else{a.textContent=t;b.textContent='Bottom player is going'}}
function el(i){return document.querySelector(`#s6mc [data-i="${i}"] .hole`)}
function refresh(i){const h=el(i);if(!h)return;h.innerHTML=stoneHTML(g.pits[i],i===6||i===13);const n=h.parentElement.querySelector('.n');if(n)n.textContent=g.pits[i].length}
async function play(p){if(busy||g.over)return;busy=true;S('tap');const side=g.turn;document.querySelectorAll('#s6mc .pit').forEach(b=>b.classList.remove('can'));
  const hand=g.pits[p];g.pits[p]=[];refresh(p);el(p)&&el(p).parentElement.classList.add('lift');await sleep(220);el(p)&&el(p).parentElement.classList.remove('lift');
  let i=p;const skip=side?6:13;while(hand.length){i=(i+1)%14;if(i===skip)continue;g.pits[i].push(hand.shift());refresh(i);const e=el(i);if(e){e.parentElement.classList.remove('hit');void e.offsetWidth;e.parentElement.classList.add('hit')}
    blip(900+Math.random()*500,.05,'sine',.07,.7);await sleep(g.two||side===0?190:230)}
  const st=storeOf(side);let msg=null;
  if(sideOf(i)===side&&g.pits[i].length===1&&g.pits[12-i].length){await sleep(250);const got=g.pits[12-i].length+1;g.pits[st].push(...g.pits[12-i],...g.pits[i]);g.pits[12-i]=[];g.pits[i]=[];refresh(i);refresh(12-i);refresh(st);
    blip(500,.2,'triangle',.12,1.6);msg=(g.two?(side?'Top':'Bottom')+' player captures ':side?'Computer captures ':'Capture! You take ')+got;}
  const c=cnt();let a=0,b=0;for(let k=0;k<6;k++)a+=c[k];for(let k=7;k<13;k++)b+=c[k];
  if(!a||!b){await sleep(400);for(let k=0;k<6;k++){g.pits[6].push(...g.pits[k]);g.pits[k]=[];refresh(k)}for(let k=7;k<13;k++){g.pits[13].push(...g.pits[k]);g.pits[k]=[];refresh(k)}refresh(6);refresh(13);busy=false;return finish()}
  if(i===st){msg=(msg?msg+'. ':'')+(g.two?'Landed in the store. Go again!':side?'Computer goes again':'Landed in your store. Go again!');S('star')}else g.turn=1-side;
  busy=false;render();say(msg);if(msg&&i!==st)setTimeout(()=>{if(g&&!busy&&!g.over)say()},1600);
  if(!g.two&&g.turn===1)aiTurn()}
async function aiTurn(){if(!g||g.over)return;busy=true;say('Computer is thinking…');await sleep(750+Math.random()*450);busy=false;if(!g||g.over||!document.getElementById('s6mc').classList.contains('on'))return;
  const p=aiPick(cnt(),g.lvl);const e=el(p);if(e)e.parentElement.classList.add('ai');await sleep(380);play(p)}
function finish(){g.over=true;const c=cnt(),A=c[6],B=c[13],s=D();let head,rw=0,sub='';
  if(g.two){s.mc.p=(s.mc.p||0)+1;head=A===B?`Tie game, ${A} to ${B}`:(A>B?'Bottom player wins ':'Top player wins ')+Math.max(A,B)+' to '+Math.min(A,B);rw=2;onEvent('mancala')}
  else if(A>B){head=`You win ${A} to ${B}!`;rw=[3,6,12][g.lvl];s.mc.w[g.lvl]=(s.mc.w[g.lvl]||0)+1;if(A-B>(s.mc.best||0))s.mc.best=A-B;onEvent('mancala');
    if(g.lvl===2&&s.mc.w[2]===1){s.keep.unshift({t:'trophy',d:today()});sub='First Hard win! A Mancala medal went in your keepsake box.'}}
  else if(A===B){head=`Tie game, ${A} to ${B}`;rw=1}else{head=`Computer wins ${B} to ${A}`;rw=1;sub=g.lvl?'Tip: try to land your last shell in your own store to go again.':''}
  if((s.mcRw||0)>=8){rw=0;sub=sub||'Rewards are done for today. Play just for fun!'}else if(rw)s.mcRw=(s.mcRw||0)+1;
  if(rw)addHearts(rw,null);persist();(A>B||g.two)?S('yay'):S('heart');
  const card=document.querySelector('#s6mc .mcCard');const r=document.createElement('div');r.className='mcEnd';
  r.innerHTML=`<div class="mcEndIn"><h2>${head}</h2>${rw?`<p>+${rw} ${C.cur}</p>`:''}${sub?`<p class="small">${sub}</p>`:''}<button class="big" data-k="again">Play again</button><button class="big ghost" data-k="menu">Back</button></div>`;
  card.appendChild(r);r.querySelector('[data-k="again"]').onclick=()=>{S('tap');newGame(g.mode,g.lvl)};r.querySelector('[data-k="menu"]').onclick=()=>{S('tap');menu()}}
function menu(){const el=mk('s6mc','s6m');const s=D();g=null;busy=false;
  el.innerHTML=`<div class="card s6card"><h2>Shell Mancala</h2>
   <div class="mcPrev">${ICON.board}</div>
   <div class="small" style="font-weight:600">Play the computer</div>
   <div class="seg mcLv"><button data-l="0">Easy<small>win +3</small></button><button data-l="1">Medium<small>win +6</small></button><button data-l="2">Hard<small>win +12</small></button></div>
   <button class="big alt" data-k="two">Two players, one tablet</button>
   <div class="small">Wins: Easy ${s.mc.w[0]||0} · Medium ${s.mc.w[1]||0} · Hard ${s.mc.w[2]||0}${s.mc.best?' · Best win by '+s.mc.best:''}</div>
   <details class="mcHow"><summary>How to play</summary><p>Your cups are the bottom row. Your store is the big cup on the right. Tap a cup to pick up its shells and drop them one at a time, going right, into each cup, around the board. Skip the other player's store.</p><p>Last shell lands in your store: go again. Last shell lands in an empty cup on your side: capture it plus every shell in the cup across. When one side runs out, the game ends. Most shells in the store wins.</p></details>
   <button class="big ghost" data-k="back">Back</button></div>`;
  el.querySelectorAll('.mcLv button').forEach(b=>b.onclick=()=>{S('tap');newGame('ai',+b.dataset.l)});
  el.querySelector('[data-k="two"]').onclick=()=>{S('tap');newGame('two',0)};el.querySelector('[data-k="back"]').onclick=()=>{S('tap');hub()};openOv('s6mc')}
return{menu,newGame,get g(){return g},play,sim,aiPick}})();

/* ================= SISTER LINK ================= */
const Link=(()=>{
let gk=0,gc=0,entry=[];
function shell(inner){const el=mk('s6link','s6m');el.innerHTML=`<div class="card s6card">${inner}</div>`;openOv('s6link');return el}
function home(){const b=board(),s=D(),bi=((b.w%8)+8)%8,left=Math.max(0,3-(s.sent||0));
  const el=shell(`<h2>Sister Link</h2><p class="small">Codes are pictures you read out loud. Nothing goes on the internet.</p>
   <div class="s6wb"><div class="wbTop">${charmSVG(SBY[BOARDS[bi][1]],'#b8925a','s6ks sm')}<div><b>This week: ${BOARDS[bi][0]}</b><small>Team up to win the ${BOARDS[bi][0]} charm (+20 each)</small></div></div>
    <div class="wbHalf${b.mine?' ok':''}"><b>Your half</b><span>${b.t}</span><div class="meter"><i style="width:${Math.min(100,Math.round(b.c/b.n*100))}%"></i></div><em>${b.mine?'Done':Math.min(b.c,b.n)+'/'+b.n}</em></div>
    <div class="wbHalf${b.sis?' ok':''}"><b>Sister's half</b><span>She does hers in ${C.other}</span><em>${b.sis?'Done':'Waiting for her code'}</em></div>
    ${b.done?'<div class="wbDone">Board complete. Nice teamwork.</div>':b.mine?'<button class="big alt" data-k="mycode">Show my board code</button>':''}</div>
   ${R5btns(left)}<button class="big" data-k="send">Send a gift <small>(${left} left today)</small></button>
   <button class="big alt" data-k="enter">Enter a code</button>
   <button class="big ghost" data-k="back">Back</button>`);
  el.querySelector('[data-k="send"]').onclick=()=>{S('tap');if(left<=0){toast('3 gifts a day. More tomorrow!');return}maker()};
  el.querySelector('[data-k="enter"]').onclick=()=>{S('tap');entry=[];enter()};el.querySelector('[data-k="back"]').onclick=()=>{S('tap');hub()};
  const sc=el.querySelector('[data-k="sendc"]');if(sc)sc.onclick=()=>{S('tap');if(left<=0){toast('3 gifts a day. More tomorrow!');return}sendCol()};
  el.querySelectorAll('[data-fy]').forEach(b=>b.onclick=()=>{S('tap');const n=+b.dataset.fy;showCode(encode(G,3,32+n),'ferry',n)});
  const mc=el.querySelector('[data-k="mycode"]');if(mc)mc.onclick=()=>{S('tap');showCode(encode(G,1,b.w&63),'board')}}
function R5btns(left){if(typeof WORLD==='undefined'||!WORLD.sendList)return '';let h=`<button class="big alt" data-k="sendc">Send a ${G===0?'spinner':'stuffie'} <small>(${left} left today)</small></button>`;
  for(const n of [1,2,3])if(WORLD.ferryReady(n))h+=`<button class="big ghost" data-fy="${n}">Ferry stage ${n}: show my code</button>`;return h}
function sendCol(){const L=WORLD.sendList(),own=L.filter(o=>o.own);const what=G===0?'spinner':'stuffie';
  const el=shell(`<h2>Send a ${what}</h2><p class="small">${own.length?`Your sister gets a copy for her book. You keep yours. Shiny ones stay shiny.`:`You don’t have any yet. ${G===0?'Print one at the Print Shop or at home.':'Crochet one in a Stitch Studio.'}`}</p>
   <div class="r5send">${L.map(o=>`<button data-i="${o.i}" ${o.own?'':'disabled'} class="${o.shiny?'shy':''}">${o.own&&o.thumb?`<img src="${o.thumb}" alt="">`:'<div style="aspect-ratio:1;display:grid;place-items:center;opacity:.5">?</div>'}<small>${o.own?o.it.name:'???'}</small></button>`).join('')}</div>
   <button class="big ghost" data-k="back">Back</button>`);
  el.querySelector('[data-k="back"]').onclick=()=>{S('tap');home()};
  el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const s=D();if((s.sent||0)>=3)return toast('3 gifts a day. More tomorrow!');const o=L[+b.dataset.i];s.sent=(s.sent||0)+1;persist();S('yay');showCode(encode(G,3,o.i|(o.shiny?16:0)),'col',o.thumb)})}
function maker(){const kinds=G===0?MOLD.map(m=>m[0]):PAT,cols=G===0?PLA:PAL;
  const el=shell(`<h2>${G===0?'Print a gift':'String a gift'}</h2><div class="mkPrev">${giftSVG(G,gk*8+gc,'s6ks lg')}</div><div class="small mkName">${giftName(G,gk*8+gc)}</div>
   <div class="mkRow">${kinds.map((n,i)=>`<button data-a="${i}" class="${i===gk?'on':''}">${giftSVG(G,i*8+gc,'s6ks')}<small>${n}</small></button>`).join('')}</div>
   <div class="mkCols">${cols.map((c,i)=>`<button data-b="${i}" class="${i===gc?'on':''}" style="background:${G===0?c[1]:`linear-gradient(90deg,${c[1].join(',')})`}" aria-label="${c[0]}"></button>`).join('')}</div>
   <button class="big" data-k="make">Make the gift code</button><button class="big ghost" data-k="back">Back</button>`);
  el.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{S('tap');gk=+b.dataset.a;maker()});el.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{S('tap');gc=+b.dataset.b;maker()});
  el.querySelector('[data-k="back"]').onclick=()=>{S('tap');home()};
  el.querySelector('[data-k="make"]').onclick=()=>{const s=D();if((s.sent||0)>=3)return toast('3 gifts a day. More tomorrow!');s.sent=(s.sent||0)+1;persist();S('yay');showCode(encode(G,0,gk*8+gc),'gift',gk*8+gc)}}
function showCode(code,what,it){const el=shell(`<h2>${what==='board'?'Your board code':what==='ferry'?'Ferry stage '+it+' code':what==='col'?(G===0?'Spinner code':'Stuffie code'):'Gift code'}</h2>
   ${what==='gift'?`<div class="mkPrev sm">${giftSVG(G,it,'s6ks')}</div>`:what==='col'&&it?`<div class="mkPrev sm"><img src="${it}" style="width:90px;height:90px;object-fit:contain" alt=""></div>`:what==='ferry'?'<p class="small">Your sister types this in her game. You type in hers. Both ferries need both codes.</p>':''}
   <p class="small">Read these five pictures to your sister, in order. She taps them in under <b>Enter a code</b> in ${C.other}.</p>
   <div class="cdShow">${code.map((s,i)=>`<div><span class="n">${i+1}</span>${sym(s,'s6sym lg')}<b>${SYM[s][0]}</b></div>`).join('')}</div>
   <button class="big" data-k="ok">Done</button>`);el.querySelector('[data-k="ok"]').onclick=()=>{S('tap');home()}}
function enter(){const el=shell(`<h2>Enter a code</h2><p class="small">Tap the five pictures your sister reads to you.</p>
   <div class="cdSlots">${[0,1,2,3,4].map(i=>`<div class="${i===entry.length?'cur':''}">${entry[i]!=null?sym(entry[i])+`<b>${SYM[entry[i]][0]}</b>`:''}</div>`).join('')}</div>
   <div class="cdPad">${SYM.map((s,i)=>`<button data-s="${i}">${sym(i)}<small>${s[0]}</small></button>`).join('')}</div>
   <div class="crow2"><button class="big ghost" data-k="del">Undo</button><button class="big" data-k="open" ${entry.length<5?'disabled':''}>Open</button></div>
   <button class="big ghost" data-k="back">Back</button>`);
  el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{if(entry.length>=5)return;blip(800+entry.length*120,.06,'triangle',.08);entry.push(+b.dataset.s);enter()});
  el.querySelector('[data-k="del"]').onclick=()=>{S('tap');entry.pop();enter()};el.querySelector('[data-k="back"]').onclick=()=>{S('tap');home()};
  el.querySelector('[data-k="open"]').onclick=()=>redeem(entry.slice())}
function msg(t,sub,ok,art){const el=shell(`${art?`<div class="mkPrev">${art}</div>`:''}<h2>${t}</h2>${sub?`<p>${sub}</p>`:''}<button class="big" data-k="ok">${ok?'Nice':'OK'}</button>${ok?'':'<button class="big ghost" data-k="again">Try again</button>'}`);
  el.querySelector('[data-k="ok"]').onclick=()=>{S('tap');home()};const a=el.querySelector('[data-k="again"]');if(a)a.onclick=()=>{S('tap');entry=[];enter()}}
function redeem(code){const r=decode(code),s=D();
  if(!r||(r.kind===3&&typeof WORLD==='undefined')||(r.kind===2&&typeof S7==='undefined')){S('oops');return msg('Hmm, that code doesn’t work','Check the pictures with your sister and try again.',false)}
  if(r.g===G){S('oops');return msg('That code is from this game','Your sister types it into '+C.other+'.',false)}
  if(s.used.includes(r.v)){S('oops');return msg('Already opened','That code was used already. Ask for a new one.',false)}
  if(r.kind===2){s.used.push(r.v);persist();return S7.got(r)}
  if(r.kind===3){const bad=()=>{S('oops');return msg('Hmm, that code doesn’t work','Check the pictures with your sister and try again.',false)};
    if(r.item>=32){const n=r.item-32;if(n<1||n>3)return bad();s.used.push(r.v);persist();WORLD.ferryGot(n);S('yay');return msg('Your sister finished ferry stage '+n+'!','Gil says thanks. If you finished your part too, go see him.',true)}
    const res=WORLD.sisGot(r.item&15,!!(r.item&16));if(!res)return bad();s.used.push(r.v);persist();S('yay');
    return msg((res.isNew?'New from your sister: ':'From your sister: ')+res.it.name,((r.item&16)?'It’s SHINY! ':'')+'It’s in your book, under Sister. Show it off on a decor stand at home.',true,'<img src="'+WORLD.sisThumb(res.it)+'" style="width:130px;height:130px;object-fit:contain" alt="">')}
  if(r.kind===1){const b=board();if((b.w&63)!==r.item){S('oops');return msg('That board code is from another week','Ask your sister for this week’s code.',false)}
    s.used.push(r.v);b.sis=true;persist();checkBoard();S('yay');return msg('Your sister did her half!',b.done?'The board is complete. Charm added to your keepsake box. +20 '+C.cur:'Now finish your half: '+b.t,true,charmSVG(SBY[BOARDS[((b.w%8)+8)%8][1]]))}
  s.used.push(r.v);if(s.used.length>300)s.used.splice(0,100);s.keep.unshift({t:'gift',g:r.g,it:r.item,d:today()});
  let rw=0;if((s.giftRw||0)<5){s.giftRw=(s.giftRw||0)+1;rw=5;addHearts(5,null)}persist();try{WORLD.sisSync()}catch(e){}S('yay');
  msg('A gift from your sister!','A '+giftName(r.g,r.item)+(rw?'. +5 '+C.cur:'')+'. It’s in your keepsake box.',true,giftSVG(r.g,r.item,'s6ks lg'))}
function box(){const s=D();const items=s.keep.map(k=>k.t==='gift'?[giftSVG(k.g,k.it),giftName(k.g,k.it),'From your sister']:k.t==='charm'?[charmSVG(SBY[BOARDS[k.b][1]]),BOARDS[k.b][0]+' charm','Week board']:k.t==='pz'?[charmSVG(SBY.bead,'#c9a45a'),'Puzzle medal','Every level cleared']:[charmSVG(SBY.star,'#c9cfd6'),'Mancala medal','First Hard win']);
  const el=shell(`<h2>Keepsake box</h2>${items.length?`<div class="kpGrid">${items.map(i=>`<div>${i[0]}<b>${i[1]}</b><small>${i[2]}</small></div>`).join('')}</div>`:'<p class="small">Empty for now. Gifts from your sister, week board charms and Mancala medals go here.</p>'}
   <button class="big" data-k="back">Back</button>`);el.querySelector('[data-k="back"]').onclick=()=>{S('tap');hub()}}
return{home,box,enter,redeem,maker,msg,shell}})();

/* ================= PLAY TIME (warn, then the island goes to sleep) ================= */
const Timer=(()=>{
const GX=/Cay/.test(document.title)?'-cay':'',TK='charm-playtime-v1'+GX,SK='charm-limits-v1'+GX; /* R7: per game, even when both games share one web address */
const ld=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return{}}},sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let lim=Object.assign({on:true,stop:60},ld(SK)),t=ld(TK),lastIn=Date.now(),locked=false,lockPrev=null;
const warnAt=()=>Math.max(5,lim.stop-15);
function day(){if(t.day!==today()){t={day:today(),ms:0,warned:false,extra:0};sv(TK,t)}return t}
const cap=()=>(lim.stop+(day().extra||0))*60000;
function left(){if(!lim.on)return null;return Math.max(0,Math.ceil((cap()-day().ms)/60000))}
['pointerdown','keydown','touchstart'].forEach(e=>addEventListener(e,()=>{lastIn=Date.now()},{capture:true,passive:true}));
let lastTick=Date.now();
function tick(){const now=Date.now(),dt=Math.min(15000,now-lastTick);lastTick=now;day();
  if(!lim.on||locked||document.visibilityState!=='visible'||now-lastIn>90000||state==='title'||state==='loading')return;
  t.ms+=dt;sv(TK,t);const m=t.ms/60000;
  if(!t.warned&&m>=warnAt()+(t.extra||0)&&m<lim.stop+(t.extra||0)){t.warned=true;sv(TK,t);warn()}
  if(t.ms>=cap())lock()}
setInterval(tick,5000);
function warn(){const el=mk('s6warn','s6m');const l=left();el.innerHTML=`<div class="card s6card"><div class="mkPrev">${ICON.clock}</div><h2>${l} minutes left today</h2><p>The island gets sleepy soon. Good time to finish what you’re doing.</p><button class="big" data-k="ok">OK</button></div>`;
  el.classList.add('on');el.style.zIndex=40;el.querySelector('[data-k="ok"]').onclick=()=>{S('tap');el.classList.remove('on')};S('heart')}
function lock(){if(locked)return;locked=true;try{persist()}catch(e){}lockPrev=state;if(state==='play'){state='modal';modalReturn='play'}
  const el=mk('s6lock','s6sleep on');const tm=new Date();tm.setHours(24,0,0,0);
  el.innerHTML=`<div class="sky"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="moon"></div>
   <div class="slIn"><h1>The island is asleep</h1><p>That’s ${lim.stop+(day().extra||0)} minutes of play today. Everything is saved.<br>Come back tomorrow.</p>
   <button class="big ghost" data-k="gu">Grown-ups</button></div>`;el.classList.add('on');
  el.querySelector('[data-k="gu"]').onclick=()=>{S('tap');gate(()=>settings(true))}}
function unlock(){if(!locked)return;locked=false;const el=document.getElementById('s6lock');if(el)el.classList.remove('on');
  if(lockPrev==='play'&&!openId)closeModal();lockPrev=null}
/* grown-up check: hold, then a times question. Any grown-up can pass it, no PIN to forget. */
function gate(done){const a=6+((Math.random()*7)|0),b=12+((Math.random()*8)|0);const el=mk('s6gate','s6m');
  el.innerHTML=`<div class="card s6card"><h2>Grown-ups only</h2><p>What is ${a} × ${b}?</p><input id="s6gIn" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="Answer">
   <button class="big" data-k="ok">Hold for 2 seconds</button><button class="big ghost" data-k="x">Cancel</button></div>`;
  el.classList.add('on');el.style.zIndex=60;const okb=el.querySelector('[data-k="ok"]');let ht=null;
  const go=()=>{if(+el.querySelector('#s6gIn').value===a*b){el.classList.remove('on');done()}else{okb.textContent='Not quite. Hold again';S('oops')}};
  let t0=0;okb.addEventListener('pointerdown',e=>{e.preventDefault();t0=Date.now();okb.classList.add('hold');ht=setTimeout(()=>{t0=0;go()},2000)});
  okb.addEventListener('pointerup',()=>{okb.classList.remove('hold');clearTimeout(ht);if(t0&&Date.now()-t0>=1900){t0=0;go()}t0=0});
  ['pointerleave','pointercancel'].forEach(ev=>okb.addEventListener(ev,()=>{okb.classList.remove('hold');clearTimeout(ht);t0=0}));
  el.querySelector('[data-k="x"]').onclick=()=>el.classList.remove('on')}
function settings(fromLock){const el=mk('s6set','s6m');const used=Math.round(day().ms/60000);
  el.innerHTML=`<div class="card s6card"><h2>Play time</h2><p class="small">Played today: ${used} min${lim.on?' · limit '+(lim.stop+(day().extra||0))+' min':' · no limit'}</p>
   <div class="small" style="font-weight:600">Daily limit (a heads-up comes 15 minutes before)</div>
   <div class="seg s6lim">${[30,45,60,90,120].map(m=>`<button data-m="${m}" class="${lim.on&&lim.stop===m?'on':''}">${m}</button>`).join('')}<button data-m="0" class="${lim.on?'':'on'}">Off</button></div>
   <div class="small" style="font-weight:600">Just for today</div>
   <div class="seg"><button data-x="15">+15 min</button><button data-x="30">+30 min</button></div>
   <button class="big" data-k="done">Done</button></div>`;
  el.classList.add('on');el.style.zIndex=55;
  el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{S('tap');const m=+b.dataset.m;lim=m?{on:true,stop:m}:{on:false,stop:lim.stop};sv(SK,lim);day().warned=false;sv(TK,t);settings(fromLock)});
  el.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{S('tap');day();t.extra=(t.extra||0)+(+b.dataset.x);t.warned=false;sv(TK,t);toast('Added '+b.dataset.x+' minutes for today');settings(fromLock)});
  el.querySelector('[data-k="done"]').onclick=()=>{S('tap');el.classList.remove('on');if(locked&&(!lim.on||t.ms<cap()))unlock();guInfo()}}
function guInfo(){const e=document.getElementById('s6guInfo');if(e)e.textContent=lim.on?`Daily limit: ${lim.stop} min (heads-up at ${warnAt()}). Played today: ${Math.round(day().ms/60000)} min.`:`No daily limit set. Played today: ${Math.round(day().ms/60000)} min.`}
function boot(){day();if(lim.on&&t.ms>=cap())lock()}
return{left,lock,unlock,gate,settings,guInfo,boot,get locked(){return locked},addPlay(ms){day();t.ms+=ms;sv(TK,t);tick()},reset(){t={day:today(),ms:0,warned:false,extra:0};sv(TK,t)}}})();

/* ---------- hook into the game ---------- */
const _gt=goalTick;goalTick=function(k){_gt(k);try{onEvent(k)}catch(e){}};
{const b=document.createElement('button');b.className='icon';b.id='s6Btn';b.setAttribute('aria-label','Games and Sister Link');b.innerHTML=ICON.board;
 const tr=document.querySelector('#hud .tr');tr.insertBefore(b,tr.firstChild);b.onclick=()=>{audioUnlock();S('tap');if(state==='play')hub()}}
{const g=document.getElementById('s6guBtn');if(g)g.onclick=()=>{S('tap');Timer.gate(()=>Timer.settings(false))}}
const _og=openGrown;openGrown=function(f){_og(f);Timer.guInfo()};
Timer.boot();
return{hub,Mc,Link,Timer,board,encode,decode,onEvent,D,mk,openOv,closeOv,sym,SYM,ICON,MOLD}})();
window.__s6=S6;
