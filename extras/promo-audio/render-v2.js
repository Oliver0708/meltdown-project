// PROJECT MELTDOWN 대기 음악 확장판 v2
// 소리 함수와 음원 그래프는 tools/v2build/idle.js 그대로. 편곡에 화음 진행·멜로디·베이스 이동·리듬 변주·필인을 더함.
const {OfflineAudioContext}=require('node-web-audio-api');
const fs=require('fs');
const SR=48000,IBPM=88,ISTEP=60/IBPM/4,BAR=16*ISTEP;
const mf=m=>440*Math.pow(2,(m-69)/12);
let seed=0x4d454c32;const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

// ---- 화음 (원본 4개 + 같은 C단조 안에서 새로 쓴 3개) ----
const CH={
 Cm:{v:[48,55,58,62,63],root:36},   // 원본 i  Cm9
 Ab:{v:[44,51,55,58,60],root:32},   // 원본 VI Abmaj7
 Fm:{v:[41,48,51,55,56],root:29},   // 원본 iv Fm9
 Gm:{v:[43,50,53,58,62],root:31},   // 원본 v  Gm7
 Eb:{v:[39,51,55,58,62],root:39},   // III Ebmaj7 (브레이크)
 Db:{v:[37,49,53,56,60],root:37},   // bII Dbmaj7 (브레이크, 어두운 색)
 G7:{v:[43,50,53,56,59],root:31},   // V7b9 (점화 직전 긴장: B와 Ab)
};
// ---- 멜로디: 원본 종소리(사인) 음색으로 부르는 대선율. [마디, 스텝, 음, 길이(초)] ----
const MEL={
 Cm:[[0,0,79,1.4],[0,6,75,.7],[0,10,74,.7],[1,0,72,1.8],[2,0,74,1],[2,6,75,.7],[2,10,79,.9],[3,0,77,1.2],[3,8,75,1.2]],
 Ab:[[0,0,72,1.4],[0,6,75,.7],[0,10,79,.7],[1,0,80,1.8],[2,0,79,1],[2,6,75,.7],[2,10,72,.9],[3,0,75,1.2],[3,8,77,1.2]],
 Fm:[[0,0,80,1.4],[0,6,79,.7],[0,10,77,.7],[1,0,75,1.8],[2,0,72,1],[2,6,75,.7],[2,10,77,.9],[3,0,79,1.2],[3,8,80,1.2]],
 Gm:[[0,0,79,1.4],[0,6,77,.7],[0,10,74,.7],[1,0,70,1.8],[2,0,74,1],[2,6,77,.7],[2,10,79,.9],[3,0,82,1.2],[3,8,74,1.2]],
 G7:[[0,0,83,1.4],[0,8,80,1],[1,0,77,1.2],[1,8,74,1.2],[2,0,71,1.4],[3,0,74,1.2]],
};
const MELB={ // 브레이크: 느리고 긴 음
 Ab:[[0,0,72,2.4],[1,0,75,1.8],[1,8,79,1.4]], Eb:[[0,0,74,2.4],[1,0,70,1.8],[1,8,79,1.4]],
 Db:[[0,0,77,2.4],[1,0,80,1.8],[1,8,77,1.4]], G7:[[0,0,83,2.2],[0,10,80,1],[1,0,77,1.6],[1,8,74,1.2]],
};
// ---- 아르페지오 패턴 ----
const IARP=[0,2,4,1,3,2,4,3];          // 원본 (확률로 듬성듬성)
const UD=[0,1,2,3,4,3,2,1],UDG=[1,1,0,1,1,0,1,1]; // 오르내림, 정해진 쉼
const S16=[0,2,4,7,4,2,5,3,0,2,4,7,9,7,4,2]; // 16분 (7 이상은 한 옥타브 위)

