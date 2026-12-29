import re,sys
V1='/home/claude/meltdown-project/v1/index.html'
TERM='/home/claude/meltdown-project/v2-terminal/index.html'
OUT=sys.argv[1] if len(sys.argv)>1 else '/home/claude/v2build/index.html'
import os
B=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(V1).read();t=open(TERM).read()

def must(cond,msg):
    if not cond: raise SystemExit('BUILD FAIL: '+msg)
def rep(src,a,b,n=1):
    c=src.count(a);must(c==n,f'{a[:60]!r} count {c}');return src.replace(a,b)

# ---------- v1 쪽 작은 수정 ----------
s=rep(s,'<title>멜트다운 사운드 신시사이저</title>','<title>PROJECT MELTDOWN · 멜트다운 사운드 신시사이저 v2</title>')
s=rep(s,'<meta charset="utf-8">','<meta charset="utf-8">\n<script>try{localStorage.setItem(\'meltdown-tour\',\'done\');localStorage.setItem(\'meltdown-played\',\'1\')}catch(e){}</script>\n<meta name="theme-color" content="#000000">')
s=rep(s,"b.textContent=on?'■ 멈추기':'▶ 재생'","b.textContent=on?'■ STOP':'▶ RUN'")
s=rep(s,'<button class="go" id="go">▶ 재생</button>','<button class="go" id="go">▶ RUN</button>')
# 키보드 단축키 안내 숫자 범위 표기 등은 그대로

# ---------- 스킨 CSS (인트로 CSS 포함) ----------
intro_css=open(B+'intro_css.txt').read()
intro_css=intro_css.replace('.ititle .go{','.ititle .go2{').replace('#intro.s4 .go{','#intro.s4 .go2{')
intro_css=intro_css.replace('.hide-ui header,.hide-ui .panel,.hide-ui .transport,.hide-ui .tabbar,.hide-ui .eq,.hide-ui .hud{','.hide-ui .vhead,.hide-ui .vpanel,.hide-ui .vtr,.hide-ui .vtab,.hide-ui .veq,.hide-ui .vhud{')
intro_css=intro_css.replace('header,.transport,.tabbar,.eq,.hud{transition','.vhead,.vtr,.vtab,.veq,.vhud{transition')
intro_css=intro_css.replace('.panel{transition:transform .6s var(--ease),height .5s var(--ease),opacity .8s ease}','')
intro_css=intro_css.replace('.ui-in header{transition-delay:.05s}.ui-in .eq{transition-delay:.15s}.ui-in .panel{transition-delay:.25s}.ui-in .transport{transition-delay:.35s}.ui-in .tabbar{transition-delay:.45s}','.ui-in .vhead{transition-delay:.05s}.ui-in .veq{transition-delay:.15s}.ui-in .vpanel{transition-delay:.25s}.ui-in .vtr{transition-delay:.35s}.ui-in .vtab{transition-delay:.45s}')
tut_css=r'''
#vtut{position:fixed;inset:0;z-index:90;pointer-events:none;opacity:0;transition:opacity .4s}
#vtut.on{opacity:1;pointer-events:auto}
.vspot{position:fixed;border-radius:4px;box-shadow:0 0 0 200vmax rgba(0,0,0,.72);transition:left .65s var(--ease),top .65s var(--ease),width .65s var(--ease),height .65s var(--ease),border-radius .65s var(--ease);pointer-events:none}
.vspot::after{content:"";position:absolute;inset:-5px;border-radius:inherit;border:2px dashed var(--acc);box-shadow:0 0 14px var(--acc);animation:blink .9s steps(1) infinite}
.vtcard{position:fixed;width:min(350px,calc(100vw - 24px));padding:10px 14px 12px;transition:left .65s var(--ease),top .65s var(--ease)}
.vtcard .no{font:700 11px var(--mono);letter-spacing:.12em;opacity:.75}
.vtcard h4{margin:6px 0 6px;font:700 16px var(--mono);letter-spacing:.06em}
.vtcard p{margin:0;font:14px/1.6 var(--sans);color:#d9ffe4;min-height:4.8em}
.vtcard p .cur{display:inline-block;width:.55em;height:1em;vertical-align:-.12em;background:var(--acc);animation:blink .8s steps(1) infinite}
.vtcard.pop{animation:tPop .5s var(--ease)}@keyframes tPop{from{opacity:0;transform:scale(.85) translateY(20px)}to{opacity:1;transform:none}}
.vtnav{display:flex;align-items:center;gap:8px;margin-top:12px}
.vdots{display:flex;gap:4px;flex:1}.vdots i{width:8px;height:8px;border:1px solid var(--vline);transition:background .2s}.vdots i.on{background:var(--acc);box-shadow:0 0 8px var(--acc)}
.vtnav .vbtn{min-height:40px;padding:0 14px;font-size:14px}
'''
skin=open(B+'skin.css').read()+'\n'+intro_css+'\n'+tut_css
shell=open(B+'shell.html').read().replace('href="../v1/"','href="https://oliver0708.github.io/meltdown-project/v1/" target="_blank" rel="noopener"')
PRE='<style>body:not(.md-ready)>*:not(#mdPre):not(style):not(script){visibility:hidden;animation:mdRev 0s 15s forwards}@keyframes mdRev{to{visibility:visible}}#mdPre{position:fixed;inset:0;z-index:2147483000;background:#000;display:grid;place-items:center;font:700 11px ui-monospace,Menlo,Consolas,monospace;letter-spacing:.3em;color:#6f8f78;text-align:center}body.md-ready #mdPre{display:none}#mdPre i{display:block;width:18px;height:18px;margin:0 auto 12px;border-radius:50%;border:2px solid rgba(120,160,130,.25);border-top-color:#8fb89a;animation:mdSp .8s linear infinite}@keyframes mdSp{to{transform:rotate(360deg)}}</style><div id="mdPre" aria-hidden="true"><div><i></i>BOOT.SYS</div></div>'
s=rep(s,'<body class="easy">','<body class="easy">\n'+PRE+'\n<style>\n'+skin+'\n</style>\n'+shell)

