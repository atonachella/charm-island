# R8c test: toy shelf (flick spinners, best record, squish stuffies), sets, buddy, spin table, giant stuffie, reload. python -u t_r8c.py <purrch|cay> [WxH]
import asyncio,sys
from playwright.async_api import async_playwright
GAME=sys.argv[1];W,H=(1280,800)
for a in sys.argv[2:]:
  if 'x' in a:W,H=map(int,a.split('x'))
tag=f'{GAME}-{W}x{H}'
async def run():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':W,'height':H},has_touch=W<900);errs=[];reqs=[]
    pg.on('console',lambda m: errs.append(m.text) if m.type=='error' and 'GPU stall' not in m.text else None)
    pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
    pg.on('request',lambda r: reqs.append(r.url) if not r.url.startswith(('file:','data:','blob:')) else None)
    await pg.add_init_script('window.__s6fast=true');await pg.goto(f'file:///home/claude/build/{GAME}.html');await pg.wait_for_timeout(2500)
    await pg.click('#playBtn');await pg.wait_for_timeout(500)
    try:await pg.click('#doneBtn',timeout=2000)
    except Exception:pass
    await pg.wait_for_timeout(1200)
    ev=lambda c: pg.evaluate('c=>window.__wev(c)',c)
    for i in range(20):
      if await ev("state==='play'"):break
      await ev("(document.getElementById('doneBtn')||{click(){}}).click()")
      await pg.wait_for_timeout(500)
    sh=lambda n: pg.screenshot(path=f'shots/r8c-{tag}-{n}.png')
    # own 4 spinners + 4 stuffies (below set goals), 1 shiny
    await ev("(()=>{const W=save.world;const sp=WORLD.D.items.filter(i=>i.m&&i.m.s==='spinner'),st=WORLD.D.items.filter(i=>i.m&&i.m.s==='stuffie');sp.slice(0,4).forEach(i=>W.book[i.id]=1);st.slice(0,4).forEach(i=>W.book[i.id]=1);W.shiny[sp[0].id]=1;WORLD.rebuildShelves()})()")
    print('spinA before',await ev("WORLD.spinN"));await ev("WORLD.rebuildShelves();WORLD.rebuildShelves()");print('spinA after 2 rebuilds (should not grow)',await ev("WORLD.spinN"))
    # walk to shelf -> near label
    await ev("(()=>{const g=WORLD.shelves[0].g.position;player.pos.set(g.x+1.6*Math.sin(WORLD.shelves[0].g.rotation.y),.1,g.z+1.6*Math.cos(WORLD.shelves[0].g.rotation.y));player.vel.set(0,0,0);camYaw=WORLD.shelves[0].g.rotation.y;camPitch=.25;camDist=5})()");await pg.wait_for_timeout(900)
    print('near:',await ev("WORLD.near&&WORLD.near.label"),await ev("[state,player.pos.x.toFixed(1),player.pos.z.toFixed(1),JSON.stringify(WORLD.R8.near()),WORLD.dlg?1:0]"));await sh('shelf')
    await ev("WORLD.act()");await pg.wait_for_timeout(700);print('open:',await ev("$('r8Box').classList.contains('on')"),'sel',await ev("WORLD.R8.sel&&WORLD.R8.sel.name"))
    await sh('spin0')
    # real swipe on the canvas
    bb=await pg.evaluate("(()=>{const r=document.querySelector('.r8cv canvas').getBoundingClientRect();return[r.left,r.top,r.width,r.height]})()")
    x,y,w,h=bb;await pg.mouse.move(x+w*.25,y+h*.55);await pg.mouse.down();await pg.mouse.move(x+w*.75,y+h*.5,steps=3);await pg.mouse.up()
    await pg.wait_for_timeout(300)
    if not await ev("WORLD.R8.objs[0].run"):print('(swipe too slow in swiftshader; flicking via API)');await ev("WORLD.R8.flick(WORLD.R8.objs[0],1600,1)")
    await pg.wait_for_timeout(600);print('spinning after swipe:',await ev("WORLD.R8.objs[0].run"),'w',await ev("WORLD.R8.objs[0].w.toFixed(1)"));await sh('spinning')
    for i in range(60):
      if not await ev("WORLD.R8.objs[0].run"):break
      await pg.wait_for_timeout(500)
    print('stopped:',not await ev("WORLD.R8.objs[0].run"),'time',await ev("WORLD.R8.objs[0].last"),'best saved',await ev("JSON.stringify(save.world.r8.best)"))
    await sh('spun')
    # stuffies tab: tap = squish
    await pg.click('[data-tab8="stuf"]');await pg.wait_for_timeout(500);print('stuf sel',await ev("WORLD.R8.sel&&WORLD.R8.sel.name"))
    bb=await pg.evaluate("(()=>{const r=document.querySelector('.r8cv canvas').getBoundingClientRect();return[r.left,r.top,r.width,r.height]})()");x,y,w,h=bb
    await pg.mouse.move(x+w/2,y+h/2);await pg.mouse.down();await pg.wait_for_timeout(120);print('pressed squash y',await ev("(WORLD.R8.objs[0].g.scale.y/1.9).toFixed(2)"));await sh('squish');await pg.mouse.up();await pg.wait_for_timeout(80)
    print('after release sq',await ev("WORLD.R8.objs[0].sq.toFixed(2)"))
    print('buddy btn (locked, expect none):',await ev("!!document.querySelector('[data-buddy]')"))
    await pg.click('[data-tab8="sets"]');await pg.wait_for_timeout(300);await sh('sets');print('sets text:',(await ev("document.querySelector('.r8sets').innerText")).replace('\n',' | ')[:200])
    await ev("WORLD.closeO?0:0");await ev("S6.closeOv()");await pg.wait_for_timeout(500)
    # complete all sets
    await ev("(()=>{const W=save.world;WORLD.D.items.filter(i=>i.m&&(i.m.s==='spinner'||i.m.s==='stuffie')).slice(0,40).forEach((i,k)=>{W.book[i.id]=1;if(k<6)W.shiny[i.id]=1})})()")
    await pg.wait_for_timeout(5000);print('sets unlocked:',await ev("JSON.stringify(save.world.r8.sets)"),'banner',await ev("$('wBan').textContent"))
    await ev("(()=>{const g=WORLD.shelves[0].g.position;player.pos.set(g.x+3.6*Math.sin(WORLD.shelves[0].g.rotation.y),.1,g.z+3.6*Math.cos(WORLD.shelves[0].g.rotation.y));player.vel.set(0,0,0);camYaw=WORLD.shelves[0].g.rotation.y;camPitch=.2;camDist=6})()");await pg.wait_for_timeout(1500);await sh('shelf-sets')
    # race + flip
    await ev("WORLD.R8.open('spin')");await pg.wait_for_timeout(500);await pg.click('[data-race]');await pg.wait_for_timeout(500);print('race objs',await ev("WORLD.R8.objs.length"))
    await ev("WORLD.R8.flick(WORLD.R8.objs[0],2000,1);WORLD.R8.flick(WORLD.R8.objs[1],1400,-1)");await pg.wait_for_timeout(500)
    bb=await pg.evaluate("(()=>{const r=document.querySelector('.r8cv canvas').getBoundingClientRect();return[r.left,r.top,r.width,r.height]})()");x,y,w,h=bb
    await pg.mouse.click(x+w*.25,y+h*.5);await pg.wait_for_timeout(250);print('flip on left',await ev("WORLD.R8.objs[0].flip>0"));await sh('race')
    for i in range(60):
      if not await ev("WORLD.R8.objs.some(o=>o.run)"):break
      await pg.wait_for_timeout(500)
    print('race result:',await ev("(document.querySelector('.r8win')||{}).textContent"));await sh('race-done')
    # buddy
    await pg.click('[data-tab8="stuf"]');await pg.wait_for_timeout(400);await pg.click('[data-buddy]');await pg.wait_for_timeout(300);print('buddy',await ev("save.world.r8.buddy"))
    await ev("S6.closeOv()");await pg.wait_for_timeout(400)
    await ev("(()=>{const z=WORLD.ZB['home'];player.pos.set(z.c[0],.1,z.c[1]);player.vel.set(0,0,0)})()");await pg.wait_for_timeout(2500)
    print('buddy dist',await ev("WORLD.R8.buddy.position.distanceTo(player.pos).toFixed(2)"));await ev("camPitch=.3;camDist=5");await pg.wait_for_timeout(600);await sh('buddy')
    await pg.reload();await pg.wait_for_timeout(2500);await pg.click('#playBtn');await pg.wait_for_timeout(500)
    try:await pg.click('#doneBtn',timeout=2000)
    except Exception:pass
    for i in range(20):
      if await ev("state==='play'"):break
      await ev("(document.getElementById('doneBtn')||{click(){}}).click()")
      await pg.wait_for_timeout(500)
    await pg.wait_for_timeout(1500);print('after reload buddy',await ev("!!WORLD.R8.buddy"),'sets',await ev("JSON.stringify(save.world.r8.sets)"),'best',await ev("Object.keys(save.world.r8.best).length"))
    print('ERRORS',errs[:6],'NET',reqs[:4]);await b.close()
asyncio.run(run())
