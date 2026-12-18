// C. MA (間) — 공각기동대·사일런트 힐식 '비어 있는 사이'
// 거대한 북 한 번, 그리고 긴 침묵. 낮은 남성 합창 같은 지속음이 깔리고, 북의 간격이 점점 좁아지다가 마지막 한 번 뒤 완전한 정적
const {make}=require('./lib');
const tW=162,DUR=tW+52;
const L=make(DUR,0xC0AA);
const {c,out,bed,drone,sub,heart,boom,drum,choir,groan,swell,suck,R,rnd,auto}=L;
const BIG=out(.8,1.1,0),MID=out(.9,.6,0),DRY=out(1,0,0),BUS=out(1,.35,0);
// 아주 희미한 공기
bed({t0:0,t1:tW+1,f:130,pts:[[0,0],[4,.18],[150,.22],[151,.05],[tW,.08],[tW+1,0]],dest:DRY});
// 북의 몸통 소리 (휴대폰 스피커에서도 북이 들리도록 중저역을 보탬, 밝은 고역 없음)
function body(t,v,dest){const s=L.src(L.NB,t,t+.6),b=L.filt('bandpass',230,1.3),lp=L.filt('lowpass',900,.7),g=L.gain(0);L.env(g,t,.002,v,.38);s.connect(b).connect(lp).connect(g).connect(dest);
 const o=L.osc('triangle',140,t,t+.5),og=L.gain(0);o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(88,t+.18);L.env(og,t,.003,v*.8,.32);o.connect(og).connect(dest)}
// 첫 부분: 거대한 북 한 번 → 긴 침묵 (불규칙한 간격)
const solo=[3,12.5,19,27.5,33,36.5,44];
solo.forEach((t,i)=>{drum(t,.55,BIG,40,3.2);drum(t+.012,.55,BIG,66,1.6);drum(t+.02,.3,BIG,110,.7);body(t,1.0,BIG);sub({t0:t,t1:t+4,f:31,pts:[[t,0],[t+.02,.08],[t+3.8,0]],dest:DRY})});
// 숨소리 같은 잡음 (들이쉬고 내쉼)
function breath(t,dur,v,f=650){const s=L.src(L.PB,t,t+dur),b=L.filt('bandpass',f,1.6),g=L.gain(0);b.frequency.setValueAtTime(f*.8,t);b.frequency.linearRampToValueAtTime(f*1.15,t+dur*.45);b.frequency.linearRampToValueAtTime(f*.7,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+dur*.45);g.gain.linearRampToValueAtTime(0,t+dur);s.connect(b).connect(g).connect(MID)}
[8,23,39,52,64,77,90,101,113,124,133,141].forEach((t,i)=>breath(t,R(3.2,4.5),.07+i*.006,R(500,760)));
// 낮은 합창: 선율 없이 화음만 아주 천천히 바뀜 (C단조 · 아래 음역)
const CS=[[20,[36,43]],[38,[32,39]],[56,[29,36,44]],[74,[31,38]],[92,[36,43,48]],[108,[32,39,44]],[122,[36,37,43,44]],[138,[36,37,43,44,48]]];
CS.forEach(([t,ns],i)=>{const t1=(CS[i+1]?CS[i+1][0]:151)+2.5;const v=.3+i*.045;choir({t0:t,t1:t1+.2,notes:ns,vowel:i<4?'u':'o',pts:[[t,0],[t+3,v],[t1-2.5,v],[t1,0]],dest:BUS})});
sub({t0:20,t1:151.1,f:32.7,pts:[[20,0],[30,.07],[120,.1],[150.9,.12],[151,0]],dest:DRY});
// 가운데: 북이 무리 지어 나타남 — 세 번 치고 비움, 다섯 번 치고 비움 (60BPM 기준)
const BEAT=1.4;let t=50;
const groups=[[0,1,2],[0,.5,1,2],[0,1,1.5,2,3],[0,.5,1,2,2.5],[0,1,2,2.5,3,3.5],[0,.5,1,1.5,2,3],[0,.5,1,1.5,2,2.5,3,3.5]];
const rests=[5,4,4,3,3,2.5,2];
groups.forEach((g,i)=>{g.forEach(d=>{drum(t+d*BEAT,.45+(d===0?.2:0),MID,46,1.6);drum(t+d*BEAT+.008,.28,MID,92,.6);body(t+d*BEAT,.55+(d===0?.2:0),MID)});t+=Math.max(...g)*BEAT+rests[i]*BEAT});
// 묵직한 쇳소리 신음 (아래 음역)
[60,86,118].forEach(tt=>groan(tt,6,170,80,.16,MID));
// 뒤: 밀도가 최고로 — 낮은 북이 굴러가며 빨라짐
{let tt=t+1,sp=.5;while(tt<146){drum(tt,.38,MID,48,.9);drum(tt+.006,.2,MID,96,.4);body(tt,.35,MID);if(rnd()<.35)drum(tt+sp/2,.25,MID,58,.5);tt+=sp;sp=Math.max(.17,sp*.985)}
 for(let k=0;k<16;k++)drum(146+k*.25*Math.pow(.96,k),.35+k*.025,MID,42,.7)}
swell(141,9,.16,BUS,90,1100);
suck(150,1.4,.18,DRY);
// 마지막 한 번: 가장 큰 북 → 완전한 정적
drum(150,.85,BIG,34,5);drum(150.01,.5,BIG,70,2);body(150,1.1,BIG);boom(150,.5,BIG,5);
const E=L.ending(tW,{tailBars:6,lvl:1.0});
console.log('ending',E);
L.render(process.argv[2]||'/home/user/render/promo/C2.wav');