# ---------- 터미널 시안에서 노심 · 인트로 · 튜토리얼 코드 가져오기 ----------
a=t.index("// ---------- 배경: 원자로 노심 ----------");b=t.index("requestAnimationFrame(frame);\ninitGlass()")
core=t[a:b]
core=rep(core,'g.strokeStyle=`rgba(${cs},.55)`;g.lineWidth=1;for(let k=0;k<72;k++){const a=k/72*6.283,l=k%6?5:11;g.beginPath();g.moveTo(Math.cos(a)*R*1.3,Math.sin(a)*R*1.3);g.lineTo(Math.cos(a)*(R*1.3+l),Math.sin(a)*(R*1.3+l));g.stroke()}','{const fd=SV2.fd,on=fd&&ctx&&timer,ny=ctx?ctx.sampleRate/2:24000,rot=TKR.r+=dt*(.05+heat*.5);for(let k=0;k<72;k++){const h=k<36?k:71-k;let v=0;if(on){const f0=40*Math.pow(300,h/36),f1=40*Math.pow(300,(h+1)/36),i0=Math.max(1,Math.floor(f0/ny*fd.length)),i1=Math.max(i0+1,Math.ceil(f1/ny*fd.length));let m=0;for(let i=i0;i<i1&&i<fd.length;i++)m=Math.max(m,fd[i]);v=Math.pow(m/255,1.6)}v=Math.max(v,kick*.35*(.5+.5*Math.sin(h*.7+now*3)));TK[k]=v>TK[k]?TK[k]+(v-TK[k])*.55:TK[k]*.9;const a=Math.PI/2+(k<36?1:-1)*(h+.5)/36*Math.PI+rot,da=((sw-a)%6.283+6.283)%6.283,swb=da<1.2?(1-da/1.2):0,l=(k%6?5:11)+TK[k]*R*.24+swb*6;g.strokeStyle=`rgba(${cs},${Math.min(1,.4+TK[k]*.6+swb*.5)})`;g.lineWidth=k%6?1:1.6;g.beginPath();g.moveTo(Math.cos(a)*R*1.3,Math.sin(a)*R*1.3);g.lineTo(Math.cos(a)*(R*1.3+l),Math.sin(a)*(R*1.3+l));g.stroke()}}')   # 테두리 눈금: 소리 반응 · 스윕 잔광 · 회전
core=core.replace('function frame(','const TK=new Float32Array(72),TKR={r:0};\nfunction frame(',1)
core=rep(core,open(B+'old_rods.txt').read()+'\n',open(B+'rods.js').read())   # 연료봉 연출
# ── 성능: 연타 대비 + 성능 옵션(MDP) 연결
def rep2(c_,s_,a_,b_):
    if c_.count(a_)==1: return c_.replace(a_,b_),s_
    return c_,rep(s_,a_,b_)
core,s=rep2(core,s,"else if(d.mode){S.mode=d.mode;sync();if(ctx&&S.mode=='auto'){stop();start()}}","else if(d.mode){S.mode=d.mode;sync();clearTimeout(window.__mdMT);if(ctx&&S.mode=='auto')window.__mdMT=setTimeout(()=>{if(ctx&&S.mode=='auto'){stop();start()}},200)}")   # 재생 방식 연타: 엔진을 매번 새로 만들지 않고 손을 뗀 뒤 한 번만
core,s=rep2(core,s,'function toggle(){','function toggle(){const tn_=performance.now();if(tn_-(toggle.lt||0)<220)return;toggle.lt=tn_;')   # RUN 연타: 오디오 엔진이 겹겹이 생기는 것 방지
core,s=rep2(core,s,'function noteOn(id,semi){if(KBN.has(id))return;','function noteOn(id,semi){if(KBN.has(id))return;if(window.MDP&&KBN.size>=MDP.L.voices){const o_=KBN.keys().next().value;noteOff(o_)}')   # 건반 동시 발음 수 제한
core,s=rep2(core,s,'if(parts.length>800)parts.splice(0,parts.length-800);','{const pm_=window.MDP?MDP.L.parts:800;if(parts.length>pm_)parts.splice(0,parts.length-pm_)}')
core,s=rep2(core,s,'SV.parts.length<500;','SV.parts.length<(window.MDP?MDP.L.parts*.6:500);')
# 가이거 클릭: 빠르면 낱개 클릭은 상한까지만, 넘치는 몫은 미리 만든 '지글 바닥' 반복음의 크기로 (1초 900개씩 소리 부품 만들던 렉 해결)
core,s=rep2(core,s,"if(clicksSec){if(nextClick<now)nextClick=now;while(nextClick<now+.1){const s=ctx.createBufferSource();s.buffer=N.click;const cg=ctx.createGain();cg.gain.value=.4+Math.random()*.6;s.connect(cg).connect(N.gb);s.start(nextClick);nextClick+=-Math.log(1-Math.random())/lam}}else nextClick=now;",
 "if(clicksSec){const li=Math.min(lam,window.MDP?MDP.L.clk:90);if(nextClick<now)nextClick=now;while(nextClick<now+.1){const s=ctx.createBufferSource();s.buffer=N.click;const cg=ctx.createGain();cg.gain.value=.4+Math.random()*.6;s.connect(cg).connect(N.gb);s.start(nextClick);nextClick+=-Math.log(1-Math.random())/li}gBed(lam-li,now)}else{nextClick=now;gBed(0,now)}")
