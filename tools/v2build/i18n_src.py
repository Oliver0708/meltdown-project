# 번역 원문(영어) 목록: 사전 값 → 템플릿 → 긴 설명(HTML) → 코드 속 (한국어, 영어) 쌍 → 기타
import json,re,os
B=os.path.dirname(os.path.abspath(__file__))+'/'
EXTRA=['changed','s','oct','Kick']
FILES=['karly.js','modes.js','wpcity.js','uifx.js','splash.js','wp.js','glue_tail.js']
PAT=re.compile(r"\b(?:KL|L)\(\s*'((?:[^'\\]|\\.)*)'\s*,\s*'((?:[^'\\]|\\.)*)'\s*\)")
def build_src():
  fz=json.load(open(B+'i18n_tr/src_frozen.json',encoding='utf8'))
  cur=_build()
  have=set(fz);return fz+[x for x in cur if x not in have]
def _build():
  d=json.load(open(B+'i18n_dict.json',encoding='utf8'));r=json.load(open(B+'i18n_rich.json',encoding='utf8'))
  src=[];seen=set()
  def add(s):
    if s and s not in seen:seen.add(s);src.append(s)
  for v in d['d'].values():add(v)
  for k,v in d['t']:add(v)
  for v in r.values():add(v)
  for f in FILES:
    for m in PAT.finditer(open(B+f,encoding='utf8').read()):add(m.group(2).replace("\\'","'"))
  for e in EXTRA:add(e)
  return src
def load_tr(lang,src):
  p=B+'i18n_tr/'+lang+'.txt'
  if not os.path.exists(p):return None
  m={}
  for ln in open(p,encoding='utf8').read().split('\n'):
    mm=re.match(r'^(\d+)[\t|](.*)$',ln)
    if mm:m[int(mm.group(1))]=mm.group(2).replace('\\n','\n')
  def ws(e,t):
    if not t:return t
    import re as _r
    a=_r.match(r'^\s*',e).group(0);z=_r.search(r'\s*$',e).group(0)
    return a+t.strip()+z
  return [ws(src[i],m.get(i,'')) for i in range(len(src))]
if __name__=='__main__':
  s=build_src();print(len(s))
  with open(B+'i18n_tr/src.txt','w',encoding='utf8') as f:
    for i,x in enumerate(s):f.write(f"{i}\t{x.replace(chr(10),'\\\\n')}\n")
