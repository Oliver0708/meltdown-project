// PROJECT MELTDOWN 프롤로그: 어둠 → 먼지 → 느린 심장소리 → 깨어남 → 너무 선명한 꿈의 기억 → 본편 진입
// node prologue.js out.wav
const {OfflineAudioContext}=require('node-web-audio-api');
const fs=require('fs');
const SR=48000,IBPM=88,Q=60/IBPM,BAR=4*Q,BARS=18,L=BARS*BAR,TAIL=7,DUR=L+TAIL;
const mf=m=>440*Math.pow(2,(m-69)/12);
let seed=0x50524f4c;const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const R=(a,b)=>a+rnd()*(b-a);
const c=new OfflineAudioContext(2,Math.ceil(DUR*SR),SR);
const MIX=c.createGain();const MC=c.createDynamicsCompressor();MC.threshold.value=-14;MC.ratio.value=2;MIX.connect(MC).connect(c.destination);
function irBuf(sec,dark){const n=SR*sec|0,b=c.createBuffer(2,n,SR);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let y=0;for(let i=0;i<n;i++){const u=i/n,k=dark-.6*dark*u;y+=k*((rnd()*2-1)-y);d[i]=y*Math.exp(-i/(SR*sec*.25))*(i<SR*.01?i/(SR*.01):1)}}return b}
const RV=c.createConvolver();RV.buffer=irBuf(7,.5);const RVG=c.createGain();RVG.gain.value=.9;RV.connect(RVG).connect(MIX);
const RVI=c.createGain();RVI.gain.value=1;RVI.connect(RV);
const nbuf=(sec)=>{const b=c.createBuffer(1,SR*sec|0,SR),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=rnd()*2-1;return b};
const brown=(sec)=>{const b=c.createBuffer(2,SR*sec|0,SR);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let y=0;for(let i=0;i<d.length;i++){y=(y+.02*(rnd()*2-1))/1.02;d[i]=y*3.5}}return b};
function auto(p,pts){p.setValueAtTime(pts[0][1],pts[0][0]);for(let i=1;i<pts.length;i++)p.linearRampToValueAtTime(pts[i][1],pts[i][0])}
const WAKE=33.2;            // 깨어나는 순간
const VIVID=41.5;           // 꿈의 기억이 선명해지는 지점

// 1) 공허한 저음: C1 두 개가 천천히 맥놀이 + C2·G2 톱니를 아주 어둡게
const VO=c.createGain();VO.connect(MIX);VO.connect(RVI);
auto(VO.gain,[[0,0],[5,.5],[WAKE-3,.6],[WAKE,.35],[VIVID,.42],[L-.4,.6],[L,.0],[DUR,0]]);
[[32.7,'sine',.13],[32.95,'sine',.11],[65.4,'triangle',.1]].forEach(([f,t,v])=>{const o=c.createOscillator(),g=c.createGain();o.type=t;o.frequency.value=f;g.gain.value=v;o.connect(g).connect(VO);o.start(0)});
const vlp=c.createBiquadFilter();vlp.type='lowpass';vlp.Q.value=2;auto(vlp.frequency,[[0,110],[WAKE-3,170],[WAKE,320],[WAKE+5,220],[VIVID,260],[L,520]]);
const vg=c.createGain();vg.gain.value=.09;vlp.connect(vg).connect(VO);
[36,43,51].forEach((m,k)=>[-9,9].forEach(dt=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=mf(m);o.detune.value=dt+k*2;o.connect(vlp);o.start(0)}));

// 2) 어둠 속 바람/공기: 브라운 노이즈를 낮게, 천천히 일렁이게
const ws=c.createBufferSource();ws.buffer=brown(8);ws.loop=true;const wl=c.createBiquadFilter();wl.type='lowpass';wl.frequency.value=320;const wg=c.createGain();
auto(wg.gain,[[0,0],[4,.17],[WAKE,.14],[VIVID,.1],[L,.06],[L+2,0]]);
const wlfo=c.createOscillator(),wlg=c.createGain();wlfo.frequency.value=.07;wlg.gain.value=.045;wlfo.connect(wlg).connect(wg.gain);wlfo.start(0);
ws.connect(wl).connect(wg);wg.connect(MIX);wg.connect(RVI);ws.start(0);