core,s=rep2(core,s,"function tick(){","function gBed(e,now){if(!N)return;if(!N.bed){if(!(e>0))return;const sr=ctx.sampleRate,c=N.click.getChannelData(0);N.bed=[120,600].map(d=>{const L=sr*3|0,bf=ctx.createBuffer(1,L,sr),o=bf.getChannelData(0);let t=Math.random()*sr/d;while(t<L){const a=.4+Math.random()*.6,p0=t|0;for(let i=0;i<c.length;i++)o[(p0+i)%L]+=c[i]*a;t+=-Math.log(1-Math.random())/d*sr}const sr_=ctx.createBufferSource();sr_.buffer=bf;sr_.loop=true;const g=ctx.createGain();g.gain.value=0;sr_.connect(g).connect(N.gb);sr_.start(ctx.currentTime,Math.random()*3);return g})}\n e=Math.max(0,e||0);const w=e<=120?0:e>=600?1:(e-120)/480;N.bed[0].gain.setTargetAtTime(Math.sqrt((1-w)*e/120),now,.05);N.bed[1].gain.setTargetAtTime(Math.sqrt(w*e/600),now,.05)}\nfunction tick(){")
# 출력 그래프: 바뀐 게 없으면 다시 안 그리고, 재생 중엔 두 프레임에 한 번
core,s=rep2(core,s,"cv.innerHTML=`<defs><linearGradient id=\"tz\">","const h_=`<defs><linearGradient id=\"tz\">")
core,s=rep2(core,s,"</text>`}\nnew ResizeObserver(drawCurve)","</text>`;if(h_!==cv.__h){cv.__h=h_;cv.innerHTML=h_}}\nnew ResizeObserver(drawCurve)")
core,s=rep2(core,s,"if(!$('p-play').hidden)drawXY();drawCurve();drawSpec()}","if(!$('p-play').hidden)drawXY();if((loop.n=(loop.n||0)+1)%2===0)drawCurve();drawSpec()}")
# 화면 효과: 매 프레임 문서 루트에 CSS 값 6개를 쓰던 것 (v2에선 쓰는 곳이 모두 숨겨져 있음) → 쓰지 않음. 페이지 전체 스타일 재계산이 매 프레임 일어나던 렉
core,s=rep2(core,s,"function fxFrame(now,p,el){","function fxFrame(now,p,el){if(fxFrame.v2===undefined){const a_=document.querySelector('.app');fxFrame.v2=!!a_&&!a_.getClientRects().length}const RS=fxFrame.v2?{setProperty(){}}:document.documentElement.style;")
core,s=rep2(core,s,"N.sg.gain.setTargetAtTime(H*E('siren')*S.siren*.18*son,now,htc);","N.sg.gain.setTargetAtTime(H*E('siren')*S.siren*.18*son*(window.MDO&&!MDO.siren?0:1),now,htc);")   # 옵션: 사이렌 끄기
core,s=rep2(core,s,"function drawFrame(now,el,p){",open(B+'shorts.js').read()+"\nfunction drawFrameV1(now,el,p){")   # 쇼츠 영상: v2 디자인 프레임
core,s=rep2(core,s,"if(boomed){if(now>t0+S.dur+3.6)stop();return}","if(boomed){if(now>t0+S.dur+(VREC.on?8.6:9.5))stop();return}")   # 멜트다운 여파 연출·효과음 동안 엔진 유지 (재가동하면 바로 멈춤)   # 녹화 중엔 멜트다운 여파 화면까지 담기
core=rep(core,open(B+'old_alarm.txt').read(),open(B+'alarm.js').read())   # 경보 연출
core=rep(core,'const fd=SV2.fd,on=fd&&ctx&&timer','const fd=SV2.fd,on=fd&&(ctx&&timer||WP.live)')
# 3D 노심이 켜지면 2D의 용기 테두리·플라즈마 고리·레이더는 그리지 않음 (3D가 대신)
_C3="!(window.C3D&&C3D.on)"
core=rep(core," for(let k=0;k<3;k++){g.strokeStyle=`rgba(${k?cs:'255,255,255'}"," if("+_C3+")for(let k=0;k<3;k++){g.strokeStyle=`rgba(${k?cs:'255,255,255'}")
core=rep(core," g.strokeStyle=`rgba(${cs},.9)`;g.lineWidth=3;g.beginPath();g.arc(0,0,R*1.06,0,6.283);g.stroke();"," if("+_C3+"){g.strokeStyle=`rgba(${cs},.9)`;g.lineWidth=3;g.beginPath();g.arc(0,0,R*1.06,0,6.283);g.stroke();")
core=rep(core,"g.arc(0,0,R*.98,0,6.283);g.stroke();g.setLineDash([]);","g.arc(0,0,R*.98,0,6.283);g.stroke();g.setLineDash([])}")
core=rep(core,"{const sw=now*1.3%6.283,L=R*1.6;g.save();g.rotate(sw);","{const sw=now*1.3%6.283,L=R*1.6;if("+_C3+"){g.save();g.rotate(sw);")
core=rep(core,"g.arc(0,0,L,-k*.045,-(k-1)*.045,false);g.closePath();g.fill()}g.restore();","g.arc(0,0,L,-k*.045,-(k-1)*.045,false);g.closePath();g.fill()}g.restore()}")
core=rep(core,"const a=Math.PI/2+(k<36?1:-1)*(h+.5)/36*Math.PI+rot,da=","if(window.C3D&&C3D.on){C3D.tk=TK;C3D.tkr=rot;continue}const a=Math.PI/2+(k<36?1:-1)*(h+.5)/36*Math.PI+rot,da=")
core=rep(core,' requestAnimationFrame(frame)}',' SV2.geo={cx:cx0,cy,R:R/(1+.06*kick)};if(REV.on)revealFx(g,cx0+sx,cy+sy,R,now);\n requestAnimationFrame(frame)}')   # 노심 등장 스캔 연출
core=core.replace("const cv=$('bg')","const cv=$v('coreC')")
core=re.sub(r'\bTH\b','VT',core)
core=core.replace("document.querySelectorAll('.mode')","document.querySelectorAll('.vmode')").replace("document.querySelectorAll('.swatch')","document.querySelectorAll('.vswatch')").replace("document.querySelectorAll('.pat')","document.querySelectorAll('.vpat')")
core=core.replace("$('swatches')","$v('vSwatches')").replace("$('patterns')","$v('vPatterns')").replace("$('modes')","$v('vModes')").replace("$('darkB')","$v('vDark')")
core=core.replace('class="swatch"','class="vswatch"').replace('class="pat"','class="vpat"')
core=core.replace("e.target.closest('.swatch')","e.target.closest('.vswatch')").replace("e.target.closest('.pat')","e.target.closest('.vpat')").replace("e.target.closest('.mode')","e.target.closest('.vmode')")
# applyLook: v1 색도 맞추기
core=rep(core,"function applyLook(){document.body.classList.toggle('dark',DM);","function applyLook(){document.body.classList.toggle('dark',DM);v1Colors();")
# frame 앞부분을 엔진 값으로 교체
fa=core.index("function frame(){");fb=core.index(" const[cx0,cy]=center()",fa)
core=core[:fa]+r"""function frame(){const now=performance.now()/1000,dt=Math.min(.05,now-prev);prev=now;
 const play=isPlaying(),at=ctx?ctx.currentTime:0,el=play?at-t0:0;PLAY=play;
 if(play&&SV2.t0!==t0){SV2.t0=t0;SV2.mAt=null;SV2.blown=0;window.mdMelt&&mdMelt.state!=='idle'&&mdMelt.reset()}
 if(play&&N.boomAt&&at>=N.boomAt&&SV2.mAt==null){SV2.mAt=now-(at-N.boomAt);if(!SV2.blown){SV2.blown=1;explode(1);window.mdMelt&&mdMelt.go()}}
 if(SV2.mAt!=null&&!play&&now-SV2.mAt>5){SV2.mAt=null;SV2.blown=0}
 const melted=SV2.mAt!=null;
 {const lf=t0+S.dur-at,pm=play&&!melted&&S.mode==='auto'&&!KBONLY&&lf<3.2&&lf>-.5?Math.min(1,Math.max(0,1-lf/3.2)):0;SV2.pre=pm;window.mdMelt&&mdMelt.pre(pm,lf)}
 let target=melted?1:play?Math.max(0,Math.min(1,N.curP||0)):(S.mode==='manual'?S.lever*.5:.12+.05*Math.sin(now*.4));
 heat+=(target-heat)*Math.min(1,dt*4);
 let lo=0,lvv=0;if(ctx&&N&&N.an){const n=N.an.frequencyBinCount;if(!SV2.fd||SV2.fd.length!==n){SV2.fd=new Uint8Array(n);SV2.td=new Uint8Array(N.an.fftSize)}N.an.getByteFrequencyData(SV2.fd);const hb=Math.max(2,Math.round(140/(ctx.sampleRate/2)*n));for(let i=1;i<hb;i++)lo+=SV2.fd[i];lo=lo/(hb-1)/255;N.an.getByteTimeDomainData(SV2.td);let q=0;for(let i=0;i<SV2.td.length;i+=8){const v=(SV2.td[i]-128)/128;q+=v*v}lvv=Math.sqrt(q/(SV2.td.length/8))}
 const kk=Math.max(0,lo-.42)/.58;if(kk-SV2.lastK>.16&&play){kick=Math.max(kick,.6+kk*.4);if(Math.random()<.35+heat*.4)ring()}SV2.lastK=kk;kick*=Math.pow(.02,dt);
 if(!VFX){shake=0;flash=Math.min(flash,.25);strobe=0}
 if(now-SV2.hudT>.08){SV2.hudT=now;
  $v('vPw').textContent=Math.round(heat*100);$v('vTp').textContent=Math.round(290+heat*heat*2510+(melted?2800:0)).toLocaleString();
  const st=$v('vState');const stt=melted?'MELTDOWN':KBONLY?'KEYS ONLY':play?(S.mode==='auto'?'RUN · AUTO':'RUN · LOOP'):'STANDBY';if(st.textContent!==stt){st.textContent=stt;st.classList.toggle('run',play)}
  $v('vLv').textContent=(S.mode==='auto'&&play?Math.round((N.curP||0)*100):Math.round(S.lever*100))+'%';$v('vLvL').textContent=S.mode==='auto'?'출력 (자동)':'출력 레버';
  $v('vTime').textContent=S.mode==='auto'?'T−'+Math.max(0,(play?S.dur-el:S.dur)).toFixed(1):(play?'LOOP '+(el%600).toFixed(0)+'s':'LOOP');
  let nm,fm;if(melted){nm='MELTDOWN · 노심 용융';fm='P(t) → ∞'}else if(play&&fOn()){const a2=fActive(at),c=a2.cur;if(c!=null&&c>=0&&FEQ[c]){nm=`${c+1} / ${NF} · ${FEQ[c].n} · ${FEQ[c].e}`;fm=FEQ[c].f}}
  if(!nm){nm='REACTOR POWER · 원자로 출력';fm=S.mode==='auto'?'P(t) = P₀·e^(g·t),  T = '+S.dur+'s':'P = 레버 '+Math.round(S.lever*100)+'%'}
  if(SV2.nm!==nm+fm){SV2.nm=nm+fm;$v('vEqn').textContent=nm;$v('vEqf').textContent=fm}}
 {const xb=$v('vExp'),rc=REC.on||VREC.on,tx=REC.on?'■ REC 끝내기':VREC.on?'■ 영상 끝내기':'⤴ EXPORT';if(xb.textContent!==tx){xb.textContent=tx;xb.classList.toggle('recing',rc)}}
"""+core[fb:]
core=rep(core,"g.fillStyle=DM?'rgba(0,0,0,.5)':'rgba(0,0,0,.34)';","g.fillStyle=DM?'rgba(0,0,0,.5)':'rgba(0,0,0,.34)';")
core=rep(core,"g.font=`700 ${Math.max(9,R*.055)|0}px \"Courier New\",monospace`;","if(ig>.95){g.font=`700 ${Math.max(9,R*.055)|0}px \"Courier New\",monospace`;")
core=rep(core,"g.fillText(`RODS ${Math.round((1-heat)*100)}% IN`,-R*.95,R*1.12)}","g.fillText(`RODS ${Math.round((1-heat)*100)}% IN`,-R*.95,R*1.12)}}")
core=rep(core,"function center(){const mob=W<=760;if(!introDone)return [W/2,H*(mob?.3:.34)];return mob?[W/2,H*.33]:[(W-412)/2+16,H*.52]}",
 "function mdMobGeo(){const vs=document.body.classList.contains('vshow'),hd=document.querySelector('.vhead'),hb=((hd&&hd.getBoundingClientRect().bottom)||60)+54,pn=$v('vPanel'),bot=vs?H-86:(((pn&&pn.getBoundingClientRect().top)||H*.62)-4),av=Math.max(90,bot-hb),ch=Math.max(34,Math.min(150,av*.24)),z=av-ch,R=Math.max(34,Math.min(W*.3,z/2.5)),cy=Math.min(hb+R*1.3+Math.max(0,z-R*2.5)*.5,bot-ch-R*1.18);window.mdGround=bot;return {cy,R}}function mdPort(){return W<=760&&H>W&&introDone}function center(){const mob=W<=760;if(!introDone)return [W/2,H*(mob?.3:.34)];if(mdPort())return [W/2,mdMobGeo().cy];window.mdGround=0;if(document.body.classList.contains('vshow'))return [W/2,H*.5];if(mob){const pn=$v('vPanel'),top=pn?pn.getBoundingClientRect().top:H*.5;return [W/2,Math.max(110,Math.min(H*.3,(top+60)/2+10))]}const pw=Math.min(460,W*.4)+32;return [(W-pw)/2+8,H*.5]}")
