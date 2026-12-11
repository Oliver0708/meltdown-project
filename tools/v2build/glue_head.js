
// =====================================================================
//  v2 · 터미널 화면 (v1 엔진의 변수·함수를 그대로 씀)
// =====================================================================
(()=>{
const $v=id=>document.getElementById(id);
const LS={get:k=>{try{return localStorage.getItem('mdv2-'+k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem('mdv2-'+k,v)}catch(e){}}};
let SND=LS.get('snd')!=='0',VFX=LS.get('fx')!=='0',DM=LS.get('dark')==='1',IGN=1,introDone=false;
const isPlaying=()=>!!(ctx&&N&&timer&&!KBONLY);

// ---------- v1 요소를 터미널 화면으로 옮기기 ----------
const vb=$v('vBody');
['p-quick','p-play','p-beat','p-formula','p-sound','p-filter'].forEach(id=>{const e=$v(id);if(e)vb.appendChild(e)});
{const pm=document.createElement('section');pm.className='pane';pm.id='p-meter';pm.hidden=true;pm.setAttribute('role','tabpanel');
 pm.innerHTML='<h2>계기판 · 출력 곡선</h2><p class="sub">출력 곡선을 손가락으로 그리면 그 모양대로 소리가 오르내려요. 오실로스코프와 계기, 오르내리는 소리 막대도 여기 있어요.</p>';
 const st=document.querySelector('.stage');['.scr','.meters','.mixh'].forEach(q=>{const e=st&&st.querySelector(q);if(e)pm.appendChild(e)});if($v('mix'))pm.appendChild($v('mix'));vb.appendChild(pm)}
{const pf=$v('p-formula'),fp=$v('fPanel');if(pf&&fp)pf.insertBefore(fp,pf.querySelector('.card')||pf.children[2]||null)}
$v('vPanel').insertBefore($v('songBar'),vb);
{const top=document.createElement('div');top.className='vtop';top.innerHTML='<div class="lbl">재생 방식</div>';top.appendChild($v('mode'));
 const ut=document.createElement('div');ut.className='util';['rnd','undo','reset'].forEach(id=>{const e=$v(id);if(e)ut.appendChild(e)});top.appendChild(ut);
 const pq=$v('p-quick');pq.insertBefore(top,pq.firstChild)}
$v('vGoSlot').replaceWith($v('go'));
{const eo=$v('vOpts');['rec','vidBtn','shareBtn'].forEach(id=>{const e=$v(id);if(e)eo.appendChild(e)});$v('vExpBody').appendChild($v('recBox'));const ps=$v('p-save');if(ps)$v('vExpBody').appendChild(ps)}
if($v('lvl'))$v('vLvlSlot').appendChild($v('lvl'));
document.querySelectorAll('.lv2').forEach(x=>{x.value=S.lever;try{fillR(x)}catch(e){}});

// ---------- 조작음 ----------
let UA2=null;function ua(){if(!UA2){try{UA2=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(UA2&&UA2.state==='suspended')UA2.resume();return UA2}
function snd(k){if(!SND||!introDone)return;const c=ua();if(!c)return;const t=c.currentTime+.003,o=c.destination;
 const bl=(f,d,v,ty)=>{const s=c.createOscillator(),g=c.createGain();s.type=ty||'square';s.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(g).connect(o);s.start(t);s.stop(t+d+.02)};
 const ck=v=>{const n=c.sampleRate*.03|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,4);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=2500+Math.random()*1200;f.Q.value=1.2;g.gain.value=v;s.connect(f).connect(g).connect(o);s.start(t)};
 if(k==='key')ck(.45);else if(k==='tab'){ck(.35);bl(1320,.05,.05)}else if(k==='open'){bl(880,.05,.05);setTimeout(()=>{if(SND)bl(1180,.05,.04)},50)}}
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('button,.cell,.key');if(!b||b.id==='go'||b.closest('.vseg')||b.classList.contains('fx')||b.classList.contains('key'))return;snd('key')},{passive:true});

// ---------- 탭 ----------
const TN={listen:['LISTEN.EXE','듣기'],make:['MAKE.EXE','만들기'],play:['PLAY.EXE','연주하기']};let vt='listen',vs='beat';
function moveInd(seg){const on=seg.querySelector('button.on'),ind=seg.querySelector('.ind');if(!on||!on.offsetWidth)return;ind.style.left=on.offsetLeft+'px';ind.style.width=on.offsetWidth+'px'}
function vTab(t,quiet){if(t!==vt&&!quiet)snd('tab');vt=t;['vSeg1','vSeg2'].forEach(id=>{const sg=$v(id);sg.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));const ind=sg.querySelector('.ind');ind.classList.add('squish');setTimeout(()=>ind.classList.remove('squish'),260);moveInd(sg)});
 $v('vPt').textContent=TN[t][0];$v('vPt2').textContent=TN[t][1];$v('vGb').textContent=TN[t][0];$v('vGt').textContent=TN[t][1]+' ▾';$v('vSub').hidden=t!=='make';
 showTab(t==='listen'?'quick':t==='play'?'play':vs);$v('vPanel').classList.remove('min');vb.scrollTop=0}
