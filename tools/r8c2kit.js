/* ---------- R8c-2: building backs, lifeguard tower stairs, sea-glass caves (applied by s17.py) ---------- */
let BZ='';const CAVE=()=>GAME==='cay'&&BZ==='caves';
const RKP=()=>CAVE()?['#5f8483','#4f7274','#6d9492']:['#9c968a','#867f73','#aaa294'];
if(GAME==='cay'){const zc=D.zones.find(z=>z.id==='caves');if(zc)zc.ground=['#7a928b','rock',.6]}
/* merge every mesh in a temp group into one mesh per material, then add to par (cuts draw calls) */
function mergeTo(tg,par,shadow=true){const by=new Map();tg.updateMatrixWorld(true);
  tg.traverse(o=>{if(!o.isMesh)return;const k=o.material.uuid;if(!by.has(k))by.set(k,{m:o.material,L:[]});by.get(k).L.push(o)});
  for(const {m,L} of by.values()){let nv=0,ni=0;const parts=L.map(o=>{let g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);nv+=g.attributes.position.count;ni+=g.index.count;return g});
    const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),I=new Uint32Array(ni);let vo=0,io=0;
    for(const g of parts){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;P.set(p.array,vo*3);if(n)N.set(n.array,vo*3);if(u)U.set(u.array,vo*2);
      const ix=g.index.array;for(let i=0;i<ix.length;i++)I[io+i]=ix[i]+vo;vo+=p.count;io+=ix.length;g.dispose()}
    const G2=new THREE.BufferGeometry();G2.setAttribute('position',new THREE.BufferAttribute(P,3));G2.setAttribute('normal',new THREE.BufferAttribute(N,3));G2.setAttribute('uv',new THREE.BufferAttribute(U,2));G2.setIndex(new THREE.BufferAttribute(I,1));G2.computeBoundingSphere();
    const me=new THREE.Mesh(G2,m);me.castShadow=shadow;me.receiveShadow=true;par.add(me)}}
function tmpG(){return new THREE.Group()}

/* ---- shop backs + sides: windows w/ shutters + flower boxes, back door + step + lamp, corner trim, downspout, chimney ---- */
function shopBack(g,w,d,h,tm,awn,trim,lab){const t=tmpG(),bz=-d/2,sh=M(awn||trim,'wood',{scale:1,local:true}),st=M('#8d877c','rock',{scale:.5}),dk=M('#3b2c22','wood',{scale:1,local:true}),pipe=M('#6f7478','metal',{metal:.6,rough:.45});
  const fl=['#c8674a','#e0b450','#8fae6a','#b78bc0','#e6e0d6'].map(c=>M(c,null,{rough:.7}));
  for(const sx of [-1,1])for(const sz of [-1,1])box(.22,h,.22,tm,sx*w/2,h/2,sz*d/2,t);
  const win=(wx)=>{box(1.3,1.25,.1,tm,wx,2.05,bz-.04,t);box(1.08,1.03,.06,WM(),wx,2.05,bz-.08,t);box(1.5,.1,.3,tm,wx,1.38,bz-.15,t);
    for(const s of [-1,1]){box(.48,1.25,.06,sh,wx+s*.92,2.05,bz-.06,t);for(let k=0;k<3;k++)box(.4,.04,.03,dk,wx+s*.92,1.65+k*.4,bz-.1,t)}
    box(1.2,.24,.26,tm,wx,1.2,bz-.2,t);for(let i=0;i<4;i++)sph(.11,fl[(i+Math.round(wx*3+w))%5],wx-.42+i*.28,1.38,bz-.2,t)};
  const door=w>=6,slots=Math.max(1,Math.floor(w/2.4)),xs=[];for(let i=0;i<slots;i++)xs.push(-w/2+(i+.5)*w/slots);
  xs.forEach((wx,i)=>{if(door&&i===xs.length-1){box(1.2,2.25,.1,tm,wx,1.12,bz-.04,t);box(.95,2.05,.06,dk,wx,1.02,bz-.08,t);sph(.05,M('#c9a24a','metal',{metal:.9,rough:.3}),wx-.33,1.05,bz-.13,t);
      box(1.5,.16,.55,st,wx,.08,bz-.3,t);box(.16,.24,.16,dk,wx+.8,2.45,bz-.1,t);sph(.12,LM(),wx+.8,2.3,bz-.14,t)}else win(wx)});
  if(d>=4.5)for(const s of [-1,1]){const sx=s*(w/2+.02);box(.1,1.25,1.3,tm,sx,2.05,0,t);box(.06,1.03,1.08,WM(),sx+s*.04,2.05,0,t);box(.3,.1,1.5,tm,sx+s*.12,1.38,0,t)}
  cyl(.07,.07,h+.5,pipe,w/2-.35,(h+.5)/2,bz-.1,6,t);box(.22,.12,.3,pipe,w/2-.35,.06,bz-.22,t);
  box(.75,1.2,.75,st,-w/2+1.1,h+1.2,-d/4,t);box(.92,.12,.92,M('#5a524a','rock',{scale:.5}),-w/2+1.1,h+1.84,-d/4,t);
  box(w+.04,.12,.06,tm,0,1.05*1,bz-.02,t);
  if(lab==='RESCUE HOUSE'){const pw=M('#c8674a',null,{rough:.6});const pd=sph(.42,pw,0,h-1.05,bz-.06,t);pd.scale.set(1,.85,.25);for(const [dx,dy] of [[-.5,.42],[-.18,.68],[.18,.68],[.5,.42]]){const to=sph(.17,pw,dx,h-1.05+dy,bz-.06,t);to.scale.z=.25}}
  if(lab==='MAKER STUDIO'){const bc=['#e8879a','#5fb7c4','#e0b450','#8fae6a','#b49aff','#e0763a','#7fe0d0'];for(let i=0;i<9;i++){const a=(i/8-.5)*2.2;sph(.16,M(bc[i%7],null,{rough:.35}),Math.sin(a)*1.6,h-1.45+Math.cos(a)*.7,bz-.08,t)}
    box(3.6,.05,.05,dk,0,h-.62,bz-.06,t)}
  mergeTo(t,g)}

