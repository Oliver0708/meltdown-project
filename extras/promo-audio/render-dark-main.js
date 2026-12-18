// PROJECT MELTDOWN 시네마틱 홍보판
// 음악 쪽은 tools/v2build/idle.js(대기 음악), 효과 쪽은 v1/index.html 엔진(드론·가이거·사이렌·증기·라이저·롤·폭발·파편·휘파람)과
// tools/v2build/meltfx.js(브라운관 꺼짐)의 소리 공식을 그대로 옮김. 임팩트(브람)는 대기 음악 패드와 같은 톱니 화음으로 만듦.
// 구성: 콜드 오픈(긴장) → 후렴1(대기 음악 테마) → 긴장 재상승 → 최종 후렴(테마 + 경보) → 멜트다운 → 여파
const {OfflineAudioContext}=require('node-web-audio-api');
const fs=require('fs');
const SR=48000,IBPM=88,ISTEP=60/IBPM/4,BAR=16*ISTEP,T0=0.05;
const MODE=process.argv[3]||'all';
const mf=m=>440*Math.pow(2,(m-69)/12);
let seed=0x4d454c34;const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const R=(a,b)=>a+rnd()*(b-a);
const T=(bar,pos=0)=>T0+bar*BAR+pos*ISTEP;

const CH={Cm:{v:[48,55,58,62,63],root:36},Ab:{v:[44,51,55,58,60],root:32},Fm:{v:[41,48,51,55,56],root:29},Gm:{v:[43,50,53,58,62],root:31},
 Db:{v:[37,49,53,56,60],root:37},G7:{v:[43,50,53,56,59],root:31}};
const MEL={
 Cm:[[0,0,79,1.4],[0,6,75,.7],[0,10,74,.7],[1,0,72,1.8],[2,0,74,1],[2,6,75,.7],[2,10,79,.9],[3,0,77,1.2],[3,8,75,1.2]],
 Ab:[[0,0,72,1.4],[0,6,75,.7],[0,10,79,.7],[1,0,80,1.8],[2,0,79,1],[2,6,75,.7],[2,10,72,.9],[3,0,75,1.2],[3,8,77,1.2]],
 Fm:[[0,0,80,1.4],[0,6,79,.7],[0,10,77,.7],[1,0,75,1.8],[2,0,72,1],[2,6,75,.7],[2,10,77,.9],[3,0,79,1.2],[3,8,80,1.2]],
 Gm:[[0,0,79,1.4],[0,6,77,.7],[0,10,74,.7],[1,0,70,1.8],[2,0,74,1],[2,6,77,.7],[2,10,79,.9],[3,0,82,1.2],[3,8,74,1.2]],
 Db:[[0,0,77,1.4],[0,6,80,.7],[0,10,84,.7],[1,0,80,1.8],[2,0,77,1],[2,6,73,.7],[2,10,72,.9],[3,0,73,1.2],[3,8,77,1.2]],
 G7:[[0,0,83,1.4],[0,8,80,1],[1,0,77,1.2],[1,8,74,1.2],[2,0,71,1.4],[3,0,74,1.2]],
};
const IARP=[0,2,4,1,3,2,4,3],S16=[0,2,4,7,4,2,5,3,0,2,4,7,9,7,4,2];

