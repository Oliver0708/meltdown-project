// ---------- 소리 출력 장치 따라가기 (다른 어떤 스크립트보다 먼저) ----------
// 스피커 ↔ 이어폰 · 헤드셋 · 블루투스로 바꾸면, 브라우저(특히 월페이퍼 엔진 · 일부 크롬 계열)는 이미 열린 Web Audio를
// 옛 장치에 붙잡아 둠 → 소리가 안 나거나 스피커로 계속 나옴.
// 그래서 만들어지는 모든 AudioContext를 기억해 두고, 장치가 바뀌면 새 기본 장치로 다시 연결함.
//  1) setSinkId가 있으면(크롬 · 엣지 110+): 잠깐 '출력 없음'으로 갔다가 기본 장치로 → 출력 흐름을 새로 엶
//  2) 없으면: 잠깐 멈췄다 다시 켬(suspend → resume) → 크로미움은 이때 현재 기본 장치로 다시 엶
//  3) 사파리 'interrupted'(이어폰 뽑힘 · 전화 등)는 다음 터치 · 키 입력이나 화면 복귀 때 다시 켬
(()=>{const W=window,Base=W.AudioContext||W.webkitAudioContext;if(!Base||W.__mdAR)return;
 const L=new Set(),locks=new Set();let serial=0;W.__mdAR={list:L,heals:0,last:null,overlay:false};
 // An embedded game owns its own document and audio contexts. Silence the
 // parent document only, including city rain, controller ambience and busy
 // asynchronous decodes. Hold the lock across any overlapping transitions.
 function overlayPause(c,fresh=false){
  if(c.state==='closed'||c.__overlay)return;
  c.__overlay=true;c.__overlayFresh=fresh;
  c.__overlayResume=c.state==='running'||c.__bg||(!c.__userPause&&c.__want&&c.state==='interrupted');
  c.__healing=true;try{Promise.resolve(c.suspend()).catch(()=>{}).finally(()=>{c.__healing=false})}catch(e){c.__healing=false}
 }
 function Wrap(...a){const c=new Base(...a);try{L.add(c);c.__want=c.state==='running';if(W.__mdAR.overlay)overlayPause(c,true);else if(W.__mdAR.hid){c.__bg=true;c.__healing=true;Promise.resolve().then(()=>c.suspend()).catch(()=>{}).finally(()=>{c.__healing=false})}
  c.addEventListener('statechange',()=>{if(c.state==='running'){c.__want=true;if(W.__mdAR.overlay){if(!c.__overlay)overlayPause(c);else{c.__healing=true;Promise.resolve(c.suspend()).catch(()=>{}).finally(()=>{c.__healing=false})}}}else if(c.state==='closed')L.delete(c)})}catch(e){}return c}
 Wrap.prototype=Base.prototype;try{Object.setPrototypeOf(Wrap,Base)}catch(e){}
 try{W.AudioContext=Wrap;if(W.webkitAudioContext)W.webkitAudioContext=Wrap}catch(e){}
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 async function heal1(c){if(c.state==='closed'||W.__mdAR.overlay)return;const was=c.state==='running'||c.__want&&!c.__userPause&&c.state==='interrupted';if(!was)return;c.__healing=true;
  try{if(typeof c.setSinkId==='function'){try{await c.setSinkId({type:'none'})}catch(e){}await sleep(60);await c.setSinkId('');if(c.state!=='running')await c.resume();c.__healing=false;return}}catch(e){}
  try{if(c.state==='running'){await c.suspend();await sleep(120)}await c.resume()}catch(e){}finally{c.__healing=false}}
 let t=0;function heal(why){clearTimeout(t);t=setTimeout(()=>{W.__mdAR.heals++;W.__mdAR.last=why;L.forEach(c=>{heal1(c)})},350)}
 W.__mdAR.heal=heal;
 try{const md=navigator.mediaDevices;if(md&&md.addEventListener)md.addEventListener('devicechange',()=>heal('devicechange'))}catch(e){}
 // 멈춰 버린(interrupted · 원치 않은 suspended) 소리는 다음 입력 · 화면 복귀 때 되살림
 const wake=()=>{if(document.hidden||W.__mdAR.overlay)return;L.forEach(c=>{if(c.__want&&!c.__bg&&(c.state==='interrupted'||c.state==='suspended')&&!c.__userPause){try{c.resume()}catch(e){}}})};
 ['pointerdown','keydown','touchend'].forEach(e=>addEventListener(e,wake,{capture:true,passive:true}));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(wake,200)});
 // ── 화면을 떠나면 소리도 멈춤 ──
 //  · 휴대폰 · 태블릿: 홈으로 나가거나 앱을 바꾸면(화면 숨김) 모든 소리를 멈추고, 돌아오면 다시 켬
 //  · PC: 다른 탭으로 가도 연주 중인 곡은 계속(음악 듣기용). 그 밖의 소리(빗소리 · 거리 소리 · 부팅음 등)는 멈춤
 //  · 탭을 닫거나 다른 페이지로 넘어가면(pagehide): 전부 멈추고, 완전히 떠나는 경우엔 닫아 버림
 const MOB=/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const MED=new Set();try{const pl=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){MED.add(this);if(W.__mdAR.overlay){if(!this.paused){this.__overlayResume=true;this.pause()}return Promise.resolve()}return pl.apply(this,arguments)}}catch(e){}
 function enterOverlay(){
  const token=++serial;locks.add(token);if(locks.size>1)return token;
  W.__mdAR.overlay=true;L.forEach(c=>overlayPause(c));try{document.querySelectorAll('audio,video').forEach(m=>MED.add(m))}catch(e){}
  MED.forEach(m=>{try{m.__overlayResume=!m.paused||!!m.__bg;if(!m.paused)m.pause()}catch(e){}});
  return token
 }
 function leaveOverlay(token){
  if(!locks.delete(token)||locks.size)return;
  W.__mdAR.overlay=false;
  L.forEach(c=>{const resume=c.__overlayResume;delete c.__overlay;delete c.__overlayFresh;delete c.__overlayResume;
   if(resume&&c.state!=='closed'){if(document.hidden||W.__mdAR.hid)c.__bg=true;else{c.__bg=false;try{c.resume().catch(()=>{})}catch(e){}}}});
  MED.forEach(m=>{const resume=m.__overlayResume;delete m.__overlayResume;if(resume){if(document.hidden||W.__mdAR.hid)m.__bg=true;else{m.__bg=false;try{const p=m.play();p&&p.catch&&p.catch(()=>{})}catch(e){}}}})
 }
 W.__mdAR.enterOverlay=enterOverlay;W.__mdAR.leaveOverlay=leaveOverlay;
 document.addEventListener('play',e=>{if(W.__mdAR.overlay&&e.target instanceof HTMLMediaElement){MED.add(e.target);try{e.target.pause()}catch(_){}}},true);
 W.__mdAR.mob=MOB;W.__mdAR.bg=0;
 function bgPause(all){W.__mdAR.bg++;W.__mdAR.hid=true;const keep=all?[]:((W.__mdBgKeep&&W.__mdBgKeep())||[]);
  L.forEach(c=>{if(c.state==='running'&&!keep.includes(c)){c.__bg=true;c.__healing=true;c.suspend().catch(()=>{}).finally(()=>{c.__healing=false})}});
  MED.forEach(m=>{try{if(!m.paused&&(all||!m.controls)){m.__bg=true;m.pause()}}catch(e){}})}
 function bgResume(){W.__mdAR.hid=false;if(W.__mdAR.overlay)return;L.forEach(c=>{if(c.__bg&&c.state!=='closed'){c.__bg=false;c.resume().catch(()=>{})}});MED.forEach(m=>{if(m.__bg){m.__bg=false;try{const p=m.play();p&&p.catch&&p.catch(()=>{})}catch(e){}}})}
 W.__mdAR.bgPause=bgPause;W.__mdAR.bgResume=bgResume;
 document.addEventListener('visibilitychange',()=>{if(document.hidden)bgPause(MOB);else bgResume()});
 addEventListener('pagehide',e=>{bgPause(true);if(!e.persisted){L.forEach(c=>{try{c.close()}catch(_){}});MED.forEach(m=>{try{m.pause();m.removeAttribute('src');m.load()}catch(_){}})}});
 addEventListener('pageshow',e=>{if(e.persisted)bgResume()});
 addEventListener('freeze',()=>bgPause(true));addEventListener('resume',()=>{if(!document.hidden)bgResume()});
 // 게임이 일부러 멈출 때는 되살리지 않도록 표시
 const sp=Base.prototype.suspend;if(sp)Base.prototype.suspend=function(){if(!this.__healing)this.__userPause=true;return sp.apply(this,arguments)};
 const rs=Base.prototype.resume;if(rs)Base.prototype.resume=function(){if(W.__mdAR.overlay){L.add(this);if(!this.__overlay)overlayPause(this,true);if(this.__overlayFresh)this.__overlayResume=true;return Promise.resolve()}this.__userPause=false;return rs.apply(this,arguments)};
})();
