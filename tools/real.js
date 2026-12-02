/* REAL — shared realism engine for Purrch + Cay (S5). Procedural only, no downloads. */
window.REAL=(function(){
const T=THREE;
const uT={value:0};
/* ---------- tileable noise -> canvas textures ---------- */
function rng(seed){let s=seed>>>0||1;return()=>((s=Math.imul(s^s>>>15,2246822507)^Math.imul(s^s>>>13,3266489909),(s^=s>>>16)>>>0)/4294967296)}
function vnoise(N,cell,seed){ // tileable value noise, returns Float32Array N*N in 0..1
  const r=rng(seed),g=N/cell,grid=new Float32Array(g*g);for(let i=0;i<grid.length;i++)grid[i]=r();
  const out=new Float32Array(N*N);
  for(let y=0;y<N;y++){const fy=y/cell,y0=fy|0,ty=fy-y0,sy=ty*ty*(3-2*ty),y1=(y0+1)%g;
    for(let x=0;x<N;x++){const fx=x/cell,x0=fx|0,tx=fx-x0,sx=tx*tx*(3-2*tx),x1=(x0+1)%g;
      const a=grid[y0*g+x0],b=grid[y0*g+x1],c=grid[y1*g+x0],d=grid[y1*g+x1];
      out[y*N+x]=(a+(b-a)*sx)*(1-sy)+(c+(d-c)*sx)*sy}}
  return out}
function fbm(N,seed,cells,amps){const out=new Float32Array(N*N);let tot=0;cells.forEach((c,i)=>{const n=vnoise(N,c,seed+i*97);const a=amps[i];tot+=a;for(let k=0;k<out.length;k++)out[k]+=n[k]*a});for(let k=0;k<out.length;k++)out[k]/=tot;return out}
const texCache={};
function canvasTex(kind){
  if(texCache[kind])return texCache[kind];
  const N=256,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');const img=x.createImageData(N,N),D=img.data;
  let f;const R=rng(kind.length*131+7);
  const put=(fn)=>{for(let y=0;y<N;y++)for(let i=0;i<N;i++){const v=Math.max(0,Math.min(1,fn(i,y,y*N+i)));const k=(y*N+i)*4;D[k]=D[k+1]=D[k+2]=v*255;D[k+3]=255}};
  if(kind==='sand'){const a=fbm(N,11,[64,32,8,4,2],[.3,.25,.2,.15,.25]);const rip=vnoise(N,32,5);put((i,y,k)=>.80+(a[k]-.5)*.32+Math.sin((y+rip[k]*40)*.19)*.025)}
  else if(kind==='wood'){const g=fbm(N,21,[128,32,4],[.2,.5,.3]);const H=32;const tones=[];for(let p=0;p<8;p++)tones.push(.80+R()*.16);
    put((i,y,k)=>{const p=(y/H)|0,inP=y%H;const off=(p*61)%N;const gi=g[(y*N+((i+off)%N))];let v=tones[p]+Math.sin(((i+off)*.04+gi*6)+inP*.35)*.035+(gi-.5)*.12;if(inP<2)v*=.45;const seam=((i+p*97)%N);if(seam<2&&p%2)v*=.5;return v})}
  else if(kind==='plaster'){const a=fbm(N,31,[128,64,16,4],[.35,.3,.15,.2]);put((i,y,k)=>.86+(a[k]-.5)*.22)}
  else if(kind==='rock'){const a=fbm(N,41,[128,64,32,8,4],[.3,.25,.2,.15,.1]);const b=vnoise(N,32,9);put((i,y,k)=>{let v=.62+(a[k]-.5)*.7;const cr=Math.abs(b[k]-.5);if(cr<.018)v*=.55;return v})}
  else if(kind==='grass'){const a=fbm(N,51,[64,16,4,2],[.3,.3,.2,.2]);put((i,y,k)=>.7+(a[k]-.5)*.5+(((i*7+y*3)%11)<2?-.08:0))}
  else if(kind==='fabric'){const a=fbm(N,61,[64,8],[.5,.5]);put((i,y,k)=>.84+(a[k]-.5)*.12+((i%4<2)!==(y%4<2)?.05:-.05))}
  else if(kind==='bark'){const a=fbm(N,71,[64,16,4],[.4,.3,.3]);put((i,y,k)=>{const ring=(y%22);let v=.72+(a[k]-.5)*.35;if(ring<3)v*=.7;return v})}
  else if(kind==='fur'){const a=fbm(N,81,[64,16,4,2],[.35,.25,.2,.2]);put((i,y,k)=>.86+(a[k]-.5)*.28+(((i+y*2)%5)<1?-.04:0))}
  else if(kind==='metal'){const a=fbm(N,91,[64,8,2],[.4,.3,.3]);put((i,y,k)=>.8+(a[k]-.5)*.3)}
  else if(kind==='tile'){const a=fbm(N,101,[64,8],[.5,.5]);put((i,y,k)=>{const g=(i%64<3||y%64<3);return g?.55:.88+(a[k]-.5)*.12+((((i/64)|0)+((y/64)|0))%2?.03:-.02)})}
  else if(kind==='terra'){const a=fbm(N,111,[64,16,4],[.4,.3,.3]);put((i,y,k)=>.8+(a[k]-.5)*.3)}
  else put(()=>1);
  x.putImageData(img,0,0);
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.generateMipmaps=true;t.needsUpdate=true;
  return texCache[kind]=t}
/* ---------- shader patching: triplanar texture + bump, caustics ---------- */
const PERT=`vec3 rPerturb(vec3 sp,vec3 sn,vec2 dH,float fd){vec3 sx=normalize(dFdx(sp)),sy=normalize(dFdy(sp));vec3 r1=cross(sy,sn),r2=cross(sn,sx);float det=dot(sx,r1)*fd;vec3 gr=sign(det)*(dH.x*r1+dH.y*r2);return normalize(abs(det)*sn-gr);}`;
const CAUS=`float rCaus(vec2 p){p*=1.1;vec2 i=p;float c=1.;float inten=.005;for(int n=0;n<4;n++){float t=uRT*(1.-(3.5/float(n+1)));i=p+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));c+=1./length(vec2(p.x/(sin(i.x+t)/inten),p.y/(cos(i.y+t)/inten)));}c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}`;
function patch(m,o){
  m.userData.real=o;
  m.customProgramCacheKey=()=>'real'+(o.tex||'')+(o.local?'L':'')+(o.caus?'C':'');
  m.onBeforeCompile=sh=>{
    sh.uniforms.uRT=uT;
    if(o.tex){sh.uniforms.rTex={value:canvasTex(o.tex)};sh.uniforms.rScale={value:o.scale||.5};sh.uniforms.rBump={value:o.bump==null?.9:o.bump}}
    if(o.caus)sh.uniforms.uCaus={value:new T.Color(o.caus)};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRWP;varying vec3 vRWN;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>\n${o.local?'vRWP=transformed;vRWN=normalize(objectNormal);':'vRWP=(modelMatrix*vec4(transformed,1.)).xyz;vRWN=normalize(mat3(modelMatrix)*objectNormal);'}`);
    let fs=sh.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vRWP;varying vec3 vRWN;uniform float uRT;${o.tex?'uniform sampler2D rTex;uniform float rScale;uniform float rBump;':''}${o.caus?'uniform vec3 uCaus;':''}\n${PERT}\n${o.caus?CAUS:''}`);
    if(o.tex){
      fs=fs.replace('#include <map_fragment>',`#include <map_fragment>
        vec3 rw=pow(abs(normalize(vRWN)),vec3(4.));rw/=(rw.x+rw.y+rw.z);vec3 rp=vRWP*rScale;
        vec4 rt=texture2D(rTex,rp.zy)*rw.x+texture2D(rTex,rp.xz)*rw.y+texture2D(rTex,rp.xy)*rw.z;
        diffuseColor.rgb*=rt.rgb*1.12;float rH=dot(rt.rgb,vec3(.333));`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(.55-rH)*.35,.05,1.);')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec2 dH=vec2(dFdx(rH),dFdy(rH))*rBump;normal=rPerturb(-vViewPosition,normal,dH,faceDirection);}');
    }
    if(o.caus)fs=fs.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=uCaus*min(rCaus(vRWP.xz),1.2)*.5*max(0.,normal.y*.5+.5);');
    sh.fragmentShader=fs};
  m.needsUpdate=true;return m}
