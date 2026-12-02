# 2D collider map of a zone: python cmap.py <game> <zone>
import asyncio,sys
from playwright.async_api import async_playwright
G,Z=sys.argv[1],sys.argv[2]
async def run():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':1000,'height':700});errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.add_init_script('window.__s6fast=true');await pg.goto(f'file:///home/claude/build/{G}.html');await pg.wait_for_timeout(2500)
    await pg.click('#playBtn');await pg.wait_for_timeout(500);await pg.click('#doneBtn');await pg.wait_for_timeout(1500)
    r=await pg.evaluate("z=>window.__wev(`(()=>{const c=WORLD.ZB['${z}'].c,R=WORLD.ZB['${z}'].r;const out=[];for(let j=-R;j<=R;j+=1){let s='';for(let i=-R;i<=R;i+=1){const x=c[0]+i,y=c[1]+j;let ch=Math.hypot(i,j)>R?' ':'.';for(const k of colliders){if(x>=k.min.x&&x<=k.max.x&&y>=k.min.z&&y<=k.max.z){ch='#';break}}s+=ch}out.push((j+'').padStart(4)+' '+s)}return out.join(String.fromCharCode(10))})()`)",Z)
    print('     '+''.join(str(abs(i)%10) for i in range(-26,27)));print(r);print(errs[:3])
    await b.close()
asyncio.run(run())
