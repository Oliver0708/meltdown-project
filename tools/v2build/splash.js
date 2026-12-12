// ---------- 시작 로고: 칼리 & 엘리 공방 → 시스템 불러오기 → 전원 화면 ----------
(function(){
 const intro=document.getElementById('intro');
 const pw=document.getElementById('pwr');if(pw&&!pw.querySelector('.pres'))pw.insertAdjacentHTML('beforeend','<div class="pres">PRESENTED BY KARLY &amp; ELLI WORKSHOP</div>');
 if(!intro||WP.on||introDone)return;
 const again=LS.get('splash')==='1';LS.set('splash','1');
 const sp=document.createElement('div');sp.id='mdSplash';
 sp.innerHTML=`<div class="sp-scr"><div class="sp-logo"><canvas class="sp-kar" width="16" height="18"></canvas>
  <div class="sp-l1"><span>KARLY</span> <span class="sp-amp">&amp;</span> <span>ELLI</span></div>
  <div class="sp-l2">W O R K S H O P</div><div class="sp-l3">칼리&amp;엘리 공방</div></div>
  <div class="sp-load"><div class="sp-lt">LOADING SYSTEM FILES</div><div class="sp-bar"><i></i></div><div class="sp-ls"></div></div></div>`;
 document.body.appendChild(sp);
 const scr=sp.querySelector('.sp-scr'),kar=sp.querySelector('.sp-kar'),amp=sp.querySelector('.sp-amp'),bar=sp.querySelector('.sp-bar i'),ls=sp.querySelector('.sp-ls');
 const T=[],at=(s,f)=>T.push(setTimeout(f,s*1000));let done=false;
 // 로고 글자: 잠깐 뒤섞였다가 제자리
 const G='#%&@$*+=<>/\\|01';
 function decode(el,dur){const src=el.textContent,t0=performance.now();const iv=setInterval(()=>{const p=Math.min(1,(performance.now()-t0)/dur);let o='';
  for(let i=0;i<src.length;i++){const c=src[i];o+=c===' '||i/src.length<p*1.15-.1?c:G[Math.random()*G.length|0]}el.textContent=o;if(p>=1){el.textContent=src;clearInterval(iv)}},40);T.push(iv)}
 // 칼리: 위에서 떨어져 "&" 위에 콩 착지
 function drop(dur){const r=amp.getBoundingClientRect(),lr=sp.querySelector('.sp-logo').getBoundingClientRect(),kw=kar.offsetWidth,kh=kar.offsetHeight;
  const x=r.left+r.width/2-lr.left-kw/2,y=r.top-lr.top-kh+Math.round(r.height*.18);kar.style.left=x+'px';
  try{karPaint(kar,'wow',false)}catch(e){}kar.style.opacity=1;const t0=performance.now(),y0=-lr.top-kh-20;
  (function f(){const p=Math.min(1,(performance.now()-t0)/dur);kar.style.top=(y0+(y-y0)*p*p)+'px';
   if(p<1)requestAnimationFrame(f);else{kar.classList.add('land');try{karPaint(kar,'happy',false)}catch(e){}
    T.push(setTimeout(()=>{try{karPaint(kar,'blink',false)}catch(e){}},520),setTimeout(()=>{try{karPaint(kar,'happy',false)}catch(e){}},640))}})()}
 // ── 오류로 깨지는 끝: 칼리가 로고를 붙잡고 버티다 감전 → 글자가 와르르 무너짐 → 칼리 도망 → "&" 마지막 낙하 → 뚝 끊김
 function glitchOut(){sp.classList.add('gl');const W_=innerWidth,H_=innerHeight,logo=sp.querySelector('.sp-logo'),LR=()=>logo.getBoundingClientRect();
  const nz=document.createElement('canvas');nz.className='sp-noise';nz.width=160;nz.height=90;sp.appendChild(nz);const nc=nz.getContext('2d');
  const dump=document.createElement('pre');dump.className='sp-dump';sp.appendChild(dump);const cols=Math.ceil(W_/7.3),rows=Math.ceil(H_/14)+2;
  const HX='0123456789ABCDEF',MSG=['!! CORE-13 MEMORY FAULT !!','SEGMENTATION FAULT 0x00C0RE13','KARLY.EXE NOT RESPONDING','STACK OVERFLOW · REACTOR.SYS','!! CONTAINMENT BREACH !!','ERR 0xDEAD_BEEF','FATAL: LOGO.SYS COLLAPSED'];
  const line=n=>{let o='';while(o.length<cols){if(Math.random()<.04*n){o+=' '+MSG[Math.random()*MSG.length|0]+' '}else{o+='0x';for(let i=0;i<4;i++)o+=HX[Math.random()*16|0];o+=Math.random()<.3?'█▓▒░'[Math.random()*4|0]:' '}}return o.slice(0,cols)};
  const L=[],t0=performance.now(),END=3.6;
  (function f(){if(done)return;const e=(performance.now()-t0)/1000;if(e>END)return;
   const img=nc.createImageData(160,90);for(let i=0;i<img.data.length;i+=4){const v=Math.random()*255*(Math.random()<.5?1:.25);img.data[i]=v;img.data[i+1]=v*.55;img.data[i+2]=v*.5;img.data[i+3]=255}nc.putImageData(img,0,0);
   nz.style.opacity=(.04+Math.min(.3,e*.1)*Math.random()).toFixed(2);
   if(e>1.9){const add=Math.min(4,1+(e-1.9)*2.2|0);for(let i=0;i<add;i++)L.push(line(e*.6));while(L.length>rows)L.shift();dump.textContent=L.join('\n')}
   requestAnimationFrame(f)})();
  const kp=fr=>{try{karPaint(kar,fr,false)}catch(e){}},say=(t,ms)=>{const bb=document.createElement('b');bb.className='sp-ex';bb.textContent=t;logo.appendChild(bb);
   const pos=()=>{bb.style.left=(parseFloat(kar.style.left)+kar.offsetWidth*.55)+'px';bb.style.top=(parseFloat(kar.style.top)-kar.offsetHeight*.5)+'px'};pos();const iv=setInterval(pos,30);T.push(setTimeout(()=>{clearInterval(iv);bb.remove()},ms),iv)};
  // 1) 놀람
  kp('wow');say('!',450);
  // 2) 붙잡고 버티기
  T.push(setTimeout(()=>{kp('held');kar.classList.add('brace');say('으읏…!',650)},450));
  // 3) 감전
  T.push(setTimeout(()=>{kar.classList.remove('brace');kar.classList.add('zap');say('찌릿!',550);let n=0;const iv=setInterval(()=>kp(n++%2?'wow':'held'),60);T.push(iv);
   for(let i=0;i<10;i++){const sk=document.createElement('i');sk.className='sp-spark';sk.style.left=(parseFloat(kar.style.left)+kar.offsetWidth/2)+'px';sk.style.top=(parseFloat(kar.style.top)+kar.offsetHeight*.4)+'px';const a=Math.random()*6.28,d=30+Math.random()*50;sk.style.setProperty('--dx',Math.cos(a)*d+'px');sk.style.setProperty('--dy',Math.sin(a)*d+'px');logo.appendChild(sk);T.push(setTimeout(()=>sk.remove(),500))}
   T.push(setTimeout(()=>{clearInterval(iv);kar.classList.remove('zap');kp('wow')},600))},1150));
  // 4) 글자 무너짐: 글자마다 떨어지고 튕기며 바닥에 쌓임 ("&"는 마지막)
  const ch=[];T.push(setTimeout(()=>{sp.classList.add('fall');const lr=LR(),floor=H_-28-lr.top;
   sp.querySelectorAll('.sp-l1 span:not(.sp-amp)').forEach(sn=>{const t=sn.textContent;sn.textContent='';for(const c of t){const e=document.createElement('i');e.className='sp-ch';e.textContent=c;sn.appendChild(e)}});
   const items=[...sp.querySelectorAll('.sp-ch')];items.sort(()=>Math.random()-.5);
   items.forEach((e,k)=>{const r=e.getBoundingClientRect();ch.push({e,y:0,vy:0,x:0,vx:(Math.random()-.5)*90,r:0,vr:(Math.random()-.5)*500,go:1.75+k*.11,max:floor-(r.bottom-lr.top),done:0})});
   const amp_=sp.querySelector('.sp-amp'),ar=amp_.getBoundingClientRect();ch.push({e:amp_,y:0,vy:0,x:0,vx:0,r:0,vr:160,go:3.0,max:floor-(ar.bottom-lr.top),done:0,amp:1});
   let pt=performance.now();(function phys(){if(done)return;const now=performance.now(),dt=Math.min(.04,(now-pt)/1000);pt=now;const e=(now-t0)/1000;let live=0;
    for(const c of ch){if(e<c.go){if(c.amp&&e>c.go-.45)c.e.style.transform=`rotate(${Math.sin(e*40)*6}deg)`;live++;continue}if(c.done)continue;live++;
     c.vy+=1500*dt;c.y+=c.vy*dt;c.x+=c.vx*dt;c.r+=c.vr*dt;if(c.y>=c.max){c.y=c.max;if(c.vy>160){c.vy*=-.32;c.vx*=.6;c.vr*=.5}else{c.vy=0;c.vx=0;c.vr=0;c.done=1;c.r=Math.round(c.r/90)*90+(Math.random()-.5)*16}}
     c.e.style.transform=`translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px) rotate(${c.r.toFixed(1)}deg)`}
    if(live&&e<END)requestAnimationFrame(phys)})()},1700));
  // 5) 칼리: "&"에서 바닥으로 뛰어내림 → 떨어진 글자를 뛰어넘으며 도망
  T.push(setTimeout(()=>{const lr=LR(),kh=kar.offsetHeight,fy=H_-28-lr.top-kh,x0=parseFloat(kar.style.left),y0=parseFloat(kar.style.top),t1=performance.now();let fr=0,iv=null;kar.classList.add('flip');
   (function run(){if(done)return;const e=(performance.now()-t1)/1000;let x,y;
    if(e<.42){const p=e/.42;x=x0-p*60;y=y0+(fy-y0)*p*p-Math.sin(p*Math.PI)*70;if(!iv)kp('wow')}
    else{if(!iv){kar.classList.remove('flip');iv=setInterval(()=>kp(fr++%2?'walk1':'walk2'),75);T.push(iv)}const u=e-.42;x=x0-60+u*u*520+u*140;const hops=Math.max(0,Math.sin(u*9))*(u>.3&&u<1.1?46:8);y=fy-hops}
    kar.style.left=x+'px';kar.style.top=y+'px';if(x<W_-lr.left+40&&e<3)requestAnimationFrame(run);else if(iv)clearInterval(iv)})()},1900));
  T.push(setTimeout(()=>{sp.classList.add('cut');nz.remove();dump.remove()},END*1000));
  T.push(setTimeout(()=>{sp.classList.remove('gl','fall','cut','on');load(1500,true)},END*1000+400))}
 function finish(){if(done)return;done=true;T.forEach(x=>{clearTimeout(x);clearInterval(x)});sp.classList.add('out');setTimeout(()=>sp.remove(),450)}
 // 로딩: 실제로 글꼴과 노심 화면 준비를 기다림
 async function load(ms,bad){sp.classList.add('ld');const steps=bad?['<b class="sp-bad">[ !! ] MEMORY CORRUPTION DETECTED</b>','[ OK ] AUDIO ENGINE · RECOVERED','[ OK ] FORMULA SET 13/13','<b class="sp-bad">[ !! ] KARLY.EXE · 응답 없음 (도망감)</b>']:['[ OK ] AUDIO ENGINE','[ OK ] FORMULA SET 13/13','[ OK ] CORE TELEMETRY','[ OK ] KARLY.EXE'];if(bad)sp.classList.add('bad');const t0=performance.now();
  const fonts=(document.fonts&&document.fonts.ready||Promise.resolve()).catch(()=>{});let k=0;
  await new Promise(res=>{(function f(){if(done)return res();const p=Math.min(1,(performance.now()-t0)/ms);bar.style.width=(p*100).toFixed(1)+'%';
   while(k<steps.length&&p>=(k+1)/(steps.length+.4)){ls.insertAdjacentHTML('beforeend',`<div>${(window.mdTr||(x=>x))(steps[k++])}</div>`)}
   if(p<1)requestAnimationFrame(f);else res()})()});await Promise.race([fonts,new Promise(r=>setTimeout(r,800))]);finish()}
 // 로고가 나오는 동안 누르면 건너뜀 (전원은 켜지지 않음)
 const eat=e=>{if(done)return;e.stopPropagation();e.preventDefault();if(e.type!=='keyup'&&e.type!=='pointerup')finish()};
 ['pointerdown','pointerup','keydown','keyup','click','touchstart'].forEach(t=>addEventListener(t,eat,{capture:true,passive:false}));
 const off=()=>['pointerdown','pointerup','keydown','keyup','click','touchstart'].forEach(t=>removeEventListener(t,eat,{capture:true}));
 const fin0=finish;finish=function(){fin0();setTimeout(off,120)};
 const k=again?.7:1,bad=again&&(LS.get('splashBad')==='1'||Math.random()<.35);
 at(.4*k,()=>sp.classList.add('on'));
 at(.75*k,()=>sp.querySelectorAll('.sp-l1 span,.sp-l2').forEach(el=>decode(el,1100*k)));
 at(1.7*k,()=>sp.classList.add('sub'));
 at(2.1*k,()=>drop(again?480:620));
 if(bad)at(4.1*k,glitchOut);
 else{at(4.7*k,()=>sp.classList.add('off'));at(5.15*k,()=>{sp.classList.remove('on','off');load(again?900:1700)})}
})();
