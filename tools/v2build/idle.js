
// ---------- 대기 음악: 멈춰 있을 때 흐르는 제어실 대기음 ----------
let INTRO_P=0;
// 설정의 음량 (0~1): 대기 음악 · 인트로 소리
const VOL={idle:+(LS.get('vIdle')??100)/100,intro:+(LS.get('vIntro')??100)/100,fx:+(LS.get('vFx')??100)/100};
const idleVol=()=>.9*(IDLE.mode==='intro'||IDLE.mode==='cine'?VOL.intro:VOL.idle);   // 부팅이 시작되는 마디 (첫 방문 시네마틱이면 그 뒤)
const IDLE={off:0,on:LS.get('idle')!=='0',ac:null,out:null,dl:null,voices:[],timer:0,next:0,step:0,live:false,unlocked:false,mode:'idle',stage:6,t0:0,gapA:-1,gapB:-1,score:null};
const IBPM=88,ISTEP=60/IBPM/4;
// C단조: i(Cm9) - VI(Abmaj7) - iv(Fm9) - v(Gm7), 4마디씩
const ICH=[[48,55,58,62,63],[44,51,55,58,60],[41,48,51,55,56],[43,50,53,58,62]];
const mf=m=>440*Math.pow(2,(m-69)/12);
function idleInit(){if(IDLE.ac)return true;try{IDLE.ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return false}
 const c=IDLE.ac;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 const comp=c.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=3;IDLE.out=c.createGain();IDLE.out.gain.value=0;IDLE.out.connect(comp).connect(c.destination);
 // 공간: 짧은 딜레이 + 긴 잔향
 IDLE.dl=c.createDelay(2);IDLE.dl.delayTime.value=ISTEP*3;const fb=c.createGain();fb.gain.value=.38;const dlf=c.createBiquadFilter();dlf.type='lowpass';dlf.frequency.value=2600;IDLE.dl.connect(dlf).connect(fb).connect(IDLE.dl);const dw=c.createGain();dw.gain.value=.5;dlf.connect(dw).connect(IDLE.out);
 const rv=c.createConvolver();const n=c.sampleRate*3.5|0,b=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}rv.buffer=b;IDLE.roomIR=b;IDLE.rv=c.createGain();IDLE.rv.gain.value=.45;IDLE.rv.connect(rv).connect(IDLE.out);
 // 패드: 화음 음마다 톱니 두 개를 살짝 어긋나게, 아주 천천히 열리고 닫히는 필터
 const pf=c.createBiquadFilter();pf.type='lowpass';pf.frequency.value=600;pf.Q.value=1.2;const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=.045;lg.gain.value=380;lfo.connect(lg).connect(pf.frequency);lfo.start();
 const pg=c.createGain();pg.gain.value=.055;IDLE.padG=pg;IDLE.pf=pf;IDLE.lg=lg;pf.connect(pg);pg.connect(IDLE.out);pg.connect(IDLE.rv);
 IDLE.voices=ICH[0].map((m,k)=>{const os=[-7,7].map(dt=>{const o=c.createOscillator();o.type=k===0?'triangle':'sawtooth';o.frequency.value=mf(m);o.detune.value=dt;o.connect(pf);o.start();return o});return os});
 // 낮게 깔리는 웅웅 소리
 const hum=c.createOscillator(),hg=c.createGain(),hl=c.createBiquadFilter();hum.type='sawtooth';hum.frequency.value=mf(36);hl.type='lowpass';hl.frequency.value=140;hg.gain.value=.05;IDLE.humG=hg;hum.connect(hl).connect(hg).connect(IDLE.out);hum.start();
 IDLE.noise=(()=>{const n2=c.sampleRate*.5|0,bb=c.createBuffer(1,n2,c.sampleRate),d=bb.getChannelData(0);for(let i=0;i<n2;i++)d[i]=Math.random()*2-1;return bb})();
 return true}
function idleNote(t,m,v,dec,type){const c=IDLE.ac,o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type=type||'square';o.frequency.value=mf(m);f.type='bandpass';f.frequency.value=Math.min(5000,mf(m)*2);f.Q.value=.9;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0004,t+dec);o.connect(f).connect(g);g.connect(IDLE.out);g.connect(IDLE.dl);g.connect(IDLE.rv);o.start(t);o.stop(t+dec+.05)}
function idleThump(t,v){const c=IDLE.ac,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0005,t+.45);o.connect(g).connect(IDLE.out);o.start(t);o.stop(t+.5);
 const d=(t-c.currentTime)*1000;setTimeout(()=>{if(IDLE.live&&!isPlaying()){kick=Math.max(kick,.32*v/.5);if(Math.random()<.5)ring()}},Math.max(0,d))}
