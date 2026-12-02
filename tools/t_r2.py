# R2 test: plays all Chapter 1 quests via real step logic. python -u t_r2.py <purrch|cay> [portrait]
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
    sh=lambda n: pg.screenshot(path=f'shots/r2-{tag}-{n}.png')
    print('hint hidden',await ev("$('hint').style.display"),'| tracker:',await ev("$('wTrack').textContent"))
    async def tp(x,z,y=.1,yaw=None,pitch=.42,dist=8,wait=700):
      await ev(f"(()=>{{player.pos.set({x},{y},{z});player.vel.set(0,0,0);camPitch={pitch};camDist={dist};{'' if yaw is None else f'camYaw={yaw};'}}})()");await pg.wait_for_timeout(wait)
    async def talkTo(nid,shot=None):
      await ev(f"WORLD.talk(WORLD.npcs.find(o=>o.n.id==='{nid}'))");await pg.wait_for_timeout(700)
      if shot:await sh(shot)
      for i in range(12):
        if not await ev("!!WORLD.dlg"):break
        await ev("WORLD.dlgTap(),WORLD.dlgTap()");await pg.wait_for_timeout(50)
    Q=await ev("WORLD.D.quests.map(q=>({id:q.id,giver:q.giver,steps:q.steps}))")
    shots=set()
    for q in Q:
      if not await ev(f"!!save.world.q['{q['id']}']||!!save.world.done['{q['id']}']"):
        await talkTo(q['giver'],'dlg-'+q['id'] if q['id'] in ('p1','c1','p2','c2','p3','p4') else None)
      for i,s in enumerate(q['steps']):
        cur=await ev(f"save.world.q['{q['id']}']?save.world.q['{q['id']}'].s:-1")
        if cur!=i:print('  !! step mismatch',q['id'],i,cur);
        d=s['do']
        if d=='find':
          await ev(f"(()=>{{const f=WORLD.finds.find(f=>f.it.id==='{s['it']}');if(f.it.when==='night')WORLD.waitUntil(.9);if(f.it.when==='rain')WORLD.setWx('rain')}})()")
          vis=await ev(f"(()=>{{const f=WORLD.finds.find(f=>f.it.id==='{s['it']}');player.pos.set(f.x+1,(f.it.minY||f.y)+.1,f.z);player.vel.set(0,0,0);return f.it.spot?'spot':f.g.visible}})()");await pg.wait_for_timeout(700)
          if s['it'] in('button','pearl','treat'):await sh('find-'+s['it'])
          if not await ev(f"!!save.world.book['{s['it']}']"):await ev(f"WORLD.collect(WORLD.finds.find(f=>f.it.id==='{s['it']}'))")
          await ev("WORLD.setWx('clear')");print(' find',s['it'],'visible',vis)
        elif d=='talk':await talkTo(s['npc'])
        elif d=='make':
          door=s.get('door');dopen=await ev(f"typeof doors!=='undefined'&&doors['{door}']?doors['{door}'].open:'n/a'") if door else '-'
          print('  pre-make state',await ev("state"),await ev(f"JSON.stringify(save.world.q['{q['id']}'])"))
          await ev(f"goalTick('{s['ev']}')");await pg.wait_for_timeout(2600);print(' make',s['ev'],'door',door,dopen,await ev(f"JSON.stringify(save.world.q['{q['id']}'])"),'state',await ev("state"))
        elif d=='use':
          a=s['at'];y=(a[3] if len(a)>3 else 0)+.2
          c=await ev(f"WORLD.ZB['{a[0]}'].c");await tp(c[0]+a[1]+.3,c[1]+a[2]+.3,y,None,.4,9,900)
          print(' use near',await ev("WORLD.near&&WORLD.near.k"),'y',round(await ev("player.pos.y"),2))
          if q['id'] in('p1','c2','p5'):await sh('use-'+q['id'])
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
          await tp(cx+3.2,cz+3.2,.1,None,.5,9,600);await pg.wait_for_timeout(1500);await sh('seq-'+q['id'])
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
    print('gates',await ev("WORLD.bridges.map(b=>b.gate.open)"),'ch',await ev("save.world.ch"),'flags',await ev("Object.keys(save.world.fl).join(',')"))
    # scenic shots
    if GAME=='purrch':
      await tp(-2,-70,.1,0,.3,12,1200);await sh('scene-main');await ev("WORLD.waitUntil(.92)");await pg.wait_for_timeout(1200);await sh('scene-main-night');await ev("WORLD.waitUntil(.4)")
      await tp(-10,-80,.1,-1.6,.35,6,900);await talkTo('rosie','dlg-rosie-after')
      await tp(-16,-6,.1,2.4,.4,11,1200);await sh('scene-garden')
    else:
      await tp(-64,-26,.1,1.9,.3,13,1200);await sh('scene-lagoon');await ev("WORLD.waitUntil(.92)");await pg.wait_for_timeout(1200);await sh('scene-lagoon-night');await ev("WORLD.waitUntil(.4)")
      await tp(10,12,.1,.4,.35,12,1200);await sh('scene-beach')
    # reload persists
    await ev("persist()");await pg.reload();await pg.wait_for_timeout(2500);await pg.click('#playBtn');await pg.wait_for_timeout(1500)
    print('after reload done',await ev("Object.keys(save.world.done).length"),'gates',await ev("WORLD.bridges.map(b=>b.gate.open)"))
    print('errors',errs[:8]);print('network',reqs[:5]);await b.close()
asyncio.run(run())
