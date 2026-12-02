import asyncio,sys,json
from playwright.async_api import async_playwright
GAME=sys.argv[1];W,H=(800,1280) if 'portrait' in sys.argv else (1280,800);FULL='full' in sys.argv
async def run():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':W,'height':H})
    errs=[];reqs=[]
    pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
    pg.on('request',lambda r: reqs.append(r.url) if not r.url.startswith(('file:','data:','blob:')) else None)
    await pg.add_init_script('window.__s6fast=true');await pg.goto(f'file:///home/claude/build/{GAME}.html');await pg.wait_for_timeout(2500)
    await pg.click('#playBtn');await pg.wait_for_timeout(500);await pg.click('#doneBtn');await pg.wait_for_timeout(1500)
    tag=GAME+('-p' if H>W else '')
    sh=lambda n: pg.screenshot(path=f'shots/{tag}-{n}.png')
    ev=lambda c: pg.evaluate('c=>window.__wev(c)',c)
    print('init',await ev("({npcs:WORLD.npcs.length,finds:WORLD.finds.length,br:WORLD.bridges.length,state,cols:colliders.length,v:save.world.v})"))
    await sh('01home')
    async def tp(x,z,yaw=None,pitch=.45,dist=8):
      await ev(f"(()=>{{player.pos.set({x},.1,{z});player.vel.set(0,0,0);camPitch={pitch};camDist={dist};{'' if yaw is None else f'camYaw={yaw};'}}})()");await pg.wait_for_timeout(900)
    async def talkTo(nid,taps=8):
      await ev(f"WORLD.talk(WORLD.npcs.find(o=>o.n.id==='{nid}'))");await pg.wait_for_timeout(500)
      for i in range(taps):
        if not await ev("!!WORLD.dlg"):break
        await ev("WORLD.dlgTap(),WORLD.dlgTap()");await pg.wait_for_timeout(60)
    D=await ev("({q:WORLD.D.quests.map(q=>({id:q.id,giver:q.giver,steps:q.steps})),z:WORLD.D.zones.map(z=>({id:z.id,c:z.c,sp:z.spawn}))})")
    # walk a bridge for real: stand at gate, check blocked, then later open
    first=D['q'][0]
    g=await ev(f"(()=>{{const o=WORLD.npcs.find(o=>o.n.id==='{first['giver']}');return[o.x,o.z]}})()")
    await tp(g[0]+1.5,g[1]+1.5);await ev("(()=>{const o=WORLD.npcs.find(o=>o.n.id==='%s');camYaw=Math.atan2(player.pos.x-o.x,player.pos.z-o.z)+.4})()"%first['giver']);await pg.wait_for_timeout(700)
    print('near',await ev("WORLD.near&&WORLD.near.label"),'wAct',await ev("$('wAct').classList.contains('on')"))
    await pg.click('#wAct');await pg.wait_for_timeout(1400);await sh('02dialog')
    for i in range(8):
      if not await ev("!!WORLD.dlg"):break
      await pg.click('#wDlg');await pg.wait_for_timeout(100);await ev("WORLD.dlg&&WORLD.dlgTap()");await pg.wait_for_timeout(100)
    print('after talk',await ev("JSON.stringify(save.world.q)"),await ev("$('wTrack').textContent"))
    await pg.wait_for_timeout(800);await sh('03tracked')
    # gate blocks?
    br=await ev("(()=>{const b=WORLD.bridges[0];return{gx:b.gate.gx,gz:b.gate.gz,ux:b.ux,uz:b.uz,open:b.gate.open}})()")
    await tp(br['gx']-br['ux']*3,br['gz']-br['uz']*3)
    await ev("(()=>{const b=WORLD.bridges[0];camYaw=Math.atan2(-b.ux,-b.uz)})()")
    await pg.keyboard.down('KeyW');await pg.wait_for_timeout(1800);await pg.keyboard.up('KeyW')
    pos=await ev("[player.pos.x,player.pos.y,player.pos.z]");d=((pos[0]-br['gx'])**2+(pos[2]-br['gz'])**2)**.5
    print('gate closed: dist to gate after walking',round(d,2),'y',round(pos[1],2));await sh('04gate')
    # run every quest: collect find, talk to turn in
    for q in D['q']:
      st=await ev(f"save.world.q['{q['id']}']?1:save.world.done['{q['id']}']?2:0")
      if st==0:await talkTo(q['giver'])
      for s in q['steps']:
        if s['do']=='find':
          await ev(f"(()=>{{const f=WORLD.finds.find(f=>f.it.id==='{s['it']}');if(f.it.when==='night')WORLD.waitUntil(.9);if(f.it.when==='rain')WORLD.setWx('rain')}})()")
          await ev(f"(()=>{{const f=WORLD.finds.find(f=>f.it.id==='{s['it']}');player.pos.set(f.x+1,(f.it.minY||f.y)+.1,f.z);player.vel.set(0,0,0)}})()");await pg.wait_for_timeout(700)
          vis=await ev(f"(()=>{{const f=WORLD.finds.find(f=>f.it.id==='{s['it']}');return f.it.spot?'spot':f.g.visible}})()")
          if not await ev(f"!!save.world.book['{s['it']}']"):await ev(f"WORLD.collect(WORLD.finds.find(f=>f.it.id==='{s['it']}'))")
          print(' find',s['it'],'visible',vis)
          await ev("WORLD.setWx('clear')")
        if s['do']=='talk':await talkTo(s['npc'])
      print(q['id'],'done' if await ev(f"!!save.world.done['{q['id']}']") else 'NOT DONE',await ev("JSON.stringify(save.world.fl)"))
      await pg.wait_for_timeout(300)
    print('gates',await ev("WORLD.bridges.map(b=>b.gate.open)"),'ch',await ev("save.world.ch"))
    # walk across first bridge now that it is open
    await tp(br['gx']-br['ux']*3,br['gz']-br['uz']*3);await ev("(()=>{const b=WORLD.bridges[0];camYaw=Math.atan2(-b.ux,-b.uz);camPitch=.35})()")
    await pg.keyboard.down('KeyW');await pg.wait_for_timeout(3000);await sh('05bridge');await pg.wait_for_timeout(5000);await pg.keyboard.up('KeyW')
    pos=await ev("[player.pos.x,player.pos.y,player.pos.z]");print('after bridge walk',[round(v,1) for v in pos],'zone',await ev("(WORLD.zoneAt(player.pos.x,player.pos.z)||{}).id"))
    await ev("WORLD.waitUntil(.4)")
    for z in D['z'][1:]:
      await tp(z['c'][0]+z['sp'][0],z['c'][1]+z['sp'][1],None,.5,11)
      await ev(f"camYaw=Math.atan2({z['sp'][0]},{z['sp'][1]})");await pg.wait_for_timeout(1500)
      print('zone',z['id'],'y',round(await ev("player.pos.y"),2),'grounded',await ev("player.grounded"),'seen',await ev(f"!!save.world.seen['{z['id']}']"))
      await sh('06zone-'+z['id'])
    await ev("WORLD.waitUntil(.78)");await pg.wait_for_timeout(1200);await sh('07dusk')
    await ev("WORLD.waitUntil(.95)");await pg.wait_for_timeout(1200);await sh('08night')
    await ev("WORLD.setWx('rain');WORLD.waitUntil(.5);WORLD.setWx('rain')");await pg.wait_for_timeout(1200);await sh('09rain')
    await ev("WORLD.setWx('clear')")
    await ev("WORLD.openBook()");await pg.wait_for_timeout(1500);await sh('10book')
    await ev("S6.closeOv()");await ev("WORLD.openMap()");await pg.wait_for_timeout(600);await sh('11map')
    await pg.click('#wMap .wz.seen[data-z="home"]');await pg.wait_for_timeout(900)
    print('travel home zone',await ev("(WORLD.zoneAt(player.pos.x,player.pos.z)||{}).id"),'state',await ev("state"))
    await ev("WORLD.openJournal()");await pg.wait_for_timeout(500);await sh('12journal');await ev("S6.closeOv()")
    # reload persists
    await ev("persist()");await pg.reload();await pg.wait_for_timeout(2500)
    print('reload',await ev("({v:save.world.v,done:Object.keys(save.world.done).length,book:Object.keys(save.world.book).length,day:save.world.day,gates:WORLD.bridges.map(b=>b.gate.open)})"))
    print('ERRORS',[e for e in errs if 'GPU stall' not in e][:8]);print('NET',reqs[:5])
    await b.close()
asyncio.run(run())
