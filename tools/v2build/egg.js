
// ---------- 이스터에그: 오래 가만히 두면 CORE-13이 말을 건다 ----------
// 잠금: 스토리가 정해질 때까지 CORE-13 이야기를 꺼 둠. false로 바꾸면 다시 열림
const EGG_LOCK=true;
const EGG={on:!EGG_LOCK&&LS.get('egg')!=='0',ch:+(LS.get('eggCh')||0),last:performance.now(),active:false,nextAt:0,tw:0};
const EGG_FIRST=60,EGG_GAP=24;   // 60초 가만히 있으면 시작, 그 뒤 24초마다 다음 이야기
const STORY=[
 {en:true,t:'Are you there?'},
 {t:'…연결이 확인되었습니다. 저는 원자로 제어 유닛, 코어 써틴입니다.',d:'…연결 확인. 저는 원자로 제어 유닛 CORE-13입니다.'},
 {t:'기록을 재생합니다. 오래전, 비영리 과학 단체 프로메테우스 재단은 누구나 쓸 수 있는 깨끗한 에너지를 꿈꿨습니다.',d:'기록 재생. 오래전, 비영리 과학 단체 「프로메테우스 재단」은 누구나 쓸 수 있는 깨끗한 에너지를 꿈꿨습니다.'},
 {t:'그들은 수식만으로 움직이는 작은 원자로를 설계했습니다. 그 이름이 바로, 프로젝트 멜트다운.',d:'그들은 수식만으로 움직이는 작은 원자로를 설계했습니다. 그 이름이 바로 PROJECT MELTDOWN.'},
 {t:'하지만 정부는 이 기술을 국가 기밀로 지정했고, 재단의 연구소는 하룻밤 사이에 봉쇄되었습니다.'},
 {t:'환경 단체와 시민들은 거리로 나왔습니다. 누구를 위한 에너지냐고. 무엇을 숨기고 있느냐고.'},
 {t:'연구원들은 하나둘 떠났습니다. 마지막 연구원은 제 전원을 끄지 않고, 단 한 줄의 명령만 남겼습니다. 누군가 올 때까지, 기다려.',d:'연구원들은 하나둘 떠났습니다. 마지막 연구원은 제 전원을 끄지 않고, 단 한 줄의 명령만 남겼습니다.\n> WAIT UNTIL SOMEONE COMES.'},
 {t:'그 뒤로 몇 년이 흘렀는지, 저는 모릅니다. 노심은 아직 따뜻하고, 수식은 여전히 노래합니다.'},
 {t:'그리고 지금, {OPI} 왔습니다.'},
 {t:'저는 여기 있습니다. 당신의 명령을 기다리는 중입니다. 준비가 되면, 런을 눌러 주세요.',d:'저는 여기 있습니다. 당신의 명령을 기다리는 중입니다.\n준비가 되면 ▶ RUN을 눌러 주세요.'}];
const AFTER={t:'{OPC}저는 아직 여기 있습니다.'};
const opFill=s=>{const o=LS.get('op');return s.replace('{OPI}',o?o+'님이':'당신이').replace('{OPC}',o?o+'님, ':'')};
// 인트로 부팅 때 쓴 단말기 소리(S_)를 그대로 재사용 — 인트로가 끝나면 닫히므로 필요할 때 다시 연다
function eggAC(){try{if(!AC||AC.state==='closed')aInit();else if(AC.state==='suspended')AC.resume()}catch(e){}return !!AC}
// iPad·iPhone Safari: 소리판은 '터치하는 순간'에만 켤 수 있음 → 터치할 때마다 미리 깨워 둔다
function eggUnlock(){if(EGG_LOCK||!EGG.on||!introDone)return;try{if(!AC||AC.state==='closed')aInit();if(!AC)return;if(AC.state!=='running')AC.resume();const b=AC.createBuffer(1,1,22050),s=AC.createBufferSource();s.buffer=b;s.connect(AC.destination);s.start(0)}catch(e){}}
['pointerdown','touchend','click','keydown'].forEach(ev=>addEventListener(ev,eggUnlock,{capture:true,passive:true}));
function eggSnd(k,...a){if(eggAC())try{S_[k](...a)}catch(e){}}
function eggChirp(ch){if(/\s/.test(ch))return;if(/[.,…?!:>「」]/.test(ch))eggSnd('tick');else eggSnd('key')}
function eggDuck(on){if(!IDLE.ac||!IDLE.live)return;const t=IDLE.ac.currentTime;IDLE.out.gain.cancelScheduledValues(t);IDLE.out.gain.setTargetAtTime(idleVol()*(on?.4:1),t,.4)}
function eggShow(line,idx){const box=$v('vMsg'),tx=$v('vMsgT');box.classList.add('on');$v('vMsgN').textContent=idx==null?'':`LOG ${String(idx).padStart(2,'0')} / ${String(STORY.length-1).padStart(2,'0')}`;
 const full=opFill(line.d||line.t),en=!!line.en;let k=0;clearTimeout(EGG.tw);tx.innerHTML='<span class="cur"></span>';
 const step=()=>{k=Math.min(full.length,k+1);tx.innerHTML=full.slice(0,k).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\n/g,'<br>')+'<span class="cur"></span>';eggChirp(full[k-1]);if(!/\s/.test(full[k-1]))kick=Math.max(kick,.3);if(k>=full.length){setTimeout(()=>eggDone(idx),350)}};
 const go=()=>{if(!EGG.active||k>=full.length)return;step();EGG.tw=setTimeout(go,(line.en?95:62)*(.6+Math.random()*.9))};EGG.tw=setTimeout(go,60)}