function idleTick(t,v,f){const c=IDLE.ac,s=c.createBufferSource(),h=c.createBiquadFilter(),g=c.createGain();s.buffer=IDLE.noise;h.type='highpass';h.frequency.value=f||7000;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+.03);s.connect(h).connect(g).connect(IDLE.out);s.start(t,Math.random()*.4,.05)}
const IARP=[0,2,4,1,3,2,4,3];
// MELTDOWN 3.0 original score: "After the Last Signal" (menu) /
 // "Night Shift" (console). A 16-bar cycle at the original 88 BPM.
 // Each pair of bars is voiced separately; the same five-note signal appears in both arrangements.
const SCORE3CH=[
 [36,55,58,62,63],[34,55,58,62,65],[32,55,60,62,63],[41,53,56,60,67],
 [37,53,56,60,67],[43,55,58,60,63],[44,53,55,60,63],[43,53,56,59,62]
];
// Handwritten theme: positions are sixteenths, pitch is MIDI, lengths are sixteenths.
const SCORE3MELODY=[
 [[5,67,3],[11,74,4]],[[0,75,6],[9,70,3],[13,72,3]],
 [[3,67,4],[10,65,5]],[[2,63,5],[10,62,5]],
 [[4,60,4],[11,67,4]],[[1,70,5],[9,72,5]],
 [[6,65,4],[12,67,3]],[[1,68,6],[10,63,4]],
 [[4,65,4],[11,72,4]],[[1,73,6],[10,67,4]],
 [[5,67,3],[11,74,4]],[[0,75,6],[9,70,3],[13,72,3]],
 [[3,72,4],[10,67,4]],[[2,68,5],[11,65,4]],
 [[4,62,4],[11,59,4]],[[0,60,9],[12,67,3]]
];
function score3Events(mode,bar){
 const b=((bar%16)+16)%16,ch=SCORE3CH[b>>1],root=ch[0],menu=mode==='menu',events=[];
 const put=(pos,kind,m,len,v,pan=0)=>events.push({pos,kind,m,len,v,pan});
 // Slow analog chord changes, with the upper tones deliberately voiced across the stereo field.
 if(!(b&1))ch.slice(1).forEach((m,i)=>put(0,'pad',m,31,menu?.035:.023,[-.52,-.19,.19,.52][i]));
 if(menu){
  put(0,'bass',root,11,.080);
  if(b&1)put(12,'bass',root+12,3,.034);
  for(const [pos,n,len] of SCORE3MELODY[b])put(pos,'lead',n,len,.070,b%2?.10:-.10);
  // A soft answering tone, like a light across the street. No constant drum pattern.
  if([3,7,11,15].includes(b))put(8,'echo',ch[2]+12,6,.034,-.40);
  if([4,8,12].includes(b))put(0,'kick',0,3,.045);
 }else{
  // Moving equipment: a tight 3+3+2 pulse, a syncopated bass and muted metallic contact.
  const bassPat=b%4===3?[[0,0,3],[6,12,2],[10,7,2],[13,0,2]]:[[0,0,3],[4,0,2],[7,12,2],[10,7,2],[13,0,2]];
  bassPat.forEach(([p,n,len],i)=>put(p,'bass',root+n,len,i===0?.101:.063));
  const picks=[1,3,2,4,2,1,4,3];
  [1,3,6,9,11,14].forEach((p,i)=>{if(b%4!==3||i%2===0)put(p,'pulse',ch[picks[(i+b)%picks.length]]+12,1.4,i===0?.032:.024,i%2?.30:-.30)});
  [0,6,12].forEach((p,i)=>{if(b%4!==3||i!==1)put(p,'kick',0,2,i===0?.17:.10)});
  [4,10,15].forEach((p,i)=>{if(b%4!==3||i===1)put(p,'metal',0,1,.031+i*.003,i%2?.33:-.33)});
  if(b%4<2||b>=10&&b<=11)for(const [pos,n,len] of SCORE3MELODY[b])put(pos,'lead',n-12,len*.82,.046,-.08);
  if(b%4===3)put(12,'echo',ch[3]+12,4,.038,.34);
 }
 return events.sort((a,b)=>a.pos-b.pos)
}
function score3Stop(){
 const q=IDLE.score;if(!q)return;IDLE.score=null;
 const t=IDLE.ac.currentTime;q.bus.gain.cancelScheduledValues(t);q.bus.gain.setTargetAtTime(0,t,.10);
 // Muting the whole section also catches scheduled notes and reverb when opening the basement or booting.
 setTimeout(()=>{for(const n of q.nodes)try{n.disconnect()}catch(e){}},800)
}
function score3Start(reset=false){
 const c=IDLE.ac,mode=IDLE.mode;if(!c||!['menu','idle'].includes(mode))return;
 if(IDLE.score?.mode===mode&&!reset)return;score3Stop();
 const bus=c.createGain();bus.gain.value=0;bus.connect(IDLE.out);bus.gain.setTargetAtTime(1,c.currentTime,.28);
 const send=c.createGain(),rv=c.createConvolver();rv.buffer=IDLE.roomIR;send.gain.value=mode==='menu'?.32:.18;send.connect(rv).connect(bus);
 const delay=c.createDelay(2),df=c.createBiquadFilter(),feedback=c.createGain(),wet=c.createGain();
 delay.delayTime.value=ISTEP*3;df.type='lowpass';df.frequency.value=mode==='menu'?1600:1150;feedback.gain.value=.29;wet.gain.value=mode==='menu'?.19:.08;
 delay.connect(df).connect(feedback).connect(delay);df.connect(wet).connect(bus);
 IDLE.score={mode,bus,send,delay,nodes:[send,rv,delay,df,feedback,wet,bus]};
 // The old continuous pad belongs only to the existing timed boot sequence.
 for(const g of [IDLE.padG.gain,IDLE.humG.gain]){g.cancelScheduledValues(c.currentTime);g.setTargetAtTime(0,c.currentTime,.16)}
 if(reset)IDLE.step=0;else IDLE.step=Math.floor(Math.max(0,IDLE.step%256)/32)*32;
 IDLE.next=c.currentTime+.095
}
function score3Play(t,e){
 const c=IDLE.ac,q=IDLE.score;if(!q)return;
 const {kind,m,len,v,pan}=e,d=len*ISTEP;
 const g=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';lp.Q.value=.65;
 const out=c.createStereoPanner?c.createStereoPanner():c.createGain();if(out.pan)out.pan.value=pan;
 lp.connect(g).connect(out).connect(q.bus);
 let a=.012,r=.15,sustain=.23,cut=850;
 if(kind==='pad'){a=.58;r=.70;sustain=.89;cut=650}
 else if(kind==='lead'||kind==='echo'){a=.035;r=.45;sustain=.31;cut=mode3Cut(kind,m)}
 else if(kind==='bass'){a=.018;r=.11;sustain=.65;cut=470}
 else if(kind==='pulse'){a=.009;r=.12;sustain=.18;cut=1100}
 else if(kind==='kick'){a=.006;r=.19;sustain=.12;cut=300}
 else if(kind==='metal'){a=.002;r=.12;sustain=.08;cut=1850}
 lp.frequency.value=cut;
 const dur=Math.max(d,a+.012),end=t+dur+r;
 g.gain.setValueAtTime(.00001,t);
 g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(Math.max(.00002,v*sustain),t+dur);
 g.gain.exponentialRampToValueAtTime(.00001,end);
 if(kind==='lead'||kind==='echo'||kind==='pad'){out.connect(q.send);if(kind!=='pad')out.connect(q.delay)}
 const os=[];
 function osc(type,f,amp=1,det=0){
  const o=c.createOscillator(),z=c.createGain();o.type=type;o.frequency.value=f;o.detune.value=det;z.gain.value=amp;o.connect(z).connect(lp);o.start(t);o.stop(end+.025);os.push({o,z});return o
 }
 if(kind==='kick'){const o=osc('sine',94);o.frequency.setValueAtTime(94,t);o.frequency.exponentialRampToValueAtTime(43,t+.115)}
 else if(kind==='metal'){osc('sine',410,.62);osc('sine',917,.30);osc('sine',1438,.12)}
 else{const f=mf(m);
  if(kind==='pad'){osc('triangle',f,.64,-5);osc('sawtooth',f,.36,5)}
  else if(kind==='lead'||kind==='echo'){osc('triangle',f,.78,-2);osc('sine',f*2,.18,3);osc('sine',f*3,.055)}
  else if(kind==='bass'){osc('triangle',f,.65);osc('sine',f,.35)}
  else{osc('triangle',f,.82);osc('square',f,.18)}
 }
 // Each voice cleans up only its own short-lived nodes.
 if(os.length)os.at(-1).o.onended=()=>{for(const {o,z} of os){try{o.disconnect();z.disconnect()}catch(e){}}try{lp.disconnect();g.disconnect();out.disconnect()}catch(e){}}
}
function mode3Cut(kind,m){return Math.min(2400,mf(m)*3.1+180)*(kind==='echo'?.69:1)}
function score3Step(t,s){
 if(!IDLE.score)score3Start();
 const bar=Math.floor(s/16),pos=s%16,q=IDLE.score;if(!q)return;
 if(q.bar!==bar){q.bar=bar;q.events=score3Events(q.mode,bar)}
 for(const e of q.events)if(e.pos===pos)score3Play(t,e)
}
function idleSched(){const c=IDLE.ac;if(!c||!IDLE.live)return;if((IDLE.mode==='menu'||IDLE.mode==='idle')&&IDLE.next<c.currentTime-.25){const k=Math.floor((c.currentTime+.055-IDLE.next)/ISTEP);IDLE.next+=k*ISTEP;IDLE.step+=k}
 while(IDLE.next<c.currentTime+.25){if(IDLE.mode==='menu'||IDLE.mode==='idle'){score3Step(IDLE.next,IDLE.step);IDLE.step++;IDLE.next+=ISTEP;continue}if(IDLE.mode==='cine'){cineStep(IDLE.next,IDLE.step);if(IDLE.mode==='cine'){IDLE.step++;IDLE.next+=ISTEP;continue}}const t=IDLE.next,s=IDLE.step,bar=Math.floor(s/16),pos=s%16,ch=ICH[((Math.floor((bar+8-IDLE.off)/4))%4+4)%4],st=IDLE.stage,gap=s>=IDLE.gapA&&s<IDLE.gapB;
  if(pos===0&&((bar+8-IDLE.off)%4+4)%4===0)IDLE.voices.forEach((os,k)=>os.forEach(o=>o.frequency.setTargetAtTime(mf(ch[k]),t,.6)));
  if(!gap){
   if(st===5){if(pos%4===0)idleThump(t,.6)}else if(st>=2){if(pos===0)idleThump(t,.5);if(st>=4&&pos===3)idleThump(t,.22)}   // 두근 - 둥
   if(st>=4){if(pos%4===2)idleTick(t,st===5?.08:.05);if(Math.random()<.06)idleTick(t+Math.random()*ISTEP,.09,4000)}       // 하이햇 · 가이거
   const sec=Math.floor(bar/2)%4,pr=st<3?0:st===3?.3:(sec===3&&st===6?.35:.8);
   if(pos%2===0&&Math.random()<pr){const i=IARP[(pos/2+sec)%8],m=ch[i%ch.length]+12+(i>=ch.length?12:0);idleNote(t,m,.045,.22)}
   if(st===5&&pos%2===1)idleNote(t,ch[0]+24,.02,.12);
   if(st>=4&&pos===14&&bar%2===1)idleNote(t,ch[4]+24,.03,.9,'sine')}
  IDLE.step++;IDLE.next+=ISTEP}}
