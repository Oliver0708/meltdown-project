
// ---------- 배경화면 모드: Lively · Wallpaper Engine (PC 소리에 반응) + 아이폰 배경화면 영상 ----------
const WP={sens:1,pulseG:1,ringG:1,snrG:1,hatG:1,heatMax:.74,smooth:.3,lockOn:true,syncMs:0,ibi:0,lockC:0,bad:0,nb:0,nbPrev:-9,miss:0,lastOn:0,qHist:[],qAvg:.7,lt:0,grow:0,on:!!window.MD_WP||/[?&]wallpaper\b/.test(location.search),live:false,t:-9,bands:new Float32Array(64),lo:0,lvl:0,demo:false,busy:false,src:'',peak:.05,loAvg:0,n:0,raw:0,react:1.3,bass:1.2,karly:true,lastHit:0,hitAvg:0,loPk:.02,loPrev:0,flux:0,fluxAvg:.02,hitQ:0,loN:0,loEnv:0,heatT:.1,midPk:.02,hist:[],pos:0,bp:new Float32Array(64),prevB:new Float32Array(64),hhAvg:.02,snAvg:.02,lastHH:0,lastSN:0,hat:0,hatN:0,snr:0,hatQ:0,snQ:0,beat:0,beatS:0,musT:0,quiet:0};
const raw=new Float32Array(64);
function wpFeed(a,kind){const n=a&&a.length||0;if(!n)return;WP.lastFeed=performance.now();for(let i=0;i<64;i++){let v;
  if(kind==='we')v=((+a[i]||0)+(+a[i+64]||0))*.5;            // Wallpaper Engine: 왼쪽 64 + 오른쪽 64
  else v=((+a[i*2]||0)+(+a[i*2+1]||0))*.5;                    // Lively: 128칸 → 64칸
  v=Math.max(0,+v||0);raw[i]=v}
 // 자동 감도: 최근 최댓값에 맞춰 0~1로 (음량 설정에 따라 값 크기가 크게 달라서)
 let mx=0;for(let i=0;i<64;i++)mx=Math.max(mx,raw[i]);WP.raw=mx;WP.peak=Math.max(WP.peak*.996,mx,.02);
 const fl_=WP.peak*.02;for(let i=0;i<64;i++){WP.bp[i]=Math.max(WP.bp[i]*.997,raw[i],fl_);
  // 전체 기준 35% + 대역별 기준 65%: 저음이 커도 중·고음 움직임이 살아 있음
  WP.bands[i]=WP.bands[i]*WP.smooth+Math.min(1.2,raw[i]/WP.peak*.35+raw[i]/WP.bp[i]*.65)*(1-WP.smooth)}
 // 하이햇(약 3.5kHz 이상) · 스네어(약 300Hz~1.2kHz) 순간 증가량
 let hf=0,hs=0,sf=0,ss=0;for(let i=50;i<64;i++){hf+=Math.max(0,raw[i]-WP.prevB[i]);hs+=WP.bp[i]}for(let i=23;i<40;i++){sf+=Math.max(0,raw[i]-WP.prevB[i]);ss+=WP.bp[i]}
 for(let i=0;i<64;i++)WP.prevB[i]=raw[i];hf/=hs||1;sf/=ss||1;
 const tt=performance.now()/1000;
 if(WP.hatG>0&&hf>Math.max(.05,WP.hhAvg*2)/WP.sens&&tt-WP.lastHH>.08){WP.lastHH=tt;WP.hatQ=Math.min(1,hf/Math.max(.05,WP.hhAvg*2)*.6)}
 if(WP.snrG>0&&sf>Math.max(.06,WP.snAvg*2.2)/WP.sens&&tt-WP.lastSN>.16&&tt-WP.lastHit>.06){WP.lastSN=tt;WP.snQ=Math.min(1,sf/Math.max(.06,WP.snAvg*2.2)*.6)}
 WP.hhAvg=WP.hhAvg*.93+hf*.07;WP.snAvg=WP.snAvg*.93+sf*.07;WP.t=performance.now()/1000;WP.src=kind;WP.n++;
 // 저음(약 40~120Hz)은 따로 감도 조절: 베이스가 계속 꽉 차 있어도 그 안의 출렁임을 잡음
 let lr=0;for(let i=0;i<5;i++)lr+=raw[i];lr/=5;WP.loPk=Math.max(WP.loPk*.9975,lr,.01);WP.loN=Math.min(1,lr/WP.loPk);
 let mr=0;for(let i=6;i<64;i++)mr+=raw[i];mr/=58;WP.midPk=Math.max(WP.midPk*.9993,mr,.004);WP.midN=Math.min(1,mr/WP.midPk);
 const fl=Math.max(0,lr-WP.loPrev)/WP.loPk;WP.loPrev=lr;WP.fluxAvg=WP.fluxAvg*.93+fl*.07;
 const t=WP.t;
 // 최근 1초 안의 저음 최저~최고 범위에서 지금 위치: 부드럽게 뭉개진 데이터에서도 킥의 오르내림을 잡음
 const H=WP.hist;H.push(lr);if(H.length>30)H.shift();let mn=1e9,hx=0;for(const v of H){if(v<mn)mn=v;if(v>hx)hx=v}
 const rg=hx-mn,pos=rg>1e-6?(lr-mn)/rg:0,swing=hx>0?rg/hx:0,pp=WP.pos;WP.pos=pos;
 const S_=WP.sens,n_=H.length;
 // 날카로운 상승만 킥으로: 최근 0.1초(3칸) 사이의 상승량 vs 0.35초(10칸) 동안의 전체 상승량
 let m3=1e9,m10=1e9;for(let i=Math.max(0,n_-4);i<n_-1;i++)m3=Math.min(m3,H[i]);for(let i=Math.max(0,n_-11);i<n_-1;i++)m10=Math.min(m10,H[i]);
 const att=n_>4?(lr-m3)/WP.loPk:0,tot=n_>4?(lr-m10)/WP.loPk:0,sharp=tot>0?att/tot:0;
 // 저음이 전체 볼륨에서 차지하는 비중이 작거나 느린 너울이면 무시
 WP.loLong=(WP.loLong??lr)*.995+lr*.005;
 const up=att>.2/S_&&sharp>.62&&lr>WP.loLong*1.08&&pos>.6&&pp<.6, jump=fl>Math.max(.12,WP.fluxAvg*2.4)/S_&&WP.loN>.4/S_&&sharp>.62;
 let lm=1e9;for(let i=Math.max(0,H.length-10);i<H.length;i++)lm=Math.min(lm,H[i]);
 if((up||jump)&&t-WP.lastHit>.14){WP.lastHit=t;WP.hMin=lm;WP.hHold=4;const amp=(lr-lm)/WP.loPk;WP.hAmp=amp;
  wpOnset(t,Math.min(1.3,Math.max(att,fl)*1.9*(.55+.45*Math.min(1,amp/Math.max(.08,WP.kAvg||amp)))))}
 else if(WP.hHold>0){WP.hHold--;const amp=(lr-WP.hMin)/WP.loPk;if(amp>WP.hAmp){WP.hAmp=amp;WP.grow=Math.min(1,amp/Math.max(.08,WP.kAvg||amp)*.75)}
  if(WP.hHold===0)WP.kAvg=(WP.kAvg||WP.hAmp)*.82+WP.hAmp*.18}}
