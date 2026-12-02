# 2D collider map of a region: python colmap.py <game> cx cz half
import asyncio,sys,json
from playwright.async_api import async_playwright
G=sys.argv[1];cx,cz,h=map(float,sys.argv[2:5])
async def run():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':800,'height':600})
    await pg.add_init_script('window.__s6fast=true');await pg.goto(f'file:///home/claude/build/{G}.html');await pg.wait_for_timeout(2500)
    await pg.click('#playBtn');await pg.wait_for_timeout(500);await pg.click('#doneBtn');await pg.wait_for_timeout(1200)
    d=await pg.evaluate("()=>window.__wev(`({c:colliders.map(c=>[c.min.x,c.min.z,c.max.x,c.max.z,c.max.y]),n:WORLD.npcs.map(o=>[o.n.id,o.x,o.z]),f:WORLD.finds.map(f=>[f.it.id,f.x,f.z])})`)")
    json.dump(d,open(f'/tmp/col_{G}.json','w'));await b.close()
asyncio.run(run())
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
d=json.load(open(f'/tmp/col_{G}.json'));fig,ax=plt.subplots(figsize=(9,9))
for x0,z0,x1,z1,y in d['c']:
  if x1<cx-h or x0>cx+h or z1<cz-h or z0>cz+h:continue
  ax.add_patch(plt.Rectangle((x0,z0),x1-x0,z1-z0,fill=True,alpha=.35,color='C0' if y<1 else 'C3'))
for k,c in [('n','g'),('f','m')]:
  for i,x,z in d[k]:
    if abs(x-cx)<h and abs(z-cz)<h:ax.plot(x,z,'o',color=c);ax.text(x,z,i,fontsize=7)
ax.set_xlim(cx-h,cx+h);ax.set_ylim(cz+h,cz-h);ax.set_aspect('equal');ax.grid(alpha=.3);ax.set_xticks(range(int(cx-h),int(cx+h)+1,4));ax.set_yticks(range(int(cz-h),int(cz+h)+1,4));ax.tick_params(labelsize=6)
plt.savefig(f'shots/col_{G}_{int(cx)}_{int(cz)}.png',dpi=80,bbox_inches='tight')
