// B. CITY OF DUST — 블레이드 러너 2049식 '거대한 회색 도시'
// 도시 밑바닥의 웅웅 + 아주 느리게 숨 쉬는 거대한 금관(CS-80풍) + 마지막에 아래로 무너지는 소리, 그리고 거의 정적
const {make}=require('./lib');
const tW=172,DUR=tW+52;
const L=make(DUR,0xB2049);
const {c,out,bed,drone,sub,heart,boom,brass,drum,klaxon,siren,choir,groan,hum,hiss,shepard,swell,suck,R,rnd,osc,gain,filt,pan,src,auto}=L;
const BUS=out(1,.3,0),WET=out(.75,.7,0),DRY=out(1,0,0);
const P1=28,P2=92,PK=134,QUIET=148;
// 도시 밑바닥: 아주 낮은 웅웅, 천천히 출렁임
{const r=bed({t0:0,t1:tW+1,f:85,q:.8,pts:[[0,0],[5,.24],[PK,.28],[QUIET,.2],[tW,.14],[tW+1,0]],dest:DRY});const l=osc('sine',.07,0,tW+1),lg=gain(25);l.connect(lg).connect(r.b.frequency)}
hum({t0:0,t1:QUIET+4,f:41,harm:[1,.6,.4,.3,.2,.15,.1,.08],pts:[[0,0],[10,.2],[PK,.32],[QUIET,0]],dest:BUS,wob:.6});
// 먼지 섞인 바람
{const w=bed({t0:0,t1:tW+1,type:'bandpass',f:420,q:.9,pts:[[0,0],[6,.14],[P2,.1],[QUIET,.2],[tW,.16],[tW+1,0]],dest:out(1,.4,0)});auto(w.b.frequency,[[0,380],[20,620],[40,300],[70,540],[100,350],[130,600],[150,330],[172,500]])}
// 멀리 지나가는 차량들: 잡음이 다가왔다 멀어지며 좌→우
function pass(t,dur,v,dir){const s=src(L.PB,t,t+dur),b=filt('bandpass',180,1.4),g=gain(0),p=c.createStereoPanner();p.connect(WET);b.frequency.setValueAtTime(160,t);b.frequency.exponentialRampToValueAtTime(520,t+dur*.5);b.frequency.exponentialRampToValueAtTime(140,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+dur*.5);g.gain.linearRampToValueAtTime(0,t+dur);p.pan.setValueAtTime(-dir,t);p.pan.linearRampToValueAtTime(dir,t+dur);s.connect(b).connect(g).connect(p)}
[[9,7,.18,1],[21,9,.14,-1],[44,6,.2,1],[63,8,.16,-1],[81,7,.2,1],[112,6,.22,-1],[152,10,.12,1],[160,9,.1,-1]].forEach(a=>pass(...a));
// 거대한 엔진의 맥동 (36Hz, 2초 주기로 숨쉼)
{const o=osc('sine',36.7,P1,QUIET),g=gain(0),am=osc('sine',.5,P1,QUIET),ag=gain(.08);am.connect(ag).connect(g.gain);o.connect(g).connect(DRY);auto(g.gain,[[P1,0],[P1+8,.06],[PK,.09],[QUIET-1,.05],[QUIET,0]])}
// 아주 느리게 숨 쉬는 금관: C단조 낮은 화음, 12초 간격
const CH=[[36,43,51],[32,39,48],[29,36,44],[31,38,46],[36,43,51,55],[32,44,48],[29,41,44,48],[31,43,46,50]];
CH.forEach((ch,i)=>{const t=P1+i*12.4;const v=.26+i*.03;brass(t,ch,v,11.5,WET,{open:520+i*50,base:120,att:3.2})});
// 아래에 깔리는 무거운 저음 줄 (가끔 길게)
drone({t0:P1,t1:QUIET,notes:[24],cut:180,pts:[[P1,0],[P1+10,.07],[PK,.11],[QUIET-.5,.07],[QUIET,0]],dest:DRY});
// 아픈 높이의 긴장음: 가운데 음역에서 반음으로 비벼지는 줄 소리 (반짝임 없이 저역 통과)
drone({t0:P2,t1:PK+1,notes:[60,61],cut:900,q:.5,det:16,pts:[[P2,0],[P2+20,.025],[PK-2,.05],[PK,.0]],dest:out(.8,.6,0),lfo:.15,lfoD:200});
// 벽처럼 쌓이는 구간: 두 번째 층의 금관과 무거운 북
[P2+4,P2+14,P2+24,P2+32].forEach((t,i)=>brass(t,[[24,31,39],[20,27,36],[17,24,32],[19,26,34]][i],.3+i*.05,9,WET,{open:750+i*60,base:130,att:1.6}));
[P2+8,P2+18,P2+26,P2+33,P2+36,P2+38.5,P2+40.5].forEach((t,i)=>drum(t,.4+i*.04,WET,38,2.4));
swell(PK-10,10,.22,BUS,80,1400);suck(PK,2,.2,DRY);
// 정점: 거대한 금관이 한 옥타브 아래로 미끄러지며 무너짐
brass(PK,[24,31,36,39],.55,9,WET,{open:1100,base:140,att:.2,bend:-12});
boom(PK,.7,WET,6);drum(PK,.6,WET,32,3);
groan(PK+1.5,6,200,55,.18,WET);
// 그 뒤: 거의 정적 (바람과 먼 웅웅만), 아주 느린 맥박 몇 번
[QUIET+4,QUIET+7.5,QUIET+11.5].forEach((t,i)=>heart(t,.25-i*.05,DRY));
const E=L.ending(tW,{tailBars:6,lvl:1.35});
console.log('ending',E);
L.render(process.argv[2]||'/home/user/render/promo/B.wav');