core=rep(core,"R=Math.min(W,H)*(W<=760?.24:.2)*(1+.06*kick)*Math.max(.001,ig)","R=(mdPort()?mdMobGeo().R:W<=760&&introDone&&!document.body.classList.contains('vshow')?Math.min(W*.26,Math.max(60,(($v('vPanel').getBoundingClientRect().top||H*.5)-120)*.42)):Math.min(W,H)*.2)*(1+.06*kick)*Math.max(.001,ig)")
core=rep(core,'heat+=(target-heat)*Math.min(1,dt*4);','if(WP.on||WP.demo)wpTick(now);if(WP.live)target=WP.heatT;heat+=(target-heat)*Math.min(1,dt*4);')   # 배경화면: 시스템 소리
core=rep(core,'function frame(){const now=performance.now()/1000,dt=Math.min(.05,now-prev);prev=now;','function frame(){if(window.__mdFps||window.__wpCity){const t_=performance.now();if(t_-(frame.lt||0)<1000/(window.__wpCity?Math.min(30,window.__mdFps||30):window.__mdFps)-3){requestAnimationFrame(frame);return}frame.lt=t_}const now=performance.now()/1000,dt=Math.min(.05,now-prev);prev=now;')
core=rep(core,'function frame(){if(window.__mdFps||window.__wpCity){','function frame(){if(window.__mdSig&&!(frame.crt||(frame.crt=document.getElementById(\'crt\'))||{classList:{contains:()=>1}}).classList.contains(\'on\')){requestAnimationFrame(frame);return}if(window.__mdFps||window.__wpCity){')   # 타이틀·시그니처 동안 본편 화면 멈춤
core=rep(core,'function size(){dpr=Math.min(2,devicePixelRatio||1);','function size(){dpr=Math.min(2,devicePixelRatio||1)*(window.__mdQ||1);')
core=rep(core,'const kk=Math.max(0,lo-.42)/.58;','if(WP.live)lo=WP.lo;const kk=Math.max(0,lo-.42)/.58;')
core=rep(core,'v=Math.max(v,kick*.35*(.5+.5*Math.sin(h*.7+now*3)));','v=Math.max(v,kick*.35*(.5+.5*Math.sin(h*.7+now*3)));if(WP.live){v=Math.max(v,((k+WP.hatN)%3===0?WP.hat*.85:WP.hat*.18)+WP.snr*.35)}')
core=rep(core,"if(WP.live){v=Math.max(v,((k+WP.hatN)%3===0?WP.hat*.85:WP.hat*.18)+WP.snr*.35)}","if(WP.live){v=Math.max(v,((k+WP.hatN)%3===0?WP.hat*.85:WP.hat*.18)+WP.snr*.35)}else if((SV2.hat||0)>.02||(SV2.snr||0)>.02){v=Math.max(v,((k+(SV2.hatN||0))%3===0?(SV2.hat||0)*.85:(SV2.hat||0)*.18)+(SV2.snr||0)*.35)}")
core=rep(core,'if(shake>0){sx=(Math.random()-.5)*34*shake;','if(!FXS.shake)shake=0;if(shake>0){sx=(Math.random()-.5)*34*shake;')
core=rep(core,'if(heat>.8){sx+=','if(heat>.8&&FXS.shake){sx+=')
core=rep(core,'if(flash>0){const f=DM?','if(!FXS.flash)flash=0;if(flash>0){const f=DM?')
core=rep(core,'if(kk-SV2.lastK>.16&&play)','if(kk-SV2.lastK>.16&&(play||WP.live))')

