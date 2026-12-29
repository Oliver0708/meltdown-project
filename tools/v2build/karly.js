// 터미널 색(지금 강조색) 가져오기
function karCol(){const el=document.querySelector('#vtx h4');let s=el?getComputedStyle(el).color:'';if(!s||!tutOn)s=getComputedStyle(document.documentElement).getPropertyValue('--acc')||'';const m=s.match(/\d+(\.\d+)?/g);return m&&m.length>=3?m.slice(0,3).map(Number):[125,255,154]}
function karPaint(cv,fr,bg,col,SP){if(!cv)return;SP=SP||KAR;const g2=cv.getContext('2d'),R=SP.fr[fr]||SP.fr.stand,A=col||karCol(),C=v=>`rgb(${A.map(a=>Math.round(Math.min(255,a*v+(255-a)*Math.max(0,v-.9)*4))).join(',')})`;
 g2.clearRect(0,0,SP.w,SP.h);if(bg){g2.fillStyle=C(.1);g2.fillRect(0,0,SP.w,SP.h)}for(let y=0;y<SP.h;y++){const r=R[y];for(let x=0;x<SP.w;x++){const v=SP.lv[r[x]];if(v!=null){g2.fillStyle=C(v);g2.fillRect(x,y,1,1)}}}}
// ── 튜토리얼 카드 속 칼리
const KMAP={idle:'stand',blink:'blink',talk:'talk',happy:'happy',wow:'wow',wave:'happy'};
function karDraw(ex){karPaint($v('vKarly'),KMAP[ex]||ex,true);KAR.cur=ex}
function karlySay(st,ms){clearInterval(KAR.tm);try{karVoice('가'.repeat(Math.max(2,Math.min(14,(ms-60)/11|0)))+(st&&st.k==='wow'?'!':''),true)}catch(e){}const mood=st.k||'idle',end=performance.now()+ms;let o=false;
 KAR.tm=setInterval(()=>{if(!tutOn){clearInterval(KAR.tm);return}if(performance.now()>=end){clearInterval(KAR.tm);karDraw(mood);KAR.mood=mood;return}o=!o;karDraw(o?'talk':(mood==='wow'?'wow':'idle'))},95);
 const k=$v('vtcard').querySelector('.vkar');if(k){k.classList.remove('hop');void k.offsetWidth;k.classList.add('hop')}}
setInterval(()=>{if(!tutOn||KAR.cur==='talk')return;const prev=KAR.mood;if(prev==='happy'||prev==='wave')return;karDraw('blink');setTimeout(()=>{if(KAR.cur==='blink')karDraw(prev)},130)},2600+Math.random()*1200);
karDraw('idle');

// ── 이스터에그: 화면을 뽈뽈뽈 돌아다니는 칼리 (집어서 옮길 수 있음)
const PET={on:LS.get('pet')!=='0',el:null,cv:null,bub:null,x:0,y:0,vy:0,dir:1,mode:'off',t:0,ft:0,fr:'stand',life:0,act:0,next:performance.now()/1000+((window.MD_WP||/[?&]wallpaper\b/.test(location.search))?8+Math.random()*6:30+Math.random()*25),drag:null,lastPaint:0,floor:null};
let PS=3,PW=48,PH=54;const petScale=()=>{PS=innerWidth>760?4:3;PW=16*PS;PH=18*PS;if(PET.el){PET.el.style.width=PW+'px';PET.el.style.height=PH+'px';PET.cv.style.width=PW+'px';PET.cv.style.height=PH+'px';PET.bub.style.bottom=(PH+4)+'px'}};
function petTaskbar(){if(!WP.on)return 0;const d=(screen.height||0)-(screen.availHeight||0);return d>8&&d<200?d:48}
function petFloors(){const W_=innerWidth,H_=innerHeight-petTaskbar(),out=[{l:-40,r:W_+40,y:H_-2,scr:1}];
 {const ck=document.getElementById('wpHud');if(ck&&ck.classList.contains('on')){const r=ck.getBoundingClientRect();if(r.top>PH+4)out.push({l:r.left+6,r:r.right-6,y:r.top,clock:1})}}
 if(window.__wpCity)return out;
 ['.vtr','.vtab','.vpanel','.vbrand'].forEach(sel=>document.querySelectorAll(sel).forEach(e=>{const r=e.getBoundingClientRect();if(r.width<60||r.height<10)return;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||+cs.opacity<.5||cs.display==='none')return;if(r.top<PH+4)return;out.push({l:r.left+4,r:r.right-4,y:r.top})}));
 const G=SV2.geo;if(WP.on&&G&&G.R>40){const r=G.R*1.33,cx=G.cx,cy=G.cy,s=Math.SQRT1_2;
  out.push({l:cx-G.R*.36,r:cx+G.R*.36,y:cy-r,core:1},{l:cx-r*s-G.R*.16,r:cx-r*s+G.R*.16,y:cy-r*s,core:1},{l:cx+r*s-G.R*.16,r:cx+r*s+G.R*.16,y:cy-r*s,core:1},
   {l:cx-r*.93-G.R*.12,r:cx-r*.93+G.R*.12,y:cy+r*.32,core:1},{l:cx+r*.93-G.R*.12,r:cx+r*.93+G.R*.12,y:cy+r*.32,core:1})}
 return out}