// ================= 편곡표 =================
const S=[];
function sec(chords,per,o){chords.forEach((c,ci)=>{for(let i=0;i<per[ci];i++)S.push({ch:c,cb:i,...o})})}
// ① 콜드 오픈 0-7: 첫 박부터 폭발·임팩트·사이렌·가이거, 네박 심장 박동, 필터가 열리며 치솟음
sec(['Cm','Db','Cm','G7'],[2,2,2,2],{st:'desc',sec:'cold',kick:'hb',bass:true});for(let b=4;b<8;b++)S[b].arp='half';S[7].gapEnd=true;
// ② 후렴1 8-23: 대기 음악 테마 그대로 (점화와 함께 긴장 층이 걷힘)
sec(['Cm','Ab','Fm','Gm'],[4,4,4,4],{st:'ch1',sec:'ch1',kick:'k6',arp:'orig',bass:true,hat2:true});for(let b=16;b<24;b++)Object.assign(S[b],{mel:'sparse'});
// ③ 긴장 재상승 24-35: 어두운 진행, 심장 박동만, 드론·가이거·사이렌이 다시 차오름, 끝 4마디 빌드
sec(['Fm','Db','Gm','G7'],[4,4,2,2],{st:'ten',sec:'ten',kick:'hb',arp:'half',mel:'sparse',bass:true});for(let b=32;b<36;b++)S[b].st=5;S[35].gapEnd=true;
// ④ 최종 후렴 36-55: 테마 + 두근두근 킥 + 16분 아르페지오 + 멜로디 + 응답 선율 + 경보, 끝 4마디 G7 폭주
sec(['Cm','Ab','Fm','Gm','G7'],[4,4,4,4,4],{st:'clx',sec:'ch2',kick:'kc',arp:'s16',mel:'full',answer:true,bass:true,hat2:true,spark:true});S[55].gapEnd=true;
// ⑤ 멜트다운 56-57: 폭발 후 정적
sec(['Cm'],[2],{st:'off',sec:'melt'});
// ⑥ 여파 58-72: 브라운관 웅웅, 파편, 느린 종소리 멜로디, 약해지는 맥박, 마지막 Cm9
sec(['Ab','Fm','G7','Cm'],[4,4,2,2],{st:'aft',sec:'aft',bass:true});
S[8].hitAt=S[36].hitAt=true;
S.forEach((b,i)=>{const n=S[i+1];if(!n||b.gapEnd)return;if(['ch1','ch2'].includes(b.sec)){const k=i-S.findIndex(x=>x.sec===b.sec);if(k%8===7&&!n.hitAt&&n.sec===b.sec)b.fill='roll'}});
S[23].fill='stop';
const NB=S.length,FADE_BAR=66,TAIL=9,DUR=T(NB)+TAIL;

const c=new OfflineAudioContext(2,Math.ceil(DUR*SR),SR);
// ---- 버스 ----
const MIX=c.createGain();const MC=c.createDynamicsCompressor();MC.threshold.value=-12;MC.ratio.value=2;MC.attack.value=.005;MC.release.value=.25;MIX.connect(MC).connect(c.destination);
const comp=c.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=3;
const OUT=c.createGain();OUT.gain.value=0;OUT.connect(comp);const MUSG=c.createGain();MUSG.gain.value=MODE==='fx'?0:1;comp.connect(MUSG).connect(MIX);
const FXB=c.createGain();FXB.gain.value=MODE==='music'?0:.5;FXB.connect(MIX);
function irBuf(sec){const n=SR*sec|0,b=c.createBuffer(2,n,SR);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let y=0;for(let i=0;i<n;i++){const u=i/n,k=.85-.7*u;y+=k*((rnd()*2-1)-y);d[i]=y*Math.exp(-i/(SR*sec*.22))*(i<SR*.004?i/(SR*.004):1)}}return b}
const FXRV=c.createConvolver();FXRV.buffer=irBuf(4.5);const FXRI=c.createGain();FXRI.gain.value=.38;FXRI.connect(FXRV).connect(FXB);
const FX=c.createGain();FX.connect(FXB);FX.connect(FXRI);   // 엔진 소리 입구 (마른 소리 + 잔향)
const shaper=k=>{const n=1024,cv=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;cv[i]=Math.tanh(k*x)/Math.tanh(k)}return cv};
const nbuf=(sec,decay)=>{const b=c.createBuffer(1,Math.max(1,SR*sec|0),SR),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(rnd()*2-1)*(decay?Math.exp(-i/(SR*decay)):1);return b};
// 자동화: [[시간,값],...]을 직선으로 잇기
function auto(p,pts){p.cancelScheduledValues(0);p.setValueAtTime(pts[0][1],Math.max(0,pts[0][0]));for(let i=1;i<pts.length;i++)p.linearRampToValueAtTime(pts[i][1],pts[i][0])}