// ── 박자 예측: 킥 간격(BPM)이 4번 이상 일정하면 다음 박자를 미리 계산해 감지 지연 없이 정확히 터뜨림
function wpOnset(t,q){const iv=t-WP.lastOn;WP.lastOn=t;
 if(iv>.24&&iv<1.3){if(WP.ibi&&Math.abs(iv-WP.ibi)<WP.ibi*.11){WP.ibi=WP.ibi*.85+iv*.15;WP.lockC=Math.min(6,WP.lockC+1)}
  else if(WP.ibi&&Math.abs(iv-WP.ibi)<WP.ibi*.2){}
  else if(WP.ibi&&Math.abs(iv-WP.ibi*2)<WP.ibi*.1)WP.lockC=Math.min(6,WP.lockC+1);
  else if(!(WP.ibi&&Math.abs(iv-WP.ibi/2)<WP.ibi*.07)){WP.lockC=Math.max(0,WP.lockC-3);if(!WP.lockC){WP.ibi=iv;WP.nb=0}}}
 WP.qHist.push(q);if(WP.qHist.length>8)WP.qHist.shift();WP.qAvg=WP.qAvg*.8+q*.2;
 const L=WP.lockOn&&WP.lockC>=4;
 if(L&&WP.nb&&Math.abs(t-WP.nb)<WP.ibi*.28){const e=t-WP.nb;
  if(Math.abs(e)>WP.ibi*.09){if(++WP.bad>=2){WP.lockC=0;WP.nb=0;WP.slot=null;WP.bad=0}}
  else{WP.bad=0;const sl=wpSlot();sl.conf=1;WP.nb+=e*.35;sl.t=WP.nb;if(sl.fired)WP.grow=Math.max(WP.grow,Math.min(1,q));else WP.pendQ=q;return}}
 WP.hitQ=Math.max(WP.hitQ,q);WP.miss=0;WP.slot=null;if(WP.ibi){WP.nbPrev=t;WP.nb=t+WP.ibi}}
function wpSlot(){if(!WP.slot||WP.slot.t!==WP.nb)WP.slot={t:WP.nb,fired:0,conf:0};return WP.slot}
try{window.wallpaperRegisterAudioListener&&window.wallpaperRegisterAudioListener(a=>wpFeed(a,'we'))}catch(e){}
window.livelyAudioListener=a=>wpFeed(a,'lively');
// 소리가 없을 때 영상용 가짜 박자 (100 BPM)
function wpDemo(now){const bt=.6,ph=(now%bt)/bt,k=Math.exp(-ph*6),ph8=(now%(bt/2))/(bt/2),hh=Math.exp(-ph8*14),bar=Math.floor(now/bt)%4;
 for(let i=0;i<64;i++){let v;if(i<6)v=.15+k*(1-i/9)*(bar===3&&ph>.5?.6:1);else if(i<30)v=.18+.14*Math.sin(now*.8+i*.35)+(i<14?.35*k:0);else v=.05+hh*.45*(.4+.6*i/63)*(bar%2?1:.7);WP.bands[i]=v}WP.t=now}
function wpTick(now){if(WP.demo)wpDemo(now);WP.live=now-WP.t<.5;if(!WP.live)return;
 if(!SV2.fd||SV2.fd.length!==1024)SV2.fd=new Uint8Array(1024);const fd=SV2.fd,L=Math.log(300);
 for(let j=1;j<1024;j++){const f=j/1024*24000,x=Math.max(0,Math.min(63,Math.log(Math.max(1,f)/40)/L*63)),i0=Math.floor(x),fr=x-i0,v=WP.bands[i0]*(1-fr)+(WP.bands[Math.min(63,i0+1)]||0)*fr;fd[j]=Math.min(255,v*255*WP.react)}
 let all=0;for(let i=0;i<64;i++)all+=WP.bands[i];
 if(WP.demo){let lo=0;for(let i=0;i<6;i++)lo+=WP.bands[i];lo/=6;WP.lo=Math.min(1,lo*1.25);WP.lvl=WP.lvl*.92+Math.min(1,all/64*2.2)*.08;WP.heatT=Math.min(.68,.1+WP.lvl*1.1);return}
 const B=WP.bass,R=WP.react;
 // 저음 덩어리: 빨리 차오르고 천천히 빠짐 → 노심이 베이스에 맞춰 숨 쉬듯 펌핑
 WP.loEnv=WP.loN>WP.loEnv?WP.loEnv*.2+WP.loN*.8:WP.loEnv*.72+WP.loN*.28;WP.pulse=Math.max(0,(WP.pulse||0)*.86);if(WP.grow){WP.pulse=Math.max(WP.pulse,WP.grow);WP.grow=0}
 WP.lo=Math.min(1,.3+WP.pulse*.7*Math.min(1.5,B)*WP.pulseG+WP.loEnv*.12);
 WP.lvl=WP.lvl*.9+Math.min(1,(WP.midN||0)*.75*R+WP.loEnv*.35)*.1;
 WP.heatT=Math.min(WP.heatMax,.12+(WP.lvl*.35+WP.loEnv*.4*Math.min(1.5,B))*R*.7);
 // 강한 베이스가 계속 깔리면 은은하게 진동
 // 쿵! 타격
 const dtw=Math.min(.1,now-(WP.lt||now));WP.lt=now;
 if(WP.lockOn&&WP.lockC>=4&&WP.nb){const sl=wpSlot(),sh=WP.sh||(WP.sh=[]),skip=sh.length>=4&&sh[sh.length-4]===0,lead=.022-WP.syncMs/1000;
  // 지난 마디 같은 자리에 킥이 없었으면 미리 터뜨리지 않고 실제 소리를 기다림
  if(!sl.fired&&now>=sl.t-lead&&(sl.conf||(WP.miss===0&&!skip))){const h=WP.qHist,q=WP.pendQ||(h.length>=5?h[h.length-4]*.65+WP.qAvg*.35:WP.qAvg);WP.pendQ=0;
   WP.hitQ=Math.max(WP.hitQ,q);WP.pred=sl.conf?0:1;sl.fired=1}
  if(now>sl.t+WP.ibi*.28){sh.push(sl.conf?1:0);if(sh.length>8)sh.shift();if(sl.conf)WP.miss=0;else if(++WP.miss>3){WP.lockC=0;WP.nb=0}
   WP.nbPrev=sl.t;if(WP.nb)WP.nb=sl.t+WP.ibi;WP.slot=null}}
 else if(!WP.lockOn||WP.lockC<4){if(WP.syncMs>0&&WP.hitQ>0&&!WP.hold){WP.hold=now+WP.syncMs/1000}}
 if(WP.hold){if(now<WP.hold){WP.heldQ=Math.max(WP.heldQ||0,WP.hitQ);WP.hitQ=0}else{WP.hitQ=Math.max(WP.hitQ,WP.heldQ||0);WP.heldQ=0;WP.hold=0}}
 if(now<(WP.bootUntil||0)){WP.hitQ=0;WP.snQ=0;WP.hatQ=0;WP.heatT=.1}
 WP.hat*=.84;WP.snr*=.86;
 if(WP.hatQ>0){WP.hat=Math.max(WP.hat,WP.hatQ*Math.min(1.5,R*.6)*WP.hatG);WP.hatN++;WP.hatQ=0}
 if(WP.snQ>0){WP.snr=Math.max(WP.snr,WP.snQ*WP.snrG);if(WP.snrG>0)(SV2.rin=SV2.rin||[]).push(now);if(SV2.rin.length>3)SV2.rin.shift();WP.snQ=0}
 // 음악이 이어진 시간 (칼리 춤용)
 if(WP.loEnv>.15||WP.lvl>.12){WP.musT+=dtw;WP.quiet=0}else{WP.quiet+=dtw;if(WP.quiet>2.5)WP.musT=0}
 if(WP.hitQ>0&&B>0){const q=WP.hitQ,s=Math.min(1.3,q*B);WP.hitQ=0;WP.beat=now;WP.beatS=s;WP.pulse=Math.max(WP.pulse,Math.min(1,q));WP.predN=(WP.predN||0)+(WP.pred?1:0);WP.pred=0;
  kick=Math.max(kick,Math.min(1,.25+.6*s*WP.pulseG));const rs=s*WP.ringG;if(rs>.45)ring(rs>1.05?1:0);
  shake=Math.max(shake,.05*s*s);flash=Math.max(flash,s>.8?.09*(s-.6):0);heat=Math.min(WP.heatMax+.06,heat+.012*s)}else WP.hitQ=0}
