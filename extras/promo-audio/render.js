// PROJECT MELTDOWN 대기 음악 (tools/v2build/idle.js) 오프라인 렌더러
// 원본의 음원 그래프와 소리 함수를 그대로 옮기고, 실시간 스케줄러 대신 정해진 편곡표로 스텝을 돌린다.
const {OfflineAudioContext}=require('node-web-audio-api');
const fs=require('fs');
const SR=48000;
const IBPM=88,ISTEP=60/IBPM/4,BAR=16*ISTEP;
const ICH=[[48,55,58,62,63],[44,51,55,58,60],[41,48,51,55,56],[43,50,53,58,62]];
const IARP=[0,2,4,1,3,2,4,3];
const mf=m=>440*Math.pow(2,(m-69)/12);
// 재현 가능한 난수
let seed=0x4d454c54;const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

// ---- 편곡표 (마디 단위). ch = ICH 번호, st = 원본 단계 또는 원본 요소만 쓴 조합 ----
// 원본 단계: 1 패드+웅웅 / 2 +두근 / 3 +아르페지오 30% / 4 +둥·하이햇·가이거·종소리 / 5 빌드(네박 쿵, 16분 반짝임, 필터 상승) / 6 기본 대기음
const S=[];
const sec=(n,ch,st,extra={})=>{for(let i=0;i<n;i++)S.push({ch:typeof ch==='function'?ch(i):ch,st,hitAt:extra.hitAt===0&&i===0?0:undefined,gapEnd:!!extra.gapEnd&&i===n-1})};
const cyc=start=>i=>(start+Math.floor(i/4))%4;
sec(4,0,1);                 // 0  냉각: 패드가 천천히 열림 (Cm9)
sec(4,1,2);                 // 4  두근 (Ab)
sec(2,2,2);sec(2,2,3);      // 8  아르페지오가 드문드문 (Fm9)
sec(2,3,4);sec(2,3,5,{gapEnd:true}); // 12 빌드 → 마지막 박 비움 (Gm7)  ← 원본 부팅 인트로와 같은 흐름
sec(16,cyc(0),6,{hitAt:0}); // 16 점화 + 대기음 테마 (Cm9 Ab Fm9 Gm7)
sec(8,cyc(0),'brk');        // 32 브레이크: 박 빠지고 아르페지오·종소리·패드만
sec(4,2,4);sec(4,3,5,{gapEnd:true}); // 40 다시 쌓기 → 빌드
sec(16,cyc(0),6,{hitAt:0}); // 48 재점화 + 테마
sec(4,0,4);sec(4,1,3);sec(4,2,2);sec(4,3,1); // 64 아웃트로: 한 겹씩 빠짐
sec(3,0,'end');             // 80 마지막 Cm9로 닫음
const NB=S.length,FADE_BAR=80,TAIL=9;
const DUR=NB*BAR+TAIL;