// 점프 계획: 닿을 수 있는 다른 발판을 골라 포물선으로 뛰어감
function petJump(){const fl=petFloors().filter(f=>f.y>PH+10),cur=PET.floor,c=fl.filter(f=>!(cur&&Math.abs(f.y-cur.y)<4&&Math.abs(f.l-cur.l)<4)&&PET.y-f.y<420&&Math.min(Math.abs(f.l-PET.x),Math.abs(f.r-PET.x))<650&&f.r-f.l>30);
 if(!c.length)return false;const ck=c.find(f=>f.clock),f=ck&&Math.random()<.5?ck:c[Math.random()*c.length|0],x1=f.l+15+Math.random()*Math.max(1,f.r-f.l-30),y0=PET.y,y1=f.y,G_=900,h=Math.max(0,y0-y1)+45+Math.random()*40;
 const vy=-Math.sqrt(2*G_*h),tu=-vy/G_,td=Math.sqrt(2*Math.max(1,y1-(y0-h))/G_),vx=(x1-PET.x)/(tu+td);if(Math.abs(vx)>700)return false;
 PET.mode='hop';PET.vy=vy;PET.vx=vx;PET.dir=vx<0?-1:1;if(Math.random()<.35)petSay(['영차!','점프!','야호~','폴짝!'][Math.random()*4|0],800);return true}
function petFloorAt(x,y){let best=null;for(const f of petFloors())if(x>=f.l&&x<=f.r&&f.y>=y-3&&(!best||f.y<best.y))best=f;return best||{l:-40,r:innerWidth+40,y:innerHeight-petTaskbar()-2,scr:1}}
function petSay(t,ms,quiet=false){if(!PET.bub)return;if(!quiet)try{karVoice(t)}catch(e){}PET.bub.textContent=t;PET.bub.classList.add('on');clearTimeout(PET.bt);PET.bt=setTimeout(()=>PET.bub.classList.remove('on'),ms||1600)}
function petMake(){if(PET.el)return;const d=document.createElement('div');d.id='karPet';d.innerHTML=`<span class="kpb"></span><canvas width="16" height="18"></canvas>`;document.body.appendChild(d);PET.el=d;PET.cv=d.querySelector('canvas');PET.bub=d.querySelector('.kpb');
 d.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;e.preventDefault();e.stopPropagation();if(PET.drag)return;try{d.setPointerCapture(e.pointerId)}catch(_){}PET.drag={id:e.pointerId,type:e.pointerType,sx:e.clientX,sy:e.clientY,ox:PET.x-e.clientX,oy:PET.y-e.clientY,t:performance.now(),moved:false,cuddle:false};PET.mode='held';PET.fr='stand';snd&&snd('key')});
 const mv=e=>{if(!PET.drag||PET.drag.id!==e.pointerId)return;const drag=PET.drag,was=drag.moved;if(petDragIntent(drag,e.clientX,e.clientY,performance.now())!=='drag')return;if(!was)petSay(['앗!','으앗','냐앗!'][Math.random()*3|0],900);PET.x=Math.max(-PW*.3,Math.min(innerWidth+PW*.3,e.clientX+PET.drag.ox));PET.y=Math.max(PH,Math.min(innerHeight,e.clientY+PET.drag.oy));
  const tt=performance.now();(PET.drag.tr=PET.drag.tr||[]).push([PET.x,PET.y,tt]);while(PET.drag.tr.length>2&&tt-PET.drag.tr[0][2]>110)PET.drag.tr.shift();
  // 프레임을 기다리지 않고 바로 옮김 → 빨리 끌어도 끊기지 않음
  PET.el.style.transform=`translate(${(PET.x-PW/2).toFixed(1)}px,${(PET.y-PH).toFixed(1)}px)`};
 addEventListener('pointermove',mv,{passive:true});
 const up=e=>{if(!PET.drag||PET.drag.id!==e.pointerId)return;const d=PET.drag,cancel=e.type==='pointercancel'||e.type==='lostpointercapture',tap=!cancel&&!d.moved&&performance.now()-d.t<350;if(!cancel)petTouchCuddle(d,performance.now());PET.drag=null;
  const tr=cancel?[]:PET.lastTr||[];
  if(petTouchRelease(d,cancel))return;
  if(tap){PET.mode='hop';PET.vy=-210;PET.vx=0;const now=performance.now()/1000;PET3.taps=now-PET3.lastTap<2?PET3.taps+1:1;PET3.lastTap=now;if(PET3.taps===3&&!WP.on){petSay(KL('간지러워요!','That tickles!'),1300,typeof isPlaying==='function'&&isPlaying());PET3.taps=0}else petSay(['냥?','안녕하세요!','🐾','산책 중이에요','놀랐잖아요!'][Math.random()*5|0])}
  else{let vx=0,vy=0;if(tr.length>=2){const a=tr[0],b=tr[tr.length-1],dt_=Math.max(.016,(b[2]-a[2])/1000);if(performance.now()-b[2]<90){vx=(b[0]-a[0])/dt_;vy=(b[1]-a[1])/dt_}}
   const sp=Math.hypot(vx,vy),k=sp>1600?1600/sp:1;PET.vx=vx*k;PET.vy=vy*k;PET.mode='fall';if(sp>700)petSay(['으아아앗!','날아간다~!','우와앗!'][Math.random()*3|0],900)}};
 const up0=up;const upW=e=>{if(PET.drag&&PET.drag.id===e.pointerId){PET.lastTr=PET.drag.tr;up0(e)}};
 addEventListener('pointerup',upW);addEventListener('pointercancel',upW);d.addEventListener('lostpointercapture',upW);addEventListener('blur',()=>{if(PET.drag)upW({pointerId:PET.drag.id,type:'pointercancel'})})}
