function karDraw(ex){const cv=$v('vKarly');if(!cv)return;const g2=cv.getContext('2d'),R=KAR.ex[ex]||KAR.ex.idle;g2.clearRect(0,0,32,32);
 for(let y=0;y<32;y++){const r=R[y];for(let x=0;x<32;x++){const c=KAR.pal[r[x]];if(c){g2.fillStyle=c;g2.fillRect(x,y,1,1)}}}KAR.cur=ex}
// 말하는 동안 입을 뻐끔, 끝나면 단계별 표정
function karlySay(st,ms){clearInterval(KAR.tm);const mood=st.k||'idle',end=performance.now()+ms;let o=false;
 KAR.tm=setInterval(()=>{if(!tutOn){clearInterval(KAR.tm);return}if(performance.now()>=end){clearInterval(KAR.tm);karDraw(mood);KAR.mood=mood;return}o=!o;karDraw(o?'talk':(mood==='wow'?'wow':'idle'))},95);
 const k=$v('vtcard').querySelector('.vkar');if(k){k.classList.remove('hop');void k.offsetWidth;k.classList.add('hop')}}
// 가끔 눈 깜빡
setInterval(()=>{if(!tutOn||KAR.cur==='talk')return;const prev=KAR.mood;if(prev==='happy')return;karDraw('blink');setTimeout(()=>{if(KAR.cur==='blink')karDraw(prev)},130)},2600+Math.random()*1200);
karDraw('idle');
