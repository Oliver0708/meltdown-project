// ---------- ESC 일시정지 메뉴 · 게임식 설정 화면 ----------
// ESC 순서: 열린 창(설정·내보내기) 닫기 → 메뉴 닫기 → 메뉴 열기. 튜토리얼 · 보기 모드 · 지하실 · 인트로 · 배경화면에서는 원래 동작 그대로
(function(){
 if(typeof WP!=='undefined'&&WP.on)return;
 const T=(ko,en)=>window.MD_LANG==='ko'?ko:(window.mdX||String)(en);
 const B=document.body;
 const insW=()=>{try{if(window.__mdFrame&&parent!==window&&parent.location.host===location.host)return parent}catch(e){}return window};
 const isApp=()=>{try{const w=insW();return ['standalone','fullscreen','minimal-ui'].some(m=>w.matchMedia('(display-mode: '+m+')').matches)||w.navigator.standalone===true||!!window.mdDesktop}catch(e){return false}};
 const el=document.createElement('div');el.id='mdPause';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.hidden=true;document.body.appendChild(el);
 let view='menu',sel=0,fromPause=false;
 const items=()=>[['resume',T('계속하기','Resume')],['set',T('설정','Settings')],['tut',T('튜토리얼','Tutorial')],['keys',T('조작키 안내','Controls')],['title',T('시작 화면으로','Back to title')]].concat(isApp()?[['quit',T('게임 종료','Quit game')]]:[]);
 const KEYS=()=>[
  [T('기본 조작','Basic controls'),[['Space',T('재생 · 정지','Play · stop')],['Esc',T('메뉴 열기 · 닫기','Open · close menu')],['1 – 9',T('효과음 패드','SFX pads')],['A – K',T('수식 건반 (연주하기)','Formula keys (Play tab)')],['Z · X',T('옥타브 내리기 · 올리기','Octave down · up')]]],
  [T('편집','Edit'),[['Ctrl+Z',T('되돌리기','Undo')],['Ctrl+Shift+Z',T('다시 하기','Redo')],['Ctrl+D',T('복제','Duplicate')],['Ctrl+C · V',T('구간 복사 · 붙여넣기','Copy · paste section')],['Alt+← →',T('구간 이동','Move between sections')],['Delete',T('고른 음 지우기','Delete selected notes')]]]];
 function render(){const tr=window.mdTr||(x=>x);
  if(view==='keys'){el.innerHTML=`<div class="mp-win"><div class="mp-hd"><b>CONTROLS.SYS</b><span>${T('조작키 안내','Controls')}</span></div><div class="mp-keys">${KEYS().map(([g,rows])=>`<section><h4>${g}</h4>${rows.map(([k,d])=>`<div><kbd translate="no" class="notranslate">${k}</kbd><span>${d}</span></div>`).join('')}</section>`).join('')}</div><div class="mp-foot"><button class="mp-b" data-a="back">‹ ${T('뒤로 가기','Go back')}</button><span>Esc ${T('뒤로 가기','Go back')}</span></div></div>`;
   setTimeout(()=>{const b=el.querySelector('[data-a=back]');b&&b.focus({preventScroll:true})},30);return}
  if(view==='off'){el.innerHTML=`<div class="mp-off"><i></i><b>${T('전원이 꺼졌어요','POWER OFF')}</b><small>${T('다시 켜려면 누르세요','tap to power on')}</small></div>`;return}
  const it=items();sel=Math.max(0,Math.min(it.length-1,sel));
  el.innerHTML=`<div class="mp-win mp-menu"><div class="mp-hd"><b>SYSTEM.PAUSE</b><span>${T('일시 정지','Paused')}</span></div><div class="mp-logo"><span>PROJECT</span><b>MELTDOWN</b></div><nav>${it.map(([a,t],i)=>`<button class="mp-i${i===sel?' on':''}${a==='quit'?' warn':''}" data-a="${a}" data-i="${i}">${t}</button>`).join('')}</nav><div class="mp-foot"><span>↑↓ ${T('선택','Select')} · Enter ${T('확인','Confirm')} · Esc ${T('닫기','Close')}</span></div></div>`;
  setTimeout(()=>{const b=el.querySelector('.mp-i.on');b&&b.focus({preventScroll:true})},30)}
 function open(){if(!el.hidden)return;view='menu';sel=0;render();el.hidden=false;requestAnimationFrame(()=>el.classList.add('on'));B.classList.add('mp-on');try{snd('open')}catch(e){}}
 function close(){if(el.hidden)return;el.classList.remove('on');B.classList.remove('mp-on');setTimeout(()=>{if(!el.classList.contains('on'))el.hidden=true},180);try{snd('key')}catch(e){}}
 window.mdPause={open,close,get on(){return !el.hidden}};
 const saveNow=()=>{try{if(typeof stop==='function'&&typeof ctx!=='undefined'&&ctx)stop()}catch(e){}try{clearTimeout(memT)}catch(e){}try{localStorage.setItem('meltdown-now',JSON.stringify(S))}catch(e){}};
 function act(a){
  if(a==='resume')return close();
  if(a==='set'){fromPause=true;close();setTimeout(()=>{try{vSheet('vSetS')}catch(e){}},60);return}
  if(a==='tut'){close();setTimeout(()=>{try{startTut()}catch(e){const h=document.getElementById('vHelp');h&&h.click()}},200);return}
  if(a==='keys'){view='keys';render();try{snd('key')}catch(e){}return}
  if(a==='back'){view='menu';render();try{snd('key')}catch(e){}return}
  if(a==='title'){if(!confirm(T('시작 화면으로 돌아갈까요? 지금 곡과 설정은 그대로 저장돼요.','Return to the title screen? Your song and settings are saved.')))return;
   saveNow();try{sessionStorage.setItem('md-ret','1')}catch(e){}location.reload();return}
  if(a==='quit'){saveNow();
   try{insW().close()}catch(e){}try{window.close()}catch(e){}setTimeout(()=>{view='off';render()},300)}}
 el.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(view==='off'){view='menu';close();return}if(b)act(b.dataset.a);else if(e.target===el)close()});
 el.addEventListener('mousemove',e=>{const b=e.target.closest('.mp-i');if(b&&+b.dataset.i!==sel){sel=+b.dataset.i;el.querySelectorAll('.mp-i').forEach((x,i)=>x.classList.toggle('on',i===sel));b.focus({preventScroll:true})}});
 const blocked=()=>!B.classList.contains('ui-in')||window.__mdTitle||B.classList.contains('lab-on')||B.classList.contains('vshow')||B.classList.contains('show')||(typeof tutOn!=='undefined'&&tutOn)||document.querySelector('dialog[open]')||document.getElementById('mdWarn')||(typeof introDone!=='undefined'&&!introDone);
 addEventListener('keydown',e=>{
  if(!el.hidden){
   if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(view==='keys')act('back');else close();return}
   if(view==='menu'&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();e.stopImmediatePropagation();const n=items().length;sel=(sel+(e.key==='ArrowDown'?1:-1)+n)%n;el.querySelectorAll('.mp-i').forEach((x,i)=>x.classList.toggle('on',i===sel));const b=el.querySelector('.mp-i.on');b&&b.focus({preventScroll:true});try{snd('key')}catch(_){}return}
   if(e.key===' '||e.key.length===1){e.stopImmediatePropagation()}   // 메뉴가 열려 있는 동안 단축키(스페이스 재생 등) 막기
   return}
  if(e.key!=='Escape'||e.repeat||e.defaultPrevented)return;
  const t=e.target;if(t&&t.closest&&t.closest('input:not([type=range]),textarea,select,[contenteditable]')){t.blur();return}
  // 열린 창부터 닫기 (설정을 메뉴에서 열었으면 메뉴로 돌아감)
  const sh=document.querySelector('.vsheet.on');if(sh){e.preventDefault();try{vSheet(null)}catch(_){}if(fromPause&&sh.id==='vSetS'){fromPause=false;setTimeout(open,120)}return}
  if(blocked())return;
  const sel0=!!document.querySelector('#p-edit .ed-selc');
  setTimeout(()=>{if(e.defaultPrevented||sel0||blocked()||!el.hidden)return;open()},0)},true);
 // 설정 창이 다른 길로 닫히면 메뉴로 돌아가지 않음
 new MutationObserver(()=>{const s=document.getElementById('vSetS');if(s&&!s.classList.contains('on')&&fromPause){setTimeout(()=>{if(fromPause&&!document.querySelector('.vsheet.on')){fromPause=false;open()}},200)}}).observe(document.getElementById('vSetS'),{attributes:true,attributeFilter:['class']});
 // 전체화면에서는 Esc를 게임이 받도록 (크롬·엣지: 길게 누르면 전체화면 해제)
 const kl=()=>{try{const d=insW().document;if(d.fullscreenElement&&navigator.keyboard&&navigator.keyboard.lock)navigator.keyboard.lock(['Escape']).catch(()=>{});else if(navigator.keyboard&&navigator.keyboard.unlock)navigator.keyboard.unlock()}catch(e){}};
 document.addEventListener('fullscreenchange',kl);try{if(insW()!==window)insW().document.addEventListener('fullscreenchange',kl)}catch(e){}

 // ── 게임식 설정 화면: 왼쪽 분류 · 오른쪽 항목 · 아래 도움말 줄
 const SETS=document.getElementById('vSetS');if(!SETS)return;
 const foot=document.createElement('div');foot.className='vsfoot';SETS.appendChild(foot);
 const DEF=['dark','fxFlash','fxShake','fxUser','pat','theme','scan','crtS','snd','vFx','vIdle','vIntro','amb','pet','intro','siren','redfx','core3d','perf'];
 function footR(){foot.innerHTML=`<button class="vbtn vs-def" type="button">${T('기본값으로 되돌리기','Restore defaults')}</button><span class="vs-hint">↑↓ ${T('항목','Item')} · ← → ${T('분류','Category')} · Esc ${T('닫기','Close')}</span><button class="vbtn hot vs-close" type="button">${T('닫기','Close')}</button>`}
 footR();setTimeout(()=>{const sl=window.mdSetLang;if(typeof sl==='function'&&!sl.__mp){const f=function(){const r=sl.apply(this,arguments);setTimeout(footR,60);return r};f.__mp=1;window.mdSetLang=f}},0);
 foot.addEventListener('click',e=>{if(e.target.closest('.vs-close')){try{vSheet(null)}catch(_){}return}
  if(e.target.closest('.vs-def')){if(!confirm(T('그래픽 · 소리 · 화면 설정을 처음 값으로 되돌리고 다시 시작할까요? (언어 · 곡 · 리믹스는 그대로예요)','Restore graphics, sound and display settings to their defaults and restart? (Language, songs and remixes stay)')))return;
   saveNow();DEF.forEach(k=>{try{localStorage.removeItem('mdv2-'+k)}catch(_){}});try{localStorage.removeItem('meltdown-theme');sessionStorage.setItem('md-ret','1')}catch(_){}location.reload()}});
 const tabs=()=>[...SETS.querySelectorAll('#vSetTabs button')];
 const pane=()=>SETS.querySelector('.vspane.on');
 // 한 항목 = 설정 쪽(분류 화면)의 맨 위 묶음 하나
 const blk=f=>{let x=f;while(x.parentElement&&!x.parentElement.matches('.vspane,#vDisp'))x=x.parentElement;return x};
 const focusables=()=>{const p=pane();if(!p)return[];return [...p.querySelectorAll('button,input,select,a[href]')].filter(x=>!x.disabled&&x.offsetParent&&!x.closest('[hidden]'))};
 addEventListener('keydown',e=>{if(!SETS.classList.contains('on')||!el.hidden)return;if(e.altKey||e.ctrlKey||e.metaKey)return;const t=document.activeElement||e.target,inTab=t&&t.closest&&t.closest('#vSetTabs');
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='PageUp'||e.key==='PageDown'){
   if(t&&t.matches&&t.matches('input[type=range]'))return;
   if(t&&t.matches&&t.matches('select')&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();const o=[...t.options].filter(x=>!x.disabled),i=o.findIndex(x=>x.selected),n=o[Math.max(0,Math.min(o.length-1,i+(e.key==='ArrowRight'?1:-1)))];if(n&&!n.selected&&!t.disabled){t.value=n.value;t.dispatchEvent(new Event('change',{bubbles:true}));t.dispatchEvent(new Event('input',{bubbles:true}))}return}
   const grp=!inTab&&t&&t.closest&&t.closest('.vspane')?blk(t):null;
   if(grp&&(e.key==='ArrowLeft'||e.key==='ArrowRight')&&grp.querySelectorAll('button').length>1){const bs=[...grp.querySelectorAll('button')].filter(b=>b.offsetParent&&!b.disabled);const i=bs.indexOf(t);if(i>=0){e.preventDefault();const n=bs[(i+(e.key==='ArrowRight'?1:-1)+bs.length)%bs.length];n.focus();return}}
   e.preventDefault();const ts=tabs(),i=ts.findIndex(b=>b.classList.contains('on')),n=ts[(i+(e.key==='ArrowRight'||e.key==='PageDown'?1:-1)+ts.length)%ts.length];n.click();if(inTab)n.focus();else{const f=focusables()[0];f&&f.focus({preventScroll:true})}return}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){const fs=focusables();if(!fs.length)return;e.preventDefault();
   if(inTab){(e.key==='ArrowDown'?fs[0]:fs[fs.length-1]).focus();return}
   const rows=fs.map(blk);let i=fs.indexOf(t);if(i<0){fs[0].focus();return}
   const d=e.key==='ArrowDown'?1:-1;let j=i;do{j+=d}while(j>=0&&j<fs.length&&rows[j]===rows[i]);if(j<0||j>=fs.length)return;fs[j].focus();fs[j].scrollIntoView({block:'nearest'})}},true);
 // 열릴 때: 첫 항목에 초점
 new MutationObserver(()=>{if(SETS.classList.contains('on')){footR();B.classList.add('vset-on');setTimeout(()=>{const b=SETS.querySelector('#vSetTabs button.on');b&&b.focus({preventScroll:true})},80)}else B.classList.remove('vset-on')}).observe(SETS,{attributes:true,attributeFilter:['class']});
})();

// 화면을 떠나도 계속 둘 소리: PC에서 곡을 연주 중이면 원자로 소리만 유지(audio_route.js가 사용)
window.__mdBgKeep=()=>{try{return (typeof ctx!=='undefined'&&ctx&&typeof timer!=='undefined'&&timer)?[ctx]:[]}catch(e){return []}};