// ================= 대기 음악 그래프 (idle.js) =================
const DL=c.createDelay(2);DL.delayTime.value=ISTEP*3;const fb=c.createGain();fb.gain.value=.38;const dlf=c.createBiquadFilter();dlf.type='lowpass';dlf.frequency.value=2600;DL.connect(dlf).connect(fb).connect(DL);const dw=c.createGain();dw.gain.value=.5;dlf.connect(dw).connect(OUT);
const rvN=c.createConvolver();{const n=SR*3.5|0,b=c.createBuffer(2,n,SR);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(rnd()*2-1)*Math.pow(1-i/n,2.6)}rvN.buffer=b}
const RV=c.createGain();RV.gain.value=.45;RV.connect(rvN).connect(OUT);
const pf=c.createBiquadFilter();pf.type='lowpass';pf.frequency.value=900;pf.Q.value=1.2;const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=.045;lg.gain.value=120;lfo.connect(lg).connect(pf.frequency);lfo.start(0);
const pg=c.createGain();pg.gain.value=0;pf.connect(pg);pg.connect(OUT);pg.connect(RV);
const voices=CH.Cm.v.map((m,k)=>[-7,7].map(dt=>{const o=c.createOscillator();o.type=k===0?'triangle':'sawtooth';o.frequency.value=mf(m);o.detune.value=dt;o.connect(pf);o.start(0);return o}));
const hum=c.createOscillator(),hg=c.createGain(),hl=c.createBiquadFilter();hum.type='sawtooth';hum.frequency.value=mf(36);hl.type='lowpass';hl.frequency.value=140;hg.gain.value=0;hum.connect(hl).connect(hg).connect(OUT);hum.start(0);
const NOISE=nbuf(.5);
function idleNote(t,m,v,dec,type){const o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type=type||'square';o.frequency.value=mf(m);f.type='bandpass';f.frequency.value=Math.min(5000,mf(m)*2);f.Q.value=.9;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0004,t+dec);o.connect(f).connect(g);g.connect(OUT);g.connect(DL);g.connect(RV);o.start(t);o.stop(t+dec+.05)}
function idleThump(t,v){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0005,t+.45);o.connect(g).connect(OUT);o.start(t);o.stop(t+.5)}
function darkNote(t,m,v,dec,type,cut,att){const o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type=o2.type=type||'triangle';o.frequency.value=mf(m);o2.frequency.value=mf(m);o2.detune.value=9;f.type='lowpass';f.frequency.value=cut||800;f.Q.value=.8;const a=att||.008;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0004,t+a+dec);o.connect(f);o2.connect(f);f.connect(g);g.connect(OUT);g.connect(DL);g.connect(RV);o.start(t);o2.start(t);o.stop(t+a+dec+.05);o2.stop(t+a+dec+.05)}
function mSnare(t,v){const s=c.createBufferSource();s.buffer=NOISE;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=950;const g=c.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+.28);s.connect(lp).connect(g);g.connect(OUT);g.connect(RV);s.start(t,rnd()*.3,.3);const o=c.createOscillator(),og=c.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(80,t+.1);og.gain.setValueAtTime(v*.8,t);og.gain.exponentialRampToValueAtTime(.0004,t+.18);o.connect(og).connect(OUT);o.start(t);o.stop(t+.2)}
function idleTick(t,v,f){const s=c.createBufferSource(),h=c.createBiquadFilter(),g=c.createGain();s.buffer=NOISE;h.type='highpass';h.frequency.value=f||7000;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+.03);s.connect(h).connect(g).connect(OUT);s.start(t,rnd()*.4,.05)}
function idleHit(t){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(70,t);o.frequency.exponentialRampToValueAtTime(30,t+1.6);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.55,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+2.2);o.connect(g).connect(OUT);o.start(t);o.stop(t+2.3);
 const s=c.createBufferSource(),f=c.createBiquadFilter(),ng=c.createGain();s.buffer=NOISE;s.loop=true;f.type='highpass';f.frequency.value=5000;ng.gain.setValueAtTime(.1,t);ng.gain.exponentialRampToValueAtTime(.0004,t+2.4);s.connect(f).connect(ng);ng.connect(OUT);ng.connect(RV);s.start(t);s.stop(t+2.5);
 CH.Cm.v.forEach((m,k)=>darkNote(t+k*.012,m,.06,2.2,'sawtooth',700))}
const P={5:[.07,520,120,.07],6:[.055,480,300,.06],desc:[.06,360,80,.07],ch1:[.066,540,300,.07],ten:[.05,360,100,.07],clx:[.066,640,300,.07],off:[0,300,120,0],aft:[.045,300,100,.06]};
function stage(n,t,sweepTo){const [p,cut,lfoD,hu]=P[n];const fast=n==='off';
 pg.gain.cancelScheduledValues(t);pg.gain.setTargetAtTime(p,t,fast?.05:n==='aft'?2.2:.4);
 pf.frequency.cancelScheduledValues(t);if(n===5){pf.frequency.setTargetAtTime(cut,t,.2);pf.frequency.linearRampToValueAtTime(1100,sweepTo-.05)}else pf.frequency.setTargetAtTime(cut,t,.4);
 lg.gain.cancelScheduledValues(t);lg.gain.setTargetAtTime(lfoD,t,.5);
 hg.gain.cancelScheduledValues(t);hg.gain.setTargetAtTime(hu,t,fast?.05:.4)}