// ---- 편곡표 ----
const S=[];
function sec(chords,per,o){chords.forEach((c,ci)=>{for(let i=0;i<per[ci];i++){S.push({ch:c,cb:i,...o})}})}
const Q=['Cm','Ab','Fm','Gm'];
// A 도입 0-15: 원본 부팅 인트로 흐름
sec(['Cm'],[4],{st:1,sec:'A'});sec(['Ab'],[4],{st:2,sec:'A'});sec(['Fm','Fm'],[2,2],{st:2,sec:'A'});S[10].st=S[11].st=3;
sec(['Gm'],[4],{st:4,sec:'A'});S[14].st=S[15].st=5;S[15].gapEnd=true;
// B 테마 16-31: 원본 대기음 그대로 (정체성)
sec(Q,[4,4,4,4],{st:6,sec:'B',kick:'k6',arp:'orig'});
// C 테마 변주 32-47: 베이스가 화음 따라 움직임, 오르내림 아르페지오, 멜로디 듬성듬성, 킥에 세 번째 박
sec(Q,[4,4,4,4],{st:'t2',sec:'C',kick:'k6b',arp:'ud',mel:'sparse',bass:true,hat2:true});
// D 브레이크 48-55: 새 진행 Ab-Eb-Db-G7, 박 빠짐, 긴 멜로디
sec(['Ab','Eb','Db','G7'],[2,2,2,2],{st:'brk',sec:'D',arp:'half',mel:'break',bass:true});
// E 빌드 56-59: Fm → G7b9, 네박 쿵, 가이거 계수기가 빨라지며 점화
sec(['Fm','G7'],[2,2],{st:5,sec:'E',bass:true});S[59].gapEnd=true;
// F 클라이맥스 60-75: 모든 층 + 두근두근 킥 + 16분 아르페지오 + 멜로디 전체, 끝 2마디는 G7b9
sec(['Cm','Ab','Fm','Gm','G7'],[4,4,4,2,2],{st:'clx',sec:'F',kick:'kc',arp:'s16',mel:'full',bass:true,hat2:true,spark:true});
// G 아웃트로 76-87: 한 겹씩 빠짐
sec(['Cm'],[4],{st:4,sec:'G',kick:'k6',arp:'orig',mel:'sparse',bass:true});
sec(['Ab'],[4],{st:3,sec:'G',bass:true});
sec(['Fm','G7'],[2,2],{st:2,sec:'G',bass:true});
// H 끝 88-90: Cm9
sec(['Cm'],[3],{st:'end',sec:'H',bass:true});
S[16].hitAt=S[60].hitAt=true;
// 필인: 8마디 묶음의 마지막 마디 (다음이 점화·브레이크면 제외)
S.forEach((b,i)=>{const n=S[i+1];if(!n)return;if(['B','C','F'].includes(b.sec)){const k=i-S.findIndex(x=>x.sec===b.sec);if(k%8===7&&!n.hitAt)b.fill=n.sec!==b.sec?'stop':'roll'}});
const NB=S.length,TAIL=9,DUR=NB*BAR+TAIL;

const c=new OfflineAudioContext(2,Math.ceil(DUR*SR),SR);
const T0=0.1,barT=n=>T0+n*BAR;
// ---- idleInit 그대로 ----
const comp=c.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=3;
const OUT=c.createGain();OUT.gain.value=0;OUT.connect(comp).connect(c.destination);
const DL=c.createDelay(2);DL.delayTime.value=ISTEP*3;const fb=c.createGain();fb.gain.value=.38;const dlf=c.createBiquadFilter();dlf.type='lowpass';dlf.frequency.value=2600;DL.connect(dlf).connect(fb).connect(DL);const dw=c.createGain();dw.gain.value=.5;dlf.connect(dw).connect(OUT);
const rvN=c.createConvolver();{const n=c.sampleRate*3.5|0,b=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(rnd()*2-1)*Math.pow(1-i/n,2.6)}rvN.buffer=b}
const RV=c.createGain();RV.gain.value=.45;RV.connect(rvN).connect(OUT);
const pf=c.createBiquadFilter();pf.type='lowpass';pf.frequency.value=300;pf.Q.value=1.2;const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=.045;lg.gain.value=120;lfo.connect(lg).connect(pf.frequency);lfo.start(0);
const pg=c.createGain();pg.gain.value=0;pf.connect(pg);pg.connect(OUT);pg.connect(RV);
const voices=CH.Cm.v.map((m,k)=>[-7,7].map(dt=>{const o=c.createOscillator();o.type=k===0?'triangle':'sawtooth';o.frequency.value=mf(m);o.detune.value=dt;o.connect(pf);o.start(0);return o}));
const hum=c.createOscillator(),hg=c.createGain(),hl=c.createBiquadFilter();hum.type='sawtooth';hum.frequency.value=mf(36);hl.type='lowpass';hl.frequency.value=140;hg.gain.value=0;hum.connect(hl).connect(hg).connect(OUT);hum.start(0);
const NOISE=(()=>{const n2=c.sampleRate*.5|0,bb=c.createBuffer(1,n2,c.sampleRate),d=bb.getChannelData(0);for(let i=0;i<n2;i++)d[i]=rnd()*2-1;return bb})();
// ---- 소리 함수 그대로 ----
function idleNote(t,m,v,dec,type){const o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type=type||'square';o.frequency.value=mf(m);f.type='bandpass';f.frequency.value=Math.min(5000,mf(m)*2);f.Q.value=.9;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0004,t+dec);o.connect(f).connect(g);g.connect(OUT);g.connect(DL);g.connect(RV);o.start(t);o.stop(t+dec+.05)}
function idleThump(t,v){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0005,t+.45);o.connect(g).connect(OUT);o.start(t);o.stop(t+.5)}
function idleTick(t,v,f){const s=c.createBufferSource(),h=c.createBiquadFilter(),g=c.createGain();s.buffer=NOISE;h.type='highpass';h.frequency.value=f||7000;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+.03);s.connect(h).connect(g).connect(OUT);s.start(t,rnd()*.4,.05)}
function idleHit(t){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(70,t);o.frequency.exponentialRampToValueAtTime(30,t+1.6);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.55,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+2.2);o.connect(g).connect(OUT);o.start(t);o.stop(t+2.3);
 const s=c.createBufferSource(),f=c.createBiquadFilter(),ng=c.createGain();s.buffer=NOISE;s.loop=true;f.type='highpass';f.frequency.value=5000;ng.gain.setValueAtTime(.1,t);ng.gain.exponentialRampToValueAtTime(.0004,t+2.4);s.connect(f).connect(ng);ng.connect(OUT);ng.connect(RV);s.start(t);s.stop(t+2.5);
 CH.Cm.v.forEach((m,k)=>idleNote(t+k*.012,m+12,.05,2.2,'sawtooth'))}