// 인트로용: 단계별로 소리를 쌓아 올림
const barT=n=>IDLE.t0+n*16*ISTEP;
function idleStage(n){IDLE.stage=n;const c=IDLE.ac;if(!c)return;const t=c.currentTime;
 const pad=[0,.045,.055,.062,.07,.08,.055][n],cut=[0,300,380,460,560,900,600][n];
 IDLE.padG.gain.cancelScheduledValues(t);IDLE.padG.gain.setTargetAtTime(pad,t,n===1?2.2:.6);
 IDLE.pf.frequency.cancelScheduledValues(t);if(n===5){IDLE.pf.frequency.setTargetAtTime(cut,t,.2);IDLE.pf.frequency.linearRampToValueAtTime(2400,barT(8+IDLE.off)-.05)}else IDLE.pf.frequency.setTargetAtTime(cut,t,.5);
 IDLE.lg.gain.setTargetAtTime(n===6?380:120,t,.5);IDLE.humG.gain.setTargetAtTime(n===1?.07:.05,t,.5)}
function idleHit(t){const c=IDLE.ac;if(!c)return;const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(70,t);o.frequency.exponentialRampToValueAtTime(30,t+1.6);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.55,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+2.2);o.connect(g).connect(IDLE.out);o.start(t);o.stop(t+2.3);
 const s=c.createBufferSource(),f=c.createBiquadFilter(),ng=c.createGain();s.buffer=IDLE.noise;s.loop=true;f.type='highpass';f.frequency.value=5000;ng.gain.setValueAtTime(.1,t);ng.gain.exponentialRampToValueAtTime(.0004,t+2.4);s.connect(f).connect(ng);ng.connect(IDLE.out);ng.connect(IDLE.rv);s.start(t);s.stop(t+2.5);
 ICH[0].forEach((m,k)=>idleNote(t+k*.012,m+12,.05,2.2,'sawtooth'))}
