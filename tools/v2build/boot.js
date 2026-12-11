// ---------- 인트로 프롤로그: 복원된 기록 + 반투명 기록 영상 ----------
const ARC={cv:null,g:null,cur:-1,curT:0,prev:-1,prevT:0,sw:0,raf:0,w:0,h:0,d:1,seed:[]};
for(let i=0;i<400;i++)ARC.seed.push(Math.random());
const rnd=i=>ARC.seed[i%400];
function arcSize(){if(!ARC.cv)return;const d=Math.min(2,devicePixelRatio||1);ARC.d=d;ARC.w=innerWidth;ARC.h=innerHeight;ARC.cv.width=ARC.w*d|0;ARC.cv.height=ARC.h*d|0}
function arcScene(i){if(!ARC.cv){ARC.cv=$('crtBg');if(!ARC.cv)return;ARC.g=ARC.cv.getContext('2d');arcSize();addEventListener('resize',arcSize)}
 const n=performance.now()/1000;ARC.prev=ARC.cur;ARC.prevT=ARC.curT;ARC.cur=i;ARC.curT=n;ARC.sw=n;ARC.cv.classList.toggle('on',i>=0);
 if(!ARC.raf)ARC.raf=requestAnimationFrame(arcFrame)}
const GR=a=>`rgba(125,255,154,${a})`,AMB=a=>`rgba(255,190,90,${a})`,RED=a=>`rgba(255,95,75,${a})`;
// 사람 실루엣
function person(g,x,y,s,arms,ph){g.beginPath();g.arc(x,y-62*s,11*s,0,6.283);g.fill();g.beginPath();g.moveTo(x-17*s,y);g.lineTo(x-14*s,y-44*s);g.quadraticCurveTo(x,y-52*s,x+14*s,y-44*s);g.lineTo(x+17*s,y);g.fill();
 if(arms){g.lineWidth=6*s;g.beginPath();const a=arms*(1+.15*Math.sin(ph||0));g.moveTo(x-12*s,y-42*s);g.lineTo(x-24*s,y-42*s-36*s*a);g.moveTo(x+12*s,y-42*s);g.lineTo(x+24*s,y-42*s-36*s*a);g.stroke()}}