function petSpawn(){if(!PET.on||(WP.on&&!WP.karly)||!introDone)return;petMake();petScale();PET.el.classList.add('on');PET.dir=Math.random()<.5?1:-1;PET.x=40+Math.random()*(innerWidth-80);PET.y=-PH;PET.vy=0;PET.mode='fall';PET.life=WP.on?(70+Math.random()*80)*(PET.freq<1?1.5:1):25+Math.random()*25;PET.t=0;PET.act=1.5;petSay(WP.on?petGreet():'🐾',1600)}
// ── 배경화면 칼리: 시간 인사 · 정각 알림 · 잠 · 도시 반응
const KL=(ko,en)=>window.MD_LANG==='ko'?ko:(window.mdX||String)(en),KR=a=>a[Math.random()*a.length|0];
function petGreet(){const h=new Date().getHours();if(Math.random()<.35)return '🐾';return h<5?KL('늦었어요… 일찍 자요','It\'s late… get some sleep'):h<11?KL('좋은 아침이에요!','Good morning!'):h<14?KL('점심은 먹었어요?','Had lunch yet?'):h<18?KL('오후도 힘내요!','Hang in there!'):h<23?KL('오늘도 수고했어요','Good work today'):KL('밤이 깊었네요','It\'s getting late')}
function petChime(h){const t=KL(h+'시예요!',(h%12||12)+(h<12?' AM':' PM')+'!');if(PET.mode==='off'){if(WP.karly&&PET.on){PET.next=0;setTimeout(()=>petSay('⏰ '+t,2200),900)}}else{petSay('⏰ '+t,2200);if(PET.mode==='sleep'){PET.mode='idle';PET.act=1}else if(PET.mode==='walk'||PET.mode==='idle'){PET.mode='hop';PET.vy=-200;PET.vx=0}}}
window.petChime=petChime;
function petMood(){if(!WP.on||PET.mode==='off'||PET.mode==='held')return;const lit=document.body.classList.contains('wpcity-lit');if(window.__wpCity&&PET.lit!==undefined&&lit!==PET.lit)petSay(lit?KR([KL('불이 들어왔어요!','Lights on!'),KL('도시가 깨어났어요','The city woke up'),'💡']):KR([KL('다시 비가 와요…','Raining again…'),'☔']),1500);PET.lit=lit}
setInterval(petMood,500);
function petHide(){petCReset();if(PET.drag){const id=PET.drag.id;PET.drag=null;PET.lastTr=null;try{PET.el?.releasePointerCapture(id)}catch(_){}}PET.el?.classList.remove('k-petting');if(PET.el)PET.el.classList.remove('on');PET.mode='off';PET.next=performance.now()/1000+(WP.on?(20+Math.random()*25)*(PET.freq||1):60+Math.random()*60)}
let petPrev=performance.now()/1000;
function petTick(){requestAnimationFrame(petTick);const now=performance.now()/1000,dt=Math.min(.05,now-petPrev);petPrev=now;
 const labOn=document.body.classList.contains('lab-on');
 if(PET.mode==='off'){if(PET.on&&(!WP.on||WP.karly)&&introDone&&!tutOn&&!labOn&&!document.hidden&&now>PET.next)petSpawn();return}
 if(tutOn||!PET.on||labOn){petHide();return}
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
 if(PET.mode==='held'){const d=PET.drag;petTouchCuddle(d,performance.now());fr=d?.cuddle?'happy':d&&!d.moved?'stand':'held';if(PET.el)PET.el.style.setProperty('--sw',d?.cuddle||d&&!d.moved?'0deg':(Math.sin(now*9)*6).toFixed(1)+'deg')}
 else{if(PET.el)PET.el.style.setProperty('--sw','0deg')}
 if(PET.mode==='fall'||PET.mode==='hop'){PET.vy+=G_*dt;if(PET.vx){PET.x+=PET.vx*dt;if(PET.x<PW/2||PET.x>innerWidth-PW/2){PET.x=Math.max(PW/2,Math.min(innerWidth-PW/2,PET.x));PET.vx*=-.5}PET.vx*=Math.pow(.995,dt*60)}const ny=PET.y+PET.vy*dt,f=petFloorAt(PET.x,PET.y);if(PET.vy>0&&ny>=f.y){PET.y=f.y;PET.floor=f;if(PET.mode==='fall'&&PET.vy>380){PET.vy=-PET.vy*.25;PET.vx=(PET.vx||0)*.4;if(!PETC.tumble)petSay(['콩!','착지!'][Math.random()*2|0],900)}else{PET.vy=0;PET.vx=0;PET.mode='idle';PET.act=.6+Math.random()}}else PET.y=ny;fr=PET.vy<0?'happy':'held'}
 else if(PET.mode==='walk'||PET.mode==='exit'){const sp=PET.mode==='exit'?42:30;PET.x+=PET.dir*sp*dt;fr=Math.floor(PET.t*6)%2?'walk1':'walk2';const f=PET.floor||petFloorAt(PET.x,PET.y);
   if(PET.mode==='exit'){if(PET.x<-PW||PET.x>innerWidth+PW){petHide();return}if(!f.scr&&(PET.x<f.l||PET.x>f.r)){PET.mode='fall';PET.vy=0}}
   else{if(PET.x<f.l+8||PET.x>f.r-8){if(f.scr||Math.random()<.65){PET.dir=PET.x<f.l+8?1:-1;PET.x=Math.max(f.l+9,Math.min(f.r-9,PET.x))}else{PET.mode='fall';PET.vy=0}}
    PET.act-=dt;if(PET.act<=0){const r=Math.random();if(Math.random()<(WP.on?.45:.2)&&petJump()){PET.act=1}else if(r<.35){PET.mode='idle';PET.act=1+Math.random()*2}else if(r<.5||(f.clock&&r<.75)){PET.mode='sit';PET.act=(f.clock?5:2.5)+Math.random()*3;PET.ckSaid=0;if(window.__wpCity&&!document.body.classList.contains('wpcity-lit')&&Math.random()<.3)petSay(KR([KL('비 오네요','It\'s raining'),'☔',KL('우산 가져올걸…','Should\'ve brought an umbrella…')]),1400)}else if(r<.65){PET.dir*=-1;PET.act=1.5+Math.random()*3}else PET.act=1.5+Math.random()*3}}}
 else if(PET.mode==='dance'){fr=PET.bn%2?'happy':'wow';PET.act-=dt;if(PET.act<=0||!mus){PET.mode='idle';PET.act=1+Math.random()*2}}
 else if(PET.mode==='sleep'){fr='sit';if(PET.t>PET.life){PET.mode='idle';PET.act=1;petSay(KL('잘 잤다~','That was a nice nap'),1300)}if(now-(PET.zz||0)>3.2){PET.zz=now;petSay(KR(['z','zZ','Zzz…']),1500)}if(mus){PET.mode='hop';PET.vy=-240;PET.vx=0;petSay(KL('앗, 음악!','Oh, music!'),1000)}}
 else if(PET.mode==='idle'||PET.mode==='sit'){fr=PET.mode==='sit'?'sit':(Math.sin(now*1.7)>.96?'blink':'stand');PET.act-=dt;
  if(PET.mode==='sit'&&WP.on&&!mus&&PET.act>0&&PET.act<.3&&(new Date().getHours()<5||WP.quiet>90)&&Math.random()<.5){PET.mode='sleep';PET.act=1e9;PET.life=Math.max(PET.life,PET.t+120);petSay(KL('졸려요…','Sleepy…'),1300)}
  if(PET.mode==='sit'&&PET.floor&&PET.floor.clock&&!PET.ckSaid){PET.ckSaid=1;PET.act+=4;const d=new Date();petSay('⏰ '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),1800)}
  if(PET.act<=0){if(!(PET.mode==='idle'&&Math.random()<(WP.on?.35:.12)&&petJump())){PET.mode='walk';PET.act=2+Math.random()*3;if(Math.random()<.4)PET.dir*=-1}}}
 if(PET.mode!=='held'&&PET.mode!=='exit'&&PET.t>PET.life&&(PET.mode==='walk'||PET.mode==='idle')){PET.mode='exit';PET.dir=PET.x<innerWidth/2?-1:1;petSay(['그럼 또 올게요!','안녕히 계세요~','🐾'][Math.random()*3|0],1400)}
 if(PET.mode==='walk'&&PET.floor){const f=petFloorAt(PET.x,PET.y);if(f.y>PET.y+3){PET.mode='fall';PET.vy=0}}
 if(!WP.on)fr=pet3Update(now,fr);
 PET.fr=fr;if(fr!==PET.pf||now-PET.lastPaint>.5){karPaint(PET.cv,fr,false);PET.pf=fr;PET.lastPaint=now}
 PET.el.style.transform=`translate(${(PET.x-PW/2).toFixed(1)}px,${(PET.y-PH-(PET.bob||0)).toFixed(1)}px)`;PET.cv.style.transform=PET.dir<0?'scaleX(-1)':''}
