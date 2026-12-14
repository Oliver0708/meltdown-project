// ---------- 해상도 · 화면 모드: 설정 화면 쪽 (틀 동작은 disp_head.js) ----------
(function(){
 const LSg=k=>{try{return localStorage.getItem('mdv2-'+k)}catch(e){return null}},LSs=(k,v)=>{try{localStorage.setItem('mdv2-'+k,v)}catch(e){}};
 const RES=[['1280x720','1280 × 720'],['1600x900','1600 × 900'],['1920x1080','1920 × 1080'],['2560x1440','2560 × 1440']];
 const coarse=(()=>{try{return matchMedia('(pointer:coarse)').matches&&!matchMedia('(pointer:fine)').matches}catch(e){return false}})();
 const D={RES,
  ok:()=>!coarse&&!window.MD_WP&&!/[?&]wallpaper\b/.test(location.search)&&(window.__mdFrame||top===window),
  mode:()=>LSg('disp')||'borderless',res:()=>LSg('res')||'1920x1080',
  set(mode,res){mode=mode||D.mode();res=res||D.res();const was=D.mode();LSs('disp',mode);LSs('res',res);paint();
   if(window.__mdFrame){parent.postMessage({md:'disp',mode,res},'*');return}
   if(mode!=='borderless'&&(was==='borderless'||mode!==was))setTimeout(()=>location.reload(),250)}};
 window.mdDisp=D;
 const L=(ko,en)=>window.MD_LANG==='ko'?ko:(window.mdX||String)(en);
 const MODES=()=>[['full',L('전체화면','Fullscreen')],['win',L('창모드','Windowed')],['borderless',L('창모드 전체화면','Borderless window')]];
 // 게임 설정 › 그래픽 맨 위
 function paint(){const box=document.getElementById('vDisp');if(!box)return;const m=D.mode();
  box.querySelectorAll('[data-dm]').forEach(b=>b.classList.toggle('on',b.dataset.dm===m));
  const se=box.querySelector('select');if(se){se.value=D.res();se.disabled=m==='borderless'}
  const nt=box.querySelector('.vDispNote');if(nt)nt.textContent=m==='borderless'?L('창 크기를 그대로 따라가요','Follows the window size'):L('창 크기를 바꾸면 화면이 통째로 커지고 작아져요','Resizing the window scales the whole picture')}
 function add(){if(!D.ok()||document.getElementById('vDisp'))return;const pane=document.querySelector('#vSetS .vspane[data-pane="gfx"]');if(!pane)return;
  const w=document.createElement('div');w.id='vDisp';
  w.innerHTML=`<div class="vsec">${L('화면','Display')}</div>
   <div class="vrow"><div><b>${L('화면 모드','Display mode')}</b><div class="vnote vDispNote"></div></div></div>
   <div class="vDispSeg">${MODES().map(([v,t])=>`<button class="vbtn" data-dm="${v}">${t}</button>`).join('')}</div>
   <div class="vrow"><div><b>${L('해상도','Resolution')}</b><div class="vnote">${L('창모드 · 전체화면에서 쓰는 화면 크기','Screen size for windowed and fullscreen')}</div></div><select class="vlangsel" translate="no" aria-label="${L('해상도','Resolution')}">${RES.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></div>`;
  pane.insertBefore(w,pane.firstChild);
  w.querySelectorAll('[data-dm]').forEach(b=>b.addEventListener('click',()=>{D.set(b.dataset.dm);try{snd&&snd('key')}catch(e){}}));
  w.querySelector('select').addEventListener('change',e=>D.set(null,e.target.value));paint()}
 setTimeout(add,1200);
})();
