# placement check: new R5 points vs the R4 world's colliders + island radius. python chk.py <game>
import asyncio,sys,json
from playwright.async_api import async_playwright
G=sys.argv[1];P=json.load(open('/tmp/pts.json'))[G]
async def run():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':900,'height':600})
    await pg.add_init_script('window.__s6fast=true');await pg.goto(f'file:///home/claude/build_r5/{G}.html');await pg.wait_for_timeout(2500)
    await pg.click('#playBtn');await pg.wait_for_timeout(500);await pg.click('#doneBtn');await pg.wait_for_timeout(1200)
    await pg.evaluate("P=>{window.__P=P}",P)
    r=await pg.evaluate("()=>window.__wev(`window.__P.map(([z,x,y,k])=>{const Z=WORLD.ZB[z],c=Z.c,X=c[0]+x,Y=c[1]+y;let hit=[];for(const k2 of colliders){const dx=Math.max(k2.min.x-X,0,X-k2.max.x),dz=Math.max(k2.min.z-Y,0,Y-k2.max.z);if(Math.hypot(dx,dz)<.7&&k2.max.y>.2)hit.push([+k2.min.x.toFixed(1)-c[0],+k2.min.z.toFixed(1)-c[1],+(k2.max.x-k2.min.x).toFixed(1),+(k2.max.z-k2.min.z).toFixed(1)].map(v=>+(+v).toFixed(1)))}return [z,x,y,k,+Math.hypot(x,y).toFixed(1),hit.slice(0,2)]})`)")
    for z,x,y,k,d,h in r:
      flag=('HIT '+str(h) if h else '')+(' EDGE' if d>Z(z) else '')
      if flag:print(z,x,y,k,d,flag)
    await b.close()
def Z(z):return 24.5 if z in('main','market') else 25
asyncio.run(run())
