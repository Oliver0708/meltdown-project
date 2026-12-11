// 터미널 색(지금 강조색) 가져오기
function karCol(){const el=document.querySelector('#vtx h4');let s=el?getComputedStyle(el).color:'';if(!s||!tutOn)s=getComputedStyle(document.documentElement).getPropertyValue('--acc')||'';const m=s.match(/\d+(\.\d+)?/g);return m&&m.length>=3?m.slice(0,3).map(Number):[125,255,154]}
function karPaint(cv,fr,bg){if(!cv)return;const g2=cv.getContext('2d'),R=KAR.fr[fr]||KAR.fr.stand,A=karCol(),C=v=>`rgb(${A.map(a=>Math.round(Math.min(255,a*v+(255-a)*Math.max(0,v-.9)*4))).join(',')})`;
 g2.clearRect(0,0,KAR.w,KAR.h);if(bg){g2.fillStyle=C(.1);g2.fillRect(0,0,KAR.w,KAR.h)}for(let y=0;y<KAR.h;y++){const r=R[y];for(let x=0;x<KAR.w;x++){const v=KAR.lv[r[x]];if(v!=null){g2.fillStyle=C(v);g2.fillRect(x,y,1,1)}}}}
// ── 튜토리얼 카드 속 칼리
const KMAP={idle:'stand',blink:'blink',talk:'talk',happy:'happy',wow:'wow',wave:'happy'};
function karDraw(ex){karPaint($v('vKarly'),KMAP[ex]||ex,true);KAR.cur=ex}
function karlySay(st,ms){clearInterval(KAR.tm);const mood=st.k||'idle',end=performance.now()+ms;let o=false;
 KAR.tm=setInterval(()=>{if(!tutOn){clearInterval(KAR.tm);return}if(performance.now()>=end){clearInterval(KAR.tm);karDraw(mood);KAR.mood=mood;return}o=!o;karDraw(o?'talk':(mood==='wow'?'wow':'idle'))},95);
 const k=$v('vtcard').querySelector('.vkar');if(k){k.classList.remove('hop');void k.offsetWidth;k.classList.add('hop')}}
setInterval(()=>{if(!tutOn||KAR.cur==='talk')return;const prev=KAR.mood;if(prev==='happy'||prev==='wave')return;karDraw('blink');setTimeout(()=>{if(KAR.cur==='blink')karDraw(prev)},130)},2600+Math.random()*1200);
karDraw('idle');

// ── 이스터에그: 화면을 뽈뽈뽈 돌아다니는 칼리 (집어서 옮길 수 있음)
const PET={on:LS.get('pet')!=='0',el:null,cv:null,bub:null,x:0,y:0,vy:0,dir:1,mode:'off',t:0,ft:0,fr:'stand',life:0,act:0,next:performance.now()/1000+30+Math.random()*25,drag:null,lastPaint:0,floor:null};
let PS=3,PW=48,PH=54;const petScale=()=>{PS=innerWidth>760?4:3;PW=16*PS;PH=18*PS;if(PET.el){PET.el.style.width=PW+'px';PET.el.style.height=PH+'px';PET.cv.style.width=PW+'px';PET.cv.style.height=PH+'px';PET.bub.style.bottom=(PH+4)+'px'}};
function petTaskbar(){if(!WP.on)return 0;const d=(screen.height||0)-(screen.availHeight||0);return d>8&&d<200?d:48}
function petFloors(){const W_=innerWidth,H_=innerHeight-petTaskbar(),out=[{l:-40,r:W_+40,y:H_-2,scr:1}];
 ['.vtr','.vtab','.vpanel','.vbrand'].forEach(sel=>document.querySelectorAll(sel).forEach(e=>{const r=e.getBoundingClientRect();if(r.width<60||r.height<10)return;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||+cs.opacity<.5||cs.display==='none')return;if(r.top<PH+4)return;out.push({l:r.left+4,r:r.right-4,y:r.top})}));return out}
