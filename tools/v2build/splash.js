// ---------- 시작 로고: 칼리 & 엘리 공방 → 시스템 불러오기 → 전원 화면 ----------
(function(){
 const intro=document.getElementById('intro');
 const pw=document.getElementById('pwr');if(pw&&!pw.querySelector('.pres'))pw.insertAdjacentHTML('beforeend','<div class="pres">PRESENTED BY KARLY &amp; ELLI WORKSHOP</div>');
 if(!intro||WP.on||introDone)return;
 const again=LS.get('splash')==='1';LS.set('splash','1');
 // ── 로고 효과음: 브라우저가 클릭 전 소리를 허락할 때만 (설치한 PC 앱 등). 아니면 조용히.
 const SX=(()=>{let ac;try{if(LS.get('snd')==='0'||VOL.intro<=0)return null;ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return null}
  if(ac.state!=='running'){try{ac.close()}catch(e){}return null}
  const out=ac.createGain();out.gain.value=.34*Math.min(1.5,VOL.intro);const cp=ac.createDynamicsCompressor();cp.threshold.value=-14;out.connect(cp);cp.connect(ac.destination);
  const NB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),nd=NB.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  const T0=()=>ac.currentTime;
  function env(g,t,a,h,r,v){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,t+a+h);g.gain.exponentialRampToValueAtTime(.0001,t+a+h+r)}
  function tone({f=440,f2,type='sine',a=.005,h=0,r=.15,v=.3,at=0,dest=out,q}){const t=T0()+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+a+h+r);env(g,t,a,h,r,v);o.connect(g);g.connect(dest);o.start(t);o.stop(t+a+h+r+.05);return o}
  function noise({a=.005,h=0,r=.1,v=.3,at=0,bp,q=1,bp2,lp,dest=out}){const t=T0()+at,n=ac.createBufferSource();n.buffer=NB;n.loop=true;let node=n;if(bp){const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(bp,t);if(bp2)f.frequency.exponentialRampToValueAtTime(bp2,t+a+h+r);f.Q.value=q;node.connect(f);node=f}if(lp){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;node.connect(f);node=f}
   const g=ac.createGain();env(g,t,a,h,r,v);node.connect(g);g.connect(dest);n.start(t,Math.random()*.5);n.stop(t+a+h+r+.05);return g}
  let stat=null;
  return{
   on(){tone({f:38,f2:55,type:'sawtooth',a:.25,h:.5,r:1.2,v:.22});tone({f:7800,type:'sine',a:.3,h:.6,r:.9,v:.025});noise({bp:2400,q:.7,a:.002,r:.12,v:.35});tone({f:110,f2:55,type:'triangle',a:.002,r:.18,v:.35})},
   tick(){tone({f:1800+Math.random()*1600,type:'square',a:.001,r:.018,v:.035})},
   chime(){tone({f:659.3,a:.01,h:.05,r:1.1,v:.12});tone({f:987.8,a:.01,h:.05,r:1.3,v:.1,at:.14});tone({f:1318.5,a:.01,r:1.2,v:.04,at:.14})},
   fall(d){tone({f:1400,f2:520,type:'sine',a:.02,h:d*.7,r:d*.3,v:.05})},
   land(){tone({f:520,f2:180,a:.002,r:.16,v:.28});noise({lp:500,a:.002,r:.08,v:.25})},
   off(){noise({bp:3000,q:.6,a:.002,r:.05,v:.3});tone({f:2400,f2:90,type:'sawtooth',a:.003,r:.3,v:.08});tone({f:70,f2:40,type:'sine',a:.002,r:.25,v:.3})},
   beep(bad){bad?tone({f:220,type:'square',a:.002,h:.06,r:.05,v:.09}):tone({f:1320,type:'square',a:.002,h:.025,r:.03,v:.05})},
   ready(){tone({f:880,a:.005,h:.04,r:.25,v:.07});tone({f:1760,a:.005,r:.3,v:.04,at:.06})},
   whoosh(up){noise({bp:up?600:1800,bp2:up?2400:300,q:.8,a:up?.05:.3,r:up?.35:.12,v:.22})},
   slam(){tone({f:95,f2:38,a:.002,r:.32,v:.55});noise({lp:900,a:.001,r:.12,v:.5});noise({bp:2600,q:.9,a:.001,r:.05,v:.3});tone({f:180,f2:120,type:'triangle',a:.002,r:.1,v:.2,at:.02})},
   pop(hi){tone({f:hi?880:660,f2:hi?1760:1320,a:.003,r:.12,v:.13});tone({f:hi?2640:1980,a:.002,r:.08,v:.04,at:.05})},
   sparkle(){[0,.07,.14].forEach((d,i)=>tone({f:[1568,2093,2637][i],a:.003,r:.25,v:.05,at:d}))},
   squeak(){tone({f:900,f2:1700,type:'square',a:.002,r:.09,v:.06});tone({f:1700,f2:1100,type:'square',a:.002,r:.08,v:.05,at:.09})},
   outro(){noise({bp:900,bp2:300,q:.7,a:.05,r:.4,v:.12})},
   static(dur){const g=noise({bp:1800,q:.4,a:dur*.85,h:0,r:.05,v:.22});stat=g},
   blip(){tone({f:1200,f2:1800,type:'square',a:.002,r:.06,v:.07})},
   rumble(d){tone({f:46,type:'sawtooth',a:.05,h:d,r:.2,v:.12});noise({lp:220,a:.05,h:d,r:.2,v:.18})},
   zap(){for(let i=0;i<6;i++)noise({bp:3000+Math.random()*3000,q:3,a:.001,r:.03,v:.3,at:i*.035});tone({f:120,type:'square',a:.002,h:.18,r:.06,v:.12});tone({f:3000,f2:600,type:'sawtooth',a:.002,r:.22,v:.06})},
   boing(){tone({f:260,f2:720,type:'sine',a:.005,r:.22,v:.16})},
   thud(big){const p=big?1:.8+Math.random()*.6;tone({f:(big?150:260)*p,f2:(big?45:90)*p,a:.002,r:big?.35:.12,v:big?.42:.16});noise({lp:big?700:1400,a:.002,r:big?.18:.06,v:big?.35:.12})},
   step(){tone({f:900+Math.random()*200,type:'triangle',a:.001,r:.02,v:.04})},
   cut(){noise({bp:4000,q:.5,a:.001,r:.03,v:.4});tone({f:1800,f2:60,type:'sawtooth',a:.002,r:.35,v:.1});if(stat){try{stat.gain.cancelScheduledValues(T0());stat.gain.setValueAtTime(0,T0())}catch(e){}}},
   close(ms){setTimeout(()=>{try{ac.close()}catch(e){}},ms||1500)}}})();
 const sx=(k,...a)=>{if(SX)try{SX[k](...a)}catch(e){}};
 const sp=document.createElement('div');sp.id='mdSplash';sp.className='ws';
 sp.innerHTML=`<svg width="0" height="0" style="position:absolute"><filter id="wsInk"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter></svg>
  <div class="ws-paper"></div><div class="sp-scr"><div class="sp-logo ws-logo">
   <canvas class="sp-kar" width="16" height="18"></canvas><canvas class="ws-elli" width="16" height="18"></canvas>
   <div class="ws-mark"><div class="ws-seal"><div class="sp-l1"><span>칼리</span><span class="sp-amp">&amp;</span><span>엘리</span></div><div class="sp-l1 ws-r2"><span>공방</span></div></div><div class="ws-ink"></div></div>
   <div class="ws-stamp"><i class="ws-knob"></i><i class="ws-neck"></i><i class="ws-base"></i></div>
   <div class="sp-l2">KARLY &amp; ELLI WORKSHOP</div></div>
  <div class="sp-load"><div class="sp-lt">LOADING SYSTEM FILES</div><div class="sp-bar"><i></i></div><div class="sp-ls"></div></div></div>`;
 document.body.appendChild(sp);
 const KC=[255,128,160],EC=[255,196,70],elli=sp.querySelector('.ws-elli');
 const kpaint=fr=>{try{karPaint(kar,fr,false,KC)}catch(e){}},epaint=fr=>{try{karPaint(elli,fr,false,EC,ELLI)}catch(e){}};
 const scr=sp.querySelector('.sp-scr'),kar=sp.querySelector('.sp-kar'),amp=sp.querySelector('.sp-amp'),bar=sp.querySelector('.sp-bar i'),ls=sp.querySelector('.sp-ls');
 const T=[],at=(s,f)=>T.push(setTimeout(f,s*1000));let done=false;
 // ── 도장 쾅: 떨어짐 → 쾅 → 들림 → 낙관 → 칼리·엘리 빼꼼
 const logo0=sp.querySelector('.sp-logo'),mark=sp.querySelector('.ws-mark'),ink=sp.querySelector('.ws-ink');
 function stampDrop(){const sr=sp.querySelector('.ws-seal').getBoundingClientRect(),l2=sp.querySelector('.sp-l2');logo0.style.setProperty('--sw',sr.width+'px');logo0.style.setProperty('--sh',sr.height+'px');logo0.style.setProperty('--l2h',(l2.offsetHeight+parseFloat(getComputedStyle(l2).marginTop))+'px');sp.classList.add('drop');sx('whoosh')}
 function stampSlam(){sp.classList.add('slam');sx('slam');
  for(let i=0;i<22;i++){const d=document.createElement('i');const a=Math.random()*6.28,r=.55+Math.random()*.55,sz=3+Math.random()*9;d.style.cssText=`left:${50+Math.cos(a)*r*50}%;top:${50+Math.sin(a)*r*62}%;width:${sz}px;height:${sz}px`;ink.appendChild(d)}}
 function stampLift(){sp.classList.add('lift');sx('whoosh',1)}
 function peek(cv,side,paint,fr,ms){const sr=sp.querySelector('.ws-seal').getBoundingClientRect(),lr=logo0.getBoundingClientRect(),w=cv.offsetWidth,h=cv.offsetHeight;
  const x1=side<0?sr.left-lr.left-w*.78:sr.right-lr.left-w*.22,x0=side<0?x1+w*.85:x1-w*.85,y=sr.top-lr.top+sr.height*.5-h*.58;
  cv.style.top=y+'px';cv.style.left=x0+'px';cv.style.opacity=1;paint(fr);const t0=performance.now();sx('pop',side>0);
  (function f(){const p=Math.min(1,(performance.now()-t0)/ms),e=1-Math.pow(1-p,3)+Math.sin(p*Math.PI)*.08;cv.style.left=(x0+(x1-x0)*e)+'px';cv.style.setProperty('--rot',(side*(1-p)*-14).toFixed(1)+'deg');if(p<1&&!done)requestAnimationFrame(f)})()}
 function hearts(){sx('sparkle');for(let i=0;i<7;i++){const h=document.createElement('b');h.className='ws-hrt';h.textContent=i%3?'✦':'♥';h.style.left=(i%2?(70+Math.random()*28):(Math.random()*28))+'%';h.style.top=(-10+Math.random()*40)+'%';h.style.animationDelay=(i*.06)+'s';logo0.appendChild(h);T.push(setTimeout(()=>h.remove(),1600))}}
 // ── 오류로 깨지는 끝: 칼리가 로고를 붙잡고 버티다 감전 → 글자가 와르르 무너짐 → 칼리 도망 → "&" 마지막 낙하 → 뚝 끊김
 function glitchOut(){sp.classList.add('gl');sx('static',3.4);const W_=innerWidth,H_=innerHeight,logo=sp.querySelector('.sp-logo'),LR=()=>logo.getBoundingClientRect();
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
  const kp=kpaint,say=(t,ms)=>{const bb=document.createElement('b');bb.className='sp-ex';bb.textContent=t;logo.appendChild(bb);
   const pos=()=>{bb.style.left=(parseFloat(kar.style.left)+kar.offsetWidth*.55)+'px';bb.style.top=(parseFloat(kar.style.top)-kar.offsetHeight*.5)+'px'};pos();const iv=setInterval(pos,30);T.push(setTimeout(()=>{clearInterval(iv);bb.remove()},ms),iv)};
  // ── 칼리: 하나의 물리 루프로 자연스럽게 (중력 · 착지 찌그러짐 · 바라보는 방향 · 달리기 가속 · 글자 뛰어넘기)
  const K={x:parseFloat(kar.style.left),y:parseFloat(kar.style.top),vx:0,vy:0,dir:1,ground:parseFloat(kar.style.top),mode:'perch',sq:0,fr:0,ft:0};
  const setFace=d=>{K.dir=d;kar.style.setProperty('--fx',d<0?-1:1)};setFace(1);
  const land=()=>{K.sq=1;K.vy=0};
  let kt=performance.now();
  (function kloop(){if(done)return;const now=performance.now(),dt=Math.min(.04,(now-kt)/1000);kt=now;const lr=LR(),floor=H_-28-lr.top-kar.offsetHeight;
   if(K.mode==='air'||K.mode==='hop'){K.vy+=1900*dt;K.x+=K.vx*dt;K.y+=K.vy*dt;const g=K.mode==='hop'?K.ground:floor;if(K.vy>0&&K.y>=g){K.y=g;land();sx('step');sx('step');K.mode=K.after||'perch';K.after=null}}
   else if(K.mode==='run'){K.vx+=(K.dir*560-K.vx)*Math.min(1,dt*2.6);K.x+=K.vx*dt;K.y=floor;K.ft+=dt*(4+Math.abs(K.vx)/60);
    if(K.ft>1){K.ft=0;K.fr^=1;kp(K.fr?'walk1':'walk2');sx('step')}
    // 앞에 떨어진 글자가 있으면 폴짝
    const kx=lr.left+K.x+kar.offsetWidth/2;for(const c of ch){if(!c.done||c.jumped)continue;const r=c.e.getBoundingClientRect(),cx=(r.left+r.right)/2,ahead=(cx-kx)*K.dir;if(ahead>8&&ahead<70){c.jumped=1;K.mode='air';K.after='run';K.vy=-430;kp('wow');sx('blip');break}}
    if((K.dir>0&&lr.left+K.x>W_+20)||(K.dir<0&&lr.left+K.x<-kar.offsetWidth-20)){kar.style.opacity=0;return}}
   K.sq=Math.max(0,K.sq-dt*5);const sq=K.sq>0?Math.sin(K.sq*Math.PI)*.22:0,st=K.mode==='air'?Math.min(.12,Math.abs(K.vy)/5000):0;
   kar.style.left=K.x+'px';kar.style.top=K.y+'px';const br=kar.classList.contains('brace');kar.style.setProperty('--sx',((br?1.08:1)+sq-st).toFixed(3));kar.style.setProperty('--sy',((br?.88:1)-sq+st).toFixed(3));
   requestAnimationFrame(kloop)})();
  // 엘리: "히익!" 하고 반대쪽으로 통통 도망
  {epaint('blink');const eb=document.createElement('b');eb.className='sp-ex';eb.textContent=(window.mdTr||(x=>x))('히익!');logo.appendChild(eb);sx('squeak');
   const ex0=parseFloat(elli.style.left)||0,ey0=parseFloat(elli.style.top)||0,t1=performance.now();let fr=0;const iv=setInterval(()=>epaint(fr++%2?'stand':'blink'),90);T.push(iv);
   (function er(){if(done)return;const e=(performance.now()-t1)/1000;const x=ex0+(e>.35?(e-.35)*(e-.35)*900+(e-.35)*160:0),y=ey0-Math.abs(Math.sin(e*13))*(e>.35?16:4);elli.style.left=x+'px';elli.style.top=y+'px';eb.style.left=(x+elli.offsetWidth*.4)+'px';eb.style.top=(y-elli.offsetHeight*.45)+'px';
    if(e>1)eb.remove();if(x<innerWidth&&e<3)requestAnimationFrame(er);else clearInterval(iv)})()}
  // 1) 놀람: 제자리에서 움찔 뛰었다 내려옴
  kp('wow');say('!',500);sx('blip');K.mode='hop';K.after='perch';K.vy=-300;
  // 2) 버티기: 몸을 낮추고 "&"를 붙잡고 부들부들
  T.push(setTimeout(()=>{kp('held');kar.classList.add('brace');say('으읏…!',650);sx('rumble',.65)},560));
  // 3) 감전 → "앗! 따가워!" 하며 그대로 뒤로 튕겨 나감
  T.push(setTimeout(()=>{kar.classList.remove('brace');kar.classList.add('zap');kp('wow');sx('zap');
   for(let i=0;i<12;i++){const sk=document.createElement('i');sk.className='sp-spark';sk.style.left=(K.x+kar.offsetWidth/2)+'px';sk.style.top=(K.y+kar.offsetHeight*.55)+'px';const a=Math.random()*6.28,d=30+Math.random()*60;sk.style.setProperty('--dx',Math.cos(a)*d+'px');sk.style.setProperty('--dy',Math.sin(a)*d+'px');logo.appendChild(sk);T.push(setTimeout(()=>sk.remove(),500))}
   T.push(setTimeout(()=>{kar.classList.remove('zap');say('앗! 따가워!',1100);setFace(-1);K.mode='air';K.after='run';K.vx=-230;K.vy=-640;sx('boing')},230))},1250));
  // 4) 글자 무너짐: 글자마다 떨어지고 튕기며 바닥에 쌓임 ("&"는 마지막)
  const ch=[];T.push(setTimeout(()=>{sp.classList.add('fall');const lr=LR(),floor=H_-28-lr.top;
   sp.querySelectorAll('.sp-l1 span:not(.sp-amp)').forEach(sn=>{const t=sn.textContent;sn.textContent='';for(const c of t){const e=document.createElement('i');e.className='sp-ch';e.textContent=c;sn.appendChild(e)}});
   const items=[...sp.querySelectorAll('.sp-ch')];items.sort(()=>Math.random()-.5);
   items.forEach((e,k)=>{if(e.closest('.ws-r2'))k+=items.length;const r=e.getBoundingClientRect();ch.push({e,y:0,vy:0,x:0,vx:(Math.random()-.5)*90,r:0,vr:(Math.random()-.5)*500,go:1.75+k*.11,max:floor-(r.bottom-lr.top),done:0})});
   const amp_=sp.querySelector('.sp-amp'),ar=amp_.getBoundingClientRect();ch.push({e:amp_,y:0,vy:0,x:0,vx:0,r:0,vr:160,go:3.0,max:floor-(ar.bottom-lr.top),done:0,amp:1});
   let pt=performance.now();(function phys(){if(done)return;const now=performance.now(),dt=Math.min(.04,(now-pt)/1000);pt=now;const e=(now-t0)/1000;let live=0;
    for(const c of ch){if(e<c.go){if(c.amp&&e>c.go-.45)c.e.style.transform=`rotate(${Math.sin(e*40)*6}deg)`;live++;continue}if(c.done)continue;live++;
     c.vy+=1500*dt;c.y+=c.vy*dt;c.x+=c.vx*dt;c.r+=c.vr*dt;if(c.y>=c.max){c.y=c.max;if(!c.hit){c.hit=1;sx('thud',!!c.amp)}if(c.vy>160){c.vy*=-.32;c.vx*=.6;c.vr*=.5}else{c.vy=0;c.vx=0;c.vr=0;c.done=1;c.r=Math.round(c.r/90)*90+(Math.random()-.5)*16}}
     c.e.style.transform=`translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px) rotate(${c.r.toFixed(1)}deg)`}
    if(live&&e<END)requestAnimationFrame(phys)})()},1700));
  T.push(setTimeout(()=>{sp.classList.add('cut');nz.remove();dump.remove();sx('cut')},END*1000));
  T.push(setTimeout(()=>{sp.classList.remove('gl','fall','cut','on');load(1500,true)},END*1000+400))}
 function finish(){if(done)return;done=true;if(SX)SX.close(1600);T.forEach(x=>{clearTimeout(x);clearInterval(x)});sp.classList.add('out');setTimeout(()=>sp.remove(),450)}
 // 로딩: 실제로 글꼴과 노심 화면 준비를 기다림
 async function load(ms,bad){sp.classList.add('ld');const steps=bad?['<b class="sp-bad">[ !! ] MEMORY CORRUPTION DETECTED</b>','[ OK ] AUDIO ENGINE · RECOVERED','[ OK ] FORMULA SET 13/13','<b class="sp-bad">[ !! ] KARLY.EXE · 응답 없음 (도망감)</b>']:['[ OK ] AUDIO ENGINE','[ OK ] FORMULA SET 13/13','[ OK ] CORE TELEMETRY','[ OK ] KARLY.EXE'];if(bad)sp.classList.add('bad');const t0=performance.now();
  const fonts=(document.fonts&&document.fonts.ready||Promise.resolve()).catch(()=>{});let k=0;
  await new Promise(res=>{(function f(){if(done)return res();const p=Math.min(1,(performance.now()-t0)/ms);bar.style.width=(p*100).toFixed(1)+'%';
   while(k<steps.length&&p>=(k+1)/(steps.length+.4)){const st_=steps[k++];sx('beep',/!!/.test(st_));ls.insertAdjacentHTML('beforeend',`<div>${(window.mdTr||(x=>x))(st_)}</div>`)}
   if(p<1)requestAnimationFrame(f);else res()})()});await Promise.race([fonts,new Promise(r=>setTimeout(r,800))]);if(!bad)sx('ready');finish()}
 // 로고가 나오는 동안 누르면 건너뜀 (전원은 켜지지 않음)
 const eat=e=>{if(done)return;e.stopPropagation();e.preventDefault();if(e.type!=='keyup'&&e.type!=='pointerup')finish()};
 ['pointerdown','pointerup','keydown','keyup','click','touchstart'].forEach(t=>addEventListener(t,eat,{capture:true,passive:false}));
 const off=()=>['pointerdown','pointerup','keydown','keyup','click','touchstart'].forEach(t=>removeEventListener(t,eat,{capture:true}));
 const fin0=finish;finish=function(){fin0();setTimeout(off,120)};
 const k=again?.7:1,bad=again&&(LS.get('splashBad')==='1'||Math.random()<.35);
 at(.15*k,()=>sp.classList.add('on'));
 at(.55*k,stampDrop);at(.97*k,stampSlam);at(1.3*k,stampLift);
 at(1.7*k,()=>{sp.classList.add('sub');sx('chime')});at(2.05*k,()=>peek(kar,-1,kpaint,'stand',520));at(2.35*k,()=>peek(elli,1,epaint,'stand',520));at(2.95*k,()=>{kpaint('happy');epaint('wink');hearts()});at(3.35*k,()=>kpaint('blink'));at(3.5*k,()=>kpaint('happy'));
  if(bad)at(3.9*k,glitchOut);
 else{at(4.6*k,()=>{sp.classList.add('out');sx('outro')});at(5.15*k,()=>{(document.fonts&&document.fonts.ready||Promise.resolve()).then(()=>finish());setTimeout(finish,900)})}
})();