function dome(g,x,y,r,fill){g.beginPath();g.arc(x,y,r,Math.PI,0);g.closePath();if(fill){g.fill()}g.stroke();if(!fill){for(let k=1;k<4;k++){g.beginPath();g.ellipse(x,y,r,r*k/4,0,Math.PI,0);g.stroke()}g.beginPath();g.moveTo(x,y-r);g.lineTo(x,y);g.stroke()}}
function words(g,t,x,y,sz,col,al){g.font=`700 ${sz}px "Courier New",ui-monospace,monospace`;g.textAlign=al||'center';g.fillStyle=col;g.fillText(t,x,y)}
const SCN=[
 // 0 · 1987 재단 설립식
 (g,t)=>{g.fillStyle=GR(.5);for(let i=0;i<70;i++){g.globalAlpha=.3+.7*Math.abs(Math.sin(t*1.3+i));g.fillRect(rnd(i)*1600,rnd(i+90)*380,2,2)}g.globalAlpha=1;
  g.strokeStyle=GR(.35);g.lineWidth=1;for(let i=0;i<8;i++){const y=700+i*i*4;g.beginPath();g.moveTo(0,y);g.lineTo(1600,y);g.stroke()}for(let i=-8;i<=8;i++){g.beginPath();g.moveTo(800+i*40,700);g.lineTo(800+i*160,900);g.stroke()}
  g.strokeStyle=GR(.8);g.lineWidth=2;g.fillStyle=GR(.12);[[260,470,300,230],[560,430,260,270],[1240,500,200,200]].forEach(([x,y,w,h],b)=>{g.fillRect(x,y,w,h);g.strokeRect(x,y,w,h);for(let r=0;r<Math.floor(h/40);r++)for(let c=0;c<Math.floor(w/36);c++){const on=rnd(b*50+r*9+c)>.45;g.fillStyle=GR(on?(.35+.2*Math.sin(t*2+r+c)):.06);g.fillRect(x+10+c*36,y+14+r*40,20,18)}g.fillStyle=GR(.12)});
  g.fillStyle=GR(.1);dome(g,1010,700,170,true);dome(g,1010,700,170,false);g.strokeRect(1180,360,34,340);g.fillStyle=GR(.1);g.fillRect(1180,360,34,340);
  for(let i=0;i<5;i++){g.fillStyle=GR(.06+.04*Math.sin(t+i));g.beginPath();g.arc(1197+Math.sin(t*.7+i)*20,330-i*40-t*6%40,26+i*10,0,6.283);g.fill()}
  words(g,'PROMETHEUS FOUNDATION',690,416,30,GR(.85));
  g.fillStyle=GR(.75);g.strokeStyle=GR(.75);for(let i=0;i<9;i++)person(g,520+i*62+(i>4?40:0),790,1,0);g.strokeStyle=AMB(.8);g.lineWidth=3;g.beginPath();g.moveTo(500,750);g.quadraticCurveTo(660,762,780,750);g.moveTo(820,750);g.quadraticCurveTo(940,762,1100,750);g.stroke()},
 // 1 · 1991 CORE-13 첫 점화
 (g,t)=>{g.strokeStyle=GR(.8);g.lineWidth=4;g.fillStyle=GR(.07);g.fillRect(170,90,980,440);g.strokeRect(170,90,980,440);
  const F=['P(t) = P0 · e^(g·t)','k_eff = 1.0000 ± 0.0002','φ(x,t) = Σ aₙ sin(nπx/L) e^(-λₙt)','f(x) = 1 / (1 + e^(-12(x - 0.5)))','T = 30 s   →   CORE-13'];
  g.font='italic 600 40px "Courier New",monospace';g.textAlign='left';F.forEach((s,i)=>{const n=Math.max(0,Math.min(s.length,Math.floor((t*14)-i*12)));g.fillStyle=GR(.85);g.fillText(s.slice(0,n),220,170+i*80)});
  g.strokeStyle=GR(.8);g.lineWidth=3;g.strokeRect(1200,230,330,250);g.fillStyle=GR(.08);g.fillRect(1200,230,330,250);g.strokeStyle=GR(.25);g.lineWidth=1;for(let i=1;i<6;i++){g.beginPath();g.moveTo(1200+i*55,230);g.lineTo(1200+i*55,480);g.stroke()}
  g.strokeStyle=GR(1);g.lineWidth=3;g.beginPath();for(let x=0;x<=330;x+=4){const e=Math.min(1,t/4),y=355-Math.sin(x*.06-t*7)*70*e*(.6+.4*Math.sin(x*.013+t));x?g.lineTo(1200+x,y):g.moveTo(1200,y)}g.stroke();
  g.fillStyle=GR(.8);g.strokeStyle=GR(.8);for(let i=0;i<7;i++){const up=Math.min(1,Math.max(0,(t-1.5-i*.12)*2));person(g,300+i*150,860,1.25,up,t*8+i)}},
 // 2 · 1994 국가 기밀 지정 (신문)
 (g,t)=>{g.save();g.translate(800,450);g.rotate(-.035);g.translate(-800,-450);g.fillStyle=GR(.1);g.strokeStyle=GR(.75);g.lineWidth=3;g.fillRect(330,40,940,840);g.strokeRect(330,40,940,840);
  words(g,'THE  MERIDIAN  DAILY',800,110,46,GR(.9));g.fillStyle=GR(.6);g.fillRect(360,128,880,3);words(g,'1994년 11월 30일 · 제 12,481호',800,158,18,GR(.6));
  words(g,'재단 핵심 기술',800,240,64,GR(.95));words(g,'국가 기밀로 지정',800,318,64,GR(.95));
  g.strokeStyle=GR(.7);g.strokeRect(370,360,380,250);g.fillStyle=GR(.15);dome(g,560,590,120,true);g.strokeRect(690,420,20,170);
  for(let c=0;c<2;c++)for(let i=0;i<14;i++){g.fillStyle=GR(.35);g.fillRect(790+c*235,370+i*24,200-rnd(i+c*20)*60,9)}for(let c=0;c<4;c++)for(let i=0;i<8;i++){g.fillRect(370+c*220,650+i*26,190-rnd(i*3+c)*50,9)}
  const k=Math.max(0,Math.min(1,(t-1.1)*5));if(k>0){const sc=1+2.2*(1-k);g.save();g.translate(1010,560);g.rotate(-.22);g.scale(sc,sc);g.globalAlpha=k;g.strokeStyle=RED(.95);g.lineWidth=8;g.strokeRect(-250,-70,500,140);g.lineWidth=3;g.strokeRect(-236,-56,472,112);words(g,'CLASSIFIED',0,18,74,RED(.95));words(g,'국 가 기 밀',0,52,20,RED(.85));g.restore()}
  g.restore()},
 // 3 · 1994 연구소 봉쇄
 (g,t)=>{g.fillStyle=GR(.12);g.strokeStyle=GR(.55);g.lineWidth=2;g.fillRect(380,430,840,270);g.strokeRect(380,430,840,270);dome(g,800,430,170,true);g.fillRect(1100,250,30,180);
  for(let i=0;i<2;i++){const a=-Math.PI/2+Math.sin(t*.8+i*2.2)*.55,x=i?1350:250,gr=g.createLinearGradient(x,880,x+Math.cos(a)*900,880+Math.sin(a)*900);gr.addColorStop(0,GR(.4));gr.addColorStop(1,GR(0));g.fillStyle=gr;g.beginPath();g.moveTo(x,880);g.lineTo(x+Math.cos(a-.09)*1000,880+Math.sin(a-.09)*1000);g.lineTo(x+Math.cos(a+.09)*1000,880+Math.sin(a+.09)*1000);g.fill()}
  g.strokeStyle=GR(.45);g.lineWidth=2;for(let x=-400;x<1700;x+=34){g.beginPath();g.moveTo(x,500);g.lineTo(x+360,860);g.moveTo(x+360,500);g.lineTo(x,860);g.stroke()}
  g.strokeStyle=GR(.9);g.lineWidth=8;for(let x=40;x<1600;x+=180){g.beginPath();g.moveTo(x,480);g.lineTo(x,870);g.stroke()}g.lineWidth=2;for(let x=0;x<1600;x+=24){g.beginPath();g.arc(x,488,12,0,6.283);g.stroke()}
  [[-.1,640],[.07,760]].forEach(([r,y],j)=>{g.save();g.translate(800,y);g.rotate(r);g.fillStyle=AMB(.85);g.fillRect(-900,-26,1800,52);g.font='700 30px "Courier New",monospace';g.textAlign='left';g.fillStyle='rgba(10,8,0,.9)';const s='  출입 금지 · RESTRICTED AREA · 정부 명령 제94-117호 ·';const tw=g.measureText(s).width,o=-((t*60*(j?1:-1))%tw+tw)%tw;for(let x=-900-tw+o;x<900;x+=tw)g.fillText(s,x,11);g.restore()})},
 // 4 · 1995 시민 시위
 (g,t)=>{g.fillStyle=GR(.1);g.strokeStyle=GR(.4);g.lineWidth=2;dome(g,800,430,150,true);g.fillRect(520,330,560,100);g.strokeRect(520,330,560,100);for(let x=0;x<1600;x+=60){g.beginPath();g.moveTo(x,400);g.lineTo(x,470);g.stroke()}
  const P=['진실을 공개하라','에너지는 모두의 것','STOP SECRECY','연구소를 열어라','무엇을 숨기는가','PROMETHEUS 복원'];
  P.forEach((s,i)=>{const x=130+i*265+(i%2)*40,b=Math.sin(t*2.6+i*1.7)*10,y=430+(i%2)*60+b;g.strokeStyle=GR(.8);g.lineWidth=5;g.beginPath();g.moveTo(x,y+70);g.lineTo(x,y+260);g.stroke();g.fillStyle=GR(.18);g.fillRect(x-120,y-10,240,82);g.strokeStyle=GR(.95);g.lineWidth=3;g.strokeRect(x-120,y-10,240,82);words(g,s,x,y+42,s.length>9?22:28,GR(1))});
  for(let r=0;r<3;r++){g.fillStyle=GR(.35+r*.25);for(let i=0;i<26;i++){const x=(i*64+r*31+rnd(i+r*30)*30)%1660-30,b=Math.abs(Math.sin(t*3+i*.9+r))*12;person(g,x,700+r*80-b,1.1+r*.25,0)}}},
 // 5 · 1999 마지막 연구원 퇴소 → 세월
 (g,t)=>{g.strokeStyle=GR(.45);g.lineWidth=2;g.beginPath();g.moveTo(0,700);g.lineTo(1600,700);g.stroke();
  const sw=Math.sin(t*1.1)*.12,lx=800+Math.sin(sw)*330,ly=Math.cos(sw)*330;g.beginPath();g.moveTo(800,0);g.lineTo(lx,ly);g.stroke();const gr=g.createRadialGradient(lx,ly+20,10,lx,ly+300,520);gr.addColorStop(0,GR(.35));gr.addColorStop(1,GR(0));g.fillStyle=gr;g.beginPath();g.moveTo(lx-30,ly);g.lineTo(lx-380,900);g.lineTo(lx+380,900);g.lineTo(lx+30,ly);g.fill();g.fillStyle=GR(.9);g.beginPath();g.moveTo(lx-40,ly+30);g.lineTo(lx+40,ly+30);g.lineTo(lx+18,ly);g.lineTo(lx-18,ly);g.fill();
  g.strokeStyle=GR(.8);g.lineWidth=3;g.fillStyle=GR(.1);g.fillRect(560,560,480,26);g.strokeRect(560,560,480,26);g.strokeRect(590,586,14,114);g.strokeRect(996,586,14,114);
  g.fillRect(680,420,200,140);g.strokeRect(680,420,200,140);g.fillStyle=GR(.25);g.fillRect(700,438,160,96);if(Math.floor(t*2)%2===0){g.fillStyle=GR(1);g.fillRect(712,510,14,18)}words(g,'_WAIT',780,480,22,GR(.9));
  const Y=[1999,2002,2006,2011,2015,2019,2023,2026],yi=Math.min(Y.length-1,Math.floor(Math.max(0,t-.8)/.55));g.strokeStyle=GR(.8);g.fillStyle=GR(.1);g.fillRect(1040,150,220,240);g.strokeRect(1040,150,220,240);g.fillStyle=GR(.6);g.fillRect(1040,150,220,44);words(g,'YEAR',1150,182,26,'rgba(0,20,8,.9)');words(g,String(Y[yi]),1150,318,78,GR(1));
  g.fillStyle=GR(.6);for(let i=0;i<60;i++){const x=(rnd(i)*1600+t*8*(rnd(i+60)-.5)*10)%1600,y=(rnd(i+120)*800+t*(6+rnd(i)*10))%800;g.fillRect(x,y,2,2)}}];
