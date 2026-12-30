// Optional fictional field shift. It never mutates the synthesizer or basement saves.
(function(){
 let dlg=null,frame=null,returnFocus=null,audioLock=null;
 const ko=()=>window.MD_LANG==='ko',tr=(a,b)=>ko()?a:b;
 function close(investigate=false){
  if(!dlg)return;
  const d=dlg,focus=returnFocus,lock=audioLock;dlg=null;frame=null;returnFocus=null;audioLock=null;
  d.close();d.remove();document.body.classList.remove('md-shift-on');
  if(investigate){window.mdLabOpen?.('shift',true)}else{try{focus?.focus({preventScroll:true})}catch(_){}}
  if(lock!=null)window.__mdAR?.leaveOverlay?.(lock);
  try{idleUpdate()}catch(_){}
 }
 function open(){
  if(dlg||document.getElementById('mdLab'))return false;
  // Never interrupt an active sound engine, recording or editable performance.
  if(typeof ctx!=='undefined'&&ctx||typeof REC!=='undefined'&&REC.on||typeof VREC!=='undefined'&&VREC.on){
   toast(tr('재생·녹음을 멈춘 뒤 현장 근무를 시작하세요.','Stop playback or recording before starting a shift.'));return false
  }
  returnFocus=document.activeElement;audioLock=window.__mdAR?.enterOverlay?.()??null;
  dlg=document.createElement('dialog');dlg.id='mdShift';dlg.setAttribute('aria-label',tr('현장 근무: B-04 비상 신호','Field shift: B-04 emergency signal'));
  dlg.style.cssText='position:fixed;inset:0;margin:0;width:100%;height:100%;max-width:none;max-height:none;padding:0;border:0;background:#08110d;color:#c8e8cf;overflow:hidden';
  frame=document.createElement('iframe');frame.title=tr('현장 근무','Field shift');frame.allow='autoplay';frame.style.cssText='width:100%;height:100%;display:block;border:0';
  frame.src='shift/index.html?lang='+encodeURIComponent(window.MD_LANG||'ko')+'&vol='+encodeURIComponent(String(typeof VOL!=='undefined'?VOL.fx:1))+'&sound='+(LS.get('snd')==='0'?'0':'1');
  dlg.appendChild(frame);document.body.appendChild(dlg);document.body.classList.add('md-shift-on');dlg.showModal();
  dlg.addEventListener('cancel',e=>{e.preventDefault();frame?.contentWindow?.postMessage({md:'shift-back-request'},'*')});
  frame.addEventListener('load',()=>{try{frame?.focus()}catch(_){}},{once:true});try{idleUpdate()}catch(_){}return true
 }
 addEventListener('message',e=>{if(!dlg||e.source!==frame?.contentWindow)return;
  if(e.data?.md==='shift-exit')close();else if(e.data?.md==='shift-investigate')close(true)});
 window.mdShift={open,active:()=>!!dlg};
 const b=document.createElement('button');b.id='vShift';b.type='button';b.className='vbtn';b.textContent=tr('현장 근무','FIELD SHIFT');
 b.style.cssText='min-height:36px;font-size:12px;padding:0 10px';b.addEventListener('click',()=>{if(open())vSheet(null)});
 const note=document.createElement('div');note.className='vrow vshift-row';note.id='vShiftRow';const desc=document.createElement('div');desc.innerHTML='<b>'+tr('현장 근무 · B-04','Field shift · B-04')+'</b><div class="vnote">'+tr('짧은 임무를 수행하고 비상 신호의 출처를 찾아보세요. 자유 합성 설정은 유지돼요.','A short signal investigation. Your synthesizer settings stay intact.')+'</div>';note.append(desc,b);
 // The navigation button ALSO has data-pane=gen; target the actual content panel.
 document.querySelector('#vSetS .vspane[data-pane="gen"]')?.prepend(note);
})();
