# quick R4 check: stair landings (slow drops), shelf + spinner looks. python t_r4q.py <game>
import asyncio,sys
from playwright.async_api import async_playwright
G=sys.argv[1]
async def run():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':1280,'height':800});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.add_init_script('window.__s6fast=true');await pg.goto(f'file:///home/claude/build/{G}.html');await pg.wait_for_timeout(2500)
    await pg.click('#playBtn');await pg.wait_for_timeout(500);await pg.click('#doneBtn');await pg.wait_for_timeout(1500)
    ev=lambda c:pg.evaluate('c=>window.__wev(c)',c)
    await ev("(()=>{const W=save.world,D=WORLD.D;for(const i of D.items)if(i.cat==='stuf'||i.cat==='spin'){W.book[i.id]=1;if(Math.random()<.3)W.shiny[i.id]=1}WORLD.rebuildShelves()})()")
    c=await ev("WORLD.D.zones[4].c");lx,lz=(c[0]+10,c[1]+10) if G=='purrch' else (c[0]+4,c[1]+6)
    for i in (0,8,15,22):
      a=.3+i*6.283185*.9/23;await ev(f"(()=>{{player.pos.set({lx}+Math.cos({a})*3.05,{.35*(i+1)+.5},{lz}+Math.sin({a})*3.05);player.vel.set(0,0,0)}})()");await pg.wait_for_timeout(4000)
      print('step',i,'h',round(.35*(i+1),2),'landed',round(await ev("player.pos.y"),2),'grounded',await ev("player.grounded"))
    sx,sz=(-5.6,-17) if G=='purrch' else (-6.4,9.2)
    for yaw in (1.57,-1.57):
      await ev(f"(()=>{{player.pos.set({sx}+2.2,.1,{sz});player.vel.set(0,0,0);camYaw={yaw};camPitch=.18;camDist=4.5}})()");await pg.wait_for_timeout(2500);await pg.screenshot(path=f'shots/r4q-{G}-shelf{yaw}.png')
    print('errs',errs[:3]);await b.close()
asyncio.run(run())
