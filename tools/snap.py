import asyncio,sys
from playwright.async_api import async_playwright
async def run(f,w,h,tag,js):
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':w,'height':h},has_touch=True);errs=[]
    pg.on('console',lambda m: errs.append(m.text[:300]) if m.type in('error','warning') else None)
    pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)[:300]))
    await pg.goto('file:///home/claude/ci/build/'+f);await pg.wait_for_timeout(2000)
    await pg.click('#playBtn');await pg.wait_for_timeout(500);await pg.screenshot(path=f'shots/{tag}-0creator.png');await pg.click('#doneBtn');await pg.wait_for_timeout(1500)
    for i,(cmd) in enumerate(js):
      await pg.evaluate(cmd);await pg.wait_for_timeout(1800);await pg.screenshot(path=f'shots/{tag}-{i+1}.png')
    print('ERRS',errs[:6]);await b.close()
f,w,h,tag=sys.argv[1:5];js=sys.argv[5:]
asyncio.run(run(f,int(w),int(h),tag,js))
