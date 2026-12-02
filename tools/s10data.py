# R5: wdata.js = wdata.r4.js + wdata_r5.js (rerun-safe)
import os,shutil
h=os.path.dirname(os.path.abspath(__file__));W=os.path.join(h,'wdata.js');B=os.path.join(h,'wdata.r4.js')
if not os.path.exists(B):shutil.copy(W,B)
s=open(B,encoding='utf-8').read()+'\n'+open(os.path.join(h,'wdata_r5.js'),encoding='utf-8').read()
open(W,'w',encoding='utf-8').write(s);print('wdata.js',len(s))
