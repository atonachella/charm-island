# R4: wdata.js = wdata.r3.js + wdata_r4.js (rerun-safe)
import os,shutil
h=os.path.dirname(os.path.abspath(__file__));W=os.path.join(h,'wdata.js');B=os.path.join(h,'wdata.r3.js')
if not os.path.exists(B):shutil.copy(W,B)
s=open(B,encoding='utf-8').read()+'\n'+open(os.path.join(h,'wdata_r4.js'),encoding='utf-8').read()
open(W,'w',encoding='utf-8').write(s);print('wdata.js',len(s))
