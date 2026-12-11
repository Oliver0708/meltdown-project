
// ---------- 이스터에그: 오래 가만히 두면 CORE-13이 말을 건다 ----------
const EGG={on:LS.get('egg')!=='0',ch:+(LS.get('eggCh')||0),last:performance.now(),active:false,nextAt:0,tw:0};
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
// 무전 잡음 · 신호음 (대기 음악 소리판에 섞음)
function eggBlip(open){const bus=eggBus();if(!bus)return;const c=IDLE.ac;const t=c.currentTime+.01;
 const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();if(!IDLE.noise){const b=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;IDLE.noise=b}s.buffer=IDLE.noise;f.type='bandpass';f.frequency.value=700;f.Q.value=1.2;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.0005,t+.35);s.connect(f).connect(g).connect(bus);s.start(t,0,.4);
 [0,.09].forEach((d,i)=>{const o=c.createOscillator(),og=c.createGain();o.type='square';o.frequency.value=open?(i?392:262):(i?131:196);og.gain.setValueAtTime(.08,t+.32+d);og.gain.exponentialRampToValueAtTime(.0005,t+.4+d);o.connect(og).connect(bus);o.start(t+.32+d);o.stop(t+.45+d)})}
// 글자 하나마다 '삐빅' — 컴퓨터가 직접 입력하는 소리
function eggBus(){if(!idleInit())return null;const c=IDLE.ac;if(c.state!=='running')try{c.resume()}catch(e){}
 if(!EGG.bus){EGG.bus=c.createGain();EGG.bus.gain.value=.7;
  // 약간 찌그러뜨리고(무게감) 어두운 공간 메아리를 섞음
  const sh=c.createWaveShaper(),cv=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;cv[i]=Math.tanh(2.2*x)/Math.tanh(2.2)}sh.curve=cv;
  const dl=c.createDelay(1),fb=c.createGain(),dlf=c.createBiquadFilter(),wet=c.createGain();dl.delayTime.value=.23;fb.gain.value=.38;dlf.type='lowpass';dlf.frequency.value=900;wet.gain.value=.35;
  EGG.bus.connect(sh);sh.connect(c.destination);sh.connect(dl);dl.connect(dlf).connect(fb).connect(dl);dlf.connect(wet).connect(c.destination)}
 return EGG.bus}
// 낮게 깔린 기계 드론 (메시지 나오는 동안)
function eggDrone(on){const bus=eggBus();if(!bus)return;const c=IDLE.ac,t=c.currentTime;
 if(on&&!EGG.dr){const g=c.createGain(),f=c.createBiquadFilter();g.gain.value=0;f.type='lowpass';f.frequency.value=180;f.Q.value=4;
  const o=[49,49.4,98.3].map((fr,i)=>{const x=c.createOscillator();x.type=i<2?'sawtooth':'square';x.frequency.value=fr;x.connect(f);x.start();return x});
  const l=c.createOscillator(),lg=c.createGain();l.frequency.value=.35;lg.gain.value=70;l.connect(lg).connect(f.frequency);l.start();
  f.connect(g).connect(bus);g.gain.setTargetAtTime(.09,t,.6);EGG.dr={g,o:[...o,l]}}
 if(!on&&EGG.dr){const d=EGG.dr;EGG.dr=null;d.g.gain.cancelScheduledValues(t);d.g.gain.setTargetAtTime(0,t,.5);d.o.forEach(x=>x.stop(t+3))}}
// 글자마다 '뚝·두둑' — 무거운 단말기 입력음 (C단조 음계로 대기 음악과 어울리게)
const CHIRP=[130.8,155.6,174.6,196,233.1,261.6,311.1,349.2];
function eggChirp(ch,en){if(/\s/.test(ch))return;const bus=eggBus();if(!bus)return;const c=IDLE.ac;const t=c.currentTime+.005;
 const punct=/[.,…?!:>「」]/.test(ch),n=punct?1:(Math.random()<.25?2:1);
 for(let i=0;i<n;i++){const t0=t+i*.045,fr=punct?65.4:CHIRP[(Math.random()*CHIRP.length)|0]*(en?.5:1),d=punct?.16:.05;
  [0,7].forEach(dt=>{const o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type='square';o.detune.value=dt;o.frequency.setValueAtTime(fr*2,t0);o.frequency.exponentialRampToValueAtTime(fr,t0+.03);
   f.type='lowpass';f.Q.value=7;f.frequency.setValueAtTime(punct?500:1500,t0);f.frequency.exponentialRampToValueAtTime(220,t0+d);
   g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.09,t0+.003);g.gain.exponentialRampToValueAtTime(.001,t0+d+.03);
   o.connect(f).connect(g).connect(bus);o.start(t0);o.stop(t0+d+.05)});
  // 바닥을 치는 짧은 저음 '쿵'
  const k=c.createOscillator(),kg=c.createGain();k.type='sine';k.frequency.setValueAtTime(punct?90:120,t0);k.frequency.exponentialRampToValueAtTime(40,t0+.08);
  kg.gain.setValueAtTime(punct?.35:.16,t0);kg.gain.exponentialRampToValueAtTime(.001,t0+(punct?.25:.09));k.connect(kg).connect(bus);k.start(t0);k.stop(t0+.3)}}
function eggDuck(on){if(!IDLE.ac||!IDLE.live)return;const t=IDLE.ac.currentTime;IDLE.out.gain.cancelScheduledValues(t);IDLE.out.gain.setTargetAtTime(on?.35:.9,t,.4)}
function eggShow(line,idx){const box=$v('vMsg'),tx=$v('vMsgT');box.classList.add('on');$v('vMsgN').textContent=idx==null?'':`LOG ${String(idx).padStart(2,'0')} / ${String(STORY.length-1).padStart(2,'0')}`;
 const full=line.d||line.t,en=!!line.en;let k=0;clearInterval(EGG.tw);tx.innerHTML='<span class="cur"></span>';
 const step=()=>{k=Math.min(full.length,k+1);tx.innerHTML=full.slice(0,k).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\n/g,'<br>')+'<span class="cur"></span>';eggChirp(full[k-1],en);if(!/\s/.test(full[k-1]))kick=Math.max(kick,.3);if(k>=full.length){clearInterval(EGG.tw);setTimeout(()=>{eggBlip(false);eggDuck(false);eggDrone(false)},500)}};
 EGG.tw=setInterval(step,line.en?130:75)}
function eggSpeak(line,idx){eggBlip(true);eggDrone(true);eggDuck(true);setTimeout(()=>{if(EGG.active)eggShow(line,idx)},450)}
function eggClose(){if(!EGG.active)return;EGG.active=false;eggDrone(false);clearInterval(EGG.tw);$v('vMsg').classList.remove('on');eggDuck(false)}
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