function petFloorAt(x,y){let best=null;for(const f of petFloors())if(x>=f.l&&x<=f.r&&f.y>=y-3&&(!best||f.y<best.y))best=f;return best||{l:-40,r:innerWidth+40,y:innerHeight-petTaskbar()-2,scr:1}}
function petSay(t,ms){if(!PET.bub)return;PET.bub.textContent=t;PET.bub.classList.add('on');clearTimeout(PET.bt);PET.bt=setTimeout(()=>PET.bub.classList.remove('on'),ms||1600)}
function petMake(){if(PET.el)return;const d=document.createElement('div');d.id='karPet';d.innerHTML=`<span class="kpb"></span><canvas width="16" height="18"></canvas>`;document.body.appendChild(d);PET.el=d;PET.cv=d.querySelector('canvas');PET.bub=d.querySelector('.kpb');
 d.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{d.setPointerCapture(e.pointerId)}catch(_){}PET.drag={sx:e.clientX,sy:e.clientY,ox:PET.x-e.clientX,oy:PET.y-e.clientY,t:performance.now(),moved:false};PET.mode='held';PET.fr='held';petSay(['앗!','으앗','냐앗!'][Math.random()*3|0],900);snd&&snd('key')});
 d.addEventListener('pointermove',e=>{if(!PET.drag)return;const dx=e.clientX-PET.drag.sx,dy=e.clientY-PET.drag.sy;if(Math.hypot(dx,dy)>6)PET.drag.moved=true;PET.x=e.clientX+PET.drag.ox;PET.y=Math.max(PH,e.clientY+PET.drag.oy)});
 const up=e=>{if(!PET.drag)return;const tap=!PET.drag.moved&&performance.now()-PET.drag.t<350;PET.drag=null;
  if(tap){PET.mode='hop';PET.vy=-210;petSay(['냥?','안녕하세요!','🐾','산책 중이에요','놀랐잖아요!'][Math.random()*5|0])}else{PET.mode='fall';PET.vy=0}};
 d.addEventListener('pointerup',up);d.addEventListener('pointercancel',up)}