if(WP.on){IDLE.on=false;const _tut=LS.get('tut');LS.set('tut','done');document.body.classList.add('vshow','wp');if(WP.karly)document.body.classList.add('wpkarly');
 setTimeout(()=>{try{endIntro()}catch(e){}},0);
 // 튜토리얼·쇼 모드 해제가 끼어들어도 배경화면 상태를 유지
 setInterval(()=>{if(!document.body.classList.contains('vshow'))document.body.classList.add('vshow','wp');try{if(tutOn)endTut()}catch(e){}},400);
 setTimeout(()=>{if(_tut!=='done')try{localStorage.removeItem('mdv2-tut')}catch(e){}},1500)}
// ── 아이폰 배경화면 영상 (지금 기기 화면 크기 그대로, 10초)
// 1순위: WebCodecs로 프레임마다 H.264 압축 + MP4 직접 조립 (아이폰 Safari 16.4+, 크롬)
// 2순위: MediaRecorder (예전 방식)
function wcCat(parts){let n=0;for(const p of parts)n+=p.length;const o=new Uint8Array(n);let k=0;for(const p of parts){o.set(p,k);k+=p.length}return o}
function muxMP4(ch,avcC,w,h,fps){const TS=90000,dur=Math.round(TS/fps),n=ch.length,ms=Math.round(n*1000/fps);
 const B=x=>x instanceof Uint8Array?x:Array.isArray(x)?Uint8Array.from(x.flat(Infinity)):x;
 const u32=v=>[v>>>24&255,v>>>16&255,v>>>8&255,v&255],u16=v=>[v>>8&255,v&255],str=t=>[...t].map(c=>c.charCodeAt(0));
 const box=(t,...p)=>{const body=wcCat(p.map(B));return wcCat([B(u32(8+body.length)),B(str(t)),body])};
 const full=(t,v,f,...p)=>box(t,[v,f>>16&255,f>>8&255,f&255],...p);
 const M=[0x10000,0,0,0,0x10000,0,0,0,0x40000000].map(u32);
 const ftyp=box('ftyp',str('isom'),u32(512),str('isom'),str('iso2'),str('avc1'),str('mp41'));
 let total=0;for(const c of ch)total+=c.b.length;const off=ftyp.length+8;
 const keys=[];ch.forEach((c,i)=>{if(c.key)keys.push(i+1)});
 const stbl=box('stbl',full('stsd',0,0,u32(1),box('avc1',[0,0,0,0,0,0],u16(1),u16(0),u16(0),u32(0),u32(0),u32(0),u16(w),u16(h),u32(0x480000),u32(0x480000),u32(0),u16(1),new Array(32).fill(0),u16(0x18),u16(0xffff),box('avcC',avcC))),
  full('stts',0,0,u32(1),u32(n),u32(dur)),full('stss',0,0,u32(keys.length),keys.map(u32)),full('stsc',0,0,u32(1),u32(1),u32(n),u32(1)),
  full('stsz',0,0,u32(0),u32(n),ch.map(c=>u32(c.b.length))),full('stco',0,0,u32(1),u32(off)));
 const trak=box('trak',full('tkhd',0,3,u32(0),u32(0),u32(1),u32(0),u32(ms),u32(0),u32(0),u16(0),u16(0),u16(0),u16(0),M,u32(w*65536),u32(h*65536)),
  box('mdia',full('mdhd',0,0,u32(0),u32(0),u32(TS),u32(n*dur),u16(0x55c4),u16(0)),full('hdlr',0,0,u32(0),str('vide'),u32(0),u32(0),u32(0),str('MELTDOWN'),[0]),
   box('minf',full('vmhd',0,1,u16(0),u16(0),u16(0),u16(0)),box('dinf',full('dref',0,0,u32(1),full('url ',0,1))),stbl)));
 const moov=box('moov',full('mvhd',0,0,u32(0),u32(0),u32(1000),u32(ms),u32(0x10000),u16(0x100),u16(0),u32(0),u32(0),M,u32(0),u32(0),u32(0),u32(0),u32(0),u32(0),u32(2)),trak);
 return new Blob([ftyp,B([u32(8+total),str('mdat')]),...ch.map(c=>c.b),moov],{type:'video/mp4'})}