const c=new OfflineAudioContext(2,Math.ceil(DUR*SR),SR);
const T0=0.1;
const barT=n=>T0+n*BAR;
// ---- idleInit 그대로 ----
const comp=c.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=3;
const OUT=c.createGain();OUT.gain.value=0;OUT.connect(comp).connect(c.destination);
const DL=c.createDelay(2);DL.delayTime.value=ISTEP*3;const fb=c.createGain();fb.gain.value=.38;const dlf=c.createBiquadFilter();dlf.type='lowpass';dlf.frequency.value=2600;DL.connect(dlf).connect(fb).connect(DL);const dw=c.createGain();dw.gain.value=.5;dlf.connect(dw).connect(OUT);
const rvN=c.createConvolver();{const n=c.sampleRate*3.5|0,b=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(rnd()*2-1)*Math.pow(1-i/n,2.6)}rvN.buffer=b}
const RV=c.createGain();RV.gain.value=.45;RV.connect(rvN).connect(OUT);
const pf=c.createBiquadFilter();pf.type='lowpass';pf.frequency.value=300;pf.Q.value=1.2;const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=.045;lg.gain.value=120;lfo.connect(lg).connect(pf.frequency);lfo.start(0);
const pg=c.createGain();pg.gain.value=0;pf.connect(pg);pg.connect(OUT);pg.connect(RV);
const voices=ICH[0].map((m,k)=>[-7,7].map(dt=>{const o=c.createOscillator();o.type=k===0?'triangle':'sawtooth';o.frequency.value=mf(m);o.detune.value=dt;o.connect(pf);o.start(0);return o}));
const hum=c.createOscillator(),hg=c.createGain(),hl=c.createBiquadFilter();hum.type='sawtooth';hum.frequency.value=mf(36);hl.type='lowpass';hl.frequency.value=140;hg.gain.value=0;hum.connect(hl).connect(hg).connect(OUT);hum.start(0);
const NOISE=(()=>{const n2=c.sampleRate*.5|0,bb=c.createBuffer(1,n2,c.sampleRate),d=bb.getChannelData(0);for(let i=0;i<n2;i++)d[i]=rnd()*2-1;return bb})();
// ---- 소리 함수 그대로 ----
function idleNote(t,m,v,dec,type){const o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type=type||'square';o.frequency.value=mf(m);f.type='bandpass';f.frequency.value=Math.min(5000,mf(m)*2);f.Q.value=.9;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0004,t+dec);o.connect(f).connect(g);g.connect(OUT);g.connect(DL);g.connect(RV);o.start(t);o.stop(t+dec+.05)}
function idleThump(t,v){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0005,t+.45);o.connect(g).connect(OUT);o.start(t);o.stop(t+.5)}
function idleTick(t,v,f){const s=c.createBufferSource(),h=c.createBiquadFilter(),g=c.createGain();s.buffer=NOISE;h.type='highpass';h.frequency.value=f||7000;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+.03);s.connect(h).connect(g).connect(OUT);s.start(t,rnd()*.4,.05)}
function idleHit(t){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(70,t);o.frequency.exponentialRampToValueAtTime(30,t+1.6);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.55,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+2.2);o.connect(g).connect(OUT);o.start(t);o.stop(t+2.3);
 const s=c.createBufferSource(),f=c.createBiquadFilter(),ng=c.createGain();s.buffer=NOISE;s.loop=true;f.type='highpass';f.frequency.value=5000;ng.gain.setValueAtTime(.1,t);ng.gain.exponentialRampToValueAtTime(.0004,t+2.4);s.connect(f).connect(ng);ng.connect(OUT);ng.connect(RV);s.start(t);s.stop(t+2.5);
 ICH[0].forEach((m,k)=>idleNote(t+k*.012,m+12,.05,2.2,'sawtooth'))}
// ---- idleStage 그대로 (브레이크·끝은 원본 값 조합) ----
const PAD={1:.045,2:.055,3:.062,4:.07,5:.08,6:.055,brk:.062,end:.05};
const CUT={1:300,2:380,3:460,4:560,5:900,6:600,brk:520,end:420};
function stage(n,t,sweepTo){const p=PAD[n],cut=CUT[n];
 pg.gain.cancelScheduledValues(t);pg.gain.setTargetAtTime(p,t,n===1||n==='end'?2.2:.6);
 pf.frequency.cancelScheduledValues(t);if(n===5){pf.frequency.setTargetAtTime(cut,t,.2);pf.frequency.linearRampToValueAtTime(2400,sweepTo-.05)}else pf.frequency.setTargetAtTime(cut,t,.5);
 lg.gain.cancelScheduledValues(t);lg.gain.setTargetAtTime(n===6||n==='brk'?380:120,t,.5);
 hg.gain.cancelScheduledValues(t);hg.gain.setTargetAtTime(n===1||n==='end'?.07:.05,t,.5)}
