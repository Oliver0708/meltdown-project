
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
function snd(k){if(!SND||!introDone||document.body.classList.contains('lab-on'))return;const c=ua();if(!c)return;const t=c.currentTime+.003;
 // 버튼 소리: 딸깍(위) + 툭(몸통) + 짧은 울림. 옛날 제어실 스위치처럼 묵직하게
 if(!snd.o){const cp=c.createDynamicsCompressor();cp.threshold.value=-16;cp.ratio.value=4;cp.connect(c.destination);snd.o=c.createGain();snd.o.gain.value=1;snd.o.connect(cp);
  const n=c.sampleRate*.08|0;snd.nb=c.createBuffer(1,n,c.sampleRate);const d=snd.nb.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}
 const fx=(typeof VOL!=='undefined'?VOL.fx:1);if(fx<=0)return;snd.o.gain.value=fx;const o=snd.o,J=1+(Math.random()-.5)*.08;
 const osc=(f,f2,d,v,ty,at)=>{const s=c.createOscillator(),g=c.createGain(),t0=t+(at||0);s.type=ty||'sine';s.frequency.setValueAtTime(f*J,t0);if(f2)s.frequency.exponentialRampToValueAtTime(f2*J,t0+d);g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.0004,t0+d);s.connect(g).connect(o);s.start(t0);s.stop(t0+d+.02)};
 const nz=(f,q,d,v,at,ty)=>{const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),t0=t+(at||0);s.buffer=snd.nb;b.type=ty||'bandpass';b.frequency.value=f*J;b.Q.value=q;g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.0004,t0+d);s.connect(b).connect(g).connect(o);s.start(t0,Math.random()*.03);s.stop(t0+d+.02)};
 // 무거운 제어실 스위치: 낮은 딸깍 + 쿵(몸통) + 바닥 울림 + 짧은 철판 울림
 if(k==='key'){nz(1900,1.1,.026,.3);nz(650,.9,.05,.22,.008,'lowpass');osc(96,42,.13,.46);osc(55,null,.09,.24);osc(230,null,.16,.03,'triangle')}
 else if(k==='up'){nz(1600,1.2,.014,.13);osc(125,70,.06,.15)}
 else if(k==='tab'){nz(1700,1.1,.024,.28);osc(90,40,.12,.42);nz(600,.9,.05,.2,.01,'lowpass');nz(1900,1.2,.02,.2,.06);osc(105,48,.1,.3,'sine',.06);osc(55,null,.1,.2,'sine',.06)}
 else if(k==='det'){nz(1400,1.2,.012,.16);osc(150,90,.035,.16)}
 else if(k==='end'){nz(900,1,.03,.22,0,'lowpass');osc(70,38,.1,.34)}
 else if(typeof k==='object'&&k.v){const v=k.v;osc(v.f,v.f2,v.d,v.g,v.ty,v.at)}
 else if(k==='open'){nz(1800,1.1,.024,.26);osc(80,36,.16,.46);osc(50,null,.14,.26);nz(500,.8,.08,.16,.01,'lowpass');osc(440,660,.12,.025,'sine',.05)}}
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('button,.cell,.key');if(!b||b.id==='go'||b.closest('.vseg')||b.classList.contains('fx')||b.classList.contains('key'))return;snd('key')},{passive:true});
// 출력 막대: 10% 눈금마다 '드륵', 끝에 닿으면 '턱'
{let ld=-1,lt=0;document.addEventListener('input',e=>{const r=e.target;if(!r.classList||!r.classList.contains('lv2'))return;const v=+r.value,d=v<=.001?-1:v>=.999?11:Math.floor(v*10+1e-6),n=performance.now();if(d===ld)return;const was=ld;ld=d;if(was<0&&d!==-1&&was!==-1)return;if(n-lt<40)return;lt=n;snd(d===-1||d===11?'end':'det')},{passive:true})}
// 칼리 목소리: 글자 수만큼 짧은 '삐빅'. 놀라면 높게, 졸리면 낮고 느리게, ♪ 이면 노래하듯
function karVoice(t,soft){if(!SND||!introDone||(typeof WP!=='undefined'&&WP.on)||document.body.classList.contains('lab-on'))return;t=String(t||'');const s=t.replace(/\s|[.,…~!?]/g,'');if(!s)return;
 const sleepy=/z|Z|졸|잘/.test(t),wow=/[!]|앗|우왓|냐/.test(t),sing=/[♪♫]/.test(t),n=Math.min(sleepy?3:9,Math.max(1,Math.ceil(s.length/(sleepy?2:1.6)))),base=(sleepy?330:wow?820:620)*(soft?.94:1),sp=sleepy?.2:.075,g=soft?.05:.075;
 const sc=[0,2,4,7,9,12];for(let i=0;i<n;i++){const f=sing?base*Math.pow(2,sc[i%sc.length]/12):base*(1+(Math.random()-.5)*.35)*(wow&&i===n-1?1.25:1);snd({v:{f,f2:f*(sleepy?.8:1.08),d:sleepy?.16:.055,g,ty:'square',at:i*sp}})}}
