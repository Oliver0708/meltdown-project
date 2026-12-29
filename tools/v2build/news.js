// ---------- 버전 기록: 설정 › 정보의 "업데이트 내역" + 업데이트 뒤 첫 실행 때 한 번 알림 ----------
// 새 버전을 낼 때: NEWS 맨 앞에 한 줄 추가하고 MD_VER를 같은 값으로
(function(){
 const NEWS=[
  ['2.4','2026-12-15',[
   ['새 편집 탭: 구간 블록으로 곡 구성 짜기(길이 끌기 · 순서 바꾸기 · 복제)','New Edit tab: arrange a song from section blocks (drag length, reorder, duplicate)'],
   ['피아노롤: 새 리드 악기와 베이스 음을 마디 단위로 찍기','Piano roll: write notes for a new lead instrument and the bass, bar by bar'],
   ['구간별 드럼 패턴, 구간마다 켤 소리 고르기','Per-section drum patterns and per-section sound layers'],
   ['오토메이션: 손잡이 움직임을 곡선으로 그리거나 재생하며 기록','Automation: draw knob curves or record them while playing'],
   ['튜토리얼이 편집 탭도 안내 · 지하 연구소 새로 단장 (무너진 흔적, 그을음, 빗물, 먼 곳의 소리, 바닥마다 다른 발소리)','The tutorial now covers the Edit tab · the underground lab got an overhaul (debris, scorch marks, rainwater, distant sounds, footsteps that change with the floor)'],
   ['편집 탭이 모드별로 완전히 달라짐: 쉬움은 구간 카드를 넣고 드럼 · 베이스 · 멜로디 · 세기를 골라 끼우는 방식(곡 통째로 만들기 포함), 전문가는 음 세기 띠 · 구간 복사·붙여넣기(Ctrl+C/V) · 마디 눈금 · 위치·레벨 계측이 더해진 촘촘한 화면','The Edit tab now works differently in each mode: easy assembles section cards and lets you pick drums, bass, melody and energy (with Make a whole song); expert adds a note-loudness strip, section copy/paste (Ctrl+C/V), a bar ruler and position/level meters'],
   ['코드 진행 고르기(어둡게 · 밝게 · 긴장 · 몽환 · 웅장, 전문가는 마디마다), 화음 트랙(길게 · 끊어서 · 아르페지오), 구간 끝 연출(차오르기 · 비워 두기 · 필인), 그루브·스윙, 전문가 피아노롤 여러 음 선택·이동·복제·삭제','Chord progressions (dark · bright · tense · dreamy · epic, per bar in expert), a chord track (pad · stabs · arpeggio), section endings (riser · drop-out · drum fill), groove/swing, and multi-note select, move, duplicate and delete in the expert piano roll'],
   ['이 구간만 반복 재생, 블록 안 음 미리보기, 구간 시작 효과음, 음 조옮김(▲▼)','Loop just one section, note previews in blocks, section-start effects, transpose (▲▼)'],
   ['완성곡 내보내기: 편집한 곡을 처음부터 끝까지 WAV(무손실) · MP3 파일로','Export the finished song from start to end as WAV (lossless) or MP3'],
   ['편집 되돌리기 · 다시 하기, 단축키, 재생 따라가기, 곡 틀, 첫 마디 채우기, 확대·축소','Editor undo/redo, shortcuts, follow playback, song template, fill from bar 1, zoom'],
   ['만든 곡은 내 리믹스 저장 · 공유 링크에 그대로 담겨요','Songs are kept in saved remixes and share links']]],
  ['2.3','2026-12-14',[
   ['지하 연구소 이스터에그: 입구 3곳과 발견 기록','Underground lab easter egg: three entrances and a discovery log'],
   ['16개 언어 지원','16 languages'],
   ['시작 주의 화면(광과민성·공포 요소·헤드셋)과 섬광·흔들림 줄이기','Launch notice (photosensitivity, horror, headphones) and a reduce flashes & shake switch'],
   ['폰: 재생하면 제어창 자동 접기, 노심·도시가 화면을 채움','Phone: control panel folds when you play; core and city fill the screen'],
   ['소개 페이지, MP3 곡 정보, 저사양 자동 조절','About page, MP3 tags, automatic low-end tuning'],
   ['도전 과제 12개, 저장한 리믹스마다 이름 붙은 공유 링크','12 achievements, named share links for each saved remix'],
   ['PC: 해상도 고르기와 전체화면 · 창모드 · 창모드 전체화면','PC: pick a resolution; fullscreen, windowed or borderless'],
   ['고침: 작은 3D 노심이 사라지던 문제, 화면 회전, 재가동 터치','Fixed: small 3D core vanishing, screen rotation, tap to restart']]],
  ['2.2','2026-12-13',[
   ['3D 비 오는 밤의 도시 타이틀(우산 쓴 사람들, 차, 신호등)과 도시 소리','3D rainy night city title (people with umbrellas, cars, traffic lights) with city sounds'],
   ['쉬운 모드 / 전문가 모드','Easy and expert modes'],
   ['노심 아래 전력망 도시: 출력만큼 창문 불이 번짐','Power-grid city under the core: windows light up with output'],
   ['공방 창밖 풍경, 대기 중 제어실 소리, 실제 빗소리','Workshop window view, control room ambience, real rain recording']]],
  ['2.1','2026-12-12',[
   ['3D 노심(RBMK 상판·수조)과 멜트다운 연출','3D core (RBMK lid and pool) and the meltdown cinematic'],
   ['타이틀 화면, 칼리 & 엘리 공방 로고','Title screen and the Karly & Elli Workshop logo'],
   ['설정 탭, CRT 화면 질감, 그래픽 성능 옵션','Settings tabs, CRT screen texture, performance options'],
   ['앱처럼 설치(PWA), 영어 지원','Install as an app (PWA), English']]],
  ['2.0','2026-12-11',[
   ['터미널 디자인 v2, 칼리 산책','v2 terminal design, Karly walks around'],
   ['움직이는 배경화면(Lively · Wallpaper Engine)','Animated wallpaper (Lively · Wallpaper Engine)'],
   ['경보 연출, 부팅 인트로, 노심 스펙트럼 눈금','Alarm effects, boot intro, spectrum ticks around the core']]]];
 const VER=NEWS[0][0];window.MD_VER=VER;
 const LSg=k=>{try{return localStorage.getItem('mdv2-'+k)}catch(e){return null}},LSs=(k,v)=>{try{localStorage.setItem('mdv2-'+k,v)}catch(e){}};
 function list(){return NEWS.map(([v,d,it],i)=>`<details class="mdNews"${i?'':' open'}><summary><b>v${v}</b> <span>${d}</span></summary><ul>${it.map(x=>`<li>${KL(x[0],x[1])}</li>`).join('')}</ul></details>`).join('')}
 const add=()=>{const b=document.getElementById('vBuild');if(!b||document.getElementById('vNews'))return;b.textContent='v'+VER;
  document.querySelectorAll('.vbrand .vbadge').forEach(e=>e.textContent='3.0 DEV');
  const row=b.closest('.vrow');const r=document.createElement('div');r.id='vNews';r.className='vrow vrow-news';
  r.innerHTML=`<div style="width:100%"><b>${KL('업데이트 내역','What\'s new')}</b>${list()}</div>`;row.after(r)};
 setTimeout(add,1400);
 // 업데이트 뒤 첫 실행: 한 번만 알림 (처음 온 사람에겐 안 띄움)
 const seen=LSg('seenVer');
 if(seen!==VER){if(seen||LSg('splash')==='1'){const show=()=>{if(!document.body.classList.contains('ui-in')){setTimeout(show,1500);return}
   const t=document.createElement('button');t.type='button';t.className='mdNewsT';t.innerHTML=`<b>v${VER}</b> ${KL('업데이트 · 새 소식 보기','update · see what\'s new')}`;
   t.onclick=()=>{t.remove();try{document.getElementById('vSet').click();setTimeout(()=>{const tb=document.querySelector('#vSetTabs [data-pane="info"]');tb&&tb.click();setTimeout(()=>{const n=document.getElementById('vNews');n&&n.scrollIntoView({block:'center'})},200)},250)}catch(e){}};
   document.body.appendChild(t);requestAnimationFrame(()=>t.classList.add('on'));setTimeout(()=>{t.classList.remove('on');setTimeout(()=>t.remove(),600)},9000)};setTimeout(show,4000)}
  LSs('seenVer',VER)}
})();