const CAP=['ARCHIVE 01 · 1987.03 · 재단 설립식','ARCHIVE 02 · 1991.08 · CORE-13 첫 점화','ARCHIVE 03 · 1994.11 · 국가 기밀 지정','ARCHIVE 04 · 1994.12 · 연구소 봉쇄','ARCHIVE 05 · 1995.02 · 시민 3만 명 집결','ARCHIVE 06 · 1999.06 · 마지막 연구원 퇴소'];
function arcFrame(){ARC.raf=0;if(introDone||!ARC.cv)return;const g=ARC.g,W=ARC.w,H=ARC.h,n=performance.now()/1000;g.setTransform(ARC.d,0,0,ARC.d,0,0);g.clearRect(0,0,W,H);
 const port=W/H<1.2,s=port?W/1000:Math.max(W/1600,H/900),bandH=900*s,oy=port?H*.94-bandH:(H-bandH)/2;
 const f=Math.min(1,(n-ARC.sw)/1.1);
 [[ARC.prev,ARC.prevT,1-f],[ARC.cur,ARC.curT,f]].forEach(([i,t0,a])=>{if(i<0||a<=0||!SCN[i])return;const lt=n-t0,z=1+.06*Math.min(1,lt/9),jx=(Math.random()<.04?(Math.random()-.5)*8:0);
  g.save();g.globalAlpha=a;g.beginPath();g.rect(0,oy,W,bandH);g.clip();g.translate(W/2+jx,oy+bandH/2);g.scale(s*z,s*z);g.translate(-800+Math.sin(lt*.2)*12,-450);
  try{SCN[i](g,lt)}catch(e){}g.restore();
  g.save();g.globalAlpha=a;const fs=Math.max(10,Math.min(14,W/50));g.font=`700 ${fs}px "Courier New",monospace`;g.textAlign='right';g.fillStyle=GR(.95);g.fillText(CAP[i],W-18,oy+bandH-14);
  if(Math.floor(n*2)%2===0){g.fillStyle=RED(.95);g.beginPath();g.arc(W-18-g.measureText(CAP[i]).width-14,oy+bandH-14-fs*.35,fs*.32,0,6.283);g.fill()}
  g.textAlign='left';g.fillStyle=GR(.7);const tc=lt+i*97.3;g.fillText(`TC ${String(Math.floor(tc/60)).padStart(2,'0')}:${String(Math.floor(tc%60)).padStart(2,'0')}:${String(Math.floor(tc*24%24)).padStart(2,'0')}`,18,oy+bandH-14);g.restore()});
 // 필름 잡티 · 트래킹 줄
 g.fillStyle=GR(.25);for(let i=0;i<40;i++)g.fillRect(Math.random()*W,oy+Math.random()*bandH,1+Math.random()*2,1);
 const ty=oy+((n*90)%bandH);g.fillStyle=GR(.06);g.fillRect(0,ty,W,8);
 // 글자 읽기 쉽게 왼쪽 위를 어둡게
 const dg=g.createLinearGradient(0,0,W*.8,H*.75);dg.addColorStop(0,'rgba(1,10,4,.92)');dg.addColorStop(.45,'rgba(1,10,4,.6)');dg.addColorStop(1,'rgba(1,10,4,0)');g.fillStyle=dg;g.fillRect(0,0,W,H);
 if(ARC.cur>=0||f<1)ARC.raf=requestAnimationFrame(arcFrame)}
