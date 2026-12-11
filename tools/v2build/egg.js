
// ---------- 이스터에그: 오래 가만히 두면 CORE-13이 말을 건다 ----------
const EGG={on:LS.get('egg')!=='0',ch:+(LS.get('eggCh')||0),last:performance.now(),active:false,nextAt:0,voiceKo:null,voiceEn:null,primed:false,tw:0};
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
 {t:'그리고 지금, 당신이 왔습니다.'},
 {t:'저는 여기 있습니다. 당신의 명령을 기다리는 중입니다. 준비가 되면, 런을 눌러 주세요.',d:'저는 여기 있습니다. 당신의 명령을 기다리는 중입니다.\n준비가 되면 ▶ RUN을 눌러 주세요.'}];
const AFTER={t:'저는 아직 여기 있습니다.'};
function eggVoices(){const vs=speechSynthesis.getVoices();EGG.voiceKo=vs.find(v=>/^ko/i.test(v.lang))||null;EGG.voiceEn=vs.find(v=>/^en(-|_)US/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang))||null}
if('speechSynthesis' in window){eggVoices();speechSynthesis.onvoiceschanged=eggVoices}
function eggPrime(){if(EGG.primed||!('speechSynthesis' in window))return;EGG.primed=true;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){}}
['pointerdown','keydown'].forEach(ev=>addEventListener(ev,eggPrime,{capture:true,passive:true}));
// 무전 잡음 · 신호음 (대기 음악 소리판에 섞음)
function eggBlip(open){const c=IDLE.ac;if(!c||c.state!=='running')return;const t=c.currentTime+.01;
 const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=IDLE.noise;f.type='bandpass';f.frequency.value=1800;f.Q.value=.8;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.0005,t+.35);s.connect(f).connect(g).connect(IDLE.out);s.start(t,0,.4);
 [0,.09].forEach((d,i)=>{const o=c.createOscillator(),og=c.createGain();o.type='square';o.frequency.value=open?(i?1760:1320):(i?880:1320);og.gain.setValueAtTime(.05,t+.32+d);og.gain.exponentialRampToValueAtTime(.0005,t+.4+d);o.connect(og).connect(IDLE.out);o.start(t+.32+d);o.stop(t+.45+d)})}
function eggDuck(on){if(!IDLE.ac||!IDLE.live)return;const t=IDLE.ac.currentTime;IDLE.out.gain.cancelScheduledValues(t);IDLE.out.gain.setTargetAtTime(on?.35:.9,t,.4)}
function eggShow(line,idx){const box=$v('vMsg'),tx=$v('vMsgT');box.classList.add('on');$v('vMsgN').textContent=idx==null?'':`LOG ${String(idx).padStart(2,'0')} / ${String(STORY.length-1).padStart(2,'0')}`;
 const full=line.d||line.t;let k=0;clearInterval(EGG.tw);tx.innerHTML='<span class="cur"></span>';
 const step=()=>{k=Math.min(full.length,k+1);tx.innerHTML=full.slice(0,k).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\n/g,'<br>')+'<span class="cur"></span>';if(k%3===0){kick=Math.max(kick,.22)}if(k>=full.length)clearInterval(EGG.tw)};
 EGG.tw=setInterval(step,line.en?70:58)}
function eggSpeak(line,idx){eggBlip(true);eggDuck(true);setTimeout(()=>{if(!EGG.active)return;eggShow(line,idx);
 if('speechSynthesis' in window){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(line.t);if(line.en){u.lang='en-US';if(EGG.voiceEn)u.voice=EGG.voiceEn;u.pitch=.15;u.rate=.72}else{u.lang='ko-KR';if(EGG.voiceKo)u.voice=EGG.voiceKo;u.pitch=.35;u.rate=.88}u.volume=.95;
   u.onend=()=>{eggBlip(false);eggDuck(false)};u.onboundary=()=>{kick=Math.max(kick,.4)};speechSynthesis.speak(u)}catch(e){}}
 else setTimeout(()=>{eggBlip(false);eggDuck(false)},4000)},450)}
function eggClose(){if(!EGG.active)return;EGG.active=false;clearInterval(EGG.tw);try{speechSynthesis.cancel()}catch(e){}$v('vMsg').classList.remove('on');eggDuck(false)}
function eggPoke(){EGG.last=performance.now();if(EGG.active)eggClose()}
['pointerdown','keydown','wheel','touchstart'].forEach(ev=>addEventListener(ev,e=>{if(e.target&&e.target.closest&&e.target.closest('#vMsg'))return;eggPoke()},{capture:true,passive:true}));
setInterval(()=>{const busy=!EGG.on||!introDone||(ctx&&timer)||document.hidden||(typeof tutOn!=='undefined'&&tutOn)||$v('vVeil').classList.contains('on');
 if(busy){EGG.last=performance.now();if(EGG.active&&(ctx&&timer))eggClose();return}
 const idle=(performance.now()-EGG.last)/1000;
 if(!EGG.active&&idle>=EGG_FIRST){EGG.active=true;EGG.nextAt=idle+EGG_GAP;const first=EGG.ch>0&&EGG.ch<STORY.length?STORY[0]:STORY[0];eggSpeak(first,0);if(EGG.ch===0)EGG.ch=1;LS.set('eggCh',EGG.ch);return}
 if(EGG.active&&idle>=EGG.nextAt){EGG.nextAt=idle+EGG_GAP;if(EGG.ch<STORY.length){const i=EGG.ch;eggSpeak(STORY[i],i);EGG.ch++;LS.set('eggCh',EGG.ch)}else{eggSpeak(AFTER,null);EGG.nextAt=idle+EGG_GAP*4}}},500);
$v('vMsgX').addEventListener('click',()=>{eggClose();EGG.last=performance.now()});
$v('vEgg').classList.toggle('on',EGG.on);$v('vEgg').addEventListener('click',()=>{EGG.on=!EGG.on;$v('vEgg').classList.toggle('on',EGG.on);LS.set('egg',EGG.on?'1':'0');if(!EGG.on)eggClose()});
$v('vEggR').addEventListener('click',()=>{EGG.ch=0;LS.set('eggCh',0);$v('vEggR').textContent='처음부터 ✓';setTimeout(()=>$v('vEggR').textContent='처음부터',1500)});
