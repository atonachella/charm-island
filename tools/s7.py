# S7 patch: adds the puzzle maps (tools\s7eng.js + s7.js + s7.css) to both games. Rerunnable; run after s6.py.
import os
here=os.path.dirname(os.path.abspath(__file__));root=os.path.dirname(here)
GAMES={'purrch':dict(src='purrch/src/purrch-src.html',v='--s7m1:#3b302a;--s7m2:#1f1a17;--s7p1:#2a2420;--s7p2:#14110f',
  t='Print Bed Puzzles',p='prints',d='plushies',c='fur tufts',r='boxes'),
 'cay':dict(src='cay/src/cay-src.html',v='--s7m1:#1f4b55;--s7m2:#122a33;--s7p1:#173a44;--s7p2:#0c1d24',
  t='Bead Tray Puzzles',p='beads',d='pearls',c='sand',r='coral rocks')}
for name,g in GAMES.items():
  p=os.path.join(root,g['src']);s=open(p,encoding='utf-8').read()
  if '/*__S7__*/' in s:print(name,'already patched');continue
  assert s.count('/*__S6__*/')==1 and s.count('/*__S6CSS__*/')==1
  s=s.replace('/*__S6__*/','/*__S6__*/\n/*__S7__*/')
  s=s.replace('/*__S6CSS__*/','/*__S6CSS__*/\n/*__S7CSS__*/\n:root{%s}'%g['v'])
  gu=f'''<h3>{g['t']} (Games button, top right)</h3>
      <p>A connect-the-dots puzzle game in two worlds of 12 levels. Drag across touching {g['p']} of the same color to clear them; close a square to clear every one of that color. Later levels add {g['d']} to bring down, {g['c']} to clean and {g['r']} to break. Each level has a set number of moves and earns up to 3 stars.</p>
      <p>There are no lives, timers or waiting. A lost level can be retried right away, as often as your kid wants. Stars pay out a few {'hearts' if name=='purrch' else 'shells'} the first time only. Kids can send a <b>challenge code</b> to their sister (level + moves left, five pictures read out loud, no internet), and she tries to beat it in her own game.</p>
      <h3>Play time</h3>'''
  assert s.count('<h3>Play time</h3>')==1;s=s.replace('<h3>Play time</h3>',gu)
  open(p,'w',encoding='utf-8').write(s);print(name,'patched',len(s))
