// ---------- 배경화면 전용: 비 오는 도시 장면 · 정보 패널(시계 · 시스템 상태 · 재생 중) ----------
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


 // ── 정보 패널(HUD): 근무조 시계 · 시스템 상태 · 지금 재생 중. 원자로 제어실 단말기처럼
 const CK={on:true,h12:false,pos:'br',sys:true,np:true,t0:Date.now()};window.__wpClock=CK;
 const KO=()=>window.MD_LANG==='ko',L=(k,e)=>KO()?k:(window.mdX||String)(e),p2=n=>String(n).padStart(2,'0');
 const el=document.createElement('div');el.id='wpHud';
 el.innerHTML=`<section class="h-ck"><div class="h-hd"><b>SHIFT.CLK</b><span class="h-tz"></span></div>
  <div class="h-time"><span class="h-ghost">88:88</span><span class="h-real"><span class="h-h"></span><i class="h-col">:</i><span class="h-m"></span></span><span class="h-side"><span class="h-ap"></span><span class="h-s"></span></span></div>
  <div class="h-ticks"></div>
  <div class="h-date"></div>
  <div class="h-shift"><span class="h-dot"></span><span class="h-sn"></span><span class="h-sl"></span></div>
  <div class="h-sbar"><i></i></div>
  <div class="h-up"></div></section>
 <section class="h-sy"><div class="h-hd"><b>SYS.MON</b><span class="h-src"></span></div><div class="h-rows"></div><div class="h-nm"></div></section>
 <section class="h-np"><div class="h-hd"><b>NOW.PLAYING</b><span class="h-pst"></span></div><div class="h-npb"><span class="h-art"></span><div class="h-npt"><div class="h-tt"></div><div class="h-ar"></div></div></div><div class="h-tl"><i></i></div></section>`;
 document.body.appendChild(el);
 const q=s=>el.querySelector(s);
 // 초 눈금 60칸
 q('.h-ticks').innerHTML='<i></i>'.repeat(60);const TK=[...q('.h-ticks').children];
 const DK=['일','월','화','수','목','금','토'],DE=['SUN','MON','TUE','WED','THU','FRI','SAT'];
 // 근무조: 06–14 주간 · 14–22 오후 · 22–06 야간
 const SH=h=>h>=6&&h<14?['DAY SHIFT','주간 근무',6]:h>=14&&h<22?['SWING SHIFT','오후 근무',14]:['NIGHT SHIFT','야간 근무',22];
 try{const o=-new Date().getTimezoneOffset()/60;q('.h-tz').textContent=o===9?'KST':'UTC'+(o>=0?'+':'')+o}catch(e){}
 function tick(){if(!CK.on){return}const d=new Date();let h=d.getHours(),ap='';if(CK.h12){ap=h<12?L('오전','AM'):L('오후','PM');h=h%12||12}
  q('.h-h').textContent=CK.h12?String(h).padStart(2,' '):p2(h);q('.h-m').textContent=p2(d.getMinutes());q('.h-ap').textContent=ap;q('.h-s').textContent=p2(d.getSeconds());
  const s=d.getSeconds();TK.forEach((t,k)=>t.className=k<s?'f':k===s?'c':'');q('.h-col').classList.toggle('dim',s%2===1);
  q('.h-date').textContent=`${d.getFullYear()}.${p2(d.getMonth()+1)}.${p2(d.getDate())} · ${KO()?DK[d.getDay()]+'요일':DE[d.getDay()]}`;
  const H=d.getHours(),sh=SH(H),st=new Date(d);st.setHours(sh[2],0,0,0);if(st>d)st.setDate(st.getDate()-1);const el_=(d-st)/36e5,left=8-el_;
  q('.h-sn').textContent=KO()?sh[1]:sh[0];q('.h-sl').textContent=L('교대까지 ','RELIEF IN ')+Math.floor(left)+':'+p2(Math.floor((left%1)*60));q('.h-sbar i').style.width=(el_/8*100).toFixed(1)+'%';
  el.dataset.shift=sh[0][0];
  const up=Math.floor((Date.now()-CK.t0)/1000);q('.h-up').textContent=L('노심 가동 ','CORE UPTIME ')+p2(Math.floor(up/3600))+':'+p2(Math.floor(up/60)%60)+':'+p2(up%60);
  const hk=H;if(CK.lastH!=null&&hk!==CK.lastH&&d.getMinutes()===0)try{window.petChime&&petChime(hk)}catch(e){}CK.lastH=hk}
 function lay(){el.className='hud-'+CK.pos+(CK.on||CK.sys||CK.np&&NP.on?' on':'');el.classList.toggle('no-ck',!CK.on);el.classList.toggle('no-sy',!CK.sys);el.classList.toggle('np-on',CK.np&&NP.on);try{el.style.setProperty('--wtb',petTaskbar()+'px')}catch(e){}}
 window.wpClock=function(k,v){if(k==='mode'){CK.on=v!=='off';CK.h12=v==='12'}if(k==='pos')CK.pos=v;if(k==='sys')CK.sys=!!v;if(k==='np')CK.np=!!v;lay();tick();sysDraw()};

 // ── 시스템 상태: Lively는 실시간 사용률, Wallpaper Engine은 사양 + 배경화면 자체 성능
 const SY={live:false,cpu:[],gpu:[],ram:[],fps:[],nm:'',last:0,fpsNow:0,ft:0};
 const gpuName=(()=>{try{const g=document.createElement('canvas').getContext('webgl');const x=g&&g.getExtension('WEBGL_debug_renderer_info');let n=x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'';
  const m=/ANGLE \(([^,]+),\s*([^,(]+?)(?:\s*\(0x[0-9a-f]+\))?\s*(?:Direct3D|OpenGL|Vulkan|D3D|,|\))/i.exec(n);if(m)n=m[2];return n.replace(/\s+/g,' ').trim()}catch(e){return ''}})();
 const push=(a,v,n)=>{a.push(v);if(a.length>(n||40))a.shift()};
 // 배경화면 자체 FPS · 프레임 시간
 {let n=0,acc=0,lt=performance.now(),ws=lt;(function f(t){requestAnimationFrame(f);const dt=t-lt;lt=t;if(dt>0&&dt<500){n++;acc+=dt}if(t-ws>=1000){SY.fpsNow=n*1000/(t-ws);SY.ft=n?acc/n:0;push(SY.fps,SY.fpsNow);n=0;acc=0;ws=t}})(lt)}
 window.livelySystemInformation=function(data){try{const o=typeof data==='string'?JSON.parse(data):data;SY.live=true;SY.last=Date.now();
  push(SY.cpu,+o.CurrentCpu||0);push(SY.gpu,+o.CurrentGpu3D||0);const tot=+o.TotalRam||0,av=+o.CurrentRamAvail||0;SY.ramT=tot;SY.ramU=Math.max(0,tot-av);push(SY.ram,tot?SY.ramU/tot*100:0);
  SY.nd=+o.CurrentNetDown||0;SY.nu=+o.CurrentNetUp||0;SY.nm=[o.NameCpu,o.NameGpu].filter(Boolean).map(s=>String(s).replace(/\(R\)|\(TM\)|CPU|Processor|@.*$/gi,'').replace(/\s+/g,' ').trim()).join(' · ')}catch(e){}};
 const bar=(v)=>{const n=16,k=Math.round(Math.max(0,Math.min(100,v))/100*n);return '<span class="h-bar">'+'<i class="f"></i>'.repeat(k)+'<i></i>'.repeat(n-k)+'</span>'};
 const fmtB=b=>b>1048576?(b/1048576).toFixed(1)+' MB/s':b>1024?(b/1024).toFixed(0)+' KB/s':Math.round(b)+' B/s';
 const row=(lab,html,cls)=>`<div class="h-r ${cls||''}"><span class="h-l">${lab}</span>${html}</div>`;
 const spark=(key)=>`<canvas class="h-sp" data-k="${key}" width="64" height="16"></canvas>`;
 function sparkDraw(){el.querySelectorAll('.h-sp').forEach(cv=>{const a=SY[cv.dataset.k]||[],g=cv.getContext('2d'),W_=cv.width,H_=cv.height,mx=cv.dataset.k==='fps'?Math.max(60,...a):100;g.clearRect(0,0,W_,H_);if(a.length<2)return;
  const col=getComputedStyle(el).color;g.strokeStyle=col;g.fillStyle=col;g.globalAlpha=.18;g.beginPath();g.moveTo(0,H_);a.forEach((v,i)=>g.lineTo(i/(40-1)*W_,H_-1-v/mx*(H_-2)));g.lineTo((a.length-1)/39*W_,H_);g.fill();g.globalAlpha=.9;g.lineWidth=1;g.beginPath();a.forEach((v,i)=>{const x=i/39*W_,y=H_-1-v/mx*(H_-2);i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()})}
 let hotSaid=0;
 function sysDraw(){if(!CK.sys)return;const live=SY.live&&Date.now()-SY.last<5000,R=q('.h-rows'),core=Math.round((typeof heat==='number'?heat:0)*100);let h='';
  if(live){const c=SY.cpu.at(-1)||0,g=SY.gpu.at(-1)||0,r=SY.ram.at(-1)||0;
   h+=row('CPU',bar(c)+`<span class="h-v">${c.toFixed(0)}%</span>`+spark('cpu'),c>85?'hot':'');
   h+=row('GPU',bar(g)+`<span class="h-v">${g.toFixed(0)}%</span>`+spark('gpu'),g>85?'hot':'');
   h+=row('RAM',bar(r)+`<span class="h-v">${r.toFixed(0)}%</span><span class="h-x">${(SY.ramU/1024).toFixed(1)}/${(SY.ramT/1024).toFixed(0)}G</span>`,r>90?'hot':'');
   h+=row('NET',`<span class="h-net">↓ ${fmtB(SY.nd)}  ↑ ${fmtB(SY.nu)}</span>`);
   q('.h-src').textContent='LIVE';q('.h-nm').textContent=SY.nm;
   const hot=c>90||g>95;if(hot&&Date.now()-hotSaid>120000){hotSaid=Date.now();try{PET.mode!=='off'&&petSay(c>90?L('CPU가 뜨거워요!','CPU is running hot!'):L('그래픽카드 풀가동!','GPU at full blast!'),1600)}catch(e){}}}
  else{const th=navigator.hardwareConcurrency||0,mem=navigator.deviceMemory;
   h+=row('CPU',`<span class="h-spec">${th?th+L(' 스레드',' THREADS'):'—'}</span>`);
   h+=row('GPU',`<span class="h-spec h-gn">${gpuName||'—'}</span>`);
   h+=row('RAM',`<span class="h-spec">${mem?(mem>=8?'8 GB+':mem+' GB'):'—'}</span>`);
   h+=row('FPS',`<span class="h-v">${SY.fpsNow.toFixed(0)}</span><span class="h-x">${SY.ft.toFixed(1)} ms</span>`+spark('fps'));
   q('.h-src').textContent='SPEC';q('.h-nm').textContent=L('실시간 사용률은 Lively에서만 보여요','Live usage is shown in Lively only')}
  h+=row(L('노심','CORE'),bar(core)+`<span class="h-v">${core}%</span>`,core>75?'hot':'');
  R.innerHTML=h;sparkDraw()}

 // ── 지금 재생 중: Wallpaper Engine 미디어 연동 · Lively --system-nowplaying
 const NP={on:false,t:'',a:'',pos:0,dur:0,at:0,play:false};
 function npShow(){const has=!!(NP.t||NP.a);NP.on=has;q('.h-tt').textContent=NP.t||'—';q('.h-ar').textContent=NP.a||'';q('.h-pst').textContent=NP.play?'▶ PLAY':'❚❚ PAUSE';lay()}
 function npArt(src){const a=q('.h-art');if(src&&!/base64,$/.test(src)){a.style.backgroundImage=`url("${src}")`;a.classList.add('on')}else{a.style.backgroundImage='';a.classList.remove('on')}}
 try{if(window.wallpaperRegisterMediaPropertiesListener){
  wallpaperRegisterMediaPropertiesListener(e=>{NP.t=e.title||'';NP.a=e.artist||e.albumArtist||'';NP.play=true;npShow();try{if(NP.t&&PET.mode!=='off'&&Math.random()<.5)petSay('♪ '+NP.t.slice(0,18),1600)}catch(_){}});
  window.wallpaperRegisterMediaThumbnailListener&&wallpaperRegisterMediaThumbnailListener(e=>npArt(e.thumbnail));
  window.wallpaperRegisterMediaPlaybackListener&&wallpaperRegisterMediaPlaybackListener(e=>{NP.play=e.state===1;if(e.state===0){NP.t='';NP.a='';npArt('')}npShow()});
  window.wallpaperRegisterMediaTimelineListener&&wallpaperRegisterMediaTimelineListener(e=>{NP.pos=e.position||0;NP.dur=e.duration||0;NP.at=Date.now()});
  window.wallpaperRegisterMediaStatusListener&&wallpaperRegisterMediaStatusListener(e=>{if(!e.enabled){NP.t='';NP.a='';npShow()}})}}catch(e){}
 window.livelyCurrentTrack=function(data){try{const o=data&&(typeof data==='string'?JSON.parse(data):data);if(!o){NP.t='';NP.a='';npArt('')}else{NP.t=o.Title||'';NP.a=o.Artist||o.AlbumArtist||'';NP.play=true;npArt(o.Thumbnail?'data:image/png;base64,'+o.Thumbnail:'')}npShow()}catch(e){}};
 setInterval(()=>{if(!NP.on||!NP.dur)return q('.h-tl').classList.remove('on');const p=Math.min(NP.dur,NP.pos+(NP.play?(Date.now()-NP.at)/1000:0));q('.h-tl').classList.add('on');q('.h-tl i').style.width=(p/NP.dur*100).toFixed(1)+'%'},500);

 lay();tick();sysDraw();setInterval(tick,1000);setInterval(sysDraw,1000);
 if(WP.scene0)window.wpScene(WP.scene0);
})();
