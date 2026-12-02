// list every new R5 point (zone-local) for the placement check
global.window={};const fs=require('fs');
const load=f=>{new Function(fs.readFileSync(f,'utf8')+';global.WD=WDATA')();return global.WD};
const A=load('wdata.r5.js');const Aj=JSON.parse(JSON.stringify(A));const B=load('wdata.js');const out={};
for(const g of ['purrch','cay']){const a=Aj[g],b=B[g],L=[];
 for(const z of b.zones){const old=(a.zones.find(x=>x.id===z.id).props||[]).map(p=>JSON.stringify(p));for(const p of z.props||[]){if(old.includes(JSON.stringify(p)))continue;const q=(p[0]==='ifc'||p[0]==='if')?p[2]:p;L.push([z.id,q[1],q[2],p[0]==='ifc'?'ifc:'+q[0]:q[0]])}}
 const oldN=a.npcs.map(n=>n.id),oldI=a.items.map(i=>i.id),oldP=a.puz.map(p=>p.id+p.z),oldQ=a.quests.map(q=>q.id);
 for(const n of b.npcs)if(!oldN.includes(n.id))L.push([n.z,n.p[0],n.p[1],'npc '+n.id]);
 for(const i of b.items)if(!oldI.includes(i.id)&&i.z)L.push([i.z,i.p[0],i.p[1],'item '+i.id]);
 for(const p of b.puz)if(!oldP.includes(p.id+p.z)){for(const q of p.pads||p.knobs)L.push([p.z,q[0],q[1],'puz '+p.id]);if(p.card)L.push([p.z,p.card[0],p.card[1],'card '+p.id])}
 for(const q of b.quests)if(!oldQ.includes(q.id))for(const s of q.steps){if(s.at&&s.at[0]!=='home'||s.do==='use')L.push([s.at[0],s.at[1],s.at[2],'use '+q.id]);if(s.pts)for(const t of s.pts)L.push([t[0],t[1],t[2],'trail '+q.id])}
 out[g]=L}
fs.writeFileSync('/tmp/pts.json',JSON.stringify(out));console.log(out.purrch.length,out.cay.length)