// 시작: 출력은 원본 인트로처럼 0.4초로 열고, 패드는 1단계 시상수 2.2초로 부풂
OUT.gain.setTargetAtTime(.9,T0,.4);
// ---- 스텝 스케줄 (idleSched 본문) ----
let prevSt=null,prevCh=-1;
for(let bar=0;bar<NB;bar++){const B=S[bar],st=B.st,ch=ICH[B.ch],tb=barT(bar);
 if(st!==prevSt){let sweep=tb;if(st===5){let k=bar;while(k<NB&&S[k].st===5)k++;sweep=barT(k)}stage(st,tb,sweep);prevSt=st}
 if(B.ch!==prevCh){voices.forEach((os,k)=>os.forEach(o=>o.frequency.setTargetAtTime(mf(ch[k]),tb,.6)));prevCh=B.ch}
 if(B.hitAt===0)idleHit(tb+.01);
 if(st==='end')continue;
 const N=typeof st==='number'?st:0;
 for(let pos=0;pos<16;pos++){const t=tb+pos*ISTEP,gap=B.gapEnd&&pos>=12;if(gap)continue;
  if(st==='brk'){ // 박과 하이햇은 빼고 원본의 아르페지오(6단계 확률)와 종소리만
   const secI=Math.floor(bar/2)%4,pr=secI===3?.35:.8;
   if(pos%2===0&&rnd()<pr){const i=IARP[(pos/2+secI)%8],m=ch[i%ch.length]+12+(i>=ch.length?12:0);idleNote(t,m,.045,.22)}
   if(pos===14&&bar%2===1)idleNote(t,ch[4]+24,.03,.9,'sine');
   continue}
  if(N===5){if(pos%4===0)idleThump(t,.6)}else if(N>=2){if(pos===0)idleThump(t,.5);if(N>=4&&pos===3)idleThump(t,.22)}
  if(N>=4){if(pos%4===2)idleTick(t,N===5?.08:.05);if(rnd()<.06)idleTick(t+rnd()*ISTEP,.09,4000)}
  const secI=Math.floor(bar/2)%4,pr=N<3?0:N===3?.3:(secI===3&&N===6?.35:.8);
  if(pos%2===0&&rnd()<pr){const i=IARP[(pos/2+secI)%8],m=ch[i%ch.length]+12+(i>=ch.length?12:0);idleNote(t,m,.045,.22)}
  if(N===5&&pos%2===1)idleNote(t,ch[0]+24,.02,.12);
  if(N>=4&&pos===14&&bar%2===1)idleNote(t,ch[4]+24,.03,.9,'sine')}}
// 마지막: Cm9 패드를 남기고 천천히 닫음
const tf=barT(FADE_BAR);
pf.frequency.setTargetAtTime(260,tf+BAR,2.5);
OUT.gain.setTargetAtTime(0,tf+BAR*.5,2.4);

c.startRendering().then(buf=>{const L=buf.getChannelData(0),R=buf.getChannelData(1),n=L.length;
 // 32비트 float WAV로 저장 (마스터링은 ffmpeg에서)
 const hdr=Buffer.alloc(44),data=Buffer.alloc(n*8);for(let i=0;i<n;i++){data.writeFloatLE(L[i],i*8);data.writeFloatLE(R[i],i*8+4)}
 hdr.write('RIFF',0);hdr.writeUInt32LE(36+data.length,4);hdr.write('WAVE',8);hdr.write('fmt ',12);hdr.writeUInt32LE(16,16);hdr.writeUInt16LE(3,20);hdr.writeUInt16LE(2,22);hdr.writeUInt32LE(SR,24);hdr.writeUInt32LE(SR*8,28);hdr.writeUInt16LE(8,32);hdr.writeUInt16LE(32,34);hdr.write('data',36);hdr.writeUInt32LE(data.length,40);
 fs.writeFileSync(process.argv[2]||'raw.wav',Buffer.concat([hdr,data]));
 let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));
 console.log('bars',NB,'dur',DUR.toFixed(1),'s peak',pk.toFixed(3));
 console.log('sections: intro 0-15, theme 16-31, break 32-39, rebuild 40-47, theme 48-63, outro 64-79, end 80-82');
});