/* ---------- material factory ---------- */
const matCache={};
function mat(color,kind,o={}){
  const key=[color,kind,o.rough,o.metal,o.scale,o.local,o.caus,o.bump,o.emissive].join('|');
  if(!o.nocache&&matCache[key])return matCache[key];
  const m=new T.MeshStandardMaterial({color,roughness:o.rough==null?(kind==='metal'?.45:.85):o.rough,metalness:o.metal||0,transparent:!!o.transparent,opacity:1,side:o.side||T.FrontSide,emissive:o.emissive||0});
  if(kind||o.caus)patch(m,{tex:kind,scale:o.scale,local:o.local,caus:o.caus,bump:o.bump});
  if(!o.nocache)matCache[key]=m;return m}
/* Toon -> Standard swap so every existing toon() call goes PBR */
class RealMat extends T.MeshStandardMaterial{constructor(p={}){const q=Object.assign({},p);delete q.gradientMap;if(q.roughness==null)q.roughness=.78;super(q)}}
T.MeshToonMaterial=RealMat;
/* ---------- renderer / lights / sky / env ---------- */
const SKY={top:'#3f8fd6',hor:'#cfe6f0',bot:'#e8dcc4',sun:new T.Vector3(.55,.62,.35).normalize(),sunCol:'#ffe6c0'};
let sky=null,env=null,skyMat=null;
function skyMaterial(){return new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
  uniforms:{top:{value:new T.Color(SKY.top)},hor:{value:new T.Color(SKY.hor)},bot:{value:new T.Color(SKY.bot)},sunDir:{value:SKY.sun},sunCol:{value:new T.Color(SKY.sunCol)}},
  vertexShader:`varying vec3 vD;void main(){vD=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}`,
  fragmentShader:`uniform vec3 top,hor,bot,sunCol,sunDir;varying vec3 vD;void main(){vec3 d=normalize(vD);float y=d.y;vec3 c=y>0.?mix(hor,top,pow(clamp(y,0.,1.),.55)):mix(hor,bot,pow(clamp(-y,0.,1.),.4));float s=max(dot(d,sunDir),0.);c+=sunCol*(pow(s,900.)*8.+pow(s,24.)*.35+pow(s,4.)*.08);gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`})}