async function wcRecord(cv,sec,fps,ov){if(!window.VideoEncoder||!window.VideoFrame)return null;
 const w=cv.width&~1,h=cv.height&~1;let cfg=null;
 for(const c of ['avc1.42E028','avc1.42E033','avc1.4D0028','avc1.640028','avc1.42E01F']){const t={codec:c,width:w,height:h,bitrate:6e6,framerate:fps,latencyMode:'realtime',avc:{format:'avc'}};try{const r=await VideoEncoder.isConfigSupported(t);if(r&&r.supported){cfg=t;break}}catch(e){}}
 if(!cfg)return null;
 const ch=[];let desc=null,err=null;
 const enc=new VideoEncoder({output:(c,meta)=>{const d=meta&&meta.decoderConfig&&meta.decoderConfig.description;if(d&&!desc)desc=new Uint8Array(ArrayBuffer.isView(d)?d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength):d.slice(0));const b=new Uint8Array(c.byteLength);c.copyTo(b);ch.push({b,key:c.type==='key'})},error:e=>{err=e}});
 try{enc.configure(cfg)}catch(e){return null}
 const oc=(w!==cv.width||h!==cv.height)?Object.assign(document.createElement('canvas'),{width:w,height:h}):null,N=Math.round(sec*fps),dt=1e6/fps,t0=performance.now();
 for(let i=0;i<N&&!err;i++){const wait=t0+i*1000/fps-performance.now();if(wait>0)await new Promise(r=>setTimeout(r,wait));
  let src=cv;if(oc){oc.getContext('2d').drawImage(cv,0,0);src=oc}
  let f;try{f=new VideoFrame(src,{timestamp:Math.round(i*dt),duration:Math.round(dt)})}catch(e){err=e;break}
  enc.encode(f,{keyFrame:i%(fps*2)===0});f.close();while(enc.encodeQueueSize>6)await new Promise(r=>setTimeout(r,4));
  if(i%fps===0)ov.textContent=`● 녹화 중 ${Math.ceil((N-i)/fps)}`}
 try{await enc.flush();enc.close()}catch(e){err=err||e}
 if(err||!desc||ch.length<fps)return null;return muxMP4(ch,desc,w,h,fps)}
async function mrRecord(cv,sec,ov){if(!cv.captureStream||!window.MediaRecorder)return null;
 const mt=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm'].find(t=>{try{return MediaRecorder.isTypeSupported(t)}catch(e){return false}})||'';
 let st,rec;try{st=cv.captureStream(30);try{rec=new MediaRecorder(st,mt?{mimeType:mt,videoBitsPerSecond:6e6}:undefined)}catch(e){rec=new MediaRecorder(st)}}catch(e){return null}
 const ch=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};let err=null;rec.onerror=e=>{err=e};const done=new Promise(r=>rec.onstop=r);rec.start(1000);
 for(let s2=sec;s2>0;s2--){ov.textContent=`● 녹화 중 ${s2}`;await new Promise(r=>setTimeout(r,1000))}
 rec.stop();await done;st.getTracks().forEach(t=>t.stop());const type=rec.mimeType||mt||(ch[0]&&ch[0].type)||'video/webm',blob=new Blob(ch,{type});return err||blob.size<20000?null:blob}
async function wpVideo(){if(WP.busy)return;const cv=$v('coreC');if(!cv){alert('화면을 찾지 못했어요.');return}
 WP.busy=true;try{vSheet(null)}catch(e){}const ov=$v('wpRec');document.body.classList.add('vshow','wp');WP.demo=true;
 ov.classList.add('on');ov.textContent='노심 예열 중…';await new Promise(r=>setTimeout(r,1500));
 let blob=null,how='';try{blob=await wcRecord(cv,10,30,ov);how='wc'}catch(e){blob=null}
 if(!blob){try{blob=await mrRecord(cv,10,ov);how='mr'}catch(e){blob=null}}
 WP.demo=false;ov.classList.remove('on');if(!WP.on)document.body.classList.remove('vshow','wp');WP.busy=false;
 const box=$v('wpOut');
 if(!blob){box.innerHTML=`<b>녹화가 제대로 되지 않았어요</b><div class="vnote">이 브라우저에서는 화면 녹화를 지원하지 않는 것 같아요. 아이폰은 iOS 16.4 이상 Safari에서 사이트(oliver0708.github.io/meltdown-project)를 직접 열어 시도해 주세요.</div>`;try{vSheet('vSetS')}catch(e){}return}
 const type=blob.type||'video/mp4',ext=type.includes('mp4')?'mp4':'webm',name=`meltdown-wallpaper.${ext}`,file=new File([blob],name,{type}),url=URL.createObjectURL(blob);
 box.innerHTML=`<b>영상 완성 · ${(blob.size/1048576).toFixed(1)}MB · ${ext.toUpperCase()}</b><video class="wpprev" src="${url}" muted autoplay loop playsinline></video><div class="vnote">사진 앱에 저장한 뒤, 라이브 포토 변환 앱(예: intoLive)으로 바꿔서 배경화면으로 설정하세요. 저장이 안 되면 Safari에서 oliver0708.github.io/meltdown-project 를 직접 열어 만들어 주세요.${ext==='webm'?' (이 브라우저는 WEBM으로 저장돼요. 아이폰에서는 Safari로 만들어야 MP4가 나와요)':''}</div><div class="wpbtns">${navigator.canShare&&navigator.canShare({files:[file]})?'<button class="vbtn" id="wpShare">공유 · 사진에 저장</button>':''}<a class="vbtn" href="${url}" download="${name}">파일 받기</a></div>`;
 const sh=$v('wpShare');if(sh)sh.addEventListener('click',()=>navigator.share({files:[file],title:'PROJECT MELTDOWN 배경화면'}).catch(()=>{}));
 try{vSheet('vSetS')}catch(e){}box.scrollIntoView({block:'center',behavior:'smooth'});WP.lastHow=how}
$v('wpVid').addEventListener('click',wpVideo);

// 배경화면 모드: 소리 수신 상태를 잠깐 표시 (문제 확인용)
if(WP.on){const b=document.createElement('div');b.id='wpAud';document.body.appendChild(b);let last=null,hideT=0;
 const show=(txt,ms)=>{b.textContent=txt;b.classList.add('on');clearTimeout(hideT);hideT=setTimeout(()=>b.classList.remove('on'),ms)};
 const api=window.wallpaperRegisterAudioListener?'Wallpaper Engine':(/Lively/i.test(navigator.userAgent)||window.livelyPropertyListener?'Lively':'브라우저');
 show(`AUDIO ○ 연결 대기 · ${api}`,12000);
 setInterval(()=>{const live=performance.now()/1000-WP.t<1.5;if(live!==last&&(live||WP.n>0||performance.now()>6000)){last=live;
  if(live)show(`AUDIO ● 소리 받는 중 · ${WP.src==='we'?'Wallpaper Engine':'Lively'}`,6000);
  else if(WP.n>0)show('AUDIO ○ 소리 없음 · 음악이 멈췄어요',6000);
  else if(performance.now()>6000)show(`AUDIO ○ 소리 데이터가 안 들어와요 · ${api==='Wallpaper Engine'?'배경화면 속성의 Audio recording을 켜 주세요':'설정의 오디오 장치를 확인해 주세요'}`,15000)}},1000)}

