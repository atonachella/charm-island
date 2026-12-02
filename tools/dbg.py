import asyncio,sys
from playwright.async_api import async_playwright
G=sys.argv[1]
async def run():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':900,'height':600});errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e)));pg.on('console',lambda m: errs.append(m.text) if m.type in('error','warning') else None)
    await pg.add_init_script('window.__s6fast=true');await pg.goto(f'file:///home/claude/build/{G}.html');await pg.wait_for_timeout(2500)
    await pg.click('#playBtn');await pg.wait_for_timeout(500);await pg.click('#doneBtn');await pg.wait_for_timeout(1200)
    ev=lambda c: pg.evaluate('c=>window.__wev(c)',c)
    for line in sys.argv[2:]:
      try:print('>',line[:80],'=>',await ev(line))
      except Exception as e:print('ERR',str(e)[:300])
      await pg.wait_for_timeout(700)
    print(errs[:10]);await b.close()
asyncio.run(run())
