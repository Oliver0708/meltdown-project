 // ── 연료봉: 소리 지도(가운데 저음 → 바깥 고음) · 킥 파동 · 수식 구역 · 레이더 잔광 · 제어봉 인출/긴급 정지 ──
 const rr=R*.062;{const fd=SV2.fd,on=!!(fd&&(ctx&&N&&timer||WP.live)),ny=ctx?ctx.sampleRate/2:24000,swA=now*1.3%6.283;
  if(kick-(SV2.kPrev||0)>.28){(SV2.rip=SV2.rip||[]).push(now);if(SV2.rip.length>4)SV2.rip.shift()}SV2.kPrev=kick;SV2.rip=(SV2.rip||[]).filter(t=>now-t<.9);SV2.rin=(SV2.rin||[]).filter(t=>now-t<.6);
  if(SV2.wasPlay&&!play&&!melted)SV2.scram=now;SV2.wasPlay=play;const scr=SV2.scram!=null?Math.max(0,1-(now-SV2.scram)/.7):0;
  let fc=null;if(play&&fOn()){try{const a2=fActive(at);fc=a2&&a2.cur!=null&&a2.cur>=0?a2.cur:null}catch(e){}}
  const sir=play&&N&&N.sPh!=null&&S.siren>.05&&(U||0)>=S.sirenAt?(Math.sin(2*Math.PI*N.sPh)>0?1:.35):0;
  rods.forEach(o=>{if(o.d==null){o.d=Math.min(1,Math.hypot(o.x,o.y)/.93);o.ang=Math.atan2(o.y,o.x);o.sec=Math.floor(((o.ang+Math.PI/2)%6.283+6.283)%6.283/6.283*13)}
   let px=o.x*R,py=o.y*R;if(melted||heat>.9){const j=R*.012*(melted?1:(heat-.9)*10);px+=(Math.random()-.5)*j;py+=(Math.random()-.5)*j}
   if(o.ctl){const ins=Math.max(scr,1-Math.min(1,heat*1.15));g.fillStyle=`rgba(20,24,30,${.65+.35*(1-heat)})`;g.beginPath();g.arc(px,py,rr*1.05,0,6.283);g.fill();
    g.strokeStyle=scr>0?`rgba(255,250,220,${.5+.5*scr})`:`rgba(${cs},${.3+.5*heat})`;g.lineWidth=1.5;g.stroke();
    g.strokeStyle=scr>0?`rgba(255,230,120,${.6+.4*scr})`:heat>.75?`rgba(255,120,60,${.6+.4*Math.sin(now*14)})`:`rgba(${cs},.75)`;g.lineWidth=2;g.beginPath();g.arc(px,py,rr*.55,-Math.PI/2,-Math.PI/2+6.283*Math.max(.04,ins));g.stroke();
    if(scr>0){g.fillStyle=`rgba(255,255,235,${.55*scr})`;g.beginPath();g.arc(px,py,rr*(1.05+.6*(1-scr)),0,6.283);g.fill()}return}
   let sp=0;if(on){if(o.bin==null||SV2.binLen!==fd.length){const f=40*Math.pow(300,o.d);o.bin=Math.max(1,Math.min(fd.length-1,Math.round(f/ny*fd.length)))}sp=Math.pow(Math.max(fd[o.bin],fd[o.bin+1]||0)/255,1.8)}
   let rp=0;for(const t of SV2.rip){const pos=(now-t)*1.9,w=Math.exp(-Math.pow((o.d-pos)/.13,2));rp=Math.max(rp,w*(1-(now-t)/.9))}for(const t of SV2.rin){const pos=1-(now-t)*2.4,w=Math.exp(-Math.pow((o.d-pos)/.12,2));rp=Math.max(rp,w*.75*(1-(now-t)/.6))}
   const da=((swA-o.ang)%6.283+6.283)%6.283,swg=da<.9?(1-da/.9)*.45:0,sec=fc!=null&&o.sec===fc%13?.55+.25*Math.sin(now*10):0;
   const fl=.55+.45*Math.sin(now*(3+heat*20)+o.ph),b=Math.min(1,.18+.38*heat+.12*fl+.75*sp+.8*rp+swg+sir*.18);const hot=melted?1:Math.max(0,b-.7)/.3;
   const col=sec>0?'255,190,90':cs,rad=rr*(1+.3*rp+.18*sp);
   g.strokeStyle=`rgba(${col},${.3+.7*Math.max(b,sec)})`;g.lineWidth=1.4;g.beginPath();g.arc(px,py,rad*.9,0,6.283);g.stroke();
   g.fillStyle=`rgba(${col},${Math.max(b*.45,sec*.6)})`;g.beginPath();g.arc(px,py,rad*(.35+.35*b),0,6.283);g.fill();
   if(hot>0){g.fillStyle=`rgba(255,255,245,${hot*.85})`;g.beginPath();g.arc(px,py,rad*.3,0,6.283);g.fill()}
   if(sir>0){g.strokeStyle=`rgba(255,50,40,${.35*sir*o.d})`;g.lineWidth=1;g.beginPath();g.arc(px,py,rad*1.05,0,6.283);g.stroke()}});
  if(on)SV2.binLen=fd.length}