// ── 배경화면 설정 메뉴: Wallpaper Engine(속성) · Lively(설정) 공통
const WPO={mdcolor:['green','amber','cyan','white','violet','album','custom'],mdidle:['0','30','60','180','600'],mdhour:['off','alarm','boom'],mdpat:['grid','hex','stars','circuit','scan','none'],mdscene:['core','city'],mdperf:['auto','hi','mid','lo'],mdclock:['24','12','off'],mdclockpos:['br','bl','tr','tl'],mdkfreq:['normal','often','rare']};
function wpApply(k,v){try{
 if(k==='mdcolor'){const id=typeof v==='number'?WPO.mdcolor[v]:v;const X=window.__wpX;if(X){X.colMode=id==='album'||id==='custom'?id:'preset';if(X.colMode==='preset')X.preset=id;X.colSync(true)}else{const b=document.querySelector(`#vSwatches .vswatch[data-id="${id}"]`);b&&b.click()}}
 if(k==='mdcustom'&&window.__wpX){const X=window.__wpX;let c=null;if(typeof v==='string'&&v.trim().startsWith('#')){const n=parseInt(v.trim().slice(1,7),16);if(isFinite(n))c=[n>>16&255,n>>8&255,n&255]}else{const p=String(v).trim().split(/\s+/).map(Number);if(p.length>=3&&p.every(isFinite))c=p.slice(0,3).map(x=>Math.round(Math.max(0,Math.min(1,x))*255))}if(c){X.custom=c;if(X.colMode==='custom')X.colSync(true)}}
 if(k==='mdspec'&&window.__wpX)window.__wpX.spec=Math.max(0,Math.min(2,+v||0));
 if(k==='mdidle'&&window.__wpX){const X=window.__wpX;X.idleSec=Math.max(0,+(typeof v==='number'&&WPO.mdidle?WPO.mdidle[v]:v)||0);X.lastLoud=performance.now();if(X.idleSec<=0)X.wake()}
 if(k==='mdhour'&&window.__wpX){window.__wpX.hour=typeof v==='number'?WPO.mdhour[v]:v}
 if(k==='mdmouse'&&window.__wpX)window.__wpX.mouse=!!v;
 if(k==='mdcx')window.__wpCX=Math.max(.15,Math.min(.85,.5+(+v||0)/100));
 if(k==='mdcy')window.__wpCY=Math.max(.2,Math.min(.8,.5+(+v||0)/100));
 if(k==='mdcsize')window.__wpCS=Math.max(.4,Math.min(1.8,+v||1));
 if(k==='mdcity')window.__wpCH=Math.max(.3,Math.min(1.8,+v||1));
 if(k==='mdpat'){const id=typeof v==='number'?WPO.mdpat[v]:v;const b=document.querySelector(`#vPatterns .vpat[data-id="${id}"]`);b&&b.click()}
 if(k==='mdnight'){const b=document.querySelector(`#vModes .vmode[data-m="${v?1:0}"]`);b&&b.click()}
 if(k==='mdreact')WP.react=Math.max(.3,+v||1);
 if(k==='mdbass')WP.bass=Math.max(0,+v);
 if(k==='mdfx'){FXS.shake=FXS.flash=!!v;fxSync()}
 if(k==='mdshake'){FXS.shake=!!v;fxSync()}
 if(k==='mdflash'){FXS.flash=!!v;fxSync()}
 if(k==='mdscan'){const on=$v('vScan').classList.contains('on');if(!!v!==on)$v('vScan').click()}
 if(k==='mdcrt'){const lv=Math.max(0,Math.min(3,(+v)|0)),on=$v('vScan').classList.contains('on');if((lv>0)!==on)$v('vScan').click();if(lv>0&&window.mdCrt)mdCrt.set(lv)}
 if(k==='md3d'){if(window.C3D){C3D.set(!!v);const b=document.getElementById('vCore3d');b&&b.classList.toggle('on',!!v)}}
 if(k==='mdred'){if(window.MDO){MDO.redfx=!!v;const b=document.getElementById('vRedFx');b&&b.classList.toggle('on',!!v);if(!v)document.body.classList.remove('alarm','alHi')}}
 const num=x=>+x;
 if(k==='mdsens')WP.sens=Math.max(.3,num(v)||1);
 if(k==='mdpulse')WP.pulseG=Math.max(0,num(v));
 if(k==='mdring')WP.ringG=Math.max(0,num(v));
 if(k==='mdsnare')WP.snrG=Math.max(0,num(v));
 if(k==='mdhat')WP.hatG=Math.max(0,num(v));
 if(k==='mdheatmax')WP.heatMax=Math.max(.15,Math.min(.95,num(v)/100));
 if(k==='mdsmooth')WP.smooth=Math.max(0,Math.min(.85,num(v)));
 if(k==='mdlock'){WP.lockOn=!!v;if(!v){WP.lockC=0;WP.nb=0}}
 if(k==='mdsync')WP.syncMs=Math.max(-200,Math.min(200,num(v)||0));
 if(k==='mdfps'){const n=+v||0;window.__mdFps=n>0?n:0}
 if(k==='mdquality'){window.__mdQ=Math.max(.4,Math.min(1,+v||1));size()}
 if(k==='mdintro'&&!v)wpBootSkip();
 if(k==='mdlang'){const LL=['auto'].concat((window.MD_LANGS||[]).map(x=>x[0]));const l=typeof v==='number'?LL[v]:v;if(l&&LL.includes(l))window.mdSetLang(l)}
 const sel=x=>typeof x==='number'&&WPO[k]?WPO[k][x]:x;
 if(k==='mdscene'){const s=sel(v);if(window.wpScene)wpScene(s);else WP.scene0=s}
 if(k==='mdperf'&&window.MDP){MDP.set(sel(v))}
 if(k==='mdclock'&&window.wpClock)wpClock('mode',sel(v));
 if(k==='mdclockpos'&&window.wpClock)wpClock('pos',sel(v));
 if(k==='mdsys'&&window.wpClock)wpClock('sys',!!v);
 if(k==='mdnp'&&window.wpClock)wpClock('np',!!v);
 if(k==='mdlog'){window.__wpLog=!!v;window.__mdLogSync&&__mdLogSync()}
 if(k==='mdkfreq'){const f=sel(v);PET.freq=f==='often'?.4:f==='rare'?2.2:1;if(f==='often'&&PET.mode==='off')PET.next=Math.min(PET.next,performance.now()/1000+3)}
 if(k==='mdkarly'){const was=WP.karly;WP.karly=!!v;document.body.classList.toggle('wpkarly',!!v);if(!v)try{petHide()}catch(e){}else if(!was&&PET.mode==='off'){PET.on=true;PET.next=Math.min(PET.next,performance.now()/1000+1.5)}}
}catch(e){}}
window.wallpaperPropertyListener={applyUserProperties:p=>{for(const k in p)if(p[k]&&'value' in p[k])wpApply(k,p[k].value)}};
window.livelyPropertyListener=(k,v)=>{if(k==='mdfps'&&typeof v==='number'&&v<3)v=[30,60,0][v];if(k==='mdquality'&&typeof v==='number'&&v<3&&Number.isInteger(v))v=[1,.75,.5][v];wpApply(k,v)};
if(WP.on)window.__mdFps=60;
// ── 아티팩트(claude.ai) 안에서는 링크 다운로드가 막혀 있어서, 플랫폼 저장 기능으로 대신 저장
let DLNS=null;
function dlInit(){try{if(!DLNS&&window.claude&&window.claude.use)window.claude.use('downloads').then(n=>{if(n)DLNS=n}).catch(()=>{})}catch(e){}}
dlInit();setTimeout(dlInit,1500);setTimeout(dlInit,6000);
document.addEventListener('click',e=>{const a=e.target&&e.target.closest&&e.target.closest('a[download]');if(!a||!DLNS)return;const href=a.getAttribute('href')||'';if(!/^(blob:|data:)/.test(href))return;
 e.preventDefault();e.stopPropagation();const name=a.getAttribute('download')||'meltdown';
 fetch(href).then(r=>r.blob()).then(b=>DLNS.save({filename:name,data:b})).catch(err=>{const c=err&&err.code;if(c==='declined')return;if(c==='host_unavailable')alert('이 앱에서는 파일을 저장할 수 없어요. 브라우저에서 사이트를 열어 주세요.');else alert('저장하지 못했어요'+(c?` (${c})`:''))})},true);
