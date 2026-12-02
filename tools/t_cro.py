import asyncio,sys,math
from playwright.async_api import async_playwright
async def run(w,h,tag,pat):
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':w,'height':h});errs=[];reqs=[]
    pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None);pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
    pg.on('request',lambda r: reqs.append(r.url) if not r.url.startswith(('file:','data:','blob:')) else None)
    await pg.goto('file:///home/claude/build/cay.html');await pg.wait_for_timeout(1500)
    await pg.click('#playBtn');await pg.wait_for_timeout(300);await pg.click('#doneBtn');await pg.wait_for_timeout(800)
    sh=lambda n: pg.screenshot(path=f'shots/{tag}-{n}.png')
    await pg.evaluate("__dbg.save.crochets=5;__cro.open()");await pg.wait_for_timeout(900);await sh('1pick')
    await pg.click(f'.croPat[data-p="{pat}"]');await pg.wait_for_timeout(600);await pg.click('.croYarns[data-y="a"] button[data-i="5"]');await pg.wait_for_timeout(600)
    await pg.click('#croS [data-k="go"]');await pg.wait_for_timeout(600)
    # real circle gesture
    box=await (await pg.query_selector('.croCv')).bounding_box();cx,cy=box['x']+box['width']/2,box['y']+box['height']*.55
    await pg.mouse.move(cx+90,cy);await pg.mouse.down()
    for i in range(1,60):a=i/60*math.pi*4;await pg.mouse.move(cx+90*math.cos(a),cy+90*math.sin(a))
    await pg.mouse.up();await pg.wait_for_timeout(500);print(tag,'after 2 circles',await pg.evaluate("JSON.stringify({n:__cro.st.n,r:__cro.st.round,ph:__cro.st.phase})"))
    shots=0
    for k in range(400):
      s=await pg.evaluate("(()=>{const s=__cro.st;return s?{ph:s.phase,n:s.n,r:s.round}:null})()")
      if not s or s['ph'] in ('sew','decor'):break
      if s['ph']=='wait':
        if shots==0:await sh('2wait');shots=1
        await pg.evaluate("__cro.tap()")
      elif s['ph']=='stuff':
        if shots<2:await sh('3stuff');shots=2
        await pg.evaluate("__cro.tap()");await pg.wait_for_timeout(40)
      else:await pg.evaluate("__cro.addTurn(Math.PI/2)")
      if k==30:await pg.wait_for_timeout(200);await sh('2mid')
    await pg.wait_for_timeout(2200);await sh('4decor')
    for (dx,dy,t) in [(0,-30,'eye'),(0,10,'smile'),(40,10,'cheek'),(-50,-60,'spot')]:
      await pg.click(f'.croTools [data-t="{t}"]');await pg.wait_for_timeout(100)
      r=await pg.evaluate(f"(()=>{{const r=document.querySelector('.croCv').getBoundingClientRect();return[r.left+r.width/2+{dx},r.top+r.height*.5+{dy}]}})()")
      await pg.evaluate(f"__cro.decoAt({r[0]},{r[1]})")
    await pg.wait_for_timeout(500);await sh('5decorated')
    print(tag,'deco',await pg.evaluate("__cro.st.sp.deco.length"))
    await pg.click('.croTools [data-t="done"]');await pg.wait_for_timeout(300);await pg.fill('#croNm','Lily Pad');await sh('6name')
    await pg.click('#croPr [data-q="ok"]');await pg.wait_for_timeout(600);await sh('7done')
    await pg.click('#croPr [data-q="mine"]');await pg.wait_for_timeout(1500);await sh('8shelf')
    print(tag,'saved',await pg.evaluate("JSON.stringify({list:__s6.D().cro.list.map(s=>s.name+':'+s.p),made:__dbg.save.made.length,cro:__dbg.save.crochets,shells:__dbg.save.hearts})"))
    await pg.click('#croS [data-k="x"]');await pg.wait_for_timeout(400);await pg.click('#croS [data-k="x"]');await pg.wait_for_timeout(300)
    print(tag,'state',await pg.evaluate("__dbg.state"),'ERR',errs[:5],'NET',reqs[:3])
    await b.close()
w,h=(1280,800) if len(sys.argv)<3 else (800,1280)
asyncio.run(run(w,h,'cro'+sys.argv[1]+('L' if w>h else 'P'),sys.argv[1]))
