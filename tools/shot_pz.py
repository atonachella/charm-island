import asyncio,sys
from playwright.async_api import async_playwright
async def run(w,h,tag,steps):
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':w,'height':h},has_touch=True);errs=[]
    pg.on('console',lambda m: errs.append(m.text[:200]) if m.type in('error','warning') else None)
    pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)[:300]))
    await pg.goto('file:///home/claude/build/purrch.html');await pg.wait_for_timeout(2500)
    await pg.screenshot(path=f'/home/claude/w/shots/{tag}-0title.png')
    await pg.click('#playBtn');await pg.wait_for_timeout(500);await pg.click('#doneBtn');await pg.wait_for_timeout(1200)
    await pg.evaluate("""()=>{const D=__dbg;D.addHearts(130);for(const k of D.ROSTER.map(r=>r.id)){const d=D.newPetData(k,k);D.save.pets.push(d);D.spawnPet(d)}}""")
    await pg.wait_for_timeout(1500)
    for i,js in enumerate(steps):
      await pg.evaluate(js);await pg.wait_for_timeout(1700);await pg.screenshot(path=f'/home/claude/w/shots/{tag}-{i+1}.png')
    print('ERRS',errs[:8]);await b.close()
w,h,tag=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
asyncio.run(run(w,h,tag,sys.argv[4:]))
