# 이스터에그 원본(lab_src.html, 맵 스레드 담당)에 본편 연결용 변경만 덧입혀 /lab/index.html을 만든다.
# 원본이 바뀌면 lab_src.html만 교체하고 빌드하면 됨. 바꿀 곳을 못 찾으면 빌드가 멈춰서 알려줌.
import os,sys
B=os.path.dirname(os.path.abspath(__file__))
s=open(B+'/lab_src.html',encoding='utf8').read()
def rep(a,b,need=1):
  global s
  n=s.count(a)
  if n!=need:sys.exit(f'lab patch: "{a[:60]}" found {n}x (need {need})')
  s=s.replace(a,b)
# 1) 본편과 같은 three.js 묶음을 한 단계 위에서 씀
rep('<script src="mdgl.js"></script>','<script src="../mdgl.js"></script>')
# 2) 시제품 안내문 숨김
rep('<p id="note">','<p id="note" hidden>')
# 3) 입구에 따라 시작 터미널 문구가 달라짐 (?from=sensor | melt)
rep("const L=['CORE-13 AUTONOMOUS LOG','> LOG 09 재생 완료.','> 마지막 명령: WAIT UNTIL SOMEONE COMES.','',`> 경과: ${DAYS.toLocaleString()}일.`,'> 누군가 있습니까?'];",
 "const FROM=new URLSearchParams(location.search).get('from');const L=FROM==='sensor'?['CORE-13 FIELD CHECK','> SENSOR #4 응답 없음 · 재시도 3/3 실패.','> 신호 위치: B동 지하.','> 정비 인원 호출… 응답 없음.','',`> 마지막 점검 이후 ${DAYS.toLocaleString()}일.`,'> 누군가 있습니까?']:FROM==='karly'?['B-WING MAINTENANCE HATCH','> 출입 감지: 소형 생체 신호 1 · 네 발.','> 정비 해치 잠금… 해제되어 있음.','',`> 마지막 출입 이후 ${DAYS.toLocaleString()}일.`,'> 누군가 있습니까?']:FROM==='melt'?['*** EMERGENCY POWER 1% ***','> 노심 용융 이후 전 구역 정전.','> 살아 있는 회선: B동 비상 채널 1개.','',`> 경과: ${DAYS.toLocaleString()}일.`,'> 누군가 있습니까?']:['CORE-13 AUTONOMOUS LOG','> LOG 09 재생 완료.','> 마지막 명령: WAIT UNTIL SOMEONE COMES.','',`> 경과: ${DAYS.toLocaleString()}일.`,'> 누군가 있습니까?'];")
# 4) 제어실(본편)로 돌아가기: 끝 화면 버튼 + 언제나 보이는 작은 나가기 단추
rep('<div class="b"><button id="again">처음부터 다시</button><button id="stay">계속 둘러보기</button></div>',
    '<div class="b"><button id="again">처음부터 다시</button><button id="stay">계속 둘러보기</button><button id="back">제어실로 돌아가기</button></div>')
rep('</style></head>','#labx{position:fixed;right:12px;top:10px;z-index:40;min-height:32px;padding:0 12px;font-size:12px;opacity:.45;background:rgba(0,8,3,.6)}#labx:hover,#labx:focus-visible{opacity:1}\n</style></head>')
rep('<div id="hud" class="glow">','<button id="labx" type="button" title="Esc로 마우스를 풀고 누르세요">↩ 제어실로</button>\n<div id="hud" class="glow">')
rep("const now=()=>((backgroundAt??performance.now())-pausedMs)/1000;", "let exitWait=0;const now=()=>((backgroundAt??performance.now())-pausedMs-exitWait)/1000;")
rep("$('again').onclick=()=>location.reload();",
 "$('again').onclick=()=>location.reload();\nfunction labExit(){if(!leave11())return;removeEventListener('beforeunload',guardLabExit);try{document.exitPointerLock&&document.exitPointerLock()}catch(e){}try{AC&&AC.suspend&&AC.suspend()}catch(e){}if(window.parent&&window.parent!==window)window.parent.postMessage({md:'lab-exit'},'*');else location.href='../'}\n$('back').onclick=labExit;")
rep("$('back').onclick=labExit;", """$('back').onclick=labExit;
$('labx').onclick=e=>{
 e.stopPropagation();relKeys();
 const start=performance.now();
 let leave=false;
 try{
  leave=window.confirm(tr16('제어실로 돌아갈까요?\\n수집한 기록과 체크포인트를 저장합니다. 계속 플레이하려면 취소를 누르세요.'));
 }finally{
  exitWait+=performance.now()-start;
  $('labx').blur();
 }
 if(leave){labExit()}
 else if(state==='play'&&!reading&&!caught&&!ended)relock();
};""")
# 소리 출력 장치가 바뀌면(스피커 ↔ 이어폰) 다시 연결 — 본편과 같은 스크립트를 맨 앞에
rep('<meta charset="utf-8">','<meta charset="utf-8"><script>'+open(os.path.join(B,'..','audio_route.js'),encoding='utf8').read()+'</script>')
rep('<meta charset="utf-8">','<meta charset="utf-8"><script>'+open(os.path.join(B,'..','storage.js'),encoding='utf8').read()+'</script>')
os.makedirs(B+'/../../../lab',exist_ok=True)
open(B+'/../../../lab/index.html','w',encoding='utf8').write(s)
print('lab patched',len(s))
# 지하만 다시 배포해도 설치 앱에 패치가 전달되도록 두 페이지가 같은 버전을 쓰게 한다.
import hashlib
root=os.path.abspath(os.path.join(B,'../../..'))
main=os.path.join(root,'index.html')
worker=os.path.join(B,'..','sw.js')
if os.path.isfile(main) and os.path.isfile(worker):
  shift=os.path.join(root,'shift','index.html')
  photos=os.path.join(root,'lab','photos53')
  photo_bytes=b''.join(open(os.path.join(photos,f),'rb').read() for f in sorted(os.listdir(photos)) if f.endswith('.jpg')) if os.path.isdir(photos) else b''
  stamp=hashlib.sha256(open(main,'rb').read()+s.encode()+open(os.path.join(root,'mdgl.js'),'rb').read()+open(worker,'rb').read()+open(os.path.join(root,'lab','operator27.js'),'rb').read()+open(os.path.join(root,'lab','threat33.js'),'rb').read()+open(os.path.join(root,'lab','locker37.js'),'rb').read()+photo_bytes+(open(shift,'rb').read() if os.path.isfile(shift) else b'')).hexdigest()[:16]
  open(os.path.join(root,'sw.js'),'w',encoding='utf8').write(open(worker,encoding='utf8').read().replace('__VER__','lab-'+stamp))
