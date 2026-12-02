import asyncio,sys
from playwright.async_api import async_playwright
G=sys.argv[1]
async def run():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':1280,'height':800});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.add_init_script('window.__s6fast=true');await pg.goto(f'file:///home/claude/build/{G}.html');await pg.wait_for_timeout(2500)
    await pg.click('#playBtn');await pg.wait_for_timeout(500);await pg.click('#doneBtn');await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>window.__wev(c)',c)
    await ev("(()=>{const W=save.world;for(const k of ['k1d','k3d','h1d','h2d','flags'])W.fl[k]=1})()")
    c=await ev("WORLD.D.zones[4].c")
    for n,(x,z,yaw,pi,d,night) in enumerate([(-2,-12,3.14,.3,16,0),(8,-6,-1.2,.25,12,0),(-8,8,-2.4,.3,13,0),(2,4,.9,.3,16,1)]):
      await ev(f"WORLD.waitUntil({.9 if night else .42})");await ev(f"(()=>{{player.pos.set({c[0]+x},.1,{c[1]+z});player.vel.set(0,0,0);camYaw={yaw};camPitch={pi};camDist={d}}})()");await pg.wait_for_timeout(2200);await pg.screenshot(path=f'shots/r4s-{G}-{n}.png')
    print('errs',errs[:3]);await b.close()
asyncio.run(run())