document.addEventListener('pointerup',e=>{const b=e.target.closest&&e.target.closest('button,.cell');if(!b||b.id==='go'||b.closest('.vseg')||b.classList.contains('fx'))return;snd('up')},{passive:true});

// ---------- 탭 ----------
const TN={listen:['LISTEN.EXE','듣기'],make:['MAKE.EXE','만들기'],play:['PLAY.EXE','연주하기'],edit:['EDIT.EXE','편집']};let vt='listen',vs='beat';
function moveInd(seg){const on=seg.querySelector('button.on'),ind=seg.querySelector('.ind');if(!on||!on.offsetWidth)return;ind.style.left=on.offsetLeft+'px';ind.style.width=on.offsetWidth+'px'}
function vTab(t,quiet){if(t!==vt&&!quiet)snd('tab');vt=t;['vSeg1','vSeg2'].forEach(id=>{const sg=$v(id);sg.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));const ind=sg.querySelector('.ind');ind.classList.add('squish');setTimeout(()=>ind.classList.remove('squish'),260);moveInd(sg)});
 $v('vPt').textContent=TN[t][0];$v('vPt2').textContent=TN[t][1];$v('vGb').textContent=TN[t][0];$v('vGt').textContent=TN[t][1]+' ▾';$v('vSub').hidden=t!=='make';
 showTab(t==='listen'?'quick':t==='play'?'play':t==='edit'?'edit':vs);document.body.classList.toggle('ed-on',t==='edit');if(t==='edit'&&window.edShow)setTimeout(edShow,0);setTimeout(()=>{moveInd($v('vSeg1'));moveInd($v('vSeg2'))},60);setTimeout(()=>{moveInd($v('vSeg1'));moveInd($v('vSeg2'))},520);$v('vPanel').classList.remove('min');vb.scrollTop=0}
function vSubTab(s2){vs=s2;$v('vSub').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.s===s2));showTab(s2);vb.scrollTop=0;snd('tab')}
['vSeg1','vSeg2'].forEach(id=>$v(id).addEventListener('click',e=>{const b=e.target.closest('button');if(b)vTab(b.dataset.t)}));
$v('vSub').addEventListener('click',e=>{const b=e.target.closest('button');if(b)vSubTab(b.dataset.s)});
$v('vGrip').addEventListener('click',()=>$v('vPanel').classList.toggle('min'));
addEventListener('resize',()=>{moveInd($v('vSeg1'));moveInd($v('vSeg2'))});
{let t0b='quick';try{t0b=localStorage.getItem('meltdown-tab')||'quick'}catch(e){}if(['beat','formula','sound','filter','meter'].includes(t0b)){vs=t0b;$v('vSub').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.s===vs));vTab('make',1)}else if(t0b==='edit')vTab('edit',1);else vTab(t0b==='play'?'play':'listen',1)}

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
