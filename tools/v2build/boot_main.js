// ---------- 부팅 연출 도우미: 박자를 일부러 흐트러뜨림 ----------
let apRes=null;
$('crt').addEventListener('pointerdown',()=>{if(apRes)approve('user')});
function approve(how){if(!apRes)return;const r=apRes;apRes=null;r(how)}
function shakeCrt(lv){const c=$('crt');c.classList.remove('sh1','sh2');void c.offsetWidth;c.classList.add(lv>1?'sh2':'sh1')}
async function spin(base,ms){const f='|/-\\';let i=0;const end=performance.now()+ms;while(performance.now()<end){if(!booting)return;buf=base+`<span class="dim2">${f[i++%4]}</span>`;draw(false);await sleep(80)}buf=base;draw()}
async function dots(n,ms){for(let i=0;i<n;i++){if(!booting)return;buf+='.';draw();S_.tick();await sleep(ms)}}
// 사람이 치듯: 단어 단위로 몰아치고, 중간에 오타 내고 지움
async function typeHuman(txt,typo){let i=0;while(i<txt.length){if(!booting)return;
  if(typo&&i===typo[0]){for(const c of typo[1]){buf+=escH(c);draw();S_.key();await sleep(40+Math.random()*30)}await sleep(260);for(let k=0;k<typo[1].length;k++){buf=buf.slice(0,-1);draw();S_.key();await sleep(70)}await sleep(120);typo=null}
  const c=txt[i++];buf+=escH(c);draw();S_.key();await sleep(c===' '||c==='/'?150+Math.random()*140:28+Math.random()*45)}}