/* ---- lifeguard tower: real walkable stairs (8 steps of .34, under the .42 step-up) + rails, open gap in the deck rail ---- */
function towerR8(x,z,rot,lab){const g=grp(x,z,rot),t=tmpG(),wd=M('#e9e3d6','wood',{scale:1,local:true}),rd=M('#b0473b','wood',{scale:1,local:true});
  for(const sx of [-1,1])for(const sz of [-1,1])box(.18,2.6,.18,wd,sx*1,1.3,sz*1,t);box(2.6,.2,2.6,wd,0,2.6,0,t);
  box(2.6,.7,.08,rd,0,3.05,-1.26,t);for(const s of [-1,1]){box(.08,.7,2.6,rd,s*1.26,3.05,0,t);box(.7,.7,.08,rd,s*.95,3.05,1.26,t)}
  for(const sx of [-1,1])for(const sz of [-1,1])box(.1,1.6,.1,wd,sx*1.2,3.5,sz*1.2,t);
  for(const sx of [-1,1])box(.12,.12,1.6,wd,sx*1.2,1.2,0,t),box(1.9,.1,.1,wd,0,1.2,sx*1,t);
  const c=Math.cos(rot),s=Math.sin(rot),P=(lx,lz)=>[x+lx*c+lz*s,z-lx*s+lz*c],N=8,H=2.7/N,DZ=.72,Z0=1.66;
  for(let i=0;i<N;i++){const lz=Z0+(N-1-i)*DZ,top=H*(i+1);box(1.1,.08,DZ+.04,wd,0,top-.04,lz,t);box(1.1,H,.05,rd,0,top-H/2,lz+DZ/2-.02,t);const [px,pz]=P(0,lz);solid(px,pz,1.2,DZ,top)}
  const L=N*DZ,ang=Math.atan2(2.7,L);for(const sx of [-1,1]){const sg=box(.1,.3,Math.hypot(L,2.7)+.2,wd,sx*.6,1.3,Z0+L/2-.15,t);sg.rotation.x=ang;
    const hr=box(.07,.07,Math.hypot(L,2.7),rd,sx*.62,2.25,Z0+L/2-.1,t);hr.rotation.x=ang;for(let k=0;k<5;k++){const lz=Z0+.1+k*(L-.2)/4,y0=2.7-(lz-Z0+DZ/2)*2.7/L;box(.06,.9,.06,wd,sx*.62,Math.max(.45,y0+.45),lz,t)}}
  const rf=new THREE.Mesh(new THREE.ConeGeometry(2.2,.9,4),M('#e9e3d6','fabric',{scale:2}));rf.rotation.y=Math.PI/4;rf.position.y=4.7;t.add(rf);
  mergeTo(t,g);
  {const [px,pz]=P(0,0);col(px-1.3,2.4,pz-1.3,px+1.3,2.7,pz+1.3)}
  for(const [lx,lz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const [px,pz]=P(lx,lz);solid(px,pz,.3,.3,2.5)}
  if(lab){box(2.3,.42,.06,rd,0,4.02,1.22,g);plate(lab,'#ffffff',.3,g,0,4.02,1.26,2.1)}}

/* ---- sea caves: teal stone strata, sea-glass bits (glow a little at night), barnacles ---- */
let seaGM=null;const SGM=c=>(seaGM||(seaGM={}),seaGM[c]||(seaGM[c]=new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.28,roughness:.18,metalness:.05,transparent:true,opacity:.88})));
function caveDress(x,zz){const t=tmpG(),band=M('#8fb6ae','rock',{scale:.6,rough:.9}),band2=M('#3f6265','rock',{scale:.6,rough:.95}),bar=M('#e9e3d6',null,{rough:.8});
  const gc=['#7fe0d0','#a8e6cf','#5fb7c4','#cfe9f2','#b49aff','#9fd8ff'],sd=(x*13+zz*7)|0;
  for(const s of [-1,1]){for(const [y,m] of [[.9,band2],[1.9,band],[3.1,band],[3.7,band2]])box(1.86,.14,10.06,m,x+s*4.6,y,zz-2,t)}
  for(const [y,m] of [[1.6,band],[2.7,band2]])box(11.06,.12,1.86,m,x,y,zz-7.2,t);
  for(let i=0;i<34;i++){const s=i%2?1:-1,h1=hash(i*7+sd),h2=hash(i*13+sd),h3=hash(i*17+sd),b=sph(.07+h3*.07,SGM(gc[(i+sd)%6]),x+s*3.68,.25+h1*3.6,zz-2+(h2-.5)*9.4,t);b.scale.set(.35,1,1.25)}
  for(let i=0;i<14;i++){const h1=hash(i*5+sd+3),h2=hash(i*9+sd+1),b=sph(.07+hash(i*3+sd)*.06,SGM(gc[(i+2)%6]),x+(h1-.5)*9.8,1.25+h2*1.7,zz-6.28,t);b.scale.set(1.25,1,.35)}
  for(let i=0;i<18;i++){const s=i%2?1:-1,b=new THREE.Mesh(new THREE.ConeGeometry(.08+hash(i*3+sd)*.05,.14,6),bar);b.position.set(x+s*(3.66-hash(i+sd)*.06),.07,zz-2+(hash(i*11+sd)-.5)*9.4);t.add(b)}
  mergeTo(t,G,false)}
