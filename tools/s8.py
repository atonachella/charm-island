# R1 patch: world engine (tools\wdata.js + world.js + world.css) into both games. Rerunnable; run after s7.py (and cro.py).
import os
here=os.path.dirname(os.path.abspath(__file__));root=os.path.dirname(here)
GU='''<h3>The world (Map, Quests and Book buttons, top right)</h3>
      <p>The game is now a small open world: five places joined by bridges. New places open by finishing quests for the characters who live there, not by spending anything. Friends with a <b>!</b> over their head have a quest. The Quests button shows the current goal, and a soft light beam points the way.</p>
      <p>There is a day and night clock (a full day is about 16 minutes of play) and simple weather. Some animals and finds only show up at night or in the rain. On the Map your kid can wait for morning, evening or night, and travel to any place already visited.</p>
      <p>The Collection book fills in as things are found. Unfound entries stay as "???". Nothing here connects to the internet, and all characters are made up for this game.</p>
      <h3>Play time</h3>'''
for name,src in [('purrch','purrch/src/purrch-src.html'),('cay','cay/src/cay-src.html')]:
  p=os.path.join(root,src);s=open(p,encoding='utf-8').read()
  if '/*__WORLD__*/' in s:print(name,'already patched');continue
  R=[('/*__S7__*/',"/*__S7__*/\nwindow.WG='%s';\n/*__WORLD__*/"%name),('/*__S7CSS__*/','/*__S7CSS__*/\n/*__WORLDCSS__*/'),
     ('function groundAt(p){','function groundAt(p){const _wg=WORLD.ground(p);if(_wg!==null)return _wg;'),
     ('updFx(dt);renderer.render(scene,camera);requestAnimationFrame(frame);','WORLD.tick(dt,clock.elapsedTime);updFx(dt);renderer.render(scene,camera);requestAnimationFrame(frame);'),
     ('buildWorld();ensureGoals();','buildWorld();ensureGoals();WORLD.init();{const _bw=buildWorld;buildWorld=function(){_bw.apply(this,arguments);WORLD.reattach()}}'),
     ('<h3>Play time</h3>',GU)]
  for a,b in R:
    assert s.count(a)==1,(name,a);s=s.replace(a,b)
  open(p,'w',encoding='utf-8').write(s);print(name,'patched',len(s))
