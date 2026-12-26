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
 const PROGS={dark:[0,5,3,4],bright:[2,6,0,5],tense:[0,1,0,6],dreamy:[3,5,0,2],epic:[0,6,5,4]},PDK=['none','pad','stab','arp'],TRK=['none','riser','gap','fill'];
 const EZK={d:['none','basic','rush','break','half','house'],b:['none','root','bounce','walk'],m:['none','calm','bounce','fast'],p:['quiet','normal','strong','boom']};
 const isArr=Array.isArray;
 // Studio data is embedded in the project. No paths or MIDI identifiers are serialized.
 const RATE15=22050,LIMIT15=RATE15*5,CH15=['lead','pad','bass','drums'];
 const tones15={classic:['기본 파형','Classic'],glass:['유리 건반','Glass keys'],felt:['펠트 피아노','Felt keys'],pluck:['짧은 현','Plucked string'],iron:['금속 타격','Steel mallet'],reed:['리드 오르간','Reed organ']};
 function studio15(raw){
  const num=(v,min,max,f)=>Number.isFinite(v)?clamp(v,min,max):f;
  const slots=[0,1,2].map(i=>{
   const a=raw?.slots?.[i];if(!a||typeof a.pcm!=='string'||a.pcm.length>294000||a.pcm.length%4||!a.pcm.length||/[^A-Za-z0-9+/=]/.test(a.pcm))return null;
   try{
    const len=atob(a.pcm).length;if(len%2||len<882||len>LIMIT15*2)return null;
    const from=num(a.from,0,len/2-441,0)|0;
    return {name:String(a.name||'Sample').slice(0,64),pcm:a.pcm,root:Math.round(num(a.root,24,96,60)),from,to:num(a.to,from+441,len/2,len/2)|0}
   }catch(_){return null}
  });
  const sound=raw?.sound;
  return {slots,sound:typeof sound==='string'&&(Object.hasOwn(tones15,sound)||/^s[012]$/.test(sound)&&slots[+sound[1]])?sound:'classic',
   mix:CH15.map((_,i)=>{const a=raw?.mix?.[i];return {gain:num(a?.gain,0,1.5,1),pan:num(a?.pan,-1,1,0),mute:a?.mute===true,solo:a?.solo===true}})}
 }
 function rack15(){const e=ED();return e.studio||(e.studio=studio15())}
 const sampleBuffers15=new WeakMap();
 function decode15(ac,a){
  let b=sampleBuffers15.get(a);if(b)return b;
  const bytes=atob(a.pcm);b=ac.createBuffer(1,bytes.length/2,RATE15);
  const ch=b.getChannelData(0);
  for(let j=0;j<ch.length;j++)ch[j]=((bytes.charCodeAt(j*2)|(bytes.charCodeAt(j*2+1)<<8))<<16>>16)/32768;
  sampleBuffers15.set(a,b);return b
 }
 function encode15(data){
  let raw='';
  for(const v of data){const x=Math.round(clamp(v,-1,1)*32767);raw+=String.fromCharCode(x&255,(x>>8)&255)}
  return btoa(raw)
 }
 function mix15(ac,n,ed){
  if(!n.studio15){
   const g=()=>ac.createGain();
   if(!n.leadG)n.leadG=g();else n.leadG.disconnect(n.pre);
   if(!n.padG)n.padG=g();else n.padG.disconnect(n.pre);
   n.kb.disconnect(n.pre);n.bb.disconnect(n.pre);
   n.studio15=[n.leadG,n.padG,n.bb,n.kb].map(src=>{
    const level=g(),pan=ac.createStereoPanner?.();src.connect(level);
    if(pan)level.connect(pan).connect(n.pre);else level.connect(n.pre);
    return {level,pan}
   })
  }
  const mix=ed.studio?.mix;if(!mix)return;
  const solo=mix.some(q=>q.solo);
  n.studio15.forEach(({level,pan},i)=>{
   const q=mix[i];level.gain.setTargetAtTime(q.mute||solo&&!q.solo?0:q.gain,ac.currentTime,.008);
   if(pan)pan.pan.setTargetAtTime(q.pan,ac.currentTime,.008)
  })
 }
 function voice15(ac,dest,a,key,t,dur,vel,wave){
  const env=ac.createGain(),sources=[],p=env.gain;
  env.connect(dest);p.setValueAtTime(0,t);
  const f=440*2**((key-69)/12);
  let length=dur;
  if(a?.pcm){
   const src=ac.createBufferSource(),speed=clamp(2**((key-a.root)/12),.0625,16);
   src.buffer=decode15(ac,a);src.playbackRate.value=speed;src.connect(env);
   length=Math.min(dur,(a.to-a.from)/RATE15/speed);
   src.start(t,a.from/RATE15);sources.push(src);
   p.linearRampToValueAtTime(vel*.86,t+Math.min(.004,length*.2));
   p.setValueAtTime(vel*.86,t+length*.75)
  }else{
   const [shape,ratio,weight,decay]=({glass:['sine',3,.22,.24],felt:['triangle',2,.16,.18],pluck:['triangle',3,.24,.069],iron:['sine',2.71,.46,.095],reed:['sawtooth',1.004,.35,2]})[a]||[wave,1.006,.45,.45];
   for(const [m,w] of [[1,1],[ratio,weight]]){
    if(f*m>=ac.sampleRate*.47)continue;
    const src=ac.createOscillator(),level=ac.createGain();src.type=m===1?shape:'sine';src.frequency.value=f*m;
    level.gain.value=w;src.connect(level).connect(env);src.start(t);sources.push(src)
   }
   p.linearRampToValueAtTime(.56*vel,t+.005);p.setTargetAtTime(.0001,t+.006,decay);
   p.setValueAtTime(.56*vel*Math.exp(-Math.max(0,dur-.006)/decay),t+dur);
   length+=.05
  }
  p.linearRampToValueAtTime(0,t+length);
  for(const src of sources)src.stop(t+length+.003);
  return ()=>{const now=ac.currentTime;p.cancelScheduledValues(now);p.setTargetAtTime(0,now,.008);sources.forEach(src=>{try{src.stop(now+.045)}catch(_){}})}
 }
 let preview15=null,port15=null,access15=null,writing15=false,cursor15=0,dialog15=null,slot15=0,tab15='sound';
 const held15=new Map();
 function engine15(){
  if(!preview15||preview15.state==='closed')preview15=new (window.AudioContext||window.webkitAudioContext)();
  if(preview15.state==='suspended')preview15.resume().catch(()=>{});
  return preview15
 }
 function quiet15(){held15.forEach(f=>f());held15.clear()}
 function listen15(key,vel,dur,id){
  const a=rack15(),ac=engine15(),sample=a.slots[+a.sound[1]];
  if(held15.has(id))held15.get(id)();
  if(held15.size>=12){const first=held15.keys().next().value;held15.get(first)();held15.delete(first)}
  const release=voice15(ac,ac.destination,sample||a.sound,key,ac.currentTime+.005,dur,vel*.22*ED().lead.vol,ED().lead.wave);
  held15.set(id,release)
 }
 function midi15({data}){
  const [cmd,key,v]=data,kind=cmd&240,id=128*(cmd&15)+key;
  if(kind===176&&(key===120||key===123)){quiet15();return}
  if(kind===128||kind===144&&!v){held15.get(id)?.();held15.delete(id);return}
  if(kind!==144||pane.hidden||document.hidden||!dialog15?.open||busy()||document.body.classList.contains('lab-on'))return;
  listen15(key,v/127,8,id);
  if(writing15&&!playing()){
   const q=sec();let degree=0;
   const note=i=>57+S.root+deg2semi(i);
   for(let j=1;j<LEADROWS;j++)if(Math.abs(note(j)-key)<Math.abs(note(degree)-key))degree=j;
   if(q.L.length>=1024||cursor15>=q.bars*16){writing15=false;show15();return}
   hist();q.L=q.L.filter(n=>n[0]!==cursor15||n[1]!==degree);
   const len=Math.min(nlen,q.bars*16-cursor15);
   q.L.push([cursor15,degree,len,Math.max(.1,v/127)]);q.L.sort((a,b)=>a[0]-b[0]);
   cursor15+=len;changed();if(cursor15>=q.bars*16){writing15=false;cursor15=0}
   show15()
  }
  const out=dialog15.querySelector('[data-last]');if(out)out.textContent='MIDI '+key+'  /  '+v
 }
 function bind15(p){
  quiet15();writing15=false;if(port15)port15.onmidimessage=null;
  port15=p||null;if(p)p.onmidimessage=midi15
 }
 async function connect15(){
  if(!navigator.requestMIDIAccess)return tell15(L('이 환경은 MIDI를 지원하지 않아요. PC Chrome 또는 Edge를 이용하세요.','Use desktop Chrome or Edge for MIDI.'));
  engine15();
  try{
   access15=await navigator.requestMIDIAccess({sysex:false});
   const refresh=()=>{
    const list=[...access15.inputs.values()].filter(p=>p.state!=='disconnected');
    if(!list.includes(port15))bind15(list[0]);
    if(dialog15.open&&tab15==='midi')show15()
   };
   access15.onstatechange=refresh;refresh()
  }catch(_){tell15(L('MIDI 접근 권한을 확인하세요.','Check MIDI permission.'))}
 }
 function tell15(s){const el=dialog15?.querySelector('[data-msg]');if(dialog15?.open&&el)el.textContent=s;else toast(s)}
 function radioDB15(action,value){
  return new Promise((resolve,reject)=>{
   const req=indexedDB.open('meltdown-radio',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('tape');
   req.onerror=()=>reject(req.error);
   req.onsuccess=()=>{
    const db=req.result;db.onversionchange=()=>db.close();
    const tx=db.transaction('tape',action==='read'?'readonly':'readwrite'),store=tx.objectStore('tape');
    const result=action==='read'?store.get('guard'):action==='clear'?store.delete('guard'):store.put(value,'guard');
    tx.oncomplete=()=>{db.close();resolve(result.result)};
    tx.onabort=()=>{db.close();reject(tx.error)}
   }
  })
 }
 let tape15='',ticket15=0;
 async function radio15(action,blob,name){
  if(action==='put'&&(!blob||blob.size>64*1024*1024))return tell15(L('64MB 이하의 WAV 또는 MP3를 선택하세요.','Choose WAV or MP3 up to 64 MB.'));
  const id=++ticket15;
  try{
   const result=await radioDB15(action,action==='put'?{blob,name}:null);
   if(id!==ticket15)return;
   tape15=action==='read'?result?.name||'':action==='clear'?'':name;
   if(dialog15?.open&&tab15==='radio')show15();
   if(action!=='read')tell15(tape15?L('경비실 라디오에 저장했어요.','Saved to the guard radio.'):L('라디오를 비웠어요.','Radio cleared.'))
  }catch(_){tell15(L('라디오 저장 공간을 확인하세요.','Check local radio storage.'))}
 }
 let importing15=false;
 function clipStart15(duration){
  return new Promise(resolve=>{
   const d=document.createElement('dialog'),max=Math.floor((duration-.02)*100)/100;
   d.id='clipStart15';
   d.innerHTML=`<form method="dialog"><strong>${L('샘플 가져오기','Import sample')} · ${duration.toFixed(2)} s</strong>
    <p>${L('선택한 위치부터 최대 5초를 가져옵니다.','Import up to 5 seconds from the selected position.')}</p>
    <label>${L('시작 시간(초)','Start (seconds)')} <input required type="number" min="0" max="${max}" step="0.01" value="0" autofocus></label>
    <p><button value="ok">${L('가져오기','Import')}</button> <button value="cancel" formnovalidate>${L('취소','Cancel')}</button></p></form>`;
   d.onkeydown=e=>e.stopPropagation();
   d.onclose=()=>{const value=d.returnValue==='ok'?d.querySelector('input').value:null;d.remove();resolve(value)};
   document.body.appendChild(d);d.showModal()
  })
 }
 function pick15(radio){
  const input=document.createElement('input');input.type='file';input.accept=radio?'.wav,.mp3,audio/wav,audio/mpeg':'audio/*';
  const current=ED(),slot=slot15;
  input.onchange=async()=>{
   const file=input.files[0];if(!file||importing15)return;
   if(radio){
    if(!/\.(wav|mp3)$/i.test(file.name))return tell15('WAV / MP3');
    if(!file.size||file.size>64*1024*1024)return tell15('WAV / MP3 · 1 B – 64 MB');
    const probe=new Audio(),url=URL.createObjectURL(file),job=++ticket15;
    try{
     await new Promise((ok,fail)=>{
      const timer=setTimeout(fail,10000);
      probe.onloadedmetadata=()=>{clearTimeout(timer);ok()};
      probe.onerror=()=>{clearTimeout(timer);fail()};
      probe.preload='metadata';probe.src=url
     });
     if(job===ticket15)return radio15('put',file,file.name)
    }catch(_){tell15(L('재생할 수 없는 파일입니다.','Cannot play this file.'))}
    finally{probe.removeAttribute('src');probe.load();URL.revokeObjectURL(url)}
    return
   }
   if(file.size>12*1024*1024)return tell15(L('12MB 이하의 짧은 파일을 선택하세요.','Choose a short file up to 12 MB.'));
   importing15=true;tell15(L('음원 분석 중…','Decoding…'));
   try{
    const offline=new OfflineAudioContext(1,1,RATE15);
    const raw=await offline.decodeAudioData(await file.arrayBuffer());
    if(raw.length<441)throw Error('short');
    let start=0;
    if(raw.length>LIMIT15){
     if(!dialog15.open||current!==ED())return;
     const text=await clipStart15(raw.duration);
     if(text===null){tell15(L('취소됨','Canceled'));return}
     start=Math.round(Number(text)*RATE15);
     if(!Number.isFinite(start)||start<0||start>raw.length-441)throw Error('start')
    }
    const buf=new Float32Array(Math.min(raw.length-start,LIMIT15));
    for(let i=0;i<raw.numberOfChannels;i++){const d=raw.getChannelData(i);for(let j=0;j<buf.length;j++)buf[j]+=d[j+start]/raw.numberOfChannels}
    if(current!==ED()||busy()||!dialog15.open)return;
    const r=rack15();
    if(r.slots[slot]&&!confirm(L('이 슬롯의 샘플을 교체할까요?','Replace this sample?')))return;
    hist();quiet15();r.slots[slot]={pcm:encode15(buf),from:0,to:buf.length,root:60,name:file.name.slice(0,64)};
    slot15=slot;r.sound='s'+slot;remember();show15();tell15(L('리드에 적용했어요.','Applied to the lead.'))
   }catch(_){tell15(L('음원 형식 또는 시작 시간을 확인하세요.','Check audio format or start time.'))}finally{importing15=false}
  };
  input.click()
 }
 function open15(){
  if(!dialog15){
   const d=dialog15=document.createElement('dialog');d.id='studio15';d.setAttribute('aria-label',L('사운드 랙','Sound rack'));
   document.body.appendChild(d);
   d.addEventListener('close',()=>{quiet15();writing15=false;preview15?.suspend().catch(()=>{});render()});
   d.onclick=click15;d.oninput=input15;d.onchange=change15;
   d.addEventListener('keydown',ev=>ev.stopPropagation());
   addEventListener('blur',quiet15);
   document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet15()})
  }
  if(!dialog15.open){cursor15=0;show15();dialog15.showModal();radio15('read')}
 }
 function show15(){
  const r=rack15(),s=r.slots[slot15],d=dialog15;
  const btn=(act,name,on=false,disabled=false)=>`<button type="button" data-do="${act}" class="${on?'picked':''}" ${disabled?'disabled':''}>${name}</button>`;
  const range=(key,label,v,min,max,step=1,unit='')=>`<label>${label}<input data-v15="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${v}"><output data-unit="${unit}">${v}${unit}</output></label>`;
  const tabs={sound:L('악기 · 샘플','Instruments'),mix:L('믹서 · EQ','Mixer · EQ'),midi:'MIDI',radio:L('경비실 라디오','Guard radio')};
  let body='';
  if(tab15==='sound'){
   body=`<h3>${L('리드 악기','Lead instrument')}</h3><div class="s15row">${Object.entries(tones15).map(([k,v])=>btn('voice:'+k,L(...v),r.sound===k)).join('')}</div>
    <h3>${L('샘플러','Sampler')} · 22.05 kHz / MONO</h3>
    <div class="s15row">${r.slots.map((a,i)=>btn('slot:'+i,(r.sound==='s'+i?'● ':'')+'0'+(i+1)+' · '+esc(a?.name||L('비어 있음','Empty')),slot15===i)).join('')}</div>
    <p>${L('파일당 최대 12MB. 최대 5초를 잘라 리드 음표에 적용해요. 슬롯을 누르면 악기가 바뀝니다.','Up to 12 MB per file. Select a clip up to 5 seconds for the lead. Select a slot to use it.')}</p>
    <div class="s15row">${btn('import',L('음원 불러오기','Import audio'))}${s?btn('delete',L('슬롯 비우기','Clear slot')):''}</div>
    ${s?'<canvas width="650" height="76"></canvas>'+range('from',L('시작','Start'),Math.round(s.from/RATE15*1000),0,Math.round(atob(s.pcm).length/2/RATE15*1000)-20,1,' ms')+range('to',L('끝','End'),Math.round(s.to/RATE15*1000),20,Math.round(atob(s.pcm).length/2/RATE15*1000),1,' ms')+range('root',L('기준음','Root MIDI'),s.root,24,96):''}
    <div class="s15row">${btn('listen',L('▶ 악기 미리 듣기','▶ Audition'))}${btn('quiet',L('멈춤','Silence'))}</div>`
  }else if(tab15==='mix'){
   const names=[L('리드','Lead'),L('패드','Pad'),L('베이스','Bass'),L('드럼','Drums')];
   body=`<div class="s15row">${btn('play',playing()?L('■ 정지','■ Stop'):L('▶ 곡 재생','▶ Play'))}${btn('flat',L('믹서 · EQ 초기화','Reset mixer · EQ'))}</div>
   <p>${L('M 음소거 · S 단독 재생 · 팬은 좌우 위치입니다.','M mute · S solo · Pan left or right.')}</p>
   <div class="s15grid">${r.mix.map((q,i)=>'<section><div class="s15row"><b>'+names[i]+'</b>'+btn('mute:'+i,'M',q.mute)+btn('solo:'+i,'S',q.solo)+'</div>'+range('gain:'+i,L('볼륨','Level'),Math.round(q.gain*100),0,150,1,'%')+range('pan:'+i,L('팬','Pan'),Math.round(q.pan*100),-100,100)+'</section>').join('')}</div>
   <h3>MASTER EQ</h3><div class="s15row">${[L('평탄','Flat'),L('저음 강조','Deep'),L('선명하게','Presence'),L('라디오','Radio')].map((v,i)=>btn('eq:'+i,v)).join('')}</div>
   <div class="s15grid">${EQF.map((f,i)=>range('eq:'+i,(f>=1000?f/1000+'k':f)+' Hz',S.EQ[i],-15,15,.5,' dB')).join('')}</div>`
  }else if(tab15==='midi'){
   const list=access15?[...access15.inputs.values()].filter(p=>p.state!=='disconnected'):[];
   body=`<h3>MIDI IN</h3><div class="s15row">${btn('connect',L('건반 연결','Connect MIDI'))}
   <select aria-label="MIDI input" data-device>${list.map((p,i)=>'<option value="'+esc(p.id)+'" '+(port15===p?'selected':'')+'>'+esc(p.name||'MIDI '+(i+1))+'</option>').join('')||'<option>—</option>'}</select>${btn('disconnect',L('해제','Disconnect'))}</div>
   <p>${access15&&!list.length?L('연결된 MIDI 입력이 없습니다.','No MIDI inputs.'):L('이 창에서 건반을 누르면 현재 리드 음색으로 연주합니다.','Play the lead while this panel is open.')}</p>
   <h3>${esc(sec().n)} · <span id="step15">${cursor15+1}</span> / ${sec().bars*16}</h3>
   ${range('cursor',L('입력 칸','Step'),cursor15+1,1,sec().bars*16)}
   <div class="s15row">${btn('record',writing15?L('● 기록 중','● Armed'):L('스텝 기록','Step record'),writing15,!port15||playing())}${btn('quiet',L('멈춤','Silence'))}<output data-last></output></div>
   <p>${L('재생을 멈춘 뒤 기록을 켜면 건반을 누를 때마다 음 길이만큼 전진합니다. 현재 음계의 가장 가까운 음으로 입력하며 건반 세기도 기록해요.','Stop playback to arm. Each note advances one note length and snaps to the nearest scale pitch. Velocity is recorded.')}</p>`
  }else{
   body=`<h3>B-WING · 01</h3><b>${esc(tape15||L('등록된 곡 없음','No track'))}</b>
   <p>${L('완성곡을 내보낸 뒤 경비실 라디오 버튼을 누르거나 WAV·MP3 파일을 등록하세요. 지하실 입구 경비 책상 근처에서 한 곡이 작게 반복됩니다. 이 기기에만 저장되며 프로젝트 공유 시 제외됩니다.','Export a track and use Guard radio, or choose WAV/MP3. One track loops quietly near the guard desk. Local only, excluded from sharing.')}</p>
   <div class="s15row">${btn('radio-file',L('곡 등록 · 64MB 이하','Choose track · 64 MB max'))}${btn('radio-off',L('라디오 비우기','Clear radio'),false,!tape15)}</div>`
  }
  const y=d.querySelector('main')?.scrollTop||0;
  d.innerHTML=`<header><b>STUDIO / 15</b>${btn('close',L('닫기 ×','Close ×'))}</header><nav>${Object.keys(tabs).map(k=>btn('tab:'+k,tabs[k],tab15===k)).join('')}</nav><main>${body}</main><footer data-msg role="status"></footer>`;
  d.querySelector('main').scrollTop=y;
  if(tab15==='sound'&&s)wave15(s)
 }
 function wave15(s){
  const c=dialog15.querySelector('canvas');if(!c)return;
  const g=c.getContext('2d'),data=(sampleBuffers15.get(s)||decode15(new OfflineAudioContext(1,1,RATE15),s)).getChannelData(0);
  g.fillStyle='#071310';g.fillRect(0,0,650,76);g.fillStyle='#183a2e';g.fillRect(s.from*650/data.length,0,(s.to-s.from)*650/data.length,76);
  for(let i=0;i<650;i++){
   const x=Math.floor(data.length*i/650);let peak=0;
   for(let j=x;j<data.length*(i+1)/650;j++)peak=Math.max(peak,Math.abs(data[j]));
   g.fillStyle=x<s.from||x>=s.to?'#475951':'#a1e6bb';g.fillRect(i,38-peak*37,1,Math.max(1,peak*74))
  }
 }
 function apply15(){
  if(playing()){
   mix15(ctx,N,ED());
   if(window.__edKeep){const base=JSON.parse(window.__edKeep);base.EQ=S.EQ;window.__edKeep=JSON.stringify(base)}
  }
  remember()
 }
 function click15(ev){
  const el=ev.target.closest('[data-do]');if(!el)return;
  const [act,key]=el.dataset.do.split(':'),r=rack15();
  if(act==='close'){dialog15.close();return}
  if(act==='tab'){quiet15();writing15=false;tab15=key;dialog15.querySelector('main').scrollTop=0;show15();return}
  if(act==='play'){play(0);show15();return}
  if(act==='connect'){connect15();return}
  if(act==='disconnect'){if(access15)access15.onstatechange=null;access15=null;bind15(null);show15();return}
  if(act==='record'){writing15=!writing15;show15();return}
  if(act==='quiet'){quiet15();return}
  if(act==='import'||act==='radio-file'){pick15(act==='radio-file');return}
  if(act==='radio-off'){radio15('clear');return}
  if(act==='listen'){
   quiet15();const s=r.slots[+r.sound[1]];listen15(s?.root||60,1,s?5:.9,'preview');return
  }
  if(act==='slot'){slot15=+key;if(!r.slots[slot15]){show15();return}}
  hist(act==='eq'||act==='flat');quiet15();
  if(act==='voice')r.sound=key;
  if(act==='slot')r.sound='s'+slot15;
  if(act==='delete'){r.slots[slot15]=null;if(r.sound==='s'+slot15)r.sound='classic'}
  if(act==='mute'||act==='solo')r.mix[+key][act]=!r.mix[+key][act];
  if(act==='flat')r.mix=studio15().mix;
  if(act==='eq'||act==='flat'){
   S.EQ=[[0,0,0,0,0,0,0,0],[4,3,1,0,0,-1,-1,0],[-2,-1,-2,0,2,3,2,1],[-12,-8,-2,3,4,1,-8,-14]][+key||0].slice();syncEq()
  }
  apply15();show15()
 }
 const touched15=new WeakSet();
 function input15(ev){
  const el=ev.target;if(!el.dataset.v15)return;
  const [k,i]=el.dataset.v15.split(':'),v=+el.value;
  if(k==='cursor'){cursor15=v-1;dialog15.querySelector("#step15").textContent=v;return}
  if(!touched15.has(el)){hist(k==='eq');touched15.add(el)}
  const r=rack15();
  if(k==='eq'){S.EQ[+i]=v;syncEq()}
  else if(k==='gain'||k==='pan')r.mix[+i][k]=v/100;
  else{
   const s=r.slots[slot15];
   if(k==='root')s.root=v;
   else{
    const x=Math.round(v*RATE15/1000);
    s[k]=k==='from'?Math.min(s.to-441,x):Math.min(atob(s.pcm).length/2,Math.max(s.from+441,x));
    el.value=Math.round(s[k]*1000/RATE15);wave15(s)
   }
  }
  const out=el.nextElementSibling;out.textContent=el.value+out.dataset.unit;apply15()
 }
 function change15(ev){
  const el=ev.target;
  if(el.hasAttribute('data-device')){bind15(access15?.inputs.get(el.value));show15()}
  else touched15.delete(el)
 }

 // ── 데이터
 function newSec(n,bars){return {n:n||'A',bars:bars||4,c:0,D:[S.D.map(r=>r.slice())],B:[S.B.slice()],L:[],auto:{},on:null,fx:-1,pd:'none',tr:'none',ch:null}}
 function newSong(){return {bpm:S.bpm,boom:1,loop:0,prog:'dark',swing:0,pad:{vol:.45},lead:{vol:.5,wave:'sawtooth'},sec:[newSec(L('인트로','Intro'),4)]}}
 // 프리셋·처음 상태로 등으로 소리 설정(S)이 통째로 바뀌어도 곡은 남겨 둠
 let EDKEEP=null;
 function ED(){if(!S.ED)S.ED=EDKEEP||newSong();EDKEEP=S.ED;return S.ED}
 window.edClean=function(o){if(!o||typeof o!=='object'||!isArr(o.sec))return undefined;
  const out={bpm:clamp(+o.bpm||150,60,220),boom:o.boom?1:0,loop:o.loop?1:0,lead:{vol:clamp(+(o.lead?.vol??.5),0,1),wave:['sawtooth','square','triangle','sine'].includes(o.lead&&o.lead.wave)?o.lead.wave:'sawtooth'},prog:Object.prototype.hasOwnProperty.call(PROGS,o.prog)?o.prog:'dark',pad:{vol:clamp(+(o.pad&&o.pad.vol!=null?o.pad.vol:.45),0,1)},sec:[]};
  if(o.studio)out.studio=studio15(o.studio);
  if(o.swing!=null&&isFinite(+o.swing))out.swing=clamp(+o.swing,0,.75);
  if(['mine','light','full','custom'].includes(o.bg))out.bg=o.bg;if(o.bgOn&&typeof o.bgOn==='object'){out.bgOn={};LAYERS.forEach(id=>{if(id!=='bass'&&id!=='drums'&&o.bgOn[id])out.bgOn[id]=1})}
  let tot=0;
  for(const q of o.sec.slice(0,MAXSEC)){if(!q||typeof q!=='object')continue;const bars=clamp(Math.round(+q.bars||4),1,MAXBARS);if(tot+bars>MAXTOTAL)break;tot+=bars;
   const sec={n:String(q.n||'').slice(0,24)||'?',bars,c:clamp(Math.round(+q.c||0),0,COLORS.length-1),D:[],B:[],L:[],auto:{},on:null,fx:Number.isInteger(q.fx)&&q.fx>=0&&q.fx<(typeof FXL!=='undefined'?FXL.length:9)?q.fx:-1};
   if(isArr(q.D))sec.D=q.D.slice(0,MAXBARS).filter(d=>isArr(d)&&d.length===4&&d.every(r=>isArr(r)&&r.length===STEPS)).map(d=>d.map(r=>r.map(v=>v?1:0)));
   if(isArr(q.B))sec.B=q.B.slice(0,MAXBARS).filter(b=>isArr(b)&&b.length===STEPS).map(b=>b.map(v=>Number.isInteger(v)&&v>=0&&v<BASSROWS?v:-1));
   if(isArr(q.L))sec.L=q.L.slice(0,1024).filter(n=>isArr(n)&&n.length>=3).map(n=>[clamp(Math.round(+n[0]||0),0,bars*STEPS-1),clamp(Math.round(+n[1]||0),0,LEADROWS-1),clamp(Math.round(+n[2]||1),1,64),clamp(+(n[3]==null?1:n[3]),.1,1)]);
   if(q.auto&&typeof q.auto==='object')for(const [k] of LANES()){const a=q.auto[k];if(isArr(a))sec.auto[k]=a.slice(0,256).filter(p=>isArr(p)&&p.length===2).map(p=>[clamp(+p[0]||0,0,1),clamp(+p[1]||0,0,1)]).sort((x,y)=>x[0]-y[0])}
   if(q.on&&typeof q.on==='object'){sec.on={};LAYERS.forEach(id=>{if(id in q.on)sec.on[id]=q.on[id]?1:0})}
   sec.pd=PDK.includes(q.pd)?q.pd:'none';sec.tr=TRK.includes(q.tr)?q.tr:'none';if(isArr(q.ch))sec.ch=q.ch.slice(0,bars).map(v=>Number.isInteger(v)&&v>=0&&v<7?v:null);else sec.ch=null;
   if(q.ez&&typeof q.ez==='object'){const z={s:(+q.ez.s>>>0)||1,h:{}};for(const f in EZK)if(EZK[f].includes(q.ez[f])){z[f]=q.ez[f];if(q.ez.h&&Number.isInteger(q.ez.h[f]))z.h[f]=q.ez.h[f]}sec.ez=z}
   out.sec.push(sec)}
  if(!out.sec.length)return undefined;return out};
 // 시작할 때 저장본에서 온 곡은 편집기가 뜬 뒤 한 번 더 검사
 if(S.ED){const c=window.edClean(S.ED);if(c)S.ED=c;else delete S.ED}
 // ── 엔진 훅
 const total=ed=>ed.sec.reduce((a,x)=>a+x.bars,0);
 function secAt(bar){const sg=PL&&PL.sg;if(!sg||!sg.ed)return null;if(sg.loop)bar=((bar%sg.total)+sg.total)%sg.total;for(const x of sg.sec)if(bar>=x.b0&&bar<x.b0+x.bars)return x;return null}
 window.edPat=function(i){const bar=Math.floor(i/STEPS),x=secAt(bar);if(!x)return null;const q=x.ed,rb=bar-x.b0;
  let D=q.D.length?q.D[rb%q.D.length]:S.D,B=q.B.length?q.B[rb%q.B.length]:S.B;
  if(rb===q.bars-1&&(q.tr==='gap'||q.tr==='fill')){D=trPat(q.tr,D);if(q.tr==='gap')B=B.map((v,s)=>s>=12?-1:v)}return {D,B,name:q.n}};
 const TRC=new WeakMap();
 function trPat(k,D){let m=TRC.get(D);if(!m){m={};TRC.set(D,m)}if(m[k])return m[k];const d=D.map(r=>r.slice());
  if(k==='gap')d.forEach(r=>{for(let s=12;s<16;s++)r[s]=0});else{[12,14].forEach(s=>d[0][s]=1);for(let s=8;s<16;s++)d[1][s]=s<12?(s%2?0:1):1;for(let s=12;s<16;s++)d[2][s]=0;d[3][15]=1}
  return m[k]=d}
 const deg2semi=d=>SCALE[d%7]+12*Math.floor(d/7);
 function leadNote(t,deg,dur,vel){if(!ctx||!N)return;const ed=ED(),f=220*2**((S.root+deg2semi(deg))/12);
  if(!N.leadG){N.leadG=ctx.createGain();N.leadG.gain.value=1;N.leadG.connect(N.pre)}
  N.leadG.gain.setTargetAtTime((S.ON.lead===0?0:1)*ed.lead.vol*.22,t,.02);
  if(ed.studio&&ed.studio.sound!=='classic'){
   const a=ed.studio,k=a.sound;
   voice15(ctx,N.leadG,a.slots[+k[1]]||k,57+S.root+deg2semi(deg),t,dur,vel,ed.lead.wave);return
  }
  const o=ctx.createOscillator(),o2=ctx.createOscillator(),fl=ctx.createBiquadFilter(),a=ctx.createGain();o.type=o2.type=ed.lead.wave;o.frequency.value=f;o2.frequency.value=f*1.006;
  fl.type='lowpass';fl.Q.value=4;const pk=1200+3800*(N.curP||0);fl.frequency.setValueAtTime(pk*1.8,t);fl.frequency.exponentialRampToValueAtTime(Math.max(300,pk*.5),t+Math.min(dur,.35));
  a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(.55*vel,t+.008);a.gain.setTargetAtTime(.32*vel,t+.02,.08);a.gain.setTargetAtTime(0,t+dur,.05);
  o.connect(fl);o2.connect(fl);fl.connect(a).connect(N.leadG);o.start(t);o2.start(t);o.stop(t+dur+.4);o2.stop(t+dur+.4);
  try{N.pitch&&(N.pitch.lead=f)}catch(e){}}
 window.edLeadNote=leadNote;
 const chordAt=(q,b)=>{const c=q.ch&&q.ch[b];return Number.isInteger(c)?c:PROGS[ED().prog||'dark'][b%4]};
 const chords=q=>Array.from({length:q.bars},(_,b)=>chordAt(q,b));
 function padNote(t,degs,dur,kind){if(!ctx||!N)return;const ed=ED();
  if(!N.padG){N.padG=ctx.createGain();N.padG.gain.value=0;N.padG.connect(N.pre)}
  N.padG.gain.setTargetAtTime((S.ON.lead===0?0:1)*(ed.pad?ed.pad.vol:.45)*.2,t,.05);
  const fc=kind==='pad'?900+900*(N.curP||0):kind==='stab'?2400:3200,atk=kind==='pad'?Math.min(.35,dur*.3):.006,v=(kind==='arp'?.5:.42)/Math.sqrt(degs.length);
  for(const d of degs){const f=220*2**((S.root+deg2semi(d))/12),o=ctx.createOscillator(),o2=ctx.createOscillator(),fl=ctx.createBiquadFilter(),a=ctx.createGain();
   o.type='sawtooth';o2.type=kind==='arp'?'square':'triangle';o.frequency.value=f;o2.frequency.value=f*(kind==='pad'?1.004:2);o.detune.value=kind==='pad'?-7:0;fl.type='lowpass';fl.Q.value=kind==='stab'?3:1;fl.frequency.value=fc;
   a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+atk);if(kind==='pad')a.gain.setTargetAtTime(v*.8,t+atk,.3);else a.gain.setTargetAtTime(v*.35,t+atk,kind==='stab'?.06:.09);a.gain.setTargetAtTime(0,t+dur,kind==='pad'?.25:.05);
   o.connect(fl);o2.connect(fl);fl.connect(a).connect(N.padG);o.start(t);o2.start(t);o.stop(t+dur+1.4);o2.stop(t+dur+1.4)}}
 function riserAt(t,dur){if(!ctx||!N)return;if(!N.edNz){const b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1;N.edNz=b}
  const src=ctx.createBufferSource(),bp=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=N.edNz;src.loop=true;bp.type='bandpass';bp.Q.value=2.5;
  bp.frequency.setValueAtTime(300,t);bp.frequency.exponentialRampToValueAtTime(7000,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+dur*.97);g.gain.linearRampToValueAtTime(0,t+dur+.03);
  src.connect(bp).connect(g).connect(N.pre);src.start(t);src.stop(t+dur+.1)}
 window.edLead=function(t,i,sd){const bar=Math.floor(i/STEPS),x=secAt(bar);if(!x)return;const q=x.ed,ls=(bar-x.b0)*STEPS+(i%STEPS);
  const rb=bar-x.b0,st=i%STEPS,last=rb===q.bars-1;if(last&&q.tr==='gap'&&st>=12)return;
  for(const n of q.L)if(n[0]===ls)leadNote(t,n[1],Math.max(.06,n[2]*sd*.95),n[3]||1);
  if(last&&q.tr==='riser'&&st===0)riserAt(t,sd*16);
  if(q.pd&&q.pd!=='none'){const c=chordAt(q,rb),tri=[c,c+2,c+4];
   if(q.pd==='pad'&&st===0)padNote(t,tri,sd*16,'pad');else if(q.pd==='stab'&&st%4===2)padNote(t,tri,sd*1.5,'stab');else if(q.pd==='arp'&&st%2===0)padNote(t,[[c,c+2,c+4,c+7][(st/2)%4]+7],sd*1.8,'arp')}};
 function curve(pts,x){if(!pts||!pts.length)return null;if(x<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++)if(x<=pts[i][0]){const a=pts[i-1],b=pts[i],t=(x-a[0])/Math.max(1e-6,b[0]-a[0]);return a[1]+(b[1]-a[1])*t}return pts[pts.length-1][1]}
 function applyLane(k,v){if(k==='lever')S.lever=v;else if(k==='hi')S.hi=Math.max(S.lo+3,v*100);else if(k.startsWith('M.')){const m=k.slice(2);if(!MAC[m])return;S.M[m]=Math.round(v*100);const ch=MAC[m][3](v);for(const q in ch)S[q]=ch[q]}}
 function laneVal(k){if(k==='lever')return S.lever;if(k==='hi')return S.hi/100;if(k.startsWith('M.'))return (S.M[k.slice(2)]||0)/100;return 0}
 let REC=null; // {lane, sec, last}
 window.edAuto=function(x,pr){const q=x.ed;if(!q)return;if(x._lp!=null&&pr<x._lp-.5&&PL)PL.fired={};x._lp=pr;
  for(const k in q.auto){if(REC&&REC.lane===k)continue;const v=curve(q.auto[k],pr);if(v!=null)applyLane(k,v)}
  if(REC){const k=REC.lane;if(REC.sec!==q){REC.sec=q;q.auto[k]=(q.auto[k]||[]).filter(p=>p[0]<pr-.001);REC.last=null}
   const v=laneVal(k),a=q.auto[k]||(q.auto[k]=[]);if(!REC.last||Math.abs(v-REC.last[1])>.008||pr-REC.last[0]>.06){
    while(a.length&&a[a.length-1][0]>=pr)a.pop();const p=[+pr.toFixed(4),+v.toFixed(3)];a.push(p);REC.last=p;REC.dirty=true}}};
 // ── 원자로 소리: 내 곡 밑에 원자로 고유 소리(드론 · 가이거 · 사이렌 · 증기 · 원곡 수식 비트 …)를 얼마나 깔지
 //   mine 내 곡만(기본) · light 살짝 깔기 · full 원자로 전부(예전 방식: 지금 노심 설정 그대로) · custom 직접 고르기(전문가)
 //   드럼 · 베이스 층은 내 곡의 드럼 · 베이스가 지나가는 길이라 항상 켬
 const REACT=LAYERS.filter(id=>id!=='bass'&&id!=='drums'),BGK=['mine','light','full','custom'];
 function bgON(ed){const bg=BGK.includes(ed.bg)?ed.bg:'mine';if(bg==='full')return Object.assign({},window.__edBaseON||S.ON);
  const o={drums:1,bass:1};REACT.forEach(id=>o[id]=0);if(bg==='light'){o.drone=1;o.steam=1;o.geiger=1}else if(bg==='custom'&&ed.bgOn)REACT.forEach(id=>{if(ed.bgOn[id])o[id]=1});return o}
 const ez0=()=>!!(window.mdEasy&&window.mdEasy());
 function bgHTML(e,pro){const bg=BGK.includes(e.bg)?e.bg:'mine';const opts=[['mine',L('내 곡만','My song only')],['light',L('살짝 깔기','Light bed')],['full',L('원자로 전부','Full reactor')]].concat(pro?[['custom',L('직접 고르기','Pick sounds')]]:[]);
  const hint={mine:L('내가 만든 드럼 · 베이스 · 멜로디 · 화음만 나와요','Only your drums, bass, melody and chords play'),light:L('내 곡 밑에 드론 · 증기 · 가이거 소리만 은은하게 깔아요','Only a drone, steam and the Geiger counter sit under your song'),full:L('원자로의 모든 소리가 함께 나와요(지금 노심 설정 그대로)','Every reactor sound plays along (your current core setup)'),custom:L('곡 밑에 깔 원자로 소리를 골라요','Choose the reactor sounds to play under your song')}[bg];
  let h=`<div class="ed-bg"><span class="ed-bgk">${L('원자로 소리','Reactor sounds')}</span><div class="ed-bgs" role="group">${opts.map(([k,t])=>`<button class="vbtn${bg===k?' on':''}" data-bg="${k}" aria-pressed="${bg===k}">${t}</button>`).join('')}</div><span class="ed-bgh">${hint}</span>`;
  if(pro&&bg==='custom')h+=`<div class="ed-layers ed-bgl">${REACT.map(id=>{const on=!!(e.bgOn&&e.bgOn[id]);return `<button class="ed-lay ${on?'on':'off'}" data-bgl="${id}">${window.MD_LANG==='ko'?NAME[id]:(window.mdX||String)(NAME[id])}<small>${on?'ON':'OFF'}</small></button>`}).join('')}</div>`;
  return h+'</div>'}
 function bgLive(){if(playing()&&PL){PL.sg=buildSong();PL.cur=-1;PL.fired={}}}
 // ── 재생
 function buildSong(){const ed=ED();let b=0;const selection=loopSel&&EX?.phase!=='rec';const list=selection?[ed.sec[clamp(selI,0,ed.sec.length-1)]]:ed.sec;const sec=list.map(q=>{const x={n:q.n,bars:q.bars,b0:b,ed:q,set:{ON:Object.assign({},bgON(ed),q.on||{})},fx:q.fx>=0?[[0,q.fx]]:null};b+=q.bars;return x});
  return {name:L('내 곡','My song'),bpm:ed.bpm,loop:EX?.phase!=='rec'&&(selection||!!ed.loop),ed:true,boom:!selection&&!!ed.boom,sec,total:b}}
 function playing(){return !!(PL&&PL.sg&&PL.sg.ed&&ctx)}
 function play(fromBar){if(playing()){stop();paintAll();return}
  const ed=ED();snap();if(ctx)stop();window.__edKeep=JSON.stringify(Object.assign({},S,{ED:undefined}));S.bpm=ed.bpm;if(ed.swing!=null)S.swing=ed.swing;S.mode='manual';S.chainOn=0;SOLO=null;window.__edBaseON=Object.assign({},S.ON);sync();refresh();
  toggle();if(!ctx){window.edRestore();return}mix15(ctx,N,ed);const sg=buildSong();sbT=-1;PL={sg,k:'ed',cur:-1,fired:{},ending:false};
  const off=clamp(fromBar|0,0,sg.total-1);if(off){const bd=4*60/sg.bpm;t0-=off*bd;stepI=off*STEPS}
  songUI();paintAll()}
 window.edPlay=play;
 // ── 완성곡 파일로 내보내기 (곡을 처음부터 끝까지 재생하며 녹음 → WAV 또는 MP3)
 let EX=null,expOpen=false;
 const fmtName=ext=>{const d=new Date(),p=v=>String(v).padStart(2,'0');return `${L('내 곡','My song')} ${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.${ext}`};
 function exportError(){
  if(EX?.node){EX.node.onaudioprocess=null;EX.node.disconnect()}
  EX={phase:'err',msg:L('내보내기를 완료하지 못했어요. 곡 길이와 오디오 장치를 확인하세요.','Export failed. Check song length and audio device.')};
  render()
 }
 function expStart(fmt){
  if(busy())return;
  if(playing())stop();
  if(EX?.url)URL.revokeObjectURL(EX.url);
  REC=null;
  const job=EX={fmt,L:[],R:[],n:0,phase:'rec'};
  try{play(0);if(!ctx||!N||!PL?.sg?.ed)throw Error('audio');
  const sp=ctx.createScriptProcessor(4096,2,2),z=ctx.createGain();z.gain.value=0;N.clamp.connect(sp);sp.connect(z).connect(ctx.destination);EX.node=sp;EX.sr=ctx.sampleRate;
  EX.total=PL.sg.total*4*60/PL.sg.bpm+(PL.sg.boom?9:2);
  const limit=Math.min(900,Math.floor(512*1024*1024/(EX.sr*16)));
  if(EX.total>limit){sp.onaudioprocess=null;sp.disconnect();stop();EX={phase:'err',msg:L('이 장치의 녹음 한도는 ','Recording limit on this device · ')+fmtT(limit)};render();return}
  sp.onaudioprocess=ev=>{if(EX!==job||EX.phase!=='rec')return;const b=ev.inputBuffer;EX.L.push(new Float32Array(b.getChannelData(0)));EX.R.push(new Float32Array(b.numberOfChannels>1?b.getChannelData(1):b.getChannelData(0)));EX.n+=b.length;if(EX.n>EX.sr*(EX.total+15)){exportError();stop()}};render()
  }catch(_){exportError();if(ctx)stop()}
 }
 function expFinish(){try{encodeProject()}catch(_){exportError()}}
 function encodeProject(){if(!EX||EX.phase!=='rec')return;EX.phase='enc';try{if(EX.node){EX.node.onaudioprocess=null;EX.node.disconnect();EX.node=null}}catch(_){}
  const n=EX.n,sr=EX.sr;if(n<sr*.5){EX={phase:'err',msg:L('녹음이 너무 짧아요','The recording is too short')};render();return}
  const Lc=new Float32Array(n),Rc=new Float32Array(n);let o=0;EX.L.forEach((c,i)=>{Lc.set(c,o);Rc.set(EX.R[i],o);o+=c.length});EX.L=EX.R=null;EX.sec=n/sr;EX.p=0;render();
  if(EX.fmt==='wav'){setTimeout(()=>{try{let pk=0;for(let i=0;i<n;i++){const a=Math.abs(Lc[i]),b=Math.abs(Rc[i]);if(a>pk)pk=a;if(b>pk)pk=b}const g=pk>.98?.98/pk:1;
    const buf=new ArrayBuffer(44+n*4),dv=new DataView(buf),w=(p,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(p+i,s.charCodeAt(i))};
    w(0,'RIFF');dv.setUint32(4,36+n*4,true);w(8,'WAVE');w(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,2,true);dv.setUint32(24,sr,true);dv.setUint32(28,sr*4,true);dv.setUint16(32,4,true);dv.setUint16(34,16,true);w(36,'data');dv.setUint32(40,n*4,true);
    const pcm=new Int16Array(buf,44);for(let i=0;i<n;i++){const x=Math.max(-1,Math.min(1,Lc[i]*g)),y=Math.max(-1,Math.min(1,Rc[i]*g));pcm[i*2]=x<0?x*32768:x*32767;pcm[i*2+1]=y<0?y*32768:y*32767}
    expDone(new Blob([buf],{type:'audio/wav'}),'wav')}catch(_){exportError()}},30);return}
  const ls=document.getElementById('lamesrc');if(!ls){EX={phase:'err',msg:L('이 브라우저에서는 MP3를 만들 수 없어요','MP3 is not available in this browser')};render();return}
  const src=ls.textContent+`;onmessage=function(e){var d=e.data,lj=(typeof lamejs=='function'&&!lamejs.Mp3Encoder)?new lamejs():lamejs,enc=new lj.Mp3Encoder(2,d.sr,192),n=d.L.length,B=1152,out=[],l=new Int16Array(B),r=new Int16Array(B),peak=0;for(var i=0;i<n;i++){var a=Math.abs(d.L[i]),b=Math.abs(d.R[i]);if(a>peak)peak=a;if(b>peak)peak=b}var g=peak>.98?.98/peak:1;for(var s=0;s<n;s+=B){var m=Math.min(B,n-s);for(var k=0;k<m;k++){var x=d.L[s+k]*g,y=d.R[s+k]*g;l[k]=x<0?x*32768:x*32767;r[k]=y<0?y*32768:y*32767}var buf=enc.encodeBuffer(m<B?l.subarray(0,m):l,m<B?r.subarray(0,m):r);if(buf.length)out.push(new Uint8Array(buf));if((s/B)%200==0)postMessage({p:s/n})}out.push(new Uint8Array(enc.flush()));postMessage({done:out})}`;
  let wk;try{const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));try{wk=new Worker(url)}finally{URL.revokeObjectURL(url)}}catch(e){EX={phase:'err',msg:L('이 브라우저에서는 MP3를 만들 수 없어요','MP3 is not available in this browser')};render();return}
  wk.onmessage=e=>{if(e.data.p!=null&&EX){EX.p=e.data.p;const b=pane.querySelector('.ed-expbar i');if(b)b.style.width=(EX.p*100)+'%';const t=pane.querySelector('.ed-expp');if(t)t.textContent=Math.round(EX.p*100)+'%'}
   if(e.data.done){wk.terminate();const head=window.mdID3?[mdID3(L('내 곡','My song')+' '+new Date().toISOString().slice(0,10))]:[];expDone(new Blob(head.concat(e.data.done),{type:'audio/mpeg'}),'mp3')}};
  wk.onerror=()=>{wk.terminate();EX={phase:'err',msg:L('MP3를 만드는 중에 문제가 생겼어요','Something went wrong while making the MP3')};render()};
  try{wk.postMessage({L:Lc,R:Rc,sr},[Lc.buffer,Rc.buffer])}catch(e){wk.terminate();throw e}}
 function expDone(blob,ext){if(!EX)return;if(EX.url)URL.revokeObjectURL(EX.url);EX.blob=blob;EX.url=URL.createObjectURL(blob);EX.name=fmtName(ext);EX.phase='done';render();try{window.mdAch&&mdAch('mp3')}catch(_){}}
 function expHTML(){if(!expOpen&&!EX)return '';const e=ED(),len=total(e)*4*60/e.bpm+(e.boom?9:2);
  if(!EX)return `<div class="ed-exp"><b>${L('완성곡을 파일로','Export the whole song')}</b><small>${L('반복 설정과 관계없이 전체 곡을 한 번 녹음해요. 녹음 중 정지하면 그 지점까지만 저장돼요','The song plays from start to end while it records, so it takes as long as the song')} (≈ ${fmtT(len)})</small>
   <div class="ed-expb"><button class="vbtn" data-a="exp-mp3">MP3 · 192kbps</button><button class="vbtn" data-a="exp-wav">WAV · ${L('무손실','lossless')}</button><button class="vbtn" data-a="exp-x">${L('닫기','Close')}</button></div></div>`;
  if(EX.phase==='rec')return `<div class="ed-exp on"><b>● ${L('녹음 중','Recording')} <span class="ed-expt">0:00</span> / ${fmtT(EX.total||len)}</b><div class="ed-expbar"><i></i></div><small>${L('끝나면 자동으로 파일을 만들어요. 정지를 누르면 거기까지만 저장해요','A file is made automatically at the end. Press Stop to keep what you have so far')}</small></div>`;
  if(EX.phase==='enc')return `<div class="ed-exp"><b>${EX.fmt==='wav'?'WAV':'MP3'} ${L('만드는 중','encoding')}… <span class="ed-expp">0%</span></b><div class="ed-expbar"><i></i></div><small>${(EX.sec||0).toFixed(1)}${L('초','s')}</small></div>`;
  if(EX.phase==='err')return `<div class="ed-exp"><b>${esc(EX.msg)}</b><div class="ed-expb"><button class="vbtn" data-a="exp-x">${L('닫기','Close')}</button></div></div>`;
  return `<div class="ed-exp"><b>${L('완성','Done')}: ${esc(EX.name)} · ${(EX.blob.size/1048576).toFixed(1)}MB</b><audio controls src="${EX.url}"></audio><div class="ed-expb"><button class="vbtn" data-a="to-radio">${L('경비실 라디오에 등록','Use on guard radio')}</button><button class="vbtn hot" data-a="exp-save">${L('파일 저장','Save file')}</button><button class="vbtn" data-a="exp-x">${L('닫기','Close')}</button></div></div>`}
 setInterval(()=>{if(!EX||EX.phase!=='rec'||pane.hidden)return;const t=pane.querySelector('.ed-expt'),b=pane.querySelector('.ed-expbar i'),sec=EX.n/(EX.sr||48000);if(t)t.textContent=fmtT(sec);if(b)b.style.width=Math.min(100,sec/(EX.total||1)*100)+'%'},250);
 // 곡 재생 중에 소리 설정을 통째로 바꾸는 단추를 누르면, 먼저 곡을 멈추고(설정 복원) 그 단추가 동작하게
 document.addEventListener('click',e=>{if(!playing())return;const t=e.target.closest&&e.target.closest('[data-p],[data-mode],#rnd,#undo,#reset,#ls [data-load]');if(t&&!pane.contains(t))stop()},true);
 // 곡 재생이 끝나면(어떻게 끝나든) 재생 전 소리 설정으로 되돌림 — 엔진 stop() 안에서 불림
 window.edRestore=function(){if(EX&&EX.phase==='rec'){const job=EX;setTimeout(()=>{if(EX===job)expFinish()},0)}const k=window.__edKeep;window.__edKeep=null;window.__edBaseON=null;REC=null;if(!k)return;const e=S.ED;try{S=Object.assign(JSON.parse(k),{ED:e})}catch(_){return}setTimeout(()=>{try{sync();refresh()}catch(_){}paintAll()},0)};
 // 곡 끝: 멜트다운으로 끝낼지, 그냥 멈출지 (엔진의 끝 처리 앞에서 불림)
 window.edEnd=function(){if(PL&&PL.sg&&PL.sg.ed&&!PL.sg.boom){const ending=PL;PL.ending=true;for(const k in S.ON)S.ON[k]=0;S.ON.lead=0;setTimeout(()=>{try{if(PL===ending)stop();paintAll()}catch(e){}},1800);return true}return false};
 // ── 되돌리기 (편집 전용)
 // Project files contain stable synth parameters and the arrangement, never playback automation.
 const busy=()=>EX&&(EX.phase==='rec'||EX.phase==='enc');
 const projectState=()=>Object.assign(window.__edKeep?JSON.parse(window.__edKeep):{},window.__edKeep?{}:S,{ED:S.ED||EDKEEP});
 let statusText='',failed=false,dirty=false,slider=null;
 function status(s,error=false){
  statusText=s;failed=error;
  const el=pane.querySelector('.ed-save-state');
  if(el){el.textContent=s;el.classList.toggle('failed',error)}
 }
 window.edDirty=()=>{dirty=true;status(L('저장 중…','Saving…'))};
 window.edFlush=()=>{
  try{
   const data=JSON.stringify(projectState());
   localStorage.setItem('meltdown-now',data);
   dirty=false;
   status(L('자동 저장 · ','Autosaved · ')+new Date().toTimeString().slice(0,8))
  }catch(_){status(L('자동 저장 실패 · 파일로 저장하세요','Autosave failed · save a file'),true)}
 };
 function flushPending(){if(dirty||drag||rs||REC)window.edFlush()}
 addEventListener('pagehide',flushPending);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flushPending()});
 function projectBar(){
  return `<div class="ed-project"><strong>${L('프로젝트','Project')}</strong>
   <button class="vbtn" data-a="studio15">${L('악기 · 믹서 · MIDI','Instruments · Mixer · MIDI')}</button>
   <button class="vbtn" data-a="share15">${L('작품 공유','Share project')}</button>
   <button class="vbtn" data-a="project-save">${L('파일 저장','Save file')}</button>
   <button class="vbtn" data-a="project-open">${L('불러오기','Open file')}</button>
   <span role="status" class="ed-save-state${failed?' failed':''}">${esc(statusText)}</span></div>`
 }
 window.shareStudio15=state=>saveProject(true,state);
 async function saveProject(share=false,state=null){
  try{
   ED();
   const data=new Blob([JSON.stringify({format:'project-meltdown',version:1,state:state||projectState()})],{type:'application/json'});
   const filename=fmtName('meltdown.json').replace('.meltdown.json','-'+String(new Date().getSeconds()).padStart(2,'0')+'.meltdown.json');
   if(data.size>4*1024*1024)throw Error('size');
   if(share){
    if(!confirm(L('프로젝트에 넣은 샘플 음원도 함께 전달됩니다. 공유할 권한이 있는 파일만 사용하세요. 계속할까요?','This file includes your samples. Only share audio you have permission to distribute. Continue?')))return;
    const file=new File([data],filename,{type:data.type});
    if(navigator.share&&navigator.canShare?.({files:[file]})){
     try{await navigator.share({title:'PROJECT MELTDOWN',files:[file]});return}catch(e){if(e.name==='AbortError')return}
    }
    toast(L('저장한 .meltdown.json 파일을 전달하세요. 상대방은 편집 → 불러오기로 엽니다.','Send the saved .meltdown.json file. Open it in Edit → Open file.'))
   }
   if(typeof DL!=='undefined'&&DL){await DL.save({filename,data});return}
   const link=document.createElement('a'),url=URL.createObjectURL(data);
   try{link.href=url;link.download=filename;document.body.appendChild(link);link.click()}
   finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
  }catch(_){toast(L('프로젝트를 저장하지 못했어요','Project save failed'))}
 }
 function parseProject(text){
  const doc=JSON.parse(text),s=doc.state,e=s?.ED;
  if(doc.format!=='project-meltdown'||doc.version!==1||!Array.isArray(e?.sec)||!e.sec.length||e.sec.length>MAXSEC||
     !Number.isFinite(e.bpm)||e.bpm<60||e.bpm>220||!Array.isArray(s.D)||!Array.isArray(s.B)||
     e.sec.some(q=>!q||!Number.isInteger(q.bars)||q.bars<1||q.bars>MAXBARS||
      !Array.isArray(q.D)||!Array.isArray(q.B)||!Array.isArray(q.L)||
      q.L.some(n=>!Array.isArray(n)||n.length<3||!n.every(Number.isFinite)))||total(e)>MAXTOTAL)throw Error('format');
  const result=clean(s);
  if(e.studio&&(!Array.isArray(e.studio.slots)||e.studio.slots.length!==3||
     e.studio.slots.some((a,i)=>a&&!result?.ED?.studio?.slots[i])||e.studio.sound!==result?.ED?.studio?.sound))throw Error('sample');
  if(!result?.ED||result.ED.sec.length!==e.sec.length||result.ED.sec.some((q,i)=>
   ['D','B','L'].some(k=>q[k].length!==e.sec[i][k].length)))throw Error('incomplete');
  return result
 }
 function openProject(){
  const input=document.createElement('input');input.type='file';input.accept='.json,application/json';
  input.onchange=async()=>{
   const f=input.files[0];if(!f)return;
   try{
    if(f.size>4*1024*1024)throw Error('size');
    const next=parseProject(await f.text());
    if(busy()||!confirm(L('현재 작업을 바꿀까요? 편집에서 되돌릴 수 있어요.','Replace your work? You can undo this.')))return;
    if(ctx)stop();
    hist(true);applyEdit({state:next,index:0})
   }catch(_){toast(L('프로젝트 형식 또는 용량을 확인하세요 (최대 4MB)','Check file format or size (4 MB max)'))}
  };
  input.click()
 }
 const HIS=[],RED=[];
 function snapshot(full){
  const data={index:selI,...(full?{state:projectState()}:{song:ED()})};
  // Share immutable PCM strings between history entries, not the editable trims or notes.
  const blobs=[];
  const json=JSON.stringify(data,(k,v)=>k==='pcm'&&typeof v==='string'?blobs.push(v)-1:v);
  return {json,blobs}
 }
 function hist(full=false){HIS.push(snapshot(full===true));if(HIS.length>80)HIS.shift();RED.length=0}
 function resetTools(){
  drag=null;rs=null;dragI=-1;slider=null;REC=null;SEL.clear();selMode=false;cvState=null
 }
 function applyEdit(data){
  resetTools();selI=data.index;
  if(data.state){S=data.state;SOLO=null;loopSel=false;sync()}
  else S.ED=data.song;
  EDKEEP=S.ED;render();remember()
 }
 function historyStep(from,to){
  if(!from.length||busy())return;
  const {json,blobs}=from.pop(),data=JSON.parse(json,(k,v)=>k==='pcm'?blobs[v]:v);
  if(playing()||(data.state&&ctx))stop();
  to.push(snapshot(!!data.state));applyEdit(data)
 }
 function undo(){historyStep(HIS,RED)}
 function redo(){historyStep(RED,HIS)}

 // ── 화면
 let CLIP=null,cvState=null,selMode=false,selQ=null;const SEL=new Set();
 function selOf(){const q=sec();if(selQ!==q){SEL.clear();selQ=q}return SEL}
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
 function render(){const ez=!!(window.mdEasy&&window.mdEasy());pane.classList.toggle('ed-ez',ez);pane.classList.toggle('ed-pro',!ez);if(ez)renderEasy();else renderPro();
  if(EX?.phase==='rec'){
   pane.querySelectorAll('button,input,select').forEach(el=>{if(el.dataset.a!=='play'&&el.dataset.a!=='project-save')el.disabled=true});
   pane.querySelectorAll('canvas,.ed-blk').forEach(el=>el.inert=true)
  }
 }
 function renderPro(){const e=ED();
  pane.innerHTML=`${projectBar()}
  <div class="ed-top">
   <button class="vbtn ed-play" data-a="play">${playing()?'■ '+L('정지','Stop'):'▶ '+L('곡 재생','Play song')}</button>
   <button class="vbtn ed-lsel${loopSel?' on':''}" data-a="loopsel" title="${L('고른 구간만 계속 반복해서 들으며 편집','Loop only the selected section while you edit')}">⟳ ${L('이 구간만','This section')}</button>
   <button class="vbtn md-pro" data-a="playsel" title="${L('고른 구간부터','From the selected section')}">▶ ${L('여기부터','From here')}</button>
   <label class="ed-chk"><input type="checkbox" data-a="loop" ${e.loop?'checked':''}> ${L('반복','Loop')}</label>
   <label class="ed-chk"><input type="checkbox" data-a="boom" ${e.boom?'checked':''}> ${L('끝에 멜트다운','Meltdown at the end')}</label>
   <label class="ed-num">BPM <input type="number" min="60" max="220" step="1" value="${e.bpm}" data-a="bpm"></label>
   <label class="ed-num">${L('코드','Chords')} <select data-a="prog">${progL().map(([k,t])=>`<option value="${k}" ${(e.prog||'dark')===k?'selected':''}>${t} · ${PROGS[k].map(chName).join(' ')}</option>`).join('')}</select></label>
   <label class="ed-num" title="${L('홀수 16분 박을 뒤로 밀어 출렁이게','Push every second 16th later for a swung feel')}">${L('스윙','Swing')} <input type="range" min="0" max=".75" step=".01" value="${e.swing||0}" data-a="swing"><output class="ed-swv">${Math.round((e.swing||0)/.75*100)}%</output></label>
   <span class="ed-tot">${total(e)} ${L('마디','bars')} · ${fmtT(total(e)*4*60/e.bpm)}</span>
   <button class="vbtn" data-a="undo" title="${L('되돌리기','Undo')} (Ctrl+Z)" ${HIS.length?'':'disabled'}>↶</button><button class="vbtn" data-a="redo" title="${L('다시 하기','Redo')} (Ctrl+Shift+Z)" ${RED.length?'':'disabled'}>↷</button>
   <label class="ed-chk md-pro" title="${L('재생 중인 구간을 자동으로 골라 보여 줘요','Auto-select the section that is playing')}"><input type="checkbox" data-a="follow" ${follow?'checked':''}> ${L('따라가기','Follow')}</label>
   <button class="vbtn" data-a="exp" title="${L('완성곡을 WAV · MP3 파일로','Export the song as WAV or MP3')}">⤓ ${L('파일로','Export')}</button>
   <button class="vbtn" data-a="tpl" title="${L('인트로·빌드업·드롭·멜트다운 틀로 새로 시작','Start over from an intro · build-up · drop · meltdown template')}">${L('곡 틀','Template')}</button>
   <button class="vbtn ed-wide md-pro" data-a="wide" title="${L('넓게 보기','Wide view')}">⤢</button>
  </div>
  ${bgHTML(e,!ez0())}
  ${expHTML()}
  <div class="ed-meter"><span class="ed-pos">■ —</span><span class="ed-secinfo"></span><span class="ed-lvl" title="${L('출력 레벨','Output level')}"><i></i></span><span class="ed-db">−∞ dB</span></div>
  <div class="ed-keys md-pro">${L('단축키','Shortcuts')}: Space ${L('곡 재생','Play song')} · Ctrl+Z ${L('되돌리기','Undo')} · Ctrl+Shift+Z ${L('다시 하기','Redo')} · Ctrl+D ${L('복제','Duplicate')} · Alt+←→ ${L('구간 이동','Move between sections')}</div>
  ${tlHTML(e)}
  <div class="ed-secbar">
   <button class="vbtn" data-a="copy" title="${L('이 구간을 복사','Copy this section')} (Ctrl+C)">⧉ ${L('복사','Copy')}</button><select class="ed-paste" data-a="paste" aria-label="${L('붙여넣기','Paste')}"><option value="">${L('붙여넣기','Paste')}…</option>${[['all',L('전부','Everything')],['lead',L('리드 음만','Lead notes only')],['bass',L('베이스만','Bass only')],['drums',L('드럼만','Drums only')],['auto',L('오토메이션만','Automation only')]].map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select>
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
    <div class="ed-hint">${inst==='lead'?L('칸을 눌러 음 찍기 · 오른쪽으로 끌면 길게 · 음을 다시 누르면 지워져요 · 아래 띠를 위아래로 끌면 음 세기','Tap to add a note · drag right to lengthen · tap a note to remove · drag the strip below up or down to set loudness'):L('칸을 눌러 음 찍기 · 다시 누르면 지워져요','Tap to add · tap again to remove')}</div>
    ${inst==='lead'?`<div class="ed-tools ed-seltools"><span class="ed-seg"><button class="${selMode?'on':''}" data-a="selmode" title="${L('켜면 끌어서 여러 음을 고르고, 고른 음을 끌어 옮겨요 (Shift+끌기도 돼요)','When on, drag to select several notes and drag them to move (Shift+drag also works)')}">⬚ ${L('선택','Select')}</button><button data-a="sall">${L('전체','All')}</button></span>${selOf().size?`<span class="ed-selc">${L('고른 음','Selected')}: ${selOf().size}</span><button class="vbtn" data-a="sdup" title="Ctrl+D">${L('복제','Duplicate')}</button><button class="vbtn" data-a="sdel" title="Delete">${L('삭제','Delete')}</button><span class="ed-hint">${L('← → 한 칸 · Shift는 한 박 · ↑ ↓ 음 높이 · Esc 풀기','← → one step · Shift for a beat · ↑ ↓ pitch · Esc to clear')}</span>`:''}</div>`:''}
    <div class="ed-chords"><b>${L('코드','Chords')}</b>${Array.from({length:q.bars},(_,b)=>{const own=q.ch&&Number.isInteger(q.ch[b]);return `<select data-chb="${b}" class="${own?'own':''}" aria-label="${L('마디','bars')} ${b+1}"><option value="">${b+1}: ${chName(PROGS[e.prog||'dark'][b%4])}</option>${[0,1,2,3,4,5,6].map(d=>`<option value="${d}" ${own&&q.ch[b]===d?'selected':''}>${b+1}: ${chName(d)}</option>`).join('')}</select>`}).join('')}</div>
    <div class="ed-cvw"><canvas class="ed-cv" data-cv="roll"></canvas></div>`;
  if(view==='drums')return `<div class="ed-tools"><span class="ed-hint">${L('킥 · 클랩 · 하이햇 · 오픈햇 — 칸을 눌러 켜고 끄기','Kick · Clap · Hat · Open hat — tap to toggle')}</span><button class="vbtn" data-a="cpdrums">${L('지금 비트 가져오기','Use current beat')}</button><button class="vbtn" data-a="fill">${L('첫 마디 채우기','Fill from bar 1')}</button><span class="ed-seg md-pro"><button data-a="zout" aria-label="${L('축소','Zoom out')}">−</button><button data-a="zin" aria-label="${L('확대','Zoom in')}">+</button></span><button class="vbtn" data-a="clrdrums">${L('지우기','Clear')}</button></div>
    <div class="ed-cvw"><canvas class="ed-cv" data-cv="drums"></canvas></div>`;
  if(view==='auto')return `<div class="ed-tools"><select data-a="lane" aria-label="${L('움직일 손잡이','Knob to automate')}">${LANES().map(([k,t])=>`<option value="${k}" ${lane===k?'selected':''}>${t}${(q.auto[k]&&q.auto[k].length)?' ●':''}</option>`).join('')}</select>
    <button class="vbtn ed-rec${REC?' on':''}" data-a="rec">● ${REC?L('기록 중','Recording'):L('기록','Record')}</button><button class="vbtn" data-a="clrlane">${L('지우기','Clear')}</button></div>
    <div class="ed-hint">${L('눌러서 점 찍기 · 끌어서 옮기기 · 점을 두 번 누르면 지워져요 · 기록을 켜고 재생하며 손잡이를 돌리면 그대로 담겨요','Tap to add points · drag to move · double-tap to remove · turn on Record and move the knob while playing')}</div>
    <div class="ed-cvw"><canvas class="ed-cv" data-cv="auto"></canvas></div>`;
  const fxSel=`<label class="ed-num ed-fx">${L('구간 시작 효과음','Effect at section start')} <select data-a="fx"><option value="-1">${L('없음','None')}</option>${(typeof FXL!=='undefined'?FXL:[]).map((f,i)=>`<option value="${i}" ${q.fx===i?'selected':''}>${f[0]}</option>`).join('')}</select></label>`;
  const pdSel=`<label class="ed-num">${L('화음','Chords')} <select data-a="pd">${pdL().map(([k,t])=>`<option value="${k}" ${(q.pd||'none')===k?'selected':''}>${t}</option>`).join('')}</select></label><label class="ed-num">${L('화음 볼륨','Chord volume')} <input type="range" min="0" max="1" step=".01" value="${e.pad?e.pad.vol:.45}" data-a="pvol"></label><label class="ed-num">${L('끝 연출','Ending move')} <select data-a="tr">${trL().map(([k,t])=>`<option value="${k}" ${(q.tr||'none')===k?'selected':''}>${t}</option>`).join('')}</select></label>`;
  return `<div class="ed-tools">${fxSel}${pdSel}</div><div class="ed-hint">${L('이 구간에서만 켜거나 끌 소리를 골라요. 안 고르면 위 원자로 소리 설정을 따라요.','Switch sounds on or off for this section only. Untouched = the Reactor sounds setting above.')}</div>
   <div class="ed-layers">${LAYERS.concat(['lead']).map(id=>{const on=q.on&&id in q.on?!!q.on[id]:null;return `<button class="ed-lay ${on===true?'on':on===false?'off':''}" data-lay="${id}">${id==='lead'?L('리드','Lead'):(window.MD_LANG==='ko'?NAME[id]:(window.mdX||String)(NAME[id]))}<small>${on===true?'ON':on===false?'OFF':L('그대로','as is')}</small></button>`}).join('')}</div>`}
 // ── 타임라인 (두 모드 공용) · 전문가는 마디 눈금도
 function tlHTML(e){const T=total(e),pro=!(window.mdEasy&&window.mdEasy());
  const ruler=pro?`<div class="ed-ruler" aria-hidden="true">${Array.from({length:T},(_,b)=>`<i${b%4===0?' class="ed-major"':''}>${b%4===0?b+1:''}</i>`).join('')}</div>`:'';
  return `<div class="ed-tl" style="--ed-bars:${T}" aria-label="${L('곡 구성','Arrangement')}">${ruler}<div class="ed-tl-in">${e.sec.map((q,i)=>`<div class="ed-blk${i===selI?' on':''}" data-i="${i}" style="flex:${q.bars} 0 0;--b:${q.bars};--c:${COLORS[q.c]};background-image:url(${thumb(q)})" draggable="true"><b>${q.fx>=0?'⚡ ':''}${esc(q.n)}</b><span>${q.bars}${window.MD_LANG==='ko'?'':' '}${L('마디','bars')}</span>${pro?`<i class="ed-rs" data-rs="${i}" title="${L('끌어서 길이 바꾸기','Drag to change length')}"></i>`:''}</div>`).join('')}<div class="ed-ph"></div></div></div>`}
 // ── 쉬운 편집: 칸을 찍지 않고, 구간 카드를 조립하고 패턴을 골라 끼움
 const hsh=v=>{const t=JSON.stringify(v||null);let h=7;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;return h};
 const rng=seed=>{let a=seed>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
 const DPAT={none:[[],[],[],[]],basic:[[0,8,10],[4,12],[0,2,4,6,8,10,12,14],[]],rush:[[0,4,8,12],[4,12],[...Array(16).keys()],[]],break:[[0,6,10],[4,12,15],[0,2,4,6,8,10,12],[14]],half:[[0,3],[8],[0,4,8,12],[14]],house:[[0,4,8,12],[4,12],[],[2,6,10,14]]};
 function genD(k,n){const P=DPAT[k]||DPAT.none,bar=P.map(r=>{const a=Array(16).fill(0);r.forEach(s=>a[s]=1);return a});
  return Array.from({length:n},(_,b)=>{const d=bar.map(r=>r.slice());if(k!=='none'&&n>=2&&b===n-1){d[1][13]=d[1][14]=d[1][15]=1}return d})}
 function genB(k,n,ch){return Array.from({length:n},(_,b)=>{const r=ch[b],a=Array(16).fill(-1);
  if(k==='root'){a[0]=a[8]=r}else if(k==='bounce'){[0,3,6,8,11,14].forEach(s=>a[s]=r)}else if(k==='walk'){[r,r+2,r+4,r+2].forEach((v,i)=>a[i*4]=Math.min(7,v))}return a})}
 const RH={calm:[[[0,6],[8,4],[12,4]],[[0,8],[8,8]]],bounce:[[[0,2],[3,1],[6,2],[8,2],[11,1],[14,2]],[[0,2],[4,2],[6,1],[8,3],[12,2],[14,1]]],
  fast:[[0,1,2,3,4,6,7,8,9,10,12,14,15].map(s=>[s,1]),[0,2,3,4,5,6,8,10,11,12,13,14].map(s=>[s,1])]};
 function genL(k,n,seed,chs){if(!RH[k])return [];const R=rng(seed),pat=RH[k].map(p=>p.filter((x,i)=>i===0||R()>.15)),out=[];let p=7,dir=1;
  for(let b=0;b<n;b++){const r=chs[b],ch=[r,r+2,r+4,r+7,r+9,r+11].filter(v=>v>=3&&v<=13),near=v=>ch.reduce((a,c)=>Math.abs(c-v)<Math.abs(a-v)?c:a,ch[0]);
   for(const [st,len] of pat[b%2]){
    if(k==='fast'&&st%4){p+=dir;if(p>12||p<3||R()<.2){dir=-dir;p+=2*dir}}
    else if(k==='bounce'&&st%4&&R()<.5)p=clamp(p+(R()<.5?-1:1),3,13);
    else p=st===0?near(p):near(p+Math.round((R()-.5)*5));
    out.push([b*16+st,clamp(p,0,LEADROWS-1),Math.min(len,n*16-b*16-st),st%4===0?1:k==='fast'?(st%2?.6:.8):.75])}}
  return out}
 const PLV={quiet:[[0,.12],[1,.12]],normal:[[0,.4],[1,.42]],strong:[[0,.66],[1,.7]],boom:[[0,.8],[1,1]]};
 const cur={d:q=>q.D,b:q=>q.B,m:q=>q.L,p:q=>q.auto.lever||null};
 function ezGen(q,f){q.ez=q.ez||{s:1+Math.floor(Math.random()*1e9),h:{}};const k=q.ez[f];if(!k)return;
  if(f==='d')q.D=genD(k,q.bars);else if(f==='b')q.B=genB(k,q.bars,chords(q));else if(f==='m')q.L=genL(k,q.bars,q.ez.s,chords(q));else if(f==='p')q.auto.lever=PLV[k].map(v=>v.slice());q.ez.h[f]=hsh(cur[f](q))}
 // 지금 내용이 쉬운 편집에서 고른 그대로인가 (전문가 모드에서 손으로 고쳤으면 '직접 고침')
 function ezNow(q,f){const z=q.ez;if(z&&z[f]&&z.h&&z.h[f]===hsh(cur[f](q)))return z[f];return null}
 const ezL=()=>({d:[['none',L('없음','None')],['basic',L('기본 비트','Basic beat')],['rush',L('질주','Rush')],['break',L('브레이크비트','Breakbeat')],['half',L('하프타임','Half-time')],['house',L('하우스','House')]],
  b:[['none',L('없음','None')],['root',L('근음','Root notes')],['bounce',L('통통','Bouncy')],['walk',L('걷기','Walking')]],
  m:[['none',L('없음','None')],['calm',L('잔잔','Calm')],['bounce',L('통통','Bouncy')],['fast',L('빠르게','Fast')]],
  p:[['quiet',L('조용히','Quiet')],['normal',L('보통','Medium')],['strong',L('강하게','Strong')],['boom',L('폭발','Explosion')]]});
 const KINDS=()=>[['intro',L('인트로','Intro'),4,0,'none','root','calm','quiet','pad','none'],['verse',L('벌스','Verse'),8,1,'basic','root','bounce','normal','stab','none'],['chorus',L('코러스','Chorus'),8,2,'rush','bounce','bounce','strong','pad','fill'],
  ['brk',L('브레이크','Break'),4,4,'none','none','calm','quiet','pad','riser'],['drop',L('드롭','Drop'),8,3,'house','bounce','fast','boom','arp','none'],['outro',L('아웃트로','Outro'),4,5,'half','root','calm','quiet','pad','none']];
 function kindSec(K){const [,n,bars,c,d,b,m,p,pd,tr]=K,q=newSec(n,bars);q.c=c;q.pd=pd;q.tr=tr;q.ez={s:1+Math.floor(Math.random()*1e9),h:{},d,b,m,p};['d','b','m','p'].forEach(f=>ezGen(q,f));return q}
 const progL=()=>[['dark',L('어둡게','Dark')],['bright',L('밝게','Bright')],['tense',L('긴장','Tense')],['dreamy',L('몽환','Dreamy')],['epic',L('웅장','Epic')]];
 const pdL=()=>[['none',L('없음','None')],['pad',L('길게','Pad')],['stab',L('끊어서','Stabs')],['arp',L('아르페지오','Arpeggio')]];
 const trL=()=>[['none',L('없음','None')],['riser',L('차오르기','Riser')],['gap',L('비워 두기','Drop-out')],['fill',L('필인','Drum fill')]];
 const CNM=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
 function chName(d){const r=deg2semi(d),t3=deg2semi(d+2)-r,t5=deg2semi(d+4)-r;return CNM[((57+S.root+r)%12+12)%12]+(t3===3?(t5===6?'dim':'m'):(t5===8?'+':''))}
 function reChord(list){for(const q of list){const keep=['b','m'].filter(f=>ezNow(q,f));keep.forEach(f=>ezGen(q,f))}}
 function ezApply(){render();remember();if(playing()&&PL)PL.sg=buildSong()}
 function renderEasy(){const e=ED(),q=sec(),C=ezL(),T=total(e);
  const grp=(f,title,extra)=>{const now=ezNow(q,f),hand=!now&&(f==='d'?q.D.length:f==='b'?q.B.length:f==='m'?q.L.length:q.auto.lever);
   return `<div class="ez-g"><b>${title}</b><div class="ez-cards">${C[f].map(([k,t])=>`<button class="ez-card${now===k?' on':''}" data-ez="${f}:${k}">${t}</button>`).join('')}${extra||''}</div>${hand?`<small class="ez-hand">✎ ${L('전문가 모드에서 직접 고친 상태예요. 카드를 누르면 새로 바뀌어요','Edited by hand in expert mode. Pick a card to replace it')}</small>`:''}</div>`};
  const grpS=(f,title,list)=>`<div class="ez-g"><b>${title}</b><div class="ez-cards">${list.map(([k,t])=>`<button class="ez-card${(q[f]||'none')===k?' on':''}" data-${f}="${k}">${t}</button>`).join('')}</div></div>`;
  pane.innerHTML=`${projectBar()}<div class="ez">
  <div class="ez-top">
   <button class="vbtn ed-play ez-big" data-a="play">${playing()?'■ '+L('정지','Stop'):'▶ '+L('곡 재생','Play song')}</button>
   <button class="vbtn ed-lsel${loopSel?' on':''}" data-a="loopsel" title="${L('고른 구간만 계속 반복해서 들으며 편집','Loop only the selected section while you edit')}">⟳ ${L('이 구간만','This section')}</button>
   <button class="vbtn" data-a="exp">⤓ ${L('파일로','Export')}</button>
   <button class="vbtn" data-a="undo" title="${L('되돌리기','Undo')}" ${HIS.length?'':'disabled'}>↶</button><button class="vbtn" data-a="redo" title="${L('다시 하기','Redo')}" ${RED.length?'':'disabled'}>↷</button>
   <span class="ez-len">${fmtT(T*4*60/e.bpm)}</span>
  </div>
  ${bgHTML(e,!ez0())}
  ${expHTML()}
  <div class="ez-say"><span class="ez-k" aria-hidden="true">🐾</span><span>${L('카드를 하나 고르고, 아래에서 드럼 · 베이스 · 멜로디 · 세기를 골라 끼우면 곡이 돼요','Pick a card, then choose drums, bass, melody and energy below. That is your song')}</span></div>
  <div class="ez-row"><b>${L('빠르기','Tempo')}</b><span class="ez-seg">${[[110,L('느리게','Slow')],[140,L('보통','Medium')],[170,L('빠르게','Fast')]].map(([v,t])=>`<button class="${e.bpm===v?'on':''}" data-tempo="${v}">${t}</button>`).join('')}</span>
   <b>${L('곡 끝','Ending')}</b><span class="ez-seg"><button class="${e.boom?'on':''}" data-end="1">💥 ${L('멜트다운','Meltdown')}</button><button class="${e.boom?'':'on'}" data-end="0">${L('조용히 끝','Fade out')}</button></span>
   <label class="ed-chk"><input type="checkbox" data-a="loop" ${e.loop?'checked':''}> ${L('반복','Loop')}</label></div>
  <div class="ez-row"><b>${L('코드 느낌','Chord mood')}</b><span class="ez-seg">${progL().map(([k,t])=>`<button class="${(e.prog||'dark')===k?'on':''}" data-prog="${k}">${t}</button>`).join('')}</span>
   <b>${L('그루브','Groove')}</b><span class="ez-seg">${[[0,L('곧게','Straight')],[.2,L('살짝','A little')],[.45,L('출렁','Swingy')]].map(([v,t])=>`<button class="${Math.abs((e.swing||0)-v)<.01?'on':''}" data-swing="${v}">${t}</button>`).join('')}</span></div>
  ${tlHTML(e)}
  <div class="ez-add"><b>${L('구간 넣기','Add a section')}</b>${KINDS().map(K=>`<button class="vbtn" data-kind="${K[0]}" style="--c:${COLORS[K[3]]}">+ ${K[1]}</button>`).join('')}<button class="vbtn hot" data-a="ezall">🎲 ${L('곡 통째로 만들기','Make a whole song')}</button></div>
  <div class="ez-sec" style="--c:${COLORS[q.c]}">
   <div class="ez-sh"><input type="text" class="ed-name" data-a="name" maxlength="24" value="${esc(q.n)}" aria-label="${L('구간 이름','Section name')}">
    <span class="ez-seg" title="${L('길이','Length')}">${[2,4,8].map(v=>`<button class="${q.bars===v?'on':''}" data-blen="${v}">${v}${window.MD_LANG==='ko'?'':' '}${L('마디','bars')}</button>`).join('')}</span>
    <button class="vbtn" data-a="dup">${L('복제','Duplicate')}</button><button class="vbtn" data-a="del">${L('삭제','Delete')}</button><button class="vbtn" data-a="left" aria-label="${L('앞으로','Move earlier')}">◀</button><button class="vbtn" data-a="right" aria-label="${L('뒤로','Move later')}">▶</button></div>
   ${grp('d',L('드럼','Drums'))}${grp('b',L('베이스','Bass'))}${grp('m',L('멜로디','Melody'),ezNow(q,'m')&&ezNow(q,'m')!=='none'?`<button class="ez-card ez-dice" data-a="ezdice">🎲 ${L('다른 멜로디','Another melody')}</button>`:'')}${grp('p',L('세기','Energy'))}${grpS('pd',L('화음','Chords'),pdL())}${grpS('tr',L('끝 연출','Ending move'),trL())}
   <div class="ez-g"><b>${L('시작 효과음','Start effect')}</b><div class="ez-cards"><label class="ed-num ed-fx"><select data-a="fx"><option value="-1">${L('없음','None')}</option>${(typeof FXL!=='undefined'?FXL:[]).map((f,i)=>`<option value="${i}" ${q.fx===i?'selected':''}>${f[0]}</option>`).join('')}</select></label></div></div>
   <button class="vbtn ez-pro" data-a="gopro">◆ ${L('칸마다 직접 고치기 · 전문가 모드','Edit every step by hand · Expert mode')}</button>
  </div></div>`;
  cvState=null}
 // 쉬운 편집 단추
 pane.addEventListener('click',e=>{const t=e.target.closest('[data-ez],[data-tempo],[data-end],[data-kind],[data-blen],[data-a=ezall],[data-a=ezdice],[data-prog],[data-swing],[data-pd],[data-tr]');if(!t||!pane.contains(t))return;e.stopPropagation();const e2=ED(),q=sec();
  if(t.dataset.ez){const [f,k]=t.dataset.ez.split(':');hist();q.ez=q.ez||{s:1+Math.floor(Math.random()*1e9),h:{}};q.ez[f]=k;ezGen(q,f);if(f==='m'&&k!=='none'){const n=q.L[0];n&&preview(n[1],'lead')}ezApply();return}
  if(t.dataset.prog){hist();e2.prog=t.dataset.prog;reChord(e2.sec);ezApply();return}
  if(t.dataset.swing!=null){hist();e2.swing=+t.dataset.swing;if(playing())S.swing=e2.swing;ezApply();return}
  if(t.dataset.pd){hist();q.pd=t.dataset.pd;ezApply();return}
  if(t.dataset.tr){hist();q.tr=t.dataset.tr;ezApply();return}
  if(t.dataset.a==='ezdice'){hist();q.ez.s=1+Math.floor(Math.random()*1e9);ezGen(q,'m');ezApply();return}
  if(t.dataset.tempo){hist();e2.bpm=+t.dataset.tempo;if(playing()){S.bpm=e2.bpm;try{ui('bpm')}catch(_){}}ezApply();return}
  if(t.dataset.end){hist();e2.boom=+t.dataset.end;ezApply();return}
  if(t.dataset.blen){const nb=+t.dataset.blen;if(nb===q.bars)return;if(total(e2)-q.bars+nb>MAXTOTAL){toast(L('구간을 더 넣을 수 없어요 (최대 32개 · 256마디)','No room for more sections (max 32 · 256 bars)'));return}hist();
   const keep={};['d','b','m','p'].forEach(f=>keep[f]=ezNow(q,f));q.bars=nb;if(q.ch)q.ch=q.ch.slice(0,nb);q.L=q.L.filter(n=>n[0]<nb*STEPS).map(n=>[n[0],n[1],Math.min(n[2],nb*STEPS-n[0]),n[3]]);['d','b','m','p'].forEach(f=>{if(keep[f])ezGen(q,f)});ezApply();return}
  if(t.dataset.kind){const K=KINDS().find(K=>K[0]===t.dataset.kind);if(e2.sec.length>=MAXSEC||total(e2)+K[2]>MAXTOTAL){toast(L('구간을 더 넣을 수 없어요 (최대 32개 · 256마디)','No room for more sections (max 32 · 256 bars)'));return}hist();e2.sec.splice(selI+1,0,kindSec(K));selI++;ezApply();return}
  if(t.dataset.a==='ezall'){if(!confirm(L('지금 곡을 지우고 새 곡을 통째로 만들까요? (되돌리기로 되돌릴 수 있어요)','Replace this song with a newly made one? (You can undo)')))return;hist();const Ks=KINDS(),pick=k=>Ks.find(K=>K[0]===k);
   e2.sec=['intro','verse','chorus','brk','drop','outro'].map(k=>kindSec(pick(k)));e2.boom=1;e2.loop=0;if(![110,140,170].includes(e2.bpm))e2.bpm=140;selI=0;ezApply();toast(L('새 곡이 생겼어요. ▶ 곡 재생으로 들어 보세요','A new song is ready. Press ▶ Play song'));return}
 },true);
 // ── 전문가: 위치 · 출력 레벨 계측
 let mbuf=null;
 function meter(on){const pos=pane.querySelector('.ed-pos');if(!pos)return;const info=pane.querySelector('.ed-secinfo'),lv=pane.querySelector('.ed-lvl i'),db=pane.querySelector('.ed-db'),q=sec();
  const nn=q.L.length,dd=(q.D.length?q.D:[S.D]).reduce((a,d)=>a+d.reduce((x,r)=>x+r.reduce((y,v)=>y+v,0),0),0);
  let b0=0;for(let i=0;i<selI;i++)b0+=ED().sec[i].bars;const it=`#${selI+1} ${q.n} · ${L('마디','bars')} ${b0+1}–${b0+q.bars} · ${L('음표','Notes')} ${nn} · ${L('드럼','Drums')} ${dd}`;if(info.textContent!==it)info.textContent=it;
  if(!on){if(pos.textContent!=='■ —')pos.textContent='■ —';lv.style.width='0';db.textContent='−∞ dB';return}
  const sg=PL.sg,bd=4*60/sg.bpm;let bar=(ctx.currentTime-t0)/bd;if(sg.loop)bar=bar%sg.total;const B=Math.floor(bar),beat=Math.floor((bar-B)*4);pos.textContent=`▶ ${String(B+1).padStart(3,'0')}.${beat+1}  ${fmtT(bar*bd)}`;
  if(N&&N.an){const n=N.an.fftSize;if(!mbuf||mbuf.length!==n)mbuf=new Float32Array(n);N.an.getFloatTimeDomainData(mbuf);let pk=0;for(let i=0;i<n;i++){const a=Math.abs(mbuf[i]);if(a>pk)pk=a}const d=pk>0?20*Math.log10(pk):-99;lv.style.width=clamp((d+48)/48,0,1)*100+'%';lv.classList.toggle('hot',d>-1);db.textContent=(d<-60?'−∞':d.toFixed(1))+' dB'}}
 // 캔버스
 function drawCanvas(){const cv=pane.querySelector('.ed-cv');if(!cv)return;const q=sec(),kind=cv.dataset.cv,dpr=Math.min(2,devicePixelRatio||1);
  const cols=kind==='auto'?1:q.bars*STEPS,rows=kind==='roll'?(inst==='lead'?LEADROWS:BASSROWS):kind==='drums'?4:1;
  const W=Math.max(cv.parentElement.clientWidth-2,240),cw=kind==='auto'?W:Math.max(14,Math.floor(Math.max(W-44,cols*14*zoom)/cols)),gw=kind==='auto'?W:44+cols*cw;
  const rh=kind==='roll'?(inst==='lead'?16:20):kind==='drums'?26:150,VEL=kind==='roll'&&inst==='lead'?44:0,H=kind==='auto'?170:rows*rh+2+VEL;
  cv.classList.toggle('selm',selMode&&kind==='roll'&&inst==='lead');cv.style.width=gw+'px';cv.style.height=H+'px';cv.width=gw*dpr;cv.height=H*dpr;const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
  const acc=getComputedStyle(document.body).getPropertyValue('--acc').trim()||'#7dff9a';
  g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,0,gw,H);g.font='10px ui-monospace,Menlo,monospace';g.textBaseline='middle';
  cvState={kind,cw,rh,rows,cols,ox:kind==='auto'?0:44,H,W:gw,vel:VEL?{y0:rows*rh+2,h:VEL}:null};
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
  else if(inst==='lead'){const SS=selOf();for(const n of q.L){const r=LEADROWS-1-n[1];g.globalAlpha=.55+.45*(n[3]||1);g.fillRect(44+n[0]*cw+1,r*rh+3,Math.max(4,n[2]*cw-2),rh-4)}g.globalAlpha=1;
   if(SS.size){g.strokeStyle='#fff';g.lineWidth=1.5;for(const n of q.L)if(SS.has(n)){const r=LEADROWS-1-n[1];g.strokeRect(44+n[0]*cw+.5,r*rh+2.5,Math.max(4,n[2]*cw-1),rh-3)}g.lineWidth=1}
   if(drag&&drag.kind==='box'){const c1=Math.min(drag.c0,drag.c1),c2=Math.max(drag.c0,drag.c1),r1=Math.min(drag.r0,drag.r1),r2=Math.max(drag.r0,drag.r1);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(44+c1*cw,r1*rh+1,(c2-c1+1)*cw,(r2-r1+1)*rh);g.strokeStyle='rgba(255,255,255,.7)';g.setLineDash([4,3]);g.strokeRect(44+c1*cw+.5,r1*rh+1.5,(c2-c1+1)*cw-1,(r2-r1+1)*rh-1);g.setLineDash([]);g.fillStyle=acc}
   if(VEL){const y0=rows*rh+2;g.fillStyle='rgba(0,0,0,.45)';g.fillRect(0,y0,gw,VEL);g.strokeStyle='rgba(125,255,154,.35)';g.beginPath();g.moveTo(0,y0+.5);g.lineTo(gw,y0+.5);g.stroke();g.fillStyle='rgba(200,255,210,.7)';g.fillText('VEL',4,y0+VEL/2);
    g.fillStyle=acc;for(const n of q.L){const v=n[3]||1,hh=(VEL-6)*v;g.fillRect(44+n[0]*cw+Math.max(1,cw/2-2),y0+VEL-3-hh,4,hh);g.fillRect(44+n[0]*cw+1,y0+VEL-3-hh,Math.max(4,Math.min(cw-2,10)),1.5)}}}
  else{const B=q.B.length?q.B:[S.B];for(let c=0;c<cols;c++){const b=B[Math.floor(c/STEPS)%B.length],v=b[c%STEPS];if(v>=0){let len=1;while(len<4&&b[(c%STEPS+len)%STEPS]<0&&(c%STEPS+len)<STEPS)len++;const r=BASSROWS-1-v;g.fillRect(44+c*cw+1,r*rh+3,len*cw-2,rh-4)}}}
 }
 const CN=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
 function noteName(d,which){const midi=(which==='lead'?57:33)+S.root+(which==='lead'?deg2semi(d):SCALE[d]);return CN[((midi%12)+12)%12]+(Math.floor(midi/12)-1)}
 // 캔버스 조작
 let drag=null;
 let tap=null;
 pane.addEventListener('pointerdown',e=>{const cv=e.target.closest('.ed-cv');if(!cv||!cvState)return;if(e.pointerType==='touch'&&cvState.kind!=='auto'&&!(selMode&&cvState.kind==='roll'&&inst==='lead')){tap={x:e.clientX,y:e.clientY,id:e.pointerId};return}down(e,cv)});
 pane.addEventListener('pointerup',e=>{if(!tap||e.pointerId!==tap.id)return;const t=tap;tap=null;if(Math.hypot(e.clientX-t.x,e.clientY-t.y)>10)return;const cv=pane.querySelector('.ed-cv');if(cv){down(e,cv);drag=null;changed()}});
 pane.addEventListener('pointercancel',()=>{tap=null});
 function down(e,cv){if(e.pointerType!=='touch'||cvState.kind==='auto'||selMode){e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}}const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,st=cvState,q=sec();hist();
  if(st.kind==='auto'){const H=st.H,W=st.W,pts=q.auto[lane]||(q.auto[lane]=[]);const px=clamp(x/W,0,1),py=clamp(1-(y-4)/(H-8),0,1);
   let hit=pts.findIndex(p=>Math.hypot(p[0]*W-x,(1-p[1])*(H-8)+4-y)<9);
   const now=performance.now();if(hit>=0&&drag&&drag.lastHit===hit&&now-drag.t<350){pts.splice(hit,1);drag=null;changed();return}
   if(hit<0){pts.push([+px.toFixed(4),+py.toFixed(3)]);pts.sort((a,b)=>a[0]-b[0]);hit=pts.findIndex(p=>p[0]===+px.toFixed(4))}
   drag={kind:'auto',i:hit,lastHit:hit,t:now};changed(true);return}
  if(st.vel&&y>=st.vel.y0){const c=Math.floor((x-st.ox)/st.cw);if(setVel(q,c,y)){drag={kind:'vel'};changed(true)}else HIS.pop();return}
  const c=Math.floor((x-st.ox)/st.cw),rr=Math.floor((y-1)/st.rh);if(c<0||c>=st.cols||rr<0||rr>=st.rows)return;
  if(st.kind==='drums'){if(!q.D.length)q.D=[S.D.map(r=>r.slice())];while(q.D.length<q.bars)q.D.push(q.D[q.D.length-1].map(r=>r.slice()));const d=q.D[Math.floor(c/STEPS)];const v=d[rr][c%STEPS]?0:1;d[rr][c%STEPS]=v;drag={kind:'drums',v,r:rr};changed(true);return}
  if(inst==='bass'){if(!q.B.length)q.B=[S.B.slice()];while(q.B.length<q.bars)q.B.push(q.B[q.B.length-1].slice());const b=q.B[Math.floor(c/STEPS)],deg=BASSROWS-1-rr;b[c%STEPS]=b[c%STEPS]===deg?-1:deg;if(b[c%STEPS]>=0)preview(deg,'bass');changed(true);return}
  const deg=LEADROWS-1-rr,hit=q.L.findIndex(n=>n[1]===deg&&c>=n[0]&&c<n[0]+n[2]),SS=selOf(),hn=hit>=0?q.L[hit]:null;
  if(selMode||e.shiftKey||(hn&&SS.has(hn))){
   if(hn){const was=SS.has(hn);if(!was){if(!selMode&&!e.shiftKey)SS.clear();SS.add(hn)}drag={kind:'move',c0:c,r0:deg,dc:0,dd:0,orig:[...SS].map(n=>[n,n[0],n[1]]),moved:false,tapN:hn,was};drawCanvas();return}
   HIS.pop();if(!e.shiftKey)SS.clear();drag={kind:'box',c0:c,r0:rr,c1:c,r1:rr};drawCanvas();return}
  if(SS.size){SS.clear()}
  if(hit>=0){q.L.splice(hit,1);changed(true);return}
  const n=[c,deg,Math.min(nlen,st.cols-c),1];q.L.push(n);q.L.sort((a,b)=>a[0]-b[0]);drag={kind:'lead',n,c0:c};preview(deg,'lead');changed(true)}
 pane.addEventListener('pointermove',e=>{if(!drag||!cvState)return;const cv=pane.querySelector('.ed-cv');if(!cv)return;const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,st=cvState,q=sec();
  if(drag.kind==='auto'){const pts=q.auto[lane];if(!pts||!pts[drag.i])return;pts[drag.i]=[+clamp(x/st.W,0,1).toFixed(4),+clamp(1-(y-4)/(st.H-8),0,1).toFixed(3)];const p=pts[drag.i];pts.sort((a,b)=>a[0]-b[0]);drag.i=pts.indexOf(p);drag.lastHit=drag.i;drawCanvas();return}
  const c=clamp(Math.floor((x-st.ox)/st.cw),0,st.cols-1);
  if(drag.kind==='vel'){if(setVel(q,c,y))drawCanvas();return}
  if(drag.kind==='box'){drag.c1=c;drag.r1=clamp(Math.floor((y-1)/st.rh),0,st.rows-1);drawCanvas();return}
  if(drag.kind==='move'){const deg=LEADROWS-1-clamp(Math.floor((y-1)/st.rh),0,st.rows-1),O=drag.orig;let dc=c-drag.c0,dd=deg-drag.r0;
   dc=clamp(dc,-Math.min(...O.map(o=>o[1])),st.cols-Math.max(...O.map(o=>o[1]+o[0][2])));dd=clamp(dd,-Math.min(...O.map(o=>o[2])),LEADROWS-1-Math.max(...O.map(o=>o[2])));
   if(dc!==drag.dc||dd!==drag.dd){drag.dc=dc;drag.dd=dd;drag.moved=true;O.forEach(([n,c0,d0])=>{n[0]=c0+dc;n[1]=d0+dd});if(dd&&O.length===1)preview(O[0][0][1],'lead');drawCanvas()}return}
  if(drag.kind==='lead'){drag.n[2]=Math.max(1,c-drag.c0+1);drawCanvas();return}
  if(drag.kind==='drums'){const d=q.D[Math.floor(c/STEPS)];if(d&&d[drag.r][c%STEPS]!==drag.v){d[drag.r][c%STEPS]=drag.v;drawCanvas()}}});
 const endDrag=()=>{
  if(drag&&drag.kind==='box'){const q=sec(),SS=selOf(),c1=Math.min(drag.c0,drag.c1),c2=Math.max(drag.c0,drag.c1),r1=Math.min(drag.r0,drag.r1),r2=Math.max(drag.r0,drag.r1);q.L.forEach(n=>{const r=LEADROWS-1-n[1];if(r>=r1&&r<=r2&&n[0]<=c2&&n[0]+n[2]-1>=c1)SS.add(n)});drag=null;render();return}
  if(drag&&drag.kind==='move'){const q=sec();if(!drag.moved){HIS.pop();if(selMode&&drag.was)selOf().delete(drag.tapN)}else{q.L.sort((a,b)=>a[0]-b[0]);remember();if(playing()&&PL)PL.sg=buildSong()}drag=null;render();return}
  if(drag&&drag.kind){drag=drag.kind==='auto'?{lastHit:drag.lastHit,t:drag.t}:null;changed()}};
 pane.addEventListener('pointerup',endDrag);pane.addEventListener('pointercancel',endDrag);
 // 음 세기: 그 칸에서 울리는 음(없으면 1칸 안의 가장 가까운 음)
 function setVel(q,c,y){const st=cvState;if(!st||!st.vel)return false;let n=q.L.find(n=>c>=n[0]&&c<n[0]+n[2]);if(!n){let best=null,bd=2;for(const m of q.L){const d=Math.abs(m[0]-c);if(d<bd){bd=d;best=m}}n=best}if(!n)return false;
  n[3]=+clamp(1-(y-st.vel.y0-3)/(st.vel.h-6),.1,1).toFixed(2);return true}
 function selDel(){const q=sec(),SS=selOf();if(!SS.size)return;hist();q.L=q.L.filter(n=>!SS.has(n));SS.clear();changed();render()}
 function selMove(dc,dd){const q=sec(),SS=selOf();if(!SS.size)return;const a=[...SS];if(a.some(n=>n[0]+dc<0||n[0]+n[2]+dc>q.bars*STEPS||n[1]+dd<0||n[1]+dd>=LEADROWS)){toast(L('더 옮길 수 없어요','Can not move further'));return}hist();a.forEach(n=>{n[0]+=dc;n[1]+=dd});q.L.sort((x,y)=>x[0]-y[0]);if(dd&&a.length===1)preview(a[0][1],'lead');changed();render()}
 function selDup(){const q=sec(),SS=selOf();if(!SS.size)return;const a=[...SS],c0=Math.min(...a.map(n=>n[0])),c1=Math.max(...a.map(n=>n[0]+n[2])),span=c1-c0;if(c1+span>q.bars*STEPS){toast(L('뒤에 빈 자리가 모자라요','Not enough room after it'));return}hist();const nw=a.map(n=>[n[0]+span,n[1],n[2],n[3]]);q.L.push(...nw);q.L.sort((x,y)=>x[0]-y[0]);SS.clear();nw.forEach(n=>SS.add(n));changed();render()}
 function preview(deg,which){if(!ctx||!N)return;try{if(which==='lead')leadNote(ctx.currentTime+.01,deg,.22,.8);else bassNote(ctx.currentTime+.01,deg,.2)}catch(e){}}
 function changed(quick){drawCanvas();if(!quick){remember();if(playing()&&PL)PL.sg=Object.assign(buildSong(),{})}}
 // 버튼·입력
 pane.addEventListener('click',e=>{const t=e.target.closest('[data-a],[data-v],[data-inst],[data-col],[data-lay],[data-nlen],[data-bg],[data-bgl],.ed-blk');if(!t)return;const e2=ED(),q=sec(),a=t.dataset.a;
  if(a==='studio15'){if(!busy())open15();else toast(L('내보내기가 끝난 뒤 열어 주세요','Wait for export'));return}
  if(a==='share15'){saveProject(true);return}
  if(a==='to-radio'&&EX?.blob){radio15('put',EX.blob,EX.name);return}
  if(a==='project-save'){saveProject();return}
  if(a==='project-open'){if(!busy())openProject();else toast(L('내보내기가 끝난 뒤 열어 주세요','Wait until export finishes'));return}
  if(t.dataset.bg){if((e2.bg||'mine')!==t.dataset.bg){hist();e2.bg=t.dataset.bg;if(e2.bg==='custom'&&!e2.bgOn)e2.bgOn={drone:1};try{snd('key')}catch(_){}render();remember();bgLive()}return}
  if(t.dataset.bgl){hist();const id=t.dataset.bgl;e2.bgOn=e2.bgOn||{};if(e2.bgOn[id])delete e2.bgOn[id];else e2.bgOn[id]=1;render();remember();bgLive();return}
  if(t.classList.contains('ed-blk')&&!e.target.classList.contains('ed-rs')){selI=+t.dataset.i;try{snd('key')}catch(_){}if(loopSel&&playing()&&PL){PL.sg=buildSong();PL.cur=-1;PL.fired={}}render();return}
  if(t.dataset.v){view=t.dataset.v;render();return}
  if(t.dataset.a==='gopro'){const c=document.getElementById('vModeChip');c&&c.click();return}
  if(t.dataset.inst){inst=t.dataset.inst;render();return}
  if(t.dataset.nlen){nlen=+t.dataset.nlen;render();return}
  if(t.dataset.col!=null){hist();q.c=+t.dataset.col;render();remember();return}
  if(t.dataset.lay){hist();const id=t.dataset.lay;q.on=q.on||{};const cur=id in q.on?q.on[id]:null;if(cur==null)q.on[id]=1;else if(cur===1)q.on[id]=0;else delete q.on[id];if(!Object.keys(q.on).length)q.on=null;render();remember();return}
  if(a==='play'){play(0);return}
  if(a==='selmode'){selMode=!selMode;render();return}
  if(a==='sall'){const SS=selOf();q.L.forEach(n=>SS.add(n));render();return}
  if(a==='sdel'){selDel();return}if(a==='sdup'){selDup();return}
  if(a==='copy'){CLIP=JSON.parse(JSON.stringify(q));toast(L('구간을 복사했어요','Section copied')+': '+q.n);return}
  if(a==='exp'){expOpen=!expOpen||!!EX;if(EX&&EX.phase!=='rec'&&EX.phase!=='enc'){if(EX.url)URL.revokeObjectURL(EX.url);EX=null;expOpen=true}render();return}
  if(a==='exp-mp3'||a==='exp-wav'){expStart(a==='exp-wav'?'wav':'mp3');return}
  if(a==='exp-x'){if(busy())return;if(EX&&EX.url)URL.revokeObjectURL(EX.url);EX=null;expOpen=false;render();return}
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
  if(a==='rec'){if(busy())return;if(REC){REC=null;render();remember();return}hist();REC={lane,sec:null,last:null};if(!playing()){let b=0;for(let i=0;i<selI;i++)b+=e2.sec[i].bars;play(b)}render();toast(L('재생하면서 손잡이를 돌려 보세요. 다시 누르면 기록이 멈춰요.','Move the knob while it plays. Tap again to stop recording.'));return}});
 pane.addEventListener('change',e=>{const t=e.target;if(t.dataset.chb!=null){const q=sec(),b=+t.dataset.chb;hist();q.ch=q.ch&&q.ch.length===q.bars?q.ch:Array.from({length:q.bars},(_,i)=>q.ch&&Number.isInteger(q.ch[i])?q.ch[i]:null);q.ch[b]=t.value===''?null:+t.value;if(q.ch.every(v=>v==null))q.ch=null;reChord([q]);render();remember();if(playing()&&PL)PL.sg=buildSong();return}
  const a=t.dataset.a;if(!a)return;const e2=ED(),q=sec();if(['lvol','pvol','swing'].includes(a)){slider=null;render();return}if(a!=='lane'&&a!=='bars')hist();
  if(a==='prog'){e2.prog=t.value;reChord(e2.sec)}
  else if(a==='pd'){q.pd=t.value}else if(a==='tr'){q.tr=t.value}
  else if(a==='paste'){const part=t.value;t.value='';if(!part){HIS.pop();return}if(!CLIP){HIS.pop();toast(L('먼저 가져올 구간에서 복사를 눌러 주세요','Press Copy on the section you want first'));return}const C=JSON.parse(JSON.stringify(CLIP));
   if(part==='all'){if(total(e2)-q.bars+C.bars>MAXTOTAL){HIS.pop();toast(L('구간을 더 넣을 수 없어요 (최대 32개 · 256마디)','No room for more sections (max 32 · 256 bars)'));return}Object.assign(q,{bars:C.bars,c:C.c,D:C.D,B:C.B,L:C.L,auto:C.auto,on:C.on,fx:C.fx,ez:C.ez})}
   else if(part==='lead')q.L=C.L.filter(n=>n[0]<q.bars*STEPS).map(n=>[n[0],n[1],Math.min(n[2],q.bars*STEPS-n[0]),n[3]]);else if(part==='bass')q.B=C.B;else if(part==='drums')q.D=C.D;else if(part==='auto')q.auto=C.auto;
   toast(L('붙여 넣었어요','Pasted'))}
  else if(a==='fx'){q.fx=+t.value;render();remember();if(playing()&&PL)PL.sg=buildSong();if(q.fx>=0&&ctx&&N){try{FXL[q.fx][2](ctx.currentTime+.02)}catch(_){}}return}
  if(a==='loop'){e2.loop=t.checked?1:0}else if(a==='boom'){e2.boom=t.checked?1:0}
  else if(a==='bpm'){e2.bpm=clamp(Math.round(+t.value||150),60,220);if(playing()){S.bpm=e2.bpm;try{ui('bpm')}catch(_){}}}
  else if(a==='name'){q.n=t.value.slice(0,24)||'?'}
  else if(a==='bars'){const nb=clamp(Math.round(+t.value||4),1,MAXBARS);if(total(e2)-q.bars+nb>MAXTOTAL){t.value=q.bars;return}hist();q.bars=nb;if(q.ch)q.ch=q.ch.slice(0,nb);q.L=q.L.filter(n=>n[0]<nb*STEPS).map(n=>[n[0],n[1],Math.min(n[2],nb*STEPS-n[0]),n[3]])}
  else if(a==='wave'){e2.lead.wave=t.value;if(e2.studio)e2.studio.sound='classic'}else if(a==='lane'){lane=t.value;if(REC)REC.lane=lane}
  render();remember();if(playing()&&PL)PL.sg=buildSong()});
 pane.addEventListener('input',e=>{const a=e.target.dataset.a;if(['lvol','pvol','swing'].includes(a)&&slider!==e.target){hist();slider=e.target}if(a==='lvol'){ED().lead.vol=+e.target.value;remember()}
  else if(a==='pvol'){const ed=ED();ed.pad=ed.pad||{};ed.pad.vol=+e.target.value;remember()}
  else if(a==='swing'){const ed=ED();ed.swing=+e.target.value;if(playing())S.swing=ed.swing;const o=pane.querySelector('.ed-swv');if(o)o.textContent=Math.round(ed.swing/.75*100)+'%';remember()}});
 // 타임라인 길이 끌기 · 순서 바꾸기
 let rs=null;
 pane.addEventListener('pointerdown',e=>{const h=e.target.closest('.ed-rs');if(!h)return;e.stopPropagation();e.preventDefault();const i=+h.dataset.rs,q=ED().sec[i],blk=h.parentElement;rs={i,x0:e.clientX,b0:q.bars,pxb:blk.offsetWidth/q.bars};h.setPointerCapture(e.pointerId);hist()},true);
 pane.addEventListener('pointermove',e=>{if(!rs)return;const e2=ED(),q=e2.sec[rs.i],nb=clamp(Math.round(rs.b0+(e.clientX-rs.x0)/rs.pxb),1,MAXBARS);if(nb!==q.bars&&total(e2)-q.bars+nb<=MAXTOTAL){q.bars=nb;selI=rs.i;const blk=e.target.closest('.ed-blk');if(blk)blk.style.flexGrow=nb}},true);
 function finishResize(){if(rs){const q=ED().sec[rs.i];if(q.bars===rs.b0)HIS.pop();else{
  q.L=q.L.filter(n=>n[0]<q.bars*STEPS).map(n=>[n[0],n[1],Math.min(n[2],q.bars*STEPS-n[0]),n[3]]);
  if(q.ch)q.ch=q.ch.slice(0,q.bars);remember();if(playing()&&PL)PL.sg=buildSong()
 }rs=null;render()}}
 pane.addEventListener('pointerup',finishResize,true);
 pane.addEventListener('pointercancel',finishResize,true);
 let dragI=-1;
 pane.addEventListener('dragstart',e=>{const b=e.target.closest('.ed-blk');if(!b)return;dragI=+b.dataset.i;try{e.dataTransfer.setData('text/plain',String(dragI))}catch(_){}});
 pane.addEventListener('dragover',e=>{if(dragI>=0&&e.target.closest('.ed-blk'))e.preventDefault()});
 pane.addEventListener('drop',e=>{const b=e.target.closest('.ed-blk');if(!b||dragI<0)return;e.preventDefault();const j=+b.dataset.i,e2=ED();if(j!==dragI){hist();const [m]=e2.sec.splice(dragI,1);e2.sec.splice(j,0,m);selI=j;render();remember()}dragI=-1});
 // 재생 위치
 function paintAll(){if(!pane.hidden)render()}
 (function ph(){requestAnimationFrame(ph);if(pane.hidden)return;const p=pane.querySelector('.ed-ph'),tl=pane.querySelector('.ed-tl-in');if(!p||!tl)return;
  const pb=pane.querySelector('.ed-play');const on=playing();meter(on);if(pb&&pb.dataset.on!==String(on)){pb.dataset.on=String(on);pb.textContent=on?'■ '+L('정지','Stop'):'▶ '+L('곡 재생','Play song')}
  if(!on){p.style.display='none';if(REC){REC=null;render()}return}const sg=PL.sg,bd=4*60/sg.bpm;let bar=(ctx.currentTime-t0)/bd;if(sg.loop)bar=bar%sg.total;p.style.display='block';p.style.left=clamp(bar/sg.total,0,1)*100+'%';
  if(REC&&REC.dirty&&view==='auto'){REC.dirty=false;drawCanvas()}
  if(follow&&!loopSel&&!drag&&!rs&&PL.cur>=0){const x=sg.sec[PL.cur];const idx=x?ED().sec.indexOf(x.ed):-1;if(idx>=0&&idx!==selI&&!pane.contains(document.activeElement&&document.activeElement.tagName==='INPUT'?document.activeElement:null)){selI=idx;render()}}
  const cv=pane.querySelector('.ed-cv');if(cv&&cvState&&cvState.kind!=='auto'){const x=sg.sec[PL.cur];if(x&&x.ed===sec()){const local=(bar-x.b0)*STEPS;let m=cv.parentElement.querySelector('.ed-cph');if(!m){m=document.createElement('i');m.className='ed-cph';cv.parentElement.appendChild(m)}m.style.left=(cvState.ox+local*cvState.cw-cv.parentElement.scrollLeft)+'px';m.style.display='block'}else{const m=cv.parentElement.querySelector('.ed-cph');if(m)m.style.display='none'}}})();
 // 탭 연결
 addEventListener('keydown',e=>{if(dialog15?.open||!document.body.classList.contains('ed-on')||pane.hidden)return;const t=e.target;if(t.closest&&t.closest('input,textarea,select,[contenteditable]'))return;const m=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
  if(m&&(k==='s'||k==='o')){
   e.preventDefault();e.stopImmediatePropagation();
   if(!e.repeat&&!busy()){if(k==='s')saveProject();else openProject()}return
  }
  if(m&&k==='z'){e.preventDefault();e.stopImmediatePropagation();e.shiftKey?redo():undo();return}if(m&&k==='y'){e.preventDefault();e.stopImmediatePropagation();redo();return}
  if(!(window.mdEasy&&window.mdEasy())&&view==='notes'&&inst==='lead'){const SS=selOf();
   if(m&&k==='a'){e.preventDefault();e.stopImmediatePropagation();sec().L.forEach(n=>SS.add(n));render();return}
   if(SS.size){if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();e.stopImmediatePropagation();selDel();return}
    if(e.key==='Escape'){e.preventDefault();SS.clear();render();return}
    if(m&&k==='d'){e.preventDefault();e.stopImmediatePropagation();selDup();return}
    const ar={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(ar&&!e.altKey){e.preventDefault();e.stopImmediatePropagation();selMove(ar[0]*(e.shiftKey&&ar[0]?4:1),ar[1]);return}}}
  if(m&&(k==='c'||k==='v')&&!(window.mdEasy&&window.mdEasy())&&!(getSelection&&String(getSelection()))){e.preventDefault();e.stopImmediatePropagation();if(k==='c'){const b=pane.querySelector('[data-a=copy]');b&&b.click()}else{const sl=pane.querySelector('[data-a=paste]');if(sl){sl.value='all';sl.dispatchEvent(new Event('change',{bubbles:true}))}}return}
  if(m&&k==='d'){e.preventDefault();e.stopImmediatePropagation();const b=pane.querySelector('[data-a=dup]');b&&b.click();return}
  if(e.altKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();selI=clamp(selI+(e.key==='ArrowLeft'?-1:1),0,ED().sec.length-1);render();return}},true);
 addEventListener('keydown',e=>{if(e.code!=='Space'||e.repeat||!document.body.classList.contains('ed-on')||pane.hidden)return;const t=e.target;if(t.closest&&t.closest('input,textarea,select,[contenteditable]'))return;e.preventDefault();e.stopImmediatePropagation();play(0)},true);
 // 되돌리기(↶) 뒤 화면 갱신
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#undo')&&!pane.hidden)setTimeout(render,30)});
 // 쉬움 ↔ 전문가: 숨는 도구의 값은 기본으로 돌리고, 숨은 화면에 있었다면 노트로
 function lvlSync(){if(!(window.mdEasy&&window.mdEasy()))return;if(view==='auto'){view='notes';if(REC)REC=null}zoom=1;nlen=1;follow=true}
 document.addEventListener('md-lvl',()=>{
  lvlSync();if(pane.hidden)return;
  if(rs)finishResize();if(drag||REC)remember();
  resetTools();render();
  const body=document.getElementById('vBody');if(body)body.scrollTop=0;
  requestAnimationFrame(()=>{if(!pane.hidden)drawCanvas()})
 });
 window.edShow=function(){lvlSync();if(!window.edShow.did){window.edShow.did=1;let w='1';try{w=localStorage.getItem('mdv2-edWide')||'1'}catch(e){}if(innerWidth>760&&w!=='0')document.body.classList.add('ed-wide')}render();requestAnimationFrame(drawCanvas)};
 addEventListener('resize',()=>{if(!pane.hidden)drawCanvas()});
 let lastED=null;setInterval(()=>{if(!S.ED&&EDKEEP){S.ED=EDKEEP;remember()}else if(S.ED)EDKEEP=S.ED;if(pane.hidden){lastED=S.ED;return}if(S.ED!==lastED){lastED=S.ED;if(!drag&&!rs)render()}},700);
 window.__md={S:()=>S,PL:()=>PL,ctx:()=>ctx,pack:()=>packState(),unpack:t=>unpackState(t)};
 window.mdWorkState=projectState;
 window.mdApplyWork=work=>{
  hist(true);EDKEEP=null;applyEdit({state:work,index:0})
 };
 window.edReset=function(){S.ED=newSong();selI=0;render();remember()};
})();
