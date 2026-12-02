import asyncio,sys
from playwright.async_api import async_playwright
async def run(w,h,tag):
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':w,'height':h},has_touch=True)
    errs=[];reqs=[]
    pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
    pg.on('request',lambda r: reqs.append(r.url) if not r.url.startswith(('file:','data:')) else None)
    E=lambda js: pg.evaluate(js)
    await pg.goto('file:///home/claude/build/cay.html');await pg.wait_for_timeout(1500)
    await pg.click('#playBtn');await pg.wait_for_timeout(400);await pg.click('#doneBtn');await pg.wait_for_timeout(800)
    await E("__dbg.addHearts(120)")
    # dock -> dive button
    await E("__dbg.player.pos.set(31.5,.3,-8);__dbg.setCam(1.5,.5,7)");await pg.wait_for_timeout(900)
    ks=await E("[...document.querySelectorAll('#actBtns button')].map(b=>b.dataset.k)");print('dock btns',ks)
    await E("document.querySelector('#actBtns button[data-k=dive]').dispatchEvent(new Event('pointerdown'))");await pg.wait_for_timeout(1500)
    await pg.screenshot(path=f'shots/d{tag}-1dive.png')
    print('diving',await E("__dbg.diving"),'y',await E("__dbg.player.pos.y.toFixed(1)"))
    await E("__dbg.player.pos.set(196,0,4);__dbg.setCam(-1.9,.35,8)");await pg.wait_for_timeout(1500)
    await pg.screenshot(path=f'shots/d{tag}-2wreck.png')
    # open chest 0 inside bow half
    await E("const c=__dbg.chests[0].g.position;__dbg.player.pos.set(c.x+1,c.y,c.z)");await pg.wait_for_timeout(600)
    k=await E("[...document.querySelectorAll('#actBtns button')].map(b=>b.dataset.k)");print('chest btn',k)
    await E("document.querySelector('#actBtns button[data-k=chest]').dispatchEvent(new Event('pointerdown'))");await pg.wait_for_timeout(700)
    await pg.screenshot(path=f'shots/d{tag}-3chest.png')
    print('rare',await E("__dbg.save.rare"),'sg',await E("__dbg.save.seaglass"))
    # jelly bounce
    await E("const j=__dbg.chests&&1;");
    vy=await E("""()=>{const D=__dbg;const p=D.player.pos;p.set(200+5,2.5-1+.0,0);return 0}""")
    # swim
    y0=await E("__dbg.player.pos.y")
    await pg.wait_for_timeout(1500)
    await E("__dbg.player.pos.set(181.5,0,0.5)");await pg.wait_for_timeout(600)
    k=await E("[...document.querySelectorAll('#actBtns button')].map(b=>b.dataset.k)");print('surface btn',k)
    await E("document.querySelector('#actBtns button[data-k=surface]').dispatchEvent(new Event('pointerdown'))");await pg.wait_for_timeout(1000)
    print('diving after',await E("__dbg.diving"),await E("[__dbg.player.pos.x.toFixed(1),__dbg.player.pos.z.toFixed(1)]"))
    # decor
    await E("__dbg.player.pos.set(6.4,0,-.4);__dbg.setCam(0,.6,6)");await pg.wait_for_timeout(800)
    await E("document.querySelector('#actBtns button[data-k=decor]').dispatchEvent(new Event('pointerdown'))");await pg.wait_for_timeout(400)
    await pg.screenshot(path=f'shots/d{tag}-4shop.png')
    await E("__dbg.buyDecor('rugW')");await E("__dbg.player.pos.set(-2,0,-3);__dbg.player.yaw=0");await pg.wait_for_timeout(400);await E("__dbg.placeCarry()")
    for k,pos,yaw in [('lampL','-6.5,0,-6',3.14),('monst','6.5,0,-3',0),('rack','-1,0,-6',3.14),('postA','2,0,-7',3.14),('postB','-7,0,-3',-1.57),('shellW','5,0,-7',3.14),('chime','-5.5,0,0',0)]:
      await E(f"__dbg.buyDecor('{k}')");await E(f"__dbg.player.pos.set({pos});__dbg.player.yaw={yaw}");await pg.wait_for_timeout(300);await E("__dbg.placeCarry()")
    print('decor',await E("__dbg.save.decor.map(d=>d.k+(d.on?'+':'-')).join(' ')"),'shells',await E("__dbg.save.hearts"))
    await E("__dbg.player.pos.set(0,0,0.5);__dbg.player.yaw=3.14;__dbg.setCam(0,.75,9)");await pg.wait_for_timeout(1500)
    await pg.screenshot(path=f'shots/d{tag}-5shack.png')
    await E("__dbg.setCam(3.14,.6,9)");await pg.wait_for_timeout(1500)
    await pg.screenshot(path=f'shots/d{tag}-6shack2.png')
    await E("__dbg.openBeads('free')");await pg.wait_for_timeout(300);await pg.screenshot(path=f'shots/d{tag}-7rare.png')
    print('ERRS',errs[:8]);print('NET',reqs[:5])
    await b.close()
import os;os.makedirs('shots',exist_ok=True)
asyncio.run(run(int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]))