requestAnimationFrame(petTick);
addEventListener('resize',()=>{petScale();if(PET.mode!=='off'&&PET.mode!=='held'){PET.mode='fall';PET.vy=0;PET.x=Math.min(innerWidth-20,PET.x)}});
$v('vPet').classList.toggle('on',PET.on);$v('vPet').addEventListener('click',()=>{PET.on=!PET.on;$v('vPet').classList.toggle('on',PET.on);LS.set('pet',PET.on?'1':'0');if(!PET.on)petHide()});
$v('vPetNow').addEventListener('click',()=>{try{vSheet(null)}catch(e){}PET.on=true;LS.set('pet','1');$v('vPet').classList.add('on');setTimeout(()=>{if(PET.mode==='off')petSpawn()},350)});

// ---------- 3.0 Karly: a responsive workshop companion (normal game only) ----------
const PET3={pending:null,nextTalk:0,look:null,lastLook:0,beatAt:-10,beatHigh:false,lastTap:0,taps:0};
const PET3_RM=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
function pet3Ready(){return PET.on&&!WP.on&&introDone&&!tutOn&&!document.hidden&&!document.body.classList.contains('lab-on')}
function pet3Ground(){return ['idle','walk','sit'].includes(PET.mode)&&!PET.drag}
function pet3Motion(){return !PET3_RM?.matches&&!window.mdFx?.calm?.()}
function pet3Words(kind){
 const W={run:[['좋아, 같이 달려요!','Let’s go!'],['한 곡 시작!','Show time!']],stop:[['잠깐 쉬어요~','Time for a breather.'],['수고했어요!','Nice work!']],
  edit:[['오늘은 어떤 곡을 만들어요?','What are we making today?'],['작곡 시간이다!','Studio time!']],play:[['연주해 봐요!','Let’s play!'],['나도 박자 탈래요!','I want to dance too!']],
  mix:[['이번엔 무슨 소리가 날까요?','Wonder how this one sounds?'],['오, 새로운 소리!','Ooh, new sounds!']],export:[['이 곡, 기대돼요!','Can’t wait to hear it!'],['멋진 작업이에요!','Lovely work!']]};
 const q=W[kind];if(!q)return null;const pair=KR(q);return KL(pair[0],pair[1]);
}
function pet3Action(kind,x,now=performance.now()/1000){
 if(!pet3Ready()||now<PET3.nextTalk||PET.drag||(PET.mode==='exit'||PETC.cling||PETC.tumble||PETC.watch))return false;
 const words=pet3Words(kind);if(!words)return false;
 // Only RUN may bring a sleeping/off-screen pet into view; other controls don't summon it.
 if(PET.mode==='off'&&kind!=='run')return false;
 PET3.nextTalk=now+7;PET3.pending={kind,words,x,until:now+7};
 if(PET.mode==='off')PET.next=Math.min(PET.next,now+1.3);
 return true;
}
function pet3Update(now,fr){
 const cursorFace=petCUpdate(now,fr);if(cursorFace!==null)return cursorFace;
 if(!pet3Ready()){PET3.pending=null;PET3.beatHigh=false;PET3.beatAt=-10;return fr}
 if(PET3.pending&&PET3.pending.until<now)PET3.pending=null;
 if(PET3.pending&&pet3Ground()){
  const {kind,words,x}=PET3.pending;PET3.pending=null;
  if(Number.isFinite(x))PET.dir=x<PET.x?-1:1;
  PET.mode='idle';PET.act=Math.max(PET.act,1.25);PET.expression={face:kind==='mix'?'wow':'happy',until:now+1.15};
  petSay(words,1850,true); // no companion voice on top of the user's track
 }
 const playing=typeof isPlaying==='function'&&isPlaying();const motion=pet3Motion();const high=playing&&typeof kick==='number'&&kick>.55;
 if(high&&!PET3.beatHigh&&now-PET3.beatAt>.26)PET3.beatAt=now;
 PET3.beatHigh=high;if(!playing)PET3.beatAt=-10;
 const age=now-PET3.beatAt;
 if(pet3Ground()&&motion&&age>=0&&age<.24){
  PET.bob=Math.sin(Math.PI*age/.24)*(PET.mode==='sit'?2:4)*(PS/4);
  if(PET.mode==='idle'&&age<.13&&fr==='stand')fr='happy';
 }
 // Look toward a nearby pointer when resting; never follow touches or trap clicks.
 if(motion&&PET.mode==='idle'&&!PET.expression&&PET3.look&&now-PET3.look.at<1&&now-PET3.lastLook>.45){
  const dx=PET3.look.x-PET.x,dy=PET3.look.y-(PET.y-PH/2);if(Math.abs(dx)>22&&Math.hypot(dx,dy)<190){PET.dir=dx<0?-1:1;PET3.lastLook=now}
 }
 if(PET.expression){if(PET.expression.until<=now||!pet3Ground())PET.expression=null;else fr=PET.expression.face}
 return fr;
}
// Clicks are observed after the existing app handlers; don't alter any control or sound logic.
document.addEventListener('click',e=>{
 const b=e.target?.closest?.('button');if(!b||b.disabled||!pet3Ready())return;
 const r=b.getBoundingClientRect(),x=r.left+r.width/2;
 if(b.id==='go')requestAnimationFrame(()=>pet3Action(typeof isPlaying==='function'&&isPlaying()?'run':'stop',x));
 else if(b.id==='rnd')pet3Action('mix',x);
 else if(b.id==='vExp')pet3Action('export',x);
 else if(b.closest('#vSeg1,#vSeg2')&&['edit','play'].includes(b.dataset.t))pet3Action(b.dataset.t,x);
},{passive:true});

