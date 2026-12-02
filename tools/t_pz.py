import asyncio,sys
from playwright.async_api import async_playwright
async def run(w,h,tag):
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':w,'height':h},has_touch=True)
    errs=[];reqs=[]
    pg.on('console',lambda m: errs.append(m.text) if m.type in('error','warning') else None)
    pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
    pg.on('request',lambda r: reqs.append(r.url) if not r.url.startswith(('file:','data:')) else None)
    await pg.goto('file:///home/claude/build/purrch.html');await pg.wait_for_timeout(1500)
    await pg.click('#playBtn');await pg.wait_for_timeout(400);await pg.click('#doneBtn');await pg.wait_for_timeout(800)
    await pg.evaluate("""()=>{const D=__dbg;D.addHearts(30);const d=D.newPetData('kitty','Mochi');D.save.pets.push(d);D.spawnPet(d)}""");await pg.wait_for_timeout(2500)
    await pg.evaluate("__dbg.player.pos.set(2.6,0,-5.6);__dbg.setCam(0,.6,6)");await pg.wait_for_timeout(1200)
    await pg.screenshot(path=f'shots/{tag}-a-cafe.png')
    bt=await pg.query_selector('#actBtns button[data-k="pizza"]');print('pizza btn',bool(bt))
    await bt.dispatch_event('pointerdown');await pg.wait_for_timeout(400)
    for i in range(3): await pg.click(f'#pzSteps button[data-s="{i}"]',force=True);await pg.wait_for_timeout(150)
    order=await pg.evaluate("__dbg.pz.order.map(o=>[o.em,o.n])");print(order)
    await pg.click('#pzTops button[data-e="🍎"]') if '🍎' not in [o[0] for o in order] else None
    for em,n in order:
      for k in range(n): await pg.click(f'#pzTops button[data-e="{em}"]');await pg.wait_for_timeout(60)
    await pg.screenshot(path=f'shots/{tag}-b-pizza.png')
    await pg.evaluate("document.getElementById('pzGo').click()");await pg.wait_for_function("__dbg.pz&&__dbg.pz.baked",timeout=15000);await pg.wait_for_timeout(300)
    await pg.screenshot(path=f'shots/{tag}-c-baked.png')
    await pg.evaluate("document.getElementById('pzGo').click()");await pg.wait_for_timeout(500)
    print('carry',await pg.evaluate("!!__dbg.save.carry"))
    await pg.evaluate("__dbg.player.pos.set(24,0,2);__dbg.player.cp=__dbg.player.pos.clone();__dbg.setCam(-1.4,.5,9)");await pg.wait_for_timeout(1500)
    await pg.screenshot(path=f'shots/{tag}-d-course.png')
    # walk across course with keyboard: hold D-equivalent along +x: camYaw such that... just teleport along platforms
    for pos in ['27.4,0.8,2','30.4,1.4,2','33.5,2,3.2','36.8,2,3.2']:
      await pg.evaluate(f"__dbg.player.pos.set({pos})");await pg.wait_for_timeout(500)
    print('cp',await pg.evaluate("[__dbg.player.cp.x,__dbg.player.cp.y]"))
    await pg.evaluate("__dbg.player.pos.set(40,5,9)");await pg.wait_for_timeout(1500)
    print('after fall',await pg.evaluate("[__dbg.player.pos.x.toFixed(1),__dbg.player.pos.y.toFixed(1)]"))
    await pg.evaluate("__dbg.player.pos.set(47,0,1.5);__dbg.setCam(-1.4,.5,7)");await pg.wait_for_timeout(1200)
    await pg.screenshot(path=f'shots/{tag}-e-deliver.png')
    print('carry',await pg.evaluate("!!__dbg.save.carry"),'deliv',await pg.evaluate("__dbg.save.deliveries"),'hearts',await pg.evaluate("__dbg.save.hearts"))
    print('ERRS',errs[:8]);print('NET',reqs[:5])
    await b.close()
import os;os.makedirs('shots',exist_ok=True)
asyncio.run(run(int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]))
