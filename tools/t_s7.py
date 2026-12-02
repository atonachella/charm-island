import asyncio,sys,json
from playwright.async_api import async_playwright
FIND="""(()=>{const E=__s7.E;if(!E)return null;let best=null;
 for(let i=0;i<E.w*E.h;i++){if(!E.isP(i))continue;const x=i%E.w,y=(i/E.w)|0;
  if(x<E.w-1&&y<E.h-1){const q=[i,i+1,i+1+E.w,i+E.w];if(q.every(j=>E.mask[j]&&E.isP(j)&&E.cell[j].c===E.cell[i].c))return{p:[...q,i],loop:1}}
  for(const j of E.adj(i))if(E.isP(j)&&E.cell[j].c===E.cell[i].c){const k=E.adj(j).find(k=>k!==i&&E.isP(k)&&E.cell[k].c===E.cell[i].c);const p=k!=null?[i,j,k]:[i,j];if(!best||p.length>best.p.length)best={p,loop:0}}}
 return best})()"""
async def drag(pg,p):
  r=await pg.evaluate("""(()=>{const c=document.querySelector('#s7cv').getBoundingClientRect(),E=__s7.E;const cs=Math.floor(Math.min((c.width-16)/E.w,(c.height-16)/E.h,104));return{l:c.left+(c.width-cs*E.w)/2,t:c.top+(c.height-cs*E.h)/2,cs,w:E.w}})()""")
  pt=lambda i:(r['l']+(i%r['w']+.5)*r['cs'],r['t']+(i//r['w']+.5)*r['cs'])
  x,y=pt(p[0]);await pg.mouse.move(x,y);await pg.mouse.down()
  for i in p[1:]:
    x2,y2=pt(i)
    for k in range(1,5):await pg.mouse.move(x+(x2-x)*k/4,y+(y2-y)*k/4)
    x,y=x2,y2
  await pg.mouse.up()
async def run(game,w,h,tag):
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':w,'height':h})
    errs=[];reqs=[]
    pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
    pg.on('request',lambda r: reqs.append(r.url) if not r.url.startswith(('file:','data:','blob:')) else None)
    await pg.add_init_script('window.__s6fast=true');await pg.goto(f'file:///home/claude/build/{game}.html');await pg.wait_for_timeout(1500)
    await pg.click('#playBtn');await pg.wait_for_timeout(400);await pg.click('#doneBtn');await pg.wait_for_timeout(1200)
    sh=lambda n: pg.screenshot(path=f'shots/{tag}-{n}.png')
    await pg.click('#s6Btn');await pg.wait_for_timeout(300);await sh('1hub')
    await pg.click('#s6hub [data-go="pz"]');await pg.wait_for_timeout(400);await sh('2map')
    await pg.click('#s7map .s7n[data-l="0"]');await pg.wait_for_timeout(700);await sh('3board')
    moves=0;loops=0
    for m in range(26):
      st=await pg.evaluate("(()=>{const E=__s7.E;return E?{mv:E.moves,won:E.won()}:null})()")
      if not st or st['won'] or st['mv']<=0:break
      for _ in range(40):
        if await pg.evaluate("__s7.settled()"):break
        await pg.wait_for_timeout(50)
      c=await pg.evaluate(FIND)
      if m==2:
        # mid-drag screenshot
        pass
      await drag(pg,c['p']);moves+=1;loops+=c['loop']
      if m==1:await pg.wait_for_timeout(90);await sh('4mid')
      await pg.wait_for_timeout(250)
    await pg.wait_for_timeout(1200);await sh('5end')
    print(tag,'moves',moves,'loops',loops,'end:',await pg.inner_text('#s7end h2'),'| stars',await pg.evaluate("__s7.P().st"))
    await pg.click('#s7end [data-k="dare"]');await pg.wait_for_timeout(300);await sh('6dare')
    await pg.click('#s6link [data-k="ok"]');await pg.wait_for_timeout(300)
    # receive a challenge code from the sister's game
    other=1 if game=='purrch' else 0
    code=await pg.evaluate(f"__s6.encode({other},2,4,(6<<2)|1)")
    await pg.click('#s7map [data-k="back"]');await pg.click('#s6hub [data-go="link"]');await pg.click('#s6link [data-k="enter"]')
    for s in code: await pg.click(f'#s6link [data-s="{s}"]')
    await pg.click('#s6link [data-k="open"]');await pg.wait_for_timeout(300);await sh('7chal')
    print(tag,'chal:',await pg.inner_text('#s6link h2'),await pg.evaluate("JSON.stringify(__s7.P().ch)"))
    await pg.click('#s6link [data-k="go"]');await pg.wait_for_timeout(700);await sh('8chalboard')
    # force-lose quickly: burn moves
    for m in range(26):
      st=await pg.evaluate("(()=>{const E=__s7.E;return E?{mv:E.moves,won:E.won()}:null})()")
      if not st or st['won'] or st['mv']<=0:break
      c=await pg.evaluate("(()=>{const E=__s7.E;for(let i=0;i<E.w*E.h;i++)if(E.isP(i))for(const j of E.adj(i))if(E.isP(j)&&E.cell[j].c===E.cell[i].c)return[i,j]})()")
      await pg.evaluate(f"__s7.commit({json.dumps(c)},false)")
    await pg.wait_for_timeout(1500);await sh('9lose')
    print(tag,'lose end:',await pg.inner_text('#s7end h2'))
    await pg.click('#s7end [data-k="map"]');await pg.wait_for_timeout(400);await sh('10map2')
    # unlock world 2 + jump to a hard level for visuals
    await pg.evaluate("(()=>{const p=__s7.P();for(let i=0;i<12;i++)p.st[i]=2;})()")
    for lv in [11,13,20,23]:
      await pg.evaluate(f"__s7.start({lv},null)");await pg.wait_for_timeout(600);await sh(f'11lv{lv+1}')
    await pg.evaluate("__s7.stop()");await pg.evaluate("__s7.map()");await pg.wait_for_timeout(400);await sh('12map3')
    await pg.click('#s7map [data-k="back"]');await pg.wait_for_timeout(200);await sh('13hub')
    await pg.click('#s6hub [data-go="x"]');await pg.wait_for_timeout(300)
    print(tag,'state',await pg.evaluate("__dbg.state"),'currency',await pg.evaluate("__dbg.save.hearts"),'board',await pg.evaluate("JSON.stringify(__s6.board())"))
    await pg.reload();await pg.wait_for_timeout(1500);print(tag,'persist st',await pg.evaluate("JSON.stringify(__s6.D().pz&&__s6.D().pz.st)"))
    print(tag,'ERRORS',errs[:6],'NET',reqs[:3])
    await b.close()
game=sys.argv[1];w,h=(1280,800) if len(sys.argv)<3 else (800,1280)
asyncio.run(run(game,w,h,game+('L' if w>h else 'P')))
