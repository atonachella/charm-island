# Stitch Studio patch (Cay only): replaces the timing-bar crochet. Rerunnable; run after s7.py.
import os
here=os.path.dirname(os.path.abspath(__file__));root=os.path.dirname(here)
p=os.path.join(root,'cay/src/cay-src.html');s=open(p,encoding='utf-8').read()
if '/*__CRO__*/' in s:print('already patched')
else:
  assert s.count('/*__S7__*/')==1 and s.count('/*__S7CSS__*/')==1
  s=s.replace('/*__S7__*/','/*__S7__*/\n/*__CRO__*/').replace('/*__S7CSS__*/','/*__S7CSS__*/\n/*__CROCSS__*/')
  for a,b in [("if(k==='crochet')return openCrochet();","if(k==='crochet')return CRO.open();"),('crochet corner where timing taps make little projects that can be given to island friends.',
    'Stitch Studio (the crochet corner) where kids crochet their own stuffies: pick a pattern and yarn, circle a finger around the hook to make stitches round by round, stuff it, then sew on eyes and felt pieces and name it. Stuffies go on a shelf and can be given to island friends.'),
   ('<li>A missed crochet tap just says "almost" and you try again.</li>','<li>Crochet has no fail state. Stitches only go forward.</li>')]:
    assert s.count(a)==1,a;s=s.replace(a,b)
  open(p,'w',encoding='utf-8').write(s);print('cay patched')
