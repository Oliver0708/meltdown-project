// E. DESCENT — 할로윈 · 공포 영화식 '멈추지 않고 조여 오는 하나의 긴 상승'
// 거의 들리지 않는 저음에서 시작해 2분 반 동안 한 번도 쉬지 않고 쌓이고 빨라짐 → 노심 붕괴 같은 충격 → 여진 → 심장이 멈춤
const {make}=require('./lib');
const tW=174,DUR=tW+52;
const L=make(DUR,0xE5CE);
const {c,out,bed,drone,sub,heart,boom,brass,drum,snare,choir,groan,shepard,swell,suck,siren,R,rnd,osc,gain,filt,src,auto,mf}=L;
const BUS=out(1,.3,.1),WET=out(.75,.65,0),DRY=out(1,0,0);
const PK=160;
const bpm=t=>t<20?62:62+Math.pow((t-20)/(PK-20),1.6)*50;   // 62 → 112
const prog=t=>Math.max(0,Math.min(1,t/PK));
// 0: 몸으로만 느껴지는 아주 낮은 울림 + 방의 공기
sub({t0:0,t1:PK+.05,f:19,pts:[[0,0],[6,.12],[PK,.14],[PK+.04,0]],dest:DRY});
bed({t0:0,t1:PK+.05,f:110,pts:[[0,0],[4,.12],[PK,.18],[PK+.03,0]],dest:DRY});
// 1: 심장 박동 (처음부터, 템포를 따라 빨라짐)
{let t=6;while(t<PK){heart(t,.3+prog(t)*.25,DRY);t+=60/(bpm(t)*.85)}}
// 2: 낮고 짧게 끊기는 반복 저음 (C2 · C2 · Db2 맴돌기, 여덟분음표) — 선율 없이 리듬만
function low(t,m,v){const o=osc('sawtooth',mf(m),t,t+.4),o2=osc('sawtooth',mf(m),t,t+.4),f=filt('lowpass',280+prog(t)*350,1.2),g=gain(0);o2.detune.value=12;L.env(g,t,.006,v,.26);o.connect(f);o2.connect(f);f.connect(g).connect(BUS)}
{let t=24,k=0;const P=[36,36,36,37,36,36,37,36];while(t<PK){const v=(.1+prog(t)*.12)*(k%4===0?1.25:1);low(t,P[k%8]-(t>110&&k%8===7?1:0),v);t+=60/bpm(t)/2;k++}}
// 3: 끝없이 올라가는 셰퍼드 톤 (조여 오는 느낌)
shepard({t0:40,t1:PK+.05,dir:1,rate:.035,lo:42,v:.12,pts:[[40,0],[60,.07],[PK-1,.16],[PK+.03,0]],dest:BUS});
// 4: 반음으로 맞부딪혀 '우웅우웅' 떨리는 드론 (맥놀이)
drone({t0:58,t1:PK+.05,notes:[36,37,48],cut:300,det:4,pts:[[58,0],[72,.07],[PK,.14],[PK+.03,0]],cpts:[[58,220],[PK,700]],dest:BUS});
drone({t0:58,t1:PK+.05,notes:[24],cut:120,pts:[[58,0],[70,.1],[PK,.14],[PK+.03,0]],dest:DRY});
// 5: 박자 뒤에서 찍히는 낮은 금관
{let t=88,k=0;while(t<PK-1){const sp=60/bpm(t);if(k%4===3)brass(t+sp*.5,[36,43,49],.12+prog(t)*.14,sp*1.6,WET,{open:700,base:120,att:.08});t+=sp;k++}}
// 6: 북 (110초부터, 점점 촘촘하게)
{let t=108,k=0;while(t<PK-.1){const sp=60/bpm(t)/2;const i=k%8;if(i===0||i===3||(t>135&&i===6))drum(t,.34+prog(t)*.2,WET,42,.7);if(t>128&&(i===2||i===6))snare(t,.15,WET);t+=sp;k++}}
// 7: 낮은 합창 덩어리
choir({t0:126,t1:PK+.05,notes:[36,37,43,44],vowel:'a',pts:[[126,0],[140,.14],[PK-.5,.24],[PK+.03,0]],dest:out(.8,.5,0)});
siren(138,PK+.05,140,240,5,.05,WET,5);
[100,122,141,150].forEach(t=>groan(t,5,220,70,.14,WET));
swell(PK-12,12,.24,BUS,80,1500);
suck(PK,2.2,.3,DRY);
// 붕괴: 가장 큰 충격 + 금관이 아래로 무너짐
boom(PK,.85,WET,7);brass(PK,[24,31,36,37],.5,7,WET,{open:1000,base:130,att:.15,bend:-12});drum(PK,.7,WET,30,4);
groan(PK+1,7,180,45,.2,WET);
// 여진: 아주 낮은 울림이 사그라들고, 심장이 느려지다 멈춤
bed({t0:PK+.5,t1:tW+1,f:90,pts:[[PK+.5,0],[PK+2,.14],[tW,.04],[tW+1,0]],dest:DRY});
[PK+4,PK+5.6,PK+7.8,PK+10.8].forEach((t,i)=>heart(t,.32-i*.06,DRY));
const E=L.ending(tW,{tailBars:6,lvl:1.35});
console.log('ending',E);
L.render(process.argv[2]||'/home/user/render/promo/E.wav');