a=t.index("// ---------- 인트로: 옛날 컴퓨터 부팅 + 소리 ----------");b=t.index("// ---------- 튜토리얼 ----------")
intro=t[a:b]
intro=intro.replace("$('swIntro')","$v('vIntro')")
intro=rep(intro,"setTimeout(()=>{it.remove();moveInd($('seg1'));moveInd($('seg2'));glassEls.clear();document.querySelectorAll('.glass').forEach(el=>LQ?buildFilter(el):applyGlass(el));if(LS.get('tut')!=='done')startTut()},900)}",
 "setTimeout(()=>{it.remove();moveInd($v('vSeg1'));moveInd($v('vSeg2'));if(LS.get('tut')!=='done')startTut()},900)}")
intro=rep(intro,"addEventListener('keydown',e=>{if(introDone)return;if(!powered){if(e.key==='Escape')endIntro();else powerOn(true);return}if(e.key==='Enter'&&$('intro').classList.contains('s4'))endIntro();if(e.key==='Escape')endIntro()});",
 "addEventListener('keydown',e=>{if(introDone||window.__mdTitle)return;e.stopImmediatePropagation();if(apRes&&/^(y|Y|ㅛ|Enter| )$/.test(e.key)){e.preventDefault();approve('user');return}if(e.target&&e.target.id==='opIn'){if(e.key==='Enter'){e.preventDefault();opSubmit()}if(e.key!=='Escape')return}if(e.key===' ')e.preventDefault();if(!powered){if(e.key==='Escape')endIntro();else powerOn(true);return}if(e.key==='Enter'&&$('intro').classList.contains('s4'))endIntro();if(e.key==='Escape')endIntro()},true);")
ba=intro.index('async function boot(){');bb=intro.index('function ignite(){',ba)
_boot=open(B+'prologue.js').read()+open(B+'boot_main.js').read();open(B+'boot.js','w').write(_boot)
intro=intro[:ba]+_boot+intro[bb:]
intro=rep(intro,'let AC=null,AM=null,fan=null,booting=false;','let bootLimiter=null;let AC=null,AM=null,fan=null,booting=false;')
intro=rep(intro,'AM=AC.createGain();AM.gain.value=.55;','bootLimiter=c;AM=AC.createGain();AM.gain.value=.55*VOL.intro;')   # 인트로 소리 음량
intro=rep(intro,"setTimeout(()=>{try{AC.close()}catch(e){}},2600)","(EGG_LOCK&&setTimeout(()=>{try{AC.close()}catch(e){}},2600))")   # 인트로 소리판은 닫지 않음 (CORE-13 통신음이 재사용)
intro=rep(intro,"let powered=false;function powerOn(withSound){if(powered)return;powered=true;","let powered=false;function powerOn(withSound){if(powered)return;powered=withSound?'snd':'mute';")
intro=rep(intro,"function endIntro(){if(introDone)return;introDone=true;","function endIntro(){if(introDone)return;introDone=true;try{idleIntroEnd();titleWaiting=false;idleUnlock()}catch(e){}")
intro=rep(intro,"async function typeCmd(txt,spd=55){","async function typeCmd(txt,spd=55){")
intro=intro.replace("$('","$v('")

a=t.index("// ---------- 튜토리얼 ----------");b=t.index("})();\n</script>",a)
tut=t[a:b]
for x,y in [("$('tcard')","$v('vtcard')"),("$('tut')","$v('vtut')"),("$('spot')","$v('vspot')"),("$('tx')","$v('vtx')"),("$('dots')","$v('vdots')"),("$('tPrev')","$v('vtPrev')"),("$('tNext')","$v('vtNext')"),("$('tp2')","$v('vtp2')"),("$('panel')","$v('vPanel')"),("$('helpB')","$v('vHelp')"),("class=\"tx\" id=\"tx\"","id=\"vtx\""),("id=\"tp2\"","id=\"vtp2\"")]:
    tut=tut.replace(x,y)
tut=rep(tut,'const full=st.b,','const full=(window.mdTr||(x=>x))(st.b),')
sa=tut.index("const STEPS=[");sb=tut.index("];",sa)+2
tut=tut[:sa]+r"""const STEPS=[];
const STEPS_EASY=[
 {t:'안녕하세요!',b:'칼리예요! 🐾 여기는 원자로 제어실이에요. 어려운 건 제가 다 숨겨 뒀어요. 딱 세 가지만 하면 음악이 만들어져요.',k:'wave',el:()=>{const[cx,cy]=center(),r=Math.min(W,H)*.2*1.25;return {left:cx-r,top:cy-r,width:r*2,height:r*2,round:'50%'}}},
 {t:'① 분위기 고르기',b:'마음에 드는 카드를 하나 눌러요. 이름만 보고 골라도 괜찮아요. 누르면 소리가 통째로 바뀌어요.',el:'#pre',tab:'listen'},
 {t:'② 재생',b:'이 버튼을 누르면 소리가 나요. 한 번 더 누르면 멈춰요. 키보드 스페이스바도 돼요!',k:'happy',el:'#go'},
 {t:'③ 손잡이',b:'손잡이를 좌우로 밀어 보세요. 긴장감, 밝기, 거칠기… 하나만 움직여도 소리가 확 바뀌어요. 망쳐도 괜찮아요, 처음 상태로 버튼이 있어요.',k:'happy',el:'#macros',tab:'listen'},
 {t:'터뜨려 보기',b:'더 놀고 싶으면 연주하기 칸에서 폭발 버튼을 눌러 보세요. 노심이 같이 번쩍여요!',k:'wow',el:'#fxp',tab:'play'},
 {t:'내 곡 만들기',b:'편집 칸에서는 구간 카드를 넣고, 드럼 · 베이스 · 멜로디 · 세기를 골라 끼우면 곡이 완성돼요. 🎲 곡 통째로 만들기를 누르면 한 번에 만들어 줘요.',k:'happy',el:'#p-edit .ed-tl',tab:'edit'},
 {t:'전문가 모드',b:'더 섬세하게 만들고 싶어지면 여기를 눌러 전문가 모드로 바꿔요. 비트, 수식, 필터까지 다 열려요. 언제든 다시 돌아올 수 있어요. 🐾',k:'wave',el:'#vModeChip',round:'4px'}];
const STEPS_PRO=[
 {t:'원자로 노심',b:'안녕하세요, 칼리예요! 🐾 오늘 원자로 안내를 맡았어요. 이게 노심 뚜껑인데요, 킥이 치면 물결이 퍼지고 스네어·하이햇에도 들썩여요. 출력이 72%를 넘으면 경광등이 돌아가니까 조심하세요!',k:'wave',el:()=>{const[cx,cy]=center(),r=Math.min(W,H)*(mob()?.2:.2)*1.25;return {left:cx-r,top:cy-r,width:r*2,height:r*2,round:'50%'}}},
 {t:'분위기 고르기',b:'먼저 분위기를 하나 골라 주세요. 누르기만 하면 소리 설정이 한 번에 바뀌어요.',el:'#pre',tab:'listen'},
 {t:'재생 방식',b:'멜트다운은 출력이 저절로 올라가다가 마지막에 노심이 터지고 모니터까지 나가 버려요. 화면을 누르면 다시 켜져요. 루프 잼은 터지지 않고 계속 돌아서, 레버로 직접 조절하시면 돼요.',k:'wow',el:'#mode',tab:'listen'},
 {t:'RUN',b:'이 버튼으로 재생하고 멈춰요. 키보드 스페이스바를 눌러도 돼요!',k:'happy',el:'#go'},
 {t:'출력 레버',b:'루프 잼에서는 이 레버를 끌어서 출력을 올리고 내려요. 오른쪽 숫자는 멜트다운까지 남은 시간이에요.',el:'.vlever'},
 {t:'큰 손잡이',b:'손잡이 하나로 여러 소리가 한꺼번에 바뀌어요. 재생하면서 돌려 보세요, 꽤 재밌어요!',k:'happy',el:'#macros',tab:'listen'},
 {t:'네 개의 탭',b:'듣기 · 만들기 · 연주하기 · 편집, 네 칸이 있어요. 비트랑 원곡 수식, 소리 조절, 필터는 만들기 안에, 곡 전체를 짜는 건 편집 안에 있어요.',el:()=>mob()?'.vtab':'#vSeg1'},
 {t:'만들기 안의 다섯 칸',b:'비트는 16칸 드럼 시퀀서, 원곡 수식은 13가지 공식을 켜고 끄는 곳, 소리 조절은 소리마다 수식과 세부 값, 필터·EQ는 음색, 계기판은 출력 곡선을 손으로 그리는 곳이에요.',el:'#vSub',tab:'make'},
 {t:'세부 값',b:'전문가 모드에서는 숫자 칸에 값을 직접 넣을 수 있어요. 솔로로 한 소리만 듣고 다듬으면 편해요. 되돌리기는 언제든 돼요.',k:'happy',el:'#vSub',tab:'make'},
 {t:'곡 편집',b:'편집 칸은 곡 전체를 짜는 곳이에요. 구간 블록을 늘어놓고 노트 · 드럼 · 오토메이션을 찍은 뒤 WAV · MP3로 내보내요. 스페이스바로 곡 재생, Ctrl+Z로 되돌리기.',el:'#p-edit .ed-tl',tab:'edit'},
 {t:'단축키',b:'스페이스바 재생, 1~9 효과음, 연주하기의 건반은 키보드로 치고 Z·X로 옥타브를 바꿔요.',el:'#go'},
 {t:'효과음 패드',b:'폭발, 경보, 정전… 누르는 순간 노심 연출도 같이 터져요! 숫자 키 1~9로도 칠 수 있어요.',k:'wow',el:'#fxp',tab:'play'},
 {t:'내보내기',b:'MP3 녹음, 쇼츠용 세로 영상, 링크 공유, 설정 저장까지 여기 다 모여 있어요.',el:'#vExp'},
 {t:'야간 근무',b:'밤에 작업하실 땐 달 버튼을 눌러 주세요. 눈부신 섬광은 줄이고, 오로라랑 불씨가 떠다니는 전용 연출로 바뀌어요.',k:'happy',el:'#vDark',round:'4px'},
 {t:'설정',b:'톱니바퀴를 누르면 설정이 나와요. 일반 · 그래픽 · 소리 · 정보, 네 칸으로 나뉘어 있어요. 화면이 버벅이면 그래픽 칸에서 성능을 낮춰 보세요.',el:'#vSet',round:'4px'},
 {t:'경보가 부담되면',b:'사이렌은 소리 칸, 붉은 경고 띠랑 번쩍임은 그래픽 칸에서 끌 수 있어요. 배경화면이랑 앱 설치는 정보 칸에 있어요. 그럼 즐거운 작업 되세요! 🐾',k:'wave',el:'#vSet',round:'4px'}];"""+tut[sb:]