// 프롤로그 텍스트 (0 ~ INTRO_P 마디)
async function typeLog(txt,spd=26){for(let i=0;i<txt.length;i++){if(!booting)return;buf+=txt[i].replace('<','&lt;');draw();if(i%2===0&&txt[i]!==' ')S_.key();await sleep(spd*(.7+Math.random()*.6))}}
async function logLine(date,txt,more){buf+=`<span class="am">[${date}]</span> `;draw();S_.tick();await typeLog(txt);buf+='\n';if(more){buf+='             ';await typeLog(more,22);buf+='\n'}draw()}
async function redact(txt){const st=buf;let r='█'.repeat(txt.length);buf=st+`<span class="warn">${r}</span>`;draw();await sleep(500);
 for(let i=0;i<=txt.length;i++){if(!booting)return;buf=st+`<span class="warn">${txt.slice(0,i)}${'█'.repeat(txt.length-i)}</span>`;draw();S_.tick();await sleep(70)}}
async function prologue(waitAt,mus){
 await typeFast('<span class="hi">ARCHIVE RECOVERY MODE</span> · CORE-13 MAINTENANCE SHELL\n손상된 기록 저장소 복원 중 ... ',7);S_.seek();await sleep(700);buf+='<span class="ok">6 / 9 섹터 복구</span>\n\n';draw();S_.ok();
 await waitAt(.75);if(!booting)return;buf+='C:\\ARCHIVE> ';draw();await sleep(250);await typeCmd('TYPE PROMETHEUS.LOG',55);buf+='\n\n';draw();S_.seek();
 await waitAt(1.5);if(!booting)return;arcScene(0);await logLine('1987.03.14','비영리 과학 단체 「프로메테우스 재단」 설립.','"에너지는 모두의 것이어야 한다."');
 await waitAt(3.25);if(!booting)return;arcScene(1);await logLine('1991.08.02','수식 제어 원자로 CORE-13 첫 점화 성공.','출력 안정. 연구원 41명 전원 환호.');
 await waitAt(5);if(!booting)return;arcScene(2);buf+='<span class="am">[1994.11.30]</span> ';draw();S_.tick();await typeLog('정부, 재단의 핵심 기술을 ');await redact('국가 기밀');await typeLog('로 지정.');buf+='\n';draw();S_.beep();
 await waitAt(6.5);if(!booting)return;arcScene(3);if(mus)idleStage(2);await logLine('1994.12.01','연구소 봉쇄. 모든 자료 압수. 연구 중단 명령.');
 await waitAt(8);if(!booting)return;arcScene(4);await logLine('1995.02.11','환경 단체·시민 3만 명, 연구소 앞 집결.','"누구를 위한 에너지인가. 무엇을 숨기는가."');
 await waitAt(9.5);if(!booting)return;arcScene(5);await logLine('1999.06.06','마지막 연구원 퇴소. 노심 전원 유지.','남긴 명령: <span class="hi">WAIT UNTIL SOMEONE COMES.</span>'.replace(/<[^>]+>/g,''));
 await waitAt(10.75);if(!booting)return;buf+='\n<span class="am">[????.??.??]</span> ';draw();S_.beep();await typeLog('새로운 신호 감지 — 누군가 접속했습니다.',34);
 await waitAt(11.6);if(!booting)return;arcScene(-1);const crt=$('crt');crt.classList.add('glitch');S_.off();await sleep(260);buf='';draw();crt.classList.remove('glitch');
 await waitAt(12);}
