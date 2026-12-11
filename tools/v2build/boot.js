async function boot(){booting=true;const crt=$('crt');crt.classList.add('on');S_.power();
 const mus=powered==='snd'&&idleIntroStart(),T0=performance.now()/1000+.06,BT=4*60/88;
 const at=b=>mus?IDLE.t0+b*BT:null,waitAt=async b=>{if(!booting)return;const ms=mus?(IDLE.t0+b*BT-IDLE.ac.currentTime)*1000:(T0+b*BT-performance.now()/1000)*1000;if(ms>0)await sleep(ms)};
 await sleep(950);if(!booting)return;S_.fanOn();
 await typeFast('<span class="hi">PROJECT MELTDOWN BIOS v2.0</span>   (C) 2026 elio_pm\nReactor Control Unit · Discord: elio_pm\n\n',7);
 await waitAt(1);buf+='Memory Test : ';draw();const base=buf;for(let k=0;k<=65536;k+=4096){if(!booting)return;buf=base+`${String(k).padStart(5)}K`;draw();S_.tick();await sleep(70)}buf+=' <span class="ok">OK</span>\n';draw();
 await waitAt(2);if(mus)idleStage(2);buf+='Detecting Primary Drive ...... ';draw();S_.seek();await sleep(700);buf+='<span class="ok">CORE-DISK 13F</span>\n';draw();
 buf+='Detecting Neutron Sensors .... ';draw();S_.seek();await sleep(600);buf+='<span class="ok">4 found</span>\n\n';draw();S_.beep();
 await waitAt(3);if(!booting)return;if(mus)idleStage(3);buf+='C:\\> ';draw();await sleep(400);await typeCmd('MELTDOWN.EXE /core /formulas=13',62);buf+='\n';draw();S_.key();
 await waitAt(4);if(mus)idleStage(4);buf+='Loading formula engine  [';draw();const pb=buf;S_.whirr(1.9);for(let k=0;k<=20;k++){if(!booting)return;buf=pb+'#'.repeat(k)+'.'.repeat(20-k)+`] ${String(k*5).padStart(3)}%`;draw();await sleep(90)}buf+='\n';draw();
 await waitAt(5);const L=[['  노심 냉각 시스템 ........ ','[ OK ]','ok'],['  중성자속 센서 .......... ','[ OK ]','ok'],['  제어봉 구동 장치 ........ ','[ OK ]','ok'],['  수식 엔진 13/13 ........ ','[ LOADED ]','ok'],['  경보 시스템 ............ ','[ ARMED ]','warn']];
 for(let i=0;i<L.length;i++){const [a2,b2,c2]=L[i];if(!booting)return;await waitAt(5+i*.25);await typeFast(a2,5);await sleep(120);buf+=`<span class="${c2}">${b2}</span>\n`;draw();c2==='warn'?S_.armed():S_.ok()}
 await waitAt(6);if(!booting)return;if(mus)idleStage(5);buf+='\n<span class="am">노심 점화 시퀀스 개시 ▶</span> ';draw();
 for(const [n,f,b] of [['3',660,7],['2',660,7.25],['1',660,7.5]]){await waitAt(b);if(!booting)return;buf+=`<span class="am">${n}.. </span>`;draw();S_.count(f)}
 await waitAt(8-1.32/BT);if(!booting)return;S_.ignite();
 await waitAt(8);if(!booting)return;buf+='\n<span class="warn">IGNITION.</span>';draw(false);S_.count(1320);S_.fanOff();if(mus){idleStage(6);idleHit(IDLE.ac.currentTime+.01)}
 crt.classList.add('dim');const it=$('intro');it.classList.add('lift');ignite();
 const h=$('ih'),chs=[...h.querySelectorAll('.ch')];await waitAt(8.5);if(!booting)return;it.classList.add('s2');S_.chime();chs.forEach((sp,i)=>setTimeout(()=>sp.classList.add('in'),i*45));setTimeout(()=>h.classList.add('glitch'),chs.length*45+200);
 await waitAt(9.25);it.classList.add('s3');await waitAt(9.75);it.classList.add('s4');$('goB').focus({preventScroll:true})}
