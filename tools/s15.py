# R8b: Purrch adopt list fits without scrolling. Shows open pets + only the NEXT locked one + "N more to find". Rerun-safe.
import os
here=os.path.dirname(os.path.abspath(__file__));p=os.path.join(here,'..','purrch','src','purrch-src.html');s=open(p,encoding='utf-8').read()
if '/*R8BADOPT*/' in s:print('already');raise SystemExit
old="$('adoptList').innerHTML=ROSTER.map(r=>{"
assert s.count(old)==1
new=("/*R8BADOPT*/const _op=ROSTER.filter(r=>r.need<=save.hearts),_lk=ROSTER.filter(r=>r.need>save.hearts),_show=_op.concat(_lk.slice(0,1));"
 "$('adoptList').classList.toggle('two',_show.length>4);"
 "$('adoptList').innerHTML=_show.map(r=>{")
s=s.replace(old,new)
old2="'<span style=\"font-size:24px\">🔒</span>'}</div>`}).join('');"
assert s.count(old2)==1
s=s.replace(old2,"''}</div>`}).join('')+(_lk.length>1?`<div class=\"amore\">${_lk.length-1} more friends to find. Earn hearts!</div>`:'');")
css="#adoptList .amore{text-align:center;opacity:.75;font-size:14px;padding:6px 0 2px}#adoptList.two{display:grid;grid-template-columns:1fr 1fr;gap:8px}#adoptList.two .amore{grid-column:1/-1}"
assert s.count('</style>')>=1
s=s.replace('</style>',css+'</style>',1)
open(p,'w',encoding='utf-8').write(s);print('patched')
