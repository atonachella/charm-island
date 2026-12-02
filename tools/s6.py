# S6 patch: adds Games hub (Shell Mancala, Sister Link, keepsakes) + play time to both games.
# Rerunnable: reads purrch-src.html / cay-src.html (S5b output) only if not already patched.
import os,sys
here=os.path.dirname(os.path.abspath(__file__));root=os.path.dirname(here)
GAMES={
 'purrch':dict(src='purrch/src/purrch-src.html',w1='#8a5a36',w2='#5a3920',
  cfg="{game:'purrch',other:'Hook & Bead Cay',cur:'hearts',stones:['#8d918e','#b9ab96','#5f6b70','#d8d0c1','#9a7f6a','#6f8a86','#a3634e','#c9b991'],tasks:[{k:'cuddle',n:10,t:'Give 10 cuddles'},{k:'pizza',n:3,t:'Deliver 3 pizzas',need:25},{k:'mancala',n:2,t:'Win 2 Mancala games'},{k:'print',n:2,t:'Print 2 toys',need:50},{k:'star',n:5,t:'Find 5 stars'}]}",
  sendWhat='3D-printed toys',getWhat='bead bracelets'),
 'cay':dict(src='cay/src/cay-src.html',w1='#a7835c',w2='#6b4f33',
  cfg="{game:'cay',other:'Purrch',cur:'shells',stones:['#7fb5a6','#a7d0c5','#5e8fa3','#d9e7dd','#8fb38a','#c8dae8','#4f7f86','#e6dcc4'],tasks:[{k:'order',n:4,t:'Finish 4 kandi orders'},{k:'chest',n:3,t:'Open 3 treasure chests'},{k:'mancala',n:2,t:'Win 2 Mancala games'},{k:'hi',n:8,t:'Say hi to friends 8 times'},{k:'design',n:2,t:'Design 2 kandi'}]}",
  sendWhat='bead bracelets',getWhat='3D-printed toys')}
for name,g in GAMES.items():
  p=os.path.join(root,g['src']);s=open(p,encoding='utf-8').read()
  if '/*__S6__*/' in s:print(name,'already patched');continue
  i=s.rindex('</style>');s=s[:i]+'/*__S6CSS__*/\n:root{--s6w1:%s;--s6w2:%s}\n'%(g['w1'],g['w2'])+s[i:]
  a='/* ================= QUALITY AUTO-TUNE';assert s.count(a)==1
  s=s.replace(a,'const S6CFG=%s;\n/*__S6__*/\n\n'%g['cfg']+a)
  cur='hearts' if name=='purrch' else 'shells'
  gu=f'''<h3>Games &amp; Sister Link (the board button, top right)</h3>
      <p><b>Shell Mancala</b> is the real two-row stone game. Kids play the computer (Easy, Medium, Hard) or each other, passing one tablet back and forth. Wins give a few {cur}. Losing to the computer still gives 1, and rewards stop after 8 games a day.</p>
      <p><b>Sister Link</b> connects this game with {'Hook &amp; Bead Cay' if name=='purrch' else 'Purrch'} with no internet at all. The game shows five pictures (like Moon, Shell, Leaf, Bell, Fish). Your kid reads them out loud and her sister taps them into her game. Codes carry gifts ({g['sendWhat']} going out, {g['getWhat']} coming in) and the weekly team board, where each sister finishes her half to earn a charm. 3 gifts can be sent a day. A code works once.</p>
      <h3>Play time</h3>
      <ul>
        <li>15 minutes before the daily limit, a heads-up appears. At the limit the island goes to sleep until tomorrow. Progress is saved first.</li>
        <li>Only active play counts. Time sitting idle or with the tablet asleep does not.</li>
        <li>Any grown-up can change the limit, turn it off, or add time for today. It asks a quick times question and a 2-second hold first.</li>
        <li>This game keeps its own timer on this tablet. Erasing the game does not reset it.</li>
      </ul>
      <p class="small" id="s6guInfo"></p>
      <button class="big alt" id="s6guBtn" style="font-size:17px;padding:10px 20px;min-height:44px">Play time settings</button>
      <h3>Start over</h3>'''
  assert s.count('<h3>Start over</h3>')==1;s=s.replace('<h3>Start over</h3>',gu)
  open(p,'w',encoding='utf-8').write(s);print(name,'patched',len(s))
