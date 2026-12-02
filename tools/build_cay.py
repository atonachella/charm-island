import re
base=open('/mnt/user-data/uploads/Charm Island/purrch/src/purrch-src.html').read()
tpl=open('cay-tpl.html').read()
css=base.split('<style>')[1].split('</style>')[0]
css=css[css.index('*/')+2:]
for a,b in [(':root{--a:#b79ce8;--b:#8fd9a8;--ink:#3b2a5c;',':root{--a:#ff4f5e;--b:#ffd23f;--ink:#3a1f2b;'),('background:#cdb8f5','background:#ffd7b0'),
 ('linear-gradient(#e9e0ff,#cfeedd)','linear-gradient(#ffe3c2,#bff0ee)'),('color:#6a4bb5','color:#e0364a'),('#title h1 span{color:#4fb27a}','#title h1 span{color:#f2a800}'),
 ('#efe8fb','#fff1dc'),('#f1eafd','#fff1dc'),('#f6f1ff','#fff5e6'),('#f3eefc','#fff5e6'),('#e6dcf7','#ffe6cc'),('background:#e9e0ff','background:#ffe3c2'),('color:#5b3fa0','color:#e0364a'),('rgba(40,20,70,.35)','rgba(70,30,20,.35)'),('rgba(60,30,110,.18)','rgba(110,40,30,.18)')]:
    assert a in css,a; css=css.replace(a,b)
css+="#title h1{font-size:clamp(42px,9vw,82px)}\n"
js=base.split('<script>\n{')[1]
parts=re.split(r'(/\* ================= .+? ================= \*/)',js)
sec={}
for i in range(1,len(parts),2):
    name=re.match(r'/\* ================= (.+?) =================',parts[i]).group(1)
    sec[name]=parts[i]+parts[i+1]
def get(n):return sec[n]
world=get('WORLD');wh=world[:world.index('const STAR_SPOTS')]
phys=get('PHYSICS')
a="  if(p.y<-8){p.copy(player.cp);player.vel.set(0,0,0);sfx.oops();toast('Whoops! Back you go')}"
assert a in phys
phys=phys.replace(a,"  if(p.y<-1.4){puff(new THREE.Vector3(p.x,-.6,p.z),'#d6ffff',10,2.4);p.copy(player.cp);player.vel.set(0,0,0);sfx.oops();toast('Splash! Back to the beach')}")
a=phys[phys.index('  // locked door bump'):phys.index('\n}',phys.index('  // locked door bump'))]
phys=phys.replace(a,'')
ui=get('UI');creator=ui[ui.index('/* creator */'):]
for a,b in [("$('playBtn').onclick=()=>{audioUnlock();sfx.tap();if(save.look)startPlay();else openCreator()};","$('playBtn').onclick=()=>{audioUnlock();sfx.tap();if(save.look)startPlay();else openCreator()};")]:
    assert a in creator
rep={'CSS':css,'RENDERER':get('RENDERER'),'SHARED GEOMETRY':get('SHARED GEOMETRY'),'AVATAR':get('AVATAR'),'PET MODELS':get('PET MODELS'),'LABEL SPRITES':get('LABEL SPRITES'),
 'WORLD_HELPERS':wh,'INPUT':get('INPUT'),'AUDIO':get('AUDIO'),'PHYSICS':phys,'FX':get('FX'),'CREATOR':creator,'QUALITY AUTO-TUNE':get('QUALITY AUTO-TUNE'),'WALL FADE':get('WALL FADE')}
for k,v in rep.items():
    t='/*@@'+k+'@@*/';assert t in tpl,k;tpl=tpl.replace(t,v)
assert '@@' not in tpl
open('cay-src.html','w').write(tpl);print(len(tpl))
