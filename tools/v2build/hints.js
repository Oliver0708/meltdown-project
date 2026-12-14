// ---------- 지하 연구소 떡밥 ----------
// ① 게임 중 아주 가끔(3~6분에 한 번) 노심 옆에 "SENSOR #4 응답 없음"이 2.6초 깜빡였다 사라짐. 눌러 보면 현장 점검으로 내려감
// ② 설정 › 정보 탭 맨 아래에 "B동 지하 · OFFLINE" 한 줄
(function(){
 let el=null,hideT=0;
 function ghost(){if(el||document.hidden||!document.body.classList.contains('ui-in')||document.body.classList.contains('lab-on')||(window.WP&&WP.on))return;
  const c=window.mdCoreXY;if(!c||!c.R)return;
  el=document.createElement('button');el.type='button';el.className='mdGhost';el.textContent=KL('! SENSOR #4 응답 없음','! SENSOR #4 not responding');
  document.body.appendChild(el);const ew=el.offsetWidth+12;const pn=document.getElementById('vPanel'),pr=pn&&pn.getBoundingClientRect(),rx=c.x+c.R*1.25,blocked=pr&&pr.width&&pr.top<c.y+c.R&&pr.left<rx+ew&&pr.left>c.x;const left=(blocked||c.x>innerWidth*.55)?Math.max(8,c.x-c.R*1.25-ew):Math.min(innerWidth-ew,rx);
  el.style.left=Math.max(8,left)+'px';el.style.top=Math.max(70,c.y+c.R*.55)+'px';
  el.onclick=e=>{e.stopPropagation();const x=el;el=null;clearTimeout(hideT);x.classList.add('hit');setTimeout(()=>x.remove(),400);try{window.mdFound&&mdFound('sensor')}catch(e2){}window.mdLabOpen&&mdLabOpen('sensor',1)};
  requestAnimationFrame(()=>el&&el.classList.add('on'));
  hideT=setTimeout(()=>{if(!el)return;const x=el;el=null;x.classList.remove('on');setTimeout(()=>x.remove(),500)},2600)}
 const next=()=>setTimeout(()=>{ghost();next()},(180+Math.random()*180)*1000);next();
 window.mdGhost=ghost;
 // 설정 › 정보
 const add=()=>{const b=document.getElementById('vBuild');if(!b||document.getElementById('vBwing'))return;const row=b.closest('.vrow');if(!row)return;
  const r=document.createElement('div');r.className='vrow';r.id='vBwing';r.innerHTML=`<div><b>${KL('B동 지하','B-wing basement')}</b><div class="vnote">${KL('신호 없음 · 점검 기록 없음','No signal · no inspection on record')}</div></div><span class="vbuild mdOff">OFFLINE</span>`;
  const sec=row.parentElement;let last=row;for(let n=row.nextElementSibling;n&&n.classList.contains('vrow');n=n.nextElementSibling)last=n;last.after(r)};
 setTimeout(add,1500);
})();
