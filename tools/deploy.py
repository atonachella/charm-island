# R7a: make the GitHub Pages upload folder. python deploy.py <outdir>
# Writes <outdir>/purrch/{index.html,icon.png,manifest.json} and same for cay.
import os,sys,json,subprocess
from PIL import Image,ImageDraw
here=os.path.dirname(os.path.abspath(__file__));out=sys.argv[1]
GAMES={'purrch':('Purrch','Purrch',(43,93,124),(27,58,82),(255,210,122)),
       'cay':('Hook & Bead Cay','Bead Cay',(20,128,138),(11,79,90),(240,138,106))}
def icon(g,size):
  _,_,c1,c2,acc=GAMES[g];S=size*4;im=Image.new('RGB',(S,S),c2);d=ImageDraw.Draw(im)
  for y in range(S):
    t=y/S;d.line([(0,y),(S,y)],fill=tuple(int(c1[i]*(1-t)+c2[i]*t) for i in range(3)))
  cx=cy=S/2
  if g=='purrch':  # paw print
    d.ellipse([cx-S*.2,cy-S*.02,cx+S*.2,cy+S*.3],fill=acc)
    for dx,dy in [(-.25,-.12),(-.09,-.27),(.09,-.27),(.25,-.12)]:
      r=S*.085;x=cx+dx*S;y=cy+dy*S;d.ellipse([x-r,y-r,x+r,y+r],fill=acc)
  else:  # ring of beads
    import math
    cols=[(240,138,106),(255,211,163),(212,241,229),(255,227,216),(242,196,90),(120,200,190)]
    for i in range(12):
      a=i/12*2*math.pi;x=cx+math.cos(a)*S*.28;y=cy+math.sin(a)*S*.28;r=S*.075
      d.ellipse([x-r,y-r,x+r,y+r],fill=cols[i%6],outline=(11,60,70),width=max(2,S//200))
  return im.resize((size,size),Image.LANCZOS)
for g,(title,short,c1,c2,acc) in GAMES.items():
  dst=os.path.join(out,g);os.makedirs(dst,exist_ok=True)
  html=os.path.join(dst,'index.html')
  subprocess.run([sys.executable,os.path.join(here,'build.py'),os.path.join(here,'..',g,'src',g+'-src.html'),html],check=True)
  s=open(html,encoding='utf-8').read()
  head=('<link rel="manifest" href="manifest.json">\n<link rel="icon" href="icon.png">\n<link rel="apple-touch-icon" href="icon.png">\n'
        f'<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n'
        f'<meta name="apple-mobile-web-app-title" content="{short}">\n<meta name="theme-color" content="#%02x%02x%02x">\n'%c2)
  assert s.count('<title>')==1;s=s.replace('<title>',head+'<title>',1)
  open(html,'w',encoding='utf-8').write(s)
  icon(g,512).save(os.path.join(dst,'icon.png'))
  json.dump({'name':title,'short_name':short,'start_url':'./','scope':'./','display':'fullscreen','orientation':'any',
    'background_color':'#%02x%02x%02x'%c2,'theme_color':'#%02x%02x%02x'%c2,
    'icons':[{'src':'icon.png','sizes':'512x512','type':'image/png','purpose':'any'}]},open(os.path.join(dst,'manifest.json'),'w'),indent=1)
  print(g,os.path.getsize(html))