try{window.__wpState=WP}catch(e){}

// ── 배경화면 시작 연출: 재가동 → 안정화 (약 7초, 처음 켜질 때만)
let WPB=null;
function wpBoot(){if(WPB)return;const box=document.createElement('div');box.id='wpBoot';document.body.appendChild(box);const st=document.createElement('div');st.id='wpStable';st.innerHTML='<b>STABLE</b><span>'+(window.mdTr||(x=>x))('안정 운전 중 · CORE-13')+'</span>';document.body.appendChild(st);
 WPB={box,st,tm:[],t0:performance.now()/1000};WP.bootUntil=WPB.t0+6;IGN=0;
 const L=[[.15,'> CORE-13 대기 모드 해제',''],[.85,'> 냉각수 순환 ',' 정상'],[1.55,'> 중성자 감지기 ',' 정상'],[2.25,'> 제어봉 안정 위치로 이동',''],[3.05,'> 노심 점화',''],[5.45,'> 제어봉 고정 완료',' OK']];
 const at=(t,f)=>WPB.tm.push(setTimeout(f,t*1000));
 L.forEach(([t,a,ok])=>at(t,()=>{const tr_=window.mdTr||(x=>x);a=tr_(a);ok=ok&&tr_(ok);const d=document.createElement('div');d.className='ln';box.appendChild(d);let i=0;const full=ok?a.trimEnd()+' '+'.'.repeat(Math.max(3,(window.MD_LANG==='ko'?21:30)-a.trimEnd().length)):a;
  const ty=setInterval(()=>{i++;d.textContent=full.slice(0,i);if(i>=full.length){clearInterval(ty);if(ok)setTimeout(()=>{const s_=document.createElement('em');s_.textContent=ok;d.appendChild(s_)},180)}},22);WPB.tm.push(ty)}));
 at(3.05,()=>{try{coreReveal(2.2)}catch(e){IGN=1}});
 at(5.6,()=>{const n=performance.now()/1000;(SV2.cb=SV2.cb||[]).push({t:n,pat:3,n:1,s:.9});SV2.arcT=(SV2.arcT||0)+Math.PI});
 at(5.9,()=>{const G=SV2.geo;if(G)st.style.top=Math.min(innerHeight-90,G.cy+G.R*1.5)+'px';st.classList.add('on')});
 at(6.9,()=>box.classList.add('out'));at(8.2,()=>st.classList.remove('on'));at(9.2,wpBootEnd)}
function wpBootEnd(){if(!WPB)return;WPB.tm.forEach(x=>{clearTimeout(x);clearInterval(x)});WPB.box.remove();WPB.st.remove();WPB=null;WP.bootUntil=0;IGN=1}
function wpBootSkip(){document.documentElement.classList.remove('wpPre');if(WPB){wpBootEnd();try{REV.on=false}catch(e){}}WP.noBoot=1}
if(WP.on)setTimeout(()=>{if(!WP.noBoot)wpBoot();setTimeout(()=>document.documentElement.classList.remove('wpPre'),WP.noBoot?60:3600)},120);

$v('vTutAgain').addEventListener('click',()=>{vSheet(null);setTimeout(startTut,250)});

// ── 앱으로 설치 (PWA)
// 창모드 · 전체화면에서는 게임이 틀(iframe) 안에서 돌아서, 설치 신호는 바깥 틀이 받음 → 바깥 것을 씀
const insW=()=>{try{if(window.__mdFrame&&parent!==window&&parent.location.host===location.host)return parent}catch(e){}return window};
const isSA=()=>{const w=insW();return w.matchMedia('(display-mode: standalone)').matches||w.navigator.standalone===true};
const getDIP=()=>insW().__mdDIP||window.__mdDIP||null;
const clrDIP=()=>{try{insW().__mdDIP=null}catch(e){}window.__mdDIP=null};
function insUpd(t){const b=$v('vInstall'),n=$v('vInstallNote');if(!b)return;const tr_=window.mdTr||(x=>x);if(isSA()){b.textContent=tr_('설치됨');b.disabled=true}if(t)n.textContent=[].concat(t).map(x=>tr_(x)).join(' ')}
const onInst=()=>{clrDIP();insUpd('설치됐어요! 바탕화면이나 앱 목록에서 열 수 있어요')};
addEventListener('appinstalled',onInst);try{if(insW()!==window)insW().addEventListener('appinstalled',onInst)}catch(e){}
insUpd();
$v('vInstall').addEventListener('click',async()=>{if(isSA())return;
 const d=getDIP();if(d){clrDIP();try{await d.prompt();const r=await d.userChoice;if(r&&r.outcome==='accepted')insUpd('설치됐어요! 바탕화면이나 앱 목록에서 열 수 있어요')}catch(e){}return}
 const ua=navigator.userAgent,ios=/iP(hone|ad|od)/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 if(ios){insUpd('Safari 아래쪽 공유 버튼 → "홈 화면에 추가"를 눌러 주세요');return}
 if(/Android/.test(ua)){insUpd('브라우저 메뉴 → "홈 화면에 추가"를 눌러 주세요');return}
 // 설치 창을 못 띄우는 브라우저: 바탕화면 바로가기 파일을 내려받게 함 (어느 브라우저든 됨)
 const SITE='https://oliver0708.github.io/meltdown-project/',url=/github\.io$/.test(location.hostname)?location.origin+location.pathname.replace(/index\.html$/,''):SITE;
 const mac=/Mac OS X|Macintosh/.test(ua),lin=/Linux/.test(ua)&&!/Android/.test(ua),name='PROJECT MELTDOWN';
 const f=mac?[name+'.webloc','<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict><key>URL</key><string>'+url+'</string></dict></plist>\n','application/octet-stream']
  :lin?[name+'.desktop','[Desktop Entry]\nType=Link\nName='+name+'\nURL='+url+'\nIcon=web-browser\n','application/octet-stream']
  :[name+'.url','[InternetShortcut]\r\nURL='+url+'\r\n','application/octet-stream'];
 const blob=new Blob([f[1]],{type:f[2]}),done=()=>insUpd('바로가기 파일을 받았어요. 바탕화면으로 옮겨 두고 더블클릭하면 게임이 열려요');
 try{if(typeof DL!=='undefined'&&DL&&DL.save){await DL.save({filename:f[0],data:blob});done();return}}catch(e){if(e&&e.code==='declined')return}
 try{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=f[0];document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);done()}catch(e){insUpd('사이트 주소(oliver0708.github.io/meltdown-project)에서 열어야 설치할 수 있어요')}});