// ---------- 3.0 cursor mischief: observe the mouse, not the user's clicks ----------
const PETC={cursor:null,watch:null,cling:null,tumble:null,grumble:null,next:0,attempts:0};
const petCClamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
function petCSample(prev,x,y,now,blocked=false){
 if(!prev||now-prev.at>.35||now<=prev.at)return {x,y,at:now,vx:0,vy:0,speed:0,fast:0,turns:0,turnAt:0,blocked,strong:false};
 const dt=Math.max(.012,now-prev.at),vx=(x-prev.x)/dt,vy=(y-prev.y)/dt,speed=Math.hypot(vx,vy);
 const dot=vx*prev.vx+vy*prev.vy;const reversed=speed>420&&prev.speed>420&&dot<-.45*speed*prev.speed;
 const turns=(now-prev.turnAt<.46?prev.turns:0)+(reversed?1:0),turnAt=reversed?now:prev.turnAt;
 const fast=speed>1050?prev.fast+1:0;
 const strong=speed>1800||(speed>1050&&fast>=2)||(turns>=2&&speed>420);
 return {x,y,at:now,vx,vy,speed,fast,turns,turnAt,blocked,strong};
}
function petCClass(name,on){PET.el?.classList.toggle(name,on)}
function petCReset(now=performance.now()/1000,clearCursor=true){
 const busy=PETC.cling||PETC.tumble||PET.mode==='cling'||PET.mode==='tumble';
 PETC.watch=PETC.cling=PETC.tumble=PETC.grumble=null;if(clearCursor)PETC.cursor=null;
 if(!busy)return;
 petCClass('k-cling',false);petCClass('k-tumble',false);
 if(busy&&!PET.drag&&PET.mode!=='off'){
  PET.floor=petFloorAt(PET.x,PET.y);PET.y=petCClamp(PET.floor.y,PH,innerHeight);PET.vx=PET.vy=0;PET.mode='idle';PET.act=1.5;PET.bob=0;
  PET.el?.style.setProperty('--sw','0deg');PETC.next=now+30;
 }
}
function petCStart(now,c){
 PETC.watch=null;PETC.cling={begin:now,startX:PET.x,startY:PET.y,latched:false,noticed:false};
 PET.mode='cling';PET.vx=PET.vy=0;PET.bob=0;PET.expression=null;PET.life=Math.max(PET.life||0,PET.t+16);
 petCClass('k-cling',true);petCClass('k-tumble',false);PETC.grumble=null;PET.dir=c.x<PET.x?-1:1;
 petSay(KL('잡았다!','Gotcha!'),1000,true);
}
function petCDrop(now,c,thrown){
 const grip=PETC.cling;if(!grip)return;PETC.cling=null;PETC.watch=null;PET.mode='fall';PET.bob=0;
 PET.vx=thrown?petCClamp((c?.vx||0)*.44,-500,500):0;PET.vy=thrown?Math.min(-100,Math.max(-280,(c?.vy||0)*.22-120)):-35;
 petCClass('k-cling',false);PETC.next=now+(thrown?38:28)+Math.random()*18;
 if(thrown){PETC.tumble={begin:now,land:0,sign:PET.vx<0?-1:1};PET.life=Math.max(PET.life||0,PET.t+9);petCClass('k-tumble',true);petSay(KL('으아앗!','Aaaah!'),700,true)}
 else petSay(KL('이제 내려갈래요…','I’m getting down…'),1000,true);
}
function petCUpdate(now,fr){
 const c=PETC.cursor;
 if(!pet3Ready()||!pet3Motion()||document.getElementById('vVeil')?.classList.contains('on')){petCReset(now,!pet3Ready());return null}
 if(PETC.tumble){
  const t=PETC.tumble;PET.bob=0;
  if(!t.land&&pet3Ground()){t.land=now;PET.mode='tumble';PET.vx=PET.vy=0;PET.act=1.6}
  if(!t.land){const deg=t.sign*Math.min(270,(now-t.begin)*520);PET.el?.style.setProperty('--sw',deg+'deg');return 'held'}
  const age=now-t.land;
  if(age<.48){PET.el?.style.setProperty('--sw',t.sign*78+'deg');return 'sit'}
  if(age<.82){const a=(age-.48)/.34;PET.el?.style.setProperty('--sw',(t.sign*78*(1-a)*(1-a)).toFixed(1)+'deg');return 'wow'}
  PETC.tumble=null;petCClass('k-tumble',false);PET.el?.style.setProperty('--sw','0deg');PET.mode='idle';PET.act=1.8;PET.expression={face:'wow',until:now+1.3};
  petSay(KR([KL('너무 세게 흔들었잖아요!','You shook me way too hard!'),KL('흥! 진짜 너무해요.','Hmph! That was mean.'),KL('다음엔 살살 흔들어요!','Be gentle next time!')]),2400,true);PETC.grumble={at:now+2.5,expires:now+5};return 'wow';
 }
 if(PETC.cling){
  const g=PETC.cling;if(!c){petCReset(now);return null}
  const fresh=now-c.at<.22;
  if(g.latched&&fresh&&c.strong){petCDrop(now,c,true);return 'held'}
  if(now-g.begin>9){petCDrop(now,c,false);return 'held'}
  const tx=petCClamp(c.x+8,PW*.32,innerWidth-PW*.32),ty=petCClamp(c.y+PH*.72,PH,innerHeight);
  const p=petCClamp((now-g.begin)/.28,0,1),ease=1-(1-p)**3;
  PET.x=g.startX+(tx-g.startX)*ease;PET.y=g.startY+(ty-g.startY)*ease-Math.sin(p*Math.PI)*18;PET.y=petCClamp(PET.y,PH,innerHeight);
  if(p>=1)g.latched=true;
  const wiggle=g.latched&&fresh?petCClamp(-c.vx/55,-16,16):0;PET.el?.style.setProperty('--sw',wiggle.toFixed(1)+'deg');
  if(g.latched&&fresh&&c.speed>135&&!g.noticed&&now-g.begin>.5){g.noticed=true;petSay(KL('앗, 잠깐만…!','Wait, wait…!'),1500,true)}
  return 'held';
 }
 if(PETC.grumble){const g=PETC.grumble;if(now>g.expires||PET.drag||PET3.pending)PETC.grumble=null;else if(now>=g.at&&pet3Ground()){PETC.grumble=null;PET.mode='walk';PET.act=1.3;PET.dir=c?(c.x<PET.x?1:-1):-PET.dir;petSay(KR([KL('…다음엔 더 꽉 잡을 거예요.','…Next time I’m holding on tighter.'),KL('쳇… 놀려먹을 생각만 하다니.','Tsk… always teasing me.'),KL('…그래도 또 놀 거예요.','…But I’ll play again.')]),1800,true);return 'wow'}}
 if(PETC.watch){
  if(!c||c.blocked||!pet3Ground()||Math.hypot(c.x-PET.x,c.y-(PET.y-PH*.55))>125||(now-c.at<.25&&c.speed>280)){
   PETC.watch=null;PETC.next=now+4;return null;
  }
  PET.dir=c.x<PET.x?-1:1;PET.mode='idle';PET.act=Math.max(PET.act,.6);
  if(now>=PETC.watch.until){petCStart(now,c);return 'held'}return 'wow';
 }
 if(!c||c.blocked||!pet3Ground()||PET.expression||PET3.pending||now<PETC.next)return null;
 const near=Math.hypot(c.x-PET.x,c.y-(PET.y-PH*.55))<95,slow=now-c.at>.2||c.speed<100;
 if(!near||!slow)return null;
 // First encounter is discoverable; subsequent encounters are occasional and have a cooldown.
 if(PETC.attempts++>0&&Math.random()>.42){PETC.next=now+8+Math.random()*7;return null}
 PETC.watch={until:now+.85+Math.random()*.55};PET.mode='idle';PET.act=Math.max(PET.act,1.6);PET.dir=c.x<PET.x?-1:1;return 'wow';
}
function petCMove(e){
 if(e.pointerType!=='mouse'||!pet3Ready()||PET.mode==='off')return;
 const now=performance.now()/1000,block=!!e.target?.closest?.('button,input,select,textarea,a,[role="button"],.vsheet');
 const c=petCSample(PETC.cursor,e.clientX,e.clientY,now,block);PETC.cursor=c;
 if(!PET3.look||now-PET3.look.at>.12)PET3.look={x:c.x,y:c.y,at:now};
}
document.addEventListener('pointermove',petCMove,{passive:true});
document.addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&!e.relatedTarget)petCReset()},{passive:true});
addEventListener('blur',()=>petCReset());
document.addEventListener('visibilitychange',()=>{if(document.hidden)petCReset()});