function setup(renderer,scene,{hemi,sun,skyTop,skyHor,skyBot}={}){
  if(skyTop)SKY.top=skyTop;if(skyHor)SKY.hor=skyHor;if(skyBot)SKY.bot=skyBot;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.type=T.PCFSoftShadowMap;
  skyMat=skyMaterial();
  sky=new T.Mesh(new T.SphereGeometry(250,32,16),skyMat);sky.frustumCulled=false;sky.renderOrder=-10;sky.onBeforeRender=(r,s,cam)=>{sky.position.copy(cam.position)};
  scene.add(sky);
  // image-based light from the sky
  const pm=new T.PMREMGenerator(renderer);const es=new T.Scene();const sk2=new T.Mesh(new T.SphereGeometry(10,32,16),skyMaterial());es.add(sk2);
  const gnd=new T.Mesh(new T.CircleGeometry(9,16),new T.MeshBasicMaterial({color:SKY.bot}));gnd.rotation.x=-Math.PI/2;gnd.position.y=-1;es.add(gnd);
  env=pm.fromScene(es,.02).texture;scene.environment=env;pm.dispose();
  if(hemi){hemi.intensity=.55;hemi.color.set('#cfe3ff');hemi.groundColor.set('#a08a68')}
  if(sun){sun.intensity=3.0;sun.color.set('#fff0d8');sun.shadow.radius=3;sun.shadow.bias=-.0004;sun.shadow.normalBias=.04}
  scene.fog=new T.Fog(SKY.hor,55,190);scene.background=null;
  return {sky,env}}
