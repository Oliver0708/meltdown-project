// A. EMERGENCY LEVEL — 로보토미 코퍼레이션식 '조용한 시설 → 세 번의 경보 → 붕괴'
// 차갑고 평온한 시설 소리가 오래 깔리다가, 경보가 세 단계로만 올라가고(내려가지 않음) 정점에서 모든 소리가 끊김
const {make}=require('./lib');
const tW=166,DUR=tW+52;
const L=make(DUR,0xA11A);
const {c,out,bed,drone,sub,heart,boom,brass,drum,snare,klaxon,siren,choir,groan,hum,hiss,shepard,swell,suck,R,rnd}=L;
const BUS=out(1,.25,.15),WET=out(.7,.6,0),DRY=out(1,0,0);
const T1=42,T2=84,T3=122,CUT=160;
// 바닥: 환기구 바람 + 50Hz 전원 웅웅 (끝까지, 컷에서 함께 꺼짐)
bed({t0:0,t1:CUT+3,f:320,q:.5,pts:[[0,0],[6,.22],[T3,.26],[CUT,.26],[CUT+.03,0]],dest:BUS});
hum({t0:0,t1:CUT+4,f:50,pts:[[0,0],[8,.26],[CUT,.3],[CUT+.03,0]],dest:BUS});
// 차가운 패드: C2·G2·Eb3, 점점 어긋난 음이 끼어듦
drone({t0:0,t1:CUT+.1,notes:[36,43,51],cut:260,pts:[[0,0],[10,.09],[T1,.1],[T2,.12],[T3,.14],[CUT,.16],[CUT+.03,0]],cpts:[[0,200],[T1,320],[T2,420],[T3,560],[CUT,700]],dest:BUS});
drone({t0:T1,t1:CUT+.1,notes:[44,50],cut:300,det:14,pts:[[T1,0],[T1+10,.06],[T2,.08],[CUT,.12],[CUT+.03,0]],dest:BUS});   // Ab·D: 불안한 음
drone({t0:T2,t1:CUT+.1,notes:[37,49],cut:340,det:18,pts:[[T2,0],[T2+8,.06],[CUT,.1],[CUT+.03,0]],dest:BUS});              // Db: 반음 부딪힘
sub({t0:0,t1:CUT+.1,f:32.7,pts:[[0,0],[12,.08],[T3,.1],[CUT,.1],[CUT+.03,0]],dest:DRY});
// 시설의 규칙적인 기계 박동 (2초마다) — 질서 있는 척하는 소리
for(let t=4;t<T1;t+=2){drum(t,.18,WET,40,.7);if(((t-4)/2)%4===3)hiss(t+.9,1.2,.025,BUS,1400)}
// 먼 철문 닫힘 (금속 울림 없이 둔탁하게)
[[17,.25],[31,.3],[55,.32],[73,.35]].forEach(([t,v])=>{drum(t,v,WET,62,1.6);groan(t+.05,1.4,140,95,v*.4,WET)});
// ── 1단계 경보: 낮은 두 음이 반음으로 부딪히며 세 번 ──
[0,4,8].forEach(d=>klaxon(T1+d,3,98,104,.11,WET,.75));
for(let t=T1+12;t<T2;t+=60/70){heart(t,.42,DRY)}              // 심장 같은 박동 70
[T1+16,T1+29].forEach(t=>groan(t,4,180,90,.16,WET));
// ── 2단계 경보 ──
[0,3.4,6.8].forEach(d=>klaxon(T2+d,2.6,147,156,.12,WET,.5));
siren(T2+10,CUT+.05,150,250,6,.07,WET,4);
{const sp=60/100;let k=0;for(let t=T2+10;t<T3;t+=sp,k++){drum(t,k%4===0?.5:.3,WET,46,.9);if(k%8===4)snare(t,.18,WET)}}
[T2+12,T2+21.6,T2+31.2].forEach((t,i)=>brass(t,[[36,43,49],[37,44,50],[36,42,49]][i],.22,5,WET,{open:700}));
[T2+15,T2+27].forEach(t=>groan(t,5,220,70,.18,WET));
// ── 3단계 경보: 모든 것이 한꺼번에 ──
[0,2.2,4.4,6.6].forEach(d=>klaxon(T3+d,1.9,196,208,.13,WET,.33));
choir({t0:T3,t1:CUT+.1,notes:[36,43,48,49],vowel:'a',pts:[[T3,0],[T3+8,.16],[CUT-2,.26],[CUT,.26],[CUT+.03,0]],dest:out(.8,.5,0)});
shepard({t0:T3+4,t1:CUT+.05,dir:1,rate:.06,lo:45,v:.12,pts:[[T3+4,0],[T3+12,.1],[CUT-.5,.16],[CUT+.03,0]],dest:BUS});
{const sp=60/132/2;let k=0;const pat=[1,0,0,1,0,0,1,0,1,0,0,1,0,1,1,1];for(let t=T3+6;t<CUT-.2;t+=sp,k++){const p=pat[k%16];if(p)drum(t,.42+(k%16===0?.2:0),WET,44,.6);if(k%8===4)snare(t,.26,WET)}}
[T3+8,T3+15.3,T3+22.6,T3+29.9].forEach((t,i)=>brass(t,[[24,31,37],[25,32,38],[24,30,37],[24,31,36,37]][i],.3,6.5,WET,{open:950,bend:i===3?-5:0}));
[T3+10,T3+20,T3+28].forEach(t=>groan(t,6,260,60,.2,WET));
swell(CUT-9,9,.2,BUS,90,1500);
suck(CUT,1.6,.25,DRY);
// 정점에서 모든 소리가 끊김 → 짧은 정적 → 낮은 붕괴 여운
boom(CUT+2.6,.4,WET,5);
bed({t0:CUT+1,t1:tW+2,f:140,pts:[[CUT+1,0],[CUT+3,.05],[tW,.03],[tW+1.5,0]],dest:BUS});
const E=L.ending(tW,{tailBars:6,lvl:1.35});
console.log('ending',E);
L.render(process.argv[2]||'/home/user/render/promo/A.wav');
