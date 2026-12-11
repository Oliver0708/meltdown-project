function karCol(){const el=document.querySelector('#vtx h4')||$v('vtcard');const m=(getComputedStyle(el).color||'').match(/\d+(\.\d+)?/g);return m&&m.length>=3?m.slice(0,3).map(Number):[125,255,154]}
function karDraw(ex){const cv=$v('vKarly');if(!cv)return;const g2=cv.getContext('2d'),R=KAR.ex[ex]||KAR.ex.idle,A=karCol(),C=v=>`rgb(${A.map(a=>Math.round(Math.min(255,a*v+(255-a)*Math.max(0,v-.9)*4))).join(',')})`;
 g2.fillStyle=C(.1);g2.fillRect(0,0,KAR.w,KAR.h);for(let y=0;y<KAR.h;y++){const r=R[y];for(let x=0;x<KAR.w;x++){const v=KAR.lv[r[x]];if(v!=null){g2.fillStyle=C(v);g2.fillRect(x,y,1,1)}}}KAR.cur=ex}
// 말하는 동안 입을 뻐끔, 끝나면 단계별 표정
function karlySay(st,ms){clearInterval(KAR.tm);const mood=st.k||'idle',end=performance.now()+ms;let o=false;
 KAR.tm=setInterval(()=>{if(!tutOn){clearInterval(KAR.tm);return}if(performance.now()>=end){clearInterval(KAR.tm);karDraw(mood);KAR.mood=mood;return}o=!o;karDraw(o?'talk':(mood==='wow'?'wow':mood==='wave'?'wave':'idle'))},95);
 const k=$v('vtcard').querySelector('.vkar');if(k){k.classList.remove('hop');void k.offsetWidth;k.classList.add('hop')}}
// 가끔 눈 깜빡
setInterval(()=>{if(!tutOn||KAR.cur==='talk')return;const prev=KAR.mood;if(prev==='happy'||prev==='wave')return;karDraw('blink');setTimeout(()=>{if(KAR.cur==='blink')karDraw(prev)},130)},2600+Math.random()*1200);
karDraw('idle');