async function boot(){booting=true;const crt=$('crt');crt.classList.add('on');S_.power();
 const full=CINE_ON&&LS.get('cine')!=='1';INTRO_P=0;const mus=powered==='snd'&&idleIntroStart(full),T0=performance.now()/1000+.06,BT=4*60/88;
 const at=b=>mus?IDLE.t0+b*BT:null,waitAt=async b=>{if(!booting)return;const ms=mus?(IDLE.t0+b*BT-IDLE.ac.currentTime)*1000:(T0+b*BT-performance.now()/1000)*1000;if(ms>0)await sleep(ms)};
 const nowBar=()=>mus?(IDLE.ac.currentTime-IDLE.t0)/BT:(performance.now()/1000-T0)/BT;
 const W=async b=>{await waitAt(INTRO_P+b);return booting};
 await sleep(950);if(!booting)return;S_.fanOn();
 if(full){await prologue(waitAt,mus,nowBar);if(!booting)return}
 LS.set('cine','1');const opn=LS.get('op');
 // ── 0: 커서만 깜빡이다가, 깜빡하며 BIOS가 뜸
 buf='';draw();await sleep(650);if(!booting)return;
 crt.classList.add('flick');setTimeout(()=>crt.classList.remove('flick'),420);
 buf='<span class="hi">PROJECT MELTDOWN BIOS v2.0</span>   (C) 2026 elio_pm\n';draw();S_.tick();await sleep(160);
 buf+='Reactor Control Unit · Discord: elio_pm\n'+(opn?`Operator : <span class="am">${escH(opn)}</span>\n`:'')+'\n';draw();S_.tick();
 // ── 1: 메모리 검사 — 점점 빨라짐
 if(!await W(1))return;buf+='Memory Test : ';draw();{const base=buf;let k=0,d=120;while(k<65536){if(!booting)return;k=Math.min(65536,k+4096);buf=base+`${String(k).padStart(5)}K`;draw();S_.tick();await sleep(d);d=Math.max(12,d*.74)}}
 buf+=' <span class="ok">OK</span>\n';draw();S_.ok();
 // ── 1.6: 드라이브는 금방, 센서는 하나가 응답 없음 → 재시도
 if(!await W(1.6))return;{let b0=buf+'Detecting Primary Drive ...... ';S_.seek();await spin(b0,420);buf=b0+'<span class="ok">CORE-DISK 13F</span>\n';draw();
  b0=buf+'Detecting Neutron Sensors .... ';S_.seek();await spin(b0,650);if(!booting)return;buf=b0+'<span class="warn">3 found</span>\n';draw();S_.bad();shakeCrt(1);
  await sleep(240);buf+='<span class="warn">  ! SENSOR #4 응답 없음</span>\n';draw();S_.bad();
  await sleep(380);buf+='  재시도 1/3 ';draw();await dots(3,210);buf+=' <span class="warn">실패</span>\n';draw();S_.bad();
  await sleep(160);buf+='  재시도 2/3 ';draw();await dots(3,110);const b1=buf;await spin(b1,Math.max(120,(INTRO_P+2.96-nowBar())*BT*1000))}
 if(!await W(3))return;buf+=' <span class="ok">연결됨 · 4 found</span>\n\n';draw();S_.ok();setTimeout(()=>S_.beep(),90);
 // ── 3: 망설이다가 직접 입력 (오타 한 번)
 if(mus)idleStage(3);buf+='C:\\&gt; ';draw();await sleep(620);if(!booting)return;
 await typeHuman('MELTDOWN.EXE /core /formulas=13',[4,'DWO']);buf+='\n';draw();S_.key();
 // ── 4: 수식 엔진 적재 — 들쭉날쭉, 73%에서 멈칫, 화면 전압 강하
 if(!await W(4))return;if(mus)idleStage(4);{const pb=buf+'Loading formula engine  [',t0=performance.now(),dur=(INTRO_P+4.94-nowBar())*BT*1000;
  const KF=[[0,0],[.1,31],[.18,34],[.3,36],[.42,61],[.52,73],[.8,73],[.84,76],[1,100]];let lst='',got=0,stall=false;S_.whirr(1.2);
  while(true){if(!booting)return;const f=Math.min(1,(performance.now()-t0)/dur);let p=100;for(let i=1;i<KF.length;i++)if(f<=KF[i][0]){const a=KF[i-1],b=KF[i];p=a[1]+(b[1]-a[1])*(f-a[0])/(b[0]-a[0]);break}p=Math.floor(p);
   const st=f>.52&&f<.8;if(st&&!stall){stall=true;crt.classList.add('brown');S_.bad()}if(!st&&stall){stall=false;crt.classList.remove('brown');S_.whirr(.9)}
   while(got<NF&&p>=(got+1)*100/NF-1){const fq=FEQ[got];lst+=`  <span class="fcol"><span class="dim2">f${String(got+1).padStart(2,'0')}</span> ${escH(fq.n)}</span>${got%2?'\n':''}`;got++;S_.tick()}
   const blink=st&&Math.floor(performance.now()/180)%2;buf=pb+'#'.repeat(p/5|0)+'.'.repeat(20-(p/5|0))+`] ${blink?'   ':String(p).padStart(3)}%\n`+lst;draw(false);if(f>=1)break;await sleep(40)}
  buf+=(got%2?'\n':'')+'\n';draw()}
 // ── 5: 시스템 점검 — 앞은 빠르게, 뒤는 무겁게
 if(!await W(5))return;{const L=[['  노심 냉각 시스템 ........ ','[ OK ]','ok',3,70],['  중성자속 센서 .......... ','[ OK ]','ok',3,70],['  제어봉 구동 장치 ',null,'ok',0,0],['  수식 엔진 13/13 ........ ','[ LOADED ]','ok',3,260],['  경보 시스템 ............ ','[ ARMED ]','warn',4,0]];
  for(const [a2,b2,c2,sp,gap] of L){if(!booting)return;if(!b2){buf+=a2;draw();await dots(8,55);buf+=' <span class="ok">[ OK ]</span>\n';draw();S_.ok();await sleep(90);continue}
   await typeFast(a2,sp);if(c2==='warn')await sleep(380);buf+=`<span class="${c2}">${b2}</span>\n`;draw();if(c2==='warn'){S_.armed();shakeCrt(1)}else S_.ok();await sleep(gap)}}
 // ── 5.6: 점화 승인 — 사용자가 직접 (Y · Enter · 화면 터치), 없으면 잠시 뒤 자동 승인
 if(!await W(5.6))return;buf+='\n<span class="am">노심 점화를 승인하시겠습니까?</span>  <span class="dim2">Y · Enter · 화면 터치</span>\n[Y/N] ';draw();S_.beep();
 const how=await new Promise(res=>{apRes=res;crt.classList.add('ask');T.push(setTimeout(()=>approve('auto'),1.55*BT*1000))});crt.classList.remove('ask');if(!booting)return;
 if(how==='auto'){buf+='<span class="dim2">— 응답 없음 · 자동 승인</span>\n';S_.tick()}else{buf+='<span class="hi">Y</span>\n';S_.key();S_.ok()}draw();
 {const D=Math.max(0,Math.ceil(nowBar()+.3-6));if(D){INTRO_P+=D;if(mus){IDLE.off=INTRO_P;IDLE.gapA=(INTRO_P+7)*16+12;IDLE.gapB=(INTRO_P+8)*16}}}
 // ── 6: 점화 시퀀스 — 수치 폭주, 경고가 점점 빨리 쏟아짐
 if(!await W(6))return;if(mus)idleStage(5);const head=buf.split('\n').slice(-3).join('\n');buf=head+'\n<span class="am">노심 점화 시퀀스 개시 ▶</span>\n\n';draw();S_.armed();crt.style.setProperty('--heat',.15);
 {const top=buf,WARN=['출력 급상승','냉각수 압력 저하','제어봉 한계 접근','중성자속 임계 초과','노심 온도 경고','차폐 전압 불안정'];let warns=[],wn=0,cd='',nextW=performance.now()+700,gap=650,lastC=0;
  const cdAt=[[7,'3'],[7.25,'2'],[7.5,'1']];
  while(true){if(!booting)return;const nb=nowBar()-INTRO_P;if(nb>=7.72)break;const prog=Math.max(0,Math.min(1,(nb-6)/1.72));
   const temp=Math.round(310+prog*prog*2600),pw=Math.round(12+prog*prog*290);crt.style.setProperty('--heat',(.15+prog*.85).toFixed(2));
   if(performance.now()>=nextW){warns.push(`<span class="warn">  WARNING: ${WARN[wn++%WARN.length]} · ${pw}%</span>`);if(warns.length>7)warns.shift();S_.bad();if(prog>.35)shakeCrt(1);gap=Math.max(70,gap*.72);nextW=performance.now()+gap}
   for(const [b,n] of cdAt)if(nb>=b&&lastC<b){lastC=b;cd+=`<span class="am">${n}.. </span>`;S_.count(660);shakeCrt(2)}
   buf=top+`  CORE TEMP <span class="am">${String(temp).padStart(5)}K</span>   OUTPUT <span class="${pw>100?'warn':'am'}">${String(pw).padStart(4)}%</span>\n\n`+warns.join('\n')+'\n\n'+cd;draw();await sleep(45)}}
 // ── 7.75: 한 박자 완전한 정적 (음악도 비어 있음)
 buf='';draw(false);crt.classList.add('blank');
 await waitAt(INTRO_P+8-1.32/BT);if(!booting)return;S_.ignite();
 await waitAt(INTRO_P+8);if(!booting)return;crt.classList.remove('blank');crt.style.setProperty('--heat',0);buf='<span class="warn">IGNITION.</span>';draw(false);S_.count(1320);S_.fanOff();if(mus){idleStage(6);idleHit(IDLE.ac.currentTime+.01)}
 crt.classList.add('dim');const it=$('intro');it.classList.add('lift');ignite();it.classList.add('boom');setTimeout(()=>it.classList.remove('boom'),1600);
 const h=$('ih'),chs=[...h.querySelectorAll('.ch')];await waitAt(INTRO_P+8.5);if(!booting)return;it.classList.add('s2');S_.chime();chs.forEach((sp,i)=>setTimeout(()=>sp.classList.add('in'),i*45));setTimeout(()=>h.classList.add('glitch'),chs.length*45+200);
 await waitAt(INTRO_P+9.25);it.classList.add('s3');await waitAt(INTRO_P+9.75);it.classList.add('s4');$('goB').focus({preventScroll:true})}
