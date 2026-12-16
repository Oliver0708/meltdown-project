// ---------- CRT 인트로: 진짜 모니터처럼 — 플라스틱 테두리 · 둥근 유리 · 반사 · 형광 격자 · 먼지 · 전원 표시등 · 꺼질 때 남는 빛점 ----------
// 인트로(#intro)가 올라가기(.lift) 전까지만 보임. 화면(#crt)은 테두리 안쪽으로 들어가 둥근 유리 안에서 켜지고 꺼짐
(()=>{const I=document.getElementById('intro'),crt=document.getElementById('crt');if(!I||!crt)return;
 const mk=(c,h)=>{const e=document.createElement('div');e.className=c;e.setAttribute('aria-hidden','true');if(h)e.innerHTML=h;return e};
 const bez=mk('mon-bez','<div class="mon-lab"><b>CORE-13</b><span>MD-1300 · P1 PHOSPHOR</span></div><div class="mon-grl"></div><i class="mon-led"></i><i class="mon-knob"></i><i class="mon-knob k2"></i>');
 const off=mk('mon-off'),glass=mk('mon-glass'),dot=mk('mon-dot');
 I.insertBefore(off,crt);I.insertBefore(bez,off);crt.after(glass);glass.after(dot);
 // 먼지 · 긁힘 타일(한 번 그려 반복)
 try{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');for(let i=0;i<140;i++){g.fillStyle=`rgba(255,255,255,${.04+Math.random()*.12})`;const r=Math.random()*1.4+.3;g.beginPath();g.arc(Math.random()*256,Math.random()*256,r,0,6.283);g.fill()}
  g.strokeStyle='rgba(255,255,255,.05)';g.lineWidth=.6;for(let i=0;i<7;i++){const x=Math.random()*256,y=Math.random()*256,a=Math.random()*6.28,l=20+Math.random()*60;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.5+6,y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
  glass.style.setProperty('--dust',`url(${c.toDataURL()})`);
  const n=document.createElement('canvas');n.width=n.height=128;const h=n.getContext('2d'),id=h.createImageData(128,128);for(let i=0;i<id.data.length;i+=4){const v=Math.random()*255|0;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=26}h.putImageData(id,0,0);bez.style.setProperty('--grain',`url(${n.toDataURL()})`)}catch(e){}
 // 상태: 켜짐/꺼짐에 따라 표시등 · 테두리 안쪽 빛 · 꺼질 때 빛점
 const sync=()=>{const on=crt.classList.contains('on')&&!crt.classList.contains('off');I.classList.toggle('mon-on',on);
  if(crt.classList.contains('off')&&!I.classList.contains('mon-was')){I.classList.add('mon-was');dot.classList.remove('go');void dot.offsetWidth;dot.classList.add('go')}
  if(!crt.classList.contains('off'))I.classList.remove('mon-was')};
 new MutationObserver(sync).observe(crt,{attributes:true,attributeFilter:['class']});sync();
 // 가끔 수평 동기가 살짝 어긋남(화면이 한두 번 덜컥)
 let jt=0;const jit=()=>{clearTimeout(jt);jt=setTimeout(()=>{if(I.classList.contains('mon-on')&&!I.classList.contains('lift')&&!(window.mdFx&&mdFx.flash&&!mdFx.flash())){crt.classList.add('mon-jit');setTimeout(()=>crt.classList.remove('mon-jit'),180)}jit()},5000+Math.random()*9000)};jit();
})();
