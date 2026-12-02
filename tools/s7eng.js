//ENG>
/* ---------- S7 engine: pure logic, no DOM (tested headless by t_s7eng.js) ---------- */
/* Level rows: '.' piece  '_' hole  's' piece on crust  'b' rock(1 hit)  'B' rock(2 hits)  'd' drop item
   g: {col:[[color,n],...], crust:1, drop:n, rock:1}  m: moves  c: colors in play */
const S7L=[
 /* ---- world 1 ---- */
 {m:20,c:3,g:{col:[[0,14],[1,14]]},L:6},
 {m:20,c:4,g:{col:[[0,12],[2,12]]},L:6},
 {m:20,c:4,g:{col:[[1,15],[3,15]]},L:6},
 {m:20,c:4,g:{crust:1},L:['......','.ssss.','.s..s.','.s..s.','.ssss.','......']},
 {m:20,c:4,g:{drop:3},L:['..d...','......','......','......','......','......']},
 {m:22,c:4,g:{col:[[0,12],[1,12],[2,12]]},L:['__..__','_...._','......','......','_...._','__..__']},
 {m:26,c:4,g:{crust:1,col:[[3,12]]},L:['......','......','......','......','ssssss','ssssss']},
 {m:22,c:4,g:{drop:3,col:[[2,12]]},L:['.d..d.','......','......','......','......','......']},
 {m:24,c:4,g:{crust:1},L:['.......','.s.s.s.','..s.s..','.s.s.s.','..s.s..','.s.s.s.','.......']},
 {m:20,c:4,g:{drop:3},L:['_.d.d._','.......','.......','.......','.......','_....._']},
 {m:26,c:5,g:{col:[[0,10],[2,10],[4,10]]},L:6},
 {m:24,c:4,g:{crust:1,drop:3},L:['..d.d..','.sssss.','.s...s.','.s...s.','.s...s.','.sssss.','.......']},
 /* ---- world 2 ---- */
 {m:14,c:4,g:{rock:1},L:['......','......','.bbbb.','......','......','......']},
 {m:24,c:5,g:{col:[[1,13],[3,13]]},L:6},
 {m:16,c:4,g:{rock:1,crust:1},L:['......','..BB..','.s..s.','.s..s.','..ss..','......']},
 {m:34,c:5,g:{drop:3},L:['.d..d..','.......','.......','..._...','.......','.......','.......']},
 {m:26,c:5,g:{rock:1,col:[[0,12],[4,12]]},L:['_....._','.......','b.b.b.b','.......','.......','_....._']},
 {m:42,c:5,g:{crust:1},L:['ssssss','ssssss','ssssss','ssssss','ssssss','ssssss']},
 {m:24,c:4,g:{drop:3,rock:1},L:['.d..d.','......','BBBBBB','......','......','......']},
 {m:28,c:5,g:{col:[[0,18],[2,18],[4,18]]},L:7},
 {m:40,c:5,g:{crust:1,rock:1,drop:2},L:['..d.d..','.......','.b.b.b.','sssssss','sssssss','.......']},
 {m:30,c:5,g:{drop:3},L:['..d.d..','.......','_....._','__...__','_....._','.......','.......']},
 {m:28,c:5,g:{crust:1,rock:1,col:[[1,15]]},L:['.......','.BsssB.','.s...s.','.s.b.s.','.s...s.','.BsssB.','.......']},
 {m:42,c:5,g:{crust:1,rock:1,drop:3},L:['d.....d','.......','bBbBbBb','sssssss','s.....s','sssssss','.......']}
];
function S7rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function S7eng(li,seed){
  const D=S7L[li];let rows=typeof D.L==='number'?Array(D.L).fill('.'.repeat(D.L)):D.L;
  const h=rows.length,w=Math.max(...rows.map(r=>r.length));rows=rows.map(r=>r.padEnd(w,'_'));
  const N=w*h,mask=new Array(N).fill(0),crust=new Array(N).fill(0),cell=new Array(N).fill(null);
  const rnd=S7rng(seed==null?(li*7919+101):seed);let nid=1;
  const g=D.g,prog={col:(g.col||[]).map(()=>0),crust:0,drop:0,rock:0};
  let crustTot=0,rockTot=0,dropSpawned=0,moves=D.m;
  const P=c=>({id:nid++,k:'p',c});
  const rc=()=>(rnd()*D.c)|0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const ch=rows[y][x],i=y*w+x;if(ch==='_')continue;mask[i]=1;
    if(ch==='s'){crust[i]=1;crustTot++}
    if(ch==='b'||ch==='B'){cell[i]={id:nid++,k:'r',hp:ch==='b'?1:2};rockTot++}
    else if(ch==='d'&&g.drop){cell[i]={id:nid++,k:'d'};dropSpawned++}
    else cell[i]=null}
  /* initial pieces: avoid starting with too many ready squares, keep at least one pair */
  for(let i=0;i<N;i++)if(mask[i]&&!cell[i])cell[i]=P(rc());
  const adj=i=>{const x=i%w,y=(i/w)|0,r=[];if(x>0)r.push(i-1);if(x<w-1)r.push(i+1);if(y>0)r.push(i-w);if(y<h-1)r.push(i+w);return r.filter(j=>mask[j])};
  const isP=i=>cell[i]&&cell[i].k==='p';
  function hasMove(){for(let i=0;i<N;i++)if(isP(i))for(const j of adj(i))if(isP(j)&&cell[j].c===cell[i].c)return true;return false}
  function shuffle(){let tries=0;do{const ps=[];for(let i=0;i<N;i++)if(isP(i))ps.push(cell[i]);for(const p of ps)p.c=rc();tries++}while(!hasMove()&&tries<50)}
  if(!hasMove())shuffle();
  const bottomOf=x=>{for(let y=h-1;y>=0;y--)if(mask[y*w+x])return y*w+x;return -1};
  const onBoard=k=>cell.filter(c=>c&&c.k===k).length;
  function gravity(){for(let x=0;x<w;x++){const col=[];for(let y=0;y<h;y++)if(mask[y*w+x])col.push(y*w+x);
    const ents=col.map(i=>cell[i]).filter(Boolean);for(const i of col)cell[i]=null;
    for(let k=0;k<ents.length;k++)cell[col[col.length-ents.length+k]]=ents[k]}}
  function refill(spawned){const order=[];for(let y=h-1;y>=0;y--)for(let x=0;x<w;x++){const i=y*w+x;if(mask[i]&&!cell[i])order.push(i)}
    let force=g.drop&&dropSpawned<g.drop&&onBoard('d')===0;
    for(const i of order){let e;
      if(g.drop&&dropSpawned<g.drop&&onBoard('d')<2&&(force||rnd()<.3)){e={id:nid++,k:'d'};dropSpawned++;force=false}
      else e=P(rc());cell[i]=e;spawned.push(e.id)}}
  function collect(got){let any=false;for(let x=0;x<w;x++){const b=bottomOf(x);if(b>=0&&cell[b]&&cell[b].k==='d'){got.push({id:cell[b].id,i:b});cell[b]=null;prog.drop++;any=true}}return any}
  /* path: array of cell indexes, loop flag */
  function canAdd(path,i){if(!isP(i))return false;if(!path.length)return true;const last=path[path.length-1];
    if(!adj(last).includes(i))return false;if(cell[i].c!==cell[path[0]].c)return false;return true}
  function apply(path,loop){if(path.length<2||moves<=0)return null;const c=cell[path[0]].c;const set=new Set(path);
    if(loop)for(let i=0;i<N;i++)if(isP(i)&&cell[i].c===c)set.add(i);
    const ev={cleared:[],hits:[],broke:[],crust:[],got:[],spawned:[],shuffled:false,c,loop};
    const ci=(g.col||[]).findIndex(q=>q[0]===c);
    for(const i of set){ev.cleared.push({id:cell[i].id,i,c});cell[i]=null;if(ci>=0)prog.col[ci]++;if(crust[i]){crust[i]=0;prog.crust++;ev.crust.push(i)}}
    const hit=new Set();for(const i of set)for(const j of adj(i))if(cell[j]&&cell[j].k==='r')hit.add(j);
    for(const j of hit){const r=cell[j];r.hp--;if(r.hp<=0){ev.broke.push({id:r.id,i:j});cell[j]=null;prog.rock++}else ev.hits.push({id:r.id,i:j})}
    /* nudge: a pearl/plush next to a cleared dot sinks one row (no corner traps) */
    const nud=new Set();for(const i of set)for(const j of adj(i))if(cell[j]&&cell[j].k==='d')nud.add(j);
    for(const j of [...nud].sort((p,q)=>q-p)){let b=j+w;while(b<N&&!mask[b])b+=w;if(b<N&&cell[b]&&cell[b].k==='p'){const t=cell[b];cell[b]=cell[j];cell[j]=t}}
    moves--;
    for(let k=0;k<20;k++){gravity();if(collect(ev.got))continue;refill(ev.spawned);gravity();if(!collect(ev.got))break}
    if(!hasMove()){shuffle();ev.shuffled=true}
    return ev}
  function goals(){const r=[];(g.col||[]).forEach((q,k)=>r.push({t:'col',c:q[0],n:q[1],have:Math.min(q[1],prog.col[k])}));
    if(g.crust)r.push({t:'crust',n:crustTot,have:prog.crust});if(g.drop)r.push({t:'drop',n:g.drop,have:Math.min(g.drop,prog.drop)});
    if(g.rock)r.push({t:'rock',n:rockTot,have:prog.rock});return r}
  const won=()=>goals().every(q=>q.have>=q.n);
  const stars=()=>{const ml=moves;return ml>=Math.ceil(D.m*.3)?3:ml>=Math.ceil(D.m*.15)?2:1};
  return{w,h,mask,crust,cell,adj,isP,canAdd,apply,goals,won,stars,hasMove,get moves(){return moves},D,li}}
//<ENG
if(typeof module!=='undefined')module.exports={S7L,S7eng,S7rng};