if('serviceWorker' in navigator&&/github\.io$/.test(location.hostname)&&!window.MD_WP&&top===self)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

// ── 배경화면 추가 기능: 앨범 색 · 내 색 · 원형 스펙트럼 · 대기 화면 · 정각 이벤트 · 노심 위치/크기 · 마우스
if(WP.on){
 const X={colMode:'preset',preset:null,custom:[255,120,60],album:null,cur:null,anim:0,
  spec:1,idleSec:60,idle:false,lastLoud:performance.now(),fpsKeep:null,hour:'off',lastHr:-1,mouse:true,ripples:[],sm:new Float32Array(64),pk:.02};
 window.__wpX=X;X.vt=()=>{try{return [VT.id,VT.stops[0][1].join(','),typeof applyLook,typeof heatCol,typeof ring,typeof burst,typeof explode,typeof FX]}catch(e){return 'ERR '+e.message}};
 // 색 → 노심 테마 (기본색 · 밝은색 · 노랑 · 빨강 · 흰빛 순서의 온도 그라데이션)
 const hx=h=>{const m=/^#?([0-9a-f]{6})$/i.exec(String(h||'').trim());if(!m)return null;const n=parseInt(m[1],16);return [n>>16&255,n>>8&255,n&255]};
 const hsl=([r,g,b])=>{r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h/=6}return [h,s,l]};
 const rgb=([h,s,l])=>{const f=n=>{const k=(n+h*12)%12,a=s*Math.min(l,1-l);return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))))};return [f(0),f(8),f(4)]};
 // 어두운 앨범 색도 모니터처럼 또렷하게: 밝기·채도를 끌어올림
 const lift=c=>{const [h,s,l]=hsl(c);return rgb([h,Math.max(.55,s),Math.min(.72,Math.max(.6,l))])};
 const themeOf=c=>{const b=c.map(v=>v|0),lt=b.map(v=>Math.round(v+(255-v)*.35));return {id:'wpx',n:'custom',stops:[[0,b],[.5,lt],[.7,[255,205,70]],[.87,[255,70,40]],[1,[255,245,230]]]}};
 function setCol(c,instant){if(!c)return;const from=X.cur||(VT&&VT.stops?VT.stops[0][1].slice():c);X.cur=c.slice();const id=++X.anim,t0=performance.now(),dur=instant?0:1400;
  const step=()=>{if(id!==X.anim)return;const k=dur?Math.min(1,(performance.now()-t0)/dur):1,e=k*k*(3-2*k),m=from.map((v,i)=>Math.round(v+(c[i]-v)*e));try{VT=themeOf(m);applyLook()}catch(err){}if(k<1)setTimeout(step,90)};step()}
 function colSync(instant){if(X.colMode==='custom')setCol(X.custom,instant);else if(X.colMode==='album'&&X.album)setCol(X.album,instant);
  else{X.anim++;X.cur=null;const id=X.preset||'green',b=document.querySelector(`#vSwatches .vswatch[data-id="${id}"]`);if(b)b.click()}}
 X.colSync=colSync;
 // 앨범 아트 색: Wallpaper Engine은 색을 알려 주고, Lively는 표지 그림에서 평균 색을 뽑음
 const albumSet=c=>{const ok=c&&(Math.max(...c)-Math.min(...c)>18||Math.max(...c)>40);X.album=ok?lift(c):null;if(X.colMode==='album')colSync()};
 try{window.wallpaperRegisterMediaThumbnailListener&&window.wallpaperRegisterMediaThumbnailListener(e=>{const has=e&&e.thumbnail&&!/,$/.test(e.thumbnail);albumSet(has?hx(e.primaryColor):null)})}catch(e){}
 X.fromImg=src=>{if(!src||/base64,$/.test(src)){albumSet(null);return}const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=24;const g=c.getContext('2d');g.drawImage(im,0,0,24,24);const d=g.getImageData(0,0,24,24).data;let r=0,gg=0,b=0,n=0;
   for(let i=0;i<d.length;i+=4){const [,s,l]=hsl([d[i],d[i+1],d[i+2]]);const w=.15+s*(1-Math.abs(l-.5)*2);r+=d[i]*w;gg+=d[i+1]*w;b+=d[i+2]*w;n+=w}albumSet(n?[r/n,gg/n,b/n]:null)}catch(e){albumSet(null)}};im.onerror=()=>albumSet(null);im.src=src};
 // Lively 곡 정보: '재생 중' 패널 코드가 언제 자기 것을 달든, 그것을 부른 뒤 표지 색도 뽑음
 {let inner=window.livelyCurrentTrack;const wrap=function(data){try{inner&&inner(data)}catch(e){}try{const o=data&&(typeof data==='string'?JSON.parse(data):data);X.fromImg(o&&o.Thumbnail?'data:image/png;base64,'+o.Thumbnail:'')}catch(e){}};
  try{Object.defineProperty(window,'livelyCurrentTrack',{configurable:true,get:()=>wrap,set:v=>{if(v!==wrap)inner=v}})}catch(e){}}
 // 원형 스펙트럼 · 클릭 물결 · 대기 화면을 그리는 겹 (노심 위, 정보 패널 아래)
 const sc=document.createElement('canvas');sc.id='wpSpec';sc.setAttribute('aria-hidden','true');sc.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';
 (document.getElementById('gridC')||document.getElementById('coreC')||document.body).after(sc);const sg=sc.getContext('2d');
 const sb=document.createElement('div');sb.id='wpStandby';sb.innerHTML='<b>STANDBY</b><span>NO SIGNAL · CORE COOLING</span>';document.body.appendChild(sb);
 const css=document.createElement('style');css.textContent='#wpStandby{position:fixed;inset:0;z-index:2;pointer-events:none;background:radial-gradient(circle at 50% 50%,rgba(0,0,0,.35),rgba(0,0,0,.82));opacity:0;transition:opacity 2.6s ease;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:9vh;gap:6px;font:12px/1.4 ui-monospace,Menlo,monospace;letter-spacing:.3em;color:var(--acc,#7dff9a)}#wpStandby b{font-size:15px;letter-spacing:.5em;animation:wpSb 2.4s ease-in-out infinite}#wpStandby span{opacity:.55}#wpStandby.on{opacity:1}body.wpidle-out #wpStandby{transition:opacity .7s ease}@keyframes wpSb{50%{opacity:.35}}';document.head.appendChild(css);
 let sw=0,shh=0,last=0;
 function wake(){if(!X.idle)return;X.idle=false;document.body.classList.add('wpidle-out');sb.classList.remove('on');if(X.fpsKeep!=null){window.__mdFps=X.fpsKeep;X.fpsKeep=null}
  try{ring(1);setTimeout(()=>ring(0),160)}catch(e){}setTimeout(()=>document.body.classList.remove('wpidle-out'),900)}
 function sleep(){if(X.idle)return;X.idle=true;sb.classList.add('on');X.fpsKeep=window.__mdFps;window.__mdFps=20}
 X.wake=wake;X.sleep=sleep;
 function tick(t){requestAnimationFrame(tick);if(document.hidden)return;
  const W=innerWidth,H=innerHeight,dpr=Math.min(2,devicePixelRatio||1);if(sw!==W||shh!==H){sw=W;shh=H;sc.width=W*dpr;sc.height=H*dpr;X.dirty=true}
  const dt=Math.min(.1,(t-last)/1000||.016);last=t;
  // 소리 세기 → 대기 판단 (가짜 박자로 도는 미리보기 중에는 안 함)
  let lv=0;for(let i=0;i<64;i++)lv+=raw[i];lv/=64;const now=performance.now();
  if((lv>.0035&&now-(WP.lastFeed||0)<1500)||WP.demo)X.lastLoud=now;
  if(X.idleSec>0&&!X.idle&&now-X.lastLoud>X.idleSec*1000)sleep();else if(X.idle&&(now-X.lastLoud<400||X.idleSec<=0))wake();
  const busy=(X.spec>0&&!window.__wpCity&&!X.idle)||X.ripples.length;if(!busy&&!X.dirty)return;X.dirty=!!busy;
  sg.setTransform(dpr,0,0,dpr,0,0);sg.clearRect(0,0,W,H);
  const G=window.mdCoreXY,col=(()=>{try{return heatCol(.25).join(',')}catch(e){return '125,255,154'}})();
  // 원형 스펙트럼: 왼쪽 반원은 저음→고음, 오른쪽은 거울로
  if(X.spec>0&&G&&G.R&&!window.__wpCity&&!X.idle){let mx=0;for(let i=0;i<64;i++){X.sm[i]+=(raw[i]-X.sm[i])*(raw[i]>X.sm[i]?.55:.18);if(X.sm[i]>mx)mx=X.sm[i]}X.pk=Math.max(mx,X.pk*.995,.015);
   const n=56,r0=G.R*1.36,len=G.R*.62*X.spec;sg.save();sg.translate(G.x,G.y);sg.globalCompositeOperation='lighter';sg.lineCap='round';sg.lineWidth=Math.max(1.5,G.R*.018);
   for(let s=-1;s<=1;s+=2)for(let i=0;i<n;i++){const v=Math.pow(Math.min(1,X.sm[Math.floor(i*60/n)]/X.pk),.8);if(v<.04)continue;const a=-Math.PI/2+s*(i+.5)/n*Math.PI,c=Math.cos(a),si=Math.sin(a),l=len*v;
    sg.strokeStyle=`rgba(${col},${(.18+.55*v).toFixed(3)})`;sg.beginPath();sg.moveTo(c*r0,si*r0);sg.lineTo(c*(r0+l),si*(r0+l));sg.stroke()}
   sg.restore()}
  // 클릭 물결
  X.ripples=X.ripples.filter(p=>now-p.t<1100);for(const p of X.ripples){const k=(now-p.t)/1100;sg.strokeStyle=`rgba(${col},${(1-k)*.7})`;sg.lineWidth=2;sg.beginPath();sg.arc(p.x,p.y,8+k*90,0,6.283);sg.stroke()}
 }
 requestAnimationFrame(tick);
 // 정각 이벤트: 짧은 경보 또는 작은 폭발 뒤 다시 안정
 setInterval(()=>{if(X.hour==='off'||X.idle)return;const d=new Date(),h=d.getHours();if(d.getMinutes()!==0||d.getSeconds()>3||X.lastHr===h)return;X.lastHr=h;X.fire()},1000);
 X.fire=()=>{try{if(X.hour==='boom'){explode(.55);FX(1)}else FX(1);if(window.MDO&&MDO.redfx){document.body.classList.add('alarm');setTimeout(()=>document.body.classList.remove('alarm','alHi'),5200)}}catch(e){}};
 // 마우스: 노심을 누르면 충격파, 도시를 누르면 그 자리부터 불이 번짐, 그 밖은 물결 (칼리는 원래대로 쓰다듬기)
 addEventListener('pointerdown',e=>{if(!X.mouse||e.button>0)return;const tg=e.target;if(tg&&tg.closest&&tg.closest('#karPet,#wpHud,button,a,input,select,.vsheet,#vPanel'))return;
  const x=e.clientX,y=e.clientY,G=window.mdCoreXY,now=performance.now();X.lastLoud=Math.max(X.lastLoud,now-(X.idleSec*1000)+4000);if(X.idle)wake();
  if(G&&!window.__wpCity&&Math.hypot(x-G.x,y-G.y)<G.R*1.25){try{ring(1);burst(36,0)}catch(err){}return}
  const gg=window.mdGridGeo;if(gg&&!window.__wpCity&&y>=gg.top-10&&y<=gg.base+6&&window.mdGridPing){window.mdGridPing(x);return}
  X.ripples.push({x,y,t:now});if(X.ripples.length>6)X.ripples.shift()},true);
 // 노심 위치 · 크기 (화면 비율 0~1 · 배율)
 window.__wpCX=.5;window.__wpCY=.5;window.__wpCS=1;window.__wpCH=1;
}
