# R8b: Purrch words for a 6yo. Applies r8b_words.json (old -> new) to wdata.js string literals. Rerun-safe.
# If wdata.js is ever rebuilt (s11data.py), run this again after.
import os,json
here=os.path.dirname(os.path.abspath(__file__));p=os.path.join(here,'wdata.js');s=open(p,encoding='utf-8').read()
M=json.load(open(os.path.join(here,'r8b_words.json'),encoding='utf-8'))
def lits(x):
  b=x.replace('\\','\\\\');return ["'"+b.replace("'","\\'")+"'",'"'+b.replace('"','\\"')+'"']
n=miss=0
for old,new in M.items():
  hit=False
  for a,b in zip(lits(old),lits(new)):
    if a in s:s=s.replace(a,b);hit=True
  if hit:n+=1
  elif not any(b in s for b in lits(new)):miss+=1;print('MISSING:',old[:60])
open(p,'w',encoding='utf-8').write(s);print('replaced',n,'missing',miss)
