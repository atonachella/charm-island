# R8 phone-fit shots + overflow check. python -u t_r8.py <purrch|cay> [WxH ...]
# Measures any visible UI element that pokes past the screen edge, in phone sizes, both ways.
import asyncio,sys,json
from playwright.async_api import async_playwright
GAME=sys.argv[1]
SIZES=[tuple(map(int,a.split('x'))) for a in sys.argv[2:] if 'x' in a] or [(384,832),(832,384),(360,740),(740,360)]
CHK="""(()=>{const W=innerWidth,H=innerHeight,bad=[];
for(const e of document.querySelectorAll('body *')){const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||+s.opacity===0)continue;
 if(e.closest('[style*="display: none"]'))continue;if(e.tagName==='CANVAS'||e.id==='loading')continue;
 const r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;
 let p=e.parentElement,clip=false;while(p&&p!==document.body){const ps=getComputedStyle(p);if(/(auto|scroll|hidden)/.test(ps.overflow+ps.overflowX+ps.overflowY)){const pr=p.getBoundingClientRect();if(r.right>pr.right+1||r.left<pr.left-1||r.bottom>pr.bottom+1){clip=true;break}}p=p.parentElement}
 if(clip)continue;
 if(r.right>W+1||r.left<-1||r.bottom>H+1||r.top<-1)bad.push((e.id||e.className||e.tagName).toString().slice(0,30)+' '+[r.left|0,r.top|0,r.right|0,r.bottom|0].join(','))}
const sc=[...document.querySelectorAll('body *')].filter(e=>e.scrollWidth>e.clientWidth+2&&/(visible)/.test(getComputedStyle(e).overflowX)&&e.clientWidth>0&&getComputedStyle(e).display!=='none').map(e=>'wide:'+(e.id||e.className).toString().slice(0,25));
return bad.slice(0,12).concat(sc.slice(0,6))})()"""
async def run():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    allbad=0
    for (W,H) in SIZES:
      ctx=await b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True,device_scale_factor=1)
      pg=await ctx.new_page();errs=[]
      pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
      await pg.add_init_script('window.__s6fast=true');await pg.goto(f'file:///home/claude/build/{GAME}.html');await pg.wait_for_timeout(2500)
      tag=f'{GAME}-{W}x{H}';ev=lambda c: pg.evaluate('c=>window.__wev(c)',c)
      async def chk(n):
        await pg.screenshot(path=f'shots/r8-{tag}-{n}.png');bad=await pg.evaluate(CHK)
        print(f'  {n}:', 'OK' if not bad else bad);return len(bad)
      nb=0;nb+=await chk('title')
      await pg.click('#playBtn');await pg.wait_for_timeout(500)
      try:await pg.click('#doneBtn',timeout=2000)
      except Exception:pass
      await pg.wait_for_timeout(1500);nb+=await chk('hud')
      await ev("WORLD.talk(WORLD.npcs[0])");await pg.wait_for_timeout(600)
      await ev("(()=>{const t=document.getElementById('wDlgText');if(t)t.textContent='Hi there! This is a really long line to test wrapping on a tiny phone screen, with words like thunderstorm and lighthouse-keeper and a few more after that.'})()");await pg.wait_for_timeout(100);nb+=await chk('talk')
      for i in range(14):
        if not await ev("!!WORLD.dlg"):break
        await ev("WORLD.dlgTap()");await pg.wait_for_timeout(60)
      for nm,js in [('book','WORLD.openBook()'),('map','WORLD.openMap()'),('journal','WORLD.openJournal()'),('hub','S6.hub()'),('link','S6.Link&&S6.Link.open?S6.Link.open():0'),('home','WORLD.openHome&&WORLD.openHome()')]:
        try:await ev(js)
        except Exception as e:print('  ',nm,'err',str(e)[:80]);continue
        await pg.wait_for_timeout(500);nb+=await chk(nm)
        await ev("S6.closeOv&&S6.closeOv()");await ev("document.querySelectorAll('.wOv.on,.ov.on,.on[id^=s6]').forEach(e=>e.classList.remove('on'))");await pg.wait_for_timeout(200)
      await ev("openGrown&&openGrown()");await pg.wait_for_timeout(400);nb+=await chk('grown')
      print(tag,'problems',nb,'errs',errs[:3]);allbad+=nb;await ctx.close()
    await b.close();print('TOTAL',allbad)
asyncio.run(run())
