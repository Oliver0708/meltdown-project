 // ── 연료봉: 소리 지도(가운데 저음 → 바깥 고음) · 킥 파동 · 수식 구역 · 레이더 잔광 · 제어봉 인출/긴급 정지 ──
 const rr=R*.062;{const fd=SV2.fd,on=!!(fd&&(ctx&&N&&timer||WP.live)),ny=ctx?ctx.sampleRate/2:24000,swA=now*1.3%6.283;
  if(kick-(SV2.kPrev||0)>.28){(SV2.rip=SV2.rip||[]).push(now);if(SV2.rip.length>4)SV2.rip.shift();
   SV2.bc=(SV2.bc||0)+1;const pat=Math.floor((SV2.bc-1)/8)%4;(SV2.cb=SV2.cb||[]).push({t:now,pat,n:SV2.bc,s:Math.min(1.2,.5+kick*.7)});if(SV2.cb.length>3)SV2.cb.shift();SV2.arcT=(SV2.arcT||0)+Math.PI/2}
  if(!SV2.ctl){const C=rods.filter(o=>o.ctl);C.forEach(o=>{o.ang0=Math.atan2(o.y,o.x);o.d0=Math.min(1,Math.hypot(o.x,o.y)/.93)});C.sort((a,b)=>a.ang0-b.ang0);
   C.forEach((o,i)=>{o.ci=i;o.gi=i%2;o.cross=Math.abs(Math.sin(2*o.ang0))<.38&&o.d0>.15});const sp=[...C].sort((a,b)=>(a.d0*6.283+((a.ang0+7)%6.283))-(b.d0*6.283+((b.ang0+7)%6.283)));sp.forEach((o,i)=>o.si=i/Math.max(1,C.length-1));SV2.ctl=C}
  SV2.arcA=(SV2.arcA||0)+((SV2.arcT||0)-(SV2.arcA||0))*Math.min(1,dt*14);
  if(on&&!SV2.cenT||now-SV2.cenT>.03){SV2.cenT=now;let w=0,ws=0;if(on){for(let i=8;i<190&&i<fd.length;i++){const v=fd[i]/255;w+=v*v;ws+=v*v*Math.log2(i/8)}}const c=w>.02?ws/w/Math.log2(190/8):SV2.cen||.5;SV2.cen=(SV2.cen??c)*.75+c*.25;SV2.cenE=Math.min(1,w/6)}
  if(window.mdMX)mdMX(on&&!WP.live&&play?fd:null,ny,now,dt);SV2.kPrev=kick;SV2.rip=(SV2.rip||[]).filter(t=>now-t<.9);SV2.rin=(SV2.rin||[]).filter(t=>now-t<.6);
  if(SV2.wasPlay&&!play&&!melted)SV2.scram=now;SV2.wasPlay=play;const scr=SV2.scram!=null?Math.max(0,1-(now-SV2.scram)/.7):0;SV2.scrV=scr;const C3=!!(window.C3D&&C3D.on);
  let fc=null;if(play&&fOn()){try{const a2=fActive(at);fc=a2&&a2.cur!=null&&a2.cur>=0?a2.cur:null}catch(e){}}
  const sir=play&&N&&N.sPh!=null&&S.siren>.05&&(U||0)>=S.sirenAt&&(!window.MDO||MDO.siren)?(Math.sin(2*Math.PI*N.sPh)>0?1:.35):0;
  rods.forEach(o=>{if(o.d==null){o.d=Math.min(1,Math.hypot(o.x,o.y)/.93);o.ang=Math.atan2(o.y,o.x);o.sec=Math.floor(((o.ang+Math.PI/2)%6.283+6.283)%6.283/6.283*13)}
   let px=o.x*R,py=o.y*R;if(melted||heat>.9){const j=R*.012*(melted?1:(heat-.9)*10);px+=(Math.random()-.5)*j;py+=(Math.random()-.5)*j}
   if(o.ctl){const ins=Math.max(scr,1-Math.min(1,heat*1.15));o.lit=0;if(!C3){g.fillStyle=`rgba(20,24,30,${.65+.35*(1-heat)})`;g.beginPath();g.arc(px,py,rr*1.05,0,6.283);g.fill();
    g.strokeStyle=scr>0?`rgba(255,250,220,${.5+.5*scr})`:`rgba(${cs},${.3+.5*heat})`;g.lineWidth=1.5;g.stroke();
    g.strokeStyle=scr>0?`rgba(255,230,120,${.6+.4*scr})`:heat>.75?`rgba(255,120,60,${.6+.4*Math.sin(now*14)})`:`rgba(${cs},.75)`;g.lineWidth=2;g.beginPath();g.arc(px,py,rr*.55,-Math.PI/2+(SV2.arcA||0)*(o.gi?1:-1),-Math.PI/2+(SV2.arcA||0)*(o.gi?1:-1)+6.283*Math.max(.04,ins));g.stroke();
    if(scr>0){g.fillStyle=`rgba(255,255,235,${.55*scr})`;g.beginPath();g.arc(px,py,rr*(1.05+.6*(1-scr)),0,6.283);g.fill()}}
    // ── 박자 패턴 점등: 파문 · 회전 스윕 · 체커 · 나선 (2마디마다 바뀜) + 스네어 십자 + 하이햇 순환 + 음높이 방향
    if(o.ci!=null&&!melted){const pf=x=>x<0?0:Math.exp(-x*7.5);let lit=0,wh=0;
     for(const b of SV2.cb||[]){const x=now-b.t;if(x>1)continue;let dl=0,ok=1;
      if(b.pat===0)dl=o.d0*.2;
      else if(b.pat===1)dl=(((o.ang0-b.n*Math.PI/2)%6.283+6.283)%6.283)/6.283*.24;
      else if(b.pat===2)ok=o.gi===b.n%2;
      else dl=(b.n%2?o.si:1-o.si)*.26;
      if(ok){const v=pf(x-dl)*b.s;if(v>lit){lit=v;wh=b.s>1.05?v:0}}}
     for(const t of SV2.rin||[])if(o.cross)lit=Math.max(lit,pf(now-t)*.95);
     if(WP.live&&WP.hat>.05&&WP.hatN%SV2.ctl.length===o.ci)lit=Math.max(lit,WP.hat*.8);
     if(!WP.live&&SV2.hat>.05&&SV2.hatN%SV2.ctl.length===o.ci)lit=Math.max(lit,SV2.hat*.8);
     if(on&&SV2.cenE>.05){const ta=Math.PI/2-(SV2.cen-.5)*Math.PI*1.6,da2=Math.abs(Math.atan2(Math.sin(o.ang0-ta),Math.cos(o.ang0-ta)));lit=Math.max(lit,Math.max(0,1-da2/.7)*.45*SV2.cenE)}
     o.lit=lit;if(lit>.02&&!C3){const L=Math.min(1,lit),hc=wh>.1?'255,252,240':cs;
      // 어두운 원 안이 빛으로 꽉 차오름 (켜짐/꺼짐 대비로 패턴이 또렷하게 보이게)
      g.fillStyle=`rgba(${hc},${.25+.75*L})`;g.beginPath();g.arc(px,py,rr*(.98+.12*L),0,6.283);g.fill();
      g.fillStyle=`rgba(255,255,250,${.35+.65*L})`;g.beginPath();g.arc(px,py,rr*.38*(.5+.6*L),0,6.283);g.fill();
      g.save();g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(px,py,rr*.8,px,py,rr*2.8);gr.addColorStop(0,`rgba(${hc},${.5*L})`);gr.addColorStop(1,`rgba(${cs},0)`);g.fillStyle=gr;g.beginPath();g.arc(px,py,rr*2.8,0,6.283);g.fill();g.restore();
      g.strokeStyle=`rgba(20,24,30,${.5*L})`;g.lineWidth=1.5;g.beginPath();g.arc(px,py,rr*.55,-Math.PI/2+(SV2.arcA||0)*(o.gi?1:-1),-Math.PI/2+(SV2.arcA||0)*(o.gi?1:-1)+Math.PI*.5);g.stroke()}}
    return}
   let sp=0;if(on){if(o.bin==null||SV2.binLen!==fd.length){const f=40*Math.pow(300,o.d);o.bin=Math.max(1,Math.min(fd.length-1,Math.round(f/ny*fd.length)))}sp=Math.pow(Math.max(fd[o.bin],fd[o.bin+1]||0)/255,1.8)}
   let rp=0;for(const t of SV2.rip){const pos=(now-t)*1.9,w=Math.exp(-Math.pow((o.d-pos)/.13,2));rp=Math.max(rp,w*(1-(now-t)/.9))}for(const t of SV2.rin){const pos=1-(now-t)*2.4,w=Math.exp(-Math.pow((o.d-pos)/.12,2));rp=Math.max(rp,w*.75*(1-(now-t)/.6))}
   const da=((swA-o.ang)%6.283+6.283)%6.283,swg=da<.9?(1-da/.9)*.45:0,sec=fc!=null&&o.sec===fc%13?.55+.25*Math.sin(now*10):0;
   const fl=.55+.45*Math.sin(now*(3+heat*20)+o.ph),b=Math.min(1,.18+.38*heat+.12*fl+.75*sp+.8*rp+swg+sir*.18);const hot=melted?1:Math.max(0,b-.7)/.3;
   o.sp=sp;o.rp=rp;o.b=b;o.sc=sec;o.hot=hot;if(C3)return;
   const col=sec>0?'255,190,90':cs,rad=rr*(1+.3*rp+.18*sp);
   g.strokeStyle=`rgba(${col},${.3+.7*Math.max(b,sec)})`;g.lineWidth=1.4;g.beginPath();g.arc(px,py,rad*.9,0,6.283);g.stroke();
   g.fillStyle=`rgba(${col},${Math.max(b*.45,sec*.6)})`;g.beginPath();g.arc(px,py,rad*(.35+.35*b),0,6.283);g.fill();
   if(hot>0){g.fillStyle=`rgba(255,255,245,${hot*.85})`;g.beginPath();g.arc(px,py,rad*.3,0,6.283);g.fill()}
   if(sir>0){g.strokeStyle=`rgba(255,50,40,${.35*sir*o.d})`;g.lineWidth=1;g.beginPath();g.arc(px,py,rad*1.05,0,6.283);g.stroke()}});
  if(on)SV2.binLen=fd.length;
  if(window.mdCrt&&Math.abs(heat-(SV2.crh||0))>.04){SV2.crh=heat;mdCrt.heat(heat)}window.mdCoreXY={x:cx0+sx,y:cy+sy,R};if(C3)C3D.draw(g,{now,dt,heat,kick,melted,scr,play,col:heatCol(heat),cx:cx0+sx,cy:cy+sy,R,W,H,sir,pre:SV2.pre||0,mt:melted?now-SV2.mAt:-1})}
