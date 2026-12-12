// ---------- 쇼츠 영상 프레임 (v2 터미널 디자인 · 1080×1920) ----------
// 실제 화면의 노심 캔버스(2D·3D)를 잘라 오고, 경보 · 멜트다운 연출 · CRT 질감을 영상 안에 직접 그림
const SVX={off:null,ov:null,nz:null,nzx:null,acc:'#8dffae',t0:-1,lastNz:0};
function svAcc(){try{const v=getComputedStyle(document.documentElement).getPropertyValue('--acc').trim();if(v)SVX.acc=v}catch(e){}}
function svRGB(h){const m=/^#?([0-9a-f]{6})$/i.exec(h||'');if(!m)return [141,255,174];const n=parseInt(m[1],16);return [n>>16,n>>8&255,n&255]}
function svOverlay(W,H){const c=document.createElement('canvas');c.width=W;c.height=H;const o=c.getContext('2d');
 o.fillStyle='rgba(0,0,0,.24)';for(let y=0;y<H;y+=3)o.fillRect(0,y,W,1);
 const v=o.createRadialGradient(W/2,H/2,Math.min(W,H)*.42,W/2,H/2,Math.hypot(W,H)*.56);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(.7,'rgba(0,0,0,.18)');v.addColorStop(1,'rgba(0,0,0,.62)');o.fillStyle=v;o.fillRect(0,0,W,H);
 const gl=o.createRadialGradient(W*.2,H*.06,0,W*.2,H*.06,W*.7);gl.addColorStop(0,'rgba(220,255,235,.05)');gl.addColorStop(1,'rgba(220,255,235,0)');o.fillStyle=gl;o.fillRect(0,0,W,H);
 // 둥근 모서리: 검은 판에서 둥근 사각형만 뚫어 겹침
 const t=document.createElement('canvas');t.width=W;t.height=H;const tg=t.getContext('2d');tg.fillStyle='#000';tg.fillRect(0,0,W,H);tg.globalCompositeOperation='destination-out';rr(tg,14,14,W-28,H-28,60);tg.fill();o.drawImage(t,0,0);return c}
function svNoise(){if(!SVX.nz){SVX.nz=document.createElement('canvas');SVX.nz.width=270;SVX.nz.height=480;SVX.nzx=SVX.nz.getContext('2d')}
 const g=SVX.nzx,id=g.createImageData(270,480),d=id.data;for(let i=0;i<d.length;i+=4){const v=Math.random()<.5?0:Math.random()*255;d[i]=v;d[i+1]=v;d[i+2]=v;d[i+3]=255}g.putImageData(id,0,0)}
const SV_REP=()=>{const t=new Date().toTimeString().slice(0,8);return ['*** REACTOR PROTECTION SYSTEM FAILURE ***','',`${t}  CORE MELTDOWN · 노심 용융`,'CORE TEMP ........ 3,412 °C','CONTAINMENT ...... BREACHED','CONTROL RODS ..... NO RESPONSE','RADIATION ........ ∞ mSv/h','','> SYSTEM HALTED_']};
function drawFrame(now,el,p){const W=1080,H=1920,M='"Courier New","D2Coding","NanumGothicCoding",ui-monospace,monospace';
 if(SVX.t0!==VREC.t0){SVX.t0=VREC.t0;svAcc();SVX.rep=SV_REP();SVX.ov=svOverlay(W,H)}
 if(!SVX.off){SVX.off=document.createElement('canvas');SVX.off.width=W;SVX.off.height=H}
 const A=SVX.acc,[ar,ag,ab]=svRGB(A),a=(x)=>`rgba(${ar},${ag},${ab},${x})`,RED='#ff4a3a';
 const bt=N.boomAt!=null?now-N.boomAt:-1,RF=!window.MDO||MDO.redfx,FL=(()=>{const b=document.getElementById('vFlash');return !b||b.classList.contains('on')})();
 const al=bt>=0?0:Math.max(0,Math.min(1,(p-.72)*3.6)),hot=bt>=0?1:p;
 // 꺼진 뒤: 여파 화면만
 if(bt>=2.65){svAfter(VX,W,H,bt-2.65,RF,M,a);VX.drawImage(SVX.ov,0,0);return}
 const g=SVX.off.getContext('2d');g.setTransform(1,0,0,1,0,0);g.fillStyle='#000';g.fillRect(0,0,W,H);
 const sk=bt>=0&&bt<1.4?(1.4-bt)*30:al>.5?(al-.5)*10:0;if(sk)g.setTransform(1,0,0,1,(Math.random()-.5)*sk,(Math.random()-.5)*sk);
 const bg=g.createRadialGradient(W/2,960,0,W/2,960,1100);bg.addColorStop(0,a(.10)),bg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=bg;g.fillRect(0,0,W,H);
 // 노심: 실제 화면 캔버스에서 노심 둘레를 잘라 옴 (3D 포함)
 const cv=document.getElementById('coreC'),c=window.mdCoreXY;
 if(cv&&c&&c.R>10){const k=cv.width/Math.max(1,cv.clientWidth||innerWidth),S2=c.R*2.75,sx=(c.x-S2/2)*k,sy=(c.y-S2/2)*k,sw=S2*k;
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';try{g.drawImage(cv,sx,sy,sw,sw,20,400,1040,1040)}catch(e){}
  const fe=g.createRadialGradient(540,920,380,540,920,560);fe.addColorStop(0,'rgba(0,0,0,0)');fe.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=fe;g.fillRect(0,380,W,1080)}
 // 머리 줄
 g.strokeStyle=a(.6);g.lineWidth=2;rr(g,44,56,W-88,96,10);g.fillStyle='rgba(1,10,5,.86)';g.fill();g.stroke();
 g.fillStyle=A;g.fillRect(74,90,28,28);g.font=`700 40px ${M}`;g.textBaseline='middle';g.textAlign='left';g.fillText('PROJECT MELTDOWN',122,106);
 const stt=bt>=0?'MELTDOWN':S.mode==='auto'?'RUN · AUTO':'RUN · LOOP';g.textAlign='right';g.font=`700 30px ${M}`;g.fillStyle=bt>=0||al>.02?RED:A;if(!(al>.02&&Math.sin(now*14)<0))g.fillText(stt,W-74,106);
 // 계기 숫자
 g.textAlign='left';g.textBaseline='alphabetic';g.shadowColor=bt>=0||p>.72?RED:A;g.shadowBlur=36;g.fillStyle=bt>=0||p>.72?RED:A;if(bt>=0){g.font=`700 150px ${M}`;g.fillText('MELTDOWN',56,350);g.shadowBlur=0}else{g.font=`700 190px ${M}`;g.fillText(Math.round(p*100)+'',60,360);
 const pw=g.measureText(Math.round(p*100)+'').width;g.shadowBlur=0;g.font=`700 44px ${M}`;g.fillText('% power',72+pw,352)}
 g.textAlign='right';g.fillStyle=a(.85);g.font=`700 52px ${M}`;g.fillText(S.mode==='auto'?'T−'+Math.max(0,S.dur-el).toFixed(1):'LOOP',W-60,250);
 g.font=`700 44px ${M}`;g.fillStyle=bt>=0||p>.72?RED:a(.75);g.fillText(Math.round(290+hot*hot*2510+(bt>=0?2800:0)).toLocaleString()+' °C',W-60,330);
 // 수식
 const eq=(document.getElementById('vEqn')||{}).textContent||'',ef=(document.getElementById('vEqf')||{}).textContent||'';
 g.strokeStyle=a(.45);rr(g,44,1452,W-88,150,10);g.fillStyle='rgba(1,10,5,.82)';g.fill();g.stroke();
 g.textAlign='left';g.fillStyle=a(.7);g.font=`700 28px ${M}`;g.fillText(eq.slice(0,46),76,1506);let fs=50;g.font=`700 ${fs}px ${M}`;const fw=g.measureText(ef).width;if(fw>W-160){fs=Math.floor(fs*(W-160)/fw);g.font=`700 ${fs}px ${M}`}g.fillStyle=A;g.fillText(ef,76,1572);
 // 파형
 g.strokeStyle=a(.45);rr(g,44,1630,W-88,200,10);g.fillStyle='rgba(1,10,5,.82)';g.fill();g.stroke();g.fillStyle=a(.6);g.font=`700 24px ${M}`;g.fillText('SCOPE.EXE',70,1668);
 g.save();rr(g,44,1630,W-88,200,10);g.clip();g.strokeStyle=p>.72?RED:A;g.lineWidth=4;g.shadowColor=g.strokeStyle;g.shadowBlur=18;g.beginPath();
 if(buf){const n=buf.length;for(let i=0;i<n;i+=3){const x=44+i/n*(W-88),y=1742-buf[i]*80;i?g.lineTo(x,y):g.moveTo(x,y)}}g.stroke();g.restore();g.shadowBlur=0;
 g.textAlign='center';g.fillStyle=a(.5);g.font=`700 26px ${M}`;g.fillText('수식만으로 만든 멜트다운 사운드 · '+SITE.replace('https://','').replace(/\/$/,''),W/2,1880);
 // 빌드업: 가장자리부터 어두워짐
 const pm=(window.mdMX&&mdMX.sv||{}).pre||0;if(pm>0){const t=g.createRadialGradient(540,920,300,540,920,1250);t.addColorStop(0,'rgba(0,0,0,0)');t.addColorStop(1,`rgba(10,0,0,${pm*pm*.85})`);g.fillStyle=t;g.fillRect(-40,-40,W+80,H+80)}
 // 경보
 if(al>.02&&RF){const hi=Math.sin(now*9)>0;g.fillStyle=`rgba(255,20,10,${(hi?.12:.05)*al})`;g.fillRect(-40,-40,W+80,H+80);
  const v=g.createRadialGradient(W/2,H/2,500,W/2,H/2,1150);v.addColorStop(0,'rgba(255,0,0,0)');v.addColorStop(1,`rgba(255,10,0,${.45*al})`);g.fillStyle=v;g.fillRect(-40,-40,W+80,H+80);
  for(const y of [0,H-16]){g.save();g.beginPath();g.rect(0,y,W,16);g.clip();g.fillStyle='#ffcf1a';g.fillRect(0,y,W,16);g.fillStyle='#111';const o=(now*80)%48;for(let x=-48;x<W+48;x+=48){g.beginPath();g.moveTo(x+o,y);g.lineTo(x+o+24,y);g.lineTo(x+o+8,y+16);g.lineTo(x+o-16,y+16);g.fill()}g.restore()}
}
 g.setTransform(1,0,0,1,0,0);
 // 폭발: 섬광 → 과부하(노이즈 · 찢김) → 꺼짐
 if(bt>=0){if(bt<2.15){const k=bt/2.15;if(now-SVX.lastNz>.06){SVX.lastNz=now;svNoise()}g.globalCompositeOperation='screen';g.globalAlpha=.12+.55*k*k;g.imageSmoothingEnabled=false;g.drawImage(SVX.nz,0,0,W,H);g.imageSmoothingEnabled=true;g.globalAlpha=1;g.globalCompositeOperation='source-over';
   for(let i=0;i<2+Math.floor(k*5);i++){const y=Math.random()*H,h=6+Math.random()*50,dx=(Math.random()-.5)*120*(.3+k);try{g.drawImage(SVX.off,0,y,W,h,dx,y,W,h)}catch(e){}}
   g.fillStyle='rgba(255,30,80,.10)';g.fillRect(0,0,60,H);g.fillStyle='rgba(0,220,255,.10)';g.fillRect(W-60,0,60,H)}
  if(bt<1.15){const f=bt<.09?1:Math.max(0,1-(bt-.09)/1.06);g.fillStyle=FL?`rgba(255,248,238,${f*.97})`:`rgba(255,70,40,${f*.45})`;g.fillRect(0,0,W,H)}}
 // 화면에 옮기기 (꺼짐: 가로줄로 접힘 → 점)
 VX.setTransform(1,0,0,1,0,0);VX.fillStyle='#000';VX.fillRect(0,0,W,H);
 if(bt>=2.15){const k=Math.min(1,(bt-2.15)/.42);let syy,sxx;if(k<.55){const q=k/.55;syy=1-(1-.004)*q*q*(3-2*q);sxx=1}else{syy=.004;sxx=1-(k-.55)/.45}
  if(sxx>.01){VX.save();VX.translate(W/2,H/2);VX.scale(sxx,syy);VX.filter='brightness(2.6)';VX.drawImage(SVX.off,-W/2,-H/2);VX.restore();VX.filter='none'}
  if(k>.5){const d=Math.max(0,1-(bt-2.4)/.3);VX.fillStyle=`rgba(255,255,255,${d})`;VX.shadowColor='#fff';VX.shadowBlur=40;VX.beginPath();VX.arc(W/2,H/2,8,0,7);VX.fill();VX.shadowBlur=0}}
 else VX.drawImage(SVX.off,0,0);
 VX.drawImage(SVX.ov,0,0)}
function svAfter(g,W,H,t,RF,M,a){g.setTransform(1,0,0,1,0,0);g.fillStyle='#000';g.fillRect(0,0,W,H);
 const col=RF?[255,90,40]:svRGB(SVX.acc),c=(x)=>`rgba(${col[0]},${col[1]},${col[2]},${x})`,fade=Math.max(.12,1-t/7*.88)*(t<.4&&t>.3?.7:1);
 const r=430,bx=540,by=760,gr=g.createRadialGradient(bx,by,0,bx,by,r*1.15);gr.addColorStop(0,`rgba(255,220,180,${.3*fade})`);gr.addColorStop(.23,c(.07*fade));gr.addColorStop(.3,'rgba(0,0,0,0)');gr.addColorStop(.38,c(.3*fade));gr.addColorStop(.44,c(.12*fade));gr.addColorStop(.5,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);
 const L=SVX.rep||SV_REP();let n=Math.floor(t*190),y=1260;g.font=`700 34px ${M}`;g.textAlign='left';g.textBaseline='alphabetic';g.fillStyle=RF?'#ff5a48':SVX.acc;g.shadowColor=g.fillStyle;g.shadowBlur=14;
 for(const ln of L){if(n<=0)break;const s=ln.slice(0,n);n-=ln.length+6;g.fillText(s,90,y);y+=54}g.shadowBlur=0}
