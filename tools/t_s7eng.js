const {S7L,S7eng}=require('./s7eng.js');
function cands(e){const out=[];const {w,h,cell,adj,isP}=e;
  for(let i=0;i<w*h;i++){if(!isP(i))continue;
    // 2x2 loops
    const x=i%w,y=(i/w)|0;if(x<w-1&&y<h-1){const q=[i,i+1,i+1+w,i+w];if(q.every(j=>isP(j)&&cell[j].c===cell[i].c)&&q.every(j=>e.mask[j]))out.push({p:q,loop:true})}
    const dfs=(p)=>{if(p.length>=2)out.push({p:p.slice(),loop:false});if(p.length>=7)return;for(const j of adj(p[p.length-1]))if(!p.includes(j)&&isP(j)&&cell[j].c===cell[i].c){p.push(j);dfs(p);p.pop()}};
    dfs([i])}return out}
function score(e,cd){const g=e.goals(),need=new Set(g.filter(q=>q.t==='col'&&q.have<q.n).map(q=>q.c));
  const set=new Set(cd.p);const c=e.cell[cd.p[0]].c;if(cd.loop)for(let i=0;i<e.w*e.h;i++)if(e.isP(i)&&e.cell[i].c===c)set.add(i);
  let s=0;const hit=new Set();for(const i of set){s+=need.has(c)?3:.3;if(e.crust[i])s+=4;for(const j of e.adj(i))if(e.cell[j]&&e.cell[j].k==='r')hit.add(j);
    const x=i%e.w;for(let y=0;y<((i/e.w)|0);y++){const k=y*e.w+x;if(e.cell[k]&&e.cell[k].k==='d')s+=6}}
  s+=hit.size*3;return s+Math.random()*.2}
function play(li,seed){const e=S7eng(li,seed);while(e.moves>0&&!e.won()){const cs=cands(e);let b=null,bs=-1;for(const c of cs){const s=score(e,c);if(s>bs){bs=s;b=c}}e.apply(b.p,b.loop)}return{won:e.won(),ml:e.moves,st:e.won()?e.stars():0}}
const T=+process.argv[2]||60;
S7L.forEach((L,li)=>{let w=0,ml=0,st=[0,0,0,0];for(let k=0;k<T;k++){const r=play(li,k===0?null:k*31+li);if(r.won){w++;ml+=r.ml}st[r.st]++}
 console.log(String(li+1).padStart(2),'win',(w/T*100).toFixed(0).padStart(3)+'%','avgLeft',(w?ml/w:0).toFixed(1).padStart(5),'of',L.m,'stars0-3',st.join('/'))});
if(process.argv[3]){const li=+process.argv[3]-1;const h={};for(let k=0;k<80;k++){const e=S7eng(li,k*31+li);while(e.moves>0&&!e.won()){const cs=cands(e);let b=null,bs=-1;for(const c of cs){const s=score(e,c);if(s>bs){bs=s;b=c}}e.apply(b.p,b.loop)}if(!e.won()){const key=JSON.stringify(e.goals().map(q=>q.have+'/'+q.n))+' onboard:'+e.cell.filter(c=>c&&c.k==='d').length;h[key]=(h[key]||0)+1}}console.log(h)}