tut=tut.replace("if(st.tab&&tab!==st.tab)setTab(st.tab);","if(st.tab&&vt!==st.tab)vTab(st.tab,1);")
tut=tut.replace("function startTut(){openSheet(null);","function startTut(){vSheet(null);vShow(false);STEPS.length=0;STEPS.push(...(document.body.classList.contains('easy')?STEPS_EASY:STEPS_PRO));")
tut=rep(tut,"c.style.left=left+'px';c.style.top=top+'px'","top=Math.max(12,Math.min(vh-ch-12,top));c.style.left=left+'px';c.style.top=top+'px'")
tut=rep(tut,"$v('vPanel').classList.remove('min');","$v('vPanel').classList.remove('min');{let el0=typeof st.el==='function'?st.el():st.el;if(typeof el0==='string'){const e0=document.querySelector(el0);if(e0&&e0.closest('#vBody'))setTimeout(()=>e0.scrollIntoView({block:'center'}),st.tab?200:0)}}")
tut=tut.replace(",first?0:st.tab?320:40);",",first?60:st.tab?380:60);")
tut=tut.replace("if(LQ){glassEls.delete(c);buildFilter(c)}","")
tut=rep(tut,"$v('vdots').innerHTML=STEPS.map","karlySay(st,Math.ceil(full.length/2)*22+60);$v('vdots').innerHTML=STEPS.map")   # 칼리 말하기
tut=tut.replace("snd('key')","snd('key')")