// 3) 먼지: 공기 중 아주 작은 알갱이 소리 + 높은 바람결
const NZ=nbuf(1);
function grain(t,v,f,pan){const s=c.createBufferSource();s.buffer=NZ;const h=c.createBiquadFilter();h.type='bandpass';h.frequency.value=f;h.Q.value=2.5;const g=c.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0002,t+.012);const p=c.createStereoPanner();p.pan.value=pan;s.connect(h).connect(g).connect(p);p.connect(MIX);p.connect(RVI);s.start(t,rnd()*.9,.03)}
for(let t=1.5;t<L-1;){const dens=t<WAKE?4:t<VIVID?2.5:1.2;t+=-Math.log(1-rnd())/dens;const fade=Math.min(1,t/6);grain(t,R(.012,.06)*fade,R(1400,5000),R(-.9,.9))}
const air=c.createBufferSource();air.buffer=nbuf(4);air.loop=true;const ab=c.createBiquadFilter();ab.type='bandpass';ab.frequency.value=2200;ab.Q.value=.7;const ag=c.createGain();
auto(ag.gain,[[0,0],[6,.03],[WAKE-2,.035],[WAKE,.045],[WAKE+4,.025],[L,.012],[L+1,0]]);
const ap=c.createStereoPanner();const apl=c.createOscillator(),apg=c.createGain();apl.frequency.value=.05;apg.gain.value=.7;apl.connect(apg).connect(ap.pan);apl.start(0);
air.connect(ab).connect(ag).connect(ap);ap.connect(MIX);ap.connect(RVI);air.start(0);

// 4) 심장소리: 두근(lub) 두근(dub), 처음엔 먹먹하게
const HL=c.createBiquadFilter();HL.type='lowpass';HL.Q.value=.7;auto(HL.frequency,[[0,90],[WAKE-4,150],[WAKE,320],[VIVID,300],[L,450]]);
const HG=c.createGain();HG.gain.value=1;HL.connect(HG);HG.connect(MIX);const hrv=c.createGain();hrv.gain.value=.25;HG.connect(hrv).connect(RVI);
function thump(t,v,f0){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f0*.55,t+.13);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0004,t+.35);o.connect(g).connect(HL);o.start(t);o.stop(t+.4);
  const s=c.createBufferSource();s.buffer=NZ;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=180;const ng=c.createGain();ng.gain.setValueAtTime(v*.5,t);ng.gain.exponentialRampToValueAtTime(.0004,t+.08);s.connect(lp).connect(ng).connect(HL);s.start(t,rnd()*.8,.1)}
function beat(t,v,gap=.27){thump(t,v,62);thump(t+gap,v*.68,54)}
// 두근.. 두근.... 두근..... (간격이 점점 벌어짐)
[[6.0,.55],[8.3,.6],[11.0,.66],[14.2,.72],[17.9,.78]].forEach(([t,v])=>beat(t,v,.3));
// 정적 뒤 다시, 의식이 돌아오며 빨라짐
[[22.2,.7],[24.4,.74],[26.3,.78],[27.9,.82],[29.3,.86],[30.5,.9],[31.6,.92],[32.6,.95]].forEach(([t,v])=>beat(t,v,.26));
// 깨어난 뒤: 또렷해진 심장, 약 63bpm
for(let t=WAKE+.9;t<VIVID;t+=.95)beat(t,.8,.25);
// 선명한 기억: 점점 빨라져 본편 템포(88bpm)에 맞물림
{let t=VIVID,iv=.9;while(t<16*BAR-.05){beat(t,.85,.23);t+=iv;iv=Math.max(Q,iv-.035)}}
for(let i=0;i<8;i++){const t=16*BAR+i*Q;if(i===7)break;beat(t,.88+i*.02,.2)}   // 마지막 박은 비워 숨을 멈춤

// 5) 깨어남: 들이쉬는 숨처럼 차오르는 소리 → 탁 풀리며 유리 같은 종소리(대기음악 Cm9)
{const s=c.createBufferSource();s.buffer=NZ;s.loop=true;const b=c.createBiquadFilter();b.type='bandpass';b.Q.value=1.4;auto(b.frequency,[[WAKE-3,160],[WAKE,750],[WAKE+1.5,200]]);const g=c.createGain();auto(g.gain,[[WAKE-3,0],[WAKE-.15,.075],[WAKE+.05,.02],[WAKE+2.5,0]]);s.connect(b).connect(g);g.connect(MIX);g.connect(RVI);s.start(WAKE-3);s.stop(WAKE+3)}
{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(40,WAKE-3);o.frequency.exponentialRampToValueAtTime(110,WAKE);auto(g.gain,[[WAKE-3,0],[WAKE-.1,.03],[WAKE+.2,0]]);o.connect(g);g.connect(RVI);o.start(WAKE-3);o.stop(WAKE+.3)}
function bell(t,m,v,dec){[[1,1],[2.76,.32],[5.4,.1]].forEach(([r,a])=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=mf(m)*r;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+.004);g.gain.exponentialRampToValueAtTime(.0002,t+dec/r);const p=c.createStereoPanner();p.pan.value=R(-.5,.5);o.connect(g).connect(p);p.connect(MIX);p.connect(RVI);o.start(t);o.stop(t+dec+.1)})}
// 깨어남: 밝은 소리 없이, 낮고 묵직하게 가라앉는 충격과 어두운 저음 화음
{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(58,WAKE);o.frequency.exponentialRampToValueAtTime(27,WAKE+2.4);g.gain.setValueAtTime(0,WAKE);g.gain.linearRampToValueAtTime(.5,WAKE+.03);g.gain.exponentialRampToValueAtTime(.0005,WAKE+3.2);o.connect(g);g.connect(MIX);o.start(WAKE);o.stop(WAKE+3.3);
 const s=c.createBufferSource();s.buffer=nbuf(4);const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(700,WAKE);lp.frequency.exponentialRampToValueAtTime(70,WAKE+3);const ng=c.createGain();ng.gain.setValueAtTime(.35,WAKE);ng.gain.exponentialRampToValueAtTime(.001,WAKE+3.5);s.connect(lp).connect(ng);ng.connect(MIX);ng.connect(RVI);s.start(WAKE)}
