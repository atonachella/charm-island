import asyncio,sys
from playwright.async_api import async_playwright
async def run(game):
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':800,'height':1280},has_touch=True);errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.add_init_script('window.__s6fast=true');await pg.goto(f'file:///home/claude/build/{game}.html');await pg.wait_for_timeout(1200)
    await pg.click('#playBtn');await pg.wait_for_timeout(300);await pg.click('#doneBtn');await pg.wait_for_timeout(800)
    await pg.evaluate("__s6.Mc.newGame('ai',1)");await pg.wait_for_timeout(500)
    await pg.screenshot(path=f'shots/{game}P-board.png')
    await pg.evaluate("__s6.Link.maker()");await pg.wait_for_timeout(300);await pg.screenshot(path=f'shots/{game}P-maker.png')
    print(game,'errs',errs);await b.close()
asyncio.run(run(sys.argv[1]))