glue=open(B+'glue_head.js').read()
glue+="""
// ---------- 모니터 색 · 배경 ----------
const FXS={shake:true,flash:true};
const THEMES=[
 {id:'green',n:'그린',stops:[[0,[110,255,150]],[.5,[170,255,130]],[.7,[255,205,70]],[.87,[255,70,40]],[1,[255,240,220]]]},
 {id:'amber',n:'앰버',stops:[[0,[255,184,72]],[.5,[255,206,112]],[.7,[255,135,40]],[.87,[255,60,30]],[1,[255,245,225]]]},
 {id:'cyan',n:'청록',stops:[[0,[100,240,255]],[.5,[150,250,255]],[.7,[255,205,80]],[.87,[255,70,40]],[1,[255,245,230]]]},
 {id:'white',n:'화이트',stops:[[0,[215,230,245]],[.5,[240,245,255]],[.8,[255,160,150]],[1,[255,255,255]]]},
 {id:'violet',n:'바이올렛',stops:[[0,[195,145,255]],[.5,[225,155,255]],[.7,[255,90,170]],[.87,[255,50,80]],[1,[255,235,245]]]}];
const PATS=[{id:'grid',n:'방사형 격자'},{id:'hex',n:'벌집'},{id:'stars',n:'우주'},{id:'circuit',n:'회로 기판'},{id:'scan',n:'CRT 스캔'},{id:'none',n:'없음'}];
let VT=THEMES.find(x=>x.id===LS.get('theme'))||THEMES[0],PAT=LS.get('pat')||'grid',PLAY=false;
const SV2={t0:null,mAt:null,blown:0,fd:null,td:null,lastK:0,hudT:0,nm:''};
function v1Colors(){const b=VT.stops[0][1],r=document.documentElement.style,c='#'+b.map(v=>v.toString(16).padStart(2,'0')).join(''),a=x=>`rgba(${b},${x})`;
 r.setProperty('--glow',c);r.setProperty('--ink',c);r.setProperty('--dim',a(.6));r.setProperty('--line',a(.4));r.setProperty('--pan','rgba(0,8,4,.9)');r.setProperty('--bg','#000');r.setProperty('--yel','#ffd166');r.setProperty('--red','#ff5a3c');r.setProperty('--accD',a(.18));r.setProperty('--vline',a(DM?.32:.55));
 try{applyTheme('crt')}catch(e){}}
"""
code=glue+"\n"+core+"\nrequestAnimationFrame(frame);\ndocument.addEventListener('click',e=>{if(SV2.mAt!=null&&!isPlaying()&&e.target.closest&&e.target.closest('.pc,#mode,#go,#rnd,#reset')){SV2.mAt=null;SV2.blown=0}},true);\n"+intro+"\n"+tut+"\n"+open(B+'idle.js').read()+"\n"+open(B+'egg.js').read()+"\n"+open(B+'wp.js').read()+"\n"+open(B+'karly_data.js').read()+"\n"+open(B+'elli_data.js').read()+"\n"+open(B+'karly.js').read()+"\n"+open(B+'gl_sig.js').read()+"\n"+open(B+'core3d.js').read()+"\n"+open(B+'crtfx.js').read()+"\n"+open(B+'crtmon.js').read()+"\n"+open(B+'gridfx.js').read()+"\n"+open(B+'ctrlamb.js').read()+"\n"+open(B+'uifx.js').read()+"\n"+open(B+'modes.js').read()+"\n"+open(B+'meltfx.js').read()+"\n"+open(B+'labgate.js').read()+"\n"+open(B+'shift3.js').read()+"\n"+open(B+'pause.js').read()+"\n"+open(B+'mobui.js').read()+"\n"+open(B+'hints.js').read()+"\n"+open(B+'share.js').read()+"\n"+open(B+'news.js').read()+"\n"+open(B+'ach.js').read()+"\n"+open(B+'disp.js').read()+"\n"+open(B+'editor.js').read()+"\n"+open(B+'city.js').read()+"\n"+open(B+'city_people.js').read()+"\n"+'window.MD_RAIN="'+__import__('base64').b64encode(open(B+'rain_loop.mp3','rb').read()).decode()+'";'+"\n"+open(B+'city_sfx.js').read()+"\n"+open(B+'city_plus.js').read()+"\n"+open(B+'city3d.js').read()+"\n"+open(B+'splash.js').read()+"\n"+open(B+'wpcity.js').read()+"\n"+open(B+'glue_tail.js').read()
code=code.replace("if(LS.get('tut')!=='done')startTut()},900)","mdModeGate(()=>{if(LS.get('tut')!=='done')startTut()})},900)",1)
assert 'mdModeGate(()=>' in code
code=code.replace("$v('skipB').addEventListener('click',endIntro);","$v('skipB').addEventListener('click',()=>{if(window.mdJumpTitle){if(!powered){/*SKIPPRE*/}mdJumpTitle()}else endIntro()});",1)
assert 'if(window.mdJumpTitle){if(!powered)' in code
code=code.replace("if(e.key==='Escape')endIntro()},true);","if(e.key==='Escape'){if(window.mdJumpTitle&&!$v('intro').classList.contains('s4'))mdJumpTitle();else endIntro()}},true);",1)
assert "mdJumpTitle();else endIntro()}},true)" in code
# v1 스크립트 블록 끝(마지막 '}\n</script>' 앞)에 넣기
end=s.index("}\n</script>\n<script type=\"text/plain\" id=\"lamesrc\">")
s=s[:end]+code+"\n"+s[end:]
import json as _j
import subprocess as _sp;_sp.run(['python3',B+'lab/patch.py'],check=True)
_d=_j.load(open(B+'i18n_dict.json'));_d['r']=_j.load(open(B+'i18n_rich.json'))
_code=open(B+'i18n.js').read().replace('__I18N__',_j.dumps(_d,ensure_ascii=False).replace('<','\\u003c'))
import gzip as _gz,base64 as _b64,sys as _sys
_sys.path.insert(0,B);import i18n_src as _is
_src=_is.build_src();_gzb=lambda o:_b64.b64encode(_gz.compress(_j.dumps(o,ensure_ascii=False).encode('utf8'),9,mtime=0)).decode()
_X={'s':_gzb(_src),'l':{}}
for _L in ['ja','zh-CN','zh-TW','vi','ru','ar','id','tr','es','pt','fr','de','th','hi']:
  _a=_is.load_tr(_L,_src)
  if _a:
    _miss=sum(1 for x in _a if not x);_X['l'][_L]=_gzb(_a);print('i18n',_L,'missing',_miss)
_code=_code.replace('__I18NX__',_j.dumps(_X))
_h=s.index('</head>');s=s[:_h]+'<script>'+_code+'</script>\n'+s[_h:]
s=s.replace('<meta name="theme-color" content="#000000">','<meta name="theme-color" content="#020804">\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="icons/favicon-64.png">\n<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="MELTDOWN">',1)
_U='https://oliver0708.github.io/meltdown-project/'
_og=('<meta name="description" content="수식만으로 만드는 원자로 멜트다운 사운드 신시사이저. 분위기를 고르고 재생한 뒤 큰 손잡이로 리믹스하고, MP3·쇼츠 영상으로 저장하세요.">\n'
 '<meta property="og:type" content="website"><meta property="og:site_name" content="KARLY &amp; ELLI WORKSHOP">\n'
 '<meta property="og:title" content="PROJECT MELTDOWN · 멜트다운 사운드 신시사이저">\n'
 '<meta property="og:description" content="수식만으로 만드는 원자로 멜트다운 사운드. 분위기 고르고 ▶ 재생, 손잡이로 리믹스, MP3·영상 저장, 배경화면까지.">\n'
 '<meta property="og:url" content="'+_U+'"><meta property="og:image" content="'+_U+'icons/og-image.png">\n'
 '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="녹색 원자로 노심과 PROJECT MELTDOWN 제목">\n'
 '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="'+_U+'icons/og-image.png">\n')
s=s.replace('<link rel="manifest"',_og+'<link rel="manifest"',1)
import datetime as _dt,os as _os
_root=_os.path.dirname(_os.path.abspath(OUT));_ver=(_dt.datetime.utcnow()+_dt.timedelta(hours=9)).strftime('%m%d-%H%M%S')
import shutil as _sh;_sh.copyfile(B+'mdgl.js',_os.path.join(_root,'mdgl.js'))
open(_os.path.join(_root,'sw.js'),'w').write(open(B+'sw.js').read().replace('__VER__',_ver))
open(_os.path.join(_root,'manifest.webmanifest'),'w').write(_j.dumps({'name':'PROJECT MELTDOWN · 멜트다운 사운드 신시사이저','short_name':'MELTDOWN','description':'수식만으로 만드는 원자로 멜트다운 사운드 신시사이저','lang':'ko','start_url':'./','scope':'./','id':'./','display':'standalone','orientation':'any','background_color':'#000000','theme_color':'#020804',
 'icons':[{'src':'icons/icon-192.png','sizes':'192x192','type':'image/png'},{'src':'icons/icon-512.png','sizes':'512x512','type':'image/png'},{'src':'icons/icon-maskable-512.png','sizes':'512x512','type':'image/png','purpose':'maskable'}]},ensure_ascii=False,indent=1))
