// ---------- 해상도 · 화면 모드: 설정 화면 쪽 (틀 동작은 disp_head.js) ----------
(function(){
 const LSg=k=>{try{return localStorage.getItem('mdv2-'+k)}catch(e){return null}},LSs=(k,v)=>{try{localStorage.setItem('mdv2-'+k,v)}catch(e){}};
 const RES=[['auto','AUTO'],['1280x720','1280 × 720'],['1600x900','1600 × 900'],['1920x1080','1920 × 1080'],['2560x1440','2560 × 1440']];
 const coarse=(()=>{try{return matchMedia('(pointer:coarse)').matches&&!matchMedia('(pointer:fine)').matches}catch(e){return false}})();
 let current=['full','borderless'].includes(LSg('disp16'))?LSg('disp16'):'win';
 let resolution=RES.some(([v])=>v===LSg('res'))?LSg('res'):'auto';
 const D={RES,
  ok:()=>!coarse&&!window.MD_WP&&!/[?&]wallpaper\b/.test(location.search)&&!!window.__mdFrame,
  mode:()=>current,res:()=>resolution,
  sync(mode){current=mode;LSs('disp16',mode);paint();dispatchEvent(new Event('md-display'))},
  set(mode,res){
   if(res&&RES.some(([v])=>v===res)){resolution=res;LSs('res',res)}
   if(mode&&['full','win','borderless'].includes(mode)){current=mode;LSs('disp16',mode)}paint();
   if(window.__mdFrame&&parent.mdApplyDisplay)parent.mdApplyDisplay(current,resolution)
  }};
 window.mdDisp=D;
 const L=(ko,en)=>window.MD_LANG==='ko'?ko:(window.mdX||String)(en);
 const MODES=()=>[['full',L('전체화면','Fullscreen')],['win',L('창모드','Windowed')],['borderless',L('테두리 없는 창모드','Borderless window')]];
 // 게임 설정 › 그래픽 맨 위
 function paint(){const box=document.getElementById('vDisp');if(!box)return;const m=D.mode();
  box.querySelectorAll('[data-dm]').forEach(b=>b.classList.toggle('on',b.dataset.dm===m));
  const se=box.querySelector('select');if(se){se.value=D.res();se.disabled=false}
  const nt=box.querySelector('.vDispNote');if(nt)nt.textContent=L('창모드는 창에 맞춤 · 전체화면은 선택 비율 유지 · 테두리 없음은 화면을 가득 채움 (Esc로 복귀)','Windowed fits the window. Fullscreen keeps the selected aspect. Borderless fills the screen. Esc returns to windowed.')}
 function add(){if(!D.ok()||document.getElementById('vDisp'))return;const pane=document.querySelector('#vSetS .vspane[data-pane="gfx"]');if(!pane)return;
  const w=document.createElement('div');w.id='vDisp';
  w.innerHTML=`<div class="vsec">${L('화면','Display')}</div>
   <div class="vrow"><div><b>${L('화면 모드','Display mode')}</b><div class="vnote vDispNote"></div></div></div>
   <div class="vDispSeg">${MODES().map(([v,t])=>`<button class="vbtn" data-dm="${v}">${t}</button>`).join('')}</div>
   <div class="vrow"><div><b>${L('해상도','Resolution')}</b><div class="vnote">${L('게임 화면의 기준 크기 · AUTO는 창에 맞춤','Game viewport · AUTO fits the window')}</div></div><select class="vlangsel" translate="no" aria-label="${L('해상도','Resolution')}">${RES.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></div>`;
  pane.insertBefore(w,pane.firstChild);
  w.querySelectorAll('[data-dm]').forEach(b=>b.addEventListener('click',()=>{D.set(b.dataset.dm);try{snd&&snd('key')}catch(e){}}));
  w.querySelector('select').addEventListener('change',e=>D.set(null,e.target.value));paint()}
 setTimeout(add,1200);
})();
