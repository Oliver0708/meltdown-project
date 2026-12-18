// D. MACHINE — 사일런트 힐 · 공포 영화 'The Battery'식 '느리게 늘인 기계 소리'
// 변압기와 공조기의 웅웅, 거대한 기계가 느리게 한 바퀴씩 도는 소리, 빈 복도의 겹친 사이렌, 공업용 리듬 → 전원이 나가며 모든 것이 아래로 꺼짐
const {make}=require('./lib');
const tW=160,DUR=tW+52;
const L=make(DUR,0xD0D0);
const {c,out,bed,drone,sub,heart,boom,drum,snare,siren,groan,hum,hiss,swell,R,rnd,osc,gain,filt,src,shaper,auto}=L;
const BUS=out(1,.3,.2),WET=out(.7,.75,0),DRY=out(1,0,0),HALLW=out(.35,1.2,0);
const S1=26,S2=72,S3=128,OFF=150;
// 정전 시 모든 기계 소리가 함께 꺼지도록 묶음 (음 높이도 함께 내려감)
const MACH=L.gain(1);MACH.connect(BUS);MACH.gain.setValueAtTime(1,OFF);MACH.gain.linearRampToValueAtTime(.0,OFF+2.8);
const PITCH=[];   // 정전 때 아래로 미끄러질 발진기들
function pdown(o){PITCH.push(o);return o}
// 변압기: 60Hz 와 60.7Hz 가 맞부딪혀 '우웅-우웅' 하고 맥놀이
[[60,.09],[60.7,.075],[120,.07],[180.9,.05],[240,.035],[300.5,.02]].forEach(([f,a])=>{const o=pdown(osc('sine',f,0,OFF+3)),g=gain(0);o.connect(g).connect(MACH);auto(g.gain,[[0,0],[5,a],[S3,a*1.25],[OFF,a*1.3]]);o.frequency.setValueAtTime(f,S3);o.frequency.linearRampToValueAtTime(f*1.06,OFF)});
// 공조기: 낮은 바람 + 팬 날개의 떨림
{const s=src(L.PB,0,OFF+3),b=filt('lowpass',1000,.6),g=gain(0),am=osc('sine',7.3,0,OFF+3),ag=gain(.05);am.connect(ag).connect(g.gain);s.connect(b).connect(g).connect(MACH);auto(g.gain,[[0,0],[4,.2],[OFF,.24]])}
// 거대한 기계가 한 바퀴 도는 소리: 피스톤 '쿵' + 쇠 신음 + 김 — 주기가 점점 짧아짐
{let t=2,per=3.4;while(t<OFF-.5){const v=Math.min(1,.55+t/300);drum(t,.34*v,MACH,44,1.1);const s=src(L.NB,t+.18,t+.9),b=filt('bandpass',320,3),ws=shaper(4),g=gain(0);L.env(g,t+.18,.01,.07*v,.5);s.connect(b).connect(ws).connect(g).connect(MACH);
  if(per>1.4)hiss(t+per*.55,per*.35,.03*v,MACH,1300);if(rnd()<.3)groan(t+.3,per*.8,R(110,160),R(60,90),.07*v,MACH);
  t+=per;per=t<S2?Math.max(2.6,per*.992):t<S3?Math.max(1.9,per*.99):Math.max(.62,per*.93)}}