function vSubTab(s2){vs=s2;$v('vSub').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.s===s2));showTab(s2);vb.scrollTop=0;snd('tab')}
['vSeg1','vSeg2'].forEach(id=>$v(id).addEventListener('click',e=>{const b=e.target.closest('button');if(b)vTab(b.dataset.t)}));
$v('vSub').addEventListener('click',e=>{const b=e.target.closest('button');if(b)vSubTab(b.dataset.s)});
$v('vGrip').addEventListener('click',()=>$v('vPanel').classList.toggle('min'));
addEventListener('resize',()=>{moveInd($v('vSeg1'));moveInd($v('vSeg2'))});
{let t0b='quick';try{t0b=localStorage.getItem('meltdown-tab')||'quick'}catch(e){}if(['beat','formula','sound','filter','meter'].includes(t0b)){vs=t0b;$v('vSub').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.s===vs));vTab('make',1)}else vTab(t0b==='play'?'play':'listen',1)}

// ---------- 시트 (내보내기 · 화면 꾸미기) ----------
const SHEETS=['vExpS','vSetS'];function vSheet(id){SHEETS.forEach(s2=>$v(s2).classList.toggle('on',s2===id));$v('vVeil').classList.toggle('on',!!id);if(id)snd('open');if(id==='vSetS')requestAnimationFrame(drawPatThumbs)}
$v('vExp').addEventListener('click',()=>{if(REC.on){$v('rec').click();return}if(VREC.on){$v('vidBtn').click();return}vSheet('vExpS')});$v('vSet').addEventListener('click',()=>vSheet('vSetS'));$v('vVeil').addEventListener('click',()=>vSheet(null));
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>vSheet(null)));
$v('rec').addEventListener('click',()=>setTimeout(()=>{if(REC.on)vSheet(null)},30));$v('vidBtn').addEventListener('click',()=>setTimeout(()=>{if(VREC.on)vSheet(null)},30));
new MutationObserver(()=>{if(!$v('recBox').hidden&&$v('recBox').innerHTML.trim())vSheet('vExpS')}).observe($v('recBox'),{attributes:true,childList:true});

// ---------- 공연 모드 (화면만 크게) ----------
function vShow(on){document.body.classList.toggle('vshow',on);if(on){try{document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>{})}catch(e){}}else if(document.fullscreenElement){try{document.exitFullscreen()}catch(e){}}}
$v('vShow').addEventListener('click',()=>vShow(true));$v('vShowX').addEventListener('click',()=>vShow(false));
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('vshow'))vShow(false)});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&document.body.classList.contains('vshow'))vShow(false)});
