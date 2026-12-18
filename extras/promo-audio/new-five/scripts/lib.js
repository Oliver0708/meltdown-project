// PROJECT MELTDOWN 홍보 음원 공용 라이브러리
// 몸통(트랙마다 다름) + 끝부분(앱에 들어가는 소리: 발소리 → 의자 → 스위치 → 팬 → 전원 → 대기 음악 부팅 인트로)
// 밝은 소리 금지: 높은 금속성 '띵' 소리, 종, 천천히 울리는 멜로디 조각, 카운트다운 없음
const {OfflineAudioContext}=require('node-web-audio-api');
const fs=require('fs');
const SR=48000;
const mf=m=>440*Math.pow(2,(m-69)/12);

function make(DUR,seedInit){
 let seed=seedInit||0x4d454c54;
 const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const R=(a,b)=>a+rnd()*(b-a);
 const c=new OfflineAudioContext(2,Math.ceil(DUR*SR),SR);
 // 마스터: 가벼운 버스 압축만 (최종 음량은 ffmpeg에서 맞춤)
 const MC=c.createDynamicsCompressor();MC.threshold.value=-14;MC.ratio.value=2.2;MC.attack.value=.01;MC.release.value=.3;MC.connect(c.destination);
 const MASTER=c.createGain();MASTER.connect(MC);
 // 잔향: 어두운 큰 공간 (고역이 빨리 죽는 IR)
 function irBuf(sec,dark){const n=SR*sec|0,b=c.createBuffer(2,n,SR);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let y=0;for(let i=0;i<n;i++){const u=i/n,k=(dark||.8)-.65*u;y+=k*((rnd()*2-1)-y);d[i]=y*Math.exp(-i/(SR*sec*.24))*(i<SR*.01?i/(SR*.01):1)}}return b}
 const HALL=c.createConvolver();HALL.buffer=irBuf(6,.55);const HALLin=c.createGain();HALLin.gain.value=1;const hallLP=c.createBiquadFilter();hallLP.type='lowpass';hallLP.frequency.value=3200;HALLin.connect(hallLP).connect(HALL).connect(MASTER);
 const ROOM=c.createConvolver();ROOM.buffer=irBuf(1.6,.7);const ROOMin=c.createGain();ROOMin.connect(ROOM).connect(MASTER);
 // 출력 지점: dry + 잔향 보내기
 function out(dry,hall,room){const g=c.createGain();g.gain.value=dry==null?1:dry;g.connect(MASTER);const n=c.createGain();n.connect(g);if(hall){const h=c.createGain();h.gain.value=hall;n.connect(h).connect(HALLin)}if(room){const r=c.createGain();r.gain.value=room;n.connect(r).connect(ROOMin)}return n}
 const NB=(()=>{const b=c.createBuffer(1,SR*4,SR),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=rnd()*2-1;return b})();
 // 핑크 비슷한 잡음 (거친 고역을 덜어낸 바람/공기용)
 const PB=(()=>{const b=c.createBuffer(1,SR*6,SR),d=b.getChannelData(0);let b0=0,b1=0,b2=0;for(let i=0;i<d.length;i++){const w=rnd()*2-1;b0=.99765*b0+w*.099;b1=.963*b1+w*.2965;b2=.57*b2+w*1.0526;d[i]=(b0+b1+b2+w*.1848)*.2}return b})();
 function auto(p,pts){p.cancelScheduledValues(0);p.setValueAtTime(pts[0][1],Math.max(0,pts[0][0]));for(let i=1;i<pts.length;i++)p.linearRampToValueAtTime(pts[i][1],pts[i][0])}
 function shaperCurve(k){const n=2048,cv=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;cv[i]=Math.tanh(k*x)/Math.tanh(k)}return cv}
 function shaper(k){const w=c.createWaveShaper();w.curve=shaperCurve(k);w.oversample='4x';return w}
 function pan(p,dest){const n=c.createStereoPanner();n.pan.value=p;n.connect(dest);return n}
 function src(buf,t0,t1,loop=true){const s=c.createBufferSource();s.buffer=buf||NB;s.loop=loop;s.start(t0,rnd()*2);s.stop(t1);return s}
 function osc(type,f,t0,t1){const o=c.createOscillator();o.type=type;o.frequency.value=f;o.start(t0);o.stop(t1);return o}
 function filt(type,f,q){const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;if(q!=null)b.Q.value=q;return b}
 function gain(v){const g=c.createGain();g.gain.value=v;return g}
 function env(g,t,a,v,r){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+r)}

 // ---- 소리 재료 ----
 // 잡음 바닥 (바람, 공기, 환기구, 도시의 먼 웅웅)
 function bed({t0,t1,type='lowpass',f=200,q=.7,pts,fpts,dest,buf,pn=0}){const s=src(buf||PB,t0,t1),b=filt(type,f,q),g=gain(0);s.connect(b).connect(g).connect(pn?pan(pn,dest):dest);auto(g.gain,pts);if(fpts)auto(b.frequency,fpts);return {g,b}}
 // 드론: 음마다 톱니 둘을 어긋나게 → 저역 통과
 function drone({t0,t1,notes,type='sawtooth',cut=400,q=1,det=8,pts,cpts,dest,lfo=0,lfoD=0}){const f=filt('lowpass',cut,q),g=gain(0);f.connect(g).connect(dest);auto(g.gain,pts);if(cpts)auto(f.frequency,cpts);
  if(lfo){const l=osc('sine',lfo,t0,t1),lg=gain(lfoD);l.connect(lg).connect(f.frequency)}
  const os=[];notes.forEach(m=>[-det,det].forEach(dt=>{const o=osc(type,mf(m),t0,t1);o.detune.value=dt+R(-2,2);o.connect(f);os.push(o)}));return {f,g,os}}
 // 서브 저음
 function sub({t0,t1,f,pts,dest,type='sine'}){const o=osc(type,f,t0,t1),g=gain(0);o.connect(g).connect(dest);auto(g.gain,pts);return {o,g}}
 // 심장 박동: 쿵-쿵 (낮은 사인 두 번 + 둔탁한 잡음)
 function heart(t,v,dest){[[0,1,58],[.27,.62,50]].forEach(([d,k,f])=>{const o=osc('sine',f,t+d,t+d+.5),g=gain(0);o.frequency.setValueAtTime(f,t+d);o.frequency.exponentialRampToValueAtTime(f*.6,t+d+.2);env(g,t+d,.008,v*k,.32);o.connect(g).connect(dest);
  const s=src(NB,t+d,t+d+.2),b=filt('lowpass',140,.7),g2=gain(0);env(g2,t+d,.004,v*k*.5,.09);s.connect(b).connect(g2).connect(dest)})}
 // 큰 충격: 쓸려 내려가는 잡음 + 아래로 떨어지는 사인
 function boom(t,v,dest,len=4){const s=src(NB,t,t+len+.1),f=filt('lowpass',1400,.6),g=gain(0);f.frequency.setValueAtTime(1400,t);f.frequency.exponentialRampToValueAtTime(50,t+len*.8);env(g,t,.005,v,len);s.connect(f).connect(g).connect(dest);
  const o=osc('sine',62,t,t+len),og=gain(0);o.frequency.setValueAtTime(62,t);o.frequency.exponentialRampToValueAtTime(24,t+len*.7);env(og,t,.006,v*1.1,len*.8);o.connect(og).connect(dest)}
 // 낮은 금관 덩어리 (CS-80 같은 묵직한 '부웅'): 톱니 여럿 + 일그러짐 + 필터가 열렸다 닫힘
 function brass(t,notes,v,len,dest,{open=900,base=140,bend=0,att=.25}={}){const lp=filt('lowpass',base,1.4),ws=shaper(2.2),g=gain(0);lp.frequency.setValueAtTime(base,t);lp.frequency.exponentialRampToValueAtTime(open,t+att);lp.frequency.exponentialRampToValueAtTime(base*1.4,t+len);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att*.6);g.gain.setTargetAtTime(v*.7,t+att,len*.3);g.gain.setTargetAtTime(0,t+len-.4,.3);ws.connect(lp).connect(g).connect(dest);
  notes.forEach(m=>[-11,0,11].forEach(dt=>{const o=osc('sawtooth',mf(m),t,t+len+.5);o.detune.value=dt+R(-3,3);if(bend){o.frequency.setValueAtTime(mf(m),t+len*.5);o.frequency.exponentialRampToValueAtTime(mf(m+bend),t+len)}const og=gain(.3);o.connect(og).connect(ws)}))}
 // 낮은 북 (특정 민속 악기 색이 없는 합성 막 소리)
 function drum(t,v,dest,f0=48,dec=1.2){const o=osc('sine',f0*2.6,t,t+dec+.1),g=gain(0);o.frequency.setValueAtTime(f0*2.6,t);o.frequency.exponentialRampToValueAtTime(f0,t+.07);env(g,t,.003,v,dec);o.connect(g).connect(dest);
  const s=src(NB,t,t+.5),b=filt('bandpass',190,.8),g2=gain(0);env(g2,t,.002,v*.55,.22);s.connect(b).connect(g2).connect(dest);
  const s2=src(NB,t,t+.1),b2=filt('lowpass',900,.7),g3=gain(0);env(g3,t,.001,v*.35,.03);s2.connect(b2).connect(g3).connect(dest)}
 // 눌린 스네어 (밝은 고역 없음)
 function snare(t,v,dest){const s=src(NB,t,t+.4),lp=filt('lowpass',1100,.7),bp=filt('highpass',180),g=gain(0);env(g,t,.002,v,.22);s.connect(bp).connect(lp).connect(g).connect(dest);const o=osc('triangle',150,t,t+.2),og=gain(0);o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(95,t+.1);env(og,t,.002,v*.7,.14);o.connect(og).connect(dest)}
 // 두 음이 번갈아 우는 낮은 경보 (음성 없음, 높이 600Hz 아래)
 function klaxon(t,dur,f1,f2,v,dest,per=.5){const o=osc('square',f1,t,t+dur+.1),lp=filt('lowpass',850,1),g=gain(0);for(let k=0;k*per<dur;k++)o.frequency.setValueAtTime(k%2?f2:f1,t+k*per);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.05);g.gain.setValueAtTime(v,t+dur-.1);g.gain.linearRampToValueAtTime(0,t+dur);o.connect(lp).connect(g).connect(dest);
  const o2=osc('sawtooth',f1*.5,t,t+dur+.1);for(let k=0;k*per<dur;k++)o2.frequency.setValueAtTime((k%2?f2:f1)*.5,t+k*per);const g2=gain(.5);o2.connect(g2).connect(lp)}
 // 사이렌: 낮은 대역에서 천천히 오르내림
 function siren(t0,t1,lo,hi,per,v,dest,fade=1){const o=osc('sawtooth',lo,t0,t1),l=osc('sine',1/per,t0,t1),lg=gain((hi-lo)/2),lp=filt('lowpass',700,1.5),g=gain(0);o.frequency.value=(lo+hi)/2;l.connect(lg).connect(o.frequency);o.connect(lp).connect(g).connect(dest);
  g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+fade);g.gain.setValueAtTime(v,t1-fade);g.gain.linearRampToValueAtTime(0,t1);return g}
 // 낮은 남성 합창 같은 패드 (모음 '우/오'의 포먼트, 노래 선율 없이 지속음만)
 const VOW={u:[[300,1],[870,.35],[2240,.08]],o:[[420,1],[800,.5],[2600,.07]],a:[[700,1],[1150,.55],[2700,.1]]};
 function choir({t0,t1,notes,pts,dest,vowel='u',vpts}){const sum=gain(1),lp=filt('lowpass',1800,.7),g=gain(0);const fs_=VOW[vowel].map(([f,a])=>{const b=filt('bandpass',f,6),bg=gain(a*3);sum.connect(b).connect(bg).connect(lp);return b});lp.connect(g).connect(dest);auto(g.gain,pts);
  notes.forEach(m=>{for(let k=0;k<3;k++){const o=osc('sawtooth',mf(m),t0,t1);o.detune.value=R(-14,14);const vb=osc('sine',R(4.2,5.4),t0,t1),vg=gain(mf(m)*.006);vb.connect(vg).connect(o.frequency);const og=gain(.18);o.connect(og).connect(sum)}});return {g,fs:fs_}}
 // 쇳덩이가 신음하는 소리: 잡음을 좁은 대역으로 천천히 쓸고 살짝 일그러뜨림 (낮은 대역만)
 function groan(t,dur,f0,f1,v,dest){const s=src(NB,t,t+dur+.1),b=filt('bandpass',f0,22),b2=filt('bandpass',f0*1.47,18),ws=shaper(3),lp=filt('lowpass',900,.7),g=gain(0);b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+dur);b2.frequency.setValueAtTime(f0*1.47,t);b2.frequency.exponentialRampToValueAtTime(f1*1.47,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+dur*.3);g.gain.linearRampToValueAtTime(v*.6,t+dur*.8);g.gain.linearRampToValueAtTime(0,t+dur);const bg=gain(4);s.connect(b).connect(bg).connect(ws);s.connect(b2).connect(ws);ws.connect(lp).connect(g).connect(dest)}
 // 변압기 / 공조기 웅웅: 기본음 + 배음, 아주 느린 흔들림
 function hum({t0,t1,f=50,harm=[1,.5,.35,.2,.12,.08],pts,dest,wob=.3}){const sum=gain(1),lp=filt('lowpass',600,.7),g=gain(0);sum.connect(lp).connect(g).connect(dest);auto(g.gain,pts);
  harm.forEach((a,i)=>{const o=osc(i%2?'triangle':'sine',f*(i+1),t0,t1);o.detune.value=R(-6,6);const og=gain(a*.3);const am=osc('sine',R(.05,.4)*wob+.01,t0,t1),amg=gain(a*.1);am.connect(amg).connect(og.gain);o.connect(og).connect(sum)});return {g,lp}}
 // 김 빠지는 소리 (고역을 깎은 잡음)
 function hiss(t,dur,v,dest,f=2200){const s=src(NB,t,t+dur+.1),b=filt('bandpass',f,.6),lp=filt('lowpass',3000,.7),g=gain(0);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.05);g.gain.exponentialRampToValueAtTime(.0005,t+dur);s.connect(b).connect(lp).connect(g).connect(dest)}
 // 셰퍼드 톤: 끝없이 내려가거나 올라가는 느낌 (낮은 대역)
 function shepard({t0,t1,dir=1,rate=.05,lo=40,oct=5,v,pts,dest}){const g=gain(0),lp=filt('lowpass',900,.6);lp.connect(g).connect(dest);auto(g.gain,pts||[[t0,0],[t0+3,v],[t1-2,v],[t1,0]]);
  const step=1/240;for(let k=0;k<oct;k++){const o=osc('triangle',lo,t0,t1),og=gain(0);o.connect(og).connect(lp);
   for(let t=t0;t<=t1;t+=step*12){const ph=((k/oct+dir*rate*(t-t0))%1+1)%1,f=lo*Math.pow(2,ph*oct),a=Math.exp(-Math.pow((ph-.5)*3.2,2));o.frequency.setValueAtTime(f,t);og.gain.setValueAtTime(a*.25,t)}}}
 // 소리가 차오르는 잡음 (위로 1.6kHz 까지만)
 function swell(t,dur,v,dest,f0=120,f1=1600){const s=src(PB,t,t+dur+.1),b=filt('bandpass',f0,1.2),g=gain(0);b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+dur*.92);g.gain.linearRampToValueAtTime(0,t+dur);s.connect(b).connect(g).connect(dest)}
 // 거꾸로 빨려 들어가는 잡음 (충격 앞)
 function suck(t,dur,v,dest){const s=src(NB,t-dur,t+.05),f=filt('lowpass',90,.8),g=gain(0);f.frequency.setValueAtTime(90,t-dur);f.frequency.exponentialRampToValueAtTime(2200,t);g.gain.setValueAtTime(0,t-dur);g.gain.exponentialRampToValueAtTime(v,t-.01);g.gain.linearRampToValueAtTime(0,t);s.connect(f).connect(g).connect(dest)}

 // ---- 끝부분: 지금의 PROJECT MELTDOWN 에 들어가는 소리 ----
 // tW: 발소리가 시작되는 시각. 돌려주는 값: 대기 음악이 끝나는 시각
 function ending(tW,{tailBars=6,lvl=1}={}){
  const o=gain(.55*lvl);o.connect(MASTER);const oRoom=gain(.12*lvl);oRoom.connect(ROOMin);const W=gain(1);W.connect(o);W.connect(oRoom);
  const t=tW+.05;
  const nz=(st,type,f,q,v,a,r,dest,f2)=>{const n=src(NB,st,st+a+r+.05),fl=filt(type,f,q);fl.frequency.setValueAtTime(f,st);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,st+a+r);const g=gain(0);g.gain.setValueAtTime(0,st);g.gain.linearRampToValueAtTime(v,st+a);g.gain.exponentialRampToValueAtTime(.0001,st+a+r);n.connect(fl).connect(g).connect(dest||W)};
  const tn=(st,type,f,f2,v,a,r,dest)=>{const s_=osc(type,f,st,st+a+r+.05),g=gain(0);s_.frequency.setValueAtTime(f,st);if(f2)s_.frequency.exponentialRampToValueAtTime(f2,st+a+r);g.gain.setValueAtTime(0,st);g.gain.linearRampToValueAtTime(v,st+a);g.gain.exponentialRampToValueAtTime(.0001,st+a+r);s_.connect(g).connect(dest||W)};
  // 텅 빈 방의 아주 낮은 공기
  {const n=src(NB,t,t+6.3),fl=filt('lowpass',160),g=gain(0);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+1);g.gain.setValueAtTime(.12,t+5);g.gain.linearRampToValueAtTime(0,t+6.2);n.connect(fl).connect(g).connect(W)}
  // 발소리: 왼쪽 멀리서 점점 가까이
  [[.7,-.7,.25],[1.25,-.55,.38],[1.8,-.4,.52],[2.33,-.26,.68],[2.85,-.12,.84],[3.32,0,1]].forEach(([at,p,v])=>{const st=t+at,dn=pan(p,W);
   tn(st,'sine',78,44,.5*v,.004,.09,dn);nz(st,'bandpass',650,1.1,.16*v,.003,.07,dn);nz(st+.07,'bandpass',2100,1.6,.07*v,.002,.03,dn);nz(st+.02,'lowpass',300,.7,.12*v,.004,.1,dn)});
  // 의자 삐걱
  {const st=t+3.78,s_=osc('sawtooth',190,st,st+.45),lfo=osc('sine',23,st,st+.45),lg=gain(40),fl=filt('bandpass',950,9),g=gain(0);lfo.connect(lg).connect(s_.frequency);
   g.gain.setValueAtTime(0,st);g.gain.linearRampToValueAtTime(.1,st+.08);g.gain.linearRampToValueAtTime(.06,st+.3);g.gain.linearRampToValueAtTime(0,st+.42);s_.connect(fl).connect(g).connect(W);nz(st+.35,'lowpass',260,.7,.18,.004,.12)}
  // 컴퓨터 스위치 딸깍
  {const st=t+4.4;nz(st,'bandpass',3200,2.4,.6,.0005,.014);tn(st,'triangle',1250,0,.12,.0005,.03);nz(st+.09,'bandpass',2600,2.4,.32,.0005,.012)}
  // 본체 팬 + 낮은 웅
  {const st=t+4.5,n=src(NB,st,st+2.7),fl=filt('lowpass',150);fl.frequency.setValueAtTime(150,st);fl.frequency.exponentialRampToValueAtTime(900,st+1.3);const g=gain(0);g.gain.setValueAtTime(0,st);g.gain.linearRampToValueAtTime(.16,st+1.1);g.gain.setValueAtTime(.16,st+1.6);g.gain.linearRampToValueAtTime(0,st+2.6);n.connect(fl).connect(g).connect(W);
   const s_=osc('sine',55,st,st+2.7),g2=gain(0);s_.frequency.setValueAtTime(55,st);s_.frequency.exponentialRampToValueAtTime(170,st+1.4);g2.gain.setValueAtTime(0,st);g2.gain.linearRampToValueAtTime(.05,st+1);g2.gain.linearRampToValueAtTime(0,st+2.6);s_.connect(g2).connect(W)}
  // 하드디스크 드르륵
  [4.85,4.93,5.0,5.16,5.22,5.36].forEach(at=>nz(t+at,'bandpass',3800+rnd()*1200,3,.09,.001,.014));
  // 부팅음 '삑' (앱 그대로, 작게)
  tn(t+5.52,'square',1000,0,.03,.003,.13);
  // CRT 전원
  const tp=t+6.4;
  {nz(tp,'lowpass',900,.7,.9*.5,.004,.06);tn(tp,'sine',70,38,.6*.5,.005,.45);tn(tp+.05,'sine',9200,0,.006,.01,1.4);
   const s_=osc('sine',55,tp+.08,tp+1),g=gain(0),l=osc('sine',9,tp+.08,tp+1),lg=gain(.25*.5);l.connect(lg).connect(g.gain);g.gain.setValueAtTime(.3*.5,tp+.08);g.gain.exponentialRampToValueAtTime(.001,tp+.9);s_.connect(g).connect(W)}
  // ---- 대기 음악 부팅 인트로 (idle.js 그대로 옮김) ----
  const IBPM=88,ISTEP=60/IBPM/4,BT=16*ISTEP;const t0=tp+.06;
  const IO=gain(0);IO.connect(MASTER);const icomp=c.createDynamicsCompressor();icomp.threshold.value=-18;icomp.ratio.value=3;const IOUT=gain(1);IOUT.connect(icomp).connect(IO);
  IO.gain.setValueAtTime(0,t0);IO.gain.setTargetAtTime(.9*lvl,t0,.4);
  const ICH=[[48,55,58,62,63],[44,51,55,58,60],[41,48,51,55,56],[43,50,53,58,62]];
  const dl=c.createDelay(2);dl.delayTime.value=ISTEP*3;const fb=gain(.38),dlf=filt('lowpass',2600);dl.connect(dlf).connect(fb).connect(dl);const dw=gain(.5);dlf.connect(dw).connect(IOUT);
  const rv=c.createConvolver();{const n=SR*3.5|0,b=c.createBuffer(2,n,SR);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(rnd()*2-1)*Math.pow(1-i/n,2.6)}rv.buffer=b}const RVg=gain(.45);RVg.connect(rv).connect(IOUT);
  const tEnd0=t0+(8+tailBars)*BT+6;
  const pf=filt('lowpass',600,1.2),lfo=osc('sine',.045,t0,tEnd0),lg=gain(120);lfo.connect(lg).connect(pf.frequency);
  const pg=gain(0);pf.connect(pg);pg.connect(IOUT);pg.connect(RVg);
  const voices=ICH[0].map((m,k)=>[-7,7].map(dt=>{const o2=osc(k===0?'triangle':'sawtooth',mf(m),t0,tEnd0);o2.detune.value=dt;o2.connect(pf);return o2}));
  const hm=osc('sawtooth',mf(36),t0,tEnd0),hg=gain(0),hl=filt('lowpass',140);hm.connect(hl).connect(hg).connect(IOUT);
  const idleNote=(tt,m,v,dec,type)=>{const o2=osc(type||'square',mf(m),tt,tt+dec+.05),g=gain(0),f=filt('bandpass',Math.min(5000,mf(m)*2),.9);g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(v,tt+.005);g.gain.exponentialRampToValueAtTime(.0004,tt+dec);o2.connect(f).connect(g);g.connect(IOUT);g.connect(dl);g.connect(RVg)};
  const idleThump=(tt,v)=>{const o2=osc('sine',95,tt,tt+.5),g=gain(0);o2.frequency.setValueAtTime(95,tt);o2.frequency.exponentialRampToValueAtTime(42,tt+.12);g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(v,tt+.006);g.gain.exponentialRampToValueAtTime(.0005,tt+.45);o2.connect(g).connect(IOUT)};
  const idleTick=(tt,v,f)=>{const s=src(NB,tt,tt+.05),h=filt('highpass',f||7000),g=gain(0);g.gain.setValueAtTime(v,tt);g.gain.exponentialRampToValueAtTime(.0004,tt+.03);s.connect(h).connect(g).connect(IOUT)};
  const idleHit=tt=>{const o2=osc('sine',70,tt,tt+2.3),g=gain(0);o2.frequency.setValueAtTime(70,tt);o2.frequency.exponentialRampToValueAtTime(30,tt+1.6);g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(.55,tt+.01);g.gain.exponentialRampToValueAtTime(.0005,tt+2.2);o2.connect(g).connect(IOUT);
   const s=src(NB,tt,tt+2.5),f=filt('highpass',5000),ng=gain(0);ng.gain.setValueAtTime(.1,tt);ng.gain.exponentialRampToValueAtTime(.0004,tt+2.4);s.connect(f).connect(ng);ng.connect(IOUT);ng.connect(RVg);
   ICH[0].forEach((m,k)=>idleNote(tt+k*.012,m+12,.05,2.2,'sawtooth'))};
  const PADV=[0,.045,.055,.062,.07,.08,.055],CUT=[0,300,380,460,560,900,600];
  const stageAt=(n,tt)=>{pg.gain.setTargetAtTime(PADV[n],tt,n===1?2.2:.6);if(n===5){pf.frequency.setTargetAtTime(CUT[n],tt,.2);pf.frequency.linearRampToValueAtTime(2400,t0+8*BT-.05)}else pf.frequency.setTargetAtTime(CUT[n],tt,.5);lg.gain.setTargetAtTime(n===6?380:120,tt,.5);hg.gain.setTargetAtTime(n===1?.07:.05,tt,.5)};
  pg.gain.setValueAtTime(0,t0);hg.gain.setValueAtTime(0,t0);
  stageAt(1,t0);stageAt(3,t0+3*BT);stageAt(4,t0+4*BT);stageAt(5,t0+6*BT);
  const tHit=t0+8*BT;pf.frequency.cancelScheduledValues(tHit);pf.frequency.setValueAtTime(2400,tHit);stageAt(6,tHit);idleHit(tHit);
  const stageOf=b=>b<3?1:b<4?3:b<6?4:b<8?5:6;
  const IARP=[0,2,4,1,3,2,4,3];const gapA=7*16+12,gapB=8*16;
  const NBARS=8+tailBars;
  for(let s=0;s<NBARS*16;s++){const tt=t0+s*ISTEP,bar=Math.floor(s/16),pos=s%16,ch=ICH[(Math.floor((bar+8)/4))%4],st=stageOf(bar),gap=s>=gapA&&s<gapB;
   if(pos===0&&(bar+8)%4===0)voices.forEach((os,k)=>os.forEach(o2=>o2.frequency.setTargetAtTime(mf(ch[k]),tt,.6)));
   if(gap)continue;
   if(st===5){if(pos%4===0)idleThump(tt,.6)}else if(st>=2){if(pos===0)idleThump(tt,.5);if(st>=4&&pos===3)idleThump(tt,.22)}
   if(st>=4){if(pos%4===2)idleTick(tt,st===5?.08:.05);if(rnd()<.06)idleTick(tt+rnd()*ISTEP,.09,4000)}
   const sec=Math.floor(bar/2)%4,pr=st<3?0:st===3?.3:(sec===3&&st===6?.35:.8);
   if(pos%2===0&&rnd()<pr){const i=IARP[(pos/2+sec)%8],m=ch[i%ch.length]+12+(i>=ch.length?12:0);idleNote(tt,m,.045,.22)}
   if(st===5&&pos%2===1)idleNote(tt,ch[0]+24,.02,.12);
   if(st>=4&&pos===14&&bar%2===1)idleNote(tt,ch[4]+24,.03,.9,'sine')}
  // 앱 부팅 화면에서 나는 효과음 몇 개 (밝은 '삑' 류는 빼고 낮은 것만)
  const fan=src(NB,tp+.95,tHit+2),ff=filt('lowpass',80),fg=gain(0);ff.frequency.setValueAtTime(80,tp+.95);ff.frequency.linearRampToValueAtTime(320,tp+3.45);fg.gain.setValueAtTime(0,tp+.95);fg.gain.linearRampToValueAtTime(.3*.35,tp+2.95);fg.gain.setTargetAtTime(0,tHit,.4);fan.connect(ff).connect(fg).connect(W);
  const fh=osc('sawtooth',40,tp+.95,tHit+2),fhg=gain(.018*.5),fhl=filt('lowpass',400);fh.frequency.setValueAtTime(40,tp+.95);fh.frequency.linearRampToValueAtTime(118,tp+3.45);fh.connect(fhl).connect(fhg).connect(fg);
  [1.6,1.95].forEach(b=>{const st=t0+b*BT;for(let i=0;i<6;i++)nz(st+i*.055+rnd()*.03,'bandpass',900+rnd()*900,1.5,.5*.35,.004,.035)});
  [2.35,2.5,2.75].forEach(b=>{const st=t0+b*BT,s_=osc('square',220,st,st+.13),lp=filt('lowpass',1200),g=gain(0);env(g,st,.004,.12*.35,.12);s_.connect(lp).connect(g).connect(W)});
  const tEnd=t0+NBARS*BT;
  // 대기 음악은 마지막 3마디 동안 천천히 사라짐
  IO.gain.setTargetAtTime(0,tEnd-3*BT,BT*.9);
  return {tEnd:tEnd+3,tHit,t0,tp};
 }
 async function render(path){const buf=await c.startRendering();const L=buf.getChannelData(0),Rr=buf.getChannelData(1),n=L.length;
  const b=Buffer.alloc(44+n*8);b.write('RIFF',0);b.writeUInt32LE(36+n*8,4);b.write('WAVE',8);b.write('fmt ',12);b.writeUInt32LE(16,16);b.writeUInt16LE(3,20);b.writeUInt16LE(2,22);b.writeUInt32LE(SR,24);b.writeUInt32LE(SR*8,28);b.writeUInt16LE(8,32);b.writeUInt16LE(32,34);b.write('data',36);b.writeUInt32LE(n*8,40);
  for(let i=0;i<n;i++){b.writeFloatLE(L[i],44+i*8);b.writeFloatLE(Rr[i],48+i*8)}fs.writeFileSync(path,b);let pk=0;for(let i=0;i<n;i+=4)pk=Math.max(pk,Math.abs(L[i]),Math.abs(Rr[i]));console.log('wrote',path,(n/SR).toFixed(1)+'s','peak',pk.toFixed(3))}
 return {c,SR,mf,rnd,R,MASTER,HALLin,ROOMin,out,NB,PB,auto,shaper,pan,src,osc,filt,gain,env,bed,drone,sub,heart,boom,brass,drum,snare,klaxon,siren,choir,groan,hum,hiss,shepard,swell,suck,ending,render};
}
module.exports={make,mf,SR};
