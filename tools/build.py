import re,sys,os
src=open(sys.argv[1],encoding='utf-8').read()
here=os.path.dirname(os.path.abspath(__file__))
three=open(os.path.join(here,'node_modules/three/build/three.min.js'),encoding='utf-8').read()
three=re.sub(r"^console\.warn\([^)]*\),",'void 0,',three,count=1)
assert three.startswith('void 0,')
out=src.replace('/*__THREE__*/',three.replace('</script','<\\/script'))
eng=open(os.path.join(here,'s7eng.js'),encoding='utf-8').read();eng=eng[eng.index('//ENG>'):eng.index('//<ENG')]
s7=eng+'\n'+open(os.path.join(here,'s7.js'),encoding='utf-8').read()
if '/*__S7__*/' in out:out=out.replace('/*__S7__*/',s7.replace('</script','<\\/script'))
if '/*__WORLD__*/' in out:out=out.replace('/*__WORLD__*/',(open(os.path.join(here,'wdata.js'),encoding='utf-8').read()+'\n'+open(os.path.join(here,'world.js'),encoding='utf-8').read()).replace('</script','<\\/script'))
for tag,f in [('/*__WORLDCSS__*/','world.css'),('/*__REAL__*/','real.js'),('/*__S6__*/','s6.js'),('/*__S6CSS__*/','s6.css'),('/*__S7CSS__*/','s7.css'),('/*__CRO__*/','cro.js'),('/*__CROCSS__*/','cro.css'),('/*__R7CSS__*/','r7.css'),('/*__R7__*/','r7.js')]:
  if tag in out:out=out.replace(tag,open(os.path.join(here,f),encoding='utf-8').read().replace('</script','<\\/script'))
open(sys.argv[2],'w',encoding='utf-8').write(out);print(len(out))
