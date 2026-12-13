// ---------- 배경화면 전용: 비 오는 도시 장면 · 터미널 시계 ----------
// 장면 'city': 타이틀의 3D 도시를 화면 가득. 음악이 나오면 도시에 불이 들어오고, 박자마다 불빛이 숨 쉬듯 번쩍임. 조용해지면 다시 비 오는 침울한 거리로
(function(){
 if(!WP.on)return;
 const W={scene:'core',c3:null,host:null,mood:0,quietT:0,lb:0};window.__wpScene=W;
 function cityOn(){if(W.c3){W.c3.start();return}
  const go=()=>{if(W.scene!=='city'||W.c3)return;try{
   const h=document.createElement('div');h.id='wpCity';document.body.appendChild(h);W.host=h;
   const lv=window.MDP?MDP.cur:'hi';W.c3=mdCity3D(h,{lite:lv==='lo',pr:lv==='hi'?1.25:1,refl:lv==='hi'?.4:lv==='mid'?.25:0,wall:1});W.c3.start();
   requestAnimationFrame(()=>requestAnimationFrame(()=>W.c3&&W.c3.canvas.classList.add('on')))}catch(e){console.warn('wpcity',e);W.scene='core';document.body.classList.remove('wpcity');window.__wpCity=0}};
  if(window.MDGL)return go();
  if(!document.querySelector('script[src="mdgl.js"]')){const s=document.createElement('script');s.src='mdgl.js';s.async=true;document.head.appendChild(s)}
  let n=0;const iv=setInterval(()=>{if(window.MDGL){clearInterval(iv);go()}else if(++n>80){clearInterval(iv);W.scene='core';document.body.classList.remove('wpcity');window.__wpCity=0}},250)}
 window.wpScene=function(s){s=s==='city'?'city':'core';if(s===W.scene)return;W.scene=s;window.__wpCity=s==='city'?1:0;document.body.classList.toggle('wpcity',s==='city');
  if(s==='city'){W.prev3d=window.C3D&&C3D.on;if(window.C3D)C3D.on=false;cityOn()}
  else{if(W.c3){W.c3.stop()}if(window.C3D&&C3D.want&&W.prev3d!==false)C3D.init()}};
 // 음악 → 도시 밝기(조용함 0 · 잔잔함 .55 · 신남 1), 박자 → 불빛 맥동
 setInterval(()=>{if(W.scene!=='city'||!W.c3)return;if(window.C3D&&C3D.on)C3D.on=false;
  const mus=WP.live&&WP.musT>0,lv=WP.lvl||0;let m=W.mood;
  if(!mus){W.quietT+=.1;if(W.quietT>4)m=0}else{W.quietT=0;if(WP.musT>1.2)m=lv>.3||WP.loEnv>.35?1:(m===1&&lv>.2?1:.55)}
  if(m!==W.mood){W.mood=m;W.c3.mood(m);document.body.classList.toggle('wpcity-lit',m>0)}},100);
 (function beat(){requestAnimationFrame(beat);if(W.scene!=='city'||!W.c3||!W.c3.pulse)return;if(WP.beat&&WP.beat!==W.lb){W.lb=WP.beat;W.c3.pulse(Math.min(1.2,WP.beatS||.6))}})();

 // ── 터미널 시계: 시:분 크게 + 날짜·요일. 콜론이 1초마다 깜빡임
 const CK={on:true,h12:false,pos:'br'};window.__wpClock=CK;
 const el=document.createElement('div');el.id='wpClock';el.innerHTML='<div class="wck-t"><span class="wck-h"></span><span class="wck-c">:</span><span class="wck-m"></span><span class="wck-ap"></span></div><div class="wck-d"></div>';document.body.appendChild(el);
 const q=s=>el.querySelector(s),p2=n=>String(n).padStart(2,'0');
 const DK=['일','월','화','수','목','금','토'],DE=['SUN','MON','TUE','WED','THU','FRI','SAT'];
 function tick(){if(!CK.on)return;const d=new Date(),ko=window.MD_LANG!=='en';let h=d.getHours();let ap='';if(CK.h12){ap=h<12?(ko?'오전':'AM'):(ko?'오후':'PM');h=h%12||12}
  q('.wck-h').textContent=CK.h12?String(h):p2(h);q('.wck-m').textContent=p2(d.getMinutes());q('.wck-ap').textContent=ap;q('.wck-c').style.opacity=d.getSeconds()%2?'.25':'1';
  q('.wck-d').textContent=`${d.getFullYear()}.${p2(d.getMonth()+1)}.${p2(d.getDate())} ${ko?DK[d.getDay()]+'요일':DE[d.getDay()]}`;
  // 정각: 칼리가 알려줌
  const hk=d.getHours();if(CK.lastH!=null&&hk!==CK.lastH&&d.getMinutes()===0)try{window.petChime&&petChime(hk)}catch(e){}CK.lastH=hk}
 function lay(){el.className='wck-'+CK.pos+(CK.on?' on':'');try{el.style.setProperty('--wtb',petTaskbar()+'px')}catch(e){}}
 window.wpClock=function(k,v){if(k==='mode'){CK.on=v!=='off';CK.h12=v==='12'}if(k==='pos')CK.pos=v;lay();tick()};
 lay();tick();setInterval(tick,1000);
 if(WP.scene0)window.wpScene(WP.scene0);
})();
