// ---------- 멜트다운 순간 연출 ----------
// ① 직전 빌드업(폭발 3초 전: 화면이 노심 쪽으로 어두워지며 카운트다운)
// ② 폭발(섬광 · 창 일그러짐 · CRT 과부하 노이즈) → ③ 옛날 TV처럼 가로줄로 접히며 꺼짐
// ④ 여파(어둠 속 노심 잔상 + 붉은 사고 보고서) → 화면을 누르거나 잠시 뒤 재가동
// 겹들은 <html> 바로 아래에 둠: 꺼짐 연출에서 body 전체를 접어도 함께 접히지 않게
window.mdMelt=(()=>{const H=document.documentElement,B=document.body,RM=matchMedia('(prefers-reduced-motion: reduce)');
 const el=(c,html)=>{const e=document.createElement('div');e.className=c;e.setAttribute('aria-hidden','true');if(html)e.innerHTML=html;H.appendChild(e);return e};
 const pre=el('mm-pre','<b class="mm-cd"></b>'),cd=pre.querySelector('.mm-cd');
 const fl=el('mm-flash'),tear=el('mm-tear'),dot=el('mm-dot');
 const nz=document.createElement('canvas');nz.className='mm-noise';nz.width=240;nz.height=136;H.appendChild(nz);const ng=nz.getContext('2d');
 const af=el('mm-after','<i class="mm-burn"></i><pre class="mm-rep"></pre><div class="mm-tap"></div>'),burn=af.querySelector('.mm-burn'),rep=af.querySelector('.mm-rep'),tap=af.querySelector('.mm-tap');
 const tr=x=>window.mdTr?mdTr(x):x,isOn=id=>{const b=document.getElementById(id);return !b||b.classList.contains('on')};
 const perfLo=()=>window.MDP&&MDP.cur==='lo';
 let tok=0,T=[],lastCd=-1,state='idle',nzRaf=0,collapsed=false;
 const later=(f,ms)=>{const k=tok;T.push(setTimeout(()=>{if(k===tok)f()},ms))};
 const xy=()=>{const c=window.mdCoreXY||{x:innerWidth/2,y:innerHeight*.45,R:Math.min(innerWidth,innerHeight)*.25};return c};

 // ① 빌드업: p 0→1, left = 폭발까지 남은 초
 function preF(p,left){if(state!=='idle'&&state!=='pre')return;
  if(p<=0){if(state==='pre'){state='idle';pre.classList.remove('on');B.classList.remove('mm-pre-on');lastCd=-1}return}
  state='pre';const c=xy();pre.classList.add('on');B.classList.add('mm-pre-on');
  pre.style.setProperty('--mx',c.x+'px');pre.style.setProperty('--my',c.y+'px');pre.style.setProperty('--mr',(c.R*1.35)+'px');pre.style.setProperty('--mp',(p*p).toFixed(3));
  const n=Math.ceil(left);if(n!==lastCd&&n>=1&&n<=3){lastCd=n;cd.textContent=n;cd.classList.remove('pop');void cd.offsetWidth;cd.classList.add('pop')}}

 function noise(dur){if(perfLo())return;const t0=performance.now();nz.classList.add('on');const id=ng.createImageData(nz.width,nz.height),d=id.data;let f=0;
  (function st(t){const k=(t-t0)/dur;if(k>1||state!=='boom'){nz.classList.remove('on');return}
   if((f++&1)===0){for(let i=0;i<d.length;i+=4){const v=Math.random()<.5?0:Math.random()*255;d[i]=v;d[i+1]=v*(.85+Math.random()*.3);d[i+2]=v;d[i+3]=255}
    const y=Math.random()*nz.height|0;for(let x=0;x<nz.width;x++){const i=(y*nz.width+x)*4;d[i]=d[i+1]=d[i+2]=255}ng.putImageData(id,0,0)}
   nz.style.opacity=(.12+.5*k*k).toFixed(3);nzRaf=requestAnimationFrame(st)})(t0)}

 // ② 폭발 순간
 function go(){if(state==='boom'||state==='after')return;tok++;T.forEach(clearTimeout);T=[];state='boom';
  pre.classList.remove('on');B.classList.remove('mm-pre-on');lastCd=-1;
  const FL=isOn('vFlash'),FX=isOn('vFx')&&!RM.matches,RF=!window.MDO||MDO.redfx;
  fl.className='mm-flash '+(FL?'w':'r');void fl.offsetWidth;fl.classList.add('on');
  B.classList.add('mm-boom');if(FX&&!perfLo())B.classList.add('mm-warp');tear.classList.add('on');noise(2100);
  later(()=>B.classList.add('mm-over'),900);
  // ③ 꺼짐: body 전체를 가로줄로 접고 → 점으로
  later(collapse,2150);
  // ④ 여파
  later(()=>after(RF),2650)}

 function collapse(){B.classList.remove('mm-warp');tear.classList.remove('on');nz.classList.remove('on');
  if(RM.matches){B.style.transition='opacity .4s';B.style.opacity='0';collapsed=true;return}
  B.style.transformOrigin='50% 50%';collapsed=true;
  try{B.animate([{transform:'scale(1,1)',filter:'brightness(1)'},{transform:'scale(1,.004)',filter:'brightness(2.4)',offset:.55},{transform:'scale(.0,.004)',filter:'brightness(3)'}],{duration:420,easing:'cubic-bezier(.6,0,.4,1)',fill:'forwards'})}catch(e){B.style.transform='scale(0,.004)'}
  dot.classList.remove('on');void dot.offsetWidth;dot.classList.add('on')}

 function after(RF){state='after';af.classList.toggle('green',!RF);const c=xy();
  burn.style.setProperty('--mx',c.x+'px');burn.style.setProperty('--my',c.y+'px');burn.style.setProperty('--mr',c.R+'px');
  af.classList.add('on');rep.textContent='';tap.textContent='';
  const t=new Date(),ts=t.toTimeString().slice(0,8);
  const L=['*** REACTOR PROTECTION SYSTEM FAILURE ***','',
   `  ${ts}  CORE MELTDOWN · ${tr('노심 용융')}`,
   '  CORE TEMP ........ 3,412 °C   ▲▲▲',
   '  CONTAINMENT ...... BREACHED',
   '  CONTROL RODS ..... NO RESPONSE',
   '  RADIATION ........ ∞ mSv/h','',
   '> SYSTEM HALTED_'];
  let li=0,ci=0;const k=tok;
  (function ty(){if(k!==tok)return;if(li>=L.length){tap.textContent=tr('화면을 누르면 재가동')+' ▸';tap.classList.add('on');later(reboot,4200);return}
   const line=L[li];ci=Math.min(line.length,ci+3);rep.textContent=L.slice(0,li).join('\n')+(li?'\n':'')+line.slice(0,ci);
   if(ci>=line.length){li++;ci=0;T.push(setTimeout(ty,li===1?260:90))}else T.push(setTimeout(ty,14))})();
  af.onpointerdown=()=>{if(state==='after')reboot()}}

 // 재가동: 점 → 가로줄 → 화면 (CRT 켜짐)
 function reboot(){if(state==='idle')return;tok++;T.forEach(clearTimeout);T=[];cancelAnimationFrame(nzRaf);const was=state;state='idle';
  af.classList.remove('on');af.onpointerdown=null;tap.classList.remove('on');pre.classList.remove('on');tear.classList.remove('on');nz.classList.remove('on');dot.classList.remove('on');
  B.classList.remove('mm-boom','mm-warp','mm-over','mm-pre-on');
  if(collapsed){collapsed=false;B.getAnimations().forEach(a=>{try{a.cancel()}catch(e){}});B.style.transform='';B.style.filter='';
   if(RM.matches){B.style.opacity='';setTimeout(()=>B.style.transition='',450)}
   else try{B.animate([{transform:'scale(.6,.004)',filter:'brightness(3)'},{transform:'scale(1,.004)',filter:'brightness(2.4)',offset:.35},{transform:'scale(1,1)',filter:'brightness(1)'}],{duration:480,easing:'cubic-bezier(.2,.8,.3,1)'})}catch(e){}}}

 return {pre:preF,go,reset:reboot,get state(){return state}}})();