function idleIntroStart(cine){if(!IDLE.on||!idleInit())return false;const c=IDLE.ac;if(c.state==='suspended')c.resume();IDLE.unlocked=true;score3Stop();menuWaiting=false;IDLE.mode=cine?'cine':'intro';IDLE.step=0;IDLE.off=INTRO_P;IDLE.t0=c.currentTime+.06;IDLE.next=IDLE.t0;
 IDLE.gapA=(INTRO_P+7)*16+12;IDLE.gapB=(INTRO_P+8)*16;idleStage(1);IDLE.live=false;idleSet(true);IDLE.out.gain.cancelScheduledValues(c.currentTime);IDLE.out.gain.setTargetAtTime(.9*VOL.intro,c.currentTime,.4);return true}
function idleIntroEnd(){try{cineStop()}catch(e){}if(IDLE.mode!=='intro'&&IDLE.mode!=='cine')return;IDLE.mode='idle';IDLE.stage=6;IDLE.gapA=IDLE.gapB=-1;IDLE.step=0;if(IDLE.ac&&IDLE.live){score3Start(true);const t=IDLE.ac.currentTime;IDLE.out.gain.cancelScheduledValues(t);IDLE.out.gain.setTargetAtTime(idleVol(),t,1.2)}}
function idleSet(live){if(!IDLE.ac)return;const c=IDLE.ac,t=c.currentTime;if(live===IDLE.live)return;IDLE.live=live;
 IDLE.out.gain.cancelScheduledValues(t);IDLE.out.gain.setTargetAtTime(live?idleVol():0,t,live?.9:.18);
 if(live){if(c.state==='suspended')c.resume().catch(()=>{});if(IDLE.mode==='menu'||IDLE.mode==='idle')score3Start();if(IDLE.next<t+.08){const k=Math.ceil((t+.08-IDLE.next)/ISTEP);IDLE.next+=k*ISTEP;IDLE.step+=k}clearInterval(IDLE.timer);IDLE.timer=setInterval(idleSched,60)}
 else{score3Stop();clearInterval(IDLE.timer);setTimeout(()=>{if(!IDLE.live&&IDLE.ac&&IDLE.ac.state==='running')IDLE.ac.suspend()},1500)}}
