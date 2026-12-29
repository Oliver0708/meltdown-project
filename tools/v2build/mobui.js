// ---------- 폰 세로 화면: 제어창 정리 ----------
// 재생이 시작되면 제어창을 자동으로 접어서 노심·도시를 크게 보여 줌 (손잡이를 누르면 다시 펼침)
(function(){
 const port=()=>innerWidth<=760&&innerHeight>innerWidth;
 const playing=()=>typeof ctx!=='undefined'&&!!ctx;
 window.mdPlaying=playing;
 let was=false;
 setInterval(()=>{const p=playing();
  if(p&&!was&&port()&&typeof introDone!=='undefined'&&introDone&&!document.body.classList.contains('vshow')&&!document.body.classList.contains('ed-on')&&!window.__mdNoAutoFold){const pn=document.getElementById('vPanel');if(pn&&!pn.classList.contains('min')){pn.classList.add('min');pn.classList.add('autoMin')}}
  if(!p&&was){const pn=document.getElementById('vPanel');if(pn)pn.classList.remove('autoMin')}
  was=p},250);
})();

// ---------- 3.0 portrait mobile console: thumb-first transport and snap-height panel ----------
(function(){
 const B=document.body,panel=document.getElementById('vPanel'),grip=document.getElementById('vGrip'),tr=document.getElementById('vTr'),nav=document.querySelector('.vtab');
 if(!panel||!grip||!tr||!nav)return;
 const port=()=>innerWidth<=760&&innerHeight>innerWidth;
 const full=document.createElement('button');full.id='md3PanelFull';full.type='button';full.className='vbtn';panel.insertBefore(full,grip.nextSibling);
 const au=()=>window.MD_LANG==='ko';let lastNav=0,lastTr=0,pull=null,suppressUntil=0;
 function metrics(){if(!port())return;const n=Math.round(nav.offsetHeight),t=Math.round(tr.offsetHeight);if(n>0&&n!==lastNav){lastNav=n;B.style.setProperty('--md3-nav-h',n+'px')}if(t>0&&t!==lastTr){lastTr=t;B.style.setProperty('--md3-deck-h',t+'px')}}
 function status(){const min=panel.classList.contains('min'),tall=panel.classList.contains('md3-tall');if(min&&tall)panel.classList.remove('md3-tall');grip.setAttribute('aria-expanded',String(!min));grip.setAttribute('aria-controls','vBody');
  const isTall=mode()==='tall';full.textContent=isTall?'↓':'↑ FULL';full.setAttribute('aria-label',isTall?(au()?'제어창 축소':'Reduce panel'):(au()?'제어창 크게 펼치기':'Expand panel'));full.setAttribute('aria-expanded',String(isTall));
 }
 function mode(){return panel.classList.contains('min')?'min':(panel.classList.contains('md3-tall')||B.classList.contains('ed-on')&&!panel.classList.contains('md3-compact'))?'tall':'normal'}
 function setMode(m){panel.classList.toggle('min',m==='min');panel.classList.toggle('md3-tall',m==='tall');panel.classList.toggle('md3-compact',m==='normal');panel.classList.remove('autoMin');status();metrics()}
 function sync(){const on=port();B.classList.toggle('md3-mobile-console',on);if(!on){B.classList.remove('md3-panel-drag');panel.style.removeProperty('--md3-live-height');pull=null;panel.classList.remove('md3-tall')}status();metrics()}
 full.addEventListener('click',()=>{if(port())setMode(mode()==='tall'?'normal':'tall')});
 grip.addEventListener('pointerdown',e=>{if(!port()||!['touch','pen'].includes(e.pointerType)||pull)return;pull={id:e.pointerId,y:e.clientY,h:panel.getBoundingClientRect().height,mode:mode(),dy:0,moved:false};try{grip.setPointerCapture(e.pointerId)}catch(_){}});
 grip.addEventListener('pointermove',e=>{if(!pull||pull.id!==e.pointerId)return;const dy=e.clientY-pull.y;pull.dy=dy;if(!pull.moved&&Math.abs(dy)<9)return;pull.moved=true;const max=Math.max(160,innerHeight-lastNav-lastTr-85);const h=Math.min(max,Math.max(53,pull.h-dy));B.classList.add('md3-panel-drag');panel.style.setProperty('--md3-live-height',h+'px')},{passive:true});
 function end(e,cancel=false){if(!pull||pull.id!==e.pointerId)return;const g=pull;pull=null;B.classList.remove('md3-panel-drag');panel.style.removeProperty('--md3-live-height');if(g.moved){suppressUntil=performance.now()+550;if(!cancel&&Math.abs(g.dy)>=40){if(g.dy<0)setMode(g.mode==='min'?'normal':'tall');else setMode(g.mode==='tall'?'normal':'min')}else setMode(g.mode)}}
 grip.addEventListener('pointerup',e=>end(e));grip.addEventListener('pointercancel',e=>end(e,true));
 // A drag must not also trigger the existing click-to-collapse handler.
 grip.addEventListener('click',e=>{if(e.detail!==0&&performance.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation()}},true);
 const modeObserver=new MutationObserver(status);modeObserver.observe(panel,{attributes:true,attributeFilter:['class']});modeObserver.observe(B,{attributes:true,attributeFilter:['class']});
 if(typeof ResizeObserver==='function'){const ro=new ResizeObserver(metrics);ro.observe(tr);ro.observe(nav)}
 addEventListener('resize',sync);window.visualViewport?.addEventListener('resize',metrics);sync();requestAnimationFrame(metrics);
})();
