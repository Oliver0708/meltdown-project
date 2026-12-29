// ---------- 전력망: 노심 아래 밤의 도시. 노심 → 송전탑 → 도시로 전기가 흐르고, 출력이 오르면 가운데부터 창문 불이 번짐 ----------
// 겹: 먼 냉각탑과 김 · 흐린 먼 도시 · 가운데 도시 · 앞 도시(옥상 소품 · 안테나 경고등) · 젖은 길 반사 · 지나가는 차 불빛
(function(){
 const core=document.getElementById('coreC');if(!core)return;
 const cv=document.createElement('canvas');cv.id='gridC';cv.setAttribute('aria-hidden','true');core.after(cv);const g=cv.getContext('2d');
 let PING=[];window.mdGridPing=x=>{PING.push({x,t:performance.now()/1000});if(PING.length>8)PING.shift()};
 let W=0,H=0,key='',L=null,acc=[125,255,154],accT=0,lt=0,pw=0,kk=0,beat=0;
 const sd=s=>()=>(s=(s*16807)%2147483647)/2147483647;let rnd=sd(7);
 const A=(a)=>`rgba(${acc[0]},${acc[1]},${acc[2]},${Math.max(0,Math.min(1,a)).toFixed(3)})`;
 const mix=(k,a)=>`rgba(${acc.map(c=>Math.round(c*k)).join(',')},${Math.max(0,Math.min(1,a)).toFixed(3)})`;
 // 3.0 observation bay: restrained depth and industrial geometry around the existing radar.
 function chamber(c,G,port,vp,base){
  if(typeof PAT!=='undefined'&&PAT!=='grid'||document.body.classList.contains('wp')||document.body.classList.contains('vshow'))return;
  const left=port?9:16,right=port?W-9:Math.min(W-16,(vp?.getBoundingClientRect().left||W)-12);
  const top=port?116:80,bot=Math.min(H-14,base),w=right-left,h=bot-top;if(w<120||h<92)return;
  const trim=Math.min(port?15:42,w*.07),gap=G.R*1.48;
  c.save();c.beginPath();c.rect(left,top,w,h);c.moveTo(G.cx+gap,G.cy);c.arc(G.cx,G.cy,gap,0,Math.PI*2,true);c.clip('evenodd');
  // Faint wall wash, mirrored columns and safe peripheral perspective lines.
  const wall=c.createLinearGradient(left,0,right,0);wall.addColorStop(0,mix(.04,.72));wall.addColorStop(.12,A(.07));wall.addColorStop(.42,A(0));wall.addColorStop(.58,A(0));wall.addColorStop(.88,A(.07));wall.addColorStop(1,mix(.04,.72));c.fillStyle=wall;c.fillRect(left,top,w,h);
  const roof=c.createLinearGradient(0,top,0,top+Math.min(86,h*.2));roof.addColorStop(0,mix(.22,.62));roof.addColorStop(.14,A(.10));roof.addColorStop(1,A(0));c.fillStyle=roof;c.fillRect(left,top,w,Math.min(86,h*.2));
  c.strokeStyle=A(.22);c.lineWidth=1;c.strokeRect(left+.5,top+.5,w-1,h-1);
  for(const [x,dir] of [[left,1],[right,-1]]){
   const x1=x+dir*trim;c.fillStyle=mix(.07,.65);c.fillRect(Math.min(x,x1),top,trim,h);
   c.strokeStyle=A(.22);c.beginPath();c.moveTo(x1,top);c.lineTo(x1,bot);c.moveTo(x+dir*trim*.25,top+trim);c.lineTo(x1,top+trim*2.5);c.lineTo(x1,bot-trim*2);c.lineTo(x+dir*trim*.25,bot-trim);c.stroke();
   for(let y=top+trim*2.5;y<bot-trim;y+=Math.max(19,trim*.9)){c.fillStyle=A(.12);c.fillRect(Math.min(x+dir*5,x1-dir*4),y,Math.max(2,trim-9),1)}
   c.fillStyle=A(.45);c.fillRect(Math.min(x+dir*3,x+dir*6),top+trim*3,3,Math.min(h*.22,48));
   // Segmented illuminated framing only; the central canvas is never replaced.
   c.strokeStyle=A(.32);c.lineWidth=1.5;c.beginPath();c.moveTo(x1+dir*8,top+4);c.lineTo(x1+dir*trim,top+4);c.lineTo(x1+dir*trim*2,top+trim);c.lineTo(x1+dir*trim*3,top+trim);c.stroke();
  }
  c.strokeStyle=A(.11);c.lineWidth=1;
  for(let i=1;i<5;i++){const y=top+i*h*.19;c.beginPath();c.moveTo(left+trim,y);c.lineTo(right-trim,y);c.stroke()}
  // High-level display scale: no labels on small screens and no faux buttons.
  if(!port&&w>440){c.font='10px monospace';c.fillStyle=A(.42);c.fillText('OBSERVATION BAY  /  CORE-13',left+trim+10,top+17);c.textAlign='right';c.fillText('CONTROL LINK  /  ONLINE',right-trim-10,top+17);c.textAlign='left';for(let x=left+trim+12;x<right-trim;x+=16){c.fillStyle=A(.15);c.fillRect(x,top+28,1,(x%5===0?7:3))}}
  c.restore();
 }
 // ── 한 번만 그려 두는 실루엣(가로세로·코어 위치가 바뀔 때만 다시)
 function layout(G){const w=innerWidth,h=innerHeight,vp=document.getElementById('vPanel'),k=[w,h,Math.round(G.cx),Math.round(G.cy),Math.round(G.R),vp?Math.round(vp.getBoundingClientRect().top):0,Math.round(window.mdGround||0),acc.join(),window.__wpCH||1,typeof PAT==='undefined'?'grid':PAT,document.body.classList.contains('vshow'),document.body.classList.contains('wp')].join();if(k===key)return;key=k;W=w;H=h;cv.width=w;cv.height=h;rnd=sd(7);
  const port=w<h,pt=port&&vp?vp.getBoundingClientRect().top:h,base=port&&window.mdGround>0?Math.min(h-2,window.mdGround):Math.min(h-(port?2:56),pt-2,G.cy+G.R*(port?1.62:1.8)),top=G.cy+G.R*1.18,maxH=Math.max(0,(base-top)*(window.__wpCH||1));
  L={base,maxH,cx:G.cx,cy:G.cy,R:G.R,wins:[],beacons:[],cars:[],towers:[],static:null};if(maxH<14)return;
  const s=Math.max(.6,Math.min(1.5,G.R/180)),st=document.createElement('canvas');st.width=w;st.height=h;const c=st.getContext('2d');chamber(c,G,port,vp,base);
  // 지평선 위 하늘 빛
  const sky=c.createLinearGradient(0,base-maxH*1.6,0,base);sky.addColorStop(0,mix(1,0));sky.addColorStop(.58,mix(1,.025));sky.addColorStop(1,mix(1,.15));c.fillStyle=sky;c.fillRect(0,base-maxH*1.6,w,maxH*1.6);
  // 먼 냉각탑 두 개(노심 쪽) — 김은 매 프레임
  [G.cx-G.R*2.2,G.cx+G.R*2.6].filter(x=>x>20&&x<w-20).forEach((x,i)=>{const th=maxH*(.95-i*.15),tw_=th*.42;c.fillStyle=mix(.13,.75);c.beginPath();c.moveTo(x-tw_,base);c.quadraticCurveTo(x-tw_*.5,base-th*.6,x-tw_*.62,base-th);c.lineTo(x+tw_*.62,base-th);c.quadraticCurveTo(x+tw_*.5,base-th*.6,x+tw_,base);c.fill();c.fillStyle=A(.25);c.fillRect(x-tw_*.62,base-th,tw_*1.24,1.2);L.towers.push({x,y:base-th,w:tw_*1.24})});
  // 도시 세 겹
  const layer=(hk,dark,al,winA,minW,maxW,deco)=>{let x=-20;while(x<w+20){const bw=(minW+rnd()*(maxW-minW))*s,bh=Math.max(8,maxH*hk*(.3+rnd()*.7)),y0=base-bh,d=Math.abs(x+bw/2-G.cx)/(w*.5);
    c.fillStyle=mix(dark,al);c.fillRect(x,y0,bw,bh);
    const r=rnd();if(r<.25&&bw>22*s){const sw=bw*(.35+rnd()*.3),sh=bh*.12+4*s;c.fillRect(x+(bw-sw)/2,y0-sh,sw,sh);if(rnd()<.5){c.fillRect(x+bw/2-1,y0-sh-10*s,2,10*s);if(deco)L.beacons.push({x:x+bw/2,y:y0-sh-10*s,ph:rnd()*6})}}
    else if(r<.35){c.beginPath();c.moveTo(x,y0);c.lineTo(x+bw/2,y0-bw*.35);c.lineTo(x+bw,y0);c.fill()}
    else if(deco&&r<.6){c.fillRect(x+bw*.15,y0-4*s,bw*.22,4*s);if(rnd()<.5){const tx=x+bw*.6;c.fillRect(tx,y0-9*s,7*s,6*s);c.fillRect(tx+1,y0-3*s,1,3*s);c.fillRect(tx+6*s-1,y0-3*s,1,3*s)}}
    {const fg=c.createLinearGradient(0,y0,0,base);fg.addColorStop(0,A(deco?.05:.03));fg.addColorStop(1,A(0));c.fillStyle=fg;c.fillRect(x,y0,bw,bh);c.fillStyle=A(.05);c.fillRect(x+bw-1,y0,1,bh)}
    c.fillStyle=A(.10*al+(deco?.08:0));c.fillRect(x,y0,bw,1);
    // Distinct facade planes, lit roof ledges, mechanical equipment silhouettes.
    c.fillStyle=mix(.015,.42);c.fillRect(x+bw*.73,y0+1,bw*.27,bh-1);
    c.fillStyle=A(deco?.12:.045);c.fillRect(x+1,y0+1,Math.max(1,bw*.72),1);
    if(deco&&bh>16*s){c.fillStyle=mix(.17,.58);c.fillRect(x+bw*.08,y0+bh*.52,bw*.84,1.2);c.fillStyle=A(.08);c.fillRect(x+bw*.15,y0+3*s,1,bh-4*s);if(bw>22*s){const hx=x+bw*.12,hy=y0-4*s;c.fillStyle=mix(.09,.95);c.fillRect(hx,hy,bw*.36,4*s);c.strokeStyle=A(.12);c.strokeRect(hx,hy,bw*.36,4*s)}}
    const cw=(deco?6.5:5)*s,chh=(deco?7.5:6)*s,ww=Math.max(1.6,cw*.45),wh=Math.max(1.8,chh*.48);
    for(let yy=y0+4*s;yy<base-3*s;yy+=chh)for(let xx=x+3*s;xx<x+bw-3*s;xx+=cw){if(rnd()<.18)continue;L.wins.push({x:xx,y:yy,w:ww,h:wh,th:rnd()<.1?-1:.01+d*.5+rnd()*.34,v:0,f:rnd(),a:winA,warm:rnd()<.22})}
    x+=bw+(rnd()<.2?rnd()*8*s:0)}};
  layer(.48,.035,.55,.35,26,60,false);
  {const hz=c.createLinearGradient(0,base-maxH*.5,0,base);hz.addColorStop(0,mix(1,0));hz.addColorStop(1,mix(.5,.10));c.fillStyle=hz;c.fillRect(0,base-maxH*.5,w,maxH*.5)}
  layer(.74,.03,.75,.6,20,52,false);
  layer(1,.035,.8,1,16,46,true);
  // 송전탑 + 전선
  const ph=maxH*.5,span=Math.min(w*.8,G.R*5),pyl=[0,1,2,3,4].map(i=>G.cx+(-.5+i/4)*span);
  pyl.forEach(x=>{c.strokeStyle=mix(.3,.55);c.lineWidth=1.1;c.beginPath();c.moveTo(x-6*s,base);c.lineTo(x,base-ph);c.lineTo(x+6*s,base);c.moveTo(x-8*s,base-ph*.82);c.lineTo(x+8*s,base-ph*.82);c.moveTo(x-5*s,base-ph*.55);c.lineTo(x+5*s,base-ph*.55);c.moveTo(x-3*s,base-ph*.3);c.lineTo(x+3*s,base-ph*.3);c.stroke()});
  L.wires=[];for(let i=0;i+1<pyl.length;i++)for(const dy of[0,4*s]){const a=pyl[i],b=pyl[i+1];L.wires.push({a,b,y:base-ph*.82+dy,sag:6*s+(b-a)*.04})}
  L.wires.forEach(wi=>{c.strokeStyle=mix(.25,.6);c.lineWidth=.8;c.beginPath();c.moveTo(wi.a,wi.y);c.quadraticCurveTo((wi.a+wi.b)/2,wi.y+wi.sag*2,wi.b,wi.y);c.stroke()});
  c.fillStyle=mix(.02,.95);c.fillRect(0,base,w,Math.max(0,h-base));
  L.static=st;
  for(let i=0;i<14;i++)L.cars.push({x:rnd()*w,v:(18+rnd()*40)*s*(rnd()<.5?-1:1),lane:rnd()<.5?0:1});
 }
 function draw(t){requestAnimationFrame(draw);if(t-lt<40)return;const dt=Math.min(.1,(t-lt)/1000);lt=t;
  const G=typeof SV2!=='undefined'&&SV2.geo;if(!G||!G.R||document.hidden||!document.body.classList.contains('ui-in')||window.__mdSig||window.__wpCity){if(cv.style.opacity!=='0')cv.style.opacity='0';return}
  if(cv.style.opacity!=='1')cv.style.opacity='1';
  if(t-accT>1000){accT=t;const m=(getComputedStyle(document.documentElement).getPropertyValue('--acc')||'').match(/\d+/g);if(m&&m.length>=3)acc=m.slice(0,3).map(Number)}
  layout(G);g.clearRect(0,0,W,H);if(!L||!L.static)return;
  const ht=typeof heat==='number'?heat:0,k0=typeof kick==='number'?kick:0;pw+=(ht-pw)*Math.min(1,dt*2.5);if(k0>kk+.25)beat=1;kk=k0;beat=Math.max(0,beat-dt*2.2);
  const hot=pw>.78,now=t/1000,base=L.base;
  g.drawImage(L.static,0,0);
  for(const tw of L.towers)for(let i=0;i<6;i++){const ph=(now*.06+i/6)%1,r=tw.w*(.25+ph*.9),y=tw.y-ph*L.maxH*.9;g.fillStyle=A((1-ph)*(.08+pw*.16));g.beginPath();g.arc(tw.x+Math.sin(now*.3+i)*tw.w*.3*ph,y,r,0,6.283);g.fill()}
  const wave=beat>0?(1-beat)*W*.6:-1;window.mdGridGeo={top:base-L.maxH,base};PING=PING.filter(p=>now-p.t<2.6);
  for(const w of L.wins){const on=pw>w.th?1:0;w.v+=(on-w.v)*Math.min(1,dt*(on?3:1.5));let v=w.v;
   if(wave>0){const dd=Math.abs(Math.abs(w.x-L.cx)-wave);if(dd<40)v=Math.max(v,(1-dd/40)*.8*beat)}
   for(const p of PING){const a=now-p.t,r=a*520,dx=Math.abs(w.x-p.x);if(dx<r)v=Math.max(v,Math.min(1,(1-a/2.6)*(1.1-dx/Math.max(80,r))))}
   if(hot&&v>.3&&w.f>.8)v*=.45+.55*(.5+.5*Math.sin(now*(1.6+w.f*1.4)+w.f*40));if(v<.03)continue;
   g.fillStyle=w.warm?`rgba(255,${200+w.f*40|0},${140+w.f*60|0},${(v*w.a*(.5+.5*w.f)*.9).toFixed(3)})`:A(v*w.a*(.55+.45*w.f));g.fillRect(w.x,w.y,w.w,w.h)}
  if(pw>.05)for(const wi of L.wires){const n=1+Math.round(pw*3);for(let i=0;i<n;i++){const p=((now*(.25+pw*.9)+i/n+wi.a*.001)%1),x=wi.a+(wi.b-wi.a)*p,y=wi.y+wi.sag*2*2*p*(1-p);g.fillStyle=A(.4+pw*.5);g.fillRect(x-1.5,y-1,3,2);g.fillStyle=A(.12);g.fillRect(x-6,y-.5,12,1)}}
  for(const b of L.beacons){const ph=(now*.5+b.ph)%1;if(ph<.12){g.fillStyle='rgba(255,70,60,.95)';g.fillRect(b.x-1.5,b.y-1.5,3,3);g.fillStyle='rgba(255,70,60,.2)';g.beginPath();g.arc(b.x,b.y,6,0,6.283);g.fill()}}
  const rh=Math.min(H-base,L.maxH*.55);if(rh>4){g.save();g.globalAlpha=.22;g.translate(0,base*2);g.scale(1,-1);g.drawImage(cv,0,base-rh,W,rh,0,base-rh,W,rh);g.restore();const rf=g.createLinearGradient(0,base,0,base+rh);rf.addColorStop(0,mix(.02,.15));rf.addColorStop(1,mix(.02,.95));g.fillStyle=rf;g.fillRect(0,base,W,rh)}
  g.fillStyle=A(.18+pw*.25);g.fillRect(0,base,W,1);
  const nc=Math.round(4+pw*10);for(let i=0;i<L.cars.length;i++){const c=L.cars[i];c.x+=c.v*dt;if(c.x<-30)c.x=W+30;if(c.x>W+30)c.x=-30;if(i>=nc)continue;const y=base+3+c.lane*3,dir=Math.sign(c.v);
   g.fillStyle=dir>0?'rgba(255,240,220,.85)':'rgba(255,80,70,.75)';g.fillRect(c.x,y,2,1.4);g.fillStyle=dir>0?'rgba(255,240,220,.12)':'rgba(255,80,70,.10)';g.fillRect(c.x-(dir>0?0:14),y,14,1.4)}
 }
 requestAnimationFrame(draw);
})();