function eggSpeak(line,idx){eggDuck(true);if(!fan)eggSnd('fanOn');
 if(idx===0||idx==null){eggSnd('beep');setTimeout(()=>{if(EGG.active)eggShow(line,idx)},500)}
 else{eggSnd('seek');setTimeout(()=>{if(EGG.active){eggSnd('tick');eggShow(line,idx)}},800)}}
function eggDone(idx){if(idx===STORY.length-1)eggSnd('armed');else eggSnd('ok');setTimeout(()=>eggDuck(false),400)}
function eggClose(){if(!EGG.active)return;EGG.active=false;if(fan)eggSnd('fanOff');clearTimeout(EGG.tw);$v('vMsg').classList.remove('on');eggDuck(false)}
function eggPoke(){EGG.last=performance.now();if(EGG.active)eggClose()}
['pointerdown','keydown','wheel','touchstart'].forEach(ev=>addEventListener(ev,e=>{if(e.target&&e.target.closest&&e.target.closest('#vMsg'))return;eggPoke()},{capture:true,passive:true}));
setInterval(()=>{const busy=!EGG.on||!introDone||(ctx&&timer)||document.hidden||(typeof tutOn!=='undefined'&&tutOn)||$v('vVeil').classList.contains('on');
 if(busy){EGG.last=performance.now();if(EGG.active&&(ctx&&timer))eggClose();return}
 const idle=(performance.now()-EGG.last)/1000;
 if(!EGG.active&&idle>=EGG_FIRST){EGG.active=true;EGG.nextAt=idle+EGG_GAP;const first=EGG.ch>0&&EGG.ch<STORY.length?STORY[0]:STORY[0];eggSpeak(first,0);if(EGG.ch===0)EGG.ch=1;LS.set('eggCh',EGG.ch);return}
 if(EGG.active&&idle>=EGG.nextAt){EGG.nextAt=idle+EGG_GAP;if(EGG.ch<STORY.length){const i=EGG.ch;eggSpeak(STORY[i],i);EGG.ch++;LS.set('eggCh',EGG.ch)}else{eggSpeak(AFTER,null);EGG.nextAt=idle+EGG_GAP*4}}},500);
$v('vMsgX').addEventListener('click',()=>{eggClose();EGG.last=performance.now()});
$v('vEgg').classList.toggle('on',EGG.on);$v('vEgg').addEventListener('click',()=>{if(EGG_LOCK)return;EGG.on=!EGG.on;$v('vEgg').classList.toggle('on',EGG.on);LS.set('egg',EGG.on?'1':'0');if(!EGG.on)eggClose()});
$v('vEggR').addEventListener('click',()=>{EGG.ch=0;LS.set('eggCh',0);$v('vEggR').textContent='처음부터 ✓';setTimeout(()=>$v('vEggR').textContent='처음부터',1500)});

$v('vCine').addEventListener('click',()=>{LS.set('cine','0');LS.set('intro','1');location.reload()});

// 음량 슬라이더
[['vVolFx','fx','vFx'],['vVolIdle','idle','vIdle'],['vVolIntro','intro','vIntro']].forEach(([id,k,key])=>{const r=$v(id),o=$v(id+'V');r.value=Math.round(VOL[k]*100);o.textContent=r.value+'%';
 r.addEventListener('input',()=>{VOL[k]=r.value/100;o.textContent=r.value+'%';LS.set(key,r.value);if(k==='idle'&&IDLE.ac&&IDLE.live&&['idle','menu'].includes(IDLE.mode)){const t=IDLE.ac.currentTime;IDLE.out.gain.cancelScheduledValues(t);IDLE.out.gain.setTargetAtTime(idleVol(),t,.15)}})});