async function boot(){booting=true;const crt=$('crt');crt.classList.add('on');S_.power();
 const mus=powered==='snd'&&idleIntroStart(),T0=performance.now()/1000+.06,BT=4*60/88;
 const at=b=>mus?IDLE.t0+b*BT:null,waitAt=async b=>{if(!booting)return;const ms=mus?(IDLE.t0+b*BT-IDLE.ac.currentTime)*1000:(T0+b*BT-performance.now()/1000)*1000;if(ms>0)await sleep(ms)};
 await sleep(950);if(!booting)return;S_.fanOn();
 await prologue(waitAt,mus);if(!booting)return;
 await typeFast('<span class="hi">PROJECT MELTDOWN BIOS v2.0</span>   (C) 2026 elio_pm\nReactor Control Unit · Discord: elio_pm\n\n',7);
 await waitAt(INTRO_P+1);buf+='Memory Test : ';draw();const base=buf;for(let k=0;k<=65536;k+=4096){if(!booting)return;buf=base+`${String(k).padStart(5)}K`;draw();S_.tick();await sleep(70)}buf+=' <span class="ok">OK</span>\n';draw();
 await waitAt(INTRO_P+2);buf+='Detecting Primary Drive ...... ';draw();S_.seek();await sleep(700);buf+='<span class="ok">CORE-DISK 13F</span>\n';draw();
 buf+='Detecting Neutron Sensors .... ';draw();S_.seek();await sleep(600);buf+='<span class="ok">4 found</span>\n\n';draw();S_.beep();
 await waitAt(INTRO_P+3);if(!booting)return;if(mus)idleStage(3);buf+='C:\\> ';draw();await sleep(400);await typeCmd('MELTDOWN.EXE /core /formulas=13',62);buf+='\n';draw();S_.key();
 await waitAt(INTRO_P+4);if(mus)idleStage(4);buf+='Loading formula engine  [';draw();const pb=buf;S_.whirr(1.9);for(let k=0;k<=20;k++){if(!booting)return;buf=pb+'#'.repeat(k)+'.'.repeat(20-k)+`] ${String(k*5).padStart(3)}%`;draw();await sleep(90)}buf+='\n';draw();
 await waitAt(INTRO_P+5);const L=[['  노심 냉각 시스템 ........ ','[ OK ]','ok'],['  중성자속 센서 .......... ','[ OK ]','ok'],['  제어봉 구동 장치 ........ ','[ OK ]','ok'],['  수식 엔진 13/13 ........ ','[ LOADED ]','ok'],['  경보 시스템 ............ ','[ ARMED ]','warn']];
 for(let i=0;i<L.length;i++){const [a2,b2,c2]=L[i];if(!booting)return;await waitAt(INTRO_P+5+i*.25);await typeFast(a2,5);await sleep(120);buf+=`<span class="${c2}">${b2}</span>\n`;draw();c2==='warn'?S_.armed():S_.ok()}
 await waitAt(INTRO_P+6);if(!booting)return;if(mus)idleStage(5);buf+='\n<span class="am">노심 점화 시퀀스 개시 ▶</span> ';draw();
 for(const [n,f,b] of [['3',660,7],['2',660,7.25],['1',660,7.5]]){await waitAt(INTRO_P+b);if(!booting)return;buf+=`<span class="am">${n}.. </span>`;draw();S_.count(f)}
 await waitAt(INTRO_P+8-1.32/BT);if(!booting)return;S_.ignite();
 await waitAt(INTRO_P+8);if(!booting)return;buf+='\n<span class="warn">IGNITION.</span>';draw(false);S_.count(1320);S_.fanOff();if(mus){idleStage(6);idleHit(IDLE.ac.currentTime+.01)}
 crt.classList.add('dim');const it=$('intro');it.classList.add('lift');ignite();
 const h=$('ih'),chs=[...h.querySelectorAll('.ch')];await waitAt(INTRO_P+8.5);if(!booting)return;it.classList.add('s2');S_.chime();chs.forEach((sp,i)=>setTimeout(()=>sp.classList.add('in'),i*45));setTimeout(()=>h.classList.add('glitch'),chs.length*45+200);
 await waitAt(INTRO_P+9.25);it.classList.add('s3');await waitAt(INTRO_P+9.75);it.classList.add('s4');$('goB').focus({preventScroll:true})}
