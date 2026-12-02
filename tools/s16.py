# R8c: append r8ckit.js into world.js (before the return{} export) + r8c.css into r7.css. Rerun-safe. Backups world.r8b.js, r7.r8b.css.
import os,shutil
here=os.path.dirname(os.path.abspath(__file__));J=lambda f:os.path.join(here,f)
if not os.path.exists(J('world.r8b.js')):shutil.copy(J('world.js'),J('world.r8b.js'))
if not os.path.exists(J('r7.r8b.css')):shutil.copy(J('r7.css'),J('r7.r8b.css'))
w=open(J('world.r8b.js'),encoding='utf-8').read();kit=open(J('r8ckit.js'),encoding='utf-8').read()
i=w.index('return{PZ,');w=w[:i]+kit+'\n'+w[i:].replace('return{PZ,','return{R8,PZ,shelves,get spinN(){return spinA.length},closeO,',1)
open(J('world.js'),'w',encoding='utf-8').write(w)
c=open(J('r7.r8b.css'),encoding='utf-8').read()+'\n'+open(J('r8c.css'),encoding='utf-8').read()
open(J('r7.css'),'w',encoding='utf-8').write(c);print('s16 ok')