// ---- 단계 (1~6 원본 값, 나머지는 그 사이 값) ----
const P={1:[.045,300,120,.07],2:[.055,380,120,.05],3:[.062,460,120,.05],4:[.07,560,120,.05],5:[.08,900,120,.05],6:[.055,600,380,.05],
 t2:[.058,640,380,.055],brk:[.066,520,380,.06],clx:[.064,820,380,.06],end:[.05,420,120,.07]};
function stage(n,t,sweepTo){const [p,cut,lfoD,hum]=P[n];
 pg.gain.cancelScheduledValues(t);pg.gain.setTargetAtTime(p,t,n===1||n==='end'||n==='brk'?2.2:.6);
 pf.frequency.cancelScheduledValues(t);if(n===5){pf.frequency.setTargetAtTime(cut,t,.2);pf.frequency.linearRampToValueAtTime(2400,sweepTo-.05)}else pf.frequency.setTargetAtTime(cut,t,.5);
 lg.gain.cancelScheduledValues(t);lg.gain.setTargetAtTime(lfoD,t,.5);
 hg.gain.cancelScheduledValues(t);hg.gain.setTargetAtTime(hum,t,.5)}
OUT.gain.setTargetAtTime(.9,T0,.4);

let prev=null,prevCh=null,prevRoot=36;
for(let bar=0;bar<NB;bar++){const B=S[bar],st=B.st,C=CH[B.ch],ch=C.v,tb=barT(bar);
 if(st!==prev){let sw=tb;if(st===5){let k=bar;while(k<NB&&S[k].st===5)k++;sw=barT(k)}stage(st,tb,sw);prev=st}
 if(B.ch!==prevCh){voices.forEach((os,k)=>os.forEach(o=>o.frequency.setTargetAtTime(mf(ch[k]),tb,.6)));prevCh=B.ch}
 const root=B.bass?C.root:36;if(root!==prevRoot){hum.frequency.setTargetAtTime(mf(root),tb,.08);prevRoot=root}
 // 테마 변주에서 패드 필터가 16마디에 걸쳐 천천히 열림
 if(B.sec==='C'&&B.cb===0&&B.ch==='Cm'){pf.frequency.cancelScheduledValues(tb);pf.frequency.setValueAtTime(600,tb);pf.frequency.linearRampToValueAtTime(900,tb+16*BAR)}
 if(B.hitAt)idleHit(tb+.01);
 // 브레이크 끝에서 딜레이 되울림을 잠깐 길게
 if(bar===55){fb.gain.setValueAtTime(.38,tb+8*ISTEP);fb.gain.linearRampToValueAtTime(.62,tb+12*ISTEP);fb.gain.setTargetAtTime(.38,barT(56),.6)}
 // 멜로디
 const melSet=B.mel==='break'?MELB[B.ch]:B.mel?MEL[B.ch]:null;
 if(melSet)melSet.forEach(([mb,mp,m,d])=>{if(mb!==B.cb)return;if(B.mel==='sparse'&&mp!==0)return;if(B.fill==='stop'&&mp>=8)return;idleNote(tb+mp*ISTEP,m,B.mel==='full'?.03:.028,d,'sine')});
 if(st==='end'){if(bar===88)idleNote(tb,72,.028,3.2,'sine');continue}
 const N=typeof st==='number'?st:0;
 // 빌드: 가이거 계수기가 점화 쪽으로 빨라짐
 let r0=bar,r1=bar;if(N===5){while(r0>0&&S[r0-1].st===5)r0--;while(r1<NB&&S[r1].st===5)r1++}
 for(let pos=0;pos<16;pos++){const t=tb+pos*ISTEP,gap=B.gapEnd&&pos>=12,stop=B.fill==='stop'&&pos>=8,roll=B.fill==='roll'&&pos>=12;
  if(gap){for(let k=0;k<3;k++)if(rnd()<.9)idleTick(t+rnd()*ISTEP,.07,4000);continue}
  if(N===5){const p=.06+.85*Math.pow((bar-r0+pos/16)/(r1-r0),2);for(let k=0;k<2;k++)if(rnd()<p)idleTick(t+rnd()*ISTEP,.08,4000)}
  if(stop)continue;
  // 킥
  if(N===5){if(pos%4===0)idleThump(t,.6)}
  else if(B.kick==='kc'){if(pos===0)idleThump(t,.55);if(pos===3)idleThump(t,.22);if(pos===8)idleThump(t,.45);if(pos===11)idleThump(t,.2)}
  else if(B.kick==='k6b'){if(pos===0)idleThump(t,.5);if(pos===3)idleThump(t,.22);if(pos===10)idleThump(t,.3)}
  else if(N>=2||B.kick==='k6'){if(pos===0)idleThump(t,.5);if((N>=4||B.kick)&&pos===3)idleThump(t,.22)}
  if(roll&&(pos===12||pos===14))idleThump(t,pos===12?.28:.36);
  // 하이햇 · 가이거
  const hats=N>=4||B.kick;
  if(hats){if(pos%4===2)idleTick(t,N===5?.08:.05);if(B.hat2&&pos%4===3)idleTick(t,.025);if(roll&&pos%2===1)idleTick(t,.06);if(N!==5&&rnd()<.06)idleTick(t+rnd()*ISTEP,.09,4000)}
  if(st==='brk'&&rnd()<.03)idleTick(t+rnd()*ISTEP,.07,4000);
  // 아르페지오
  const secI=Math.floor(bar/2)%4;
  const arp=B.arp||(N>=3?'orig':null);
  if(arp==='orig'){const pr=N===3?.3:(secI===3&&N===6?.35:.8);if(pos%2===0&&rnd()<pr){const i=IARP[(pos/2+secI)%8],m=ch[i%ch.length]+12+(i>=ch.length?12:0);idleNote(t,m,.045,.22)}}
  else if(arp==='ud'){const j=pos/2;if(pos%2===0&&UDG[j]){const i=UD[(j+bar)%8];idleNote(t,ch[i]+12+(bar%4===3&&j>=4?12:0),.045,.22)}}
  else if(arp==='half'){if(pos%4===0&&rnd()<.7){const i=IARP[(pos/4+secI)%8],m=ch[i%ch.length]+12+(i>=ch.length?12:0);idleNote(t,m,.04,.3)}}
  else if(arp==='s16'){const i=S16[pos],m=ch[i%5]+12+(i>=5?12:0);if(!(pos%4===0&&rnd()<.25))idleNote(t,m,pos%4===0?.042:.03,pos%2?.14:.22)}
  if(N===5&&pos%2===1)idleNote(t,ch[0]+24,.02,.12);
  if(B.spark&&pos%4===1)idleNote(t,ch[0]+24,.015,.12);
  if((N>=4||B.kick||st==='brk')&&pos===14&&bar%2===1&&!B.mel)idleNote(t,ch[4]+24,.03,.9,'sine')}}