// Keep the countdown-to-menu transition audible even before the first boot bar.
let titleWaiting=false,menuWaiting=false;
function idleMenu(on){
 if(on){
  if(!menuWaiting){menuWaiting=true;IDLE.mode='menu';IDLE.step=0;if(IDLE.ac&&IDLE.live)score3Start(true)}
  idleUnlock()
 }else if(menuWaiting){
  menuWaiting=false;idleSet(false);IDLE.mode='idle';IDLE.step=0
 }
}
function idleTitle(){
 titleWaiting=true;
 idleUnlock()
}
function idleUpdate(){
 const inLab=document.body.classList.contains('lab-on'),notice=!!document.getElementById?.('mdWarn');
 const want=IDLE.on&&IDLE.unlocked&&(introDone||titleWaiting||IDLE.mode==='intro'||IDLE.mode==='cine'||menuWaiting&&!notice)&&!(ctx&&timer)&&!document.hidden&&!inLab;
 if(want&&!IDLE.ac&&!idleInit())return;idleSet(want)
}
function idleUnlock(){
 if(!introDone&&!titleWaiting&&!menuWaiting)return;
 IDLE.unlocked=true;
 if(IDLE.on&&!document.hidden&&!(ctx&&timer)&&!document.body.classList.contains('lab-on')){
  if(!IDLE.ac)idleInit();
  if(IDLE.ac&&['suspended','interrupted'].includes(IDLE.ac.state))IDLE.ac.resume().catch(()=>{})
 }
 idleUpdate()
}
['pointerdown','keydown'].forEach(ev=>addEventListener(ev,idleUnlock,{capture:true,passive:true}));
document.addEventListener('visibilitychange',idleUpdate);setInterval(idleUpdate,250);
function idleBtn(){const b=$v('vMusic');b.classList.toggle('off',!IDLE.on);b.setAttribute('aria-pressed',IDLE.on);b.title=IDLE.on?'대기 음악 끄기':'대기 음악 켜기'}
$v('vMusic').addEventListener('click',()=>{IDLE.on=!IDLE.on;LS.set('idle',IDLE.on?'1':'0');idleBtn();idleUnlock();idleUpdate()});idleBtn();
