# R5 test: the link (sister codes, doors, ferry, sister quests, homes, decor, Gil). python -u t_r5.py <purrch|cay> [portrait]
import asyncio,sys,json
from playwright.async_api import async_playwright
GAME=sys.argv[1];W,H=(800,1280) if 'portrait' in sys.argv else (1280,800);tag=GAME+('-p' if H>W else '')
async def run():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':W,'height':H});errs=[];reqs=[]
    pg.on('console',lambda m: errs.append(m.text) if m.type=='error' and 'GPU stall' not in m.text else None)
    pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
    pg.on('request',lambda r: reqs.append(r.url) if not r.url.startswith(('file:','data:','blob:')) else None)
    await pg.add_init_script('window.__s6fast=true');await pg.goto(f'file:///home/claude/build/{GAME}.html');await pg.wait_for_timeout(2500)
    await pg.click('#playBtn');await pg.wait_for_timeout(500);await pg.click('#doneBtn');await pg.wait_for_timeout(1500)
    ev=lambda c: pg.evaluate('c=>window.__wev(c)',c)
    sh=lambda n: pg.screenshot(path=f'shots/r5-{tag}-{n}.png')
    print('hint hidden',await ev("$('hint').style.display"),'| tracker:',await ev("$('wTrack').textContent"))
    async def tp(x,z,y=.1,yaw=None,pitch=.42,dist=8,wait=700):
      await ev(f"(()=>{{player.pos.set({x},{y},{z});player.vel.set(0,0,0);camPitch={pitch};camDist={dist};{'' if yaw is None else f'camYaw={yaw};'}}})()");await pg.wait_for_timeout(wait)
    async def talkTo(nid,shot=None):
      await ev(f"WORLD.talk(WORLD.npcs.find(o=>o.n.id==='{nid}'))");await pg.wait_for_timeout(700)
      if shot:await sh(shot)
      for i in range(12):
        if not await ev("!!WORLD.dlg"):break
        await ev("WORLD.dlgTap(),WORLD.dlgTap()");await pg.wait_for_timeout(50)
    OG=1 if GAME=='purrch' else 0
    async def code(kind,item):
      await ev(f"S6.Link.redeem(S6.encode({OG},{kind},{item}))");await pg.wait_for_timeout(300)
      t=await ev("(document.querySelector('#s6link h2')||{}).textContent");await ev("S6.closeOv()");return t
    # skip ahead: all chapter quests + R4 side quests done, gates/flags set
    await ev("(()=>{const W=save.world;for(const q of WORLD.D.quests){if(q.ch>0||/^[hk]\\d/.test(q.id)){W.done[q.id]=1;delete W.q[q.id];if(q.rw&&q.rw.fl)W.fl[q.rw.fl]=1;for(const s of q.steps)if(s.setfl)W.fl[s.setfl]=1}}W.chDone[1]=W.chDone[2]=1;W.ch=3;for(const b of WORLD.D.bridges)W.fl[b[2]]=1;for(const z of WORLD.D.zones)W.seen[z.id]=1;save.hearts=Math.max(save.hearts,400);persist()})()")
    await pg.reload();await pg.wait_for_timeout(2500);await pg.click('#playBtn');await pg.wait_for_timeout(500)
    try:await pg.click('#doneBtn',timeout=2000)
    except Exception:pass
    await pg.wait_for_timeout(1500)
    print('gil npc',await ev("!!WORLD.npcs.find(o=>o.n.id==='gil')"),'marks',await ev("WORLD.npcs.filter(o=>o.mk.visible).map(o=>o.n.id).join(',')"))
    g=await ev("(()=>{const o=WORLD.npcs.find(o=>o.n.id==='gil');player.pos.set(o.x+2.2,.1,o.z+1.6);player.vel.set(0,0,0);camYaw=Math.atan2(2.2,1.6);camPitch=.18;camDist=4.5;return 1})()");await pg.wait_for_timeout(1500);await sh('gil')
    # sister door: locked, then a code, then open
    for d in await ev("WORLD.sdoorsR5.map(s=>({x:s.x,z:s.z,fl:s.d.fl,need:s.d.need}))"):
      await tp(d['x'],d['z'],.1,None,.3,7,700);lab=await ev("$('wAct').textContent");await ev("WORLD.act()");await pg.wait_for_timeout(300)
      print(' door',d['fl'],'locked label:',lab,'opened?',await ev(f"!!save.world.fl['{d['fl']}']"))
      await sh('door-'+d['fl']+'-locked')
    Q=await ev("WORLD.D.quests.filter(q=>/^[fs]\\d/.test(q.id)).map(q=>({id:q.id,giver:q.giver,steps:q.steps}))")
    shots=set()
    for q in Q:
      if not await ev(f"!!save.world.q['{q['id']}']||!!save.world.done['{q['id']}']"):
        await talkTo(q['giver'],'dlg-'+q['id'] if q['id'] in ('f1','s1') else None)
      for i,s in enumerate(q['steps']):
        cur=await ev(f"save.world.q['{q['id']}']?save.world.q['{q['id']}'].s:-1")
        if cur!=i:print('  !! step mismatch',q['id'],i,cur);
        d=s['do']
        if d=='find' and s['it'] in ('flurry','page3'):print('  needRain before',await ev('WORLD.needRain()'))
        if d=='find':
          await ev(f"(()=>{{const f=WORLD.finds.find(f=>f.it.id==='{s['it']}');if(f.it.when==='night')WORLD.waitUntil(.9);if(f.it.when==='rain')WORLD.setWx('rain')}})()")
          vis=await ev(f"(()=>{{const f=WORLD.finds.find(f=>f.it.id==='{s['it']}');player.pos.set(f.x+1,(f.it.minY||f.y)+.1,f.z);player.vel.set(0,0,0);return f.it.spot?'spot':f.g.visible}})()");await pg.wait_for_timeout(700)
          if s['it'] in('fp_l1','fc_l1'):await sh('find-'+s['it'])
          if not await ev(f"!!save.world.book['{s['it']}']"):await ev(f"WORLD.collect(WORLD.finds.find(f=>f.it.id==='{s['it']}'))")
          await ev("WORLD.setWx('clear')");print(' find',s['it'],'visible',vis)
        elif d=='finds':
          for it in s['its']:
            await ev(f"(()=>{{const f=WORLD.finds.find(f=>f.it.id==='{it}');if(f.it.when==='night')WORLD.waitUntil(.9);else if(f.it.when==='day')WORLD.waitUntil(.4);if(f.it.when==='rain')WORLD.setWx('rain')}})()")
            vis=await ev(f"(()=>{{const f=WORLD.finds.find(f=>f.it.id==='{it}');player.pos.set(f.x+1,(f.it.minY||f.y)+.1,f.z);player.vel.set(0,0,0);return f.g.visible}})()");await pg.wait_for_timeout(600)
            tr=await ev("$('wTrack').textContent")
            if not await ev(f"!!save.world.book['{it}']"):await ev(f"WORLD.collect(WORLD.finds.find(f=>f.it.id==='{it}'))")
            await ev("WORLD.setWx('clear')");print(' finds',it,'visible',vis,'|',tr)
          await ev("WORLD.waitUntil(.4)")
        elif d=='flag':
          fl=s['fl'];print('  flag step',fl,'ferryReady',[await ev(f"WORLD.ferryReady({n})") for n in (1,2,3)])
          if fl.startswith('sis_f'):
            await ev("S6.Link.home()");await pg.wait_for_timeout(300);print('  link buttons',await ev("[...document.querySelectorAll('#s6link [data-fy],#s6link [data-k=sendc]')].map(b=>b.textContent).join(' | ')"))
            if fl=='sis_f1':await sh('link-home')
            await ev("document.querySelector('#s6link [data-fy=\""+fl[-1]+"\"]').click()");await pg.wait_for_timeout(300)
            if fl=='sis_f1':await sh('ferry-code')
            await ev("S6.closeOv()");print('  redeem ->',await code(3,32+int(fl[-1])))
          elif fl.startswith('sis_c'):print('  redeem col ->',await code(3,int(fl[-1])+16))
          elif fl.startswith('sis_g'):print('  redeem gift ->',await code(0,9+int(fl[-1])))
          await pg.wait_for_timeout(400)
        elif d=='talk':await talkTo(s['npc'])
        elif d=='make':
          door=s.get('door');dopen=await ev(f"typeof doors!=='undefined'&&doors['{door}']?doors['{door}'].open:'n/a'") if door else '-'
          print('  pre-make state',await ev("state"),await ev(f"JSON.stringify(save.world.q['{q['id']}'])"))
          await ev(f"goalTick('{s['ev']}')");await pg.wait_for_timeout(2600);print(' make',s['ev'],'door',door,dopen,await ev(f"JSON.stringify(save.world.q['{q['id']}'])"),'state',await ev("state"))
        elif d=='use':
          a=s['at'];y=(a[3] if len(a)>3 else 0)+.2
          if s.get('when')=='night':await ev("WORLD.waitUntil(.9)")
          c=await ev(f"WORLD.ZB['{a[0]}'].c");await tp(c[0]+a[1]+.3,c[1]+a[2]+.3,y,None,.4,9,900)
          print(' use near',await ev("WORLD.near&&WORLD.near.k"),'y',round(await ev("player.pos.y"),2))
          if q['id'] in('f3',):await sh('use-'+q['id'])
          await ev("WORLD.act()");await pg.wait_for_timeout(1200)
          if await ev(f"save.world.q['{q['id']}']&&save.world.q['{q['id']}'].s==={i}"):print('  use failed, forcing');await ev(f"WORLD.__adv('{q['id']}')")
        elif d=='trail':
          pts=s['pts']
          for k,pt in enumerate(pts):
            c=await ev(f"WORLD.ZB['{pt[0]}'].c");await tp(c[0]+pt[1],c[1]+pt[2],.1,None,.55,10,500)
            if k==1 and q['id']=='s2':await sh('trail-'+q['id'])
          print(' trail done', not await ev(f"save.world.q['{q['id']}']&&save.world.q['{q['id']}'].s==={i}"))
        elif d=='seq':
          P=await ev(f"(()=>{{const P=WORLD.PZ['{s['puz']}'];return{{pads:P.objs.map(o=>[o.x,o.z]),order:P.order,when:P.when||''}}}})()")
          if P['when']=='night':await ev("WORLD.waitUntil(.9)")
          cx=sum(o[0] for o in P['pads'])/len(P['pads']);cz=sum(o[1] for o in P['pads'])/len(P['pads'])
          await tp(cx+3.2,cz+3.2,.1,None,.5,9,600);await pg.wait_for_timeout(1500)
          if q['id'] in('f3',):await sh('seq-'+q['id'])
          for _ in range(40):
            await pg.wait_for_timeout(400)
            if await ev(f"WORLD.PZ['{s['puz']}'].showT===-2"):break
          wrong=[k for k in range(len(P['pads'])) if k!=P['order'][0]][0]
          await tp(P['pads'][wrong][0],P['pads'][wrong][1],.1,None,.5,9,800);print(' seq wrong step -> inp',await ev(f"WORLD.PZ['{s['puz']}'].inp.length"))
          await tp(cx+3.2,cz+3.2,.1,None,.5,9,600);
          for _ in range(40):
            await pg.wait_for_timeout(400)
            if await ev(f"WORLD.PZ['{s['puz']}'].showT===-2"):break
          for k in P['order']:
            await tp(P['pads'][k][0],P['pads'][k][1],.1,None,.5,9,700);await tp(cx+2.2,cz+2.2,.1,None,.5,9,600)
          await pg.wait_for_timeout(700);print(' seq solved', not await ev(f"save.world.q['{q['id']}']&&save.world.q['{q['id']}'].s==={i}"))
          await ev("WORLD.waitUntil(.4)")
        elif d=='dial':
          P=await ev(f"(()=>{{const P=WORLD.PZ['{s['puz']}'];return{{k:P.objs.map(o=>[o.x,o.z,o.v]),t:P.target,n:P.cols.length}}}})()")
          for j,(x,z,v) in enumerate(P['k']):
            await tp(x+.9,z,.1,None,.4,7,500)
            nk=await ev("WORLD.near&&WORLD.near.k")
            for r in range((P['t'][j]-v)%P['n']):await ev("WORLD.act()");await pg.wait_for_timeout(120)
            if j==1 and q['id'] in('f2',):await sh('dial-'+q['id'])
          await pg.wait_for_timeout(900);print(' dial near',nk,'solved', not await ev(f"save.world.q['{q['id']}']&&save.world.q['{q['id']}'].s==={i}"))
      print(q['id'],'DONE' if await ev(f"!!save.world.done['{q['id']}']") else 'NOT DONE')
    print('flags',await ev("Object.keys(save.world.fl).filter(k=>/^(fy|sis|sd|s[12]d|home)/.test(k)).join(',')"))
    for d in await ev("WORLD.sdoorsR5.map(s=>({x:s.x,z:s.z,fl:s.d.fl}))"):
      await tp(d['x'],d['z'],.1,None,.3,7,700);lab=await ev("$('wAct').textContent");await ev("WORLD.act()");await pg.wait_for_timeout(1500)
      print(' door',d['fl'],'label:',lab,'opened',await ev(f"!!save.world.fl['{d['fl']}']"),'collider gone',await ev(f"WORLD.sdoors.find(o=>o.fl==='{d['fl']}').c.min.y<-40"));await sh('door-'+d['fl']+'-open')
    print('sis counts',await ev("JSON.stringify(WORLD.sisCounts())"),'book sis',await ev("WORLD.sisList().filter(i=>save.world.book[i.id]).map(i=>i.name).join(',')"))
    # send a collectible: own one first
    await ev(f"WORLD.grantMade('{'spin' if GAME=='purrch' else 'stuf'}')");await ev("S6.Link.home()");await ev("document.querySelector('#s6link [data-k=sendc]').click()");await pg.wait_for_timeout(500);await sh('send-pick')
    await ev("document.querySelector('#s6link .r5send button:not([disabled])').click()");await pg.wait_for_timeout(400);print('send code screen',await ev("document.querySelector('#s6link h2').textContent"),await ev("document.querySelectorAll('#s6link .cdShow>div').length"));await sh('send-code');await ev("S6.closeOv()")
    # reused / bad codes
    print('reuse:',await code(3,32+1) if False else '-', 'own-game:',await ev(f"(S6.Link.redeem(S6.encode({1-OG},3,2)),document.querySelector('#s6link h2').textContent)"));await ev("S6.closeOv()")
    # home: upgrade all 3, decorate every stand
    hb=await ev("WORLD.homeBoards[0]");await tp(hb['x'],hb['z'],.1,None,.3,8,700);print('home near',await ev("WORLD.near&&WORLD.near.k"),await ev("$('wAct').textContent"))
    for n in (1,2,3):
      await ev("WORLD.act()");await pg.wait_for_timeout(500)
      if n==1:await sh('home-plans')
      req=await ev("[...document.querySelectorAll('#wHome .next li')].map(l=>l.textContent).join(' / ')");dis=await ev("(document.querySelector('#wHome [data-build]')||{}).disabled")
      print(' level',n,'req:',req,'disabled',dis)
      if dis:await ev("save.world.book=Object.assign(save.world.book,Object.fromEntries(WORLD.D.items.slice(0,40).map(i=>[i.id,1])))");await ev("S6.closeOv()");await ev("WORLD.act()");await pg.wait_for_timeout(400)
      await ev("document.querySelector('#wHome [data-build]').click()");await pg.wait_for_timeout(1500);print('  built ->',await ev("WORLD.homeLvl()"),'hearts',await ev("save.hearts"))
    print('ifc on',await ev("WORLD.ifcs.filter(d=>d.on).length+'/'+WORLD.ifcs.length"))
    sl=await ev("WORLD.dslots.map(s=>({x:s.x,z:s.z,id:s.id,v:s.g.visible}))");print('slots visible',sum(1 for s in sl if s['v']),'/',len(sl))
    L=await ev("WORLD.decorList().map(i=>i.id)");print('decor choices',len(L))
    for k,s in enumerate(sl):
      await tp(s['x']+1.2,s['z']+.6,.1,None,.3,7,500);nk=await ev("WORLD.near&&WORLD.near.k");await ev("WORLD.act()");await pg.wait_for_timeout(500)
      if k==0:await sh('decor-pick')
      await ev(f"(()=>{{const b=document.querySelectorAll('#wDecor [data-it]');b[Math.min(b.length-1,{k}+1)].click()}})()");await pg.wait_for_timeout(300)
      print(' slot',s['id'],'near',nk,'->',await ev(f"save.world.decor['{s['id']}']"),'model',await ev(f"WORLD.dslots[{k}].holder.children.length"))
    async def scene(n,x,z,yaw,pitch=.32,dist=13,night=False):
      await ev("WORLD.waitUntil(.9)" if night else "WORLD.waitUntil(.42)");await tp(x,z,.1,yaw,pitch,dist,1500);await sh('scene-'+n)
    hc=await ev("WORLD.ZB.home.c")
    if GAME=='purrch':
      await scene('home-east',hc[0]+8,hc[1]+4,1.2,.3,18);await scene('home-front',hc[0],hc[1]+10,0,.3,16);await scene('home-night',hc[0]+6,hc[1]+8,.6,.3,18,True)
      c=await ev("WORLD.ZB.harbor.c");await scene('ferry',c[0]-20,c[1]+8,-.9,.3,16);await scene('ferry-night',c[0]-20,c[1]+8,-.9,.3,16,True)
      await tp(c[0]-30.5,c[1]+1,1.2,1.6,.3,8,1500);print('stand on ferry y',round(await ev("player.pos.y"),2));await sh('ferry-deck')
      c=await ev("WORLD.ZB.sanct.c");await scene('den',c[0]+8,c[1]+12,.8,.3,12)
    else:
      await scene('home-back',hc[0]+2,hc[1]-10,3.0,.3,18);await scene('home-front',hc[0],hc[1]+10,0,.3,16);await scene('home-night',hc[0]+2,hc[1]-10,3.0,.3,18,True)
      await scene('ferry',hc[0]+10,hc[1]-22,2.4,.3,16);await scene('ferry-night',hc[0]+10,hc[1]-22,2.4,.3,16,True)
      await tp(hc[0]+17.3,hc[1]-29.5,1.2,3.1,.3,8,1500);print('stand on ferry y',round(await ev("player.pos.y"),2));await sh('ferry-deck')
    await ev("WORLD.openBook()");await pg.wait_for_timeout(500);await ev("document.querySelector('#wBook [data-tab=\"sis\"]').click()");await pg.wait_for_timeout(1500);await sh('book-sis');await ev("S6.closeOv()")
    await pg.reload();await pg.wait_for_timeout(2500);await pg.click('#playBtn');await pg.wait_for_timeout(500)
    try:await pg.click('#doneBtn',timeout=2000)
    except Exception:pass
    await pg.wait_for_timeout(1500)
    print('after reload: home',await ev("WORLD.homeLvl()"),'decor',len(await ev("Object.keys(save.world.decor)")),'fy3',await ev("!!save.world.fl.fy3"),'ifc on',await ev("WORLD.ifcs.filter(d=>d.on).length"))
    print('ERRORS',errs[:8]);print('NET',reqs[:5])
    await b.close()
asyncio.run(run())