// 끝: Cm9 패드를 남기고 닫음
const tf=barT(88);pf.frequency.setTargetAtTime(260,tf+BAR,2.5);OUT.gain.setTargetAtTime(0,tf+BAR*.5,2.4);

c.startRendering().then(buf=>{const L=buf.getChannelData(0),R=buf.getChannelData(1),n=L.length;
 const hdr=Buffer.alloc(44),data=Buffer.alloc(n*8);for(let i=0;i<n;i++){data.writeFloatLE(L[i],i*8);data.writeFloatLE(R[i],i*8+4)}
 hdr.write('RIFF',0);hdr.writeUInt32LE(36+data.length,4);hdr.write('WAVE',8);hdr.write('fmt ',12);hdr.writeUInt32LE(16,16);hdr.writeUInt16LE(3,20);hdr.writeUInt16LE(2,22);hdr.writeUInt32LE(SR,24);hdr.writeUInt32LE(SR*8,28);hdr.writeUInt16LE(8,32);hdr.writeUInt16LE(32,34);hdr.write('data',36);hdr.writeUInt32LE(data.length,40);
 fs.writeFileSync(process.argv[2]||'raw2.wav',Buffer.concat([hdr,data]));
 let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));
 console.log('bars',NB,'dur',DUR.toFixed(1),'peak',pk.toFixed(3));
 let last='';S.forEach((b,i)=>{const k=b.sec+':'+b.ch+':'+b.st+(b.fill?':'+b.fill:'');if(k!==last){process.stdout.write(`${i}@${(T0+i*BAR).toFixed(1)}s ${k} | `);last=k}});console.log();
});