// 심장 박동: 52 → 90
{let t=S1;while(t<OFF){const bpm=t<S2?52:t<S3?52+(t-S2)/(S3-S2)*38:90+(t-S3)*1.2;heart(t,.4,DRY);t+=60/bpm}}
// 빈 복도에서 겹쳐 우는 사이렌들 (멀리, 잔향 위주)
siren(S1+8,OFF,170,230,9,.05,HALLW,6);siren(S1+20,OFF,120,190,13,.05,HALLW,8);siren(S2+10,OFF,210,300,7,.04,HALLW,6);
// 쇠를 긁는 소리
[S1+14,S1+33,S2+3,S2+24,S2+41,S3+4,S3+12].forEach(t=>groan(t,R(3,5),R(200,260),R(50,80),.13,WET));
// 공업용 리듬: 일그러진 킥 + 둔탁한 쇳덩이 + 저음 톱니 덩어리 (96BPM)
{const sp=60/96/2;const K=[1,0,0,1,0,0,1,0,0,0,1,0,1,0,0,0],M=[0,0,1,0,0,0,0,1,0,0,0,0,0,0,1,1],B=[1,1,0,1,1,0,1,0,1,1,0,1,1,0,1,0];
 const kd=L.gain(1),kws=shaper(5),klp=filt('lowpass',1400);const kg=gain(.55);kd.connect(kws).connect(klp).connect(kg).connect(MACH);
 const bf=filt('lowpass',420,2.5),bg=gain(0),bws=shaper(3);bws.connect(bf).connect(bg).connect(MACH);auto(bg.gain,[[S2,0],[S2+4,.11],[OFF,.14]]);
 const bo=pdown(osc('sawtooth',32.7,S2,OFF+3)),bo2=pdown(osc('sawtooth',32.9,S2,OFF+3)),bgate=gain(0);bo.connect(bgate);bo2.connect(bgate);bgate.connect(bws);
 let k=0;for(let t=S2;t<OFF-.1;t+=sp,k++){const i=k%16,bar=Math.floor(k/16);const late=t>S3;
  if(K[i]||(late&&i%4===0)){drum(t,.36,kd,46,.45);drum(t+.004,.18,kd,100,.18)}
  if(M[i]&&bar%2===1||late&&M[i]){const s=src(L.NB,t,t+.3),b=filt('bandpass',420,2),ws=shaper(6),lp=filt('lowpass',1200),g=gain(0);L.env(g,t,.002,.12,.18);s.connect(b).connect(ws).connect(lp).connect(g).connect(WET)}
  if(i===4||i===12)snare(t,.16,WET);
  if(B[i]){bgate.gain.setValueAtTime(.6,t);bgate.gain.setTargetAtTime(0,t+sp*.6,.03)}
  // 4마디마다 반음 위로 비빔 (C → Db)
  const f=(bar%4===3&&i>=8)?34.65:32.7;bo.frequency.setValueAtTime(f,t);bo2.frequency.setValueAtTime(f*1.006,t)}}
drone({t0:S2,t1:OFF+3,notes:[24,31],cut:220,pts:[[S2,0],[S2+6,.06],[OFF,.08]],dest:MACH}).os.forEach(pdown);
sub({t0:S1,t1:OFF+3,f:30.8,pts:[[S1,0],[S1+10,.04],[OFF,.06]],dest:MACH});
swell(S3+8,OFF-S3-8,.15,BUS,100,1400);
// 정전: 모든 발진기가 두 옥타브 아래로 미끄러지며 꺼짐
PITCH.forEach(o=>{const f=o.frequency.value;o.frequency.cancelScheduledValues(OFF);o.frequency.setValueAtTime(o.frequency.value,OFF);o.frequency.exponentialRampToValueAtTime(Math.max(8,f*.25),OFF+2.8)});
// 꺼지는 순간의 '툭' 과 계전기 소리 (낮게)
drum(OFF,.4,WET,30,2);{const s=src(L.NB,OFF+2.9,OFF+3.1),b=filt('bandpass',900,2),g=gain(0);L.env(g,OFF+2.9,.001,.12,.05);s.connect(b).connect(g).connect(DRY)}
bed({t0:OFF+3,t1:tW+2,f:120,pts:[[OFF+3,0],[OFF+5,.06],[tW+1.5,0]],dest:DRY});
const E=L.ending(tW,{tailBars:6,lvl:1.35});
console.log('ending',E);
L.render(process.argv[2]||'/home/user/render/promo/D.wav');
