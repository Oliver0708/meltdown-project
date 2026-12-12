 // ── 경보: 사이렌과 연동 · 강한 경광등 · 붉은 점멸 · 경고 띠 · 화면 간섭 · UI 반응 ──
 const RF=!window.MDO||MDO.redfx,sirOn=play&&N&&N.sPh!=null&&S.siren>.05&&(U||0)>=S.sirenAt&&(!window.MDO||MDO.siren),sHi=N&&N.sPh!=null?Math.sin(2*Math.PI*N.sPh)>0:Math.sin(now*5)>0;
 const al=Math.min(1,Math.max(alarm>0?1:0,heat>.72?(heat-.72)*3.6:0,sirOn?.45+.55*Math.min(1,S.siren*1.6):0));if(alarm>0)alarm-=dt;
 {const k=al>.02&&RF?(Math.round(al*20)/20)+(sHi?'h':'l'):'0';if(k!==SV2.alK){SV2.alK=k;document.documentElement.style.setProperty('--al',al.toFixed(2));document.body.classList.toggle('alarm',al>.02);document.body.classList.toggle('alHi',al>.02&&sHi)}}
 if(al>.6&&!SV2.vib&&VFX&&RF){SV2.vib=1;try{navigator.vibrate&&navigator.vibrate([90,60,90,60,160])}catch(e){}}if(al<.2)SV2.vib=0;
 if(al>0&&RF){const mob=W<=760,lr=mob?16:24,ly=mob?64:70,sp=now*(4.2+al*2.5),a=al*(DM?.6:1);lamp(W*.08,ly,sp,a,lr);lamp(W*.92,ly,-sp+1.3,a,lr);lamp(W*.5,H-6,sp*.8+2.1,a*.7,lr*.8);
  // 사이렌 높은 음마다 화면 전체가 붉게 번쩍
  if(sHi){g.globalCompositeOperation='lighter';g.fillStyle=`rgba(255,20,10,${.09*a})`;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}
  const pulse=.5+.5*Math.sin(now*12),v=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.72);v.addColorStop(0,'rgba(255,0,0,0)');v.addColorStop(1,`rgba(255,10,0,${(.24+.34*(sHi?1:pulse*.5))*al})`);g.fillStyle=v;g.fillRect(0,0,W,H);
  hazard(0,10,al*.95,now,null);hazard(H-10,10,al*.95,-now,null);
  // 경고 띠
  if(al>.25){const bh=mob?24:30,by=mob?Math.max(80,(($v('vPanel').getBoundingClientRect().top||H*.5)-bh-6)):H*.62,ba=Math.min(1,(al-.25)*2.2);g.save();g.globalAlpha=ba*(sHi?1:.82);g.fillStyle='rgba(150,0,0,.78)';g.fillRect(0,by,W,bh);g.fillStyle='rgba(255,60,40,.95)';g.fillRect(0,by,W,2);g.fillRect(0,by+bh-2,W,2);
   g.font=`700 ${mob?12:15}px "Courier New",ui-monospace,monospace`;g.textBaseline='middle';g.fillStyle=sHi?'#fff':'#ffd0c8';const msg='⚠ WARNING  ·  노심 온도 임계 초과  ·  CORE TEMPERATURE CRITICAL  ·  제어봉 응답 없음  ·  EVACUATE IMMEDIATELY  ·  ';const tw=g.measureText(msg).width;const off=-((now*(70+al*50))%tw);for(let x=off;x<W;x+=tw)g.fillText(msg,x,by+bh/2+1);g.restore()}
  // 화면 간섭: 가로줄이 찢어져 어긋남
  if(VFX&&al>.3&&Math.random()<.18*al){const cv=g.canvas;for(let i=0;i<2+Math.floor(al*3);i++){const y=Math.random()*H,h=4+Math.random()*26,dx=(Math.random()-.5)*60*al;try{g.drawImage(cv,0,y*dpr,cv.width,h*dpr,dx,y,W,h)}catch(e){}}}
  if(al>.6&&!DM&&Math.random()<.05*al)strobe=.12}
