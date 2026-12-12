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
 // ── 오류로 깨지는 끝: 노이즈 · 오류 덤프 · 칼리 도망 · 뚝 끊김
 function glitchOut(){sp.classList.add('gl');const W_=innerWidth,H_=innerHeight;
  const nz=document.createElement('canvas');nz.className='sp-noise';nz.width=160;nz.height=90;sp.appendChild(nz);const nc=nz.getContext('2d');
  const dump=document.createElement('pre');dump.className='sp-dump';sp.appendChild(dump);const cols=Math.ceil(W_/7.3),rows=Math.ceil(H_/14)+2;
  const HX='0123456789ABCDEF',MSG=['!! CORE-13 MEMORY FAULT !!','SEGMENTATION FAULT 0x00C0RE13','KARLY.EXE NOT RESPONDING','STACK OVERFLOW · REACTOR.SYS','!! CONTAINMENT BREACH !!','ERR 0xDEAD_BEEF','FATAL: ROD CONTROL LOST'];
  const line=n=>{let o='';while(o.length<cols){if(Math.random()<.04*n){o+=' '+MSG[Math.random()*MSG.length|0]+' '}else{o+='0x';for(let i=0;i<4;i++)o+=HX[Math.random()*16|0];o+=Math.random()<.3?'█▓▒░'[Math.random()*4|0]:' '}}return o.slice(0,cols)};
  const L=[],t0=performance.now();
  (function f(){if(done)return;const e=(performance.now()-t0)/1000;if(e>1.55)return;
   const img=nc.createImageData(160,90);for(let i=0;i<img.data.length;i+=4){const v=Math.random()*255*(Math.random()<.5?1:.25);img.data[i]=v;img.data[i+1]=v*.55;img.data[i+2]=v*.5;img.data[i+3]=255}nc.putImageData(img,0,0);
   nz.style.opacity=(.05+Math.min(.32,e*.28)*Math.random()).toFixed(2);
   if(e>.42){const add=Math.min(4,1+(e-.42)*4|0);for(let i=0;i<add;i++)L.push(line(e));while(L.length>rows)L.shift();dump.textContent=L.join('\n')}
   requestAnimationFrame(f)})();
  // 칼리: 깜짝 → 다다다 도망
  try{karPaint(kar,'wow',false)}catch(e){}const bb=document.createElement('b');bb.className='sp-ex';bb.textContent='!';kar.parentNode.appendChild(bb);
  bb.style.left=(parseFloat(kar.style.left)+kar.offsetWidth*.7)+'px';bb.style.top=(parseFloat(kar.style.top)-kar.offsetHeight*.45)+'px';
  T.push(setTimeout(()=>{bb.remove();const x0=parseFloat(kar.style.left),y0=parseFloat(kar.style.top),t1=performance.now();let fr=0;
   const iv=setInterval(()=>{try{karPaint(kar,fr++%2?'walk1':'walk2',false)}catch(e){}},70);T.push(iv);
   (function run(){if(done)return;const e=(performance.now()-t1)/1000;const x=x0+e*e*1300+e*180,hop=Math.max(0,Math.sin(e*28))*-6-Math.max(0,.18-e)*120;kar.style.left=x+'px';kar.style.top=(y0+hop)+'px';if(x<W_)requestAnimationFrame(run);else clearInterval(iv)})()},380));
  T.push(setTimeout(()=>{sp.classList.add('cut');nz.remove();dump.remove()},1550));
  T.push(setTimeout(()=>{sp.classList.remove('gl','cut','on');load(900,true)},1850))}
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
 const k=again?.55:1;
 at(.2*k,()=>sp.classList.add('on'));
 at(.45*k,()=>sp.querySelectorAll('.sp-l1 span,.sp-l2').forEach(el=>decode(el,650*k)));
 at(.95*k,()=>sp.classList.add('sub'));
 at(1.05*k,()=>drop(again?300:420));
 const bad=again&&(LS.get('splashBad')==='1'||Math.random()<.35);
 if(bad)at(1.75,glitchOut);
 else{at(2.55*k,()=>sp.classList.add('off'));at(2.95*k,()=>{sp.classList.remove('on','off');load(again?450:1200)})}
})();
