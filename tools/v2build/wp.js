
// ---------- 배경화면 모드: Lively · Wallpaper Engine (PC 소리에 반응) + 아이폰 배경화면 영상 ----------
const WP={on:!!window.MD_WP||/[?&]wallpaper\b/.test(location.search),live:false,t:-9,bands:new Float32Array(64),lo:0,lvl:0,demo:false,busy:false};
function wpFeed(a,kind){const n=a&&a.length||0;if(!n)return;for(let i=0;i<64;i++){let v;
  if(kind==='we')v=((+a[i]||0)+(+a[i+64]||0))*.5;            // Wallpaper Engine: 왼쪽 64 + 오른쪽 64
  else v=((+a[i*2]||0)+(+a[i*2+1]||0))*.5;                    // Lively: 128칸 → 64칸
  WP.bands[i]=WP.bands[i]*.3+Math.min(1.5,Math.max(0,v))*.7}WP.t=performance.now()/1000}
try{window.wallpaperRegisterAudioListener&&window.wallpaperRegisterAudioListener(a=>wpFeed(a,'we'))}catch(e){}
window.livelyAudioListener=a=>wpFeed(a,'lively');
// 소리가 없을 때 영상용 가짜 박자 (100 BPM)
function wpDemo(now){const bt=.6,ph=(now%bt)/bt,k=Math.exp(-ph*6),ph8=(now%(bt/2))/(bt/2),hh=Math.exp(-ph8*14),bar=Math.floor(now/bt)%4;
 for(let i=0;i<64;i++){let v;if(i<6)v=.15+k*(1-i/9)*(bar===3&&ph>.5?.6:1);else if(i<30)v=.18+.14*Math.sin(now*.8+i*.35)+(i<14?.35*k:0);else v=.05+hh*.45*(.4+.6*i/63)*(bar%2?1:.7);WP.bands[i]=v}WP.t=now}
function wpTick(now){if(WP.demo)wpDemo(now);WP.live=now-WP.t<.5;if(!WP.live)return;
 if(!SV2.fd||SV2.fd.length!==1024)SV2.fd=new Uint8Array(1024);const fd=SV2.fd,L=Math.log(300);
 for(let j=1;j<1024;j++){const f=j/1024*24000,x=Math.max(0,Math.min(63,Math.log(Math.max(1,f)/40)/L*63)),i0=Math.floor(x),fr=x-i0,v=WP.bands[i0]*(1-fr)+(WP.bands[Math.min(63,i0+1)]||0)*fr;fd[j]=Math.min(255,v*300)}
 let lo=0,all=0;for(let i=0;i<6;i++)lo+=WP.bands[i];for(let i=0;i<64;i++)all+=WP.bands[i];WP.lo=Math.min(1,lo/6*1.25);WP.lvl=WP.lvl*.92+Math.min(1,all/64*2.2)*.08}
if(WP.on){IDLE.on=false;const _tut=LS.get('tut');LS.set('tut','done');document.body.classList.add('vshow','wp');
 setTimeout(()=>{try{endIntro()}catch(e){}},0);
 // 튜토리얼·쇼 모드 해제가 끼어들어도 배경화면 상태를 유지
 setInterval(()=>{if(!document.body.classList.contains('vshow'))document.body.classList.add('vshow','wp');try{if(tutOn)endTut()}catch(e){}},400);
 setTimeout(()=>{if(_tut!=='done')try{localStorage.removeItem('mdv2-tut')}catch(e){}},1500)}
// ── 아이폰 배경화면 영상 (지금 기기 화면 크기 그대로, 10초)
async function wpVideo(){if(WP.busy)return;const cv=$v('coreC');if(!cv||!cv.captureStream||!window.MediaRecorder){alert('이 브라우저에서는 영상 녹화를 지원하지 않아요.');return}
 WP.busy=true;try{vSheet(null)}catch(e){}const ov=$v('wpRec');document.body.classList.add('vshow','wp');WP.demo=true;
 const mt=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm'].find(t=>{try{return MediaRecorder.isTypeSupported(t)}catch(e){return false}})||'';
 ov.classList.add('on');ov.textContent='노심 예열 중…';await new Promise(r=>setTimeout(r,1500));
 let st,rec;try{st=cv.captureStream(30);try{rec=new MediaRecorder(st,mt?{mimeType:mt,videoBitsPerSecond:6e6}:undefined)}catch(e){rec=new MediaRecorder(st)}}catch(e){ov.classList.remove('on');WP.demo=false;WP.busy=false;if(!WP.on)document.body.classList.remove('vshow','wp');alert('이 기기에서는 화면 녹화를 시작할 수 없어요.');return}
 const ch=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};let err=null;rec.onerror=e=>{err=e&&e.error||e};
 const done=new Promise(r=>rec.onstop=r);rec.start();   // 조각 없이 한 번에 (Safari에서 더 안정적)
 for(let s2=10;s2>0;s2--){ov.textContent=`● 녹화 중 ${s2}`;await new Promise(r=>setTimeout(r,1000))}
 try{rec.requestData&&rec.requestData()}catch(e){}rec.stop();await done;st.getTracks().forEach(t=>t.stop());WP.demo=false;ov.classList.remove('on');if(!WP.on)document.body.classList.remove('vshow','wp');WP.busy=false;
 const type=rec.mimeType||mt||(ch[0]&&ch[0].type)||'video/webm',ext=type.includes('mp4')?'mp4':'webm',blob=new Blob(ch,{type}),name=`meltdown-wallpaper.${ext}`,file=new File([blob],name,{type}),url=URL.createObjectURL(blob);
 const box=$v('wpOut');
 if(err||blob.size<20000){box.innerHTML=`<b>녹화가 제대로 되지 않았어요</b><div class="vnote">${blob.size<20000?'영상이 비어 있어요.':'녹화 중 오류가 났어요.'} 다른 브라우저(아이폰은 Safari)로 다시 시도해 주세요.</div>`;try{vSheet('vSetS')}catch(e){}return}
 box.innerHTML=`<b>영상 완성 · ${(blob.size/1048576).toFixed(1)}MB · ${ext.toUpperCase()}</b><video class="wpprev" src="${url}" muted autoplay loop playsinline></video><div class="vnote">사진 앱에 저장한 뒤, 라이브 포토 변환 앱(예: intoLive)으로 바꿔서 배경화면으로 설정하세요.${ext==='webm'?' (이 브라우저는 WEBM으로 저장돼요. 아이폰에서는 Safari로 만들어야 MP4가 나와요)':''}</div><div class="wpbtns">${navigator.canShare&&navigator.canShare({files:[file]})?'<button class="vbtn" id="wpShare">공유 · 사진에 저장</button>':''}<a class="vbtn" href="${url}" download="${name}">파일 받기</a></div>`;
 const sh=$v('wpShare');if(sh)sh.addEventListener('click',()=>navigator.share({files:[file],title:'PROJECT MELTDOWN 배경화면'}).catch(()=>{}));
 try{vSheet('vSetS')}catch(e){}box.scrollIntoView({block:'center',behavior:'smooth'})}
$v('wpVid').addEventListener('click',wpVideo);
