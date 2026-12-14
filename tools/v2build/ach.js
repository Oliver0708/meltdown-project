// ---------- 도전 과제 ----------
// 조용히 지켜보다가 조건을 채우면 한 번 알림. 설정 › 정보에 목록(n/12). 비밀 과제는 달성 전엔 ???
(function(){
 const A=[
  ['play','첫 가동','First start-up','▶ 재생을 처음 눌렀어요','Pressed ▶ for the first time'],
  ['melt','노심 용융','Core meltdown','멜트다운까지 버텼어요','Made it all the way to meltdown'],
  ['loop5','버티는 손','Steady hand','루프 잼을 5분 동안 이어 갔어요','Kept a loop jam going for 5 minutes'],
  ['perform','즉흥 연주','Improviser','연주하기 탭에서 소리를 만졌어요','Played with sound in the Perform tab'],
  ['expert','수식 해부','Formula surgeon','전문가 모드를 켰어요','Switched on expert mode'],
  ['mp3','녹음 완료','Tape rolling','MP3로 저장했어요','Saved an MP3'],
  ['video','세로 영상','Vertical cut','쇼츠 영상을 만들었어요','Made a Shorts video'],
  ['share','전파 송신','On the air','링크로 공유했어요','Shared a link'],
  ['karly','안녕, 칼리','Hi, Karly','칼리에게 인사했어요','Said hi to Karly'],
  ['night','야간 근무','Night shift','자정 넘어 원자로를 돌렸어요','Ran the reactor after midnight',1],
  ['bwing','지하로','Downstairs','B동 지하에 내려갔어요','Went down into the B-wing',1],
  ['bwing3','모든 문','Every door','지하로 가는 입구 3곳을 다 찾았어요','Found all three ways down',1]];
 const LSg=k=>{try{return localStorage.getItem('mdv2-'+k)}catch(e){return null}},LSs=(k,v)=>{try{localStorage.setItem('mdv2-'+k,v)}catch(e){}};
 const got=()=>{try{return JSON.parse(LSg('ach')||'{}')}catch(e){return {}}};
 function paint(){const r=document.getElementById('vAch');if(!r)return;const g=got(),n=A.filter(a=>g[a[0]]).length;
  r.querySelector('.achN').textContent=n+'/'+A.length;
  r.querySelector('.achL').innerHTML=A.map(a=>{const on=!!g[a[0]],sec=a[5]&&!on;return `<li class="${on?'on':''}"><b>${sec?'???':KL(a[1],a[2])}</b><span>${sec?KL('아직 비밀이에요','Still a secret'):KL(a[3],a[4])}</span></li>`}).join('')}
 function toast(a){const t=document.createElement('div');t.className='mdAchT';t.innerHTML=`<i>★</i><div><small>${KL('도전 과제 달성','Achievement unlocked')}</small><b>${KL(a[1],a[2])}</b></div>`;document.body.appendChild(t);
  requestAnimationFrame(()=>t.classList.add('on'));try{if(typeof snd==='function')snd('open')}catch(e){}setTimeout(()=>{t.classList.remove('on');setTimeout(()=>t.remove(),600)},3600)}
 const q=[];let busy=false;const pump=()=>{if(busy||!q.length)return;busy=true;toast(q.shift());setTimeout(()=>{busy=false;pump()},4200)};
 function unlock(id){if(window.WP&&WP.on)return;const g=got();if(g[id])return;const a=A.find(x=>x[0]===id);if(!a)return;g[id]=Date.now();LSs('ach',JSON.stringify(g));q.push(a);pump();paint()}
 window.mdAch=unlock;
 // 목록 줄 (설정 › 정보, 업데이트 내역 위)
 const add=()=>{const b=document.getElementById('vBuild');if(!b||document.getElementById('vAch'))return;const r=document.createElement('div');r.id='vAch';r.className='vrow vrow-news';
  r.innerHTML=`<div style="width:100%"><details class="mdNews"><summary><b>${KL('도전 과제','Achievements')}</b> <span class="achN"></span></summary><ul class="achL"></ul></details></div>`;
  b.closest('.vrow').after(r);paint()};setTimeout(add,1500);
 // 지켜보기
 let loopT=0,lastT=performance.now();
 setInterval(()=>{const now=performance.now(),dt=now-lastT;lastT=now;if(!document.body.classList.contains('ui-in'))return;
  const p=typeof ctx!=='undefined'&&!!ctx;
  if(p)unlock('play');
  if(p&&typeof S!=='undefined'&&S.mode&&S.mode!=='auto'&&!document.hidden){loopT+=dt;if(loopT>300000)unlock('loop5')}else loopT=0;
  try{if(window.mdMelt&&mdMelt.state==='after')unlock('melt')}catch(e){}
  if(p&&(new Date().getHours()<4))unlock('night');
  if(typeof REC!=='undefined'&&REC.blob)unlock('mp3');
  if(typeof VREC!=='undefined'&&VREC.url)unlock('video');
  if(!document.body.classList.contains('easy'))unlock('expert');
  const f=(()=>{try{return JSON.parse(LSg('found')||'[]')}catch(e){return []}})();if(f.length)unlock('bwing');if(f.length>=3)unlock('bwing3')},1000);
 document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;
  if(t.closest('#shareBtn,#shareBtn2'))unlock('share');
  if(t.closest('#karPet,#vKarly'))unlock('karly')},true);
 document.addEventListener('pointerdown',e=>{const t=e.target;if(!t.closest)return;if(t.closest('#p-play'))unlock('perform');if(t.closest('#karPet'))unlock('karly')},true);
})();
