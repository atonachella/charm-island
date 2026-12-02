# Quick R2 screenshots: python shot_r2.py <purrch|cay> [tag]  -> shots/<game>-<tag>-<n>.png
import asyncio,sys,json
from playwright.async_api import async_playwright
GAME=sys.argv[1];TAG=sys.argv[2] if len(sys.argv)>2 else 'r2'
VIEWS={'purrch':[('main-a',0,-66,0,.32,13),('main-b',-6,-90,2.4,.38,12),('main-c',8,-78,-2.2,.4,11),('garden',-10,8,-.8,.4,13),('gate',2,-18,0,.3,10)],
       'cay':[('lag-a',-66,-28,-1.4,.35,13),('lag-b',-90,-40,2.2,.4,12),('lag-c',-78,-24,3.4,.42,11),('beach',8,10,.6,.4,13),('gate',-14,-6,-1.2,.3,10)]}
async def run():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':1280,'height':800});errs=[]
    pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
    pg.on('console',lambda m: errs.append(m.text) if m.type=='error' and 'GPU stall' not in m.text else None)
    await pg.add_init_script('window.__s6fast=true');await pg.goto(f'file:///home/claude/build/{GAME}.html');await pg.wait_for_timeout(2500)
    await pg.click('#playBtn');await pg.wait_for_timeout(500);await pg.click('#doneBtn');await pg.wait_for_timeout(1500)
    ev=lambda c: pg.evaluate('c=>window.__wev(c)',c)
    if 'night' in sys.argv:await ev("WORLD.waitUntil(.9)")
    for n,x,z,yaw,pit,dist in VIEWS[GAME]:
      await ev(f"(()=>{{player.pos.set({x},.1,{z});player.vel.set(0,0,0);camYaw={yaw};camPitch={pit};camDist={dist}}})()");await pg.wait_for_timeout(1400)
      await pg.screenshot(path=f'shots/{GAME}-{TAG}-{n}.png')
    print('errors',errs[:6]);await b.close()
asyncio.run(run())