// A long stationary press is petting on PC and touch. Once chosen, the
// same pointer cannot turn into a drag until it is released.
const petHoldType=d=>!!d&&['touch','mouse','pen'].includes(d.type);
function petDragIntent(d,x,y,now){if(!d)return 'wait';if(d.cuddle||petTouchCuddle(d,now))return 'cuddle';if(d.moved)return 'drag';if(Math.hypot(x-d.sx,y-d.sy)>6){d.moved=true;return 'drag'}return 'wait'}
function petTouchCuddle(d,now){if(!petHoldType(d)||d.moved||d.cuddle||now-d.t<650||!pet3Ready())return false;d.cuddle=true;d.tr=[];PET.el?.classList.add('k-petting');petSay(KL('토닥토닥… 기분 좋아요!','Pat pat… that feels nice!'),1550,true);return true}
function petTouchRelease(d,cancel){if(d?.cuddle)PET.el?.classList.remove('k-petting');if(!d?.cuddle||d.moved||!petHoldType(d)||!pet3Ready())return false;const f=petFloorAt(PET.x,PET.y);PET.vx=PET.vy=0;if(f.y-PET.y<8){PET.floor=f;PET.y=f.y;PET.mode='sit';PET.act=2.5;PET.expression={face:'happy',until:performance.now()/1000+1.2}}else PET.mode='fall';if(!cancel)petSay(KL('헤헤, 또 쓰다듬어 줘요!','Hehe, more pats please!'),1600,true);return true}
