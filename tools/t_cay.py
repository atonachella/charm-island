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
    await pg.screenshot(path=f'shots/c{tag}-0title.png')
    await pg.click('#playBtn');await pg.wait_for_timeout(500);await pg.screenshot(path=f'shots/c{tag}-1creator.png')
    await pg.click('#doneBtn');await pg.wait_for_timeout(800)
    await pg.screenshot(path=f'shots/c{tag}-2start.png')
    await E("__dbg.forceCust()");await pg.wait_for_timeout(300)
    await pg.wait_for_function("__dbg.cust&&__dbg.cust.mode==='wait'",timeout=60000)
    await E("__dbg.player.pos.set(5.5,0,9.2);__dbg.setCam(.6,.5,7)");await pg.wait_for_timeout(900)
    await pg.screenshot(path=f'shots/c{tag}-3kiosk.png')
    bt=await pg.query_selector('#actBtns button');print('btn',await bt.get_attribute('data-k'));await bt.dispatch_event('pointerdown');await pg.wait_for_timeout(300)
    await pg.fill('#nameIn','Coral');await pg.click('#nameOk');await pg.wait_for_timeout(600)
    bt=await pg.query_selector('#actBtns button');print('btn',await bt.get_attribute('data-k'));await bt.dispatch_event('pointerdown');await pg.wait_for_timeout(300)
    rows=await E("__dbg.bd.rows");print('order',[[x.get('c',x.get('l')) for x in r] for r in rows])
    await E("""()=>{const b=document.querySelector('#bdPal button');b.click()}""")  # maybe wrong
    for r in rows:
      for x in r:
        if 'l' in x: await E(f"document.querySelector('#bdLet button[data-l=\"{x['l']}\"]').click()")
        else: await E(f"document.querySelector('#bdPal button[data-c=\"{x['c']}\"]').click()")
    await pg.screenshot(path=f'shots/c{tag}-4beads.png')
    await E("document.getElementById('bdTie').click()");await pg.wait_for_timeout(800)
    print('orders',await E("__dbg.save.orders"),'shells',await E("__dbg.save.hearts"),'friends',await E("__dbg.save.friends.length"))
    # word order + cuff
    await E("__dbg.addHearts(60)")
    for i in range(3):
      o=await E("__dbg.makeOrder()");print('tier',o['tier'],o['name'],len(o['rows']))
    # free design
    await E("__dbg.player.pos.set(-5,0,-3.6);__dbg.setCam(0,.6,6)");await pg.wait_for_timeout(900)
    await pg.screenshot(path=f'shots/c{tag}-5shack.png')
    bt=await pg.query_selector('#actBtns button');print('btn',await bt.get_attribute('data-k'));await bt.dispatch_event('pointerdown');await pg.wait_for_timeout(300)
    await E("()=>{const bs=[...document.querySelectorAll('#bdPal button')];for(let i=0;i<10;i++)bs[i%bs.length].click()}")
    await E("document.getElementById('bdLetBtn').click()");await pg.wait_for_timeout(100)
    await pg.screenshot(path=f'shots/c{tag}-6design.png')
    await E("document.getElementById('bdSave').click()");await pg.wait_for_timeout(500)
    print('kandi',await E("__dbg.save.kandi.length"))
    # crochet
    await E("__dbg.player.pos.set(4.6,0,-3.5)");await pg.wait_for_timeout(700)
    bt=await pg.query_selector('#actBtns button');print('btn',await bt.get_attribute('data-k'));await bt.dispatch_event('pointerdown');await pg.wait_for_timeout(300)
    await E("document.querySelector('#crList .go').click()");await pg.wait_for_timeout(300)
    for i in range(14):
      await E("()=>{const c=__dbg.cr;if(c)c.x=c.zone}");await E("document.getElementById('crStitch').click()");await pg.wait_for_timeout(40)
      if i==5: await pg.screenshot(path=f'shots/c{tag}-7crochet.png')
    print('crochets',await E("__dbg.save.crochets"),'made',await E("__dbg.save.made.length"))
    # gift to friend
    await E("""()=>{const v=__dbg.vis[0];v.mode='wander';v.g.position.set(0,0,8);v.idle=true;v.t=99;__dbg.player.pos.set(0,0,9.5)}""");await pg.wait_for_timeout(700)
    ks=await E("[...document.querySelectorAll('#actBtns button')].map(b=>b.dataset.k)");print('friend btns',ks)
    if 'gift' in ks: await E("document.querySelector('#actBtns button[data-k=gift]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))");await pg.wait_for_timeout(1200)
    print('wear',await E("__dbg.save.friends[0].wear"))
    await E("__dbg.setCam(.4,.35,4)");await pg.wait_for_timeout(800)
    await pg.screenshot(path=f'shots/c{tag}-8gift.png')
    # dock + jellies
    await E("__dbg.player.pos.set(31,.3,-8);__dbg.setCam(-1.2,.5,8)");await pg.wait_for_timeout(1000)
    bt=await pg.query_selector('#actBtns button');print('btn',bt and await bt.get_attribute('data-k'))
    await pg.screenshot(path=f'shots/c{tag}-9dock.png')
    await E("__dbg.player.pos.set(0,0,-3);__dbg.setCam(.3,1.0,16)");await pg.wait_for_timeout(1200)
    await pg.screenshot(path=f'shots/c{tag}-10over.png')
    await E("__dbg.player.pos.set(28,3,4)");await pg.wait_for_timeout(1500);print('after fall',await E("[__dbg.player.pos.x,__dbg.player.pos.z]"))
    print('ERRS',errs[:8]);print('NET',reqs[:5])
    await b.close()
import os;os.makedirs('shots',exist_ok=True)
asyncio.run(run(int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]))
