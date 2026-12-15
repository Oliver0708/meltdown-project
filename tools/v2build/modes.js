// ---------- 쉬움 · 전문가 모드: 처음 고르기 · 위쪽 모드 단추 · 쉬움 모드 길잡이(칼리) ----------
(function(){
 const B=document.body,KO=()=>window.MD_LANG==='ko',L=(k,e)=>KO()?k:(window.mdX||String)(e),isEasy=()=>B.classList.contains('easy');
 // ── 모드 구조: 어디서든 mdEasy()로 묻고, 바뀌면 'md-lvl' 이벤트. 화면 요소는 class md-pro(전문가만) / md-easy(쉬움만)
 window.mdEasy=isEasy;
 {let last=isEasy();new MutationObserver(()=>{const e=isEasy();if(e!==last){last=e;document.dispatchEvent(new CustomEvent('md-lvl',{detail:{easy:e}}))}}).observe(B,{attributes:true,attributeFilter:['class']})}
 const getLvl=()=>{try{return localStorage.getItem('meltdown-lvl')||'easy'}catch(e){return 'easy'}};
 // ── 위쪽 모드 단추: 지금 모드가 늘 보이고, 누르면 바로 바뀜
 const chip=document.createElement('button');chip.className='vbtn vmode-chip';chip.id='vModeChip';
 const help=document.getElementById('vHelp');if(help)help.parentNode.insertBefore(chip,help);
 function chipUI(){const e=isEasy();chip.innerHTML=e?`<i>●</i><b class="l">${L('쉬움 모드','Easy mode')}</b><b class="s">${L('쉬움','Easy')}</b>`:`<i>◆</i><b class="l">${L('전문가 모드','Expert mode')}</b><b class="s">${L('전문가','Expert')}</b>`;chip.classList.toggle('pro',!e);chip.title=L('눌러서 모드 바꾸기','Switch mode')}
 function apply(v,say){setLvl(v);if(v==='easy'&&typeof vt!=='undefined'&&vt==='make')try{vTab('listen',1)}catch(e){}chipUI();
  try{moveInd(document.getElementById('vSeg1'));moveInd(document.getElementById('vSeg2'))}catch(e){}
  if(say)try{petSay(v==='easy'?L('쉬움 모드! 세 가지만 하면 돼요','Easy mode! Just three steps'):L('전문가 모드! 다 보여 드릴게요','Expert mode! Everything unlocked'),1800)}catch(e){}EG.reset()}
 chip.addEventListener('click',()=>{apply(isEasy()?'pro':'easy',true);try{const s=document.getElementById('vSet');}catch(e){}});
 // 설정의 화면 난이도 단추를 눌러도 위 단추가 따라 바뀜
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#lvl button'))setTimeout(()=>{chipUI();if(isEasy()&&vt==='make')try{vTab('listen',1)}catch(_){}EG.reset()},0)});

 // ── 처음 들어왔을 때: 어떤 모드로 시작할지 고르기
 const pick=document.createElement('div');pick.id='vModePick';pick.hidden=true;
 pick.innerHTML=`<div class="vmp-card vwin"><div class="vtbar"><span><b>SETUP.EXE</b>&nbsp; ${L('시작 방법','Getting started')}</span></div>
  <div class="vmp-top"><canvas class="vmp-kar" width="16" height="18"></canvas><div class="vmp-say">${L('안녕하세요, 칼리예요! 🐾 어떻게 시작해 볼까요?','Hi, I\'m Karly! 🐾 How would you like to start?')}</div></div>
  <div class="vmp-opts"><button class="vmp-o" data-v="easy"><span class="vmp-ic">●</span><b>${L('쉬움 모드','Easy mode')}</b><small>${L('처음이에요. 분위기 고르고, 재생하고, 손잡이만 돌릴래요.','First time. Pick a mood, press play, turn a few knobs.')}</small><em>${L('추천','Recommended')}</em></button>
   <button class="vmp-o" data-v="pro"><span class="vmp-ic">◆</span><b>${L('전문가 모드','Expert mode')}</b><small>${L('비트 시퀀서, 원곡 수식, 소리별 세부 값, 필터까지 직접 만질래요.','Step sequencer, formulas, per-sound values and filters.')}</small></button></div>
  <div class="vmp-note">${L('위쪽 모드 단추로 언제든 바꿀 수 있어요.','You can switch anytime from the mode button at the top.')}</div></div>`;
 B.appendChild(pick);
 let after=null;
 pick.addEventListener('click',e=>{const b=e.target.closest('.vmp-o');if(!b)return;try{snd('open')}catch(_){}try{localStorage.setItem('mdv2-modeChosen','1')}catch(_){}apply(b.dataset.v,false);pick.hidden=true;B.classList.remove('vmp-on');const f=after;after=null;f&&setTimeout(f,250)});
 window.mdModeGate=function(next){let chosen=false;try{chosen=!!localStorage.getItem('mdv2-modeChosen')}catch(e){}
  if(chosen||(typeof WP!=='undefined'&&WP.on)){next&&next();return}
  after=next;pick.hidden=false;B.classList.add('vmp-on');try{karPaint(pick.querySelector('.vmp-kar'),'happy',false);karVoice(L('안녕하세요 어떻게 시작해 볼까요','hi how start'))}catch(e){}};

 // ── 쉬움 모드 길잡이: 지금 할 일 하나만 반짝이고, 칼리가 옆에서 한 줄로 알려 줌
 const tip=document.createElement('div');tip.id='vEgTip';tip.innerHTML='<canvas width="16" height="18"></canvas><span></span>';B.appendChild(tip);
 const EG={step:-1,picked:false,knob:false,playT:0,done:false,cur:null,
  reset(){this.step=-1;this.set(null,'')},
  set(el,txt){if(this.cur&&this.cur!==el)this.cur.classList.remove('eg-hl');this.cur=el;if(!el){tip.classList.remove('on');return}el.classList.add('eg-hl');tip.querySelector('span').textContent=txt;tip.classList.add('on');
   const r=el.getBoundingClientRect(),tw=tip.offsetWidth||240,th=tip.offsetHeight||44;let x=r.left+r.width/2-tw/2,y=r.top-th-12;if(y<70)y=r.bottom+12;x=Math.max(10,Math.min(innerWidth-tw-10,x));y=Math.max(10,Math.min(innerHeight-th-10,y));tip.style.transform=`translate(${x|0}px,${y|0}px)`}};
 try{EG.done=localStorage.getItem('mdv2-eguide')==='done'}catch(e){}
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#pre'))EG.picked=true;if(e.target.closest&&e.target.closest('[data-t=edit]'))EG.ed=true},true);
 document.addEventListener('input',e=>{if(e.target.closest&&e.target.closest('#macros'))EG.knob=true},true);
 let lastStep=-1;
 setInterval(()=>{const on=isEasy()&&!EG.done&&B.classList.contains('ui-in')&&!tutOn&&!window.__mdSig&&pick.hidden&&!B.classList.contains('vshow');
  if(!on){EG.set(null,'');return}
  const play=typeof isPlaying==='function'&&isPlaying();if(play)EG.playT+=.5;
  let st,el,txt;
  if(!EG.picked){st=0;el=document.getElementById('pre');txt=L('① 마음에 드는 분위기 카드를 하나 눌러 보세요','① Tap a mood card you like')}
  else if(!play&&EG.playT<1){st=1;el=document.getElementById('go');txt=L('② 이제 이 버튼으로 재생!','② Now press play!')}
  else if(!EG.knob){st=2;el=document.getElementById('macros');txt=L('③ 손잡이를 좌우로 밀어 보세요. 소리가 바뀌어요','③ Slide a knob left and right')}
  else if(!EG.ed&&Date.now()-(EG.t3||(EG.t3=Date.now()))<9000&&(el=[...document.querySelectorAll('[data-t=edit]')].find(b=>b.offsetParent))){st=4;txt=L('④ 편집 탭에서 나만의 곡을 만들어 봐요','④ Build your own song in the Edit tab')}
  else{st=3;el=document.getElementById('vModeChip');txt=L('잘했어요! 더 섬세하게 만들고 싶으면 전문가 모드로 🐾','Nice! Try expert mode for finer control 🐾')}
  // 보이지 않는 곳(다른 탭)이면 듣기 탭으로 안내
  if(st<3&&el&&!el.offsetParent){el=document.querySelector('#vSeg1 [data-t=listen]')||document.querySelector('#vSeg2 [data-t=listen]');txt=L('듣기 칸으로 가 볼까요?','Go to the Listen tab')}
  if(st===2&&el&&el.closest('#vBody')&&st!==lastStep)try{el.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){}
  if(st!==lastStep){lastStep=st;try{karPaint(tip.querySelector('canvas'),st===3?'happy':'stand',false);karVoice(txt,true)}catch(e){}
   if(st===3)setTimeout(()=>{EG.done=true;try{localStorage.setItem('mdv2-eguide','done')}catch(e){}EG.set(null,'')},6500)}
  EG.set(el,txt)},500);
 addEventListener('resize',()=>{if(EG.cur)EG.set(EG.cur,tip.querySelector('span').textContent)});
 chipUI();setTimeout(chipUI,1500);
})();
