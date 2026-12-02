# R8: shorter talk pages. Run after s11.py (patches world.js in place, rerun-safe).
# Purrch (Tal, 6): long lines split into small pages, about one or two short sentences each (<= 64 chars).
# Cay (Soph): only very long lines split (<= 130 chars). Same words, just more taps.
import os
here=os.path.dirname(os.path.abspath(__file__));p=os.path.join(here,'world.js');s=open(p,encoding='utf-8').read()
if '/*R8SPLIT*/' in s:print('already patched');raise SystemExit
old="function say(n,lines,done,okLabel){const el=$('wDlg');dlg={n,lines,i:0,done,ok:okLabel,typ:0,full:false};"
assert s.count(old)==1
new=("/*R8SPLIT*/function r8split(lines){const MAX=GAME==='purrch'?64:130,out=[];"
 "for(const L of lines){if(typeof L!=='string'||L.length<=MAX){out.push(L);continue}"
 "const parts=L.match(/[^.!?]+(?:[.!?]+|$)(?:\\s+|$)/g)||[L];let cur='';"
 "for(const pt of parts){const t=pt.trim();if(!t)continue;if(cur&&(cur+' '+t).length>MAX){out.push(cur);cur=t}else cur=cur?cur+' '+t:t}"
 "if(cur)out.push(cur)}return out}\n"
 "function say(n,lines,done,okLabel){const el=$('wDlg');lines=r8split(lines);dlg={n,lines,i:0,done,ok:okLabel,typ:0,full:false};")
s=s.replace(old,new);open(p,'w',encoding='utf-8').write(s);print('patched')
