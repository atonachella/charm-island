# R8b: early-screen "needs scrolling?" check. python -u t_r8b.py <purrch|cay> [WxH ...]
# Flags any visible box whose content is taller/wider than the box (= kid has to scroll), plus anything off-screen.
import asyncio,sys
from playwright.async_api import async_playwright
GAME=sys.argv[1]
SIZES=[tuple(map(int,a.split('x'))) for a in sys.argv[2:] if 'x' in a] or [(1280,800),(800,1280),(384,832),(832,384)]
CHK="""(()=>{const W=innerWidth,H=innerHeight,bad=[];
const vis=e=>{for(let p=e;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p);if(s.display==='none'||s.visibility==='hidden'||+s.opacity===0)return false}return true};
for(const e of document.querySelectorAll('body *')){if(e.tagName==='CANVAS'||e.tagName==='svg'||e.closest('svg'))continue;if(!vis(e))continue;
 const s=getComputedStyle(e),r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;
 const name=(e.id||(''+e.className)||e.tagName).slice(0,26);
 if(/(auto|scroll)/.test(s.overflowY)&&e.scrollHeight>e.clientHeight+6)bad.push('SCROLL '+name+' '+e.clientHeight+'/'+e.scrollHeight);
 else if(r.bottom>H+2&&r.top<H&&r.height>20&&!e.parentElement.closest('[style]'))bad.push('OFF '+name+' bottom '+(r.bottom|0)+'>'+H)}
return [...new Set(bad)].slice(0,10)})()"""
async def run():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    tot=0
    for (W,H) in SIZES:
      ctx=await b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=W<900 or H<900,device_scale_factor=1)
      pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e: errs.append(str(e)[:120]))
      await pg.add_init_script('window.__s6fast=true');await pg.goto(f'file:///home/claude/build/{GAME}.html');await pg.wait_for_timeout(2500)
      tag=f'{W}x{H}';ev=lambda c: pg.evaluate('c=>window.__wev(c)',c);n=0
      async def chk(nm):
        nonlocal n;await pg.wait_for_timeout(450);await pg.screenshot(path=f'shots/r8b-{GAME}-{tag}-{nm}.png');bad=await pg.evaluate(CHK)
        if bad:print(f'  {tag} {nm}:',bad);n+=len(bad)
      await chk('title')
      await pg.click('#playBtn');await chk('creator')
      try:await pg.click('#doneBtn',timeout=2000)
      except Exception:pass
      await pg.wait_for_timeout(1200);await chk('hud')
      for nm,js in [('menu','openMenu()'),('grown',"openGrown('play')"),('adopt',"typeof openAdopt==='function'?openAdopt():0"),('naming',"typeof openNaming==='function'?openNaming(Object.keys(RBY)[0]):0"),('pets','openPets()'),
                    ('printer',"typeof openPrinter==='function'?openPrinter():0"),('pizza',"typeof openPizza==='function'?openPizza():0"),('cro','typeof openCro==="function"?openCro():0'),('design','typeof openDesign==="function"?openDesign():0'),
                    ('beads',"typeof openBeads==='function'?openBeads('design'):0"),('kandi',"typeof openKandi==='function'?openKandi():0"),('crochet',"typeof openCrochet==='function'?openCrochet():0"),('decor',"typeof openDecor==='function'?openDecor():0"),('book','WORLD.openBook()'),('map','WORLD.openMap()'),('journal','WORLD.openJournal()'),('hub','S6.hub()'),('home','WORLD.openHome&&WORLD.openHome()')]:
        try:await ev(js)
        except Exception as e:print('  ',nm,'err',str(e)[:90]);continue
        await chk(nm)
        await ev("(()=>{try{S6.closeOv&&S6.closeOv()}catch(e){};document.querySelectorAll('.wOv.on').forEach(e=>e.classList.remove('on'));try{show('play');state='play'}catch(e){}})()")
      # every quest-giver's first talk pages + toasts
      await ev("WORLD.talk(WORLD.npcs[0])");await chk('talk0')
      for i in range(10):
        if not await ev("!!WORLD.dlg"):break
        await ev("WORLD.dlgTap()");await pg.wait_for_timeout(80);await ev("WORLD.dlgTap()")
      await chk('tracker')
      await ev("toast('Your print is done. That will make a great pin for the gate hinge, Gus will love it!')");await chk('toast')
      print(GAME,tag,'problems',n,'errs',errs[:3]);tot+=n;await ctx.close()
    await b.close();print('TOTAL',tot)
asyncio.run(run())
