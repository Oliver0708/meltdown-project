import sys,re,os
sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import i18n_src as S
src=S.build_src()
PH=re.compile(r'\$\{(?:[^{}]|\{[^{}]*\})*\}')
TAG=re.compile(r'<[^>]+>|&nbsp;|&amp;')
for L in sys.argv[1:]:
  a=S.load_tr(L,src);bad=[]
  for i,(e,t) in enumerate(zip(src,a)):
    if not t:continue
    if sorted(PH.findall(e))!=sorted(PH.findall(t)):bad.append((i,'placeholder'))
    if len(TAG.findall(e))!=len(TAG.findall(t)):bad.append((i,'tags'))
    if e[:1]==' '!=t[:1] or e[-1:]==' '!=t[-1:]:bad.append((i,'space'))
    if re.search('[가-힣]',t) and i!=670:bad.append((i,'hangul'))
  n=sum(1 for x in a if x)
  print(L,'filled',n,'/',len(src),'bad',bad[:12])
