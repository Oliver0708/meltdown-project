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