OUT.gain.setValueAtTime(.9,0);

// ================= 멜트다운 엔진 소리 (v1/index.html) =================
// 드론: 톱니 둘, f = base·2^(oct·P), 저역통과 180+5000·P^1.3
const PD=[[0,.55],[T(7,12),.82],[T(7,12)+.02,.82],[T(8),.1],[T(24),.12],[T(35,12),.78],[T(36),.5],[T(52),.72],[T(55,14),1],[T(56),1]];
const o1=c.createOscillator(),o2=c.createOscillator(),dlp=c.createBiquadFilter(),dg=c.createGain();o1.type=o2.type='sawtooth';dlp.type='lowpass';dlp.Q.value=6;o1.connect(dlp);o2.connect(dlp);dlp.connect(dg).connect(FX);o1.start(0);o2.start(0);
{const base=32.7,oct=2.5;const f=[],f2=[],lp=[],gn=[];
 for(let t=0;t<=T(56);t+=.05){let p=PD[0][1];for(let i=1;i<PD.length;i++)if(t<=PD[i][0]){const a=PD[i-1],b=PD[i];p=a[1]+(b[1]-a[1])*(t-a[0])/Math.max(1e-6,b[0]-a[0]);break}
  f.push([t,base*2**(oct*p)]);f2.push([t,base*2**(oct*p)*1.012]);lp.push([t,180+5000*Math.pow(p,1.3)]);
  const sec=S[Math.min(NB-1,Math.floor((t-T0)/BAR))]?.sec;const lvl=sec==='ch1'?.12:sec==='melt'||sec==='aft'?0:.5;gn.push([t,.35*lvl*(.3+.7*p)])}
 auto(o1.frequency,f);auto(o2.frequency,f2);auto(dlp.frequency,lp);
 // 폭발 전 정적과 멜트다운에서 끊음
 const g=gn.map(x=>x.slice());auto(dg.gain,g);
 for(const gb of [7,35,55]){dg.gain.cancelScheduledValues(T(gb,12));dg.gain.setTargetAtTime(0,T(gb,12),.012);
  if(gb!==55){const after=gn.filter(x=>x[0]>=T(gb+1));dg.gain.setValueAtTime(0,T(gb+1)-.001);after.forEach(([t,v])=>dg.gain.linearRampToValueAtTime(v,t))}}}
// 가이거: 3ms 딸깍을 포아송 간격으로 (λ가 시간에 따라 변함) — 한 덩어리 버퍼로 미리 계산
const GL=[[0,30],[T(7,12),160],[T(8),300],[T(8)+.6,8],[T(24),15],[T(35,12),180],[T(36),60],[T(52),120],[T(56),500],[T(56)+.05,0],[T(57),0],[T(58),6],[T(70),2],[T(72),.8],[DUR,.5]];
{const n=Math.ceil(DUR*SR),buf=c.createBuffer(1,n,SR),d=buf.getChannelData(0);const lam=t=>{for(let i=1;i<GL.length;i++)if(t<=GL[i][0]){const a=GL[i-1],b=GL[i];return a[1]+(b[1]-a[1])*(t-a[0])/Math.max(1e-6,b[0]-a[0])}return 0};
 let t=.01;const cl=Math.round(SR*.004),dec=SR*.0008;while(t<DUR-.1){const l=lam(t);if(l<.2){t+=.05;continue}const amp=.4+rnd()*.6,i0=Math.floor(t*SR);for(let k=0;k<cl&&i0+k<n;k++)d[i0+k]+=(rnd()*2-1)*Math.exp(-k/dec)*amp;t+=-Math.log(1-rnd())/l}
 const s=c.createBufferSource();s.buffer=buf;const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=900;const glp=c.createBiquadFilter();glp.type='lowpass';glp.frequency.value=3500;const gg=c.createGain();gg.gain.value=.5;s.connect(hp).connect(glp).connect(gg).connect(FX);s.start(0)}
