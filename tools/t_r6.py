# R6 test: the link (sister codes, doors, ferry, sister quests, homes, decor, Gil). python -u t_r5.py <purrch|cay> [portrait]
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
    sh=lambda n: pg.screenshot(path=f'shots/r6-{tag}-{n}.png')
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
    # skip ahead: all Ch1/Ch2 + side + R5 quests done
    await ev("(()=>{const W=save.world;for(const q of WORLD.D.quests){if(q.ch!==3){W.done[q.id]=1;delete W.q[q.id];if(q.rw&&q.rw.fl)W.fl[q.rw.fl]=1;for(const s of q.steps)if(s.setfl)W.fl[s.setfl]=1}}W.chDone[1]=W.chDone[2]=1;W.ch=3;for(const b of WORLD.D.bridges)W.fl[b[2]]=1;for(const z of WORLD.D.zones)W.seen[z.id]=1;save.hearts=Math.max(save.hearts,400);persist()})()")
    await pg.reload();await pg.wait_for_timeout(2500);await pg.click('#playBtn');await pg.wait_for_timeout(500)
    try:await pg.click('#doneBtn',timeout=2000)
    except Exception:pass
    await pg.wait_for_timeout(1500)
    print('gil npc',await ev("!!WORLD.npcs.find(o=>o.n.id==='gil')"),'marks',await ev("WORLD.npcs.filter(o=>o.mk.visible).map(o=>o.n.id).join(',')"))
    g=await ev("(()=>{const o=WORLD.npcs.find(o=>o.n.id==='gil');player.pos.set(o.x+2.2,.1,o.z+1.6);player.vel.set(0,0,0);camYaw=Math.atan2(2.2,1.6);camPitch=.18;camDist=4.5;return 1})()");await pg.wait_for_timeout(1500);await sh('gil')
    Q=await ev("WORLD.D.quests.filter(q=>q.ch===3).map(q=>({id:q.id,giver:q.giver,steps:q.steps}))")
    shots=set()
    for q in Q:
      if not await ev(f"!!save.world.q['{q['id']}']||!!save.world.done['{q['id']}']"):
        await talkTo(q['giver'],'dlg-'+q['id'] if q['id'] in ('p12','c11') else None)
      for i,s in enumerate(q['steps']):
        cur=await ev(f"save.world.q['{q['id']}']?save.world.q['{q['id']}'].s:-1")
        if cur!=i:print('  !! step mismatch',q['id'],i,cur);
        d=s['do']
        if d=='find' and s['it'] in ('flurry','page3'):print('  needRain before',await ev('WORLD.needRain()'))
        if d=='find':
          await ev(f"(()=>{{const f=WORLD.finds.find(f=>f.it.id==='{s['it']}');if(f.it.when==='night')WORLD.waitUntil(.9);if(f.it.when==='rain')WORLD.setWx('rain')}})()")
          vis=await ev(f"(()=>{{const f=WORLD.finds.find(f=>f.it.id==='{s['it']}');player.pos.set(f.x+1,(f.it.minY||f.y)+.1,f.z);player.vel.set(0,0,0);return f.it.spot?'spot':f.g.visible}})()");await pg.wait_for_timeout(700)
          if s['it'] in('ash','ls1'):await sh('find-'+s['it'])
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
          if s.get('fin'):
            await ev('WORLD.act()');await pg.wait_for_timeout(3500);await sh('finale-fw');print('  finShow',await ev('!!WORLD.finShow'),'npcs gathered at stage');await pg.wait_for_timeout(12000);await sh('finale-card');print('  card',await ev("!!document.querySelector('#wFin.on, #wFin')"),await ev("(document.querySelector('#wFin h2')||{}).textContent"));await ev("document.querySelector('#wFin [data-x]').click()");await pg.wait_for_timeout(500);continue
          await ev("WORLD.act()");await pg.wait_for_timeout(1200)
          if await ev(f"save.world.q['{q['id']}']&&save.world.q['{q['id']}'].s==={i}"):print('  use failed, forcing');await ev(f"WORLD.__adv('{q['id']}')")
        elif d=='trail':
          pts=s['pts']
          for k,pt in enumerate(pts):
            c=await ev(f"WORLD.ZB['{pt[0]}'].c");await tp(c[0]+pt[1],c[1]+pt[2],.1,None,.55,10,500)
            if k==1:await sh('trail-'+q['id'])
          print(' trail done', not await ev(f"save.world.q['{q['id']}']&&save.world.q['{q['id']}'].s==={i}"))
        elif d=='seq':
          P=await ev(f"(()=>{{const P=WORLD.PZ['{s['puz']}'];return{{pads:P.objs.map(o=>[o.x,o.z]),order:P.order,when:P.when||''}}}})()")
          if P['when']=='night':await ev("WORLD.waitUntil(.9)")
          cx=sum(o[0] for o in P['pads'])/len(P['pads']);cz=sum(o[1] for o in P['pads'])/len(P['pads'])
          await tp(cx+3.2,cz+3.2,.1,None,.5,9,600);await pg.wait_for_timeout(1500)
          if s['puz'] in('lamps','beat'):await sh('seq-'+s['puz'])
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
            if j==1:await sh('dial-'+q['id'])
          await pg.wait_for_timeout(900);print(' dial near',nk,'solved', not await ev(f"save.world.q['{q['id']}']&&save.world.q['{q['id']}'].s==={i}"))
      print(q['id'],'DONE' if await ev(f"!!save.world.done['{q['id']}']") else 'NOT DONE')
    print('chapter',await ev("save.world.ch"),'chDone3',await ev("!!save.world.chDone[3]"),'journal ch:',await ev("WORLD.D.chapters[Math.min(save.world.ch,WORLD.D.chapters.length)-1].t"))
    # night secrets
    for it in await ev("WORLD.D.items.filter(i=>i.cat==='sec'&&i.when==='night'&&/^sec_(stars|bread|glow|lhn|bio|ball|cstars|stash)$/.test(i.id)).map(i=>i.id)"):
      await ev("WORLD.waitUntil(.9)");await ev(f"(()=>{{const f=WORLD.finds.find(f=>f.it.id==='{it}');player.pos.set(f.x,(f.it.minY||0)+.1,f.z);player.vel.set(0,0,0)}})()");await pg.wait_for_timeout(1500)
      print(' night secret',it,await ev(f"!!save.world.book['{it}']"))
    # mystery door
    m=await ev("WORLD.mysDoors[0]");await tp(m['x'],m['z'],.1,None,.3,7,900);print('mys near',await ev("WORLD.near&&WORLD.near.k"),await ev("$('wAct').textContent"))
    await sh('mysdoor');await pg.keyboard.press('Space');await pg.wait_for_timeout(400);print(' space on mys -> seen',await ev("save.world.mys.seen"),'| toast',await ev("($('toast')||{}).textContent"))
    # run mode + keys
    await ev("WORLD.waitUntil(.4)");await tp(0,0,.1,0,.4,8,600)
    async def speed(run):
      await ev("player.pos.set(-6,.1,8);player.vel.set(0,0,0)");await pg.keyboard.down('KeyW')
      if run:await pg.keyboard.down('ShiftLeft')
      await pg.wait_for_timeout(600);a=await ev("[player.pos.x,player.pos.z]");await pg.wait_for_timeout(1000);b=await ev("[player.pos.x,player.pos.z]");v=await ev("Math.hypot(player.vel.x,player.vel.z)")
      await pg.keyboard.up('KeyW');await pg.keyboard.up('ShiftLeft');return round(v,2)
    print('walk speed',await speed(False),'run speed',await speed(True))
    print('run btn',await ev("!!$('wRun')"),await ev("JSON.stringify($('wRun').getBoundingClientRect())"),'jump',await ev("JSON.stringify($('jump').getBoundingClientRect())"))
    await ev("$('wRun').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}))");print(' btn hold ->',await ev("window.__run"));await sh('runbtn');await ev("$('wRun').dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:1}))");print(' btn up ->',await ev("window.__run"))
    await ev("player.pos.set(-6,.1,8);player.vel.set(0,0,0)");await pg.wait_for_timeout(800);await pg.keyboard.press('KeyE');await pg.wait_for_timeout(150);print('E jump vy',round(await ev("player.vel.y"),2),'y',round(await ev("player.pos.y"),2))
    await pg.wait_for_timeout(800);await pg.keyboard.press('Space');await pg.wait_for_timeout(150);print('Space no jump vy',round(await ev("player.vel.y"),2))
    o=await ev("(()=>{const o=WORLD.npcs[0];player.pos.set(o.x+1.5,.1,o.z);player.vel.set(0,0,0);return o.n.id})()");await pg.wait_for_timeout(900);await pg.keyboard.press('Space');await pg.wait_for_timeout(500);print('Space talk',o,'dlg',await ev("!!WORLD.dlg"))
    for i in range(12):
      if not await ev("!!WORLD.dlg"):break
      await pg.keyboard.press('Space');await pg.wait_for_timeout(120)
    print(' dlg closed by Space',not await ev("!!WORLD.dlg"))
    await pg.reload();await pg.wait_for_timeout(2500);await pg.click('#playBtn');await pg.wait_for_timeout(1500)
    print('reload: fin3',await ev("!!save.world.fl.fin3"),'ch',await ev("save.world.ch"),'done p/c ch3',await ev("WORLD.D.quests.filter(q=>q.ch===3).every(q=>save.world.done[q.id])"))
    print('ERRORS',errs[:8],'NET',reqs[:5])
    await b.close()
asyncio.run(run())
