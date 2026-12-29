// ---------- 타이틀 배경: 원자로가 전기를 대는 도시 (형광 단색 실루엣) ----------
// mood: -1 정전·텅 빈 거리 · 0 침울(구부정한 사람, 희미한 폰, 낡은 차, 이슬비) · 1 전기가 돌아온 활기찬 도시
// 전력은 화면 가운데서부터 퍼지듯 건물마다 시간차를 두고 켜지고 꺼짐
window.mdCity=function(cv){const g=cv.getContext('2d');let W=0,H=0,dpr=1,run=true,last=performance.now(),col='#7dff9a',colT=0;
 let mood=0,target=0,prevT=0,tChg=0,burst=0;
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 let far=[],near=[],lamps=[],people=[],cars=[],drops=[],y0=0,road=0,ph=0;
 // 배치: 화면 크기가 바뀌면 다시
 function layout(){seed=7;y0=Math.round(H*.8);road=Math.round(H*.905);ph=Math.max(24,Math.min(64,H*.07,W*.085));
  const mk=(arr,hmin,hmax,wmin,wmax,ww,wh,gap)=>{let x=-20;while(x<W+20){const w=Math.round(W*(wmin+rnd()*(wmax-wmin))),h=Math.round(H*(hmin+rnd()*(hmax-hmin))),b={x,w,h,top:y0-h,win:[],pw:0,neon:null,ant:rnd()<.35,dly:0};
    const cw=ww+gap,ch=wh+gap*1.4,nx=Math.max(1,Math.floor((w-gap*2)/cw)),ny=Math.max(1,Math.floor((h-gap*3)/ch)),ox=x+(w-nx*cw+gap)/2;
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)b.win.push({x:ox+i*cw,y:b.top+gap*2+j*ch,th:rnd(),fl:rnd()<.06});
    arr.push(b);x+=w+Math.round(rnd()*W*.01)}};
  far=[];near=[];const u=Math.max(1,Math.min(W,H)/700);
  mk(far,.28,.6,.05,.1,3*u,4*u,3*u);mk(near,.16,.42,.09,.17,5*u,7*u,5*u);
  const mid=Math.min(W*.24,200);near.forEach(b=>{if(rnd()<.45&&(b.x+b.w<W/2-mid||b.x>W/2+mid)){const nw=Math.min(b.w*.7,110*u),nh=Math.max(12,18*u);b.neon={x:b.x+(b.w-nw)/2,y:b.top+b.h*.18,w:nw,h:nh,txt:['HOTEL','24H','BAR','CAFE','OPEN','NEWS','PHARMACY','ARCADE'][rnd()*8|0],th:.35+rnd()*.4}}});
  [...far,...near].forEach(b=>b.dly=Math.abs(b.x+b.w/2-W/2)/W*1.1);
  lamps=[];for(let x=W*.07;x<W;x+=Math.max(150,W*.16))lamps.push({x,th:rnd(),fl:rnd()<.4,dly:Math.abs(x-W/2)/W*1.1,pw:0});
  drops=[...Array(160)].map(()=>({x:rnd()*W,y:rnd()*H,v:.6+rnd()*.6}))}
 function size(){const d=Math.min(2,devicePixelRatio||1),w=innerWidth,h=innerHeight;if(w!==W||h!==H||d!==dpr){W=w;H=h;dpr=d;cv.width=W*dpr;cv.height=H*dpr;layout()}}
 const tgt=b=>(performance.now()/1000-tChg>b.dly?target:prevT);
 const al=(a)=>{g.globalAlpha=Math.max(0,Math.min(1,a))};
 // 사람: u=허리 편 정도(0 구부정 · 1 꼿꼿), 폰 빛은 u에 따라
 function person(p,t){const h=ph*p.s,u=p.u,x=p.x,y=y0+ph*.42,dir=p.dir,ps=p.ph;
  const lean=(.5-.46*u)*dir,hip={x:x,y:y-h*.47},sh={x:x+Math.sin(lean)*h*.36,y:hip.y-Math.cos(lean)*h*.36},hd={x:sh.x+Math.sin(lean*1.5)*h*.13,y:sh.y-Math.cos(lean*1.5)*h*.13-h*(.02+.03*u)};
  g.lineWidth=Math.max(1.6,h*.075);g.lineCap='round';g.beginPath();
  const sw=Math.sin(ps)*(.28+.22*u),kn=h*.25;
  for(const s of [sw,-sw]){const fx=hip.x+Math.sin(s)*h*.47,fy=y;g.moveTo(hip.x,hip.y);g.lineTo(hip.x+Math.sin(s)*kn*.9+dir*h*.02,hip.y+kn);g.lineTo(fx,fy)}
  g.moveTo(hip.x,hip.y);g.lineTo(sh.x,sh.y);
  // 팔: 한 팔은 흔들고, 한 팔은 폰을 듦 (구부정하면 허리춤, 꼿꼿하면 가슴 높이)
  g.moveTo(sh.x,sh.y);g.lineTo(sh.x-Math.sin(sw)*h*.2-dir*h*.02,sh.y+h*.3);
  const phx=sh.x+dir*h*(.16+.06*u),phy=sh.y+h*(.22-.16*u);g.moveTo(sh.x,sh.y);g.lineTo(sh.x+dir*h*.08,sh.y+h*(.17-.1*u));g.lineTo(phx,phy);g.stroke();
  g.beginPath();g.arc(hd.x,hd.y,h*.085,0,6.283);g.fill();
  // Rainy street silhouettes: a small coat and umbrella on some walkers.
  al(.32*p.a);g.beginPath();g.moveTo(sh.x-h*.13,sh.y+h*.04);g.lineTo(sh.x+h*.14,sh.y+h*.04);g.lineTo(hip.x+h*.17,hip.y+h*.1);g.lineTo(hip.x-h*.17,hip.y+h*.1);g.closePath();g.fill();
  if(p.s<.98&&mood<.55){const uy=hd.y-h*.12,ux=hd.x+dir*h*.12,ur=h*.38;al(.28*p.a);g.beginPath();g.arc(ux,uy,ur,Math.PI,0);g.closePath();g.fill();al(.66*p.a);g.beginPath();g.arc(ux,uy,ur,Math.PI,0);g.moveTo(ux,uy);g.lineTo(ux,uy+h*.40);g.stroke()}
  // 폰 빛
  const pb=.25+.75*u;al((.35+.65*u)*p.a);g.fillRect(phx-h*.025,phy-h*.04,h*.05,h*.075);
  if(u>.3){const gr=g.createRadialGradient(phx,phy,0,phx,phy,h*.35);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');al(.22*pb*u*p.a);g.fillStyle=gr;g.fillRect(phx-h*.35,phy-h*.35,h*.7,h*.7);g.fillStyle=col}
  al(p.a)}
 // 차: nice=1 좋은 차(낮고 매끈 · 밝은 전조등) / 0 낡은 차(각지고 덜컹 · 전조등 하나)
 function car(c,t){const s=ph*1.55,x=c.x,y=road+c.dir*ph*.22+Math.sin(t*14+c.x*.05)*(c.nice?0:s*.012),d=c.dir,w=s*(c.nice?2.1:1.75),h=s*(c.nice?.42:.55);
  g.lineWidth=Math.max(1.4,s*.04);g.beginPath();
  if(c.nice){g.moveTo(x-w/2,y);g.lineTo(x-w/2,y-h*.45);g.quadraticCurveTo(x-w*.15*d,y-h*1.05,x+w*.25*d,y-h*.85);g.lineTo(x+w/2,y-h*.5);g.lineTo(x+w/2,y)}
  else{g.moveTo(x-w/2,y);g.lineTo(x-w/2,y-h*.55);g.lineTo(x-w*.3*d,y-h*.55);g.lineTo(x-w*.2*d,y-h);g.lineTo(x+w*.22*d,y-h);g.lineTo(x+w*.32*d,y-h*.55);g.lineTo(x+w/2,y-h*.55);g.lineTo(x+w/2,y)}
  g.closePath();al(.21);g.fill();al(.85);g.stroke();
  // Side glass and trim make the wire silhouette feel like a rain-soaked vehicle.
  al(.25);g.beginPath();g.moveTo(x-w*.32,y-h*.42);g.lineTo(x+w*.34,y-h*.42);g.stroke();g.fillRect(x-w*.16,y-h*.55,w*.32,h*.07);
  g.beginPath();for(const wx of [-w*.3,w*.3]){g.moveTo(x+wx+s*.13,y);g.arc(x+wx,y,s*.13,0,6.283)}al(1);g.fillStyle='#000';g.fill();g.fillStyle=col;g.stroke();
  // 전조등 · 미등
  const fx=x+d*w/2,fy=y-h*.3;al(c.nice?1:.45);g.fillRect(fx-s*.04,fy-s*.03,s*.08,s*.06);
  const bl=c.nice?s*3.2:s*1.3,gr=g.createLinearGradient(fx,0,fx+d*bl,0);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');al(c.nice?.28:.1);g.fillStyle=gr;g.beginPath();g.moveTo(fx,fy);g.lineTo(fx+d*bl,fy-s*.35);g.lineTo(fx+d*bl,fy+s*.3);g.closePath();g.fill();g.fillStyle=col;
  if(c.nice){al(.9);g.fillRect(x-d*w/2-s*.03,fy-s*.02,s*.06,s*.05)}
  else if(Math.sin(t*3+c.x)>.6){al(.12);g.beginPath();g.arc(x-d*(w/2+s*.25),y-s*.12,s*.12,0,6.283);g.fill()}
  // A faint headlamp reflection on the wet road, separate from the actual light cone.
  const rf=g.createLinearGradient(fx,0,fx+d*bl*.65,0);rf.addColorStop(0,col);rf.addColorStop(1,'rgba(0,0,0,0)');al(c.nice?.10:.055);g.fillStyle=rf;g.fillRect(Math.min(fx,fx+d*bl*.65),y+s*.13,Math.abs(bl*.65),Math.max(2,s*.045));g.fillStyle=col;al(1)}
 function frame(){if(!run)return;requestAnimationFrame(frame);size();const now=performance.now(),dt=Math.min(.05,(now-last)/1000),t=now/1000;last=now;
  if(t-colT>.5){colT=t;const v=(getComputedStyle(document.documentElement).getPropertyValue('--glow')||'').trim();if(v)col=v}
  mood+=(target+burst-mood)*Math.min(1,dt*1.6);if(burst>0)burst=Math.max(0,burst-dt*.4);
  const P=Math.max(0,mood),D=Math.max(0,-mood);
  g.setTransform(dpr,0,0,dpr,0,0);g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,W,H);g.fillStyle=col;g.strokeStyle=col;
  // 하늘: 도시 불빛이 하늘에 번짐
  {const gr=g.createLinearGradient(0,y0-H*.6,0,y0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,col);al(.03+.16*P);g.fillStyle=gr;g.fillRect(0,0,W,y0);g.fillStyle=col}
  // 건물
  const drawB=(arr,fillA,lineA,winS,litBase)=>{arr.forEach(b=>{const tg=tgt(b);b.pw+=(tg-b.pw)*Math.min(1,dt*(tg>b.pw?2.4:1.6));const bp=Math.max(0,b.pw),bd=Math.max(0,-b.pw);
    al(fillA);g.fillStyle='#000';g.fillRect(b.x,b.top,b.w,b.h);g.fillStyle=col;al(fillA*.1+.05*bp);g.fillRect(b.x,b.top,b.w,b.h);
    al(lineA*(.6+.4*bp));g.lineWidth=1;g.strokeRect(b.x+.5,b.top+.5,b.w-1,b.h);
    // Roof lips and thin facade seams keep depth on the lightweight 2D mode.
    al(lineA*.65);g.fillRect(b.x,b.top,b.w,2);al(lineA*.18);g.fillRect(b.x+b.w*.78,b.top+2,Math.max(2,b.w*.11),b.h-2);if(b.w>60){al(lineA*.42);g.fillRect(b.x+b.w*.34,b.top+4,1,b.h-4);g.fillRect(b.x+b.w*.67,b.top+4,1,b.h-4)}
    if(b.ant){g.beginPath();g.moveTo(b.x+b.w*.7,b.top);g.lineTo(b.x+b.w*.7,b.top-b.h*.12);g.stroke();if(bp>.5&&Math.sin(t*3+b.x)>.4){al(.9);g.fillRect(b.x+b.w*.7-1.5,b.top-b.h*.12-1.5,3,3)}}
    const lit=litBase*(1-bd)+(.78-litBase)*bp;
    b.win.forEach(w=>{let on=w.th<lit;if(on&&w.fl&&bp<.5&&Math.sin(t*(7+w.th*9)+w.x)>.2)on=false;if(!on)return;al((.35+.55*bp)*(.6+.4*w.th));g.fillRect(w.x,w.y,winS[0],winS[1])});
    if(b.neon){const n=b.neon,on=bp>n.th&&!(bp<n.th+.15&&Math.sin(t*23+n.x)>0);al(on?.95:.12);g.lineWidth=1.5;g.strokeRect(n.x,n.y,n.w,n.h);g.font=`700 ${Math.round(n.h*.62)}px "Courier New",monospace`;g.textAlign='center';g.textBaseline='middle';g.fillText(n.txt,n.x+n.w/2,n.y+n.h/2+1);
     if(on){const gr=g.createRadialGradient(n.x+n.w/2,n.y+n.h/2,0,n.x+n.w/2,n.y+n.h/2,n.w*.8);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');al(.14);g.fillStyle=gr;g.fillRect(n.x-n.w*.3,n.y-n.w*.6,n.w*1.6,n.w*1.4);g.fillStyle=col}}})};
  const u=Math.max(1,Math.min(W,H)/700);
  drawB(far,.9,.12,[3*u,4*u],.07);drawB(near,1,.3,[5*u,7*u],.09);
  // 길: 인도 · 차도 · 차선
  al(1);g.fillStyle='#000';g.fillRect(0,y0,W,H-y0);const wet=g.createLinearGradient(0,y0,0,H);wet.addColorStop(0,col);wet.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=wet;al(.055+.055*P);g.fillRect(0,y0,W,H-y0);g.fillStyle=col;al(.35);g.fillRect(0,y0,W,1.5);al(.18);g.fillRect(0,y0+ph*.55,W,1);
  al(.08+.12*P);for(let x=-((t*(20+60*P))%80);x<W;x+=80)g.fillRect(x,road,40,1.5);
  // 가로등
  lamps.forEach(l=>{const tg=tgt(l);l.pw+=(tg-l.pw)*Math.min(1,dt*2);const lp=l.pw;let on=lp>-.3&&(l.th<.55+.6*lp);if(on&&lp<.4&&l.fl&&Math.sin(t*(11+l.th*13))>.3)on=false;
   const ly=y0-ph*2.6;al(.5);g.lineWidth=2;g.beginPath();g.moveTo(l.x,y0);g.lineTo(l.x,ly);g.lineTo(l.x+ph*.4,ly);g.stroke();
   if(on){const k=.4+.6*Math.max(0,lp);al(.95);g.fillRect(l.x+ph*.3,ly,ph*.2,ph*.08);const gr=g.createRadialGradient(l.x+ph*.4,ly,0,l.x+ph*.4,ly,ph*2.8);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');al(.16*k);g.fillStyle=gr;g.beginPath();g.moveTo(l.x+ph*.4,ly);g.lineTo(l.x+ph*1.9,y0+ph*.5);g.lineTo(l.x-ph*1.1,y0+ph*.5);g.closePath();g.fill();g.fillStyle=col}});
  // 사람: 분위기에 따라 생기고(정전이면 안 생김), 화면 안에서도 자세가 바뀜
  const rate=mood<0?.55*(1+mood):.55+1.3*P;if(Math.random()<rate*dt&&people.length<14){const dir=Math.random()<.5?1:-1;people.push({x:dir>0?-30:W+30,dir,ph:Math.random()*6,s:.85+Math.random()*.3,u:P*.8,a:0})}
  g.strokeStyle=col;g.fillStyle=col;
  people=people.filter(p=>{p.u+=(P-p.u)*Math.min(1,dt*(P>p.u?1.4:.8));p.a=Math.min(1,p.a+dt*2);const v=(18+38*p.u)*Math.max(.8,ph/40)*(1+D*1.6);p.x+=p.dir*v*dt;p.ph+=dt*(4+4*p.u);al(.88*p.a);person(p,t);return p.x>-60&&p.x<W+60});
  // 차
  const crate=mood<-.2?0:.12+.35*P;if(Math.random()<crate*dt&&cars.length<3){const dir=Math.random()<.5?1:-1;cars.push({x:dir>0?-ph*4:W+ph*4,dir,nice:P>.55?1:0})}
  cars=cars.filter(c=>{c.x+=c.dir*(c.nice?ph*6:ph*1.9)*dt;car(c,t);return c.x>-ph*5&&c.x<W+ph*5});
  // 이슬비: 침울할수록
  const rn=Math.max(0,.75-P*1.2)*(1-D*.3);if(rn>.02){al(.18*rn);g.lineWidth=1;g.beginPath();drops.forEach(d=>{d.y+=H*.9*d.v*dt;d.x-=H*.08*d.v*dt;if(d.y>y0+ph){d.y=-10;d.x=Math.random()*W*1.1}g.moveTo(d.x,d.y);g.lineTo(d.x+H*.006,d.y-H*.03)});g.stroke()}
  // 정전: 전체가 가라앉음
  if(D>0){al(.45*D);g.fillStyle='#000';g.fillRect(0,0,W,H);g.fillStyle=col}
  // 제목이 잘 읽히게 가운데 위쪽을 살짝 어둡게
  {const gr=g.createRadialGradient(W/2,H*.44,0,W/2,H*.44,Math.max(W*.5,Math.min(W,H)*.6));gr.addColorStop(0,'rgba(0,0,0,.8)');gr.addColorStop(.6,'rgba(0,0,0,.5)');gr.addColorStop(1,'rgba(0,0,0,0)');al(1);g.fillStyle=gr;g.fillRect(0,0,W,H);g.fillStyle=col}
  // 켜지는 순간 번쩍
  if(burst>.6){al((burst-.6)*.5);g.fillRect(0,0,W,H)}
  al(1)}
 return {
  mood(v){if(v===target)return;prevT=target;target=v;tChg=performance.now()/1000},
  burst(){prevT=target;target=1;tChg=performance.now()/1000-.0;burst=1;[...far,...near,...lamps].forEach(b=>b.dly*=.5)},
  start(){run=true;last=performance.now();requestAnimationFrame(frame)},
  stop(){run=false},
  get value(){return mood}}};