// 사이렌: 660↔880Hz 교대(0.8Hz), 가속 시 빨라지고 높아짐
const SG=[[0,0],[.02,.04],[T(7,12),.05],[T(7,12)+.02,0],[T(28),0],[T(35,12),.04],[T(35,12)+.02,0],[T(36),0],[T(36)+.05,.035],[T(52),.04],[T(55,12),.06],[T(55,12)+.02,0],[DUR,0]];
const ACC=t=>t>=T(52)&&t<T(56)?Math.pow((t-T(52))/(4*BAR),1.5):0;
{const so=c.createOscillator(),slp=c.createBiquadFilter(),sg=c.createGain();so.type='triangle';slp.type='lowpass';slp.frequency.value=7000;so.connect(slp).connect(sg).connect(FX);so.start(0);
 auto(sg.gain,SG.map(([t,v])=>[t,v*.18/.18]));auto(slp.frequency,[[0,1300],[T(28),900],[T(35),1600],[T(36),1800],[DUR,1800]]);
 let ph=0,hi=null;for(let t=0;t<T(56);t+=.005){const G=ACC(t);ph+=.005*.8*(1+5*G);const h=Math.sin(2*Math.PI*ph)>0;if(h!==hi){so.frequency.setTargetAtTime((h?880:660)*(1+.3*G),t,.008);hi=h}}}
// 증기: 대역통과 노이즈, 볼륨 ∝ P²
{const s=c.createBufferSource();s.buffer=nbuf(2);s.loop=true;const bp=c.createBiquadFilter();bp.type='bandpass';bp.Q.value=.7;const ng=c.createGain();s.connect(bp).connect(ng).connect(FX);s.start(0);
 auto(bp.frequency,[[0,700],[T(8),900],[T(24),500],[T(36),900],[T(56),1300],[DUR,1300]]);
 auto(ng.gain,[[0,.09],[T(7,12),.14],[T(7,12)+.02,0],[T(24),0],[T(35,12),.12],[T(35,12)+.02,0],[T(36),0],[T(36)+.1,.08],[T(55,12),.2],[T(55,12)+.02,0],[DUR,0]])}
// 라이저: 대역통과 노이즈 300+8000G², 톱니 110·2^(4G)
const RISE=[[4,8],[32,36],[52,56]];
{const s=c.createBufferSource();s.buffer=nbuf(2);s.loop=true;const rbp=c.createBiquadFilter();rbp.type='bandpass';rbp.Q.value=5;const rg=c.createGain();s.connect(rbp).connect(rg).connect(FX);s.start(0);
 const ro=c.createOscillator();ro.type='sawtooth';const rlp=c.createBiquadFilter();rlp.type='lowpass';rlp.Q.value=4;const rog=c.createGain();ro.connect(rlp).connect(rog).connect(FX);ro.start(0);
 const a=[[0,0]],b=[[0,0]],fr=[[0,300]],of=[[0,110]],ol=[[0,400]];
 RISE.forEach(([s0,s1])=>{const t0=T(s0),t1=T(s1-1,12);for(let k=0;k<=40;k++){const G=k/40,t=t0+(t1-t0)*G;a.push([t,.35*G*G*.5]);b.push([t,.07*G*G*.5]);fr.push([t,200+2600*G*G]);of.push([t,55*2**(4*G)]);ol.push([t,300+1800*G])}
  a.push([t1+.02,0]);b.push([t1+.02,0]);fr.push([t1+.02,300]);of.push([t1+.02,110]);ol.push([t1+.02,400])});
 a.push([DUR,0]);b.push([DUR,0]);auto(rg.gain,a);auto(rog.gain,b);auto(rbp.frequency,fr);auto(ro.frequency,of);auto(rlp.frequency,ol)}
// 스네어 롤: 4분 → 8분 → 16분 → 32분으로 빨라짐
const NZ=nbuf(1);
function envG(t,a,dur){const n=c.createGain();n.gain.setValueAtTime(a,t);n.gain.exponentialRampToValueAtTime(.001,t+dur);return n}
function noiseHit(t,v,type,f,q,dur,bus){const s=c.createBufferSource();s.buffer=NZ;const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;s.connect(b).connect(envG(t,v,dur)).connect(bus||FX);s.start(t,rnd()*.5);s.stop(t+dur+.05)}
function snare(t,v){const o=c.createOscillator();o.frequency.setValueAtTime(240,t);o.frequency.exponentialRampToValueAtTime(170,t+.05);o.connect(envG(t,v*.6,.09)).connect(FX);o.start(t);o.stop(t+.12);noiseHit(t,v,'bandpass',1100,.9,.12)}
RISE.forEach(([s0,s1])=>{const n=(s1-s0)*16;for(let k=0;k<n;k++){const bar=s0+Math.floor(k/16),pos=k%16;if(bar===s1-1&&pos>=12)continue;const gs=k/n,dv=gs>.82?.5:gs>.6?1:gs>.35?2:4;
 if(dv>=1&&k%dv!==0)continue;const t=T(bar,pos);snare(t,.5*(.25+.75*gs));if(dv===.5)snare(t+ISTEP/2,.5*(.25+.75*gs))}});