function skyVisible(v,scene){if(sky)sky.visible=v;if(scene)scene.environment=v?env:env}
/* ---------- water ---------- */
function water(o={}){
  const size=o.size||420,seg=o.seg||128;const g=new T.PlaneGeometry(size,size,seg,seg);g.rotateX(-Math.PI/2);
  const m=new T.ShaderMaterial({fog:true,
    uniforms:T.UniformsUtils.merge([T.UniformsLib.fog,{uDeep:{value:new T.Color(o.deep||'#0b4f6c')},uShallow:{value:new T.Color(o.shallow||'#2bb3b1')},uSky:{value:new T.Color(o.sky||SKY.hor)},uSand:{value:new T.Color(o.sand||'#d9c49a')},
      uSun:{value:SKY.sun},uSunCol:{value:new T.Color('#fff4e0')},uR:{value:o.r||26},uC:{value:new T.Vector2(o.cx||0,o.cz||0)},uDepthR:{value:o.depthR||22}}]),
    vertexShader:`uniform float uRT;varying vec3 vW;
      #include <fog_pars_vertex>
      void main(){vec4 w=modelMatrix*vec4(position,1.);float h=sin(w.x*.33+uRT*1.1)*.055+sin(w.z*.41-uRT*.85)*.045+sin((w.x+w.z)*.9+uRT*1.7)*.02;w.y+=h;vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader:`uniform float uRT,uR,uDepthR;uniform vec2 uC;uniform vec3 uDeep,uShallow,uSky,uSand,uSun,uSunCol;varying vec3 vW;
      #include <common>
      #include <fog_pars_fragment>
      float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
      float wh(vec2 p){return vn(p*.55+uRT*vec2(.11,.07))*.55+vn(p*1.6-uRT*vec2(.09,.16))*.3+vn(p*4.1+uRT*vec2(.3,-.2))*.15;}
      void main(){vec2 q=vW.xz;float e=.12;
        vec3 N=normalize(vec3(-(wh(q+vec2(e,0.))-wh(q-vec2(e,0.)))*1.6,1.,-(wh(q+vec2(0.,e))-wh(q-vec2(0.,e)))*1.6));
        vec3 V=normalize(cameraPosition-vW);float fr=.03+.97*pow(1.-max(dot(N,V),0.),5.);
        float d=length(q-uC)-uR;float dep=smoothstep(0.,uDepthR,d);
        vec3 base=mix(uShallow,uDeep,dep);base=mix(uSand,base,smoothstep(-1.2,3.5,d));
        vec3 col=mix(base,uSky,clamp(fr*.9,0.,1.));
        vec3 H=normalize(uSun+V);col+=uSunCol*(pow(max(dot(N,H),0.),220.)*3.+pow(max(dot(N,H),0.),30.)*.08);
        float band=1.-smoothstep(-.6,1.8+sin(uRT*.7+q.x*.2)*.5,d);float fn=vn(q*2.6+vec2(uRT*.25,0.))*.6+vn(q*7.+uRT*.4)*.4;
        float foam=smoothstep(.5,.75,fn+band*.55)*band;col=mix(col,vec3(.95,.97,.97),foam*.8);
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`});
  m.uniforms.uRT=uT;
  const w=new T.Mesh(g,m);w.receiveShadow=false;return w}
/* ---------- geometry helpers ---------- */
function n3(x,y,z,s){return Math.sin(x*1.7+s)*Math.sin(y*2.3+s*1.3)*Math.sin(z*1.9+s*.7)+.5*Math.sin(x*3.9+s*2.1)*Math.sin(y*4.3+s)*Math.sin(z*3.7+s*1.7)}
const rockCache={};
function rockGeo(seed=1,detail=2){const k=seed+'_'+detail;if(rockCache[k])return rockCache[k];
  const g=new T.IcosahedronGeometry(1,detail);const p=g.attributes.position,v=new T.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=n3(v.x,v.y,v.z,seed);v.multiplyScalar(1+n*.22);if(v.y<-.3)v.y=-.3-(v.y+.3)*.3;p.setXYZ(i,v.x,v.y,v.z)}
  g.computeVertexNormals();return rockCache[k]=g}
function rock(color,sx,sy,sz,seed){const m=new T.Mesh(rockGeo(seed||1),mat(color,'rock',{scale:.7,rough:.92}));m.scale.set(sx,sy,sz);m.rotation.y=seed||0;m.castShadow=m.receiveShadow=true;return m}
function frondTex(){if(texCache.frond)return texCache.frond;const c=document.createElement('canvas');c.width=128;c.height=512;const x=c.getContext('2d');
  x.strokeStyle='#fff';x.lineCap='round';x.lineWidth=5;x.beginPath();x.moveTo(64,512);x.lineTo(64,0);x.stroke();
  for(let i=0;i<46;i++){const y=500-i*10.8,len=(1-Math.abs(i/46-.45)*1.4)*58+8;x.lineWidth=5-i*.06;for(const s of[-1,1]){x.beginPath();x.moveTo(64,y);x.quadraticCurveTo(64+s*len*.5,y-10,64+s*len,y-24+((i*7)%5));x.stroke()}}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return texCache.frond=t}
function frondGeo(len,w,droop){const g=new T.PlaneGeometry(w,len,4,12);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i)+len/2;const t=y/len;const z=-droop*t*t*len+Math.abs(x)*.35;p.setXYZ(i,x,z,y)} // length along +Z, droop on Y
  g.computeVertexNormals();return g}
function palm(o={}){const s=o.s||1,lean=o.lean==null?.5:o.lean,h=(o.h||4.2)*s;const g=new T.Group();
  const tg=new T.CylinderGeometry(.13*s,.2*s,h,10,16,false);tg.translate(0,h/2,0);const p=tg.attributes.position;
  for(let i=0;i<p.count;i++){const y=p.getY(i),t=y/h;p.setX(i,p.getX(i)+lean*t*t*h*.35)}tg.computeVertexNormals();
  const trunk=new T.Mesh(tg,mat('#8a7458','bark',{scale:1.6,rough:.95}));trunk.castShadow=trunk.receiveShadow=true;g.add(trunk);
  const top=new T.Vector3(lean*h*.35,h,0);
  const fm=new T.MeshStandardMaterial({color:o.leaf||'#4f7d38',map:frondTex(),alphaTest:.45,side:T.DoubleSide,roughness:.75});
  const n=o.n||9;for(let i=0;i<n;i++){const f=new T.Mesh(frondGeo(2.6*s*(.85+((i*37)%10)/40),.95*s,.32+((i*13)%7)/20),fm);f.position.copy(top);f.rotation.order='YXZ';f.rotation.y=i/n*Math.PI*2+(i%2)*.2;f.rotation.x=-.35+((i*11)%5)*.08;f.castShadow=true;g.add(f)}
  const nm=mat('#5a4326',null,{rough:.7});for(let i=0;i<3;i++){const c=new T.Mesh(new T.SphereGeometry(.13*s,12,10),nm);c.position.set(top.x+Math.cos(i*2.1)*.17*s,top.y-.22*s,Math.sin(i*2.1)*.17*s);c.castShadow=true;g.add(c)}
  return g}
function cloudTex(){if(texCache.cloud)return texCache.cloud;const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');const R=rng(3);
  for(let i=0;i<26;i++){const cx=40+R()*176,cy=70+(R()-.5)*30-Math.sin((cx-40)/176*Math.PI)*24,r=18+R()*26;const gr=x.createRadialGradient(cx,cy,0,cx,cy,r);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.beginPath();x.arc(cx,cy,r,0,7);x.fill()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return texCache.cloud=t}
function cloud(scale=1){const s=new T.Sprite(new T.SpriteMaterial({map:cloudTex(),transparent:true,depthWrite:false,fog:false,opacity:.9}));s.scale.set(42*scale,21*scale,1);return s}
function tuft(color='#7c8a4a',s=1){const g=new T.Group();const m=mat(color,null,{rough:.9,side:T.DoubleSide});const geo=new T.ConeGeometry(.025,1,3);
  for(let i=0;i<9;i++){const b=new T.Mesh(geo,m);const a=i*2.4,l=(.45+((i*7)%5)*.1)*s;b.scale.set(1,l,1);b.position.set(Math.cos(a)*.08*s,l/2,Math.sin(a)*.08*s);b.rotation.set(Math.sin(a)*.4,0,Math.cos(a)*.4);g.add(b)}return g}
/* ---------- labels ---------- */
function label(text,o={}){const size=o.size||40,pad=o.pad||16;const c=document.createElement('canvas'),x=c.getContext('2d');const font=`600 ${size}px "Segoe UI",system-ui,-apple-system,Roboto,sans-serif`;x.font=font;
  const tw=Math.ceil(x.measureText(text).width);c.width=tw+pad*2.4;c.height=size+pad*1.3;x.font=font;
  if(o.bg!==null){x.fillStyle=o.bg||'rgba(18,22,28,.72)';x.beginPath();const r=10;x.roundRect?x.roundRect(0,0,c.width,c.height,r):x.rect(0,0,c.width,c.height);x.fill()}
  x.fillStyle=o.fg||'#ffffff';x.textAlign='center';x.textBaseline='middle';x.fillText(text,c.width/2,c.height/2+1);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.userData={w:c.width,h:c.height};return t}
function tick(t){uT.value=t}
return {uT,mat,patch,canvasTex,setup,skyVisible,water,rock,rockGeo,palm,cloud,tuft,label,tick,SKY}})();