function petSpawn(){if(!PET.on||(WP.on&&!WP.karly)||!introDone)return;petMake();petScale();PET.el.classList.add('on');PET.dir=Math.random()<.5?1:-1;PET.x=40+Math.random()*(innerWidth-80);PET.y=-PH;PET.vy=0;PET.mode='fall';PET.life=WP.on?70+Math.random()*80:25+Math.random()*25;PET.t=0;PET.act=1.5;petSay('🐾',1200)}
function petHide(){if(PET.el)PET.el.classList.remove('on');PET.mode='off';PET.next=performance.now()/1000+(WP.on?20+Math.random()*25:60+Math.random()*60)}
let petPrev=performance.now()/1000;
function petTick(){requestAnimationFrame(petTick);const now=performance.now()/1000,dt=Math.min(.05,now-petPrev);petPrev=now;
 if(PET.mode==='off'){if(PET.on&&(!WP.on||WP.karly)&&introDone&&!tutOn&&!document.hidden&&now>PET.next)petSpawn();return}
 if(tutOn||!PET.on){petHide();return}
 PET.t+=dt;const G_=900;let fr=PET.fr;
 // 배경화면: 음악에 반응 (쿵에 깜짝 점프 · 한동안 음악이 나오면 박자에 맞춰 춤)
 const mus=WP.on&&WP.live&&WP.musT>0;
 if(mus&&WP.beat!==PET.lb){PET.lb=WP.beat;PET.bn=(PET.bn||0)+1;const s=WP.beatS||0;
  if((PET.mode==='idle'||PET.mode==='walk'||PET.mode==='sit')&&s>1.05&&Math.random()<.3){PET.mode='hop';PET.vy=-230-130*Math.min(1,s-1);petSay(['쿵!','우왓!','두근!','♪'][Math.random()*4|0],700)}
  else if((PET.mode==='idle'||PET.mode==='sit')&&WP.musT>6&&Math.random()<.45){PET.mode='dance';PET.act=5+Math.random()*6;petSay(['♪','♫ 신나요!','이 노래 좋아요!','둠칫 둠칫'][Math.random()*4|0],1200)}
  else if(PET.mode==='dance'&&PET.bn%2===0)PET.dir*=-1}
 if(WP.on){if(mus)PET.wm=1;else if(PET.wm&&WP.quiet>3){PET.wm=0;if(PET.mode!=='held')petSay(['음악 끝났어요?','조용해졌네요…'][Math.random()*2|0],1300)}
  if(heat>.68&&!PET.hot){PET.hot=1;if(PET.mode!=='held')petSay(['🔥 뜨거워요!','노심이 너무 뜨거워요!'][Math.random()*2|0],1300)}else if(heat<.5)PET.hot=0}
 PET.bob=mus&&PET.mode!=='held'&&PET.mode!=='fall'&&PET.mode!=='hop'?Math.max(0,1-(now-WP.beat)/.22)*(PET.mode==='dance'?6:2)*(PS/4):0;
 if(PET.mode==='held'){fr='held';if(PET.el)PET.el.style.setProperty('--sw',(Math.sin(now*9)*6).toFixed(1)+'deg')}
 else{if(PET.el)PET.el.style.setProperty('--sw','0deg')}
 if(PET.mode==='fall'||PET.mode==='hop'){PET.vy+=G_*dt;const ny=PET.y+PET.vy*dt,f=petFloorAt(PET.x,PET.y);if(PET.vy>0&&ny>=f.y){PET.y=f.y;PET.floor=f;if(PET.mode==='fall'&&PET.vy>380){PET.vy=-PET.vy*.25;petSay(['콩!','착지!'][Math.random()*2|0],900)}else{PET.vy=0;PET.mode='idle';PET.act=.6+Math.random()}}else PET.y=ny;fr=PET.vy<0?'happy':'held'}
 else if(PET.mode==='walk'||PET.mode==='exit'){const sp=PET.mode==='exit'?42:30;PET.x+=PET.dir*sp*dt;fr=Math.floor(PET.t*6)%2?'walk1':'walk2';const f=PET.floor||petFloorAt(PET.x,PET.y);
   if(PET.mode==='exit'){if(PET.x<-PW||PET.x>innerWidth+PW){petHide();return}if(!f.scr&&(PET.x<f.l||PET.x>f.r)){PET.mode='fall';PET.vy=0}}
   else{if(PET.x<f.l+8||PET.x>f.r-8){if(f.scr||Math.random()<.65){PET.dir=PET.x<f.l+8?1:-1;PET.x=Math.max(f.l+9,Math.min(f.r-9,PET.x))}else{PET.mode='fall';PET.vy=0}}
    PET.act-=dt;if(PET.act<=0){const r=Math.random();if(r<.35){PET.mode='idle';PET.act=1+Math.random()*2}else if(r<.5){PET.mode='sit';PET.act=2.5+Math.random()*3}else if(r<.65){PET.dir*=-1;PET.act=1.5+Math.random()*3}else PET.act=1.5+Math.random()*3}}}
 else if(PET.mode==='dance'){fr=PET.bn%2?'happy':'wow';PET.act-=dt;if(PET.act<=0||!mus){PET.mode='idle';PET.act=1+Math.random()*2}}
 else if(PET.mode==='idle'||PET.mode==='sit'){fr=PET.mode==='sit'?'sit':(Math.sin(now*1.7)>.96?'blink':'stand');PET.act-=dt;if(PET.act<=0){PET.mode='walk';PET.act=2+Math.random()*3;if(Math.random()<.4)PET.dir*=-1}}
 if(PET.mode!=='held'&&PET.mode!=='exit'&&PET.t>PET.life&&(PET.mode==='walk'||PET.mode==='idle')){PET.mode='exit';PET.dir=PET.x<innerWidth/2?-1:1;petSay(['그럼 또 올게요!','안녕히 계세요~','🐾'][Math.random()*3|0],1400)}
 if(PET.mode==='walk'&&PET.floor){const f=petFloorAt(PET.x,PET.y);if(f.y>PET.y+3){PET.mode='fall';PET.vy=0}}
 PET.fr=fr;if(fr!==PET.pf||now-PET.lastPaint>.5){karPaint(PET.cv,fr,false);PET.pf=fr;PET.lastPaint=now}
 PET.el.style.transform=`translate(${(PET.x-PW/2).toFixed(1)}px,${(PET.y-PH-(PET.bob||0)).toFixed(1)}px)`;PET.cv.style.transform=PET.dir<0?'scaleX(-1)':''}
requestAnimationFrame(petTick);
addEventListener('resize',()=>{petScale();if(PET.mode!=='off'&&PET.mode!=='held'){PET.mode='fall';PET.vy=0;PET.x=Math.min(innerWidth-20,PET.x)}});
$v('vPet').classList.toggle('on',PET.on);$v('vPet').addEventListener('click',()=>{PET.on=!PET.on;$v('vPet').classList.toggle('on',PET.on);LS.set('pet',PET.on?'1':'0');if(!PET.on)petHide()});
$v('vPetNow').addEventListener('click',()=>{try{vSheet(null)}catch(e){}PET.on=true;LS.set('pet','1');$v('vPet').classList.add('on');setTimeout(()=>{if(PET.mode==='off')petSpawn()},350)});