// 셰퍼드: 8개 사인이 옥타브 간격으로 끝없이 올라가는 착각 (긴장 구간과 마지막 폭주)
{const shg=c.createGain();shg.connect(FX);const os=[],as=[];for(let i=0;i<8;i++){const o=c.createOscillator(),a=c.createGain();a.gain.value=0;o.connect(a).connect(shg);o.start(0);os.push(o);as.push(a)}
 const spans=[[T(24),T(35,12),.05],[T(52),T(55,12),.07]];auto(shg.gain,[[0,0],...spans.flatMap(([a,b,v])=>[[a,0],[a+3,v],[b,v],[b+.02,0]]),[DUR,0]]);
 spans.forEach(([a,b])=>{let ph=0,px=[];for(let t=a;t<b;t+=.04){ph+=.04*.15*(1+2*ACC(t));for(let i=0;i<8;i++){const x=((i+ph)%8+8)%8,fq=27*2**x;if(px[i]!=null&&x<px[i]-4)os[i].frequency.setValueAtTime(fq,t);else os[i].frequency.linearRampToValueAtTime(fq,t);as[i].gain.linearRampToValueAtTime(Math.exp(-(((x-4)/1.6)**2)),t);px[i]=x}}})}
// 폭발 (boom)
function boom(t,v=1){const s=c.createBufferSource();s.buffer=nbuf(3.5);const f=c.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(1600,t);f.frequency.exponentialRampToValueAtTime(60,t+3);s.connect(f).connect(envG(t,1.4*v,3.4)).connect(FX);s.start(t);
 const o=c.createOscillator();o.frequency.setValueAtTime(90,t);o.frequency.exponentialRampToValueAtTime(22,t+2);o.connect(envG(t,1.2*v,2.5)).connect(FX);o.start(t);o.stop(t+2.6)}
// 파편: 금속성 딸랑이 점점 느리고 낮고 작아짐
function debris(t,rest=.78){let f=R(1800,3600),d=R(.22,.4),a=1,tt=t;for(let n=0;n<14&&a>.04;n++){const o=c.createOscillator(),o2=c.createOscillator();o.frequency.value=f;o2.type='triangle';o2.frequency.value=f*1.53;
 o.connect(envG(tt,a*.5*.5,.09)).connect(FX);o2.connect(envG(tt,a*.18*.5,.05)).connect(FX);o.start(tt);o2.start(tt);o.stop(tt+.1);o2.stop(tt+.1);tt+=d;d*=rest;f*=.88;a*=rest}}
// 떨어지는 휘파람
function whistle(t,top=2400,oct=3,len=3){const o=c.createOscillator(),a=c.createGain();o.frequency.setValueAtTime(top,t);o.frequency.exponentialRampToValueAtTime(top*2**-oct,t+len);const v=c.createOscillator(),vg=c.createGain();v.frequency.value=5.5;vg.gain.value=top*.006;v.connect(vg).connect(o.frequency);
 a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(.13*.6,t+.08);a.gain.setValueAtTime(.13*.6,t+len*.85);a.gain.linearRampToValueAtTime(0,t+len);o.connect(a).connect(FX);o.start(t);v.start(t);o.stop(t+len+.05);v.stop(t+len+.05)}
