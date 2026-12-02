# R7a: menu style pass. Adds /*__R7CSS__*/ + /*__R7__*/ tags to both srcs (rerun-safe). R6 backups: *.r6.html
import os,shutil
here=os.path.dirname(os.path.abspath(__file__))
for g in ['purrch','cay']:
  p=os.path.join(here,'..',g,'src',g+'-src.html');b=p.replace('.html','.r6.html')
  if not os.path.exists(b):shutil.copy(p,b)
  s=open(b,encoding='utf-8').read()
  assert s.count('/*__WORLDCSS__*/')==1 and s.count('/*__WORLD__*/')==1
  s=s.replace('/*__WORLDCSS__*/','/*__WORLDCSS__*/\n/*__R7CSS__*/').replace('/*__WORLD__*/','/*__WORLD__*/\n/*__R7__*/')
  open(p,'w',encoding='utf-8').write(s);print(g,'ok')

# R7b: For Grown-Ups: how to get it on a tablet, updates, version.
GU={'purrch':'https://atonachella.github.io/charm-island/purrch/','cay':'https://atonachella.github.io/charm-island/cay/'}
for g,url in GU.items():
  p=os.path.join(here,'..',g,'src',g+'-src.html');s=open(p,encoding='utf-8').read()
  if 'R7GU' in s:continue
  old='<li>Nothing is sent over the internet. It works offline once open.</li>'
  assert s.count(old)==1
  s=s.replace(old,'<li>The game loads once from its web address. After that nothing is sent anywhere: no tracking, no data collected.</li>')
  i=s.find('id="grown"');j=s.find('<div class="gu">',i)+len('<div class="gu">')
  add=('<!--R7GU--><h3>Getting it on a tablet</h3><p>Open <b>'+url+'</b> in the tablet\'s web browser. '
       'To keep it like an app: Chrome menu (&#8942;) &rarr; <b>Add to Home screen</b> (Safari: Share &rarr; Add to Home Screen). '
       'On a kids tablet with web limits, add <b>atonachella.github.io</b> to the allowed sites in the parent settings.</p>'
       '<p>New versions show up at the same address. Progress is kept between versions. If an old version shows, close the game and open it again.</p>'
       '<p>Graphics adjust on their own: slower tablets get softer shadows, a lower resolution and a shorter view distance.</p>'
       '<p class="small">Version 1.0</p>')
  s=s[:j]+add+s[j:];open(p,'w',encoding='utf-8').write(s);print(g,'grown ok')
