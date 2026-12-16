// ---------- 소리 출력 장치 따라가기 (다른 어떤 스크립트보다 먼저) ----------
// 스피커 ↔ 이어폰 · 헤드셋 · 블루투스로 바꾸면, 브라우저(특히 월페이퍼 엔진 · 일부 크롬 계열)는 이미 열린 Web Audio를
// 옛 장치에 붙잡아 둠 → 소리가 안 나거나 스피커로 계속 나옴.
// 그래서 만들어지는 모든 AudioContext를 기억해 두고, 장치가 바뀌면 새 기본 장치로 다시 연결함.
//  1) setSinkId가 있으면(크롬 · 엣지 110+): 잠깐 '출력 없음'으로 갔다가 기본 장치로 → 출력 흐름을 새로 엶
//  2) 없으면: 잠깐 멈췄다 다시 켬(suspend → resume) → 크로미움은 이때 현재 기본 장치로 다시 엶
//  3) 사파리 'interrupted'(이어폰 뽑힘 · 전화 등)는 다음 터치 · 키 입력이나 화면 복귀 때 다시 켬
(()=>{const W=window,Base=W.AudioContext||W.webkitAudioContext;if(!Base||W.__mdAR)return;
 const L=new Set();W.__mdAR={list:L,heals:0,last:null};
 function Wrap(...a){const c=new Base(...a);try{L.add(c);c.__want=c.state==='running';c.addEventListener('statechange',()=>{if(c.state==='running')c.__want=true;else if(c.state==='closed')L.delete(c)})}catch(e){}return c}
 Wrap.prototype=Base.prototype;try{Object.setPrototypeOf(Wrap,Base)}catch(e){}
 try{W.AudioContext=Wrap;if(W.webkitAudioContext)W.webkitAudioContext=Wrap}catch(e){}
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 async function heal1(c){if(c.state==='closed')return;const was=c.state==='running'||c.__want&&!c.__userPause&&c.state==='interrupted';if(!was)return;c.__healing=true;
  try{if(typeof c.setSinkId==='function'){try{await c.setSinkId({type:'none'})}catch(e){}await sleep(60);await c.setSinkId('');if(c.state!=='running')await c.resume();c.__healing=false;return}}catch(e){}
  try{if(c.state==='running'){await c.suspend();await sleep(120)}await c.resume()}catch(e){}finally{c.__healing=false}}
 let t=0;function heal(why){clearTimeout(t);t=setTimeout(()=>{W.__mdAR.heals++;W.__mdAR.last=why;L.forEach(c=>{heal1(c)})},350)}
 W.__mdAR.heal=heal;
 try{const md=navigator.mediaDevices;if(md&&md.addEventListener)md.addEventListener('devicechange',()=>heal('devicechange'))}catch(e){}
 // 멈춰 버린(interrupted · 원치 않은 suspended) 소리는 다음 입력 · 화면 복귀 때 되살림
 const wake=()=>{L.forEach(c=>{if(c.__want&&(c.state==='interrupted'||c.state==='suspended')&&!c.__userPause){try{c.resume()}catch(e){}}})};
 ['pointerdown','keydown','touchend'].forEach(e=>addEventListener(e,wake,{capture:true,passive:true}));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(wake,200)});
 // 게임이 일부러 멈출 때는 되살리지 않도록 표시
 const sp=Base.prototype.suspend;if(sp)Base.prototype.suspend=function(){if(!this.__healing)this.__userPause=true;return sp.apply(this,arguments)};
 const rs=Base.prototype.resume;if(rs)Base.prototype.resume=function(){this.__userPause=false;return rs.apply(this,arguments)};
})();