# MP3에 곡 정보(ID3) · 공유 문구 번역
_a="REC.blob=new Blob(e.data.done,{type:'audio/mpeg'})";assert s.count(_a)==1,'mp3 blob'
s=s.replace(_a,"REC.blob=new Blob((window.mdID3?[mdID3((window.MD_LANG==='ko'?'멜트다운 리믹스':(window.mdX||String)('Meltdown remix'))+' '+new Date().toISOString().slice(0,10))]:[]).concat(e.data.done),{type:'audio/mpeg'})")
_a="navigator.share({title:'멜트다운 리믹스',text:'수식으로 만든 멜트다운 리믹스 들어봐',url})";assert s.count(_a)==1,'share'
s=s.replace(_a,"navigator.share({title:window.MD_LANG==='ko'?'멜트다운 리믹스':(window.mdX||String)('Meltdown remix'),text:window.MD_LANG==='ko'?'수식으로 만든 멜트다운 리믹스 들어봐':(window.mdX||String)('Listen to this meltdown remix made from math'),url})")
# 내가 만든 곡: 저장한 리믹스마다 링크 공유 + 링크에 이름 담기
def _r(a,b):
  global s
  assert s.count(a)==1,('song share',a[:50]);s=s.replace(a,b)
_r("let memT=0;function remember(){clearTimeout(memT);memT=setTimeout(()=>{updLink();try{localStorage.setItem('meltdown-now',JSON.stringify(S))}catch(e){}},300)}","let memT=0;function remember(){window.edDirty?.();clearTimeout(memT);memT=setTimeout(()=>{updLink();if(window.edFlush)return window.edFlush();try{localStorage.setItem('meltdown-now',JSON.stringify(S))}catch(e){}},300)}")
_r("<button class=\"btn\" data-load=\"${i}\">불러오기</button><button class=\"btn\" data-del=\"${i}\">삭제</button>","<button class=\"btn\" data-load=\"${i}\">불러오기</button><button class=\"btn\" data-link=\"${i}\">링크</button><button class=\"btn\" data-del=\"${i}\">삭제</button>")
_r("$('ls').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=saved();","$('ls').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const a=saved();  if(b.dataset.link){const it=a[b.dataset.link],keep=S;let t='';try{S=clean(it.s)||keep;t=await packState()}catch(e2){}S=keep;if(t){shareLink(SITE+'#r='+t+'&n='+encodeURIComponent(it.n.slice(0,40)));if(window.mdAch)mdAch('share')}return}")
_r("function shareLink(){const url=LINK;","function shareLink(u){const url=typeof u==='string'?u:LINK;")
_r("const n=await unpackState(m[1]);if(n){S=n;sync();document.querySelectorAll('.pc.on').forEach(b=>b.classList.remove('on'));toast('공유받은 리믹스를 불러왔어요. ▶ 재생을 눌러 들어보세요.')}","const n=await unpackState(m[1]);if(n){S=n;sync();document.querySelectorAll('.pc.on').forEach(b=>b.classList.remove('on'));const nm=((location.hash||'').match(/[#&]n=([^&]+)/)||[])[1];let nn='';try{nn=nm?decodeURIComponent(nm).slice(0,40):''}catch(e3){}if(nn){try{$('nm').value=nn}catch(e3){}toast(window.MD_LANG==='ko'?`\"${nn}\" 리믹스를 불러왔어요. ▶ 재생을 눌러 들어보세요.`:`Loaded \"${nn}\". Press ▶ Play to listen.`)}else toast('공유받은 리믹스를 불러왔어요. ▶ 재생을 눌러 들어보세요.')}")
# 해상도·화면 모드: 다른 어떤 스크립트보다 먼저 (<head> 맨 앞)
import re as _re
_m=_re.search(r'<meta charset="?utf-8"?>',s,_re.I);assert _m,'charset'
s=s[:_m.end()]+'<script>'+open(B+'audio_route.js',encoding='utf8').read()+'</script><script>'+open(B+'disp_head.js',encoding='utf8').read()+'</script>'+s[_m.end():]
# 편집 탭: 엔진 훅
_r("if(x.ramp)for(const k in x.ramp)S[k]=lerp(x.ramp[k][0],x.ramp[k][1],pr);","if(x.ramp)for(const k in x.ramp)S[k]=lerp(x.ramp[k][0],x.ramp[k][1],pr);if(x.ed&&window.edAuto)edAuto(x,pr);")
_r("if(!sg.loop&&bar>=sg.total){if(!PL.ending){","if(!sg.loop&&bar>=sg.total){if(!PL.ending&&!(window.edEnd&&edEnd())){")
_r("if(document.body.classList.contains('vshow'))return [W/2,H*.5];","if(document.body.classList.contains('vshow'))return window.MD_WP&&window.__wpCX!=null?[W*window.__wpCX,H*window.__wpCY]:[W/2,H*.5];")
_r("Math.min(W,H)*.2)*(1+.06*kick)","Math.min(W,H)*.2*(window.MD_WP?window.__wpCS||1:1))*(1+.06*kick)")
_r("if(!powered){if(e.key==='Escape')endIntro();else powerOn(true);return}","if(!powered){if(e.key==='Escape'){if(window.mdJumpTitle)mdJumpTitle();else endIntro()}else powerOn(true);return}")
_r("function patAt(i){const bar=Math.floor(i/16);","function patAt(i){if(PL&&PL.sg&&PL.sg.ed&&window.edPat){const q=edPat(i);if(q)return q}const bar=Math.floor(i/16);")
_r("Q.push([tt,st,PT.name,Math.floor(stepI/16)]);","if(PL&&PL.sg&&PL.sg.ed&&window.edLead)edLead(tt,stepI,sd);Q.push([tt,st,PT.name,Math.floor(stepI/16)]);")
_r(":S[k]}return o}",":S[k]}if(S.ED)o.ED=S.ED;return o}")
_r("s.root=Math.round(s.root);return s}","s.root=Math.round(s.root);if(o.ED){if(window.edClean){const e=edClean(o.ED);if(e)s.ED=e}else if(typeof o.ED==='object')s.ED=o.ED}return s}")
_r("if(PL){PL=null;songUI()}","if(PL){if(PL.sg&&PL.sg.ed&&window.edRestore)edRestore();PL=null;songUI()}")
# 작은 계기판 그림판들: 화면 배율 3(아이폰)에서도 2배까지만 → 메모리·그리기 부담 줄임
_n=s.count(',dpr=devicePixelRatio||1;');assert _n>=4,_n
s=s.replace(',dpr=devicePixelRatio||1;',',dpr=Math.min(2,devicePixelRatio||1);')
# 동작 줄이기 사용자: 애니메이션을 없애면 '서서히 나타나는' 요소가 영영 안 보이므로, 대신 즉시 끝난 상태로
_rm='prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}'
assert s.count(_rm)==1,'reduced-motion rule'
s=s.replace(_rm,'prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:.01ms!important;transition-delay:0s!important}}')
_mf='<link rel="manifest" href="manifest.webmanifest">'
s=s.replace(_mf,'').replace('<meta charset="utf-8">','<meta charset="utf-8">'+_mf,1)
s=rep(s,_mf,_mf+'<script>'+open(B+'storage.js').read()+'</script>')
s=rep(s,open(B+'editor.js').read(),open(B+'editor.js').read()+'\n'+open(B+'backup.js').read())
open(OUT,'w').write(s)
import wp_pack;print('wallpaper ->',wp_pack.make(OUT,B))
print('built',OUT,len(s))
# 공방 시그니처 독립 모듈도 같은 원본으로 다시 생성
import importlib.util as _iu
_spec=_iu.spec_from_file_location('build_sig',_os.path.join(_os.path.dirname(_os.path.abspath(__file__)),'..','sigbuild','build_sig.py'));_bs=_iu.module_from_spec(_spec);_spec.loader.exec_module(_bs);print('signature',_bs.build())