// 브라운관 꺼짐 (meltfx.js collapse)
function collapse(t){const env=(g,t,a,v,r)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+r)};
 const n=c.createBufferSource();n.buffer=nbuf(.3);const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=900;bp.Q.value=.8;const ng=c.createGain();env(ng,t,.005,.35,.18);n.connect(bp).connect(ng).connect(FX);n.start(t);
 const th=c.createOscillator();th.type='sine';th.frequency.setValueAtTime(140,t+.05);th.frequency.exponentialRampToValueAtTime(32,t+.5);const tg=c.createGain();env(tg,t+.05,.006,.9,.45);th.connect(tg).connect(FX);th.start(t+.05);th.stop(t+.7);
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=600;const n2=c.createBufferSource();n2.buffer=nbuf(.5);const g2=c.createGain();env(g2,t+.05,.01,.5,.35);n2.connect(lp).connect(g2).connect(FX);n2.start(t+.05)}
// 꺼진 모니터의 전원 웅웅거림 (meltfx.js hum)
{const g=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;lp.connect(g);g.connect(FX);[60,120,180].forEach((f,i)=>{const x=c.createOscillator();x.type=i?'sine':'sawtooth';x.frequency.value=f;const xg=c.createGain();xg.gain.value=[.5,.35,.2][i];x.connect(xg).connect(lp);x.start(0)});
 auto(g.gain,[[0,0],[T(56)+1.2,0],[T(56)+2.2,.16],[T(66),.12],[T(FADE_BAR),.08],[DUR,0]])}
// 임팩트(브람): 대기 음악 패드와 같은 디튠 톱니로 화음을 한꺼번에, 필터가 확 열렸다 닫힘
function braam(t,ch,v){const C=CH[ch],ns=[C.root,C.root+12,C.root+19,C.v[2]+12,C.v[3]];const lp=c.createBiquadFilter();lp.type='lowpass';lp.Q.value=2;lp.frequency.setValueAtTime(140,t);lp.frequency.exponentialRampToValueAtTime(850,t+.22);lp.frequency.exponentialRampToValueAtTime(220,t+3.8);
 const sh=c.createWaveShaper();sh.curve=shaper(2.2);const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.04);g.gain.setTargetAtTime(v*.55,t+.3,.6);g.gain.exponentialRampToValueAtTime(.0005,t+5);
 lp.connect(sh).connect(g).connect(FX);ns.forEach(m=>[-12,12].forEach(dt=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=mf(m);o.detune.value=dt;const og=c.createGain();og.gain.value=.11;o.connect(og).connect(lp);o.start(t);o.stop(t+5.1)}));
 idleThump(t,.6*v)}

// ================= 큰 사건 =================
boom(T(0)+.01,.9);braam(T(0)+.01,'Cm',1);
[[2,'Db',.7],[4,'Cm',.75],[6,'G7',.9],[8,'Cm',.55],[24,'Fm',.6],[28,'Db',.7],[32,'Gm',.8],[34,'G7',.9],[36,'Cm',1],[40,'Ab',.7],[44,'Fm',.7],[48,'Gm',.75],[52,'G7',.95]].forEach(([b,ch,v])=>braam(T(b)+.01,ch,v));
const TM=T(56);boom(TM+.01,1.1);braam(TM+.01,'Cm',1.1);collapse(TM+.25);

