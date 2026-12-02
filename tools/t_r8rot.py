# R8 rotate test: flip phone size back and forth mid-play, check canvas + camera follow and view comes back.
import asyncio,sys
from playwright.async_api import async_playwright
G=sys.argv[1]
async def run():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    ctx=await b.new_context(viewport={'width':384,'height':832},has_touch=True,is_mobile=True);pg=await ctx.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.add_init_script('window.__s6fast=true');await pg.goto(f'file:///home/claude/build/{G}.html');await pg.wait_for_timeout(2500)
    await pg.click('#playBtn');await pg.wait_for_timeout(500)
    try:await pg.click('#doneBtn',timeout=2000)
    except Exception:pass
    await pg.wait_for_timeout(1000);ok=True
    for i,(w,h) in enumerate([(832,384),(384,832),(832,384),(360,740)]):
      await pg.set_viewport_size({'width':w,'height':h});await pg.wait_for_timeout(120)
      mid=await pg.evaluate("document.getElementById('c').style.opacity")
      await pg.wait_for_timeout(900)
      r=await pg.evaluate("c=>window.__wev(c)","[renderer.domElement.width/renderer.getPixelRatio()|0,renderer.domElement.height/renderer.getPixelRatio()|0,camera.aspect.toFixed(3),camera.fov,document.getElementById('c').style.opacity]")
      good=abs(r[0]-w)<=2 and abs(r[1]-h)<=2 and abs(float(r[2])-w/h)<.01 and r[4]=='1' and r[3]==(70 if w<h else 55)
      ok&=good;print(f'{w}x{h} mid-opacity {mid} ->',r,'OK' if good else 'BAD')
      await pg.screenshot(path=f'shots/r8rot-{G}-{i}.png')
    print(G,'ROTATE','PASS' if ok and not errs else 'FAIL',errs[:2]);await b.close()
asyncio.run(run())
