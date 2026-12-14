// ---------- 지하 연구소 떡밥 ----------
// ① 게임 중 아주 가끔(3~6분에 한 번) 노심 옆에 "SENSOR #4 응답 없음"이 2.6초 깜빡였다 사라짐. 눌러 보면 현장 점검으로 내려감
// ③ 발견 기록: 입구 세 곳(sensor · melt · karly) 중 찾은 곳을 저장, 정보 줄에 n/3 표시, 새로 찾으면 돌아올 때 알림
// ② 설정 › 정보 탭 맨 아래에 "B동 지하 · OFFLINE" 한 줄
(function(){
 let el=null,hideT=0;
 function ghost(){if(el||document.hidden||!document.body.classList.contains('ui-in')||document.body.classList.contains('lab-on')||(window.WP&&WP.on))return;
  const c=window.mdCoreXY;if(!c||!c.R)return;
  el=document.createElement('button');el.type='button';el.className='mdGhost';el.textContent=KL('! SENSOR #4 응답 없음','! SENSOR #4 not responding');
  document.body.appendChild(el);const ew=el.offsetWidth+12;const pn=document.getElementById('vPanel'),pr=pn&&pn.getBoundingClientRect(),rx=c.x+c.R*1.25,blocked=pr&&pr.width&&pr.top<c.y+c.R&&pr.left<rx+ew&&pr.left>c.x;const left=(blocked||c.x>innerWidth*.55)?Math.max(8,c.x-c.R*1.25-ew):Math.min(innerWidth-ew,rx);
  el.style.left=Math.max(8,left)+'px';el.style.top=Math.max(70,c.y+c.R*.55)+'px';
  el.onclick=e=>{e.stopPropagation();const x=el;el=null;clearTimeout(hideT);x.classList.add('hit');setTimeout(()=>x.remove(),400);window.mdLabOpen&&mdLabOpen('sensor',1)};
  requestAnimationFrame(()=>el&&el.classList.add('on'));
  hideT=setTimeout(()=>{if(!el)return;const x=el;el=null;x.classList.remove('on');setTimeout(()=>x.remove(),500)},2600)}
 const next=()=>setTimeout(()=>{ghost();next()},(180+Math.random()*180)*1000);next();
 window.mdGhost=ghost;
 // 설정 › 정보
 const add=()=>{const b=document.getElementById('vBuild');if(!b||document.getElementById('vBwing'))return;const row=b.closest('.vrow');if(!row)return;
  const r=document.createElement('div');r.className='vrow';r.id='vBwing';r.innerHTML=`<div><b>${KL('B동 지하','B-wing basement')}</b><div class="vnote">${KL('신호 없음 · 점검 기록 없음','No signal · no inspection on record')}</div></div><span class="vbuild mdOff">OFFLINE</span>`;
  const ab=document.createElement('div');ab.className='vrow';ab.innerHTML=`<div><b>${KL('소개 페이지','About page')}</b><div class="vnote">${KL('처음 보는 친구에게 보여 주기 좋은 한 장짜리 소개','A one-page intro to show friends')}</div></div><a class="vbtn" href="about/" target="_blank" rel="noopener" style="min-height:32px;font-size:12px;padding:0 10px;display:inline-flex;align-items:center;text-decoration:none">${KL('열기','Open')}</a>`;row.after(ab);
  const sec=row.parentElement;let last=row;for(let n=row.nextElementSibling;n&&n.classList.contains('vrow');n=n.nextElementSibling)last=n;last.after(r)};
 const KEYS=['sensor','melt','karly'];
 const got=()=>{try{const a=JSON.parse(localStorage.getItem('mdv2-found')||'[]');return KEYS.filter(k=>a.includes(k))}catch(e){return []}};
 function paint(){const r=document.getElementById('vBwing');if(!r)return;const n=got().length,b=r.querySelector('.vbuild'),t=r.querySelector('.vnote');
  if(!n){b.textContent='OFFLINE';b.classList.add('mdOff');t.textContent=KL('신호 없음 · 점검 기록 없음','No signal · no inspection on record');return}
  b.classList.remove('mdOff');b.textContent=n+'/3'+(n===3?' ✓':'');t.textContent=n===3?KL('모든 입구를 찾았어요','All entrances found'):KL('발견한 입구','Entrances found')+' '+n+'/3'}
 window.mdFound=k=>{if(!KEYS.includes(k))return false;const a=got();if(a.includes(k))return false;a.push(k);try{localStorage.setItem('mdv2-found',JSON.stringify(a))}catch(e){}paint();return a.length};
 window.mdFoundToast=n=>{const t=document.createElement('div');t.className='mdFoundT';t.innerHTML='<b>B-WING</b> '+(n===3?KL('모든 입구를 찾았어요','All entrances found'):KL('발견한 입구','Entrances found')+' '+n+'/3');document.body.appendChild(t);requestAnimationFrame(()=>t.classList.add('on'));setTimeout(()=>{t.classList.remove('on');setTimeout(()=>t.remove(),600)},3800)};
 setTimeout(()=>{add();paint()},1500);
})();
