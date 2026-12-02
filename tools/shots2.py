# python shots2.py <build_dir> <game> <prefix> "name,zone,x,z,yaw,pitch,dist" ...   multi-shot, one browser
import asyncio,sys
from playwright.async_api import async_playwright
d,G,pre=sys.argv[1:4];S=[a.split(',') for a in sys.argv[4:]]
async def run():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':960,'height':600});errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.add_init_script('window.__s6fast=true');await pg.goto(f'file://{d}/{G}.html');await pg.wait_for_timeout(2500)
    await pg.click('#playBtn');await pg.wait_for_timeout(500)
    try:await pg.click('#doneBtn',timeout=2000)
    except Exception:pass
    await pg.wait_for_timeout(1200)
    ev=lambda c: pg.evaluate('c=>window.__wev(c)',c)
    await ev("(()=>{const W=save.world;for(const k of ['fy3','home1','home2','home3','s1d','s2d','sd1','sd2'])W.fl[k]=1;for(const b of WORLD.D.bridges)W.fl[b[2]]=1;WORLD.refresh&&WORLD.refresh()})()")
    for n,z,x,zz,yaw,pit,dist in S:
      await ev(f"(()=>{{const c=WORLD.ZB['{z}'].c;player.pos.set(c[0]+{x},.1,c[1]+{zz});player.vel.set(0,0,0);camYaw={yaw};camPitch={pit};camDist={dist}}})()");await pg.wait_for_timeout(1800)
      await pg.screenshot(path=f'shots/{pre}-{n}.png')
    print('errs',errs);await b.close()
asyncio.run(run())
