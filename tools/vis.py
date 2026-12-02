import asyncio,sys
from playwright.async_api import async_playwright
async def run():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':1280,'height':800},has_touch=True);errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e)[:200]))
    await pg.goto('file:///home/claude/w/build/cay.html');await pg.wait_for_timeout(2000)
    await pg.click('#playBtn');await pg.wait_for_timeout(400);await pg.click('#doneBtn');await pg.wait_for_timeout(1200)
    ks=await pg.evaluate("__dbg.ROSTER.map(r=>r.id)");print(ks)
    await pg.evaluate("""()=>{const ids=__dbg.ROSTER.map(r=>r.id);ids.forEach((k,i)=>{const v=__dbg.spawnVis({id:99+i,kind:k,name:k,wear:null},new THREE.Vector3(-6+i*1.6,0,8));v.mode='x';v.g.rotation.y=.6});__dbg.player.pos.set(-2.5,0,11.5);__dbg.setCam(0,.15,3.2)}""")
    await pg.wait_for_timeout(1500);await pg.screenshot(path='/home/claude/w/shots/cayvis.png');print(errs)
    await b.close()
asyncio.run(run())
