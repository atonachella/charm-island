# python shot.py <build_dir> <game> <name> <zone> x z yaw pitch dist [night]
import asyncio,sys
from playwright.async_api import async_playwright
d,G,n,z,x,zz,yaw,pit,dist=sys.argv[1:10];night=len(sys.argv)>10
async def run():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':1280,'height':800})
    await pg.add_init_script('window.__s6fast=true');await pg.goto(f'file:///home/claude/{d}/{G}.html');await pg.wait_for_timeout(2500)
    await pg.click('#playBtn');await pg.wait_for_timeout(500);await pg.click('#doneBtn');await pg.wait_for_timeout(1200)
    ev=lambda c: pg.evaluate('c=>window.__wev(c)',c)
    await ev("(()=>{const W=save.world;for(const k of ['fy3','home1','home2','home3','s1d','s2d','sd1','sd2'])W.fl[k]=1;for(const b of WORLD.D.bridges)W.fl[b[2]]=1})()")
    if night:await ev("WORLD.waitUntil(.9)")
    await ev(f"(()=>{{const c=WORLD.ZB['{z}'].c;player.pos.set(c[0]+{x},.1,c[1]+{zz});player.vel.set(0,0,0);camYaw={yaw};camPitch={pit};camDist={dist}}})()");await pg.wait_for_timeout(2500)
    await pg.screenshot(path=f'shots/{n}.png');await b.close()
asyncio.run(run())