// ================= 음악 스텝 =================
let prev=null,prevCh=null,prevRoot=36;
for(let bar=0;bar<NB;bar++){const B=S[bar],st=B.st,C=CH[B.ch],ch=C.v,tb=T(bar);
 if(st!==prev){let sw=tb;if(st===5){let k=bar;while(k<NB&&S[k].st===5)k++;sw=T(k)}stage(st,tb,sw);prev=st}
 if(B.ch!==prevCh){voices.forEach((os,k)=>os.forEach(o=>o.frequency.setTargetAtTime(mf(ch[k]),tb,bar===0?.01:.6)));prevCh=B.ch}
 const root=B.bass?C.root:36;if(root!==prevRoot){hum.frequency.setTargetAtTime(mf(root),tb,.08);prevRoot=root}
 if(B.hitAt)idleHit(tb+.01);
 if(B.gapEnd){pg.gain.setTargetAtTime(B.sec==='ch2'?0:.012,tb+12*ISTEP,.03);hg.gain.setTargetAtTime(0,tb+12*ISTEP,.03)}
 // 멜로디
 const ms=B.mel?MEL[B.ch]:null;
 if(ms)ms.forEach(([mb,mp,m,d])=>{if(mb!==B.cb%4)return;if(B.mel==='sparse'&&mp!==0)return;if(B.mel==='slow'&&mp!==0&&mp!==8)return;if(B.fill==='stop'&&mp>=8)return;if(B.gapEnd&&mp>=12)return;
  darkNote(tb+mp*ISTEP,m-24,B.mel==='full'?.06:.055,d*1.1,'sawtooth',B.mel==='full'?1150:950,.05);if(B.mel==='full')darkNote(tb+mp*ISTEP,m-12,.022,d,'sawtooth',1300,.05)});
 if(B.answer&&B.cb%2===1&&!B.gapEnd)[8,10,12].forEach((p,k)=>darkNote(tb+p*ISTEP,ch[4-k]-12,.05,.4,'sawtooth',700));
 if(B.sec==='melt')continue;
 if(B.sec==='aft'){ // 여파: 약해지는 맥박, 마지막 종소리
  if(bar===58){let t=tb+1.2,iv=1.05,v=.42;while(t<T(67)&&v>.05){idleThump(t,v);idleThump(t+.26,v*.6);t+=iv;iv*=1.13;v*=.9}}
  continue}
 const N=typeof st==='number'?st:st==='ch1'?6:0;
 let r0=bar,r1=bar;if(N===5){while(r0>0&&S[r0-1].st===5)r0--;while(r1<NB&&S[r1].st===5)r1++}
 for(let pos=0;pos<16;pos++){const t=tb+pos*ISTEP,gap=B.gapEnd&&pos>=12,stop=B.fill==='stop'&&pos>=8,roll=B.fill==='roll'&&pos>=12;
  if(gap)continue;
  
  if(stop)continue;
  if(N===5){if(pos%4===0)idleThump(t,.6)}
  else if(B.kick==='kc'){if(pos===0)idleThump(t,.55);if(pos===3)idleThump(t,.22);if(pos===8)idleThump(t,.45);if(pos===11)idleThump(t,.2)}
  else if(B.kick==='hb'){if(pos===0)idleThump(t,.5);if(pos===3)idleThump(t,.24)}
  else if(B.kick==='k6'){if(pos===0)idleThump(t,.5);if(pos===3)idleThump(t,.22)}
  if(roll&&(pos===12||pos===14))idleThump(t,pos===12?.28:.36);
  const hats=N>=4||B.kick==='k6'||B.kick==='kc';
  if((B.kick==='k6'||B.kick==='kc')&&pos===8)mSnare(t,B.kick==='kc'?.32:.24);if(roll&&pos%2===1)mSnare(t,.16);
  const secI=Math.floor(bar/2)%4,arp=B.arp||(N===5?'orig':null);
  if(arp==='orig'){if(pos%2===0){const i=IARP[(pos/2+secI)%8],m=ch[i%ch.length]+(i>=ch.length?12:0);darkNote(t,m,.07,.3,'triangle',760)}}
  else if(arp==='half'){if(pos%4===0){const i=IARP[(pos/4+secI)%8],m=ch[i%ch.length]+(i>=ch.length?12:0);darkNote(t,m,.07,.45,'triangle',600)}}
  else if(arp==='s16'){const i=S16[pos],m=ch[i%5]+(i>=5?12:0);darkNote(t,m,pos%4===0?.075:.05,pos%2?.16:.24,'sawtooth',pos%4===0?950:780)}
      }}
// 끝
const tf=T(FADE_BAR);pf.frequency.setTargetAtTime(260,tf,2.5);OUT.gain.setTargetAtTime(0,tf+BAR*.5,2.4);FXB.gain.setTargetAtTime(0,tf+BAR,2.6);

c.startRendering().then(buf=>{const L=buf.getChannelData(0),Rr=buf.getChannelData(1),n=L.length;
 const hdr=Buffer.alloc(44),data=Buffer.alloc(n*8);for(let i=0;i<n;i++){data.writeFloatLE(L[i],i*8);data.writeFloatLE(Rr[i],i*8+4)}
 hdr.write('RIFF',0);hdr.writeUInt32LE(36+data.length,4);hdr.write('WAVE',8);hdr.write('fmt ',12);hdr.writeUInt32LE(16,16);hdr.writeUInt16LE(3,20);hdr.writeUInt16LE(2,22);hdr.writeUInt32LE(SR,24);hdr.writeUInt32LE(SR*8,28);hdr.writeUInt16LE(8,32);hdr.writeUInt16LE(32,34);hdr.write('data',36);hdr.writeUInt32LE(data.length,40);
 fs.writeFileSync(process.argv[2]||'raw4.wav',Buffer.concat([hdr,data]));
 let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(Rr[i]));
 console.log('mode',MODE,'bars',NB,'dur',DUR.toFixed(1),'peak',pk.toFixed(3));
 let last='';S.forEach((b,i)=>{const k=b.sec;if(k!==last){process.stdout.write(`${k}@${T(i).toFixed(1)}s `);last=k}});console.log();
}).catch(e=>{console.error(e);process.exit(1)});
