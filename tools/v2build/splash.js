// ---------- 시작 로고: 칼리 & 엘리 공방 → 시스템 불러오기 → 전원 화면 ----------
(function(){
 const intro=document.getElementById('intro');
 const pw=document.getElementById('pwr');if(pw&&!pw.querySelector('.pres'))pw.insertAdjacentHTML('beforeend','<div class="pres">PRESENTED BY KARLY &amp; ELLI WORKSHOP</div>');
 // 시작 주의 화면(광과민성 등): 게임을 켜자마자, 도시·섬광이 보이기 전에 먼저 띄움
 const whenReady=f=>{if(document.body.classList.contains('md-ready'))return f();const mo=new MutationObserver(()=>{if(document.body.classList.contains('md-ready')){mo.disconnect();f()}});mo.observe(document.body,{attributes:true,attributeFilter:['class']})};
 if(WP.on)return;if(!intro||introDone){whenReady(()=>mdWarn(()=>{},1));return}
 const again=LS.get('splash')==='1';LS.set('splash','1');
 // ── 로고 효과음: 브라우저가 클릭 전 소리를 허락할 때만 (설치한 PC 앱 등). 아니면 조용히.
 const mkSX=(gest)=>{let ac;try{if(LS.get('snd')==='0'||VOL.intro<=0)return null;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return null}
  if(ac.state!=='running'){if(gest){try{ac.resume()}catch(e){}}else{try{ac.close()}catch(e){}return null}}
  const out=ac.createGain();out.gain.value=.55*Math.min(1.5,VOL.intro);const cp=ac.createDynamicsCompressor();cp.threshold.value=-14;out.connect(cp);cp.connect(ac.destination);
  const NB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),nd=NB.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  const T0=()=>ac.currentTime;
  function env(g,t,a,h,r,v){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,t+a+h);g.gain.exponentialRampToValueAtTime(.0001,t+a+h+r)}
  function tone({f=440,f2,type='sine',a=.005,h=0,r=.15,v=.3,at=0,dest=out,q}){const t=T0()+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+a+h+r);env(g,t,a,h,r,v);o.connect(g);g.connect(dest);o.start(t);o.stop(t+a+h+r+.05);return o}
  function noise({a=.005,h=0,r=.1,v=.3,at=0,bp,q=1,bp2,lp,dest=out}){const t=T0()+at,n=ac.createBufferSource();n.buffer=NB;n.loop=true;let node=n;if(bp){const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(bp,t);if(bp2)f.frequency.exponentialRampToValueAtTime(bp2,t+a+h+r);f.Q.value=q;node.connect(f);node=f}if(lp){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;node.connect(f);node=f}
   const g=ac.createGain();env(g,t,a,h,r,v);node.connect(g);g.connect(dest);n.start(t,Math.random()*.5);n.stop(t+a+h+r+.05);return g}
  let stat=null,amb=[];
  // 필터 체인 소음: [{t:'bandpass',f,f2,q}] 순서대로
  function fnoise({chain=[],a=.005,h=0,r=.1,v=.3,at=0,dest=out,curve}){const t=T0()+at,n=ac.createBufferSource();n.buffer=NB;n.loop=true;let node=n;const d=a+h+r;
   for(const c of chain){const f=ac.createBiquadFilter();f.type=c.t;f.frequency.setValueAtTime(c.f,t);if(c.f2)f.frequency.exponentialRampToValueAtTime(c.f2,t+d);f.Q.value=c.q||.7;node.connect(f);node=f}
   const g=ac.createGain();if(curve){g.gain.setValueAtTime(0,t);g.gain.setValueCurveAtTime(curve.map(x=>x*v),t,d)}else env(g,t,a,h,r,v);node.connect(g);g.connect(dest);n.start(t,Math.random()*.8);n.stop(t+d+.05);return g}
  // 오르골 음: 기음 + 빨리 사라지는 배음
  function mbox(f,at,v){tone({f,a:.002,r:1.6,v,at});tone({f:f*2.005,a:.002,r:.5,v:v*.35,at});tone({f:f*3.01,a:.001,r:.18,v:v*.18,at});tone({f:f*5.4,a:.001,r:.05,v:v*.1,at})}
  function hold(node,g){amb.push({node,g})}
  return{
   // 방 공기: 낮은 실내 웅웅거림 + 먼 도시
   room(){const t=T0(),g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+1.2);g.connect(out);
    const n=ac.createBufferSource();n.buffer=NB;n.loop=true;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=260;const ng=ac.createGain();ng.gain.value=.08;n.connect(lp);lp.connect(ng);ng.connect(g);n.start(t);
    const n2=ac.createBufferSource();n2.buffer=NB;n2.loop=true;const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=900;bp.Q.value=.4;const g2=ac.createGain();g2.gain.value=.008;n2.connect(bp);bp.connect(g2);g2.connect(g);n2.start(t,.3);
    hold([n,n2],g)},
   // 스위치 딸깍 (작은 것은 깜빡임)
   sw(soft){const v=(soft?.6:1)*1.5;fnoise({chain:[{t:'bandpass',f:3800,q:2.2}],a:.0005,r:.012,v:.45*v});tone({f:1350,type:'triangle',a:.0005,r:.03,v:.1*v});fnoise({chain:[{t:'bandpass',f:420,q:3}],a:.001,r:.045,v:.28*v,at:.004})},
   // 작업등 켜짐: 딸깍 + 전구 '팅' + 은은한 웅 + 따뜻한 화음 패드
   lampOn(){this.sw();tone({f:5200,a:.001,r:.35,v:.012,at:.03});const t=T0(),g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+2.4);g.connect(out);const os=[];
    [[120,.012,'sine'],[240,.005,'sine'],[360,.002,'sine']].forEach(([f,v,ty])=>{const o=ac.createOscillator(),gg=ac.createGain();o.type=ty;o.frequency.value=f;gg.gain.value=v;o.connect(gg);gg.connect(g);o.start(t);os.push(o)});
    const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1100;lp.connect(g);[174.6,220,261.6,329.6].forEach((f,i)=>[-4,4].forEach(dt=>{const o=ac.createOscillator(),gg=ac.createGain();o.type='triangle';o.frequency.value=f;o.detune.value=dt;gg.gain.value=.0055;o.connect(gg);gg.connect(lp);o.start(t+i*.12);os.push(o)}));
    hold(os,g)},
   // 종이가 나무 책상을 스침 (빠르게 시작해 천천히 멈춤)
   slide(d){d=d||1.9;const N=48,c=[...Array(N)].map((_,i)=>{const p=i/(N-1);return Math.min(1,p*14)*Math.pow(1-p,1.6)*(.8+Math.random()*.4)});
    fnoise({chain:[{t:'bandpass',f:2600,f2:900,q:.8}],a:0,r:d,v:.34,curve:c});fnoise({chain:[{t:'highpass',f:5200}],a:0,r:d,v:.1,curve:c});fnoise({chain:[{t:'lowpass',f:300}],a:0,r:d,v:.2,curve:c})},
   tap(){fnoise({chain:[{t:'lowpass',f:700}],a:.002,r:.06,v:.45});fnoise({chain:[{t:'bandpass',f:2400,q:1}],a:.001,r:.03,v:.2})},
   // 종이 펼침: 바스락 알갱이 + 공기 + 툭 내려앉음
   unfold(){for(let i=0;i<18;i++){const p=Math.random();fnoise({chain:[{t:'bandpass',f:2000+Math.random()*4500,q:4+Math.random()*5}],a:.001,r:.008+Math.random()*.02,v:(.3+Math.random()*.45)*Math.sin(Math.PI*(.15+p*.8)),at:.05+p*.8})}
    fnoise({chain:[{t:'bandpass',f:900,f2:380,q:.6}],a:.25,r:.55,v:.22});fnoise({chain:[{t:'lowpass',f:500}],a:.002,r:.07,v:.4,at:.86})},
   // 들어 올릴 때 잉크가 '쩍'
   peel(){fnoise({chain:[{t:'bandpass',f:900,f2:3200,q:3}],a:.015,r:.11,v:.6});tone({f:520,f2:1500,a:.002,r:.06,v:.1,at:.06})},
   // 공방 시그니처 멜로디 (오르골)
   motif(){[[659.3,0],[830.6,.16],[987.8,.32],[1318.5,.56],[1244.5,.78],[987.8,.94]].forEach(([f,d])=>mbox(f,d,.12));mbox(1661.2,1.18,.085);mbox(659.3*2,1.18,.07)},
   // 작업등 꺼짐: 딸깍 + 웅·패드·방 공기 잦아듦
   lampOff(){this.sw();this.roomOff(.9)},
   rainIn(){if(this._rain||!window.MD_RAIN)return;this._rain=1;const bin=atob(window.MD_RAIN),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
    ac.decodeAudioData(u.buffer,b=>{const t=T0(),s=ac.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=.1;s.loopEnd=b.duration-.1;const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=1100;const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.32*Math.min(1.5,(typeof VOL!=='undefined'?VOL.fx:1)),t+1.2);s.connect(l);l.connect(g);g.connect(out);s.start(t,Math.random()*15);this._rainG=g},()=>{})},
   roomOff(s){const t=T0();amb.forEach(({node,g})=>{try{g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+(s||.3));(Array.isArray(node)?node:[node]).forEach(o=>o.stop(t+(s||.3)+.05))}catch(e){}});amb=[]},
   on(){tone({f:38,f2:55,type:'sawtooth',a:.25,h:.5,r:1.2,v:.22});tone({f:7800,type:'sine',a:.3,h:.6,r:.9,v:.025});noise({bp:2400,q:.7,a:.002,r:.12,v:.35});tone({f:110,f2:55,type:'triangle',a:.002,r:.18,v:.35})},
   tick(){fnoise({chain:[{t:'bandpass',f:1700+Math.random()*300,q:1.1}],a:.001,r:.022,v:.2});tone({f:100,f2:48,a:.002,r:.1,v:.3});tone({f:56,a:.002,r:.07,v:.16})},
   chime(){tone({f:659.3,a:.01,h:.05,r:1.1,v:.12});tone({f:987.8,a:.01,h:.05,r:1.3,v:.1,at:.14});tone({f:1318.5,a:.01,r:1.2,v:.04,at:.14})},
   fall(d){tone({f:1400,f2:520,type:'sine',a:.02,h:d*.7,r:d*.3,v:.05})},
   land(){tone({f:520,f2:180,a:.002,r:.16,v:.28});noise({lp:500,a:.002,r:.08,v:.25})},
   off(){noise({bp:3000,q:.6,a:.002,r:.05,v:.3});tone({f:2400,f2:90,type:'sawtooth',a:.003,r:.3,v:.08});tone({f:70,f2:40,type:'sine',a:.002,r:.25,v:.3})},
   beep(bad){bad?tone({f:220,type:'square',a:.002,h:.06,r:.05,v:.09}):tone({f:1320,type:'square',a:.002,h:.025,r:.03,v:.05})},
   ready(){tone({f:880,a:.005,h:.04,r:.25,v:.07});tone({f:1760,a:.005,r:.3,v:.04,at:.06})},
   whoosh(up){noise({bp:up?600:1800,bp2:up?2400:300,q:.8,a:up?.05:.3,r:up?.35:.12,v:.42})},
   slam(){tone({f:110,f2:40,a:.002,r:.45,v:.6});fnoise({chain:[{t:'highpass',f:3000}],a:.0005,r:.012,v:.35});fnoise({chain:[{t:'bandpass',f:760,q:6}],a:.001,r:.1,v:.5});fnoise({chain:[{t:'bandpass',f:2200,q:1.2}],a:.001,r:.045,v:.22});fnoise({chain:[{t:'lowpass',f:500}],a:.002,r:.2,v:.35});tone({f:180,f2:120,type:'triangle',a:.002,r:.1,v:.16,at:.02});
    for(let i=0;i<6;i++){const at=.05+Math.random()*.32;[3150,4210,5480].forEach((f,j)=>tone({f:f*(.97+Math.random()*.06),a:.001,r:.25+Math.random()*.2,v:.012/(j+1),at}))}
    for(let i=0;i<7;i++)fnoise({chain:[{t:'bandpass',f:1800+Math.random()*1800,q:6}],a:.001,r:.018,v:.06+Math.random()*.05,at:.03+Math.random()*.25})},
   pop(hi){fnoise({chain:[{t:'bandpass',f:hi?2000:1700,q:1.1}],a:.001,r:.026,v:.26});tone({f:hi?100:88,f2:38,a:.002,r:.16,v:.42});tone({f:52,a:.002,r:.12,v:.24});fnoise({chain:[{t:'lowpass',f:600}],a:.002,r:.06,v:.2,at:.008});fnoise({chain:[{t:'bandpass',f:1900,q:1.2}],a:.001,r:.02,v:.16,at:.06});tone({f:hi?98:86,f2:42,a:.002,r:.12,v:.26,at:.06});tone({f:hi?659.3:493.9,a:.004,r:.25,v:.03,at:.07})},
   sparkle(){[0,.09,.18,.27].forEach((d,i)=>tone({f:[2093,2637,3136,4186][i],a:.004,r:.6,v:.045,at:d}))},
   squeak(){tone({f:900,f2:1700,type:'square',a:.002,r:.09,v:.06});tone({f:1700,f2:1100,type:'square',a:.002,r:.08,v:.05,at:.09})},
   outro(){noise({bp:900,bp2:300,q:.7,a:.05,r:.4,v:.12})},
   static(dur){const g=noise({bp:1800,q:.4,a:dur*.85,h:0,r:.05,v:.22});stat=g},
   blip(){fnoise({chain:[{t:'bandpass',f:1600,q:1.1}],a:.001,r:.026,v:.22});tone({f:90,f2:40,a:.002,r:.14,v:.36});tone({f:52,a:.002,r:.1,v:.2});tone({f:440,f2:660,a:.004,r:.1,v:.03,at:.03})},
   rumble(d){tone({f:46,type:'sawtooth',a:.05,h:d,r:.2,v:.12});noise({lp:220,a:.05,h:d,r:.2,v:.18})},
   zap(){for(let i=0;i<6;i++)noise({bp:3000+Math.random()*3000,q:3,a:.001,r:.03,v:.3,at:i*.035});tone({f:120,type:'square',a:.002,h:.18,r:.06,v:.12});tone({f:3000,f2:600,type:'sawtooth',a:.002,r:.22,v:.06})},
   boing(){tone({f:260,f2:720,type:'sine',a:.005,r:.22,v:.16})},
   thud(big){const p=big?1:.8+Math.random()*.6;tone({f:(big?150:260)*p,f2:(big?45:90)*p,a:.002,r:big?.35:.12,v:big?.42:.16});noise({lp:big?700:1400,a:.002,r:big?.18:.06,v:big?.35:.12})},
   step(){tone({f:900+Math.random()*200,type:'triangle',a:.001,r:.02,v:.04})},
   cut(){noise({bp:4000,q:.5,a:.001,r:.03,v:.4});tone({f:1800,f2:60,type:'sawtooth',a:.002,r:.35,v:.1});if(stat){try{stat.gain.cancelScheduledValues(T0());stat.gain.setValueAtTime(0,T0())}catch(e){}}},
   resume(){try{if(ac.state!=='running')ac.resume()}catch(e){}},
   close(ms){this.roomOff(.4);try{if(this._rainG){const t=T0();this._rainG.gain.setTargetAtTime(0,t,.35)}}catch(e){}setTimeout(()=>{try{ac.close()}catch(e){}},ms||1500)}}};
 let SX=mkSX(false);
 const sx=(k,...a)=>{if(SX)try{SX[k](...a)}catch(e){}};
 // ── 칼리&엘리 공방 시그니처: 책상 위 · 종이가 대각선으로 펼쳐짐 · 도장 쾅 (도장 안에 칼리와 엘리)
 const sp=document.createElement('div');sp.id='mdSplash';sp.className='wd';
 const PENCIL=(c,e)=>`<g><rect x="-7" y="0" width="14" height="150" rx="2" fill="${c}"/><rect x="-7" y="0" width="5" height="150" fill="rgba(255,255,255,.25)"/><polygon points="-7,150 7,150 0,176" fill="#f3d2a2"/><polygon points="-2.5,165 2.5,165 0,176" fill="#3a2a2a"/><rect x="-7" y="-14" width="14" height="10" fill="#cfd4da"/><rect x="-7" y="-26" width="14" height="13" rx="4" fill="${e}"/></g>`;
 sp.innerHTML=`<svg width="0" height="0" style="position:absolute"><filter id="wsInk"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter></svg>
  <div class="wd-world"><div class="wd-desk"></div>
  <svg class="wd-it wd-cup" viewBox="0 0 260 300"><g transform="translate(70,40) rotate(-14)">${PENCIL('#ffcb3d','#ff8fa3')}</g><g transform="translate(118,22) rotate(4)"><rect x="-6" y="0" width="12" height="160" rx="3" fill="#4f7cff"/><rect x="-6" y="0" width="4" height="160" fill="rgba(255,255,255,.3)"/><rect x="-7" y="-30" width="14" height="34" rx="5" fill="#2c4fc9"/><rect x="5" y="-26" width="4" height="40" rx="2" fill="#cfd8ff"/></g><g transform="translate(160,44) rotate(18)"><rect x="-9" y="-30" width="18" height="190" rx="5" fill="#7ee0a8"/><rect x="-9" y="-30" width="18" height="34" rx="5" fill="#3fb37a"/></g><g transform="translate(96,60) rotate(-4)">${PENCIL('#ff8a5c','#ffd1dc')}</g>
   <ellipse cx="128" cy="150" rx="92" ry="26" fill="#5fc4c8"/><path d="M36 150 L48 268 Q128 296 208 268 L220 150 Z" fill="#6fd3d6"/><path d="M36 150 L48 268 Q60 274 72 277 L62 150Z" fill="rgba(255,255,255,.22)"/><ellipse cx="128" cy="150" rx="92" ry="26" fill="none" stroke="#3aa3a8" stroke-width="5"/><ellipse cx="128" cy="152" rx="80" ry="19" fill="#2f8f93"/><path d="M110 200 q18 -16 36 0 q-18 22 -36 0z" fill="#fff" opacity=".7"/></svg>
  <svg class="wd-it wd-mug" viewBox="0 -70 240 290"><ellipse cx="112" cy="200" rx="86" ry="14" fill="rgba(80,40,20,.18)"/><path d="M190 90 q48 4 44 46 q-4 38 -48 34" fill="none" stroke="#ff9db0" stroke-width="16"/><rect x="34" y="40" width="160" height="150" rx="24" fill="#ffb3c1"/><ellipse cx="114" cy="44" rx="80" ry="22" fill="#ff9db0"/><ellipse cx="114" cy="46" rx="68" ry="16" fill="#7a4a32"/><ellipse cx="100" cy="42" rx="20" ry="5" fill="#a0694a"/><g class="wd-steam" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"><path d="M84 30 q-12 -20 0 -40 t0 -40"/><path d="M114 26 q12 -22 0 -44 t0 -44"/><path d="M142 32 q-10 -18 0 -36 t0 -36"/></g><path d="M90 110 q12 -14 24 0 q12 -14 24 0 q0 18 -24 32 q-24 -14 -24 -32z" fill="#fff" opacity=".85"/></svg>
  <svg class="wd-it wd-note" viewBox="0 0 220 220"><g transform="rotate(8 110 110)"><rect x="24" y="30" width="170" height="164" fill="rgba(80,40,20,.15)"/><rect x="18" y="22" width="170" height="164" fill="#fff07a"/><path d="M18 22 h170 v26 h-170z" fill="#ffe34a"/><g fill="#ffb52e" transform="translate(70,82) scale(1.3)"><ellipse cx="20" cy="26" rx="9" ry="7.5"/><circle cx="10" cy="15" r="3.8"/><circle cx="16.5" cy="9.5" r="3.8"/><circle cx="23.5" cy="9.5" r="3.8"/><circle cx="30" cy="15" r="3.8"/></g><path d="M44 158 q30 -12 60 0 t60 0" stroke="#e0a400" stroke-width="5" fill="none" stroke-linecap="round"/></g></svg>
  <svg class="wd-it wd-pen" viewBox="0 0 420 120"><g transform="rotate(-16 210 60)"><rect x="40" y="48" width="300" height="20" rx="4" fill="#ffd04a"/><rect x="40" y="48" width="300" height="7" fill="rgba(255,255,255,.3)"/><polygon points="340,48 340,68 378,58" fill="#f3d2a2"/><polygon points="366,54 366,62 378,58" fill="#3a2a2a"/><rect x="20" y="48" width="22" height="20" fill="#cfd4da"/><rect x="2" y="48" width="20" height="20" rx="6" fill="#ff8fa3"/></g></svg>
  <svg class="wd-it wd-clip" viewBox="0 0 200 120"><path d="M30 70 h110 a22 22 0 0 0 0 -44 h-100 a14 14 0 0 0 0 28 h90" fill="none" stroke="#b9c4d0" stroke-width="7" stroke-linecap="round"/><g transform="translate(110,70) rotate(24)"><rect x="0" y="0" width="70" height="34" rx="6" fill="#ff9db0"/><rect x="0" y="0" width="28" height="34" rx="6" fill="#7ab8ff"/></g></svg>
  <div class="sp-scr"><div class="sp-logo wd-paper"><div class="wd-sheet"></div><div class="wd-flap"></div><div class="wd-sshadow"></div>
   <div class="ws-mark wd-mark"><div class="ws-seal wd-seal"><div class="wd-chars"><canvas class="wd-ik" width="16" height="18"></canvas><b class="wd-hrt">♥</b><canvas class="wd-ie" width="16" height="18"></canvas></div>
    <div class="sp-l1 wd-t1"><span>Karly</span><span class="sp-amp">&amp;</span><span>Elli</span></div><div class="sp-l1 wd-t2"><span>WORKSHOP</span></div></div><div class="ws-ink"></div><div class="wd-wet"></div></div>
   <div class="ws-stamp st3"></div>
   <canvas class="sp-kar" width="16" height="18"></canvas><canvas class="ws-elli" width="16" height="18"></canvas></div>
  <div class="sp-load"><div class="sp-lt">LOADING SYSTEM FILES</div><div class="sp-bar"><i></i></div><div class="sp-ls"></div></div></div></div><div class="wd-glow"></div><div class="wd-warm"></div><div class="wd-dark"></div><canvas class="wd-dust"></canvas><div class="wd-vig"></div><div class="wd-black"></div>`;
 document.body.appendChild(sp);
 const scr=sp.querySelector('.sp-scr'),paper=sp.querySelector('.wd-paper'),mark=sp.querySelector('.wd-mark'),seal=sp.querySelector('.wd-seal'),ink=sp.querySelector('.ws-ink'),stamp=sp.querySelector('.ws-stamp');
 const kar=sp.querySelector('.sp-kar'),elli=sp.querySelector('.ws-elli'),ik=sp.querySelector('.wd-ik'),ie=sp.querySelector('.wd-ie'),bar=sp.querySelector('.sp-bar i'),ls=sp.querySelector('.sp-ls');
 const T=[],at=(s,f)=>T.push(setTimeout(f,s*1000));let done=false;
 const KC=[255,128,160],EC=[255,196,70];
 const kpaint=fr=>{try{karPaint(kar,fr,false,KC)}catch(e){}},epaint=fr=>{try{karPaint(elli,fr,false,EC,ELLI)}catch(e){}};
 // 도장 잉크로 찍힌 캐릭터: 어두운 부분은 진하게, 밝은 부분은 비움
 function inkPaint(cv,SP,fr){const g=cv.getContext('2d'),R=SP.fr[fr]||SP.fr.stand;g.clearRect(0,0,16,18);for(let y=0;y<SP.h;y++)for(let x=0;x<SP.w;x++){const v=SP.lv[R[y][x]];if(v==null)continue;const a=v<.35?1:v<.8?.55:v<.97?.2:0;if(a){g.fillStyle=`rgba(255,93,122,${a})`;g.fillRect(x,y,1,1)}}}
 inkPaint(ik,KAR,'happy');inkPaint(ie,ELLI,'wink');
 const wait=ms=>new Promise(r=>T.push(setTimeout(r,ms)));
 const tween=(ms,fn,ease)=>new Promise(res=>{const t0=performance.now();(function f(){if(done)return res();const p=Math.min(1,(performance.now()-t0)/ms);fn(ease?ease(p):p,p);if(p<1)requestAnimationFrame(f);else res()})()});
 const EZ={out:p=>1-Math.pow(1-p,3),in:p=>p*p,io:p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,back:p=>{const c=1.5;return 1+(c+1)*Math.pow(p-1,3)+c*Math.pow(p-1,2)}};
 // ── 3D 도장: 고무판 · 나무 받침 · 네모 손잡이 · 동그란 머리 (종이 면 기준 위로 = +Z)
 function box(par,x,y,z,w,d,h,c){const F=(cls,css,tf)=>{const f=document.createElement('div');f.className='sf '+cls;f.style.cssText=css+`;transform:${tf}`;par.appendChild(f)};
  F('top',`left:${x}px;top:${y}px;width:${w}px;height:${d}px;background:${c.top}`,`translateZ(${z+h}px)`);
  F('front',`left:${x}px;top:${y+d}px;width:${w}px;height:${h}px;background:${c.front};transform-origin:50% 0`,`translateZ(${z}px) rotateX(90deg)`);
  F('back',`left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${c.side};transform-origin:50% 0`,`translateZ(${z}px) rotateX(90deg)`);
  F('left',`left:${x-h}px;top:${y}px;width:${h}px;height:${d}px;background:${c.side};transform-origin:100% 50%`,`translateZ(${z}px) rotateY(90deg)`);
  F('right',`left:${x+w}px;top:${y}px;width:${h}px;height:${d}px;background:${c.side};transform-origin:0 50%`,`translateZ(${z}px) rotateY(-90deg)`)}
 function buildStamp(W,D){stamp.innerHTML='';const rub=8,wood=Math.max(22,Math.min(40,D*.22)),nw=Math.max(30,Math.min(56,W*.15)),nh=Math.max(90,Math.min(170,D*1.15)),kd=Math.max(62,Math.min(130,W*.32));
  const wd={top:'linear-gradient(135deg,#f6cf9c,#e3ab6f 55%,#d49a5e)',front:'linear-gradient(#d39858,#b37638)',side:'linear-gradient(90deg,#b77a3e,#9a612c)'};
  box(stamp,0,0,0,W,D,rub,{top:'#ff5d7a',front:'linear-gradient(#ff6f8a,#d93c5c)',side:'#c8344f'});
  box(stamp,0,0,rub,W,D,wood,wd);
  // 받침 윗면 장식 띠 (분홍 라벨)
  const lab=document.createElement('div');lab.className='sf lab';lab.style.cssText=`left:${W*.08}px;top:${D*.62}px;width:${W*.84}px;height:${Math.max(10,D*.12)}px;transform:translateZ(${rub+wood+.5}px)`;stamp.appendChild(lab);
  box(stamp,W/2-nw/2,D/2-nw/2,rub+wood,nw,nw,nh,{top:'#e8b47a',front:'linear-gradient(90deg,#c48444,#f0c48e 45%,#b97a3e)',side:'linear-gradient(90deg,#a86c34,#8c5428)'});
  const kn=document.createElement('div');kn.className='sf knob';kn.style.cssText=`left:${W/2-kd/2}px;top:${D/2-kd/2}px;width:${kd}px;height:${kd}px;transform-origin:50% 50%;transform:translateZ(${rub+wood+nh+kd*.32}px) rotateX(var(--brx,-30deg))`;stamp.appendChild(kn);
  return rub+wood+nh+kd}
 function splat(){for(let i=0;i<22;i++){const d=document.createElement('i');const a=Math.random()*6.28,r=.55+Math.random()*.6,sz=3+Math.random()*9;d.style.cssText=`left:${50+Math.cos(a)*r*50}%;top:${50+Math.sin(a)*r*62}%;width:${sz}px;height:${sz}px`;ink.appendChild(d)}}
 // ── 카메라: 월드 전체를 JS로 움직임 (세운 물건은 카메라 각도를 따라 항상 똑바로)
 const world=sp.querySelector('.wd-world'),CAM={rx:52,rz:7,tx:0,ty:60,tz:-300,sh:0};
 function camApply(){const j=CAM.sh>0?CAM.sh:0,jx=(Math.random()-.5)*j,jy=(Math.random()-.5)*j;world.style.transform=`translate3d(${CAM.tx+jx}px,${CAM.ty+jy}px,${CAM.tz}px) rotateX(${CAM.rx}deg) rotateZ(${CAM.rz}deg)`;sp.style.setProperty('--brx',(-CAM.rx)+'deg')}
 function cam(to,ms,ease){const fr={...CAM};return tween(ms,e=>{for(const k in to)CAM[k]=fr[k]+(to[k]-fr[k])*e;camApply()},ease||EZ.io)}
 function shake(px,ms){const t0=performance.now();(function f(){const p=(performance.now()-t0)/ms;CAM.sh=p<1?px*(1-p)*(1-p):0;camApply();if(p<1&&!done)requestAnimationFrame(f)})()}
 camApply();
 // ── 먼지: 조명 아래에서만 보이는 떠다니는 입자
 const dust=sp.querySelector('.wd-dust'),dg=dust.getContext('2d');let dustOn=0;
 (function(){const dpr=Math.min(2,devicePixelRatio||1);dust.width=innerWidth*dpr;dust.height=innerHeight*dpr;dg.scale(dpr,dpr);
  const P=[...Array(70)].map(()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:.6+Math.random()*2.2,vx:(Math.random()-.5)*8,vy:-3-Math.random()*8,ph:Math.random()*6.28}));let lt=performance.now();
  (function f(){if(done)return;const now=performance.now(),dt=Math.min(.05,(now-lt)/1000);lt=now;dg.clearRect(0,0,innerWidth,innerHeight);const cx=innerWidth*.5,cy=innerHeight*.42,R=Math.max(innerWidth,innerHeight)*.55;
   if(dustOn>0)for(const p of P){p.x+=p.vx*dt+Math.sin(now/1300+p.ph)*.15;p.y+=p.vy*dt;if(p.y<-10){p.y=innerHeight+10;p.x=Math.random()*innerWidth}const d=Math.hypot(p.x-cx,p.y-cy)/R,a=Math.max(0,1-d)*dustOn*(.35+.35*Math.sin(now/700+p.ph));
    if(a>.01){dg.fillStyle=`rgba(255,238,200,${a.toFixed(3)})`;dg.beginPath();dg.arc(p.x,p.y,p.r,0,6.283);dg.fill()}}
   requestAnimationFrame(f)})()})();
 // ── 도장: JS로 3D 위치를 직접 움직임 (그림자는 높이에 따라 크기·흐림·진하기)
 const SS={dx:0,dy:0,z:1400,rz:0,rx:0,sq:1};let ssh=null;
 function stApply(){stamp.style.transform=`translate3d(${SS.dx}px,${SS.dy}px,${SS.z}px) rotateZ(${SS.rz}deg) rotateX(${SS.rx}deg) scale3d(${2-SS.sq>1?1:1},1,${SS.sq})`;
  if(ssh){const h=Math.max(0,SS.z),k_=Math.min(1,h/700);ssh.style.transform=`translate(${SS.dx*.9}px,${SS.dy*.9+h*.08}px) scale(${1+k_*.9})`;ssh.style.filter=`blur(${4+k_*30}px)`;ssh.style.opacity=(.78*(1-k_*.85)).toFixed(3)}}
 function st(to,ms,ease){const fr={...SS};return tween(ms,e=>{for(const k in to)SS[k]=fr[k]+(to[k]-fr[k])*e;stApply()},ease)}
 function puff(){const P_=sp.querySelector('.wd-mark');for(let i=0;i<16;i++){const d=document.createElement('i');d.className='wd-puff';const a=Math.random()*6.28;d.style.left=(50+Math.cos(a)*48)+'%';d.style.top=(50+Math.sin(a)*52)+'%';d.style.setProperty('--dx',Math.cos(a)*(30+Math.random()*50)+'px');d.style.setProperty('--dy',Math.sin(a)*(20+Math.random()*40)+'px');P_.appendChild(d);T.push(setTimeout(()=>d.remove(),900))}}
 async function wsIntro(k,bad){const K=x=>x*k;
  // 1) 어둠 → 작업등 딸깍, 깜빡이며 켜짐 · 먼지
  sp.classList.add('on');await wait(K(350));sx('tick');sp.classList.add('l1');await wait(90);sp.classList.remove('l1');await wait(K(140));sx('tick');sp.classList.add('l1');await wait(60);sp.classList.remove('l1');await wait(K(110));
  sx('chime');sp.classList.add('lamp');dustOn=0;tween(K(1400),e=>dustOn=e);
  // 2) 카메라가 천천히 내려앉으며 책상을 훑음 · 물건들이 하나씩 · 머그 김
  [...sp.querySelectorAll('.wd-it')].forEach((el,i)=>T.push(setTimeout(()=>{el.classList.add('in');sx('tick')},K(260+i*170))));
  await cam({rx:38,rz:2.5,ty:20,tz:-120},K(1900),EZ.out);
  // 3) 종이가 공중에서 하늘하늘 내려와 착지 → 펼쳐짐
  const paperIn=paper.animate([{transform:'translate3d(30vw,-40vh,520px) rotate(-48deg) rotateX(30deg) rotateY(-20deg)',opacity:0},{offset:.25,opacity:1},{transform:'translate3d(14vw,-14vh,300px) rotate(-22deg) rotateX(-18deg) rotateY(14deg)',offset:.45},{transform:'translate3d(4vw,-3vh,90px) rotate(-11deg) rotateX(10deg) rotateY(-8deg)',offset:.75},{transform:'translate3d(0,0,0) rotate(-7deg) rotateX(0) rotateY(0)',opacity:1}],{duration:K(1500),easing:'cubic-bezier(.3,.6,.35,1)',fill:'forwards'});
  sx('whoosh');cam({rx:34,rz:1,ty:10,tz:-50},K(1500),EZ.io);await paperIn.finished.catch(()=>{});paper.style.transform='translate3d(0,0,0) rotate(-7deg)';paper.style.opacity='1';paperIn.cancel();paper.classList.add('slide');sx('thud');
  sx('whoosh',1);paper.classList.add('unfold');await wait(K(820));
  // 4) 도장: 오른쪽 위 높은 곳에서 호를 그리며 낙관 위로 → 준비 동작 → 쾅
  const sw=seal.offsetWidth,sh=seal.offsetHeight,SW=sw+24,SD=sh+20;stamp.style.width=SW+'px';stamp.style.height=SD+'px';
  stamp.style.left=(seal.offsetLeft+mark.offsetLeft-12)+'px';stamp.style.top=(mark.offsetTop+seal.offsetTop-10)+'px';buildStamp(SW,SD);
  ssh=sp.querySelector('.wd-sshadow');ssh.style.left=(mark.offsetLeft+seal.offsetLeft-16)+'px';ssh.style.top=(mark.offsetTop+seal.offsetTop-10)+'px';ssh.style.width=(sw+32)+'px';ssh.style.height=(sh+20)+'px';
  Object.assign(SS,{dx:paper.offsetWidth*.7,dy:-paper.offsetHeight*.55,z:900,rz:14,rx:-10,sq:1});stApply();sp.classList.add('drop');
  sx('whoosh');cam({rx:32,rz:0,ty:0,tz:0},K(1300),EZ.io);
  await st({dx:0,dy:0,z:240,rz:-3,rx:4},K(900),EZ.out);
  await st({z:300,rz:0,rx:0},K(320),EZ.out);                    // 살짝 들어 올리는 준비 동작
  await st({z:0},160,EZ.in);                                      // 쾅
  sp.classList.add('slam');sx('slam');splat();puff();shake(14,420);await st({sq:.8},60);await st({sq:1},180,EZ.out);await wait(K(420));
  // 5) 도장이 천천히 들림 → 잉크가 번지며 드러나고, 젖은 광택이 마름
  sp.classList.add('lift');sx('whoosh',1);st({z:1500,dx:-paper.offsetWidth*.25,dy:-paper.offsetHeight*.6,rz:-10,rx:12},K(1300),EZ.in);
  await wait(K(260));mark.classList.add('reveal');mark.classList.add('wet');sx('chime');
  await wait(K(1100));
  // 6) 카메라가 낙관 쪽으로 밀고 들어감 · 반짝 빛줄기
  cam({rx:22,rz:-1.5,ty:-10,tz:240},K(2300),EZ.io);await wait(K(1000));sx('sparkle');sp.classList.add('glint');
  await wait(K(1500));
  if(bad){scramble();return}
  // 7) 작업등 딸깍 꺼짐 → 전원 화면
  sx('tick');sp.classList.remove('lamp');tween(400,e=>dustOn=1-e);await wait(120);sp.classList.add('lamp');await wait(70);sp.classList.remove('lamp');sp.classList.add('dim');await wait(380);
  sp.classList.add('out');sx('outro');await wait(520);(document.fonts&&document.fonts.ready||Promise.resolve()).then(()=>finish());setTimeout(finish,900)}
 // ── 멜트다운 이스터에그: 도장 속 칼리·엘리가 튀어나와 우왕좌왕 호다닥 도망
 function scramble(){sp.classList.add('gl');sx('static',3.2);const W_=innerWidth,H_=innerHeight;
  const nz=document.createElement('canvas');nz.className='sp-noise';nz.width=160;nz.height=90;sp.appendChild(nz);const nc=nz.getContext('2d');
  const dump=document.createElement('pre');dump.className='sp-dump';sp.appendChild(dump);const cols=Math.ceil(W_/7.3),rows=Math.ceil(H_/14)+2;
  const HX='0123456789ABCDEF',MSG=['!! CORE-13 MEMORY FAULT !!','KARLY.EXE · ELLI.EXE ESCAPED','!! CONTAINMENT BREACH !!','ERR 0xDEAD_BEEF','FATAL: WORKSHOP.SYS'];
  const line=n=>{let o='';while(o.length<cols){if(Math.random()<.04*n){o+=' '+MSG[Math.random()*MSG.length|0]+' '}else{o+='0x';for(let i=0;i<4;i++)o+=HX[Math.random()*16|0];o+=Math.random()<.3?'█▓▒░'[Math.random()*4|0]:' '}}return o.slice(0,cols)};
  const L=[],t0=performance.now(),END=3.0;
  (function f(){if(done)return;const e=(performance.now()-t0)/1000;if(e>END)return;const img=nc.createImageData(160,90);for(let i=0;i<img.data.length;i+=4){const v=Math.random()*255*(Math.random()<.5?1:.25);img.data[i]=v;img.data[i+1]=v*.55;img.data[i+2]=v*.5;img.data[i+3]=255}nc.putImageData(img,0,0);
   nz.style.opacity=(.05+Math.min(.3,e*.12)*Math.random()).toFixed(2);if(e>1.4){const add=Math.min(4,1+(e-1.4)*2.6|0);for(let i=0;i<add;i++)L.push(line(e*.7));while(L.length>rows)L.shift();dump.textContent=L.join('\n')}requestAnimationFrame(f)})();
  // 잉크 그림 → 살아 있는 캐릭터로 툭
  const pr=paper.getBoundingClientRect(),pos=cv=>{const r=cv.getBoundingClientRect();return[r.left-pr.left,r.top-pr.top]};
  // 회전된 종이 좌표: 캔버스 위치를 종이 안 오프셋으로
  const off=el=>{let x=0,y=0,n=el;while(n&&n!==paper){x+=n.offsetLeft;y+=n.offsetTop;n=n.offsetParent}return[x,y]};
  const [kx,ky]=off(ik),[ex,ey]=off(ie),cw=ik.offsetWidth,chh=ik.offsetHeight;
  [[kar,kx,ky,kpaint],[elli,ex,ey,epaint]].forEach(([cv,x,y,pt])=>{cv.style.width=cw+'px';cv.style.left=x+'px';cv.style.top=y+'px';cv.style.opacity=1;pt('wow')});
  ik.style.opacity=0;ie.style.opacity=0;sx('pop');sx('pop',1);
  const say=(cv,t,ms)=>{const bb=document.createElement('b');bb.className='sp-ex';bb.textContent=(window.mdTr||(x=>x))(t);paper.appendChild(bb);const iv=setInterval(()=>{bb.style.left=(parseFloat(cv.style.left)+cw*.55)+'px';bb.style.top=(parseFloat(cv.style.top)-chh*.4)+'px'},25);T.push(iv,setTimeout(()=>{clearInterval(iv);bb.remove()},ms))};
  say(kar,'!!',600);say(elli,'히익!',700);sx('squeak');
  // 각자의 경로: [x, y, 걸리는 시간ms, 점프높이] — 종이 기준 (종이가 기울어져 있어 대각선으로 달림)
  const PW=paper.offsetWidth,PH=paper.offsetHeight,base=ky,lo=PH-chh*.7;
  const R1=[[kx,ky-chh*.5,180,40],[PW*.86,base,380,0],[PW*.92,base,90,0],[PW*.18,lo,520,30],[PW*.42,ky-chh*.9,300,70],[PW*.05,base,330,0],[-W_*.6,base,520,0]];
  const R2=[[ex,ey-chh*.5,200,46],[PW*.95,lo,360,0],[PW*.08,base,600,0],[PW*.6,ey-chh*1.1,320,90],[PW*.9,lo,260,0],[PW+W_*.6,lo,520,0]];
  function run(cv,pt,route,delay){let fr=0,dir=1;const iv=setInterval(()=>pt(fr++%2?'walk1':'walk2'),55);T.push(iv);
   return (async()=>{await wait(delay);for(const [x1,y1,ms,h] of route){if(done)return;const x0=parseFloat(cv.style.left),y0=parseFloat(cv.style.top);const d=x1>=x0?1:-1;if(d!==dir){dir=d;cv.style.setProperty('--fx',d);sx('blip')}if(h)sx('boing');
     await tween(ms,(e,p)=>{cv.style.left=(x0+(x1-x0)*e)+'px';cv.style.top=(y0+(y1-y0)*e-Math.sin(p*Math.PI)*h)+'px';cv.style.setProperty('--sk',(-d*Math.min(1,Math.abs(x1-x0)/ms)*10).toFixed(1)+'deg')},EZ.io);
     // 지나간 글자 툭 튀기
     sp.querySelectorAll('.wd-t1 span,.wd-t2 span').forEach(sn=>{const r=sn.getBoundingClientRect(),c=cv.getBoundingClientRect();if(Math.abs((r.left+r.right)/2-(c.left+c.right)/2)<r.width/2+20&&Math.abs((r.top+r.bottom)/2-(c.top+c.bottom)/2)<80){sn.classList.remove('bump');void sn.offsetWidth;sn.classList.add('bump');sx('step')}})}
    clearInterval(iv)})()}
  T.push(setTimeout(()=>{run(kar,kpaint,R1,0);run(elli,epaint,R2,90)},420));
  T.push(setTimeout(()=>{sp.classList.add('cut');nz.remove();dump.remove();sx('cut')},END*1000));
  T.push(setTimeout(()=>{sp.classList.remove('gl','cut','on');sp.classList.add('flat');load(1400,true)},END*1000+380))}
 function finish(){if(done)return;done=true;if(SX)SX.close(1600);T.forEach(x=>{clearTimeout(x);clearInterval(x)});sp.classList.add('out');setTimeout(()=>{sp.remove();try{const d_=sp.querySelector('.wd-dust');if(d_){d_.width=0;d_.height=0}}catch(e){}glStop();window.__mdTitle=0;voidBoot()},450)}
 // 시그니처 뒤: 완전한 어둠 → 누군가 걸어와 의자에 앉고 → 컴퓨터 스위치 딸깍 → 팬·하드디스크 → '삑' → 기존 CRT 켜짐과 부팅 오프닝
 const VW=2.2,VB=5.75+VW;   // VW: 자리에 앉은 뒤 전원을 켜기까지 쉬는 시간
 function pwrHide(){const pw=document.getElementById('pwr');if(pw&&!pw.classList.contains('gone'))pw.classList.add('void')}
 // ── 게임을 켜자마자(타이틀 전): 광과민성·공포 요소 주의와 헤드셋 권장. 눌러서 확인해야 넘어감
 function mdWarn(next,now){try{if(sessionStorage.getItem('md-ret')==='1'){sessionStorage.removeItem('md-ret');next();return}}catch(e){}const prevT=window.__mdTitle;window.__mdTitle=1;const w=document.createElement('div');w.id='mdWarn';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
  w.innerHTML=`<div class="mw-box"><div class="mw-hd"><span class="mw-tag">NOTICE.TXT</span><span class="mw-tt">시작하기 전에</span></div>
  <div class="mw-it"><div class="mw-ic">⚠</div><div><h3>광과민성 발작 주의</h3><p>이 게임에는 빠르게 깜빡이는 빛, 강한 섬광, 화면 흔들림이 나옵니다. 드물게 이런 빛 때문에 발작을 일으키는 분이 있습니다. 본인이나 가족 중 발작이나 뇌전증을 겪은 적이 있다면 시작하기 전에 의사와 상담하세요. 어지러움, 시야 이상, 눈이나 얼굴 떨림, 경련이 느껴지면 바로 멈추고 쉬세요.</p><p class="mw-sm">섬광과 화면 흔들림은 설정의 그래픽 탭에서 끌 수 있습니다.</p><button class="mw-calm" type="button" aria-pressed="false"><span>섬광·흔들림 줄이기</span><b>[ OFF ]</b></button><p class="mw-sm mw-auto" hidden>기기에서 '동작 줄이기'가 켜져 있어서 미리 줄여 두었어요.</p></div></div>
  <div class="mw-it"><div class="mw-ic">☢</div><div><h3>공포 요소</h3><p>일부 장면에 갑작스러운 큰 소리, 긴장감을 주는 연출, 공포 요소가 들어 있습니다.</p></div></div>
  <div class="mw-it"><div class="mw-ic">🎧</div><div><h3>헤드셋 착용 권장</h3><p>소리가 중요한 게임이에요. 헤드셋이나 이어폰을 쓰면 훨씬 생생하게 즐길 수 있어요. 처음엔 볼륨을 조금 낮춰 두세요.</p></div></div>
  <button class="mw-go" type="button">확인했어요 · 계속</button><div class="mw-hint">Enter 또는 화면 터치</div></div>`;
  {const cb=w.querySelector('.mw-calm'),sync=()=>{const on=!!(window.mdFx&&mdFx.calm());cb.classList.toggle('on',on);cb.setAttribute('aria-pressed',on);cb.querySelector('b').textContent=on?'[ ON ]':'[ OFF ]'};if(!window.mdFx)cb.hidden=true;else{sync();if(mdFx.auto()&&mdFx.calm())w.querySelector('.mw-auto').hidden=false}
   cb.addEventListener('click',e=>{e.stopPropagation();if(!window.mdFx)return;mdFx.set(!mdFx.calm());sync();w.querySelector('.mw-auto').hidden=true;try{sx('blip')}catch(e2){}})}
  document.body.appendChild(w);if(now){w.style.transition='none';w.classList.add('on');void w.offsetWidth;w.style.transition=''}else requestAnimationFrame(()=>w.classList.add('on'));try{sx('blip')}catch(e){}
  const t0=performance.now();let gone=false;
  const go=e=>{if(gone)return;if(performance.now()-t0<1200){if(e){e.preventDefault();e.stopPropagation()}return}if(e){e.preventDefault();e.stopPropagation()}gone=true;try{sx('pop')}catch(e2){}
   removeEventListener('keydown',kd,true);w.classList.remove('on');w.classList.add('off');setTimeout(()=>{w.remove();window.__mdTitle=prevT;next()},520)};
  const kd=e=>{e.stopPropagation();if(e.key==='Enter'||e.key===' '||e.key==='Escape')go(e);else e.preventDefault()};
  addEventListener('keydown',kd,true);w.addEventListener('click',go);setTimeout(()=>{try{w.querySelector('.mw-go').focus({preventScroll:true})}catch(e){}},1250)}
 function voidBoot(){const pw=document.getElementById('pwr');if(!pw||pw.classList.contains('gone')){window.__mdSig=0;document.body.classList.remove('sig-on');return}
  pw.classList.add('void');const snd=LS.get('snd')!=='0'&&VOL.intro>0;
  try{if(snd&&typeof aInit==='function')aInit()}catch(e){}
  try{if(snd&&typeof AC!=='undefined'&&AC)walkSound(AC)}catch(e){}
  const led=document.createElement('i');led.className='pwr-led';pw.appendChild(led);setTimeout(()=>led.classList.add('on'),4450+VW*1000);
  setTimeout(()=>{led.remove();if(pw.classList.contains('gone'))return;
   try{if(typeof powerOn==='function')powerOn(snd);else document.getElementById('pwrB').click()}catch(e){try{document.getElementById('pwrB').click()}catch(e2){}}
   pw.classList.add('gone');setTimeout(()=>{pw.classList.remove('void');document.body.classList.remove('sig-on');window.__mdSig=0},1600);
   setTimeout(()=>{const crt=document.getElementById('crt');if(crt&&!crt.classList.contains('on')&&typeof boot==='function'&&!booting){try{boot()}catch(e){}}},1500)},VB*1000)}
 // 본편 화면이 뜨는 순간(부팅을 건너뛴 경우 포함) 노심을 바로 보이게: 1.6초 타이머를 기다리지 않음
 {const mo=new MutationObserver(()=>{const B=document.body;if(B.classList.contains('ui-in')&&!done){if(typeof menuWaiting!=='undefined'&&menuWaiting){idleMenu(false);idleUnlock()}done=true;T.forEach(x=>{clearTimeout(x);clearInterval(x)});try{SX&&SX.close(600)}catch(e){}sp.classList.add('out');setTimeout(()=>{sp.remove();try{const d_=sp.querySelector('.wd-dust');if(d_){d_.width=0;d_.height=0}}catch(e){}glStop()},450);setTimeout(off,60)}
  if(B.classList.contains('ui-in')&&(B.classList.contains('sig-on')||window.__mdSig)){B.classList.remove('sig-on');window.__mdSig=0;const p_=document.getElementById('pwr');p_&&p_.classList.remove('void')}});mo.observe(document.body,{attributes:true,attributeFilter:['class']})}
 function walkSound(A){const t=A.currentTime+.05,o=A.createGain();o.gain.value=.55*Math.min(1.5,VOL.intro);o.connect(A.destination);
  // 건너뛰기 · 바로 시작하면 이미 예약해 둔 발소리 · 의자 · 전원 · 팬 소리를 0.12초 만에 줄이고 끊음
  window.__mdWalkStop=()=>{window.__mdWalkStop=null;try{const n=A.currentTime;o.gain.cancelScheduledValues(n);o.gain.setValueAtTime(o.gain.value,n);o.gain.linearRampToValueAtTime(0,n+.12);setTimeout(()=>{try{o.disconnect()}catch(e){}},250)}catch(e){}};
  const nb=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const pan=p=>{if(A.createStereoPanner){const n=A.createStereoPanner();n.pan.value=p;n.connect(o);return n}return o};
  const nz=(st,type,f,q,v,a,r,dest,f2)=>{const n=A.createBufferSource();n.buffer=nb;n.loop=true;const fl=A.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,st);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,st+a+r);fl.Q.value=q;const g=A.createGain();g.gain.setValueAtTime(0,st);g.gain.linearRampToValueAtTime(v,st+a);g.gain.exponentialRampToValueAtTime(.0001,st+a+r);n.connect(fl);fl.connect(g);g.connect(dest||o);n.start(st,Math.random());n.stop(st+a+r+.05)};
  const tn=(st,type,f,f2,v,a,r,dest)=>{const s_=A.createOscillator(),g=A.createGain();s_.type=type;s_.frequency.setValueAtTime(f,st);if(f2)s_.frequency.exponentialRampToValueAtTime(f2,st+a+r);g.gain.setValueAtTime(0,st);g.gain.linearRampToValueAtTime(v,st+a);g.gain.exponentialRampToValueAtTime(.0001,st+a+r);s_.connect(g);g.connect(dest||o);s_.start(st);s_.stop(st+a+r+.05)};
  // 텅 빈 방의 아주 낮은 공기
  {const n=A.createBufferSource();n.buffer=nb;n.loop=true;const fl=A.createBiquadFilter();fl.type='lowpass';fl.frequency.value=160;const g=A.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+1);g.gain.setValueAtTime(.12,t+5+VW);g.gain.linearRampToValueAtTime(0,t+6.2+VW);n.connect(fl);fl.connect(g);g.connect(o);n.start(t);n.stop(t+6.3)}
  // 발소리: 왼쪽 멀리서 점점 가까이 (뒤꿈치 쿵 + 바닥 스침 + 앞꿈치 톡)
  [[.7,-.7,.25],[1.25,-.55,.38],[1.8,-.4,.52],[2.33,-.26,.68],[2.85,-.12,.84],[3.32,0,1]].forEach(([at,p,v])=>{const st=t+at,dn=pan(p);
   tn(st,'sine',78,44,.5*v,.004,.09,dn);nz(st,'bandpass',650,1.1,.16*v,.003,.07,dn);nz(st+.07,'bandpass',2100,1.6,.07*v,.002,.03,dn);nz(st+.02,'lowpass',300,.7,.12*v,.004,.1,dn)});
  // 의자 삐걱
  {const st=t+3.78,s_=A.createOscillator(),lfo=A.createOscillator(),lg=A.createGain(),fl=A.createBiquadFilter(),g=A.createGain();s_.type='sawtooth';s_.frequency.value=190;lfo.frequency.value=23;lg.gain.value=40;lfo.connect(lg);lg.connect(s_.frequency);fl.type='bandpass';fl.frequency.value=950;fl.Q.value=9;
   g.gain.setValueAtTime(0,st);g.gain.linearRampToValueAtTime(.1,st+.08);g.gain.linearRampToValueAtTime(.06,st+.3);g.gain.linearRampToValueAtTime(0,st+.42);s_.connect(fl);fl.connect(g);g.connect(o);s_.start(st);lfo.start(st);s_.stop(st+.45);lfo.stop(st+.45);nz(st+.35,'lowpass',260,.7,.18,.004,.12)}
  // 앉은 뒤 잠깐: 머그잔 내려놓기 · 의자 당기기 · 숨 한 번 고르기
  {const st=t+4.55;tn(st,'sine',2350,0,.05,.001,.35);tn(st,'sine',3720,0,.025,.001,.2);nz(st,'bandpass',1800,2,.12,.001,.03);nz(st+.01,'lowpass',400,.7,.1,.003,.06)}
  {const st=t+5.35;nz(st,'bandpass',700,.8,.09,.05,.35,null,380);nz(st+.3,'lowpass',240,.7,.1,.004,.1)}
  {const st=t+5.9;nz(st,'bandpass',900,.6,.035,.35,.7,null,500)}
  // 컴퓨터 스위치 딸깍 (누름 · 뗌)
  {const st=t+4.4+VW;nz(st,'bandpass',3200,2.4,.6,.0005,.014);tn(st,'triangle',1250,0,.12,.0005,.03);nz(st+.09,'bandpass',2600,2.4,.32,.0005,.012)}
  // 본체 팬이 돌기 시작 + 낮은 웅
  {const st=t+4.5+VW,n=A.createBufferSource();n.buffer=nb;n.loop=true;const fl=A.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(150,st);fl.frequency.exponentialRampToValueAtTime(900,st+1.3);const g=A.createGain();g.gain.setValueAtTime(0,st);g.gain.linearRampToValueAtTime(.16,st+1.1);g.gain.setValueAtTime(.16,st+1.6);g.gain.linearRampToValueAtTime(0,st+2.6);n.connect(fl);fl.connect(g);g.connect(o);n.start(st);n.stop(st+2.7);
   const s_=A.createOscillator(),g2=A.createGain();s_.frequency.setValueAtTime(55,st);s_.frequency.exponentialRampToValueAtTime(170,st+1.4);g2.gain.setValueAtTime(0,st);g2.gain.linearRampToValueAtTime(.05,st+1);g2.gain.linearRampToValueAtTime(0,st+2.6);s_.connect(g2);g2.connect(o);s_.start(st);s_.stop(st+2.7)}
  // 하드디스크 드르륵
  [4.85,4.93,5.0,5.16,5.22,5.36].forEach(at=>nz(t+at+VW,'bandpass',3800+Math.random()*1200,3,.09,.001,.014));
  // 부팅음 '삑'
  tn(t+5.52+VW,'square',1000,0,.045,.003,.13)}

 // 로딩: 실제로 글꼴과 노심 화면 준비를 기다림
 async function load(ms,bad){sp.classList.add('ld');const steps=bad?['<b class="sp-bad">[ !! ] MEMORY CORRUPTION DETECTED</b>','[ OK ] AUDIO ENGINE · RECOVERED','[ OK ] FORMULA SET 13/13','<b class="sp-bad">[ !! ] KARLY.EXE · 응답 없음 (도망감)</b>']:['[ OK ] AUDIO ENGINE','[ OK ] FORMULA SET 13/13','[ OK ] CORE TELEMETRY','[ OK ] KARLY.EXE'];if(bad)sp.classList.add('bad');const t0=performance.now();
  const fonts=(document.fonts&&document.fonts.ready||Promise.resolve()).catch(()=>{});let k=0;
  await new Promise(res=>{(function f(){if(done)return res();const p=Math.min(1,(performance.now()-t0)/ms);bar.style.width=(p*100).toFixed(1)+'%';
   while(k<steps.length&&p>=(k+1)/(steps.length+.4)){const st_=steps[k++];sx('beep',/!!/.test(st_));ls.insertAdjacentHTML('beforeend',`<div>${(window.mdTr||(x=>x))(st_)}</div>`)}
   if(p<1)requestAnimationFrame(f);else res()})()});await Promise.race([fonts,new Promise(r=>setTimeout(r,800))]);if(!bad)sx('ready');finish()}
 // 로고가 나오는 동안 누르면 건너뜀 (전원은 켜지지 않음)
 let gated=false,ungAt=0,skipOk=false;let doneAt=0,skipPressed=false;
 const eat=e=>{
  if(window.mdShift?.active()||document.body.classList.contains('lab-on'))return;
  // The logo fades before its click-through guard expires. Allow only a
  // fresh press on the exposed intro button, never a release from the logo.
  if(!gated&&(done||sp.classList.contains('out'))){
   const skip=e.target?.id==='skipB';
   if(e.type==='pointerdown'||e.type==='touchstart')skipPressed=skip;
   if(skip&&(skipPressed||(e.type==='click'&&e.detail===0))){
    if(!done)finish();
    if(e.type==='click')skipPressed=false;
    return
   }
  }
  if(document.getElementById('mdWarn')){if(e.type==='pointerdown'||e.type==='click'||e.type==='touchend')unlockA();return}if(done){if(doneAt&&performance.now()-doneAt<700){e.stopPropagation();e.preventDefault()}return}if(gated){if(e.type==='keydown'||e.type==='keyup'){e.stopPropagation();e.preventDefault();if(e.type==='keydown'){unlockA();ttKey(e)}}else if(e.type==='pointerup'||e.type==='touchend'||e.type==='click'||e.type==='pointerdown'||e.type==='touchstart')unlockA();return}e.stopPropagation();e.preventDefault();
  if(ungAt){if(e.timeStamp<ungAt+250)return;if(e.type==='pointerdown'||e.type==='keydown'||e.type==='touchstart')skipOk=true;if(!skipOk)return}if(e.type!=='keyup'&&e.type!=='pointerup'&&e.type!=='touchend')finish()};
 ['pointerdown','pointerup','keydown','keyup','click','touchstart','touchend'].forEach(t=>addEventListener(t,eat,{capture:true,passive:false}));
 const off=()=>['pointerdown','pointerup','keydown','keyup','click','touchstart','touchend'].forEach(t=>removeEventListener(t,eat,{capture:true}));
 const fin0=finish;finish=function(){if(!done)doneAt=performance.now();fin0();setTimeout(off,700)};
 const bad=again&&(LS.get('splashBad')==='1'||Math.random()<.35);
 // ── WebGL 시그니처 (안 되면 CSS 버전)
 let GLS=null;function glStop(){if(GLS){try{GLS.stop()}catch(e){}GLS=null}}
 function hasGL(){if(hasGL.r!=null)return hasGL.r;try{const c=document.createElement('canvas'),g=c.getContext('webgl2')||c.getContext('webgl');hasGL.r=!!g;try{g&&g.getExtension('WEBGL_lose_context')&&g.getExtension('WEBGL_lose_context').loseContext()}catch(e){}return hasGL.r}catch(e){return false}}
 let glP=null;function loadGL(){return glP||(glP=new Promise(res=>{if(window.MDGL)return res(true);const s=document.createElement('script');s.src='mdgl.js';s.async=true;s.onload=()=>res(!!window.MDGL);s.onerror=()=>res(false);document.head.appendChild(s);setTimeout(()=>res(!!window.MDGL),5000)}))}
 function glDump(){const W_=innerWidth,H_=innerHeight,nz=document.createElement('canvas');nz.className='sp-noise';nz.width=160;nz.height=90;sp.appendChild(nz);const nc=nz.getContext('2d');
  const dump=document.createElement('pre');dump.className='sp-dump';sp.appendChild(dump);const cols=Math.ceil(W_/7.3),rows=Math.ceil(H_/14)+2;
  const HX='0123456789ABCDEF',MSG=['!! CORE-13 MEMORY FAULT !!','KARLY.EXE · ELLI.EXE ESCAPED','!! CONTAINMENT BREACH !!','ERR 0xDEAD_BEEF','FATAL: WORKSHOP.SYS'];
  const line=n=>{let o='';while(o.length<cols){if(Math.random()<.04*n){o+=' '+MSG[Math.random()*MSG.length|0]+' '}else{o+='0x';for(let i=0;i<4;i++)o+=HX[Math.random()*16|0];o+=Math.random()<.3?'█▓▒░'[Math.random()*4|0]:' '}}return o.slice(0,cols)};
  const L=[],t0=performance.now();let live=true;
  (function f(){if(done||!live)return;const e=(performance.now()-t0)/1000;const img=nc.createImageData(160,90);for(let i=0;i<img.data.length;i+=4){const v=Math.random()*255*(Math.random()<.5?1:.25);img.data[i]=v;img.data[i+1]=v*.55;img.data[i+2]=v*.5;img.data[i+3]=255}nc.putImageData(img,0,0);
   nz.style.opacity=(.04+Math.min(.22,e*.1)*Math.random()).toFixed(2);if(e>1.2){const add=Math.min(4,1+(e-1.2)*2.6|0);for(let i=0;i<add;i++)L.push(line(e*.7));while(L.length>rows)L.shift();dump.textContent=L.join('\n')}requestAnimationFrame(f)})();
  return ()=>{live=false;nz.remove();dump.remove()}}
 let PRE=null;
 function preGL(){if(PRE!==null)return PRE;if(!window.MDGL||typeof mdSigGL!=='function')return null;const host=document.createElement('div');host.className='wd-gl';host.style.visibility='hidden';sp.prepend(host);const ref={f:null};
  try{const lowQ=Math.min(innerWidth,innerHeight)<700||(navigator.hardwareConcurrency||8)<=4;const G=mdSigGL(host,{q:lowQ?.75:1,hi:!!(window.MDP&&MDP.cur==='hi'),bad,onCue:c=>ref.f&&ref.f(c),isDone:()=>done});PRE={host,G,ref}}catch(e){console.warn('GL',e);host.remove();PRE=false}return PRE}
 function glIntro(k,bad){const P=PRE||preGL();if(!P)return false;const host=P.host;host.style.visibility='';sp.classList.add('glm','on');let endDump=null;
  P.ref.f=c=>{if(done)return;if(c==='whoosh1')sx('whoosh',1);else if(c==='slide')sx('slide',1.9*k);else if(c==='lampOn'){sx('room');sx('lampOn')}else if(c==='glitch'){sx('roomOff',.15);sx('static',3.2);endDump=glDump()}else if(c==='pop'){sx('pop');sx('pop',1)}else if(c==='cut'){sx('cut');endDump&&endDump()}else sx(c)};
  GLS=P.G;
  GLS.play(k,()=>{if(done)return;endDump&&endDump();if(bad){glStop();host.remove();world.style.transform='none';sp.classList.add('flat');load(1400,true)}else{(document.fonts&&document.fonts.ready||Promise.resolve()).then(()=>finish());setTimeout(finish,700)}});
  return true}
 async function startSig(){pwrHide();sx('rainIn');const k=again?.8:1;const ok=LS.get('sigCss')!=='1'&&hasGL()&&await loadGL();if(done)return;if(!(ok&&glIntro(k,bad)))wsIntro(k,bad)}
 // 브라우저가 소리를 막는 환경(맥·아이폰 사파리 등): 한 번 눌러야 소리가 풀리므로 시작 화면을 먼저 보여줌
 let gateEl=null;
 try{if(typeof aInit==='function'&&!aInit.__md){const f0=aInit;aInit=function(){if(AC&&AC.state!=='closed'){if(AC.state==='suspended')try{AC.resume()}catch(e){}return}f0()};aInit.__md=1}}catch(e){}
 // ── 타이틀 화면: PROJECT MELTDOWN · 시작 / 옵션 / 종료 (시작을 누르는 터치로 소리도 풀림)
 let unl=false;function unlockA(){if(!unl){unl=true;if(!SX)SX=mkSX(true);try{if(typeof aInit==='function')aInit()}catch(e){}try{if(typeof idleInit==='function')idleInit()}catch(e){}}
  try{SX&&SX.resume&&SX.resume()}catch(e){}try{if(typeof AC!=='undefined'&&AC&&AC.state!=='running')AC.resume()}catch(e){}try{if(typeof IDLE!=='undefined'&&IDLE.ac&&IDLE.ac.state!=='running')IDLE.ac.resume()}catch(e){}}
 function ungate(){if(!gated)return;gated=false;idleMenu(false);const BU=1250;ungAt=performance.now()+BU;unlockA();sx('slam');if(!ttCalm())CITY&&CITY.burst();
 setTimeout(()=>{tt.classList.add('go');ttRun=false;setTimeout(()=>{CITY&&CITY.stop();tt.remove()},700);setTimeout(startSig,520)},BU)}
 gated=true;window.__mdTitle=1;document.body.classList.add('sig-on');whenReady(()=>mdWarn(()=>{},1));if(LS.get('sigCss')!=='1'&&hasGL())loadGL();
 const tt=document.createElement('div');tt.className='tt ld tt-remaster';window.__mdSig=1;
 const ttRM=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;function ttCalm(){const calm=!!(ttRM?.matches||window.mdFx?.calm?.()||window.mdFx?.flash?.()===false);tt.classList.toggle('tt-calm',calm);return calm}
 tt.innerHTML=`<canvas class="tt-bg"></canvas><div class="tt-atmo" aria-hidden="true"></div><div class="tt-scan"></div><div class="tt-rail" aria-hidden="true"><span class="tt-station">CORE-13 / TERMINAL</span><span class="tt-link">SIGNAL</span></div>
  <div class="tt-main"><div class="tt-logo"><span class="tt-l1">PROJECT</span><span class="tt-l2" data-t="MELTDOWN">MELTDOWN</span></div><div class="tt-sub">멜트다운 사운드 신시사이저</div>
   <div class="tt-load"><div class="tl-hd"><b>BOOT.SYS</b><span class="tl-sp"><i></i></span><span class="tl-pc">000</span><small>%</small></div><div class="tt-lbar"></div><div class="tl-log"></div><span class="tt-ltx">SYSTEM LOADING</span></div>
   <nav class="tt-menu" inert><button data-a="start">${window.MD_LANG==='ko'?'시작 · 자유 합성':'FREE SYNTH'}</button><button data-a="shift">${window.MD_LANG==='ko'?'현장 근무 · B-04':'FIELD SHIFT · B-04'}</button><button data-a="opt">옵션</button><button data-a="quit">종료</button></nav></div>
  <div class="tt-foot"><span>3.0 DEV · KARLY &amp; ELLI WORKSHOP</span><span class="tt-hint">↑↓ 선택 · Enter 확인</span></div>
  <div class="tt-opt" hidden><div class="tt-win"><div class="tt-bar"><b>OPTIONS.SYS</b><span>옵션</span><button class="tt-x" data-a="back" aria-label="뒤로">×</button></div>
   <div class="tt-tabs"><button data-tab="gen">일반</button><button data-tab="gfx">그래픽</button><button data-tab="snd">소리</button><button data-tab="info">정보</button></div><div class="tt-body"></div>
   <div class="tt-wfoot"><button class="tt-back" data-a="back">‹ 뒤로</button><span class="tt-hint">Esc 뒤로 · ←→ 탭</span></div></div></div>
  <div class="tt-off" hidden><i></i><b>전원이 꺼졌어요</b><small>다시 켜려면 누르세요</small></div>`;
 sp.appendChild(tt);
 // 미리 불러오기: 엔진 → 공방 장면 → 3D 노심 → 글꼴 (끝나면 메뉴가 나타남)
 (async()=>{const lt=tt.querySelector('.tt-ltx'),tr=window.mdTr||(x=>x);const segs=tt.querySelector('.tt-lbar'),pcE=tt.querySelector('.tl-pc'),logE=tt.querySelector('.tl-log');segs.innerHTML='<i></i>'.repeat(32);const SG=[...segs.children];let lastT='',shown=0;
  // 칸 막대 · 세 자리 퍼센트 · 단계 기록(끝난 단계는 [ OK ])
  const draw=()=>{const k=Math.round(shown/100*32);SG.forEach((s,i)=>s.className=i<k?'f':i===k?'c':'');pcE.textContent=String(Math.round(shown)).padStart(3,'0')};
  const tick=()=>{if(!tt.isConnected)return;const tgt=+segs.dataset.p||0;if(shown<tgt){shown=Math.min(tgt,shown+Math.max(.6,(tgt-shown)*.18));draw()}if(shown<100||!tt.classList.contains('rdy'))requestAnimationFrame(tick)};requestAnimationFrame(tick);
  const set=(p,t)=>{segs.dataset.p=p;const tx=tr(t);if(tx!==lastT){[...logE.children].forEach(d=>{d.classList.add('ok')});const d=document.createElement('div');d.innerHTML=`<span class="tl-st"></span>${tx}`;logE.appendChild(d);while(logE.children.length>4)logE.firstChild.remove();lastT=tx}lt.textContent=tx};
  const fr=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,16)));
  try{set(6,'엔진 불러오는 중');await fr(); // initialize tc, CITY and cityUse before the no-WebGL path
  const ok=LS.get('sigCss')!=='1'&&hasGL()&&await loadGL();
   try{if(ok&&window.mdCity3D){const lv=window.MDP?MDP.cur:'hi',c3=mdCity3D(tt,{lite:lv==='lo',pr:lv==='hi'?1.5:1,refl:lv==='hi'?.5:lv==='mid'?.32:0});window.__city3=c3;cityUse(c3);
    // 저사양 자동 대응: 타이틀 도시가 버벅이면(평균 36fps 미만이 2.5초) 해상도를 한 단계씩 낮춤 (최대 2번)
    if(!window.MDP||MDP.mode==='auto'){let lt0=0,ema=60,slow=0,steps=0;const f=t=>{if(!tt.isConnected||steps>=2)return;requestAnimationFrame(f);const dt=t-lt0;lt0=t;if(dt<=0||dt>250||document.hidden)return;ema+=(1000/dt-ema)*.05;if(ema<36){slow+=dt;if(slow>2500){slow=0;ema=60;steps=c3.lower()?steps+1:9;window.__cityLow=steps}}else slow=Math.max(0,slow-dt*.5)};requestAnimationFrame(f)}requestAnimationFrame(()=>requestAnimationFrame(()=>c3.canvas.classList.add('on')))}else if(window.mdCity)cityUse(mdCity(tc))}catch(e){console.warn('city3d',e);const c=tt.querySelector('.tt-bg3');c&&c.remove();window.mdCity&&cityUse(mdCity(tc))}set(38,'공방 장면 준비 중');await fr();
   if(ok)preGL();set(70,'3D 노심 준비 중');await fr();
   if(window.C3D&&C3D.want){C3D.init();for(let i=0;i<60&&!C3D.k;i++)await new Promise(r=>setTimeout(r,50))}if(window.C3D&&C3D.k&&C3D.k.warm){await fr();C3D.k.warm()}set(90,'글꼴 확인 중');
   await Promise.race([document.fonts?document.fonts.ready:Promise.resolve(),new Promise(r=>setTimeout(r,1500))])}catch(e){console.warn('preload',e)}
  set(100,'준비 완료');await new Promise(r=>setTimeout(r,650));tt.querySelectorAll('.tl-log>div').forEach(d=>d.classList.add('ok'));await new Promise(r=>setTimeout(r,220));tt.classList.remove('ld');ttCalm();tt.classList.add('rdy');tt.querySelector('.tt-menu').removeAttribute('inert');idleMenu(true);sx('blip')})();
 ['pointerdown','pointerup','click','touchstart','touchend','wheel'].forEach(t=>tt.addEventListener(t,e=>e.stopPropagation()));
 let ttTouched=false;const ttMood=i=>{try{CITY&&CITY.mood(i==null?.12:[1,.25,.12,-1][i])}catch(e){}};
 const ttItems=[...tt.querySelectorAll('.tt-menu button')];let ttSel=0,ttView='menu';
 const ttMark=()=>{ttItems.forEach((b,i)=>b.classList.toggle('sel',i===ttSel));if(ttTouched)ttMood(ttSel)};ttMark();
 ttItems.forEach((b,i)=>{b.addEventListener('pointerenter',()=>{ttTouched=true;if(ttSel!==i){ttSel=i;ttMark();sx('tick')}else ttMood(i)});b.addEventListener('click',()=>{ttSel=i;ttMark();ttAct(b.dataset.a)})});
 function ttAct(a){if(tt.classList.contains('ld'))return;unlockA();if(a==='start')ungate();else if(a==='shift')window.mdShift?.open();else if(a==='opt')optOpen();else if(a==='quit')ttQuit();else if(a==='back')ttBack()}
 // 배경: 원자로가 전기를 대는 도시 (시작=불이 들어옴 · 종료=정전)
 const tc=tt.querySelector('.tt-bg');let ttRun=true;
 // 도시는 엔진을 불러온 뒤 3D로 (못 쓰면 2D). 그 전까지 고른 분위기는 기억해 뒀다가 넘김
 let CITY0=null,cityT=.12;const CITY={mood(v){cityT=v;CITY0&&CITY0.mood(v)},burst(){CITY0&&CITY0.burst()},stop(){if(CITY0){CITY0.stop();CITY0.dispose&&setTimeout(()=>CITY0.dispose(),50)}}};
 function cityUse(c){CITY0=c;c.mood(cityT);c.start()}
 tt.querySelector('.tt-menu').addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')ttMood(null)});
 // 로고 지지직
 (function gl(){if(!ttRun||done)return;const l=tt.querySelector('.tt-logo');if(!ttCalm()&&!document.hidden){l.classList.add('gl');setTimeout(()=>l.classList.remove('gl'),140+Math.random()*120)}T.push(setTimeout(gl,2600+Math.random()*3800))})();
 // 옵션: 기존 설정 화면의 항목을 그대로 조작 (값이 하나로 유지됨)
 const $q=q=>document.querySelector(q),isOn=id=>{const b=document.getElementById(id);return !!(b&&b.classList.contains('on'))};
 const OPT={
  gen:[{k:'sel',l:'언어',d:'LANGUAGE',get:()=>window.MD_LANG||'ko',o:(window.MD_LANGS||[['ko','한국어'],['en','English']]),set:v=>{window.mdSetLang&&window.mdSetLang(v)}},
   {k:'seg',l:'근무 모드',d:'화면 밝기와 섬광 세기',get:()=>{const b=$q('#vModes .vmode.on');return b?b.dataset.m:'0'},o:[['0','☀ 주간 근무'],['1','☾ 야간 근무']],set:v=>{const b=$q(`#vModes .vmode[data-m="${v}"]`);b&&b.click()}},
   {k:'sw',id:'vIntro',l:'시작할 때 인트로',d:'PROJECT MELTDOWN 부팅 화면'},{k:'sw',id:'vPet',l:'칼리 산책',d:'가끔 칼리가 화면을 돌아다녀요'}],
  gfx:[{k:'seg',hide:()=>!(window.mdDisp&&mdDisp.ok()),l:'화면 모드',d:'창모드는 창에 맞춤 · 전체화면은 선택 비율 유지 · 테두리 없음은 화면을 가득 채움 (Esc로 복귀)',get:()=>window.mdDisp?mdDisp.mode():'win',o:[['full','전체화면'],['win','창모드'],['borderless','테두리 없는 창모드']],set:v=>{window.mdDisp&&mdDisp.set(v)}},{k:'sel',hide:()=>!(window.mdDisp&&mdDisp.ok()),l:'해상도',d:'게임 화면의 기준 크기 · AUTO는 창에 맞춤',get:()=>window.mdDisp?mdDisp.res():'auto',o:[['auto','AUTO'],['1280x720','1280 × 720'],['1600x900','1600 × 900'],['1920x1080','1920 × 1080'],['2560x1440','2560 × 1440']],set:v=>{window.mdDisp&&mdDisp.set(null,v)}},{k:'swatch',l:'모니터 색',d:'터미널 형광 색'},{k:'sw',id:'vCore3d',l:'3D 노심',d:'입체 원자로 · 끄면 가벼운 2D 노심'},{k:'seg',l:'성능',d:'버벅이면 낮춰 보세요 · 자동은 기기에 맞춰 조절',get:()=>window.MDP?MDP.mode:'auto',o:[['auto','자동'],['hi','높음'],['mid','보통'],['lo','가벼움']],set:v=>{window.MDP&&MDP.set(v);const b=document.querySelector(`#vPerf button[data-perf="${v}"]`);b&&b.classList.add('on')}},{k:'sw',id:'vScan',l:'CRT 화면 질감',d:'주사선 · 형광 무늬 · 둥근 유리 · 반사'},{k:'seg',l:'질감 세기',d:'옛날 모니터 느낌을 얼마나 진하게',get:()=>String(window.mdCrt?mdCrt.get():2),o:[['1','은은하게'],['2','보통'],['3','진하게']],set:v=>{window.mdCrt&&mdCrt.set(+v)}},{k:'sw',id:'vFx',l:'화면 흔들림',d:'폭발 · 경보 · 저음 때 화면이 흔들려요'},{k:'sw',id:'vFlash',l:'섬광',d:'폭발 · 경보 때 화면이 번쩍여요'},{k:'sw',id:'vRedFx',l:'붉은 경보 효과',d:'경고 띠 · 경광등 · 붉은 번쩍임 · 화면 간섭'},
   {k:'lsw',key:'sigCss',inv:true,l:'3D 공방 시그니처',d:'끄면 가벼운 2D 버전으로 나와요'}],
  snd:[{k:'sw',id:'vMusic',l:'대기 음악',d:'기존 제어실 음악과 타이틀의 조용한 편곡'},{k:'sw',id:'vSnd',l:'조작음',d:'버튼을 누를 때 옛날 키보드·확인음이 나요'},{k:'sw',id:'vSiren',l:'사이렌',d:'출력이 높을 때 울리는 경보 사이렌 소리'},{k:'rng',id:'vVolFx',l:'효과음 볼륨',d:'버튼 · 칼리 목소리 · 도시 소리'},{k:'rng',id:'vVolIdle',l:'대기 음악 볼륨',d:'타이틀과 제어실의 음악'},{k:'rng',id:'vVolIntro',l:'인트로 소리 볼륨',d:'부팅 음악과 효과음'}],
  info:[{k:'info'}]};
 let optTab='gen';const ob=tt.querySelector('.tt-body');
 addEventListener('md-display',()=>{if(optTab==='gfx'&&ttView==='opt')optRender()});
 function optRender(){ttCalm();tt.querySelectorAll('.tt-tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===optTab));ob.innerHTML='';
  for(const r of OPT[optTab]){if(r.hide&&r.hide())continue;const row=document.createElement('div');row.className='tt-row';
   if(r.k==='info'){row.className='tt-info';row.innerHTML=`<div class="tt-ilogo">PROJECT <b>MELTDOWN</b></div><div>멜트다운 사운드 신시사이저 · v${window.MD_VER||'2.3'}</div>
     <dl><dt>만든 곳</dt><dd>Karly &amp; Elli Workshop</dd><dt>안내</dt><dd>칼리 · 엘리</dd><dt>소리</dt><dd>13가지 원자로 공식으로 만든 신시사이저</dd><dt>빗소리</dt><dd>"rain ambience" · alex36917 (freesound.org/s/524605) · CC BY 4.0 · 반복용으로 편집</dd><dt>빌드</dt><dd>${(document.querySelector('meta[name=md-build]')||{}).content||('v'+(window.MD_VER||'2.3'))}</dd></dl>
     <a class="tt-btn" href="../v1/">예전 버전(v1) 열기</a>`;ob.appendChild(row);continue}
   row.innerHTML=`<div><b>${r.l}</b><small>${r.d}</small></div><div class="tt-ctl"></div>`;const c=row.querySelector('.tt-ctl');
   if(r.k==='sw'||r.k==='lsw'){const on=r.k==='sw'?(r.id==='vMusic'?!document.getElementById(r.id)?.classList.contains('off'):isOn(r.id)):(LS.get(r.key)==='1')!==!!r.inv;const b=document.createElement('button');b.className='tt-sw'+(on?' on':'');b.innerHTML='<i></i>';
    b.onclick=()=>{if(r.k==='sw'){const el=document.getElementById(r.id);el&&el.click()}else{const cur=LS.get(r.key)==='1';LS.set(r.key,cur?'0':'1')}sx('tick');setTimeout(optRender,30)};c.appendChild(b)}
   else if(r.k==='sel'){const cur=r.get(),se=document.createElement('select');se.className='tt-sel';se.setAttribute('translate','no');r.o.forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;o.selected=cur===v;se.appendChild(o)});se.onchange=()=>{sx('tick');r.set(se.value)};c.appendChild(se)}
   else if(r.k==='seg'){const cur=r.get();r.o.forEach(([v,t])=>{const b=document.createElement('button');b.className='tt-seg'+(cur===v?' on':'');b.textContent=t;b.onclick=()=>{r.set(v);sx('tick');setTimeout(optRender,30)};c.appendChild(b)})}
   else if(r.k==='swatch'){document.querySelectorAll('#vSwatches .vswatch').forEach(sw=>{const b=document.createElement('button');b.className='tt-swatch'+(sw.classList.contains('on')?' on':'');b.title=sw.textContent.trim();b.innerHTML=sw.querySelector('i')?sw.querySelector('i').outerHTML:'';b.onclick=()=>{sw.click();sx('tick');setTimeout(optRender,30)};c.appendChild(b)})}
   else if(r.k==='rng'){const src=document.getElementById(r.id);if(!src)continue;const i_=document.createElement('input');i_.type='range';i_.min=src.min;i_.max=src.max;i_.step=src.step;i_.value=src.value;const v=document.createElement('span');v.textContent=src.value+'%';
    i_.oninput=()=>{src.value=i_.value;src.dispatchEvent(new Event('input',{bubbles:true}));src.dispatchEvent(new Event('change',{bubbles:true}));v.textContent=i_.value+'%'};c.append(i_,v)}
   ob.appendChild(row)}}
 tt.querySelectorAll('.tt-tabs button').forEach(b=>b.onclick=()=>{optTab=b.dataset.tab;sx('tick');optRender()});
 tt.querySelectorAll('[data-a="back"]').forEach(b=>b.onclick=()=>ttAct('back'));
 function optOpen(){ttView='opt';optRender();tt.querySelector('.tt-opt').hidden=false;tt.classList.add('optv');sx('whoosh',1)}
 function ttBack(){if(ttView==='opt'){tt.querySelector('.tt-opt').hidden=true;tt.classList.remove('optv');ttView='menu';sx('tick')}else if(ttView==='off'){idleMenu(true);ttView='menu';tt.classList.remove('offv');tt.querySelector('.tt-off').hidden=true;sx('on')}}
 function ttQuit(){idleMenu(false);sx('off');try{window.close()}catch(e){}setTimeout(()=>{if(done)return;ttView='off';tt.classList.add('offv');tt.querySelector('.tt-off').hidden=false},320)}
 tt.querySelector('.tt-off').addEventListener('click',()=>ttBack());
 function ttKey(e){const k=e.key;if(tt.classList.contains('ld'))return;if(!ttTouched&&/^Arrow(Up|Down)$/.test(k)){ttTouched=true;ttMood(ttSel)}if(ttView==='off'){ttBack();return}
  if(ttView==='opt'){const tabs=['gen','gfx','snd','info'];if(k==='Escape'||k==='Backspace')ttBack();else if(k==='ArrowRight'||k==='ArrowLeft'){optTab=tabs[(tabs.indexOf(optTab)+(k==='ArrowRight'?1:3))%4];sx('tick');optRender()}return}
  if(k==='ArrowDown'||k==='s'||k==='S'){ttSel=(ttSel+1)%ttItems.length;ttMark();sx('tick')}else if(k==='ArrowUp'||k==='w'||k==='W'){ttSel=(ttSel+ttItems.length-1)%ttItems.length;ttMark();sx('tick')}
  else if(k==='Enter'||k===' ')ttAct(ttItems[ttSel].dataset.a);else if(k==='Escape')ttSel=ttItems.length-1,ttMark()}

})();
