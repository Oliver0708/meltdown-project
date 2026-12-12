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
 function finish(){if(done)return;done=true;T.forEach(x=>{clearTimeout(x);clearInterval(x)});sp.classList.add('out');setTimeout(()=>sp.remove(),450)}
 // 로딩: 실제로 글꼴과 노심 화면 준비를 기다림
 async function load(ms){sp.classList.add('ld');const steps=['AUDIO ENGINE','FORMULA SET 13/13','CORE TELEMETRY','KARLY.EXE'];const t0=performance.now();
  const fonts=(document.fonts&&document.fonts.ready||Promise.resolve()).catch(()=>{});let k=0;
  await new Promise(res=>{(function f(){if(done)return res();const p=Math.min(1,(performance.now()-t0)/ms);bar.style.width=(p*100).toFixed(1)+'%';
   while(k<steps.length&&p>=(k+1)/(steps.length+.4)){ls.insertAdjacentHTML('beforeend',`<div>[ OK ] ${steps[k++]}</div>`)}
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
 at(2.55*k,()=>sp.classList.add('off'));
 at(2.95*k,()=>{sp.classList.remove('on','off');load(again?450:1200)});
})();
