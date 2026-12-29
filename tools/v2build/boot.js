// ================= 인트로 시네마틱 (첫 방문 · 약 4분 30초) =================
// 잠금: 스토리가 정해질 때까지 꺼 둠. true로 바꾸면 첫 방문 시 시네마틱이 다시 나옴
const CINE_ON=false;
const escH=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const ARC={cv:null,g:null,cur:-1,curT:0,prev:-1,prevT:0,sw:0,raf:0,w:0,h:0,d:1,seed:[],flash:0,year:1999,dmg:0,voice:0,cracks:null};
for(let i=0;i<600;i++)ARC.seed.push(Math.random());
const rnd=i=>ARC.seed[i%600];
const DAYS=Math.max(1,Math.floor((Date.now()-new Date(1999,5,6,23,40).getTime())/864e5));
const TODAY=(()=>{const d=new Date();return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`})();
function arcSize(){if(!ARC.cv)return;const d=Math.min(2,devicePixelRatio||1);ARC.d=d;ARC.w=innerWidth;ARC.h=innerHeight;ARC.cv.width=ARC.w*d|0;ARC.cv.height=ARC.h*d|0}
const SC_OP=[.5,.5,.5,.5,.5,.5,1,.55,.75];
function arcScene(i){if(!ARC.cv){ARC.cv=$('crtBg');if(!ARC.cv)return;ARC.g=ARC.cv.getContext('2d');arcSize();addEventListener('resize',arcSize)}
 const n=performance.now()/1000;ARC.prev=ARC.cur;ARC.prevT=ARC.curT;ARC.cur=i;ARC.curT=n;ARC.sw=n;ARC.cv.style.opacity=i>=0?SC_OP[i]:0;
 if(!ARC.raf)ARC.raf=requestAnimationFrame(arcFrame)}
const GR=a=>`rgba(125,255,154,${a})`,AMB=a=>`rgba(255,190,90,${a})`,RED=a=>`rgba(255,95,75,${a})`;
function person(g,x,y,s,arms,ph){g.beginPath();g.arc(x,y-62*s,11*s,0,6.283);g.fill();g.beginPath();g.moveTo(x-17*s,y);g.lineTo(x-14*s,y-44*s);g.quadraticCurveTo(x,y-52*s,x+14*s,y-44*s);g.lineTo(x+17*s,y);g.fill();
 if(arms){g.lineWidth=6*s;g.beginPath();const a=arms*(1+.15*Math.sin(ph||0));g.moveTo(x-12*s,y-42*s);g.lineTo(x-24*s,y-42*s-36*s*a);g.moveTo(x+12*s,y-42*s);g.lineTo(x+24*s,y-42*s-36*s*a);g.stroke()}}
function dome(g,x,y,r,fill){g.beginPath();g.arc(x,y,r,Math.PI,0);g.closePath();if(fill){g.fill()}g.stroke();if(!fill){for(let k=1;k<4;k++){g.beginPath();g.ellipse(x,y,r,r*k/4,0,Math.PI,0);g.stroke()}g.beginPath();g.moveTo(x,y-r);g.lineTo(x,y);g.stroke()}}
function words(g,t,x,y,sz,col,al){g.font=`700 ${sz}px "Courier New",ui-monospace,monospace`;g.textAlign=al||'center';g.fillStyle=col;g.fillText(t,x,y)}
function coreDisc(g,x,y,r,glow,t){const gr=g.createRadialGradient(x,y,0,x,y,r*1.5);gr.addColorStop(0,GR(.55*glow));gr.addColorStop(.6,GR(.15*glow));gr.addColorStop(1,GR(0));g.fillStyle=gr;g.beginPath();g.arc(x,y,r*1.5,0,6.283);g.fill();
 g.strokeStyle=GR(.8);g.lineWidth=3;g.beginPath();g.arc(x,y,r,0,6.283);g.stroke();g.lineWidth=1.5;const st=r/7;for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){const px=x+i*st,py=y+j*st;if(Math.hypot(px-x,py-y)>r-st*.6)continue;const rod=(i%3===0&&j%2===0);g.strokeStyle=GR(rod?.9:.4);g.fillStyle=GR(rod?.2+.5*glow*(.5+.5*Math.sin(t*2+i+j)):.05);g.beginPath();g.arc(px,py,st*.36,0,6.283);g.fill();g.stroke()}}
// 장면: 0~5 기록, 6 신호 두절, 7 세월, 8 접속
const SCN=[
 (g,t)=>{g.fillStyle=GR(.5);for(let i=0;i<70;i++){g.globalAlpha=.3+.7*Math.abs(Math.sin(t*1.3+i));g.fillRect(rnd(i)*1600,rnd(i+90)*380,2,2)}g.globalAlpha=1;
  g.strokeStyle=GR(.35);g.lineWidth=1;for(let i=0;i<8;i++){const y=700+i*i*4;g.beginPath();g.moveTo(0,y);g.lineTo(1600,y);g.stroke()}for(let i=-8;i<=8;i++){g.beginPath();g.moveTo(800+i*40,700);g.lineTo(800+i*160,900);g.stroke()}
  g.strokeStyle=GR(.8);g.lineWidth=2;g.fillStyle=GR(.12);[[260,470,300,230],[560,430,260,270],[1240,500,200,200]].forEach(([x,y,w,h],b)=>{g.fillRect(x,y,w,h);g.strokeRect(x,y,w,h);for(let r=0;r<Math.floor(h/40);r++)for(let c=0;c<Math.floor(w/36);c++){const on=rnd(b*50+r*9+c)>.45;g.fillStyle=GR(on?(.35+.2*Math.sin(t*2+r+c)):.06);g.fillRect(x+10+c*36,y+14+r*40,20,18)}g.fillStyle=GR(.12)});
  g.fillStyle=GR(.1);dome(g,1010,700,170,true);dome(g,1010,700,170,false);g.strokeRect(1180,360,34,340);g.fillStyle=GR(.1);g.fillRect(1180,360,34,340);
  for(let i=0;i<5;i++){g.fillStyle=GR(.06+.04*Math.sin(t+i));g.beginPath();g.arc(1197+Math.sin(t*.7+i)*20,330-i*40-t*6%40,26+i*10,0,6.283);g.fill()}
  words(g,'PROMETHEUS FOUNDATION',690,416,30,GR(.85));
  const cut=t>5.4;g.fillStyle=GR(.75);g.strokeStyle=GR(.75);for(let i=0;i<9;i++)person(g,520+i*62+(i>4?40:0),790,1,cut&&i===4?.8:0,t*6);
  g.strokeStyle=AMB(.8);g.lineWidth=3;g.beginPath();g.moveTo(500,750);g.quadraticCurveTo(660,762,cut?770:800,cut?770:752);g.moveTo(cut?830:800,cut?770:752);g.quadraticCurveTo(940,762,1100,750);g.stroke()},
 (g,t)=>{g.strokeStyle=GR(.8);g.lineWidth=4;g.fillStyle=GR(.07);g.fillRect(170,90,980,440);g.strokeRect(170,90,980,440);
  const F=['P(t) = P0 · e^(g·t)','k_eff = 1.0000 ± 0.0002','φ(x,t) = Σ aₙ sin(nπx/L) e^(-λₙt)','f(x) = 1 / (1 + e^(-12(x - 0.5)))','T = 30 s   →   CORE-13'];
  g.font='italic 600 40px "Courier New",monospace';g.textAlign='left';F.forEach((s,i)=>{const n=Math.max(0,Math.min(s.length,Math.floor((t*7)-i*10)));g.fillStyle=GR(.85);g.fillText(s.slice(0,n),220,170+i*80)});
  g.strokeStyle=GR(.8);g.lineWidth=3;g.strokeRect(1200,230,330,250);g.fillStyle=GR(.08);g.fillRect(1200,230,330,250);g.strokeStyle=GR(.25);g.lineWidth=1;for(let i=1;i<6;i++){g.beginPath();g.moveTo(1200+i*55,230);g.lineTo(1200+i*55,480);g.stroke()}
  const e=Math.min(1,Math.max(.05,(t-5.5)/4));g.strokeStyle=GR(1);g.lineWidth=3;g.beginPath();for(let x=0;x<=330;x+=4){const y=355-Math.sin(x*.06-t*7)*70*e*(.6+.4*Math.sin(x*.013+t));x?g.lineTo(1200+x,y):g.moveTo(1200,y)}g.stroke();
  g.fillStyle=GR(.8);g.strokeStyle=GR(.8);for(let i=0;i<7;i++){const up=Math.min(1,Math.max(0,(t-9.6-i*.12)*2));person(g,300+i*150,860,1.25,up,t*8+i)}},
 (g,t)=>{g.save();g.translate(800,450);g.rotate(-.035);g.translate(-800,-450);g.fillStyle=GR(.1);g.strokeStyle=GR(.75);g.lineWidth=3;g.fillRect(330,40,940,840);g.strokeRect(330,40,940,840);
  words(g,'THE  MERIDIAN  DAILY',800,110,46,GR(.9));g.fillStyle=GR(.6);g.fillRect(360,128,880,3);words(g,'1994년 11월 30일 · 제 12,481호',800,158,18,GR(.6));
  words(g,'재단 핵심 기술',800,240,64,GR(.95));words(g,'국가 기밀로 지정',800,318,64,GR(.95));
  g.strokeStyle=GR(.7);g.strokeRect(370,360,380,250);g.fillStyle=GR(.15);dome(g,560,590,120,true);g.strokeRect(690,420,20,170);
  for(let c=0;c<2;c++)for(let i=0;i<14;i++){g.fillStyle=GR(.35);g.fillRect(790+c*235,370+i*24,200-rnd(i+c*20)*60,9)}for(let c=0;c<4;c++)for(let i=0;i<8;i++){g.fillRect(370+c*220,650+i*26,190-rnd(i*3+c)*50,9)}
  const k=Math.max(0,Math.min(1,(t-9)*5));if(k>0){const sc=1+2.2*(1-k);g.save();g.translate(1010,560);g.rotate(-.22);g.scale(sc,sc);g.globalAlpha=k;g.strokeStyle=RED(.95);g.lineWidth=8;g.strokeRect(-250,-70,500,140);g.lineWidth=3;g.strokeRect(-236,-56,472,112);words(g,'CLASSIFIED',0,18,74,RED(.95));words(g,'국 가 기 밀',0,52,20,RED(.85));g.restore()}
  g.restore()},
 (g,t)=>{g.fillStyle=GR(.12);g.strokeStyle=GR(.55);g.lineWidth=2;g.fillRect(380,430,840,270);g.strokeRect(380,430,840,270);dome(g,800,430,170,true);g.fillRect(1100,250,30,180);
  for(let i=0;i<2;i++){const a=-Math.PI/2+Math.sin(t*.8+i*2.2)*.55,x=i?1350:250,gr=g.createLinearGradient(x,880,x+Math.cos(a)*900,880+Math.sin(a)*900);gr.addColorStop(0,GR(.4));gr.addColorStop(1,GR(0));g.fillStyle=gr;g.beginPath();g.moveTo(x,880);g.lineTo(x+Math.cos(a-.09)*1000,880+Math.sin(a-.09)*1000);g.lineTo(x+Math.cos(a+.09)*1000,880+Math.sin(a+.09)*1000);g.fill()}
  g.strokeStyle=GR(.45);g.lineWidth=2;for(let x=-400;x<1700;x+=34){g.beginPath();g.moveTo(x,500);g.lineTo(x+360,860);g.moveTo(x+360,500);g.lineTo(x,860);g.stroke()}
  g.strokeStyle=GR(.9);g.lineWidth=8;for(let x=40;x<1600;x+=180){g.beginPath();g.moveTo(x,480);g.lineTo(x,870);g.stroke()}g.lineWidth=2;for(let x=0;x<1600;x+=24){g.beginPath();g.arc(x,488,12,0,6.283);g.stroke()}
  [[-.1,640],[.07,760]].forEach(([r,y],j)=>{g.save();g.translate(800,y);g.rotate(r);g.fillStyle=AMB(.85);g.fillRect(-900,-26,1800,52);g.font='700 30px "Courier New",monospace';g.textAlign='left';g.fillStyle='rgba(10,8,0,.9)';const s='  출입 금지 · RESTRICTED AREA · 정부 명령 제94-117호 ·';const tw=g.measureText(s).width,o=-((t*60*(j?1:-1))%tw+tw)%tw;for(let x=-900-tw+o;x<900;x+=tw)g.fillText(s,x,11);g.restore()})},
 (g,t)=>{g.fillStyle=GR(.1);g.strokeStyle=GR(.4);g.lineWidth=2;dome(g,800,430,150,true);g.fillRect(520,330,560,100);g.strokeRect(520,330,560,100);for(let x=0;x<1600;x+=60){g.beginPath();g.moveTo(x,400);g.lineTo(x,470);g.stroke()}
  const P=['진실을 공개하라','에너지는 모두의 것','STOP SECRECY','연구소를 열어라','무엇을 숨기는가','PROMETHEUS 복원'];
  P.forEach((s,i)=>{const x=130+i*265+(i%2)*40,b=Math.sin(t*2.6+i*1.7)*10,y=430+(i%2)*60+b;g.strokeStyle=GR(.8);g.lineWidth=5;g.beginPath();g.moveTo(x,y+70);g.lineTo(x,y+260);g.stroke();g.fillStyle=GR(.18);g.fillRect(x-120,y-10,240,82);g.strokeStyle=GR(.95);g.lineWidth=3;g.strokeRect(x-120,y-10,240,82);words(g,s,x,y+42,s.length>9?22:28,GR(1))});
  for(let r=0;r<3;r++){g.fillStyle=GR(.35+r*.25);for(let i=0;i<26;i++){const x=(i*64+r*31+rnd(i+r*30)*30)%1660-30,b=Math.abs(Math.sin(t*3+i*.9+r))*12;person(g,x,700+r*80-b,1.1+r*.25,0)}}},
 (g,t)=>{g.strokeStyle=GR(.45);g.lineWidth=2;g.beginPath();g.moveTo(0,700);g.lineTo(1600,700);g.stroke();
  const lit=t<14.2;const sw=Math.sin(t*1.1)*.12*(lit?1:.4),lx=800+Math.sin(sw)*330,ly=Math.cos(sw)*330;g.beginPath();g.moveTo(800,0);g.lineTo(lx,ly);g.stroke();
  if(lit){const gr=g.createRadialGradient(lx,ly+20,10,lx,ly+300,520);gr.addColorStop(0,GR(.35));gr.addColorStop(1,GR(0));g.fillStyle=gr;g.beginPath();g.moveTo(lx-30,ly);g.lineTo(lx-380,900);g.lineTo(lx+380,900);g.lineTo(lx+30,ly);g.fill()}
  g.fillStyle=GR(lit?.9:.25);g.beginPath();g.moveTo(lx-40,ly+30);g.lineTo(lx+40,ly+30);g.lineTo(lx+18,ly);g.lineTo(lx-18,ly);g.fill();
  if(t<11.4){g.fillStyle=GR(.75*Math.min(1,(11.4-t)/2));person(g,900+t*45,700,1.3,0)}
  g.strokeStyle=GR(.6);g.strokeRect(1360,380,150,320);if(t<11.4){g.fillStyle=GR(.12);g.fillRect(1362,382,146,316)}
  g.strokeStyle=GR(.8);g.lineWidth=3;g.fillStyle=GR(.1);g.fillRect(560,560,480,26);g.strokeRect(560,560,480,26);g.strokeRect(590,586,14,114);g.strokeRect(996,586,14,114);
  g.fillRect(680,420,200,140);g.strokeRect(680,420,200,140);g.fillStyle=GR(lit?.25:.4);g.fillRect(700,438,160,96);if(Math.floor(t*2)%2===0){g.fillStyle=GR(1);g.fillRect(712,510,14,18)}words(g,'_WAIT',780,480,22,GR(.9));
  g.strokeStyle=GR(.8);g.fillStyle=GR(.1);g.fillRect(1040,150,220,240);g.strokeRect(1040,150,220,240);g.fillStyle=GR(.6);g.fillRect(1040,150,220,44);words(g,'JUN',1150,182,26,'rgba(0,20,8,.9)');words(g,'1999',1150,318,78,GR(1));
  g.fillStyle=GR(.6);for(let i=0;i<60;i++){const x=(rnd(i)*1600+t*8*(rnd(i+60)-.5)*10+1600)%1600,y=(rnd(i+120)*800+t*(6+rnd(i)*10))%800;g.fillRect(x,y,2,2)}},
 // 6 · 신호 두절
 (g,t)=>{const bl=Math.floor(t*1.6)%2===0;g.strokeStyle=GR(.35);g.lineWidth=2;g.beginPath();for(let x=0;x<=1600;x+=8){const bump=Math.abs(x-((t*260)%1900-150))<40?Math.sin(x*.4)*30*Math.random():0;x?g.lineTo(x,640+bump):g.moveTo(0,640)}g.stroke();
  if(bl)words(g,'SIGNAL  LOST',800,440,96,RED(.9));
  words(g,'LAST CONTACT  ·  1999.06.06  23:40',800,540,30,GR(.8));const d=Math.floor(DAYS*Math.min(1,Math.pow(Math.max(0,t-1.5)/7,1.6)));words(g,`ELAPSED  ·  ${d.toLocaleString()} DAYS`,800,590,30,GR(.95))},
 // 7 · 세월 (홀로 남은 노심)
 (g,t)=>{const dk=ARC.dmg;g.strokeStyle=GR(.4);g.lineWidth=2;g.beginPath();g.moveTo(0,760);g.lineTo(1600,760);g.stroke();
  coreDisc(g,800,470,230,(.55+.25*Math.sin(t*.8))*(1-dk*.5)+(Math.random()<dk*.08?.5:0),t);
  g.strokeStyle=GR(.6);g.lineWidth=3;g.strokeRect(320,150,220,260);g.beginPath();g.moveTo(430,150);g.lineTo(430,410);g.moveTo(320,280);g.lineTo(540,280);g.stroke();
  g.save();g.beginPath();g.rect(322,152,216,256);g.clip();const snow=Math.floor(ARC.year)%2===0;g.strokeStyle=GR(.5);g.fillStyle=GR(.7);for(let i=0;i<60;i++){const x=322+((rnd(i)*216+t*(snow?8:-30)*(rnd(i+5)+.2))%216+216)%216,y=152+((rnd(i+40)*256+t*(snow?30:260)*(rnd(i+9)+.5))%256);if(snow)g.fillRect(x,y,3,3);else{g.beginPath();g.moveTo(x,y);g.lineTo(x-6,y+18);g.stroke()}}g.restore();
  words(g,'YEAR',1165,180,24,GR(.7));words(g,String(Math.floor(ARC.year)),1165,262,80,GR(1));
  if(!ARC.cracks){ARC.cracks=[];for(let k=0;k<14;k++){let x=rnd(k*7)*1600,y=rnd(k*7+1)*900;const pts=[[x,y]];for(let j=0;j<6;j++){x+=(rnd(k*7+j+2)-.5)*260;y+=(rnd(k*13+j)-.3)*200;pts.push([x,y])}ARC.cracks.push(pts)}}
  g.strokeStyle=GR(.55);g.lineWidth=2;ARC.cracks.slice(0,Math.floor(dk*14)).forEach(p=>{g.beginPath();p.forEach((q,j)=>j?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()});
  g.fillStyle=GR(.5);for(let i=0;i<50;i++){const x=(rnd(i)*1600+t*10*(rnd(i+3)-.5)*8+1600)%1600,y=(rnd(i+70)*900+t*(4+rnd(i)*8))%900;g.fillRect(x,y,2,2)}},
 // 8 · 접속 (CORE-13의 눈)
 (g,t)=>{const v=ARC.voice;ARC.voice*=.93;for(let k=0;k<6;k++){const r=90+k*55+v*30*(1-k/6);g.strokeStyle=GR(.18+.5*(1-k/6)*(.4+v));g.lineWidth=k===0?4:2;g.setLineDash(k%2?[18,14]:[]);g.save();g.translate(800,450);g.rotate(t*(k%2?.2:-.12)*(1+k*.2));g.beginPath();g.arc(0,0,r,0,6.283);g.stroke();g.restore()}g.setLineDash([]);
  const gr=g.createRadialGradient(800,450,0,800,450,90+v*60);gr.addColorStop(0,GR(.7+v*.3));gr.addColorStop(1,GR(0));g.fillStyle=gr;g.beginPath();g.arc(800,450,90+v*60,0,6.283);g.fill();
  g.strokeStyle=GR(.6);g.lineWidth=2;g.beginPath();for(let x=0;x<=1600;x+=6){const d=Math.abs(x-800)/800,y=450+Math.sin(x*.05+t*9)*v*90*(1-d)*(1-d);x?g.lineTo(x,y):g.moveTo(0,y)}g.stroke()}];
const CAP=['ARCHIVE 01 · 1987.03 · 재단 설립식','ARCHIVE 02 · 1991.08 · CORE-13 첫 점화','ARCHIVE 03 · 1994.11 · 국가 기밀 지정','ARCHIVE 04 · 1994.12 · 연구소 봉쇄','ARCHIVE 05 · 1995.02 · 시민 3만 명 집결','ARCHIVE 06 · 1999.06 · 마지막 연구원 퇴소','','CORE-13 · 자율 운전 기록',''];
const CAM=[[1.22,-120,40,1,0,0],[1.0,0,-20,1.12,40,30],[1.0,0,0,1.14,120,60],[1.1,-60,0,1,60,0],[1.0,0,40,1.12,0,-20],[1.0,0,0,1.15,0,-40],[1,0,0,1,0,0],[1,0,0,1.08,0,-10],[1,0,0,1,0,0]];
function arcFrame(){ARC.raf=0;if(introDone||!ARC.cv)return;const g=ARC.g,W=ARC.w,H=ARC.h,n=performance.now()/1000;g.setTransform(ARC.d,0,0,ARC.d,0,0);g.clearRect(0,0,W,H);
 const port=W/H<1.2,s=port?W/1000:Math.max(W/1600,H/900),bandH=900*s,oy=port?H*.94-bandH:(H-bandH)/2;
 const f=Math.min(1,(n-ARC.sw)/1.4);
 [[ARC.prev,ARC.prevT,1-f],[ARC.cur,ARC.curT,f]].forEach(([i,t0,a])=>{if(i<0||a<=0||!SCN[i])return;const lt=n-t0,c=CAM[i],e=Math.min(1,lt/22),ee=e*e*(3-2*e),z=c[0]+(c[3]-c[0])*ee,px=c[1]+(c[4]-c[1])*ee,py=c[2]+(c[5]-c[2])*ee,jx=(Math.random()<.04?(Math.random()-.5)*8:0);
  g.save();g.globalAlpha=a;g.beginPath();g.rect(0,oy,W,bandH);g.clip();g.translate(W/2+jx,oy+bandH/2);g.scale(s*z,s*z);g.translate(-800-px,-450-py);
  try{SCN[i](g,lt)}catch(err){}g.restore();
  if(CAP[i]){g.save();g.globalAlpha=a;const fs=Math.max(10,Math.min(14,W/50));g.font=`700 ${fs}px "Courier New",monospace`;g.textAlign='right';g.fillStyle=GR(.95);g.fillText(CAP[i],W-18,oy+bandH-14);
  if(Math.floor(n*2)%2===0){g.fillStyle=RED(.95);g.beginPath();g.arc(W-18-g.measureText(CAP[i]).width-14,oy+bandH-14-fs*.35,fs*.32,0,6.283);g.fill()}
  g.textAlign='left';g.fillStyle=GR(.7);const tc=lt+i*97.3;g.fillText(`TC ${String(Math.floor(tc/60)).padStart(2,'0')}:${String(Math.floor(tc%60)).padStart(2,'0')}:${String(Math.floor(tc*24%24)).padStart(2,'0')}`,18,oy+bandH-14);g.restore()}});
 g.fillStyle=GR(.25);for(let i=0;i<40;i++)g.fillRect(Math.random()*W,oy+Math.random()*bandH,1+Math.random()*2,1);
 const ty=oy+((n*90)%bandH);g.fillStyle=GR(.06);g.fillRect(0,ty,W,8);
 if(ARC.cur!==6&&ARC.cur!==8){const dg=g.createLinearGradient(0,0,W*.8,H*.75);dg.addColorStop(0,'rgba(1,10,4,.92)');dg.addColorStop(.45,'rgba(1,10,4,.6)');dg.addColorStop(1,'rgba(1,10,4,0)');g.fillStyle=dg;g.fillRect(0,0,W,H)}
 if(ARC.flash>0){g.fillStyle=`rgba(235,255,240,${Math.min(1,ARC.flash)})`;g.fillRect(0,0,W,H);ARC.flash-=.09}
 if(ARC.cur>=0||f<1||ARC.flash>0)ARC.raf=requestAnimationFrame(arcFrame)}

// ---------- 시네마틱 음악 (대기 음악 소리판을 구간별로 지휘) ----------
const CCH={Cm:[48,55,58,62,63],Cmd:[36,43,48,51,55],Ab:[44,51,55,58,60],Fm:[41,48,51,55,56],Gm:[43,50,53,58,62],G:[43,50,55,59,62],Eb:[39,46,51,55,58],Bb:[46,53,58,62,65],Db:[37,44,49,53,56]};
const CSEC={
 cold:{pad:.022,cut:200,lfo:50,hum:.09,prog:['Cmd'],per:8,heart:'slow'},
 rec:{pad:.035,cut:320,lfo:80,hum:.07,prog:['Cmd','Ab'],per:2,heart:'slow',ping:1},
 a0:{pad:.05,cut:750,lfo:200,hum:.04,prog:['Ab','Eb','Bb','Cm'],per:2,box:'hope'},
 a1:{pad:.06,cut:900,lfo:300,hum:.05,prog:['Ab','Bb','Cm','Cm'],per:2,box:'hope',arp:1,heart:'beat'},
 a2:{pad:.05,cut:380,lfo:80,hum:.08,prog:['Cm','Db'],per:2,press:1},
 a3:{pad:.06,cut:460,lfo:120,hum:.08,prog:['Fm','Db','Cm','G'],per:2,heart:'fast',siren:1},
 a4:{pad:.066,cut:850,lfo:220,hum:.06,prog:['Cm','Ab','Fm','G'],per:2,drums:1,arp:1},
 a5:{pad:.032,cut:300,lfo:60,hum:.05,prog:['Ab','Fm','Cm','Cm'],per:2,box:'sad'},
 years:{pad:.036,cut:330,lfo:90,hum:.07,prog:['Cm','Ab','Fm','G'],per:4,clock:1,box:'warble',warble:1},
 contact:{pad:.03,cut:240,lfo:40,hum:.09,prog:['Cmd'],per:8,heart:'slow',ping:1},
 warm:{pad:.058,cut:760,lfo:220,hum:.05,prog:['Eb','Ab','Cm','Bb'],per:2,box:'hope'}};
const CINE={sec:null,name:'',secBar:0,q:[],loops:{},mus:false};
function cineAt(bar,name){CINE.q.push({bar,name});CINE.q.sort((a,b)=>a.bar-b.bar)}
function cineApply(name,bar,t){if(name==='boot'){CINE.sec=null;IDLE.voices.forEach(os=>os.forEach((o,j)=>o.detune.setTargetAtTime(j?7:-7,t,.5)));IDLE.mode='intro';IDLE.off=bar;IDLE.gapA=(bar+7)*16+12;IDLE.gapB=(bar+8)*16;idleStage(2);return}
 const d=CSEC[name];CINE.sec=d;CINE.name=name;CINE.secBar=bar;
 IDLE.padG.gain.cancelScheduledValues(t);IDLE.padG.gain.setTargetAtTime(d.pad,t,name==='cold'?3:.9);
 IDLE.pf.frequency.cancelScheduledValues(t);IDLE.pf.frequency.setTargetAtTime(d.cut,t,.8);
 IDLE.lg.gain.setTargetAtTime(d.lfo,t,.8);IDLE.humG.gain.setTargetAtTime(d.hum,t,1);
 IDLE.voices.forEach(os=>os.forEach((o,j)=>o.detune.setTargetAtTime((j?7:-7)+(d.warble?(j?18:-18):0),t,1.5)))}
function cNote(t,m,v,dec,type,det){const c=IDLE.ac,o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.value=mf(m);if(det)o.detune.value=det;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0004,t+dec);o.connect(g);g.connect(IDLE.out);g.connect(IDLE.dl);g.connect(IDLE.rv);o.start(t);o.stop(t+dec+.05)}
function cNoise(t,dur,v,type,f,q,rv){const c=IDLE.ac,s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=IDLE.noise;s.loop=true;fl.type=type;fl.frequency.value=f;fl.Q.value=q||1;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+dur);s.connect(fl).connect(g);g.connect(IDLE.out);if(rv)g.connect(IDLE.rv);s.start(t,Math.random()*.4);s.stop(t+dur+.05)}
const MEL=[4,2,3,1,4,3,2,0],BOXP=[0,6,8,12];
function cineStep(t,s){const bar=Math.floor(s/16),pos=s%16;
 while(CINE.q.length&&bar>=CINE.q[0].bar){const e=CINE.q.shift();cineApply(e.name,e.bar,t);if(e.name==='boot')return}
 const d=CINE.sec;if(!d)return;const rb=bar-CINE.secBar,ch=CCH[d.prog[Math.floor(rb/d.per)%d.prog.length]];
 if(pos===0&&rb%d.per===0)IDLE.voices.forEach((os,k)=>os.forEach(o=>o.frequency.setTargetAtTime(mf(ch[k]),t,.7)));
 if(d.heart==='slow'){if(pos===0)idleThump(t,.32);if(pos===3)idleThump(t,.16)}
 if(d.heart==='beat'){if(pos===0)idleThump(t,.5);if(pos===8)idleThump(t,.28)}
 if(d.heart==='fast'){if(pos===0||pos===8)idleThump(t,.42);if(pos===3||pos===11)idleThump(t,.2)}
 if(d.box==='hope'&&BOXP.includes(pos)){const i=MEL[(rb*4+BOXP.indexOf(pos))%8];cNote(t,ch[i%ch.length]+24,.032,1.6,'triangle')}
 if(d.box==='sad'&&(pos===0||pos===10)){const i=MEL[(rb*2+(pos?1:0))%8];cNote(t,ch[i%ch.length]+24,.03,2.8,'sine')}
 if(d.box==='warble'&&(pos===0||pos===10)&&Math.random()<.8){const i=MEL[(rb*2+(pos?1:0))%8];cNote(t,ch[i%ch.length]+24,.026,3,'sine',(Math.random()-.5)*60)}
 if(d.arp&&pos%2===0&&Math.random()<.8){const i=IARP[(pos/2+rb)%8];idleNote(t,ch[i%ch.length]+12+(i>=ch.length?12:0),.04,.22)}
 if(d.press){if(pos%2===0)idleTick(t,pos%4===0?.07:.04,pos%4===0?3200:6000);if(pos===0||pos===8)idleThump(t,.22)}
 if(d.siren&&pos===0&&rb%2===0){const c=IDLE.ac,o=c.createOscillator(),g=c.createGain(),L=32*ISTEP;o.type='triangle';o.frequency.setValueAtTime(330,t);o.frequency.linearRampToValueAtTime(470,t+L*.5);o.frequency.linearRampToValueAtTime(330,t+L);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.022,t+L*.3);g.gain.linearRampToValueAtTime(0,t+L);o.connect(g);g.connect(IDLE.rv);g.connect(IDLE.out);o.start(t);o.stop(t+L+.05)}
 if(d.drums){if(pos===0)idleThump(t,.55);if(pos===6)idleThump(t,.32);if(pos===8)idleThump(t,.5);if(pos===11)idleThump(t,.28);if(pos===4||pos===12)cNoise(t,.16,.1,'bandpass',900,1.2,true)}
 if(d.clock&&pos%4===0)idleTick(t,.05,pos%8===0?5200:3600);
 if(d.ping&&pos===8&&rb%2===1)cNote(t,ch[4]+36,.016,3.2,'sine')}
// ---------- 효과음 ----------
const SFX={
 radio(){if(!CINE.mus)return;const t=IDLE.ac.currentTime+.01;cNoise(t,.35,.12,'bandpass',1700,1.4);const o=IDLE.ac.createOscillator(),g=IDLE.ac.createGain();o.type='sine';o.frequency.setValueAtTime(1400,t);o.frequency.exponentialRampToValueAtTime(700,t+.3);g.gain.setValueAtTime(.025,t);g.gain.exponentialRampToValueAtTime(.0004,t+.32);o.connect(g).connect(IDLE.out);o.start(t);o.stop(t+.35)},
 clap(dur,dens,v){if(!CINE.mus)return;const t0=IDLE.ac.currentTime+.02,n=Math.floor(dur*dens);for(let i=0;i<n;i++){const t=t0+Math.random()*dur,env=Math.sin(Math.PI*(t-t0)/dur);cNoise(t,.03+Math.random()*.03,v*env*(.5+Math.random()*.5),'bandpass',1200+Math.random()*1600,1.5,true)}},
 flash(){ARC.flash=.85;if(!ARC.raf)ARC.raf=requestAnimationFrame(arcFrame);if(!CINE.mus)return;const t=IDLE.ac.currentTime+.01;cNoise(t,.03,.25,'highpass',4000,1);const o=IDLE.ac.createOscillator(),g=IDLE.ac.createGain();o.frequency.setValueAtTime(2500,t+.03);o.frequency.exponentialRampToValueAtTime(7000,t+.6);g.gain.setValueAtTime(.008,t+.03);g.gain.exponentialRampToValueAtTime(.0004,t+.6);o.connect(g).connect(IDLE.out);o.start(t);o.stop(t+.65)},
 rise(d){if(!CINE.mus)return;const c=IDLE.ac,t=c.currentTime+.01,o=c.createOscillator(),o2=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();o.type=o2.type='sawtooth';o.frequency.value=55;o2.frequency.value=55.6;f.type='lowpass';f.Q.value=6;f.frequency.setValueAtTime(90,t);f.frequency.exponentialRampToValueAtTime(1800,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+d*.9);g.gain.linearRampToValueAtTime(0,t+d+.15);o.connect(f);o2.connect(f);f.connect(g);g.connect(IDLE.out);g.connect(IDLE.rv);o.start(t);o2.start(t);o.stop(t+d+.2);o2.stop(t+d+.2)},
 stamp(){if(!CINE.mus)return;const c=IDLE.ac,t=c.currentTime+.01,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(38,t+.25);g.gain.setValueAtTime(.7,t);g.gain.exponentialRampToValueAtTime(.0005,t+.6);o.connect(g);g.connect(IDLE.out);g.connect(IDLE.rv);o.start(t);o.stop(t+.65);cNoise(t,.12,.35,'bandpass',1400,1,true)},
 chain(){if(!CINE.mus)return;const t0=IDLE.ac.currentTime+.01;for(let i=0;i<9;i++){const t=t0+i*.06+Math.random()*.04;cNoise(t,.05,.18,'bandpass',3000+Math.random()*2500,6,true)}},
 loop(name,on,v){if(!CINE.mus)return;const c=IDLE.ac,t=c.currentTime;const L=CINE.loops[name];
  if(on&&!L){const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),am=c.createGain(),l=c.createOscillator(),lg=c.createGain();s.buffer=IDLE.noise;s.loop=true;
   if(name==='heli'){f.type='lowpass';f.frequency.value=260;f.Q.value=2;l.type='square';l.frequency.value=11;lg.gain.value=.5;am.gain.value=.5}else{f.type='bandpass';f.frequency.value=520;f.Q.value=.7;l.type='sine';l.frequency.value=.25;lg.gain.value=.35;am.gain.value=.65}
   l.connect(lg).connect(am.gain);s.connect(f).connect(am).connect(g);g.gain.value=0;g.gain.setTargetAtTime(v,t,1.2);g.connect(IDLE.out);g.connect(IDLE.rv);s.start();l.start();CINE.loops[name]={s,l,g}}
  if(!on&&L){L.g.gain.cancelScheduledValues(t);L.g.gain.setTargetAtTime(0,t,.8);L.s.stop(t+4);L.l.stop(t+4);delete CINE.loops[name]}},
 mega(){if(!CINE.mus)return;const c=IDLE.ac,t=c.currentTime+.01,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(1900,t);o.frequency.linearRampToValueAtTime(2300,t+.45);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.02,t+.35);g.gain.linearRampToValueAtTime(0,t+.5);o.connect(g);g.connect(IDLE.out);g.connect(IDLE.rv);o.start(t);o.stop(t+.55);
  for(let i=0;i<6;i++)cNoise(t+.6+i*.32,.22,.14,'bandpass',800+Math.random()*300,3,true)},
 steps(n){if(!CINE.mus)return;const t0=IDLE.ac.currentTime+.02;for(let i=0;i<n;i++){const t=t0+i*.62,v=.35*(1-i/n);cNoise(t,.09,v,'lowpass',380,1.2,true);cNoise(t+.03,.04,v*.4,'bandpass',2200,2)}},
 door(){if(!CINE.mus)return;const c=IDLE.ac,t=c.currentTime+.01,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(70,t);o.frequency.exponentialRampToValueAtTime(32,t+.4);g.gain.setValueAtTime(.8,t);g.gain.exponentialRampToValueAtTime(.0005,t+1.4);o.connect(g);g.connect(IDLE.out);g.connect(IDLE.rv);o.start(t);o.stop(t+1.5);cNoise(t,.5,.4,'lowpass',500,1,true);cNoise(t+.25,.03,.25,'highpass',3000,1)},
 click(){if(!CINE.mus)return;const t=IDLE.ac.currentTime+.01;cNoise(t,.025,.4,'highpass',2500,1,true)},
 glitch(){if(!CINE.mus)return;const t=IDLE.ac.currentTime+.01;for(let i=0;i<5;i++)cNoise(t+i*.05,.04,.2,'bandpass',300+Math.random()*4000,2)}};
function cineStop(){Object.keys(CINE.loops).forEach(k=>SFX.loop(k,false));CINE.q=[];CINE.sec=null;const sb=$('arcSub');if(sb)sb.classList.remove('on');const ob=$('opBox');if(ob)ob.classList.remove('on');const tm=$('term');if(tm)tm.classList.remove('big');if(opRes){const r=opRes;opRes=null;r('')}}
// ---------- 자막 (라디오 · 현장음) ----------
let subT=0,subI=0;
function radio(tag,txt,hold){const box=$('arcSub');if(!box)return;SFX.radio();$('arcSubT').textContent=tag;const x=$('arcSubX');x.textContent='';box.classList.add('on');clearInterval(subI);clearTimeout(subT);let k=0;
 subI=setInterval(()=>{if(!booting){clearInterval(subI);box.classList.remove('on');return}k++;x.textContent=txt.slice(0,k);if(k>=txt.length){clearInterval(subI);subT=setTimeout(()=>box.classList.remove('on'),(hold||4)*1000)}},38)}
// ---------- 터미널 출력 도우미 ----------
async function typeLog(txt,spd=26,voice){for(let i=0;i<txt.length;i++){if(!booting)return;buf+=escH(txt[i]);draw();if(txt[i]!==' '){if(voice){S_.key();ARC.voice=Math.min(1,ARC.voice+.35)}else if(i%2===0)S_.key()}await sleep(spd*(.7+Math.random()*.6))}}
async function logLine(date,txt,more,cls){buf+=`<span class="am">[${date}]</span> `;draw();S_.tick();if(cls)buf+=`<span class="${cls}">`;await typeLog(txt);if(cls)buf+='</span>';buf+='\n';if(more){buf+='             ';await typeLog(more,22);buf+='\n'}draw()}
async function redact(txt){const st=buf;buf=st+`<span class="warn">${'█'.repeat(txt.length)}</span>`;draw();await sleep(500);
 for(let i=0;i<=txt.length;i++){if(!booting)return;buf=st+`<span class="warn">${txt.slice(0,i)}${'█'.repeat(txt.length-i)}</span>`;draw();S_.tick();await sleep(70)}}
async function openFile(name){buf='';draw();buf+='C:\\ARCHIVE&gt; ';draw();await sleep(200);await typeCmd('TYPE '+name,48);buf+='\n\n';draw();S_.seek()}
async function say(txt,cls){buf+='<span class="hi">&gt; </span>';if(cls)buf+=`<span class="${cls}">`;await typeLog(txt,70,true);if(cls)buf+='</span>';buf+='\n';draw()}
// ---------- 운영자 이름 입력 ----------
let opRes=null;
function opSubmit(anon){if(!opRes)return;const v=anon?'':$('opIn').value.trim().slice(0,12);const r=opRes;opRes=null;$('opBox').classList.remove('on');try{$('opIn').blur()}catch(e){}S_.ok();r(v)}
function askName(sec){return new Promise(res=>{opRes=res;const b=$('opBox'),i=$('opIn');i.value=LS.get('op')||'';b.classList.add('on');setTimeout(()=>{try{i.focus({preventScroll:true})}catch(e){}},50);
 T.push(setTimeout(()=>{if(opRes===res)opSubmit(!i.value.trim())},sec*1000))})}
// ---------- 타임라인 ----------
async function prologue(waitAt,mus,nowBar){CINE.mus=mus;CINE.q=[];if(mus)cineAt(0,'cold');
 const W_=async b=>{await waitAt(b);return booting};const crt=$('crt');
 const cut=async()=>{SFX.glitch();crt.classList.add('glitch');await sleep(260);crt.classList.remove('glitch')};
 // ── 0막: 신호 두절
 arcScene(6);buf='';draw();
 if(!await W_(3))return;buf='<span class="hi">CORE-13</span> · 외부 통신 대기 중\n\n';draw();S_.tick();
 if(!await W_(6))return;buf+='<span class="hi">&gt; </span>';draw();
 if(!await W_(7))return;await typeLog('Are you there?',170,true);buf+='\n';draw();
 if(!await W_(8.5))return;buf+='<span class="hi">&gt; </span>';draw();await typeLog('...',420,true);buf+='\n';draw();
 if(!await W_(10))return;cineAt(10,'rec');buf+='<span class="hi">&gt; </span>';await typeLog('응답 없음. 기록 저장소를 엽니다.',55,true);buf+='\n';draw();S_.seek();
 if(!await W_(11.5))return;arcScene(-1);await cut();
 buf='<span class="hi">ARCHIVE RECOVERY MODE</span> · CORE-13 MAINTENANCE SHELL\n손상된 기록 저장소 복원 중 ... ';draw();S_.seek();await sleep(900);buf+='<span class="ok">6 / 9 섹터 복구</span>\n';draw();S_.ok();
 // ── 1막: 기록 (장면당 8마디)
 const A=[13,21,29,37,45,53];
 cineAt(A[0],'a0');if(!await W_(A[0]))return;arcScene(0);await openFile('ARCHIVE\\1987.LOG');
 await logLine('1987.03.14','비영리 과학 단체 「프로메테우스 재단」 설립.','설립 선언: "에너지는 모두의 것이어야 한다."');
 if(!await W_(A[0]+2))return;SFX.flash();SFX.clap(5,22,.22);setTimeout(SFX.flash,900);setTimeout(SFX.flash,2100);
 if(!await W_(A[0]+3.2))return;radio('RADIO · 1987','…오늘 문을 연 프로메테우스 재단은 모든 연구 결과를 대가 없이 공개하겠다고 밝혔습니다.',4);
 if(!await W_(A[0]+5.5))return;await logLine('1987.09.01','연구원 12명 합류. 첫 번째 수식 노트 작성 시작.');
 cineAt(A[1],'a1');if(!await W_(A[1]))return;arcScene(1);await openFile('ARCHIVE\\1991.LOG');
 await logLine('1990.05.20','수식 모델 13종 완성. 노심 설계명 CORE-13.');
 if(!await W_(A[1]+2))return;await logLine('1991.08.02','CORE-13 첫 점화 시도.');SFX.rise(7.5);
 if(!await W_(A[1]+3.5))return;await logLine('1991.08.02','출력 안정.','연구원 41명 전원 환호.','ok');SFX.clap(6,30,.28);
 if(!await W_(A[1]+5.5))return;radio('RADIO · 1991','연료가 아닌 수식으로 제어되는 원자로가 세계 최초로 가동에 성공했습니다.',4);
 cineAt(A[2],'a2');if(!await W_(A[2]))return;arcScene(2);T.push(setTimeout(()=>{if(booting)SFX.stamp()},9000));await openFile('ARCHIVE\\1994_11.LOG');
 radio('RADIO · 속보','정부가 프로메테우스 재단의 연구를 국가 안보 사안으로 규정했습니다.',3);
 if(!await W_(A[2]+2.4))return;buf+='<span class="am">[1994.11.30]</span> ';draw();S_.tick();await typeLog('정부, 재단의 핵심 기술을 ');await redact('국가 기밀');await typeLog('로 지정.');buf+='\n';draw();
 if(!await W_(A[2]+4.6))return;await logLine('1994.11.30','연구 결과 공개 금지. 위반 시 형사 처벌.',null,'warn');
 cineAt(A[3],'a3');if(!await W_(A[3]))return;arcScene(3);SFX.loop('heli',true,.07);await openFile('ARCHIVE\\1994_12.LOG');
 await logLine('1994.12.01 04:00','무장 인력 진입. 연구소 봉쇄.',null,'warn');SFX.chain();
 if(!await W_(A[3]+2.5))return;await logLine('1994.12.01 04:12','모든 자료 압수. 연구 중단 명령.');
 if(!await W_(A[3]+4.5))return;radio('RADIO · 1994','재단 측은 "연구는 평화적 목적"이라며 반발했지만, 연구소 출입은 전면 통제되고 있습니다.',3);
 cineAt(A[4],'a4');if(!await W_(A[4]))return;SFX.loop('heli',false);arcScene(4);SFX.loop('crowd',true,.12);await openFile('ARCHIVE\\1995.LOG');
 await logLine('1995.02.11','환경 단체·시민 3만 명, 연구소 앞 집결.');
 if(!await W_(A[4]+2))return;SFX.mega();radio('현장음','누구를 위한 에너지인가! 무엇을 숨기는가!',3);
 if(!await W_(A[4]+4.5))return;await logLine('1995.02.14','정부, 연구소 영구 폐쇄 결정. 연구원 해산.',null,'warn');
 if(!await W_(A[4]+6))return;radio('RADIO · 1995','시위는 나흘째 이어지고 있지만, 정부는 입장을 바꾸지 않겠다고 밝혔습니다.',2.5);
 cineAt(A[5],'a5');if(!await W_(A[5]))return;SFX.loop('crowd',false);arcScene(5);await openFile('ARCHIVE\\1999.LOG');
 await logLine('1999.06.06 23:40','마지막 연구원 퇴소.');SFX.steps(9);
 if(!await W_(A[5]+2.5))return;await logLine('1999.06.06 23:41','노심 전원 유지. 냉각 시스템 자동 모드.');
 if(!await W_(A[5]+4.2))return;SFX.door();
 if(!await W_(A[5]+5.2))return;SFX.click();buf+='             남긴 명령: ';draw();await typeLog('WAIT UNTIL SOMEONE COMES.',110);buf+='\n';draw();
 // ── 2막: 세월
 const Y0=61;cineAt(Y0,'years');if(!await W_(Y0))return;arcScene(7);ARC.year=1999;ARC.dmg=0;buf='<span class="hi">CORE-13 AUTONOMOUS LOG</span>\n\n';draw();S_.seek();
 const L=[[.5,'2000.01.01','연도 전환 점검 · 이상 없음',''],[2,'2003.07.19','냉각수 자동 보충 · 잔량 71%',''],[3.5,null,'아무도 오지 않았다.','hi'],[5,'2006.02.03','외부 전력 차단 · 예비 전원 전환','warn'],[6.5,'2009.10.28','중성자속 센서 3번 응답 없음','warn'],[8,null,'명령은 아직 유효하다. 기다릴 것.','hi'],
  [9.2,'2013.04.02','외부 접속 시도 감지 · 연결 실패',''],[10.5,'2017.08.15','기록 저장소 손상 34%','warn'],[12,null,'나는 수식을 계산했다. 반복해서. 노래처럼.','hi'],[13.4,'2022.12.24','예비 전원 12%','warn'],[14.8,TODAY,'…신호 감지.','am']];
 const yAnim=setInterval(()=>{if(!booting||ARC.cur!==7){clearInterval(yAnim);return}const b=nowBar()-Y0;ARC.year=1999+Math.max(0,Math.min(1,b/15))*(new Date().getFullYear()-1999);ARC.dmg=Math.max(0,Math.min(1,b/15))},120);
 for(const [b,d,txt,cls] of L){if(!await W_(Y0+b))return;if(d){await logLine(d,txt,null,cls||'')}else{buf+=`\n  <span class="hi">${escH(txt)}</span>\n\n`;draw();S_.tick()}if(cls==='warn')SFX.glitch();if(cls==='am'){S_.beep();ARC.flash=.3}}
 if(!await W_(Y0+15.6))return;arcScene(-1);await cut();buf='';draw();
 // ── 3막: 접속
 const C0=Y0+16;cineAt(C0,'contact');if(!await W_(C0))return;arcScene(8);$('term').classList.add('big');
 await say('신호가 안정되었습니다.');
 if(!await W_(C0+1.5))return;await say(`${DAYS.toLocaleString()}일 만의 접속입니다.`);
 if(!await W_(C0+3))return;await say('저는 CORE-13. 이 원자로의 제어 유닛입니다.');
 if(!await W_(C0+4.6))return;await say('당신을 무엇이라고 부르면 됩니까?');
 const nm=await askName(45);if(!booting)return;if(nm)LS.set('op',nm);const who=nm||'';
 const X=Math.ceil(nowBar()+.35);cineAt(X,'warm');if(!await W_(X))return;
 await say(who?`${who}.`:'…이름 없는 운영자.');
 if(!await W_(X+1.2))return;await say(who?'기억해 두겠습니다.':'괜찮습니다. 이름은 나중에 알려 주셔도 됩니다.');
 if(!await W_(X+2.6))return;await say('마지막 명령을 확인합니다: WAIT UNTIL SOMEONE COMES.');
 if(!await W_(X+4.1))return;await say('조건 충족. 명령을 종료합니다.','ok');S_.ok();
 if(!await W_(X+5.3))return;await say('이제, 당신의 명령을 기다립니다.');
 if(!await W_(X+6.6))return;await say('노심을 깨우겠습니다.','am');
 const B=X+8;if(!await W_(B-.35))return;arcScene(-1);await cut();$('term').classList.remove('big');buf='';draw();
 INTRO_P=B;if(mus)cineAt(B,'boot');
 await waitAt(B)}
$('opOk').addEventListener('click',()=>opSubmit());$('opAnon').addEventListener('click',()=>opSubmit(true));
// ---------- 부팅 연출 도우미: 박자를 일부러 흐트러뜨림 ----------
let apRes=null;
$('crt').addEventListener('pointerdown',()=>{if(apRes)approve('user')});
function approve(how){if(!apRes)return;const r=apRes;apRes=null;r(how)}
function shakeCrt(lv){const c=$('crt');c.classList.remove('sh1','sh2');void c.offsetWidth;c.classList.add(lv>1?'sh2':'sh1')}
async function spin(base,ms){const f='|/-\\';let i=0;const end=performance.now()+ms;while(performance.now()<end){if(!booting)return;buf=base+`<span class="dim2">${f[i++%4]}</span>`;draw(false);await sleep(80)}buf=base;draw()}
async function dots(n,ms){for(let i=0;i<n;i++){if(!booting)return;buf+='.';draw();S_.tick();await sleep(ms)}}
// 사람이 치듯: 단어 단위로 몰아치고, 중간에 오타 내고 지움
async function typeHuman(txt,typo){if(window.mdTr){const t2=window.mdTr(txt);if(t2!==txt){txt=t2;typo=null}}let i=0;while(i<txt.length){if(!booting)return;
  if(typo&&i===typo[0]){for(const c of typo[1]){buf+=escH(c);draw();S_.key();await sleep(40+Math.random()*30)}await sleep(260);for(let k=0;k<typo[1].length;k++){buf=buf.slice(0,-1);draw();S_.key();await sleep(70)}await sleep(120);typo=null}
  const c=txt[i++];buf+=escH(c);draw();S_.key();await sleep(c===' '||c==='/'?150+Math.random()*140:28+Math.random()*45)}}
// 3.0 boot telemetry: presentation follows the existing scripted milestones, not a second timer.
let bootHudObserver=null,bootHudFrame=0;
const BOOT_HUD_STAGES=['BIOS / MEMORY','DEVICE SCAN','COMMAND INPUT','FORMULA ENGINE','SYSTEM CHECK','IGNITION'];
function bootHud(stage,detail='',progress=0,warning=false){
 const crt=$('crt'),term=$('term');if(!crt||!term)return;
 let hud=crt.querySelector('.md3-boot-hud');
 if(stage<0){bootHudObserver?.disconnect();bootHudObserver=null;if(bootHudFrame)cancelAnimationFrame(bootHudFrame);bootHudFrame=0;crt.classList.remove('md3-boot');hud?.remove();return}
 if(!hud){
  hud=document.createElement('aside');hud.className='md3-boot-hud';hud.setAttribute('aria-hidden','true');
  hud.innerHTML='<div class="mbh-head"><span>CORE-13 / SERVICE CONSOLE</span><b>MD 3.0 DEV</b></div><div class="mbh-stage"><span class="mbh-num"></span><b class="mbh-name"></b><small class="mbh-detail"></small></div><div class="mbh-track"><i></i></div><div class="mbh-steps">'+BOOT_HUD_STAGES.map((s,i)=>'<span><i></i><small>'+String(i+1).padStart(2,'0')+' '+s+'</small></span>').join('')+'</div>';
  crt.appendChild(hud);crt.classList.add('md3-boot');
  bootHudObserver=new MutationObserver(()=>{if(!bootHudFrame)bootHudFrame=requestAnimationFrame(()=>{bootHudFrame=0;term.scrollTop=term.scrollHeight})});
  bootHudObserver.observe(term,{childList:true,subtree:true});
 }
 const name=BOOT_HUD_STAGES[stage];
 hud.querySelector('.mbh-num').textContent=String(stage+1).padStart(2,'0')+' / 06';
 hud.querySelector('.mbh-name').textContent=name;
 hud.querySelector('.mbh-detail').textContent=detail;
 hud.classList.toggle('caution',warning);
 hud.style.setProperty('--boot-value',Math.min(1,Math.max(0,progress)));
 hud.querySelectorAll('.mbh-steps span').forEach((e,i)=>{e.classList.toggle('done',i<stage);e.classList.toggle('active',i===stage)});
}
async function boot(){booting=true;const crt=$('crt');crt.classList.add('on');S_.power();
 const full=CINE_ON&&LS.get('cine')!=='1';INTRO_P=0;const mus=powered==='snd'&&idleIntroStart(full),T0=performance.now()/1000+.06,BT=4*60/88;
 const at=b=>mus?IDLE.t0+b*BT:null,live=()=>mus&&IDLE.ac&&IDLE.ac.state==='running',waitAt=async b=>{if(!booting)return;const ms=live()?(IDLE.t0+b*BT-IDLE.ac.currentTime)*1000:(T0+b*BT-performance.now()/1000)*1000;if(ms>0)await sleep(ms)};
 const nowBar=()=>live()?(IDLE.ac.currentTime-IDLE.t0)/BT:(performance.now()/1000-T0)/BT;
 const W=async b=>{await waitAt(INTRO_P+b);return booting};
 await sleep(950);if(!booting)return;S_.fanOn();
 if(full){await prologue(waitAt,mus,nowBar);if(!booting)return}
 LS.set('cine','1');const opn=LS.get('op');
 // ── 0: 커서만 깜빡이다가, 깜빡하며 BIOS가 뜸
 bootHud(0,'POST / STANDBY');buf='';draw();await sleep(650);if(!booting)return;
 crt.classList.add('flick');setTimeout(()=>crt.classList.remove('flick'),420);
 buf='<span class="hi">PROJECT MELTDOWN BIOS v2.0</span>   (C) 2026 elio_pm\n';draw();S_.tick();await sleep(160);
 buf+='Reactor Control Unit · Discord: elio_pm\n'+(opn?`Operator : <span class="am">${escH(opn)}</span>\n`:'')+'\n';draw();S_.tick();
 // ── 1: 메모리 검사 — 점점 빨라짐
 if(!await W(1))return;bootHud(0,'MEMORY TEST');buf+='Memory Test : ';draw();{const base=buf;let k=0,d=120;while(k<65536){if(!booting)return;k=Math.min(65536,k+4096);buf=base+`${String(k).padStart(5)}K`;bootHud(0,"MEMORY TEST",k/65536);draw();S_.tick();await sleep(d);d=Math.max(12,d*.74)}}
 buf+=' <span class="ok">OK</span>\n';draw();S_.ok();
 // ── 1.6: 드라이브는 금방, 센서는 하나가 응답 없음 → 재시도
 if(!await W(1.6))return;bootHud(1,'DRIVE / SENSOR BUS');{let b0=buf+'Detecting Primary Drive ...... ';S_.seek();await spin(b0,420);buf=b0+'<span class="ok">CORE-DISK 13F</span>\n';draw();
  b0=buf+'Detecting Neutron Sensors .... ';S_.seek();await spin(b0,650);if(!booting)return;bootHud(1,'SENSOR 04 / RETRY',.72,true);buf=b0+'<span class="warn">3 found</span>\n';draw();S_.bad();shakeCrt(1);
  await sleep(240);buf+='<span class="warn s4">  ! SENSOR #4 응답 없음</span>\n';draw();S_.bad();
  await sleep(380);buf+='  재시도 1/3 ';draw();await dots(3,210);buf+=' <span class="warn">실패</span>\n';draw();S_.bad();
  await sleep(160);buf+='  재시도 2/3 ';draw();await dots(3,110);const b1=buf;await spin(b1,Math.max(120,(INTRO_P+2.96-nowBar())*BT*1000))}
 if(!await W(3))return;bootHud(2,'INPUT READY',.15);buf+=' <span class="ok">연결됨 · 4 found</span>\n\n';draw();S_.ok();setTimeout(()=>S_.beep(),90);
 // ── 3: 망설이다가 직접 입력 (오타 한 번)
 if(mus)idleStage(3);buf+='C:\\&gt; ';draw();await sleep(620);if(!booting)return;
 await typeHuman('MELTDOWN.EXE /core /formulas=13',[4,'DWO']);if(!booting)return;bootHud(2,'COMMAND ACCEPTED',1);buf+='\n';draw();S_.key();
 // ── 4: 수식 엔진 적재 — 들쭉날쭉, 73%에서 멈칫, 화면 전압 강하
 if(!await W(4))return;bootHud(3,'LOADING 13 MODULES');if(mus)idleStage(4);{const pb=buf+'Loading formula engine  [',t0=performance.now(),dur=(INTRO_P+4.94-nowBar())*BT*1000;
  const KF=[[0,0],[.1,31],[.18,34],[.3,36],[.42,61],[.52,73],[.8,73],[.84,76],[1,100]];let lst='',got=0,stall=false;S_.whirr(1.2);
  while(true){if(!booting)return;const f=dur>0?Math.max(0,Math.min(1,(performance.now()-t0)/dur)):1;let p=100;for(let i=1;i<KF.length;i++)if(f<=KF[i][0]){const a=KF[i-1],b=KF[i];p=a[1]+(b[1]-a[1])*(f-a[0])/(b[0]-a[0]);break}p=Math.max(0,Math.min(100,Math.floor(p)));
   const st=f>.52&&f<.8;if(st&&!stall){stall=true;crt.classList.add('brown');S_.bad()}if(!st&&stall){stall=false;crt.classList.remove('brown');S_.whirr(.9)}
   while(got<NF&&p>=(got+1)*100/NF-1){const fq=FEQ[got];lst+=`  <span class="fcol"><span class="dim2">f${String(got+1).padStart(2,'0')}</span> ${escH(fq.n)}</span>${got%2?'\n':''}`;got++;S_.tick()}
   bootHud(3,st?'BUS / WAIT':'MODULE '+got+' / 13',p/100,st);const blink=st&&Math.floor(performance.now()/180)%2;buf=pb+'#'.repeat(p/5|0)+'.'.repeat(20-(p/5|0))+`] ${blink?'   ':String(p).padStart(3)}%\n`+lst;draw(false);if(f>=1)break;await sleep(40)}
  buf+=(got%2?'\n':'')+'\n';draw()}
 // ── 5: 시스템 점검 — 앞은 빠르게, 뒤는 무겁게
 if(!await W(5))return;bootHud(4,'INTEGRITY CHECK',.15);{const L=[['  노심 냉각 시스템 ........ ','[ OK ]','ok',3,70],['  중성자속 센서 .......... ','[ OK ]','ok',3,70],['  제어봉 구동 장치 ',null,'ok',0,0],['  수식 엔진 13/13 ........ ','[ LOADED ]','ok',3,260],['  경보 시스템 ............ ','[ ARMED ]','warn',4,0]];
  for(const [a2,b2,c2,sp,gap] of L){if(!booting)return;if(!b2){buf+=a2;draw();await dots(8,55);buf+=' <span class="ok">[ OK ]</span>\n';draw();S_.ok();await sleep(90);continue}
   await typeFast(a2,sp);if(c2==='warn')await sleep(380);buf+=`<span class="${c2}">${b2}</span>\n`;draw();if(c2==='warn'){S_.armed();shakeCrt(1)}else S_.ok();await sleep(gap)}}
 // ── 5.6: 점화 승인 — 사용자가 직접 (Y · Enter · 화면 터치), 없으면 잠시 뒤 자동 승인
 if(!await W(5.6))return;bootHud(4,'OPERATOR CONFIRM',.9,true);buf+='\n<span class="am">노심 점화를 승인하시겠습니까?</span>  <span class="dim2">Y · Enter · 화면 터치</span>\n[Y/N] ';draw();S_.beep();
 const how=await new Promise(res=>{apRes=res;crt.classList.add('ask');T.push(setTimeout(()=>approve('auto'),1.55*BT*1000))});crt.classList.remove('ask');if(!booting)return;
 bootHud(5,'IGNITION / READY',1,true);if(how==='auto'){buf+='<span class="dim2">— 응답 없음 · 자동 승인</span>\n';S_.tick()}else{buf+='<span class="hi">Y</span>\n';S_.key();S_.ok()}draw();
 {const D=Math.max(0,Math.ceil(nowBar()+.3-6));if(D){INTRO_P+=D;if(mus){IDLE.off=INTRO_P;IDLE.gapA=(INTRO_P+7)*16+12;IDLE.gapB=(INTRO_P+8)*16}}}
 // ── 6: 점화 시퀀스 — 수치 폭주, 경고가 점점 빨리 쏟아짐
 if(!await W(6))return;bootHud(-1);if(mus)idleStage(5);const head=buf.split('\n').slice(-3).join('\n');buf=head+'\n<span class="am">노심 점화 시퀀스 개시 ▶</span>\n\n';draw();S_.armed();crt.style.setProperty('--heat',.15);
 {const WARN=['출력 급상승','냉각수 압력 저하','제어봉 한계 접근','중성자속 임계 초과','노심 온도 경고','차폐 전압 불안정'],tr_=window.mdTr||(x=>x),term=$('term');
  // 단말기 자체가 과부하로 망가져 감: 큰 글씨 · 아스키 막대 · 썩어 가는 글자 · 쓰레기 문자 홍수 · 세 박자에 화면이 짓눌려 꺼짐
  crt.classList.add('ig');const top=`<span class="am">${escH(tr_('노심 점화 시퀀스 개시 ▶'))}</span>\n\n`;
  const ms=document.createElement('span');ms.textContent='0'.repeat(40);term.appendChild(ms);const cw=ms.getBoundingClientRect().width/40||9,lh=parseFloat(getComputedStyle(term).lineHeight)||22;ms.remove();
  const cs=getComputedStyle(term),cols=Math.max(24,Math.floor((term.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight))/cw)-1),rows=Math.max(10,Math.floor((innerHeight-parseFloat(cs.paddingTop)-20)/lh));
  const GL='░▒▓█#%&@$!?/\\|<>=+*',rot=(t,p)=>{if(p<=0)return t;let o='';for(const c of t)o+=c!==' '&&c!=='\n'&&Math.random()<p?GL[Math.random()*GL.length|0]:c;return o};
  const barW=Math.max(10,Math.min(46,cols-24)),bar=(f,over)=>{const n=Math.max(0,Math.min(barW,Math.round(Math.min(1,f||0)*barW)));return '['+'█'.repeat(n)+'░'.repeat(barW-n)+']'+(over?' ▲▲':'')};
  const garb=()=>{let o='';while(o.length<cols)o+=Math.random()<.12?' '+tr_(WARN[Math.random()*WARN.length|0])+' ':Math.random()<.5?'0x'+(Math.random()*65535|0).toString(16).toUpperCase().padStart(4,'0')+' ':GL[Math.random()*GL.length|0];return o.slice(0,cols)};
  let warns=[],wn=0,nextW=performance.now()+650,gap=600,lastC=0,stage=0;const cdAt=[[7,1],[7.25,2],[7.5,3]];
  while(true){if(!booting){crt.classList.remove('ig','ig1','ig2','c1','c2','c3');$('intro').classList.remove('igc');term.style.transform='';return}const nb=nowBar()-INTRO_P;if(nb>=7.72)break;const prog=Math.max(0,Math.min(1,(nb-6)/1.72));
   const temp=Math.round(310+prog*prog*2600),pw=Math.round(12+prog*prog*290);crt.style.setProperty('--heat',(.15+prog*.85).toFixed(2));
   crt.classList.toggle('ig1',prog>.38);crt.classList.toggle('ig2',prog>.7);
   if(performance.now()>=nextW){warns.push(`WARNING: ${tr_(WARN[wn++%WARN.length])} · ${pw}%`);S_.bad();if(prog>.35)shakeCrt(1);gap=Math.max(70,gap*.74);nextW=performance.now()+gap}
   for(const [b,n] of cdAt)if(nb>=b&&lastC<b){lastC=b;stage=n;$('intro').classList.add('igc');crt.classList.remove('c1','c2','c3');void crt.offsetWidth;crt.classList.add('c'+n);S_.count(660);shakeCrt(2)}
   const p=Math.max(0,prog-.4)*.9,jt=prog>.55?(Math.random()-.5)*prog*60|0:0;
   let out=top+`  ${'CORE TEMP'.padEnd(10)} ${bar(temp/2910)} <span class="${prog>.7?'warn':'am'}">${String(temp+jt).padStart(5)} K</span>\n`
    +`  ${'OUTPUT'.padEnd(10)} ${bar(pw/100,pw>100)} <span class="${pw>100?'warn':'am'}">${String(pw).padStart(5)} %</span>\n\n`;
   const room=rows-6,ws=warns.slice(-room);
   out+=ws.map((w,i)=>`<span class="warn">  ${escH(rot(w,p+(ws.length-1-i)*p*.12))}</span>`).join('\n');
   if(prog>.68){const fl=Math.min(room,Math.floor((prog-.68)/.32*room*1.4));const g=[];for(let i=0;i<fl;i++)g.push(`<span class="gb">${escH(garb())}</span>`);out+='\n'+g.join('\n')}
   buf=out;draw();
   term.style.transform=prog>.6&&Math.random()<.12?`translate(${(Math.random()-.5)*prog*24|0}px,${(Math.random()-.5)*prog*30|0}px) skewX(${((Math.random()-.5)*prog*10).toFixed(1)}deg)`:'';
   if(prog>.5&&Math.random()<.06){crt.classList.add('glitch');setTimeout(()=>crt.classList.remove('glitch'),90)}
   await sleep(33)}
  term.style.transform=''}
 // ── 7.75: 한 박자 완전한 정적 (음악도 비어 있음)
 buf='';draw(false);crt.classList.add('blank');crt.classList.remove('ig','ig1','ig2','c1','c2','c3');$('intro').classList.remove('igc');
 await waitAt(INTRO_P+8-1.32/BT);if(!booting)return;REV.ignited=true;S_.ignite();
 await waitAt(INTRO_P+8);if(!booting)return;crt.classList.remove('blank');crt.style.setProperty('--heat',0);buf='<span class="warn">IGNITION.</span>';draw(false);S_.count(1320);S_.fanOff();if(mus){idleStage(6);idleHit(IDLE.ac.currentTime+.01)}
 crt.classList.add('dim');document.body.classList.remove('sig-on');window.__mdSig=0;const it=$('intro');it.classList.add('lift');fitTitle();if(!fitTitle.on){fitTitle.on=1;addEventListener('resize',()=>{if(!introDone)fitTitle()})}it.classList.add('boom');setTimeout(()=>it.classList.remove('boom'),1600);coreReveal(BT*.5);
 const h=$('ih'),sub=it.querySelector('.ititle .sub2'),subT=sub.textContent;sub.textContent='';
 await waitAt(INTRO_P+8.75);if(!booting)return;it.classList.add('s2');await titleDecode(h);if(!booting)return;
 h.dataset.t=h.textContent;h.classList.remove('slice');void h.offsetWidth;h.classList.add('slice');S_.chime();shakeCrt(1);
 await waitAt(INTRO_P+9.5);if(!booting)return;it.classList.add('s3');for(let i=0;i<subT.length;i++){if(!booting)return;sub.innerHTML=escH(subT.slice(0,i+1))+'<span class="tcur"></span>';if(subT[i]!==' ')S_.key();await sleep(42+Math.random()*30)}
 await waitAt(INTRO_P+10.25);if(!booting)return;sub.textContent=subT;it.classList.add('s4');$('goB').focus({preventScroll:true})}
// ---------- 노심 등장: CRT처럼 가로선 → 원 → 레이더가 한 바퀴 돌며 스캔 조립 → 잠김 ----------
const REV={on:false,t0:0,A:.3,B:1,locked:false,pinged:null,pings:[],mc:null,n:0};
// Short cues use the audio clock, independent of frame rate.
function coreScanSound(skipped){
 if(!AC||!AM||!SND||VOL.intro<=0||REV.silent)return;
 const t=now0(),end=t+REV.A+REV.B;
 // Match the clockwise sweep, starting at twelve o'clock. Schedule once on
 // the audio clock so slow frames cannot bunch several clicks together.
 const turns=rods.map(o=>((Math.atan2(o.y,o.x)+Math.PI/2)/(2*Math.PI)+1)%1).sort((a,b)=>a-b);
 if(skipped)tone('square',990,t,.12,.12);
 let last=t;
 for(let i=0;i<turns.length;i+=5){
  const at=Math.max(last+.009,t+REV.A+REV.B*turns[i]);
  if(at>=end)break;
  tone('square',2400,at,.008,.09);
  last=at
 }
 tone('square',990,end,.12,.12);
 tone('square',1320,end+.07,.12,.12)
}
function skipIgnition(){
 if(REV.ignited||REV.silent||!AC||!AM||!SND||VOL.intro<=0)return;
 REV.ignited=true;
 // The normal boot schedules all its nodes synchronously. Only attenuate those nodes.
 const output=AM,ignition=AC.createGain();
 ignition.gain.value=.16;
 ignition.connect(output);
 try{AM=ignition;S_.ignite()}finally{AM=output}
}
function stopBootAudio(){
 if(REV.ignited)return;
 if(SND&&VOL.intro>0&&(!AC||AC.state==='closed'))aInit();
 if(AC&&AC.state==='suspended')AC.resume().catch(()=>{});
 if(!AC||!AM)return;
 S_.fanOff();
 // Previously scheduled ignition and chime nodes still point to the old gain.
 const old=AM,t=AC.currentTime;
 old.gain.cancelScheduledValues(t);
 old.gain.setValueAtTime(old.gain.value,t);
 old.gain.linearRampToValueAtTime(0,t+.09);
 AM=AC.createGain();AM.gain.value=SND ? .55*Math.min(1.5,VOL.intro) : 0;AM.connect(bootLimiter);
 setTimeout(()=>old.disconnect(),250)
}
function coreReveal(total,skipped=false,muted=false){REV.silent=muted||(skipped&&REV.locked);IGN=1;REV.on=true;REV.t0=performance.now()/1000;REV.B=Math.max(.6,total-REV.A);REV.locked=false;REV.pinged=new Set();REV.pings=[];shake=.25;
 if(!introDone||WP.on)coreScanSound(skipped)
}
// Lock the thirteen sectors in step with the existing audio sweep.
function lockSweep14(g,R,sweep,fade,cs){
 if(R<35||fade<=0)return;
 g.save();g.globalCompositeOperation='source-over';
 const gap=Math.PI*2/13;
 for(let i=0;i<13;i++){
  const angle=i*gap,p=Math.max(0,Math.min(1,(sweep-angle)/gap)),snap=1-(1-p)**3;
  g.save();g.rotate(angle+gap*.5);g.translate(0,-R*(1.145+.055*(1-snap)));
  g.globalAlpha=fade*(.28+.7*snap);
  g.fillStyle='#081412';g.fillRect(-R*.081,-R*.031,R*.162,R*.062);
  g.strokeStyle='rgba('+cs+',.55)';g.lineWidth=1;g.strokeRect(-R*.081,-R*.031,R*.162,R*.062);
  g.fillStyle=i===12?'#f1bb72':'rgb('+cs+')';
  g.fillRect(-R*.066,-R*.011,R*.132*snap,R*.022);
  if(R>108){g.font=Math.max(9,R*.058)+'px monospace';g.textAlign='center';g.fillText(String(i+1).padStart(2,'0'),0,-R*.055)}
  g.restore()
 }
 g.restore()
}
function revealFx(g,cx,cy,R,now){const t=now-REV.t0,A=REV.A,B=REV.B,a0=-Math.PI/2,cs=heatCol(heat).join(',');
 if(t>A+B+.9){REV.on=false;if(REV.mc){REV.mc.width=0;REV.mc.height=0;REV.mc=null}return}
 if(!REV.mc)REV.mc=document.createElement('canvas');const mc=REV.mc;if(mc.width!==g.canvas.width||mc.height!==g.canvas.height){mc.width=g.canvas.width;mc.height=g.canvas.height}
 const m=mc.getContext('2d');m.setTransform(1,0,0,1,0,0);m.clearRect(0,0,mc.width,mc.height);m.setTransform(dpr,0,0,dpr,0,0);m.fillStyle='#fff';m.strokeStyle='#fff';
 let edge=null;
 if(t<A){const p=t/A,p1=Math.min(1,p/.45),p2=Math.max(0,(p-.45)/.55),e1=1-Math.pow(1-p1,3),e2=1-Math.pow(1-p2,3),rx=p2>0?W*.55+(R*1.1-W*.55)*e2:W*.55*e1,ry=Math.max(1.5,R*1.1*e2);
  m.beginPath();m.ellipse(cx,cy,Math.max(1,rx),ry,0,0,6.283);m.fill();edge={rx,ry}}
 else if(t<A+B){const s=Math.min(1,(t-A)/B)*6.283;const RR=R*1.75;m.beginPath();m.rect(0,0,W,H);m.arc(cx,cy,RR,0,6.283,true);m.fill('evenodd');m.beginPath();m.moveTo(cx,cy);m.arc(cx,cy,RR,a0,a0+s);m.closePath();m.fill();m.lineWidth=7;m.beginPath();m.arc(cx,cy,R*1.06,0,6.283);m.stroke();edge={s}}
 else{m.fillRect(0,0,W,H)}
 g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-in';g.drawImage(mc,0,0);g.restore();
 g.save();g.setTransform(dpr,0,0,dpr,0,0);g.globalCompositeOperation='lighter';g.translate(cx,cy);
 if(t>=A)lockSweep14(g,R,Math.min(Math.PI*2,(t-A)/B*Math.PI*2),Math.max(0,1-Math.max(0,t-A-B)/.75),cs);
 if(edge&&edge.rx!=null){g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=2;g.shadowColor=`rgb(${cs})`;g.shadowBlur=18;g.beginPath();g.ellipse(0,0,Math.max(1,edge.rx),edge.ry,0,0,6.283);g.stroke();g.shadowBlur=0;
  const fw=Math.max(W,H)*.6,lf=g.createLinearGradient(-fw,0,fw,0);lf.addColorStop(0,`rgba(${cs},0)`);lf.addColorStop(.5,'rgba(255,255,255,.7)');lf.addColorStop(1,`rgba(${cs},0)`);g.fillStyle=lf;g.fillRect(-fw,-2,fw*2,4)}
 if(edge&&edge.s!=null){const a=a0+edge.s,L=R*1.7,bg=g.createLinearGradient(0,0,Math.cos(a)*L,Math.sin(a)*L);bg.addColorStop(0,'rgba(255,255,255,.95)');bg.addColorStop(1,`rgba(${cs},0)`);g.strokeStyle=bg;g.lineWidth=3;g.shadowColor=`rgb(${cs})`;g.shadowBlur=16;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*L,Math.sin(a)*L);g.stroke();g.shadowBlur=0;
  rods.forEach((o,i)=>{if(REV.pinged.has(i))return;const an=((Math.atan2(o.y,o.x)-a0)%6.283+6.283)%6.283;if(an<=edge.s){REV.pinged.add(i);REV.pings.push({x:o.x*R,y:o.y*R,l:1,born:now,c:o.ctl});}})}
 REV.pings=REV.pings.filter(p=>{p.l=1-(now-p.born)/.37;const rr=R*.062*(1+(1-p.l)*1.6);g.strokeStyle=p.c?`rgba(255,190,90,${p.l})`:`rgba(255,255,255,${p.l})`;g.lineWidth=1.6;g.beginPath();g.arc(p.x,p.y,rr,0,6.283);g.stroke();g.fillStyle=`rgba(${cs},${p.l*.35})`;g.fill();return p.l>0});
 if(t>=A+B&&!REV.locked){REV.locked=true;if(WP.on){kick=.55;ring(1);shake=.12;flash=.06}else{kick=1;ring(1);ring();shake=.45;flash=.3}}
 if(REV.locked){const p=Math.min(1,(t-A-B)/.6);g.strokeStyle=`rgba(255,255,255,${.8*(1-p)})`;g.lineWidth=3*(1-p)+1;g.beginPath();g.arc(0,0,R*(1.06+p*.9),0,6.283);g.stroke()}
 g.restore()}
// ---------- 타이틀 해독: 빛줄기가 지나가며 기호가 찍히고, 하나씩 제자리를 찾아 박힘 ----------
function titleDecode(h){const chs=[...h.querySelectorAll('.ch')],G='ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾗﾘﾙﾚﾛﾜ#%&@$01<>/\\=+*?░▒▓╳◇△',rg=()=>G[Math.random()*G.length|0],orig=chs.map(c=>c.dataset.o||(c.dataset.o=c.textContent));
 chs.forEach(c=>{c.style.width='';c.classList.remove('in','lk','dz','hot','nr','sp')});
 const wd=chs.map(c=>c.getBoundingClientRect().width);
 chs.forEach((c,i)=>{c.style.width=wd[i]+'px';c.style.textAlign='center';c.textContent='';c.classList.add('dw')});
 const N=chs.length,xs=chs.map(c=>c.offsetLeft+c.offsetWidth/2),x0=Math.min(...xs),x1=Math.max(...xs),xn=xs.map(x=>(x-x0)/Math.max(1,x1-x0)),SW=420,spawnAt=xn.map(v=>v*SW),lockAt=xn.map(v=>470+v*800+Math.random()*170),nx=chs.map(()=>0),done=new Array(N).fill(false);
 h.querySelectorAll('.dbeam,.dflare').forEach(e=>e.remove());const bm=document.createElement('span');bm.className='dbeam';h.appendChild(bm);const pad=(chs[0].offsetHeight||40)*.6,bx=t=>{const p=Math.min(1.12,t/SW);bm.style.left=(x0-pad+p*(x1-x0+pad*2))+'px';bm.style.opacity=p<.06?p/.06:p>1?Math.max(0,(1.12-p)/.12):1};
 const fin=()=>{chs.forEach((c,i)=>{c.textContent=orig[i];c.classList.remove('dz','hot','nr','sp','dw');c.classList.add('in');c.style.width='';c.style.textAlign=''});setTimeout(()=>bm.remove(),400)};
 const finale=()=>{const lw=h.querySelector('.w:last-child');if(lw){const fl=document.createElement('span');fl.className='dflare';fl.style.top=(lw.offsetTop+lw.offsetHeight*.52)+'px';h.appendChild(fl);setTimeout(()=>fl.remove(),1100);lw.classList.remove('dfin');void lw.offsetWidth;lw.classList.add('dfin')}try{kick=Math.max(kick,.5);ring()}catch(e){}};
 const st=performance.now();
 return new Promise(res=>{const step=()=>{if(!booting){fin();res();return}
  const t=performance.now()-st;let left=0;if(t<SW*1.15)bx(t);else if(bm.isConnected)bm.remove();
  for(let i=0;i<N;i++){if(done[i])continue;const c=chs[i];
   if(t<spawnAt[i]){left++;continue}
   if(t>=lockAt[i]){done[i]=true;c.textContent=orig[i];c.classList.remove('dz','hot','nr','sp','dw');c.style.width='';c.style.textAlign='';c.classList.add('in','lk');if(orig[i].trim())S_.tick();continue}
   left++;
   if(c.classList.contains('dw')){c.classList.remove('dw');c.classList.add('dz','sp');c.textContent=rg();nx[i]=t+40;continue}
   if(t>=nx[i]){const pr=(t-spawnAt[i])/(lockAt[i]-spawnAt[i]),near=lockAt[i]-t<150;c.classList.remove('sp');
    if(near&&Math.random()<.5){c.textContent=orig[i];c.classList.add('nr')}else{c.textContent=rg();c.classList.remove('nr')}
    c.classList.toggle('hot',Math.random()<.12);nx[i]=t+28+95*pr*pr}}
  if(left)requestAnimationFrame(step);else{fin();finale();res()}};requestAnimationFrame(step)})}
// 노심 아래로 제목이 겹치지 않게: 노심 아래 남는 공간에 맞춰 제목 묶음을 줄임
function fitTitle(){const tt=document.querySelector('#intro .ititle');if(!tt)return;tt.style.transform='';const W_=innerWidth,H_=innerHeight,mob=W_<=760,cb=H_*(mob?.3:.34)+Math.min(W_,H_)*.2*1.26+(mob?8:16),r=tt.getBoundingClientRect();if(r.top>=cb||!r.height)return;const s=Math.max(.68,(r.bottom-cb)/r.height);tt.style.transformOrigin='50% 100%';tt.style.transform='scale('+s.toFixed(3)+')'}
// ---------- 건너뛰기: 본편으로 바로 가지 않고, 노심과 SYSTEM START가 있는 마지막 화면으로 ----------
window.mdJumpTitle=function(){const it=$('intro');if(!it||introDone||it.classList.contains('s4'))return;
 try{window.__mdWalkStop&&window.__mdWalkStop()}catch(e){}
 booting=false;bootHud(-1);try{T.forEach(clearTimeout)}catch(e){}try{idleIntroEnd()}catch(e){}
 const silentBoot=powered==='mute';if(!powered)powered='mute';const pw=$('pwr');pw&&pw.classList.add('gone');
 ['arcSub','opBox'].forEach(id=>{const e=$(id);e&&e.classList.remove('on')});
 const crt=$('crt');crt.classList.remove('ig','ig1','ig2','c1','c2','c3','blank','brown','ask','sh1','sh2','off');crt.classList.add('on','dim');buf='';try{draw(false)}catch(e){}
 try{const tm=$('term');tm.style.transform='';const bg=$('crtBg'),g=bg&&bg.getContext('2d');g&&g.clearRect(0,0,bg.width,bg.height)}catch(e){}
 document.body.classList.remove('sig-on');window.__mdSig=0;
 const h=$('ih');h.classList.remove('slice');h.querySelectorAll('.dbeam,.dflare').forEach(e=>e.remove());
 h.querySelectorAll('.ch').forEach(c=>{if(c.dataset.o)c.textContent=c.dataset.o;c.classList.remove('dz','hot','nr','sp','dw','lk');c.classList.add('in');c.style.width='';c.style.textAlign=''});
 it.classList.remove('igc','boom');it.classList.add('lift','s2','s3','s4');fitTitle();
 try{if(!silentBoot)stopBootAudio()}catch(e){}
 try{idleTitle()}catch(e){console.warn('Idle music',e)}
 try{if(!REV.on&&!REV.locked)coreReveal(.9,true,silentBoot)}catch(e){IGN=1}
 try{if(!silentBoot)skipIgnition()}catch(e){console.warn('Core ignition',e)}
 setTimeout(()=>{try{$('goB').focus({preventScroll:true})}catch(e){}},60)};
