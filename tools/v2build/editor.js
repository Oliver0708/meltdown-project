// ---------- 편집 탭: 곡 구성 타임라인 · 피아노롤 · 드럼 · 오토메이션 ----------
// 곡 데이터는 S.ED 에 담겨서 저장·공유 링크·내 리믹스에 같이 들어감
// 재생은 기존 곡 엔진(PL / songTick)을 그대로 쓰고, 아래 훅 4개만 엔진에 꽂음
//   edPat(stepI)  → 구간별 여러 마디 드럼·베이스 패턴
//   edLead(t,stepI,sd) → 리드 음 예약
//   edAuto(x,pr)  → 오토메이션 곡선 적용(+ 기록)
//   edClean(o)    → 불러온 데이터 검사
(function(){
 const L=(ko,en)=>window.MD_LANG==='ko'?ko:(window.mdX||String)(en);
 const STEPS=16,MAXSEC=32,MAXBARS=16,MAXTOTAL=256,LEADROWS=15,BASSROWS=8;
 const COLORS=['#7dff9a','#7fd3ff','#ffd27f','#ff9a7f','#c79bff','#9affea'];
 const LANES=()=>[
  ['lever',L('출력 레버','Power lever')],['hi',L('필터 밝기','Filter brightness')],
  ['M.ten',L('긴장감','Tension')],['M.tone',L('밝기','Brightness')],['M.grit',L('거칠기','Grit')],['M.space',L('공간','Space')],['M.beat',L('비트','Beat')]];
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const isArr=Array.isArray;
 // ── 데이터
 function newSec(n,bars){return {n:n||'A',bars:bars||4,c:0,D:[S.D.map(r=>r.slice())],B:[S.B.slice()],L:[],auto:{},on:null,fx:-1}}
 function newSong(){return {bpm:S.bpm,boom:1,loop:0,lead:{vol:.5,wave:'sawtooth'},sec:[newSec(L('인트로','Intro'),4)]}}
 // 프리셋·처음 상태로 등으로 소리 설정(S)이 통째로 바뀌어도 곡은 남겨 둠
 let EDKEEP=null;
 function ED(){if(!S.ED)S.ED=EDKEEP||newSong();EDKEEP=S.ED;return S.ED}
 window.edClean=function(o){if(!o||typeof o!=='object'||!isArr(o.sec))return undefined;
  const out={bpm:clamp(+o.bpm||150,60,220),boom:o.boom?1:0,loop:o.loop?1:0,lead:{vol:clamp(+(o.lead&&o.lead.vol)||.5,0,1),wave:['sawtooth','square','triangle','sine'].includes(o.lead&&o.lead.wave)?o.lead.wave:'sawtooth'},sec:[]};
  let tot=0;
  for(const q of o.sec.slice(0,MAXSEC)){if(!q||typeof q!=='object')continue;const bars=clamp(Math.round(+q.bars||4),1,MAXBARS);if(tot+bars>MAXTOTAL)break;tot+=bars;
   const sec={n:String(q.n||'').slice(0,24)||'?',bars,c:clamp(Math.round(+q.c||0),0,COLORS.length-1),D:[],B:[],L:[],auto:{},on:null,fx:Number.isInteger(q.fx)&&q.fx>=0&&q.fx<(typeof FXL!=='undefined'?FXL.length:9)?q.fx:-1};
   if(isArr(q.D))sec.D=q.D.slice(0,MAXBARS).filter(d=>isArr(d)&&d.length===4&&d.every(r=>isArr(r)&&r.length===STEPS)).map(d=>d.map(r=>r.map(v=>v?1:0)));
   if(isArr(q.B))sec.B=q.B.slice(0,MAXBARS).filter(b=>isArr(b)&&b.length===STEPS).map(b=>b.map(v=>Number.isInteger(v)&&v>=0&&v<BASSROWS?v:-1));
   if(isArr(q.L))sec.L=q.L.slice(0,1024).filter(n=>isArr(n)&&n.length>=3).map(n=>[clamp(Math.round(+n[0]||0),0,bars*STEPS-1),clamp(Math.round(+n[1]||0),0,LEADROWS-1),clamp(Math.round(+n[2]||1),1,64),clamp(+(n[3]==null?1:n[3]),.1,1)]);
   if(q.auto&&typeof q.auto==='object')for(const [k] of LANES()){const a=q.auto[k];if(isArr(a))sec.auto[k]=a.slice(0,256).filter(p=>isArr(p)&&p.length===2).map(p=>[clamp(+p[0]||0,0,1),clamp(+p[1]||0,0,1)]).sort((x,y)=>x[0]-y[0])}
   if(q.on&&typeof q.on==='object'){sec.on={};LAYERS.forEach(id=>{if(id in q.on)sec.on[id]=q.on[id]?1:0})}
   out.sec.push(sec)}
  if(!out.sec.length)return undefined;return out};
 // 시작할 때 저장본에서 온 곡은 편집기가 뜬 뒤 한 번 더 검사
 if(S.ED){const c=window.edClean(S.ED);if(c)S.ED=c;else delete S.ED}
 // ── 엔진 훅
 const total=ed=>ed.sec.reduce((a,x)=>a+x.bars,0);
 function secAt(bar){const sg=PL&&PL.sg;if(!sg||!sg.ed)return null;if(sg.loop)bar=((bar%sg.total)+sg.total)%sg.total;for(const x of sg.sec)if(bar>=x.b0&&bar<x.b0+x.bars)return x;return null}
 window.edPat=function(i){const bar=Math.floor(i/STEPS),x=secAt(bar);if(!x)return null;const q=x.ed,rb=bar-x.b0;
  const D=q.D.length?q.D[rb%q.D.length]:S.D,B=q.B.length?q.B[rb%q.B.length]:S.B;return {D,B,name:q.n}};
 const deg2semi=d=>SCALE[d%7]+12*Math.floor(d/7);
 function leadNote(t,deg,dur,vel){if(!ctx||!N)return;const ed=ED(),f=220*2**((S.root+deg2semi(deg))/12);
  if(!N.leadG){N.leadG=ctx.createGain();N.leadG.gain.value=1;N.leadG.connect(N.pre)}
  N.leadG.gain.setTargetAtTime((S.ON.lead===0?0:1)*ed.lead.vol*.22,t,.02);
  const o=ctx.createOscillator(),o2=ctx.createOscillator(),fl=ctx.createBiquadFilter(),a=ctx.createGain();o.type=o2.type=ed.lead.wave;o.frequency.value=f;o2.frequency.value=f*1.006;
  fl.type='lowpass';fl.Q.value=4;const pk=1200+3800*(N.curP||0);fl.frequency.setValueAtTime(pk*1.8,t);fl.frequency.exponentialRampToValueAtTime(Math.max(300,pk*.5),t+Math.min(dur,.35));
  a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(.55*vel,t+.008);a.gain.setTargetAtTime(.32*vel,t+.02,.08);a.gain.setTargetAtTime(0,t+dur,.05);
  o.connect(fl);o2.connect(fl);fl.connect(a).connect(N.leadG);o.start(t);o2.start(t);o.stop(t+dur+.4);o2.stop(t+dur+.4);
  try{N.pitch&&(N.pitch.lead=f)}catch(e){}}
 window.edLeadNote=leadNote;
 window.edLead=function(t,i,sd){const bar=Math.floor(i/STEPS),x=secAt(bar);if(!x)return;const q=x.ed,ls=(bar-x.b0)*STEPS+(i%STEPS);
  for(const n of q.L)if(n[0]===ls)leadNote(t,n[1],Math.max(.06,n[2]*sd*.95),n[3]||1)};
 function curve(pts,x){if(!pts||!pts.length)return null;if(x<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++)if(x<=pts[i][0]){const a=pts[i-1],b=pts[i],t=(x-a[0])/Math.max(1e-6,b[0]-a[0]);return a[1]+(b[1]-a[1])*t}return pts[pts.length-1][1]}
 function applyLane(k,v){if(k==='lever')S.lever=v;else if(k==='hi')S.hi=Math.max(S.lo+3,v*100);else if(k.startsWith('M.')){const m=k.slice(2);if(!MAC[m])return;S.M[m]=Math.round(v*100);const ch=MAC[m][3](v);for(const q in ch)S[q]=ch[q]}}
 function laneVal(k){if(k==='lever')return S.lever;if(k==='hi')return S.hi/100;if(k.startsWith('M.'))return (S.M[k.slice(2)]||0)/100;return 0}
 let REC=null; // {lane, sec, last}
 window.edAuto=function(x,pr){const q=x.ed;if(!q)return;if(x._lp!=null&&pr<x._lp-.5&&PL)PL.fired={};x._lp=pr;
  for(const k in q.auto){if(REC&&REC.lane===k)continue;const v=curve(q.auto[k],pr);if(v!=null)applyLane(k,v)}
  if(REC){const k=REC.lane;if(REC.sec!==q){REC.sec=q;q.auto[k]=(q.auto[k]||[]).filter(p=>p[0]<pr-.001);REC.last=null}
   const v=laneVal(k),a=q.auto[k]||(q.auto[k]=[]);if(!REC.last||Math.abs(v-REC.last[1])>.008||pr-REC.last[0]>.06){
    while(a.length&&a[a.length-1][0]>=pr)a.pop();const p=[+pr.toFixed(4),+v.toFixed(3)];a.push(p);REC.last=p;REC.dirty=true}}};
 // ── 재생
 function buildSong(){const ed=ED();let b=0;const list=loopSel?[ed.sec[clamp(selI,0,ed.sec.length-1)]]:ed.sec;const sec=list.map(q=>{const x={n:q.n,bars:q.bars,b0:b,ed:q,set:{ON:Object.assign({},window.__edBaseON||S.ON,q.on||{})},fx:q.fx>=0?[[0,q.fx]]:null};b+=q.bars;return x});
  return {name:L('내 곡','My song'),bpm:ed.bpm,loop:loopSel||!!ed.loop,ed:true,boom:!loopSel&&!!ed.boom,sec,total:b}}
 function playing(){return !!(PL&&PL.sg&&PL.sg.ed&&ctx)}
 function play(fromBar){if(playing()){stop();paintAll();return}
  const ed=ED();snap();if(ctx)stop();window.__edKeep=JSON.stringify(Object.assign({},S,{ED:undefined}));S.bpm=ed.bpm;S.mode='manual';S.chainOn=0;SOLO=null;window.__edBaseON=Object.assign({},S.ON);sync();refresh();
  toggle();if(!ctx)return;const sg=buildSong();sbT=-1;PL={sg,k:'ed',cur:-1,fired:{},ending:false};
  const off=clamp(fromBar|0,0,sg.total-1);if(off){const bd=4*60/sg.bpm;t0-=off*bd;stepI=off*STEPS}
  songUI();paintAll()}
 window.edPlay=play;
 // ── 완성곡 파일로 내보내기 (곡을 처음부터 끝까지 재생하며 녹음 → WAV 또는 MP3)
 let EX=null,expOpen=false;
 const fmtName=ext=>{const d=new Date(),p=v=>String(v).padStart(2,'0');return `${L('내 곡','My song')} ${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.${ext}`};
 function expStart(fmt){if(EX&&EX.phase==='rec')return;if(playing())stop();EX={fmt,L:[],R:[],n:0,phase:'rec'};play(0);if(!ctx||!N){EX=null;render();return}
  const sp=ctx.createScriptProcessor(4096,2,2),z=ctx.createGain();z.gain.value=0;N.clamp.connect(sp);sp.connect(z).connect(ctx.destination);EX.node=sp;EX.sr=ctx.sampleRate;
  EX.total=PL.sg.total*4*60/PL.sg.bpm+(PL.sg.boom?9:2);
  sp.onaudioprocess=ev=>{if(!EX||EX.phase!=='rec')return;const b=ev.inputBuffer;EX.L.push(new Float32Array(b.getChannelData(0)));EX.R.push(new Float32Array(b.numberOfChannels>1?b.getChannelData(1):b.getChannelData(0)));EX.n+=b.length;if(EX.n>EX.sr*900)stop()};
  render()}
 function expFinish(){if(!EX||EX.phase!=='rec')return;EX.phase='enc';try{EX.node&&EX.node.disconnect()}catch(_){}
  const n=EX.n,sr=EX.sr;if(n<sr*.5){EX={phase:'err',msg:L('녹음이 너무 짧아요','The recording is too short')};render();return}
  const Lc=new Float32Array(n),Rc=new Float32Array(n);let o=0;EX.L.forEach((c,i)=>{Lc.set(c,o);Rc.set(EX.R[i],o);o+=c.length});EX.L=EX.R=null;EX.sec=n/sr;EX.p=0;render();
  if(EX.fmt==='wav'){setTimeout(()=>{let pk=0;for(let i=0;i<n;i++){const a=Math.abs(Lc[i]),b=Math.abs(Rc[i]);if(a>pk)pk=a;if(b>pk)pk=b}const g=pk>.98?.98/pk:1;
    const buf=new ArrayBuffer(44+n*4),dv=new DataView(buf),w=(p,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(p+i,s.charCodeAt(i))};
    w(0,'RIFF');dv.setUint32(4,36+n*4,true);w(8,'WAVE');w(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,2,true);dv.setUint32(24,sr,true);dv.setUint32(28,sr*4,true);dv.setUint16(32,4,true);dv.setUint16(34,16,true);w(36,'data');dv.setUint32(40,n*4,true);
    const pcm=new Int16Array(buf,44);for(let i=0;i<n;i++){const x=Math.max(-1,Math.min(1,Lc[i]*g)),y=Math.max(-1,Math.min(1,Rc[i]*g));pcm[i*2]=x<0?x*32768:x*32767;pcm[i*2+1]=y<0?y*32768:y*32767}
    expDone(new Blob([buf],{type:'audio/wav'}),'wav')},30);return}
  const ls=document.getElementById('lamesrc');if(!ls){EX={phase:'err',msg:L('이 브라우저에서는 MP3를 만들 수 없어요','MP3 is not available in this browser')};render();return}
  const src=ls.textContent+`;onmessage=function(e){var d=e.data,lj=(typeof lamejs=='function'&&!lamejs.Mp3Encoder)?new lamejs():lamejs,enc=new lj.Mp3Encoder(2,d.sr,192),n=d.L.length,B=1152,out=[],l=new Int16Array(B),r=new Int16Array(B),peak=0;for(var i=0;i<n;i++){var a=Math.abs(d.L[i]),b=Math.abs(d.R[i]);if(a>peak)peak=a;if(b>peak)peak=b}var g=peak>.98?.98/peak:1;for(var s=0;s<n;s+=B){var m=Math.min(B,n-s);for(var k=0;k<m;k++){var x=d.L[s+k]*g,y=d.R[s+k]*g;l[k]=x<0?x*32768:x*32767;r[k]=y<0?y*32768:y*32767}var buf=enc.encodeBuffer(m<B?l.subarray(0,m):l,m<B?r.subarray(0,m):r);if(buf.length)out.push(new Uint8Array(buf));if((s/B)%200==0)postMessage({p:s/n})}out.push(new Uint8Array(enc.flush()));postMessage({done:out})}`;
  let wk;try{wk=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})))}catch(e){EX={phase:'err',msg:L('이 브라우저에서는 MP3를 만들 수 없어요','MP3 is not available in this browser')};render();return}
  wk.onmessage=e=>{if(e.data.p!=null&&EX){EX.p=e.data.p;const b=pane.querySelector('.ed-expbar i');if(b)b.style.width=(EX.p*100)+'%';const t=pane.querySelector('.ed-expp');if(t)t.textContent=Math.round(EX.p*100)+'%'}
   if(e.data.done){wk.terminate();const head=window.mdID3?[mdID3(L('내 곡','My song')+' '+new Date().toISOString().slice(0,10))]:[];expDone(new Blob(head.concat(e.data.done),{type:'audio/mpeg'}),'mp3')}};
  wk.onerror=()=>{EX={phase:'err',msg:L('MP3를 만드는 중에 문제가 생겼어요','Something went wrong while making the MP3')};render()};
  wk.postMessage({L:Lc,R:Rc,sr},[Lc.buffer,Rc.buffer])}
 function expDone(blob,ext){if(!EX)return;if(EX.url)URL.revokeObjectURL(EX.url);EX.blob=blob;EX.url=URL.createObjectURL(blob);EX.name=fmtName(ext);EX.phase='done';render();try{window.mdAch&&mdAch('mp3')}catch(_){}}
 function expHTML(){if(!expOpen&&!EX)return '';const e=ED(),len=total(e)*4*60/e.bpm+(e.boom?9:2);
  if(!EX)return `<div class="ed-exp"><b>${L('완성곡을 파일로','Export the whole song')}</b><small>${L('곡을 처음부터 끝까지 재생하면서 녹음해요. 곡 길이만큼 걸려요','The song plays from start to end while it records, so it takes as long as the song')} (≈ ${fmtT(len)})</small>
   <div class="ed-expb"><button class="vbtn" data-a="exp-mp3">MP3 · 192kbps</button><button class="vbtn" data-a="exp-wav">WAV · ${L('무손실','lossless')}</button><button class="vbtn" data-a="exp-x">${L('닫기','Close')}</button></div></div>`;
  if(EX.phase==='rec')return `<div class="ed-exp on"><b>● ${L('녹음 중','Recording')} <span class="ed-expt">0:00</span> / ${fmtT(EX.total||len)}</b><div class="ed-expbar"><i></i></div><small>${L('끝나면 자동으로 파일을 만들어요. 정지를 누르면 거기까지만 저장해요','A file is made automatically at the end. Press Stop to keep what you have so far')}</small></div>`;
  if(EX.phase==='enc')return `<div class="ed-exp"><b>${EX.fmt==='wav'?'WAV':'MP3'} ${L('만드는 중','encoding')}… <span class="ed-expp">0%</span></b><div class="ed-expbar"><i></i></div><small>${(EX.sec||0).toFixed(1)}${L('초','s')}</small></div>`;
  if(EX.phase==='err')return `<div class="ed-exp"><b>${esc(EX.msg)}</b><div class="ed-expb"><button class="vbtn" data-a="exp-x">${L('닫기','Close')}</button></div></div>`;
  return `<div class="ed-exp"><b>${L('완성','Done')}: ${esc(EX.name)} · ${(EX.blob.size/1048576).toFixed(1)}MB</b><audio controls src="${EX.url}"></audio><div class="ed-expb"><button class="vbtn hot" data-a="exp-save">${L('파일 저장','Save file')}</button><button class="vbtn" data-a="exp-x">${L('닫기','Close')}</button></div></div>`}
 setInterval(()=>{if(!EX||EX.phase!=='rec'||pane.hidden)return;const t=pane.querySelector('.ed-expt'),b=pane.querySelector('.ed-expbar i'),sec=EX.n/(EX.sr||48000);if(t)t.textContent=fmtT(sec);if(b)b.style.width=Math.min(100,sec/(EX.total||1)*100)+'%'},250);
 // 곡 재생 중에 소리 설정을 통째로 바꾸는 단추를 누르면, 먼저 곡을 멈추고(설정 복원) 그 단추가 동작하게
 document.addEventListener('click',e=>{if(!playing())return;const t=e.target.closest&&e.target.closest('[data-p],[data-mode],#rnd,#undo,#reset,#ls [data-load]');if(t&&!pane.contains(t))stop()},true);
 // 곡 재생이 끝나면(어떻게 끝나든) 재생 전 소리 설정으로 되돌림 — 엔진 stop() 안에서 불림
 window.edRestore=function(){if(EX&&EX.phase==='rec')setTimeout(expFinish,0);const k=window.__edKeep;window.__edKeep=null;window.__edBaseON=null;REC=null;if(!k)return;const e=S.ED;try{S=Object.assign(JSON.parse(k),{ED:e})}catch(_){return}setTimeout(()=>{try{sync();refresh()}catch(_){}paintAll()},0)};
 // 곡 끝: 멜트다운으로 끝낼지, 그냥 멈출지 (엔진의 끝 처리 앞에서 불림)
 window.edEnd=function(){if(PL&&PL.sg&&PL.sg.ed&&!PL.sg.boom){PL.ending=true;for(const k in S.ON)S.ON[k]=0;S.ON.lead=0;setTimeout(()=>{try{if(PL&&PL.sg&&PL.sg.ed)stop();paintAll()}catch(e){}},1800);return true}return false};
 // ── 되돌리기 (편집 전용)
 const HIS=[],RED=[];
 function hist(){HIS.push(JSON.stringify(ED()));if(HIS.length>80)HIS.shift();RED.length=0}
 function undo(){if(!HIS.length){toast(L('더 되돌릴 게 없어요','Nothing to undo'));return}RED.push(JSON.stringify(ED()));S.ED=JSON.parse(HIS.pop());render();remember();if(playing()&&PL)PL.sg=buildSong()}
 function redo(){if(!RED.length)return;HIS.push(JSON.stringify(ED()));S.ED=JSON.parse(RED.pop());render();remember();if(playing()&&PL)PL.sg=buildSong()}
 // ── 화면
 let selI=0,view='notes',inst='lead',lane='lever',zoom=1,nlen=1,follow=true,loopSel=false;
 const pane=document.createElement('section');pane.className='pane';pane.id='p-edit';pane.hidden=true;pane.setAttribute('role','tabpanel');
 const vb=document.getElementById('vBody');if(vb)vb.appendChild(pane);
 function sec(){const e=ED();selI=clamp(selI,0,e.sec.length-1);return e.sec[selI]}
 // 블록 안 작은 미리보기 (리드 음 · 베이스 · 킥)
 const TH=new Map();
 function thumb(q){const key=q.bars+'|'+q.c+'|'+JSON.stringify(q.L)+'|'+JSON.stringify(q.B)+'|'+JSON.stringify(q.D.map(d=>d[0]));if(TH.has(key))return TH.get(key);
  const W=Math.max(40,q.bars*24),H=40,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),col=COLORS[q.c],steps=q.bars*STEPS;
  g.fillStyle=col;g.globalAlpha=.55;for(const n of q.L){g.fillRect(n[0]/steps*W,H-6-(n[1]/(LEADROWS-1))*(H-12),Math.max(1.5,n[2]/steps*W),2)}
  g.globalAlpha=.35;const B=q.B.length?q.B:[S.B];for(let c=0;c<steps;c++){const v=B[Math.floor(c/STEPS)%B.length][c%STEPS];if(v>=0)g.fillRect(c/steps*W,H-4-v,Math.max(1,W/steps),1.5)}
  g.globalAlpha=.3;const D=q.D.length?q.D:[S.D];for(let c=0;c<steps;c++){if(D[Math.floor(c/STEPS)%D.length][0][c%STEPS])g.fillRect(c/steps*W,H-2,1,2)}
  const url=cv.toDataURL();if(TH.size>200)TH.clear();TH.set(key,url);return url}
 function render(){const e=ED();
  pane.innerHTML=`
  <div class="ed-top">
   <button class="vbtn ed-play" data-a="play">${playing()?'■ '+L('정지','Stop'):'▶ '+L('곡 재생','Play song')}</button>
   <button class="vbtn ed-lsel${loopSel?' on':''}" data-a="loopsel" title="${L('고른 구간만 계속 반복해서 들으며 편집','Loop only the selected section while you edit')}">⟳ ${L('이 구간만','This section')}</button>
   <button class="vbtn md-pro" data-a="playsel" title="${L('고른 구간부터','From the selected section')}">▶ ${L('여기부터','From here')}</button>
   <label class="ed-chk"><input type="checkbox" data-a="loop" ${e.loop?'checked':''}> ${L('반복','Loop')}</label>
   <label class="ed-chk"><input type="checkbox" data-a="boom" ${e.boom?'checked':''}> ${L('끝에 멜트다운','Meltdown at the end')}</label>
   <label class="ed-num">BPM <input type="number" min="60" max="220" step="1" value="${e.bpm}" data-a="bpm"></label>
   <span class="ed-tot">${total(e)} ${L('마디','bars')} · ${fmtT(total(e)*4*60/e.bpm)}</span>
   <button class="vbtn" data-a="undo" title="${L('되돌리기','Undo')} (Ctrl+Z)" ${HIS.length?'':'disabled'}>↶</button><button class="vbtn" data-a="redo" title="${L('다시 하기','Redo')} (Ctrl+Shift+Z)" ${RED.length?'':'disabled'}>↷</button>
   <label class="ed-chk md-pro" title="${L('재생 중인 구간을 자동으로 골라 보여 줘요','Auto-select the section that is playing')}"><input type="checkbox" data-a="follow" ${follow?'checked':''}> ${L('따라가기','Follow')}</label>
   <button class="vbtn" data-a="exp" title="${L('완성곡을 WAV · MP3 파일로','Export the song as WAV or MP3')}">⤓ ${L('파일로','Export')}</button>
   <button class="vbtn" data-a="tpl" title="${L('인트로·빌드업·드롭·멜트다운 틀로 새로 시작','Start over from an intro · build-up · drop · meltdown template')}">${L('곡 틀','Template')}</button>
   <button class="vbtn ed-wide md-pro" data-a="wide" title="${L('넓게 보기','Wide view')}">⤢</button>
  </div>
  ${expHTML()}
  <div class="ed-keys md-pro">${L('단축키','Shortcuts')}: Space ${L('곡 재생','Play song')} · Ctrl+Z ${L('되돌리기','Undo')} · Ctrl+Shift+Z ${L('다시 하기','Redo')} · Ctrl+D ${L('복제','Duplicate')} · Alt+←→ ${L('구간 이동','Move between sections')}</div>
  <div class="ed-easy md-easy"><b>● ${L('쉬운 편집','Easy editing')}</b><span>${L('① 곡 틀로 시작 → ② 블록을 고르고 노트·드럼 칸 누르기 → ③ ▶ 곡 재생 · ⤓ 파일로','① Start from Template → ② pick a block, tap notes and drums → ③ ▶ Play song · ⤓ Export')}</span><button class="vbtn" data-a="gopro" title="${L('오토메이션 · 음색 · 음 길이 · 확대 · 여기부터 재생 · 따라가기 · 넓게 보기','Automation · tone · note length · zoom · play from here · follow · wide view')}">◆ ${L('도구 더 보기','More tools')}</button></div>
  <div class="ed-tl" aria-label="${L('곡 구성','Arrangement')}"><div class="ed-tl-in">${e.sec.map((q,i)=>`<div class="ed-blk${i===selI?' on':''}" data-i="${i}" style="flex:${q.bars} 0 0;--c:${COLORS[q.c]};background-image:url(${thumb(q)})" draggable="true"><b>${q.fx>=0?'⚡ ':''}${esc(q.n)}</b><span>${q.bars}${window.MD_LANG==='ko'?'':' '}${L('마디','bars')}</span><i class="ed-rs" data-rs="${i}" title="${L('끌어서 길이 바꾸기','Drag to change length')}"></i></div>`).join('')}<div class="ed-ph"></div></div></div>
  <div class="ed-secbar">
   <button class="vbtn" data-a="add">+ ${L('구간','Section')}</button><button class="vbtn" data-a="dup">${L('복제','Duplicate')}</button><button class="vbtn" data-a="del">${L('삭제','Delete')}</button>
   <button class="vbtn" data-a="left">◀</button><button class="vbtn" data-a="right">▶</button>
   <input type="text" class="ed-name" data-a="name" maxlength="24" value="${esc(sec().n)}" aria-label="${L('구간 이름','Section name')}">
   <label class="ed-num">${L('길이','Length')} <input type="number" min="1" max="${MAXBARS}" value="${sec().bars}" data-a="bars"></label>
   <span class="ed-cols">${COLORS.map((c,i)=>`<button class="ed-col${sec().c===i?' on':''}" data-col="${i}" style="background:${c}" aria-label="${L('색','Color')} ${i+1}"></button>`).join('')}</span>
  </div>
  <div class="ed-views">${[['notes',L('노트','Notes')],['drums',L('드럼','Drums')],['auto',L('오토메이션','Automation')],['layers',L('소리','Sound')]].map(([k,t])=>`<button class="${view===k?'on':''}${k==='auto'?' md-pro':''}" data-v="${k}">${t}</button>`).join('')}</div>
  <div class="ed-view">${viewHTML()}</div>`;
  drawCanvas()}
 function viewHTML(){const q=sec(),e=ED();
  if(view==='notes')return `<div class="ed-tools"><span class="ed-seg">${[['lead',L('리드','Lead')],['bass',L('베이스','Bass')]].map(([k,t])=>`<button class="${inst===k?'on':''}" data-inst="${k}">${t}</button>`).join('')}</span>
    ${inst==='lead'?`<label class="ed-num md-pro">${L('음색','Tone')} <select data-a="wave">${[['sawtooth',L('톱니','Saw')],['square',L('사각','Square')],['triangle',L('삼각','Triangle')],['sine',L('사인','Sine')]].map(([v,t])=>`<option value="${v}" ${e.lead.wave===v?'selected':''}>${t}</option>`).join('')}</select></label>
    <label class="ed-num md-pro">${L('볼륨','Volume')} <input type="range" min="0" max="1" step=".01" value="${e.lead.vol}" data-a="lvol"></label>`:`<span class="ed-hint">${L('베이스는 마디마다 16칸 · 음이 이어지면 길게 울려요','Bass: 16 steps per bar · following empty steps hold the note')}</span>`}
    ${inst==='lead'?`<span class="ed-seg md-pro" title="${L('새 음 길이','New note length')}">${[1,2,4,8].map(v=>`<button class="${nlen===v?'on':''}" data-nlen="${v}">${v===1?'♬':v===2?'♪':v===4?'♩':'𝅗𝅥'}</button>`).join('')}</span>`:''}
    <span class="ed-seg" title="${L('이 구간의 음을 한 칸씩 위아래로','Move this section\'s notes up or down one step')}"><button data-a="tdn" aria-label="${L('아래로','Down')}">▼</button><button data-a="tup" aria-label="${L('위로','Up')}">▲</button></span>
    <button class="vbtn" data-a="fill" title="${L('첫 마디를 이 구간 모든 마디에 복사','Copy bar 1 to every bar of this section')}">${L('첫 마디 채우기','Fill from bar 1')}</button>
    <span class="ed-seg md-pro"><button data-a="zout" aria-label="${L('축소','Zoom out')}">−</button><button data-a="zin" aria-label="${L('확대','Zoom in')}">+</button></span>
    <button class="vbtn" data-a="clrnotes">${L('지우기','Clear')}</button></div>
    <div class="ed-hint">${inst==='lead'?L('칸을 눌러 음 찍기 · 오른쪽으로 끌면 길게 · 음을 다시 누르면 지워져요','Tap to add a note · drag right to lengthen · tap a note to remove'):L('칸을 눌러 음 찍기 · 다시 누르면 지워져요','Tap to add · tap again to remove')}</div>
    <div class="ed-cvw"><canvas class="ed-cv" data-cv="roll"></canvas></div>`;
  if(view==='drums')return `<div class="ed-tools"><span class="ed-hint">${L('킥 · 클랩 · 하이햇 · 오픈햇 — 칸을 눌러 켜고 끄기','Kick · Clap · Hat · Open hat — tap to toggle')}</span><button class="vbtn" data-a="cpdrums">${L('지금 비트 가져오기','Use current beat')}</button><button class="vbtn" data-a="fill">${L('첫 마디 채우기','Fill from bar 1')}</button><span class="ed-seg md-pro"><button data-a="zout" aria-label="${L('축소','Zoom out')}">−</button><button data-a="zin" aria-label="${L('확대','Zoom in')}">+</button></span><button class="vbtn" data-a="clrdrums">${L('지우기','Clear')}</button></div>
    <div class="ed-cvw"><canvas class="ed-cv" data-cv="drums"></canvas></div>`;
  if(view==='auto')return `<div class="ed-tools"><select data-a="lane" aria-label="${L('움직일 손잡이','Knob to automate')}">${LANES().map(([k,t])=>`<option value="${k}" ${lane===k?'selected':''}>${t}${(q.auto[k]&&q.auto[k].length)?' ●':''}</option>`).join('')}</select>
    <button class="vbtn ed-rec${REC?' on':''}" data-a="rec">● ${REC?L('기록 중','Recording'):L('기록','Record')}</button><button class="vbtn" data-a="clrlane">${L('지우기','Clear')}</button></div>
    <div class="ed-hint">${L('눌러서 점 찍기 · 끌어서 옮기기 · 점을 두 번 누르면 지워져요 · 기록을 켜고 재생하며 손잡이를 돌리면 그대로 담겨요','Tap to add points · drag to move · double-tap to remove · turn on Record and move the knob while playing')}</div>
    <div class="ed-cvw"><canvas class="ed-cv" data-cv="auto"></canvas></div>`;
  const fxSel=`<label class="ed-num ed-fx">${L('구간 시작 효과음','Effect at section start')} <select data-a="fx"><option value="-1">${L('없음','None')}</option>${(typeof FXL!=='undefined'?FXL:[]).map((f,i)=>`<option value="${i}" ${q.fx===i?'selected':''}>${f[0]}</option>`).join('')}</select></label>`;
  return `${fxSel}<div class="ed-hint">${L('이 구간에서 켤 소리를 골라요. 안 고르면 지금 설정 그대로예요.','Choose which sounds play in this section. Untouched = your current setup.')}</div>
   <div class="ed-layers">${LAYERS.concat(['lead']).map(id=>{const on=q.on&&id in q.on?!!q.on[id]:null;return `<button class="ed-lay ${on===true?'on':on===false?'off':''}" data-lay="${id}">${id==='lead'?L('리드','Lead'):(window.MD_LANG==='ko'?NAME[id]:(window.mdX||String)(NAME[id]))}<small>${on===true?'ON':on===false?'OFF':L('그대로','as is')}</small></button>`}).join('')}</div>`}
 // 캔버스
 let cvState=null;
 function drawCanvas(){const cv=pane.querySelector('.ed-cv');if(!cv)return;const q=sec(),kind=cv.dataset.cv,dpr=Math.min(2,devicePixelRatio||1);
  const cols=kind==='auto'?1:q.bars*STEPS,rows=kind==='roll'?(inst==='lead'?LEADROWS:BASSROWS):kind==='drums'?4:1;
  const W=Math.max(cv.parentElement.clientWidth-2,240),cw=kind==='auto'?W:Math.max(14,Math.floor(Math.max(W-44,cols*14*zoom)/cols)),gw=kind==='auto'?W:44+cols*cw;
  const rh=kind==='roll'?(inst==='lead'?16:20):kind==='drums'?26:150,H=kind==='auto'?170:rows*rh+2;
  cv.style.width=gw+'px';cv.style.height=H+'px';cv.width=gw*dpr;cv.height=H*dpr;const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
  const acc=getComputedStyle(document.body).getPropertyValue('--acc').trim()||'#7dff9a';
  g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,0,gw,H);g.font='10px ui-monospace,Menlo,monospace';g.textBaseline='middle';
  cvState={kind,cw,rh,rows,cols,ox:kind==='auto'?0:44,H,W:gw};
  if(kind==='auto'){const pts=q.auto[lane]||[];g.strokeStyle='rgba(125,255,154,.14)';for(let b=0;b<=q.bars;b++){const x=b/q.bars*gw;g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}
   for(let i=1;i<4;i++){g.beginPath();g.moveTo(0,H*i/4);g.lineTo(gw,H*i/4);g.stroke()}
   if(pts.length){g.strokeStyle=acc;g.lineWidth=2;g.beginPath();g.moveTo(0,(1-pts[0][1])*(H-8)+4);pts.forEach(p=>g.lineTo(p[0]*gw,(1-p[1])*(H-8)+4));g.lineTo(gw,(1-pts[pts.length-1][1])*(H-8)+4);g.stroke();g.lineWidth=1;
    g.fillStyle=acc;pts.forEach(p=>{g.beginPath();g.arc(p[0]*gw,(1-p[1])*(H-8)+4,4,0,7);g.fill()})}
   else{g.fillStyle='rgba(200,255,210,.45)';g.textAlign='center';g.fillText(L('점이 없으면 이 손잡이는 지금 값 그대로예요','No points: this knob keeps its current value'),gw/2,H/2);g.textAlign='left'}
   return}
  // 격자
  for(let r=0;r<rows;r++){const y=r*rh+1;
   const lbl=kind==='drums'?[L('킥','Kick'),L('클랩','Clap'),L('햇','Hat'),L('오픈','Open')][r]:noteName(kind==='roll'&&inst==='lead'?LEADROWS-1-r:BASSROWS-1-r,inst);
   g.fillStyle=r%2?'rgba(255,255,255,.025)':'rgba(255,255,255,.05)';g.fillRect(44,y,cols*cw,rh);g.fillStyle='rgba(200,255,210,.7)';g.fillText(lbl,4,y+rh/2)}
  for(let c=0;c<=cols;c++){g.strokeStyle=c%STEPS===0?'rgba(125,255,154,.45)':c%4===0?'rgba(125,255,154,.18)':'rgba(125,255,154,.06)';const x=44+c*cw+.5;g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}
  g.fillStyle=acc;
  if(kind==='drums'){const D=q.D.length?q.D:[S.D];for(let c=0;c<cols;c++){const d=D[Math.floor(c/STEPS)%D.length];for(let r=0;r<4;r++)if(d[r][c%STEPS])g.fillRect(44+c*cw+2,r*rh+4,cw-4,rh-6)}}
  else if(inst==='lead'){for(const n of q.L){const r=LEADROWS-1-n[1];g.globalAlpha=.55+.45*(n[3]||1);g.fillRect(44+n[0]*cw+1,r*rh+3,Math.max(4,n[2]*cw-2),rh-4)}g.globalAlpha=1}
  else{const B=q.B.length?q.B:[S.B];for(let c=0;c<cols;c++){const b=B[Math.floor(c/STEPS)%B.length],v=b[c%STEPS];if(v>=0){let len=1;while(len<4&&b[(c%STEPS+len)%STEPS]<0&&(c%STEPS+len)<STEPS)len++;const r=BASSROWS-1-v;g.fillRect(44+c*cw+1,r*rh+3,len*cw-2,rh-4)}}}
 }
 const CN=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
 function noteName(d,which){const midi=(which==='lead'?57:33)+S.root+(which==='lead'?deg2semi(d):SCALE[d]);return CN[((midi%12)+12)%12]+(Math.floor(midi/12)-1)}
 // 캔버스 조작
 let drag=null;
 let tap=null;
 pane.addEventListener('pointerdown',e=>{const cv=e.target.closest('.ed-cv');if(!cv||!cvState)return;if(e.pointerType==='touch'&&cvState.kind!=='auto'){tap={x:e.clientX,y:e.clientY,id:e.pointerId};return}down(e,cv)});
 pane.addEventListener('pointerup',e=>{if(!tap||e.pointerId!==tap.id)return;const t=tap;tap=null;if(Math.hypot(e.clientX-t.x,e.clientY-t.y)>10)return;const cv=pane.querySelector('.ed-cv');if(cv){down(e,cv);drag=null;changed()}});
 pane.addEventListener('pointercancel',()=>{tap=null});
 function down(e,cv){if(e.pointerType!=='touch'||cvState.kind==='auto'){e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}}const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,st=cvState,q=sec();hist();
  if(st.kind==='auto'){const H=st.H,W=st.W,pts=q.auto[lane]||(q.auto[lane]=[]);const px=clamp(x/W,0,1),py=clamp(1-(y-4)/(H-8),0,1);
   let hit=pts.findIndex(p=>Math.hypot(p[0]*W-x,(1-p[1])*(H-8)+4-y)<9);
   const now=performance.now();if(hit>=0&&drag&&drag.lastHit===hit&&now-drag.t<350){pts.splice(hit,1);drag=null;changed();return}
   if(hit<0){pts.push([+px.toFixed(4),+py.toFixed(3)]);pts.sort((a,b)=>a[0]-b[0]);hit=pts.findIndex(p=>p[0]===+px.toFixed(4))}
   drag={kind:'auto',i:hit,lastHit:hit,t:now};changed(true);return}
  const c=Math.floor((x-st.ox)/st.cw),rr=Math.floor((y-1)/st.rh);if(c<0||c>=st.cols||rr<0||rr>=st.rows)return;
  if(st.kind==='drums'){if(!q.D.length)q.D=[S.D.map(r=>r.slice())];while(q.D.length<q.bars)q.D.push(q.D[q.D.length-1].map(r=>r.slice()));const d=q.D[Math.floor(c/STEPS)];const v=d[rr][c%STEPS]?0:1;d[rr][c%STEPS]=v;drag={kind:'drums',v,r:rr};changed(true);return}
  if(inst==='bass'){if(!q.B.length)q.B=[S.B.slice()];while(q.B.length<q.bars)q.B.push(q.B[q.B.length-1].slice());const b=q.B[Math.floor(c/STEPS)],deg=BASSROWS-1-rr;b[c%STEPS]=b[c%STEPS]===deg?-1:deg;if(b[c%STEPS]>=0)preview(deg,'bass');changed(true);return}
  const deg=LEADROWS-1-rr,hit=q.L.findIndex(n=>n[1]===deg&&c>=n[0]&&c<n[0]+n[2]);
  if(hit>=0){q.L.splice(hit,1);changed(true);return}
  const n=[c,deg,Math.min(nlen,st.cols-c),1];q.L.push(n);q.L.sort((a,b)=>a[0]-b[0]);drag={kind:'lead',n,c0:c};preview(deg,'lead');changed(true)}
 pane.addEventListener('pointermove',e=>{if(!drag||!cvState)return;const cv=pane.querySelector('.ed-cv');if(!cv)return;const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,st=cvState,q=sec();
  if(drag.kind==='auto'){const pts=q.auto[lane];if(!pts||!pts[drag.i])return;pts[drag.i]=[+clamp(x/st.W,0,1).toFixed(4),+clamp(1-(y-4)/(st.H-8),0,1).toFixed(3)];const p=pts[drag.i];pts.sort((a,b)=>a[0]-b[0]);drag.i=pts.indexOf(p);drag.lastHit=drag.i;drawCanvas();return}
  const c=clamp(Math.floor((x-st.ox)/st.cw),0,st.cols-1);
  if(drag.kind==='lead'){drag.n[2]=Math.max(1,c-drag.c0+1);drawCanvas();return}
  if(drag.kind==='drums'){const d=q.D[Math.floor(c/STEPS)];if(d&&d[drag.r][c%STEPS]!==drag.v){d[drag.r][c%STEPS]=drag.v;drawCanvas()}}});
 const endDrag=()=>{if(drag&&drag.kind){drag=drag.kind==='auto'?{lastHit:drag.lastHit,t:drag.t}:null;changed()}};
 pane.addEventListener('pointerup',endDrag);pane.addEventListener('pointercancel',endDrag);
 function preview(deg,which){if(!ctx||!N)return;try{if(which==='lead')leadNote(ctx.currentTime+.01,deg,.22,.8);else bassNote(ctx.currentTime+.01,deg,.2)}catch(e){}}
 function changed(quick){drawCanvas();if(!quick){remember();if(playing()&&PL)PL.sg=Object.assign(buildSong(),{})}}
 // 버튼·입력
 pane.addEventListener('click',e=>{const t=e.target.closest('[data-a],[data-v],[data-inst],[data-col],[data-lay],[data-nlen],.ed-blk');if(!t)return;const e2=ED(),q=sec(),a=t.dataset.a;
  if(t.classList.contains('ed-blk')&&!e.target.classList.contains('ed-rs')){selI=+t.dataset.i;try{snd('key')}catch(_){}if(loopSel&&playing()&&PL){PL.sg=buildSong();PL.cur=-1;PL.fired={}}render();return}
  if(t.dataset.v){view=t.dataset.v;render();return}
  if(t.dataset.a==='gopro'){const c=document.getElementById('vModeChip');c&&c.click();return}
  if(t.dataset.inst){inst=t.dataset.inst;render();return}
  if(t.dataset.nlen){nlen=+t.dataset.nlen;render();return}
  if(t.dataset.col!=null){q.c=+t.dataset.col;render();remember();return}
  if(t.dataset.lay){const id=t.dataset.lay;q.on=q.on||{};const cur=id in q.on?q.on[id]:null;if(cur==null)q.on[id]=1;else if(cur===1)q.on[id]=0;else delete q.on[id];if(!Object.keys(q.on).length)q.on=null;render();remember();return}
  if(a==='play'){play(0);return}
  if(a==='exp'){expOpen=!expOpen||!!EX;if(EX&&EX.phase!=='rec'&&EX.phase!=='enc'){EX=null;expOpen=true}render();return}
  if(a==='exp-mp3'||a==='exp-wav'){expStart(a==='exp-wav'?'wav':'mp3');return}
  if(a==='exp-x'){if(EX&&EX.url)URL.revokeObjectURL(EX.url);EX=null;expOpen=false;render();return}
  if(a==='exp-save'){if(!EX||!EX.blob)return;(async()=>{if(typeof DL!=='undefined'&&DL){try{await DL.save({filename:EX.name,data:EX.blob});toast(L('저장했어요','Saved'))}catch(err){toast(err&&err.code==='declined'?L('저장을 취소했어요','Save cancelled'):L('여기서는 저장이 막혀 있어요. 플레이어 메뉴(⋮)의 다운로드를 눌러 보세요','Saving is blocked here. Try Download in the player menu (⋮)'))}return}const x=document.createElement('a');x.href=EX.url;x.download=EX.name;document.body.appendChild(x);x.click();x.remove();toast(L('다운로드 폴더를 확인해 보세요','Check your downloads folder'))})();return}
  if(a==='loopsel'){loopSel=!loopSel;if(playing()){stop();play(0)}else render();return}
  if(a==='tup'||a==='tdn'){hist();const d=a==='tup'?1:-1;if(inst==='lead'){if(q.L.some(n=>n[1]+d<0||n[1]+d>=LEADROWS)){toast(L('더 옮길 수 없어요','Can not move further'));HIS.pop();return}q.L.forEach(n=>n[1]+=d)}else{const B=q.B.length?q.B:[S.B.slice()];if(B.some(b=>b.some(v=>v>=0&&(v+d<0||v+d>=BASSROWS)))){toast(L('더 옮길 수 없어요','Can not move further'));HIS.pop();return}q.B=B.map(b=>b.map(v=>v<0?v:v+d))}changed();return}
  if(a==='undo'){undo();return}if(a==='redo'){redo();return}
  if(a==='follow'){follow=t.checked;return}
  if(a==='zin'||a==='zout'){zoom=clamp(zoom*(a==='zin'?1.4:1/1.4),.5,4);drawCanvas();return}
  if(a==='fill'){hist();if(view==='drums'){const d=(q.D[0]||S.D);q.D=Array.from({length:q.bars},()=>d.map(r=>r.slice()))}else if(inst==='bass'){const b=(q.B[0]||S.B);q.B=Array.from({length:q.bars},()=>b.slice())}else{const first=q.L.filter(n=>n[0]<STEPS);q.L=[];for(let k=0;k<q.bars;k++)first.forEach(n=>q.L.push([n[0]+k*STEPS,n[1],n[2],n[3]]))}changed();toast(L('첫 마디를 모든 마디에 채웠어요','Filled every bar from bar 1'));return}
  if(a==='tpl'){if(!confirm(L('지금 곡을 지우고 곡 틀로 새로 시작할까요? (되돌리기로 되돌릴 수 있어요)','Replace this song with a template? (You can undo)')))return;hist();const T=[[L('인트로','Intro'),4,0,[[0,.05],[1,.15]]],[L('빌드업','Build-up'),8,1,[[0,.2],[1,.7]]],[L('드롭','Drop'),8,2,[[0,.75],[1,.85]]],[L('멜트다운','Meltdown'),4,3,[[0,.85],[1,1]]]];
   const e3=ED();e3.sec=T.map(([n,b,c,lv])=>{const x=newSec(n,b);x.c=c;x.auto={lever:lv};return x});e3.boom=1;e3.loop=0;selI=0;render();remember();toast(L('곡 틀을 깔았어요. 구간마다 음과 드럼을 채워 보세요.','Template ready. Fill each section with notes and drums.'));return}
  if(a==='playsel'){let b=0;for(let i=0;i<selI;i++)b+=e2.sec[i].bars;if(playing())stop();play(b);return}
  if(a==='wide'){const on=document.body.classList.toggle('ed-wide');try{localStorage.setItem('mdv2-edWide',on?'1':'0')}catch(_){}requestAnimationFrame(drawCanvas);return}
  if(a==='add'){if(e2.sec.length>=MAXSEC||total(e2)+4>MAXTOTAL){toast(L('구간을 더 넣을 수 없어요 (최대 32개 · 256마디)','No room for more sections (max 32 · 256 bars)'));return}hist();const n=newSec(String.fromCharCode(65+e2.sec.length%26),4);n.c=e2.sec.length%COLORS.length;e2.sec.splice(selI+1,0,n);selI++;render();remember();return}
  if(a==='dup'){if(e2.sec.length>=MAXSEC||total(e2)+q.bars>MAXTOTAL)return;hist();const c=JSON.parse(JSON.stringify(q));c.n=(q.n+"'").slice(0,24);e2.sec.splice(selI+1,0,c);selI++;render();remember();return}
  if(a==='del'){if(e2.sec.length<=1)return;hist();e2.sec.splice(selI,1);selI=Math.max(0,selI-1);render();remember();return}
  if(a==='left'||a==='right'){const j=selI+(a==='left'?-1:1);if(j<0||j>=e2.sec.length)return;hist();[e2.sec[selI],e2.sec[j]]=[e2.sec[j],e2.sec[selI]];selI=j;render();remember();return}
  if(a==='clrnotes'){hist();if(inst==='lead')q.L=[];else q.B=[Array(16).fill(-1)];changed();return}
  if(a==='clrdrums'){hist();q.D=[[0,1,2,3].map(()=>Array(16).fill(0))];changed();return}
  if(a==='cpdrums'){hist();q.D=[S.D.map(r=>r.slice())];changed();return}
  if(a==='clrlane'){hist();delete q.auto[lane];render();remember();return}
  if(a==='rec'){if(REC){REC=null;render();remember();return}REC={lane,sec:null,last:null};if(!playing()){let b=0;for(let i=0;i<selI;i++)b+=e2.sec[i].bars;play(b)}render();toast(L('재생하면서 손잡이를 돌려 보세요. 다시 누르면 기록이 멈춰요.','Move the knob while it plays. Tap again to stop recording.'));return}});
 pane.addEventListener('change',e=>{const t=e.target,a=t.dataset.a;if(!a)return;const e2=ED(),q=sec();if(a!=='lane'&&a!=='bars')hist();
  if(a==='fx'){q.fx=+t.value;render();remember();if(playing()&&PL)PL.sg=buildSong();if(q.fx>=0&&ctx&&N){try{FXL[q.fx][2](ctx.currentTime+.02)}catch(_){}}return}
  if(a==='loop'){e2.loop=t.checked?1:0}else if(a==='boom'){e2.boom=t.checked?1:0}
  else if(a==='bpm'){e2.bpm=clamp(Math.round(+t.value||150),60,220);if(playing()){S.bpm=e2.bpm;try{ui('bpm')}catch(_){}}}
  else if(a==='name'){q.n=t.value.slice(0,24)||'?'}
  else if(a==='bars'){const nb=clamp(Math.round(+t.value||4),1,MAXBARS);if(total(e2)-q.bars+nb>MAXTOTAL){t.value=q.bars;return}hist();q.bars=nb;q.L=q.L.filter(n=>n[0]<nb*STEPS).map(n=>[n[0],n[1],Math.min(n[2],nb*STEPS-n[0]),n[3]])}
  else if(a==='wave'){e2.lead.wave=t.value}else if(a==='lane'){lane=t.value;if(REC)REC.lane=lane}
  render();remember();if(playing()&&PL)PL.sg=buildSong()});
 pane.addEventListener('input',e=>{if(e.target.dataset.a==='lvol'){ED().lead.vol=+e.target.value;remember()}});
 // 타임라인 길이 끌기 · 순서 바꾸기
 let rs=null;
 pane.addEventListener('pointerdown',e=>{const h=e.target.closest('.ed-rs');if(!h)return;e.stopPropagation();e.preventDefault();const i=+h.dataset.rs,q=ED().sec[i],blk=h.parentElement;rs={i,x0:e.clientX,b0:q.bars,pxb:blk.offsetWidth/q.bars};h.setPointerCapture(e.pointerId);snap()},true);
 pane.addEventListener('pointermove',e=>{if(!rs)return;const e2=ED(),q=e2.sec[rs.i],nb=clamp(Math.round(rs.b0+(e.clientX-rs.x0)/rs.pxb),1,MAXBARS);if(nb!==q.bars&&total(e2)-q.bars+nb<=MAXTOTAL){q.bars=nb;selI=rs.i;render()}},true);
 pane.addEventListener('pointerup',()=>{if(rs){rs=null;remember();if(playing()&&PL)PL.sg=buildSong()}},true);
 let dragI=-1;
 pane.addEventListener('dragstart',e=>{const b=e.target.closest('.ed-blk');if(!b)return;dragI=+b.dataset.i;try{e.dataTransfer.setData('text/plain',String(dragI))}catch(_){}});
 pane.addEventListener('dragover',e=>{if(dragI>=0&&e.target.closest('.ed-blk'))e.preventDefault()});
 pane.addEventListener('drop',e=>{const b=e.target.closest('.ed-blk');if(!b||dragI<0)return;e.preventDefault();const j=+b.dataset.i,e2=ED();if(j!==dragI){hist();const [m]=e2.sec.splice(dragI,1);e2.sec.splice(j,0,m);selI=j;render();remember()}dragI=-1});
 // 재생 위치
 function paintAll(){if(!pane.hidden)render()}
 (function ph(){requestAnimationFrame(ph);if(pane.hidden)return;const p=pane.querySelector('.ed-ph'),tl=pane.querySelector('.ed-tl-in');if(!p||!tl)return;
  const pb=pane.querySelector('.ed-play');const on=playing();if(pb&&pb.dataset.on!==String(on)){pb.dataset.on=String(on);pb.textContent=on?'■ '+L('정지','Stop'):'▶ '+L('곡 재생','Play song')}
  if(!on){p.style.display='none';if(REC){REC=null;render()}return}const sg=PL.sg,bd=4*60/sg.bpm;let bar=(ctx.currentTime-t0)/bd;if(sg.loop)bar=bar%sg.total;p.style.display='block';p.style.left=clamp(bar/sg.total,0,1)*100+'%';
  if(REC&&REC.dirty&&view==='auto'){REC.dirty=false;drawCanvas()}
  if(follow&&!loopSel&&!drag&&!rs&&PL.cur>=0){const x=sg.sec[PL.cur];const idx=x?ED().sec.indexOf(x.ed):-1;if(idx>=0&&idx!==selI&&!pane.contains(document.activeElement&&document.activeElement.tagName==='INPUT'?document.activeElement:null)){selI=idx;render()}}
  const cv=pane.querySelector('.ed-cv');if(cv&&cvState&&cvState.kind!=='auto'){const x=sg.sec[PL.cur];if(x&&x.ed===sec()){const local=(bar-x.b0)*STEPS;let m=cv.parentElement.querySelector('.ed-cph');if(!m){m=document.createElement('i');m.className='ed-cph';cv.parentElement.appendChild(m)}m.style.left=(cvState.ox+local*cvState.cw-cv.parentElement.scrollLeft)+'px';m.style.display='block'}else{const m=cv.parentElement.querySelector('.ed-cph');if(m)m.style.display='none'}}})();
 // 탭 연결
 addEventListener('keydown',e=>{if(!document.body.classList.contains('ed-on')||pane.hidden)return;const t=e.target;if(t.closest&&t.closest('input,textarea,select,[contenteditable]'))return;const m=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
  if(m&&k==='z'){e.preventDefault();e.stopImmediatePropagation();e.shiftKey?redo():undo();return}if(m&&k==='y'){e.preventDefault();e.stopImmediatePropagation();redo();return}
  if(m&&k==='d'){e.preventDefault();e.stopImmediatePropagation();const b=pane.querySelector('[data-a=dup]');b&&b.click();return}
  if(e.altKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();selI=clamp(selI+(e.key==='ArrowLeft'?-1:1),0,ED().sec.length-1);render();return}},true);
 addEventListener('keydown',e=>{if(e.code!=='Space'||e.repeat||!document.body.classList.contains('ed-on')||pane.hidden)return;const t=e.target;if(t.closest&&t.closest('input,textarea,select,[contenteditable]'))return;e.preventDefault();e.stopImmediatePropagation();play(0)},true);
 // 되돌리기(↶) 뒤 화면 갱신
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#undo')&&!pane.hidden)setTimeout(render,30)});
 // 쉬움 ↔ 전문가: 숨는 도구의 값은 기본으로 돌리고, 숨은 화면에 있었다면 노트로
 function lvlSync(){if(!(window.mdEasy&&window.mdEasy()))return;if(view==='auto'){view='notes';if(REC)REC=null}zoom=1;nlen=1;follow=true}
 document.addEventListener('md-lvl',()=>{lvlSync();if(!pane.hidden)render()});
 window.edShow=function(){lvlSync();if(!window.edShow.did){window.edShow.did=1;let w='1';try{w=localStorage.getItem('mdv2-edWide')||'1'}catch(e){}if(innerWidth>760&&w!=='0')document.body.classList.add('ed-wide')}render();requestAnimationFrame(drawCanvas)};
 addEventListener('resize',()=>{if(!pane.hidden)drawCanvas()});
 let lastED=null;setInterval(()=>{if(!S.ED&&EDKEEP){S.ED=EDKEEP;remember()}else if(S.ED)EDKEEP=S.ED;if(pane.hidden){lastED=S.ED;return}if(S.ED!==lastED){lastED=S.ED;if(!drag&&!rs)render()}},700);
 window.__md={S:()=>S,PL:()=>PL,ctx:()=>ctx,pack:()=>packState(),unpack:t=>unpackState(t)};
 window.edReset=function(){S.ED=newSong();selI=0;render();remember()};
})();
