// ---------- 타이틀 도시 소리: 비 · 도시 웅웅거림 · 네온 · 지나가는 차 · 횡단보도 신호 · 사람 · 천둥 ----------
// 모두 그 자리에서 합성(파일 없음). 화면 속 위치에 맞춰 좌우로, 거리에 맞춰 크기를. 볼륨은 '인트로 소리 볼륨'을 따름
window.mdCitySfx=function(o){
 const camZ=()=>o.cam.position.z;let ac=null,out=null,bus=null,NB=null,ready=false,on=false,want=false;
 const vol=()=>{try{if(LS.get('snd')==='0')return 0;return Math.min(1.5,VOL.intro)}catch(e){return 1}};
 function init(){if(ac)return ready;if(vol()<=0)return false;try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return false}
  out=ac.createGain();out.gain.value=0;const cp=ac.createDynamicsCompressor();cp.threshold.value=-18;cp.ratio.value=3;out.connect(cp);cp.connect(ac.destination);
  bus=ac.createGain();bus.gain.value=1;bus.connect(out);
  NB=ac.createBuffer(2,ac.sampleRate*3,ac.sampleRate);for(let c=0;c<2;c++){const d=NB.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  build();ready=true;return true}
 const now=()=>ac.currentTime;
 const noiseSrc=(off)=>{const s=ac.createBufferSource();s.buffer=NB;s.loop=true;s.start(0,off==null?Math.random()*2.5:off);return s};
 const flt=(type,f,q)=>{const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;if(q!=null)b.Q.value=q;return b};
 const gn=v=>{const g=ac.createGain();g.gain.value=v;return g};
 const pan=p=>{if(ac.createStereoPanner){const n=ac.createStereoPanner();n.pan.value=p;return n}return gn(1)};
 const set=(param,v,tc)=>{try{param.setTargetAtTime(v,now(),tc||.25)}catch(e){param.value=v}};
 // 화면 속 위치 → 좌우 · 크기
 function place(x,z){const dz=Math.max(1,camZ()-z),d=Math.hypot(x*.8,dz);return{p:Math.max(-1,Math.min(1,x/(dz*.75+3))),g:Math.min(1.4,9/(d+3))}}
 // ── 빗방울 고리 버퍼: 짧게 울리고 사라지는 물방울 '톡' 수천 개(높이·세기·길이 제각각) → 진짜 비처럼 오돌토돌
 function rainBuf(sec){const sr=ac.sampleRate,n=Math.floor(sr*sec),d=new Float32Array(n),N=Math.floor(sec*520);
  for(let k=0;k<N;k++){const at=Math.floor(Math.random()*n),big=Math.random(),amp=Math.pow(Math.random(),3.2)*(big>.985?2.2:1)*.5,f=(big>.97?500+Math.random()*900:1400+Math.random()*4800),dec=(.0012+Math.random()*.004)*(big>.97?3:1),L=Math.floor(dec*sr*5);
   let ph=Math.random()*6.28;const w0=6.2832*f/sr,rise=big>.97?1.0006:1;let w=w0;
   for(let i=0;i<L;i++){const j=(at+i)%n,e=Math.exp(-i/(dec*sr));w*=rise;ph+=w;d[j]+=amp*e*(Math.sin(ph)*.7+(Math.random()*2-1)*.3*Math.exp(-i/(.0004*sr)))}}
  let mx=0;for(let i=0;i<n;i++)mx=Math.max(mx,Math.abs(d[i]));const b=ac.createBuffer(1,n,sr),o=b.getChannelData(0);for(let i=0;i<n;i++)o[i]=d[i]/(mx||1)*.9;return b}
 // 바닥 소리: 핑크 잡음(백색보다 훨씬 부드러움)
 function bedBuf(sec){const sr=ac.sampleRate,n=Math.floor(sr*sec),b=ac.createBuffer(1,n,sr),o=b.getChannelData(0);let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;
  for(let i=0;i<n;i++){const w=Math.random()*2-1;b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;o[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11;b6=w*.115926}
  const F=Math.floor(sr*.05);for(let i=0;i<F;i++){const k=i/F;o[i]*=k;o[n-1-i]*=k}return b}
 // ── 계속 흐르는 소리층
 let L={};
 function build(){
  // 비: 쉬익(높은 소리) + 바닥을 두드리는 낮은 소리
  // 지지직(백색 잡음) 대신: 수천 개의 작은 빗방울을 하나하나 미리 그려 둔 고리 두 개(길이를 달리해 반복이 안 들리게) + 낮고 부드러운 바닥 소리
  const g1=gn(0),l1=flt('lowpass',5200),sh=ac.createBiquadFilter();sh.type='highshelf';sh.frequency.value=3000;sh.gain.value=-6;g1.connect(l1);l1.connect(sh);sh.connect(bus);
  [[7.3,-.55],[11.1,.55]].forEach(([sec,p])=>{const s=ac.createBufferSource();s.buffer=rainBuf(sec);s.loop=true;const pn=pan(p);s.connect(pn);pn.connect(g1);s.start(0,Math.random()*sec)});
  const r2=ac.createBufferSource();r2.buffer=bedBuf(9.7);r2.loop=true;const l2=flt('lowpass',900),g2=gn(0);r2.connect(l2);l2.connect(g2);g2.connect(bus);r2.start(0,Math.random()*9);
  // 바람이 불듯 천천히 세졌다 약해짐
  const gust=ac.createOscillator(),gg=gn(.18);gust.frequency.value=.07;gust.connect(gg);gg.connect(g2.gain);gust.start();
  // 먼 도시 웅웅거림: 전기 험 + 먼 차 소리
  const hum=ac.createOscillator();hum.frequency.value=55;const hum2=ac.createOscillator();hum2.frequency.value=110;const hg=gn(0),hg2=gn(0);hum.connect(hg);hum2.connect(hg2);const hl=flt('lowpass',300);hg.connect(hl);hg2.connect(hl);hl.connect(bus);hum.start();hum2.start();
  const tr=noiseSrc(),tl=flt('lowpass',240),tg=gn(0);tr.connect(tl);tl.connect(tg);tg.connect(bus);
  // 네온 지지직(120Hz)
  const nz=ac.createOscillator();nz.type='sawtooth';nz.frequency.value=120;const nb=flt('bandpass',360,5),ng=gn(0);nz.connect(nb);nb.connect(ng);ng.connect(bus);nz.start();
  // 사람들 웅성거림: 말소리 대역 셋을 음절 빠르기로 흔듦
  const cg=gn(0);cg.connect(bus);const crowd=[];[[420,2.2],[760,2.6],[1250,3]].forEach(([f,q],i)=>{const s=noiseSrc(),b=flt('bandpass',f,q),g=gn(.5),lfo=ac.createOscillator(),lg=gn(.45);lfo.frequency.value=3+i*1.3+Math.random();lfo.connect(lg);lg.connect(g.gain);lfo.start();s.connect(b);b.connect(g);g.connect(cg);crowd.push(lfo)});
  L={g1,g2,hum,hg,hg2,tg,ng,cg,crowd}}
 // ── 한 번씩 나는 소리
 function env(g,t,a,h,r,v){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,t+a+h);g.gain.exponentialRampToValueAtTime(.0001,t+a+h+r)}
 function shot({f=1000,f2,q=1,type='bandpass',a=.002,h=0,r=.06,v=.1,p=0,at=0,lp}){const t=now()+at,s=noiseSrc(),b=flt(type,f,q);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+a+h+r);const g=gn(0),pn=pan(p);env(g,t,a,h,r,v);s.connect(b);let n=b;if(lp){const l=flt('lowpass',lp);n.connect(l);n=l}n.connect(g);g.connect(pn);pn.connect(bus);s.stop(t+a+h+r+.05)}
 function tone({f=440,f2,type='sine',a=.003,h=0,r=.1,v=.1,p=0,at=0}){const t=now()+at,s=ac.createOscillator(),g=gn(0),pn=pan(p);s.type=type;s.frequency.setValueAtTime(f,t);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+a+h+r);env(g,t,a,h,r,v);s.connect(g);g.connect(pn);pn.connect(bus);s.start(t);s.stop(t+a+h+r+.05)}
 // 빗방울이 우산·간판·철판에 톡톡
 let dropAcc=0,plinkAcc=0,thT=25+Math.random()*30,stepT=0,sigPh=-1,sigBeep=0;
 // 차: 젖은 길 타이어 쉬익 + 엔진 웅웅. 다가올 땐 높게, 멀어질 땐 낮게
 const carN=new Map();
 function carNodes(C){const s=noiseSrc(),b=flt('bandpass',900,.8),g=gn(0),e=ac.createOscillator(),el=flt('lowpass',C.nice?140:220),eg=gn(0),pn=pan(0);e.type='sawtooth';e.frequency.value=40;s.connect(b);b.connect(g);g.connect(pn);e.connect(el);el.connect(eg);eg.connect(pn);pn.connect(bus);e.start();return{s,b,g,e,eg,pn,px:C.x}}
 function carDrop(n){const t=now();try{n.g.gain.setTargetAtTime(0,t,.2);n.eg.gain.setTargetAtTime(0,t,.2);n.s.stop(t+1);n.e.stop(t+1)}catch(e){}}
 return{
  // 첫 클릭/키 입력 뒤에 켜짐(브라우저 규칙)
  start(){want=true;if(!init())return;on=true;if(ac.state!=='running')ac.resume().catch(()=>{});set(out.gain,.7*vol(),.6)},
  stop(){want=false;on=false;if(!ac)return;set(out.gain,0,.25);setTimeout(()=>{if(!on&&ac&&ac.state==='running')ac.suspend().catch(()=>{})},1500)},
  unlock(){if(want&&(!ac||ac.state!=='running'))this.start()},
  update(dt,s){if(!ready||!on)return;const {P,D,rainK}=s,lit=Math.max(0,P);
   set(L.g1.gain,.16*rainK+.01,.6);set(L.g2.gain,.22*rainK+.02,.6);
   set(L.hg.gain,(.012+.03*lit)*(1-D),.5);set(L.hg2.gain,(.006+.016*lit)*(1-D),.5);set(L.hum.frequency,55*(1-.35*D),.6);
   set(L.tg.gain,(.03+.05*lit)*(1-D*.9),.6);set(L.ng.gain,.009*s.neon,.15);set(L.cg.gain,.05*lit*Math.min(1,s.people/6)*(1-D),.8);
   // 빗방울 · 웅덩이
   
   plinkAcc+=dt*.5*rainK;while(plinkAcc>1){plinkAcc--;const f=700+Math.random()*900;tone({f,f2:f*1.5,a:.001,r:.03,v:.008,p:Math.random()*1.6-.8})}
   // 천둥: 침울하고 비 올 때 가끔. 번개가 먼저 번쩍
   if(lit<.3&&D<.3&&rainK>.5){thT-=dt;if(thT<0){thT=40+Math.random()*50;const far=Math.random(),dl=.8+far*2.2;o.lightning&&o.lightning(.5+.5*(1-far));
     shot({type:'lowpass',f:160,f2:50,a:.08+far*.3,h:.4,r:2.6+far*1.5,v:.32*(1-.5*far),at:dl,p:Math.random()-.5});shot({f:520,q:.7,a:.01,r:.35,v:.07*(1-far),at:dl,p:Math.random()-.5,lp:900})}}
   // 차
   const seen=new Set();for(const C of s.cars){seen.add(C);let n=carN.get(C);if(!n){n=carNodes(C);carN.set(C,n)}const pl=place(C.x,C.z),vx=(C.x-n.px)/Math.max(.001,dt);n.px=C.x;const toward=-Math.sign(C.x)*Math.sign(vx);
    const sp=Math.min(1,C.v/18);set(n.pn.pan,pl.p,.05);set(n.g.gain,(.02+.11*sp)*pl.g*(.6+.4*rainK),.08);set(n.b.frequency,(700+900*sp)*(toward>0?1.12:.88),.12);
    set(n.e.frequency,(C.nice?36:44)+C.v*(C.nice?2.2:1.6),.15);set(n.eg.gain,(.05+.05*sp)*pl.g,.1)}
   for(const [C,n] of carN)if(!seen.has(C)){carDrop(n);carN.delete(C)}
   // 횡단보도: 보행 신호 '띵동' + 시각장애인용 뚜뚜(깜빡일 땐 빨라짐)
   const sg=s.sig;if(sg){if(sg.ph!==sigPh){if(sg.ph===3&&sg.on){const pl=place(6.6,3);tone({f:1046.5,r:.35,v:.05,p:pl.p});tone({f:784,r:.5,v:.05,p:pl.p,at:.22})}sigPh=sg.ph;sigBeep=0}
    if(sg.on&&(sg.ph===3||sg.ph===4)){sigBeep-=dt;if(sigBeep<0){sigBeep=sg.ph===3?.85:.32;const pl=place(6.6,3);tone({f:sg.ph===3?1568:1760,type:'square',a:.002,r:.05,v:.012,p:pl.p})}}}},
  ev(k,a,b,c){if(!ready||!on)return;
   if(k==='step'){stepT=stepT||0;if(performance.now()-stepT<70)return;stepT=performance.now();const pl=place(a,b);if(pl.g<.35)return;shot({f:1400+Math.random()*900,q:1.1,r:.05,v:.06*pl.g*(c||1),p:pl.p,lp:3500});shot({type:'lowpass',f:300,r:.04,v:.05*pl.g,p:pl.p})}
   if(k==='umb'){const pl=place(a,b);if(pl.g<.25)return;shot({f:520,f2:200,q:.9,a:.01,r:.18,v:.16*pl.g,p:pl.p});tone({f:2400,type:'square',a:.001,r:.012,v:.02*pl.g,p:pl.p,at:.02})}
   if(k==='burst'){// 전력 복구: 쿵 + 변압기 웅 올라감 + 가운데서 바깥으로 계전기 딸깍딸깍
    tone({f:70,f2:34,a:.004,r:.6,v:.35});shot({type:'lowpass',f:400,f2:80,a:.004,r:.5,v:.25});tone({f:40,f2:120,type:'sawtooth',a:.3,h:.3,r:.6,v:.05});
    for(let i=0;i<14;i++){const d=i/13,p=(i%2?1:-1)*d;tone({f:2600+Math.random()*900,type:'square',a:.001,r:.01,v:.03*(1-d*.5),p,at:.1+d*1.1});shot({f:1800,q:2,r:.02,v:.05*(1-d*.5),p,at:.1+d*1.1})}}
   if(k==='mood'){if(a===1&&b<1){for(let i=0;i<9;i++){const d=i/8,p=(i%2?1:-1)*d;shot({f:2000+Math.random()*800,q:2,r:.02,v:.035,p,at:d*.9})}tone({f:60,f2:120,type:'sawtooth',a:.4,r:.5,v:.025})}
    if(a===-1&&b>-1){// 정전: 웅 소리가 꺼지며 내려앉음 + 큰 계전기
     tone({f:120,f2:28,type:'sawtooth',a:.01,h:.2,r:1.4,v:.06});shot({type:'lowpass',f:600,r:.12,v:.22});tone({f:180,f2:60,a:.002,r:.18,v:.15});shot({f:3000,q:.8,a:.001,r:.03,v:.08,at:.05})}}}}}