// 멀리서 금속 구조물이 낮게 신음하는 듯한 울림 (가끔)
function groan(t,f,len,v){const s=c.createBufferSource();s.buffer=NZ;s.loop=true;const b=c.createBiquadFilter();b.type='bandpass';b.Q.value=28;b.frequency.setValueAtTime(f,t);b.frequency.linearRampToValueAtTime(f*.86,t+len);const g=c.createGain();auto(g.gain,[[t,0],[t+len*.4,v],[t+len,0]]);s.connect(b).connect(g);g.connect(RVI);const d=c.createGain();d.gain.value=.3;g.connect(d).connect(MIX);s.start(t);s.stop(t+len+.05)}
groan(13,150,6,.5);groan(WAKE+2.5,118,7,.6);groan(VIVID+1,165,5,.5);
{const p=c.createGain();auto(p.gain,[[WAKE,0],[WAKE+2,.09],[VIVID,.08],[L-.3,.11],[L,0]]);const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=360;lp.Q.value=1.5;lp.connect(p);p.connect(MIX);p.connect(RVI);
  [36,43,48,51].forEach(m=>[-6,6].forEach(dt=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=mf(m);o.detune.value=dt;o.connect(lp);o.start(WAKE);o.stop(L+.1)}))}

// 6) 그렇다기엔 너무 선명한: 멀리서 일그러진 경보와 계수기 소리가 되살아남
{const o=c.createOscillator(),lfo=c.createOscillator(),lg=c.createGain();o.type='sawtooth';o.frequency.value=770*.94;lfo.frequency.value=.8;lg.gain.value=110*.94;lfo.connect(lg).connect(o.frequency);
  const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=900;bp.Q.value=2.5;const g=c.createGain();auto(g.gain,[[VIVID,0],[L-.5,.05],[L-.02,.05],[L,0]]);
  const wet=c.createGain();wet.gain.value=1;o.connect(bp).connect(g);g.connect(RVI);const dry=c.createGain();dry.gain.value=.25;g.connect(dry).connect(MIX);o.start(VIVID);lfo.start(VIVID);o.stop(L+.1);lfo.stop(L+.1)}
for(let t=VIVID+.5;t<L-Q;){const lam=2+40*Math.pow((t-VIVID)/(L-VIVID),2);t+=-Math.log(1-rnd())/lam;if(t>=L-Q)break;const s=c.createBufferSource();s.buffer=NZ;const h=c.createBiquadFilter();h.type='highpass';h.frequency.value=1500;const g=c.createGain();g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.0004,t+.004);const p=c.createStereoPanner();p.pan.value=R(-.6,.6);s.connect(h).connect(g).connect(p);p.connect(MIX);p.connect(RVI);s.start(t,rnd()*.9,.01)}
// 본편 직전: 거꾸로 빨려드는 소리
{const s=c.createBufferSource();s.buffer=NZ;s.loop=true;const b=c.createBiquadFilter();b.type='bandpass';b.Q.value=3;auto(b.frequency,[[L-4*Q,250],[L-.02,1800]]);const g=c.createGain();auto(g.gain,[[L-4*Q,0],[L-.03,.12],[L,0]]);s.connect(b).connect(g).connect(MIX);s.start(L-4*Q);s.stop(L+.05)}

console.log('prologue length',L.toFixed(3),'s');
c.startRendering().then(buf=>{const n=buf.length,a=buf.getChannelData(0),b=buf.getChannelData(1);const hdr=Buffer.alloc(44),data=Buffer.alloc(n*8);
  hdr.write('RIFF',0);hdr.writeUInt32LE(36+n*8,4);hdr.write('WAVE',8);hdr.write('fmt ',12);hdr.writeUInt32LE(16,16);hdr.writeUInt16LE(3,20);hdr.writeUInt16LE(2,22);hdr.writeUInt32LE(SR,24);hdr.writeUInt32LE(SR*8,28);hdr.writeUInt16LE(8,32);hdr.writeUInt16LE(32,34);hdr.write('data',36);hdr.writeUInt32LE(n*8,40);
  for(let i=0;i<n;i++){data.writeFloatLE(a[i],i*8);data.writeFloatLE(b[i],i*8+4)}fs.writeFileSync(process.argv[2]||'pro.wav',Buffer.concat([hdr,data]));console.log('done')});
