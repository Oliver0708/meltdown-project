/*! Karly & Elli Workshop · 공방 시그니처 v2026.1214.1234 */
(function(){
'use strict';
var SRC=(document.currentScript&&document.currentScript.src)||'',BASE=SRC?SRC.replace(/[^\/]*$/,''):'',SELF=document.currentScript;
// ---------- 칼리: 16픽셀 3/4 각도 도트 (터미널 색 한 가지, 밝기 단계만) ----------
const KAR={w:16,h:18,lv:{"m":0.5,"K":0.0,"H":0.5,"h":0.3,"L":0.72,"E":0.85,"S":0.98,"B":0.72,"i":0.04,"G":1.0,"M":0.2,"W":0.6,"w":0.45,"P":0.95,"D":0.14},fr:{"stand":["...K.......K....","..KEK.....KEK...","..KEHKKKKKHEK...",".KHHHHHHLLHHHK..",".KHHHHHLLHHHHHK.","KHHHHHHHHHHHHHK.","KHHHHHHhHHHhHHHK","KHHHHhSSSSHSSShK","KHHHhSSSSSSSSShK","KHHHhSSiSSSSiShK","KHHHhSSiSSSSiShK","KHHHhSBSSSSSSBK.",".KHHHhSSSmSSSK..","..KHHKKWWWPK....","..KHKWWWWPWWK...","...KWWWWWWSK....","....KwK.KwK.....","....KwwKKwwK...."],"blink":["...K.......K....","..KEK.....KEK...","..KEHKKKKKHEK...",".KHHHHHHLLHHHK..",".KHHHHHLLHHHHHK.","KHHHHHHHHHHHHHK.","KHHHHHHhHHHhHHHK","KHHHHhSSSSHSSShK","KHHHhSSSSSSSSShK","KHHHhSSSSSSSSShK","KHHHhSSiSSSSiShK","KHHHhSBSSSSSSBK.",".KHHHhSSSmSSSK..","..KHHKKWWWPK....","..KHKWWWWPWWK...","...KWWWWWWSK....","....KwK.KwK.....","....KwwKKwwK...."],"walk1":["...K.......K....","..KEK.....KEK...","..KEHKKKKKHEK...",".KHHHHHHLLHHHK..",".KHHHHHLLHHHHHK.","KHHHHHHHHHHHHHK.","KHHHHHHhHHHhHHHK","KHHHHhSSSSHSSShK","KHHHhSSSSSSSSShK","KHHHhSSiSSSSiShK","KHHHhSSiSSSSiShK","KHHHhSBSSSSSSBK.",".KHHHhSSSmSSSK..","..KHHKKWWWPK....","..KHKWWWWPWWK...","...KWWWWWWWSK...","...KwK...KwK....","..KwwK...KwwK..."],"walk2":["...K.......K....","..KEK.....KEK...","..KEHKKKKKHEK...",".KHHHHHHLLHHHK..",".KHHHHHLLHHHHHK.","KHHHHHHHHHHHHHK.","KHHHHHHhHHHhHHHK","KHHHHhSSSSHSSShK","KHHHhSSSSSSSSShK","KHHHhSSiSSSSiShK","KHHHhSSiSSSSiShK","KHHHhSBSSSSSSBK.",".KHHHhSSSmSSSK..","..KHHKKWWWPK....","..KHKWWWWPWWK...","...KWWWWWSWK....",".....KwwK.......",".....KwwwK......"],"talk":["...K.......K....","..KEK.....KEK...","..KEHKKKKKHEK...",".KHHHHHHLLHHHK..",".KHHHHHLLHHHHHK.","KHHHHHHHHHHHHHK.","KHHHHHHhHHHhHHHK","KHHHHhSSSSHSSShK","KHHHhSSSSSSSSShK","KHHHhSSiSSSSiShK","KHHHhSSiSSSSiShK","KHHHhSBSSSSSSBK.",".KHHHhSSSimSSK..","..KHHKKWWWPK....","..KHKWWWWPWWK...","...KWWWWWWSK....","....KwK.KwK.....","....KwwKKwwK...."],"happy":["...K.......K....","..KEK.....KEK...","..KEHKKKKKHEK...",".KHHHHHHLLHHHK..",".KHHHHHLLHHHHHK.","KHHHHHHHHHHHHHK.","KHHHHHHhHHHhHHHK","KHHHHhSSSSHSSShK","KHHHhSSSSSSSSShK","KHHHhSSiSSSSiShK","KHHHhSiSiSSiSihK","KHHHhSBSSSSSSBK.",".KHHHhSSSmSSSK..","..KHHKKWWWPK....","..KHKWWWWPWWK...","...KWWWWWWSK....","....KwK.KwK.....","....KwwKKwwK...."],"wow":["...K.......K....","..KEK.....KEK...","..KEHKKKKKHEK...",".KHHHHHHLLHHHK..",".KHHHHHLLHHHHHK.","KHHHHHHHHHHHHHK.","KHHHHHHhHHHhHHHK","KHHHHhSSSSHSSShK","KHHHhSSiSSSSiShK","KHHHhSSiSSSSiShK","KHHHhSSiSSSSiShK","KHHHhSBSSSSSSBK.",".KHHHhSSSiSSSK..","..KHHKKWWWPK....","..KHKWWWWPWWK...","...KWWWWWWSK....","....KwK.KwK.....","....KwwKKwwK...."],"held":["...K.......K....","..KEK.....KEK...","..KEHKKKKKHEK...",".KHHHHHHLLHHHK..",".KHHHHHLLHHHHHK.","KHHHHHHHHHHHHHK.","KHHHHHHhHHHhHHHK","KHHHHhSSSSHSSShK","KHHHhSSiSSSSiShK","KHHHhSSiSSSSiShK","KHHHhSSiSSSSiShK","KHHHhSBSSSSSSBK.",".KHHHhSSSiSSSK..","..KHHKKWWWPKKSK.","..KHKWWWWPWWKSK.","...KWWWWWWWK....","....KwK.KwK.....","....KwK.KwK....."],"sit":["...K.......K....","..KEK.....KEK...","..KEHKKKKKHEK...",".KHHHHHHLLHHHK..",".KHHHHHLLHHHHHK.","KHHHHHHHHHHHHHK.","KHHHHHHhHHHhHHHK","KHHHHhSSSSHSSShK","KHHHhSSSSSSSSShK","KHHHhSSiSSSSiShK","KHHHhSiSiSSiSihK","KHHHhSBSSSSSSBK.",".KHHHhSSSmSSSK..","..KHHKKWWWPK....","..KHKWWWWPWWK...","...KWWWWWWKKK...","...KWWWWWKwwwK..","....KKKKKKKKK..."]},cur:'stand',mood:'idle',tm:0};

// ---------- 엘리: 16픽셀 3/4 각도 도트 (칼리와 같은 방식 · 밝기 단계) ----------
const ELLI={w:16,h:18,lv:{"K": 0.0, "H": 0.72, "L": 0.92, "h": 0.5, "S": 1.02, "i": 0.06, "B": 0.84, "m": 0.3, "f": 1.15, "F": 1.15, "G": 1.12, "Y": 0.8, "P": 1.08, "D": 0.16, "d": 0.32, "T": 0.76, "t": 0.9, "E": 0.55},fr:{"stand": ["..KK.........KK.", ".KFEK.......KEFK", ".KFFHKKKKKKKHFFK", "..KHHHHHLLHHHHK.", ".KHHHHHLLHHHHHHK", "KHHHHHHHHHHGKGHK", "KHHhHHHHhHHHGHhK", "KHHHhSSSSHSSShHK", "KHHhSSSSSSSSSShK", "KHHhSSiSSSSSiShK", "KHHhSSiSSSSSiShK", "KHHhSBSSSSSSSBK.", ".KHHhSSSmfSSSK..", "..KHYYYYYYYYKTT.", "..KYPDPPPPPDYKtT", "..KPPDPPYPPDPKtT", "....KdK..KdK.KT.", "....KddK.KddK..."], "blink": ["..KK.........KK.", ".KFEK.......KEFK", ".KFFHKKKKKKKHFFK", "..KHHHHHLLHHHHK.", ".KHHHHHLLHHHHHHK", "KHHHHHHHHHHGKGHK", "KHHhHHHHhHHHGHhK", "KHHHhSSSSHSSShHK", "KHHhSSSSSSSSSShK", "KHHhSSSSSSSSSShK", "KHHhSKKSSSSKKShK", "KHHhSBSSSSSSSBK.", ".KHHhSSSmfSSSK..", "..KHYYYYYYYYKTT.", "..KYPDPPPPPDYKtT", "..KPPDPPYPPDPKtT", "....KdK..KdK.KT.", "....KddK.KddK..."], "wink": ["..KK.........KK.", ".KFEK.......KEFK", ".KFFHKKKKKKKHFFK", "..KHHHHHLLHHHHK.", ".KHHHHHLLHHHHHHK", "KHHHHHHHHHHGKGHK", "KHHhHHHHhHHHGHhK", "KHHHhSSSSHSSShHK", "KHHhSSSSSSSSSShK", "KHHhSSSSSSSSiShK", "KHHhSKKSSSSSiShK", "KHHhSBSSSSSSSBK.", ".KHHhSSmmfSSSK..", "..KHYYYYYYYYKTT.", "..KYPDPPPPPDYKtT", "..KPPDPPYPPDPKtT", "....KdK..KdK.KT.", "....KddK.KddK..."], "happy": ["..KK.........KK.", ".KFEK.......KEFK", ".KFFHKKKKKKKHFFK", "..KHHHHHLLHHHHK.", ".KHHHHHLLHHHHHHK", "KHHHHHHHHHHGKGHK", "KHHhHHHHhHHHGHhK", "KHHHhSSSSHSSShHK", "KHHhSSSSSSSSSShK", "KHHhSSSSSSSSSShK", "KHHhSKSKSSSKSKhK", "KHHhSBSSSSSSSBK.", ".KHHhSSmmmfSSK..", "..KHYYYYYYYYKTT.", "..KYPDPPPPPDYKtT", "..KPPDPPYPPDPKtT", "....KdK..KdK.KT.", "....KddK.KddK..."], "walk1": ["..KK.........KK.", ".KFEK.......KEFK", ".KFFHKKKKKKKHFFK", "..KHHHHHLLHHHHK.", ".KHHHHHLLHHHHHHK", "KHHHHHHHHHHGKGHK", "KHHhHHHHhHHHGHhK", "KHHHhSSSSHSSShHK", "KHHhSSSSSSSSSShK", "KHHhSSiSSSSSiShK", "KHHhSSiSSSSSiShK", "KHHhSBSSSSSSSBK.", ".KHHhSSSmfSSSK..", "..KHYYYYYYYYKTT.", "..KYPDPPPPPDYKtT", "..KPPDPPYPPDPKtT", "...KdK...KdK.KT.", "..KddK....KddK.."], "walk2": ["..KK.........KK.", ".KFEK.......KEFK", ".KFFHKKKKKKKHFFK", "..KHHHHHLLHHHHK.", ".KHHHHHLLHHHHHHK", "KHHHHHHHHHHGKGHK", "KHHhHHHHhHHHGHhK", "KHHHhSSSSHSSShHK", "KHHhSSSSSSSSSShK", "KHHhSSiSSSSSiShK", "KHHhSSiSSSSSiShK", "KHHhSBSSSSSSSBK.", ".KHHhSSSmfSSSK..", "..KHYYYYYYYYK.TT", "..KYPDPPPPPDYKtT", "..KPPDPPYPPDPKtT", ".....KdKKdK..KT.", ".....KddKddK...."], "wow": ["..KK.........KK.", ".KFEK.......KEFK", ".KFFHKKKKKKKHFFK", "..KHHHHHLLHHHHK.", ".KHHHHHLLHHHHHHK", "KHHHHHHHHHHGKGHK", "KHHhHHHHhHHHGHhK", "KHHHhSSSSHSSShHK", "KHHhSSSSSSSSSShK", "KHHhSSiSSSSSiShK", "KHHhSiiSSSSiiShK", "KHHhSBSSSSSSSBK.", ".KHHhSSSmmSSSK..", "..KHYYYYYYYYKTT.", "..KYPDPPPPPDYKtT", "..KPPDPPYPPDPKtT", "....KdK..KdK.KT.", "....KddK.KddK..."]}};

// ---------- 카를리&엘리 공방 시그니처 · WebGL 장면 ----------
// mdSigGL(host,{q,bad,onCue}) → {renderAt(t), play(k), stop(), dur}
const mdSigGL=function(host,opt){
 opt=opt||{};const MD=opt.meltdown!==false,tr=opt.tr||window.mdTr||(x=>x);const G=window.MDGL,T3=G.THREE,q=opt.q||1;
 const KC='#e8364f',EC='#ffc446';
 // ── 렌더러
 const R=new T3.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
 const HI=!!opt.hi&&q>=1,BUDGET=q<1?1.0e6:HI?3.2e6:2.0e6;let DPR=1,fs=1;
 R.shadowMap.enabled=true;R.shadowMap.type=T3.PCFShadowMap;R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true;
 R.toneMapping=T3.ACESFilmicToneMapping;R.toneMappingExposure=.92;R.outputColorSpace=T3.SRGBColorSpace;
 R.domElement.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';host.appendChild(R.domElement);
 const S=new T3.Scene();S.background=new T3.Color(0x050302);
 const cam=new T3.PerspectiveCamera(34,1,1,600);
 const pm=new T3.PMREMGenerator(R);S.environment=pm.fromScene(new G.RoomEnvironment(),.04).texture;S.environmentIntensity=.16;
 // ── 캔버스 텍스처 도구
 const CVS=[],cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);CVS.push(c);return c};
 const tex=(c,srgb=true)=>{const t=new T3.CanvasTexture(c);if(srgb)t.colorSpace=T3.SRGBColorSpace;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());return t};
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 // 나뭇결: 판자 + 결 + 옹이
 const woodC=cv(2048,1024,(g,w,h)=>{const pw=256;for(let p=0;p<w/pw;p++){const hue=24+rnd()*6,l=46+rnd()*10;g.fillStyle=`hsl(${hue},55%,${l}%)`;g.fillRect(p*pw,0,pw,h);
   for(let i=0;i<70;i++){const x0=p*pw+rnd()*pw,amp=2+rnd()*6,fr=.004+rnd()*.01,ph=rnd()*6;g.strokeStyle=`hsla(${hue-4},60%,${l-14-rnd()*12}%,${.10+rnd()*.25})`;g.lineWidth=.6+rnd()*2.2;g.beginPath();
    for(let y=0;y<=h;y+=8){const x=x0+Math.sin(y*fr+ph)*amp+Math.sin(y*.031+ph*2)*1.2;y?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
   if(rnd()<.55){const kx=p*pw+40+rnd()*(pw-80),ky=rnd()*h;for(let r=26;r>2;r-=3){g.strokeStyle=`hsla(${hue-6},55%,${l-20}%,.35)`;g.lineWidth=1.4;g.beginPath();g.ellipse(kx,ky,r*.55,r*1.6,0,0,6.283);g.stroke()}}
   g.fillStyle='rgba(30,12,4,.55)';g.fillRect(p*pw,0,3,h);g.fillStyle='rgba(255,230,190,.10)';g.fillRect(p*pw+3,0,2,h)}
  for(let i=0;i<2600;i++){g.fillStyle=`rgba(${rnd()<.5?0:255},${rnd()<.5?0:200},0,.05)`;g.fillRect(rnd()*w,rnd()*h,2,3+rnd()*8)}});
 function nmap(src,w,h,str){const c=cv(w,h,g=>g.drawImage(src,0,0,w,h)),g=c.getContext('2d'),id=g.getImageData(0,0,w,h),d=id.data,L=new Float32Array(w*h);for(let i=0;i<w*h;i++)L[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;
  const o=g.createImageData(w,h),od=o.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const xl=(x-1+w)%w,xr=(x+1)%w,yu=(y-1+h)%h,yd=(y+1)%h,dx=(L[y*w+xr]-L[y*w+xl])*str,dy=(L[yd*w+x]-L[yu*w+x])*str,l=Math.hypot(dx,dy,1),i=(y*w+x)*4;od[i]=(-dx/l*.5+.5)*255;od[i+1]=(dy/l*.5+.5)*255;od[i+2]=(1/l*.5+.5)*255;od[i+3]=255}g.putImageData(o,0,0);const t=tex(c,false);t.wrapS=t.wrapT=T3.RepeatWrapping;return t}
 const woodT=tex(woodC),woodN=nmap(woodC,q<1?768:1024,q<1?384:512,1.6);woodT.wrapS=woodT.wrapT=T3.RepeatWrapping;
 const woodRough=tex(cv(512,512,(g,w,h)=>{g.fillStyle='#b0b0b0';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(${rnd()<.5?255:60},${0},${0},.0)`;}
   for(let i=0;i<400;i++){const v=120+rnd()*120|0;g.strokeStyle=`rgb(${v},${v},${v})`;g.globalAlpha=.25;g.lineWidth=1+rnd()*3;const x=rnd()*w;g.beginPath();g.moveTo(x,0);g.lineTo(x+(rnd()-.5)*10,h);g.stroke()}}),false);
 woodRough.wrapS=woodRough.wrapT=T3.RepeatWrapping;
 // 종이: 섬유 + 줄 + 여백선
 const paperC=cv(1400,1000,(g,w,h)=>{g.fillStyle='#fbf7ee';g.fillRect(0,0,w,h);const id=g.getImageData(0,0,w,h),d=id.data;for(let i=0;i<d.length;i+=4){const n=(rnd()-.5)*10;d[i]+=n;d[i+1]+=n;d[i+2]+=n-1}g.putImageData(id,0,0);
   for(let i=0;i<500;i++){g.strokeStyle=`rgba(150,130,100,${.03+rnd()*.05})`;g.lineWidth=.6;const x=rnd()*w,y=rnd()*h,a=rnd()*6.28,l=4+rnd()*14;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a+1)*l*.5,y+Math.sin(a+1)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
   g.strokeStyle='rgba(90,150,220,.22)';g.lineWidth=2;for(let y=110;y<h-30;y+=40){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
   g.strokeStyle='rgba(255,90,110,.35)';g.lineWidth=2.5;g.beginPath();g.moveTo(90,0);g.lineTo(90,h);g.stroke();
   g.strokeStyle='rgba(120,100,70,.10)';g.lineWidth=3;g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.stroke()});
 // 낙관(도장 자국): 테두리 + 두 캐릭터 + 문구, 잉크가 군데군데 빠짐
 function sprite(g,SP,fr,x0,y0,s,col,mode){const Rw=SP.fr[fr]||SP.fr.stand;for(let y=0;y<SP.h;y++)for(let x=0;x<SP.w;x++){const v=SP.lv[Rw[y][x]];if(v==null)continue;const a=mode==='ink'?(v<.35?1:v<.8?.55:v<.97?.2:0):1;if(!a)continue;g.globalAlpha=a;g.fillStyle=col;g.fillRect(x0+x*s,y0+y*s,s+.5,s+.5)}g.globalAlpha=1}
 function sealDraw(g,w,h,mono,noCh){const c=mono||KC;g.clearRect(0,0,w,h);g.strokeStyle=c;g.lineJoin='round';
  const rr=(x,y,ww,hh,r)=>{g.beginPath();g.roundRect(x,y,ww,hh,r)};
  g.lineWidth=24;rr(26,26,w-52,h-52,70);g.stroke();g.lineWidth=7;rr(62,62,w-124,h-124,46);g.stroke();
  if(!noCh){sprite(g,KAR,'happy',w/2-250,92,13,c,'ink');sprite(g,ELLI,'wink',w/2+42,92,13,c,'ink')}
  g.fillStyle=c;g.font='bold 64px sans-serif';g.textAlign='center';g.fillText('♥',w/2,250);
  g.font='900 132px "Arial Rounded MT Bold","Baloo 2","Trebuchet MS",sans-serif';g.textBaseline='alphabetic';
  const a='Karly ',b='&',e=' Elli',wa=g.measureText(a).width,wb=g.measureText(b).width,we=g.measureText(e).width,x0=w/2-(wa+wb+we)/2;g.textAlign='left';
  g.fillStyle=c;g.fillText(a,x0,474);g.fillStyle=mono?c:EC;g.fillText(b,x0+wa,474);g.fillStyle=c;g.fillText(e,x0+wa+wb,474);
  g.font='bold 54px "Trebuchet MS",sans-serif';g.textAlign='center';if('letterSpacing' in g)g.letterSpacing='26px';g.fillText('WORKSHOP',w/2+13,552);if('letterSpacing' in g)g.letterSpacing='0px'}
 const sealMk=noCh=>cv(1024,640,(g,w,h)=>{seed=99;sealDraw(g,w,h,null,noCh);g.globalCompositeOperation='destination-out';
   for(let i=0;i<5000;i++){g.fillStyle=`rgba(0,0,0,${.2+rnd()*.6})`;const s=.8+rnd()*2.6;g.fillRect(rnd()*w,rnd()*h,s,s)}
   for(let i=0;i<60;i++){const gr=g.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');g.save();g.translate(rnd()*w,rnd()*h);g.scale(14+rnd()*40,8+rnd()*20);g.fillStyle=gr;g.beginPath();g.arc(0,0,1,0,6.283);g.fill();g.restore()}
   g.globalCompositeOperation='source-over';
   for(let i=0;i<40;i++){g.fillStyle=KC;g.globalAlpha=.6+rnd()*.4;const a=rnd()*6.28,r=.52+rnd()*.12;g.beginPath();g.arc(w/2+Math.cos(a)*w*r,h/2+Math.sin(a)*h*r,1+rnd()*5,0,6.283);g.fill()}g.globalAlpha=1});
 const sealT=tex(sealMk(0)),sealT2=opt.bad?tex(sealMk(1)):null;
 // 도장 고무면: 좌우 반전된 양각
 const rubC=cv(1024,640,(g,w,h)=>{g.fillStyle='#b8304a';g.fillRect(0,0,w,h);g.save();g.translate(w,0);g.scale(-1,1);sealDraw(g,w,h,'#e8364f');g.restore();g.fillStyle='rgba(120,10,30,.25)';for(let i=0;i<300;i++)g.fillRect(rnd()*w,rnd()*h,2+rnd()*6,2+rnd()*6)});
 const rubT=tex(rubC);
 // ── 재질
 const M=(o)=>new T3.MeshPhysicalMaterial(o);
 const mDesk=new T3.MeshStandardMaterial({map:woodT,roughnessMap:woodRough,roughness:.62,metalness:0,normalMap:woodN,normalScale:new T3.Vector2(.45,.45)});
 woodT.repeat.set(3.6,2.4);woodN.repeat.copy(woodT.repeat);woodRough.repeat.set(4,4);
 const fibC=cv(256,256,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<1400;i++){const v=rnd()<.5?60:200;g.strokeStyle=`rgba(${v},${v},${v},.35)`;g.lineWidth=.6+rnd();const x=rnd()*w,y=rnd()*h,a=rnd()*6.28,l=3+rnd()*12;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}}),paperN=nmap(fibC,256,256,2.2);paperN.repeat.set(5,4);
 const mPaper=new T3.MeshStandardMaterial({normalMap:paperN,normalScale:new T3.Vector2(.5,.5),map:tex(paperC),color:0xd9d2c4,roughness:.92,side:T3.DoubleSide});
 // ── 책상
 const desk=new T3.Mesh(new T3.PlaneGeometry(420,230),mDesk);desk.rotation.x=-Math.PI/2;desk.position.z=45;desk.receiveShadow=true;S.add(desk);
 // ── 조명: 작업등(스포트라이트) + 아주 약한 보조광
 const hemi=new T3.HemisphereLight(0x6b5848,0x120a06,.0);S.add(hemi);
 const lamp=new T3.SpotLight(0xffd29a,0,0,.6,.8,0);lamp.position.set(-40,62,-34);lamp.target.position.set(3,0,2);S.add(lamp,lamp.target);
 lamp.castShadow=true;const SM=q<1?1024:HI?4096:2048;lamp.shadow.mapSize.set(SM,SM);lamp.shadow.bias=-.0004;lamp.shadow.radius=q<1?2.2:3.2;lamp.shadow.focus=1.25;lamp.shadow.normalBias=.03;lamp.shadow.camera.near=40;lamp.shadow.camera.far=220;
 const rim=new T3.DirectionalLight(0x8fb4ff,0);rim.position.set(30,70,-120);S.add(rim);
 // 작업등 갓 (화면 왼쪽 위 가장자리에 살짝 걸림)
 const lampG=new T3.Group();S.add(lampG);
 const mMetal=M({color:0x2c3a3a,metalness:.8,roughness:.32,clearcoat:.6});
 const mShade=M({color:0x1f6b62,metalness:.45,roughness:.3,clearcoat:1,side:T3.DoubleSide}),mIn=new T3.MeshStandardMaterial({color:0xfff1d6,emissive:0xffb060,emissiveIntensity:0,side:T3.BackSide});
 const shade=new T3.Mesh(new T3.CylinderGeometry(3.6,10,12,48,1,true),mShade),shIn=new T3.Mesh(new T3.CylinderGeometry(3.5,9.9,11.9,48,1,true),mIn),cap=new T3.Mesh(new T3.SphereGeometry(3.6,24,12,0,6.283,0,1.6),mShade);
 const bulbM=new T3.MeshStandardMaterial({color:0xffe2b0,emissive:0xffc070,emissiveIntensity:0});const bulb=new T3.Mesh(new T3.SphereGeometry(3,24,16),bulbM);
 cap.position.y=6;bulb.position.set(0,-3.5,0);const head=new T3.Group();head.add(shade,shIn,cap,bulb);head.position.copy(lamp.position);head.lookAt(lamp.target.position);head.rotateX(-Math.PI/2);lampG.add(head);
 head.updateMatrixWorld(true);const bulbW=bulb.getWorldPosition(new T3.Vector3());lamp.position.copy(bulbW);
 // 스탠드: 받침 → 아래 팔 → 관절 → 위 팔 → 갓
 const rod=(a,b,r,m)=>{const d=new T3.Vector3().subVectors(b,a),L_=d.length(),o=new T3.Mesh(new T3.CylinderGeometry(r,r,L_,16),m);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new T3.Vector3(0,1,0),d.normalize());lampG.add(o);return o};
 const pB=new T3.Vector3(-72,1.4,-30),pE=new T3.Vector3(-76,38,-42),pH=head.position.clone().add(new T3.Vector3(0,4,0)).sub(new T3.Vector3().subVectors(lamp.target.position,head.position).setY(0).normalize().multiplyScalar(5));
 const baseL=new T3.Mesh(new T3.CylinderGeometry(7.5,8.5,2.8,48),mMetal);baseL.position.set(pB.x,1.4,pB.z);lampG.add(baseL);
 rod(pB,pE,.9,mMetal);rod(pE,pH,.8,mMetal);rod(pH,head.position,.7,mMetal);[pB,pE,pH].forEach(p=>{const j=new T3.Mesh(new T3.SphereGeometry(1.6,20,12),mMetal);j.position.copy(p);lampG.add(j)});
 lampG.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});
 const halo=new T3.Sprite(new T3.SpriteMaterial({map:null,color:0xffc070,transparent:true,blending:T3.AdditiveBlending,depthWrite:false,opacity:0}));halo.position.copy(lamp.position);halo.scale.set(16,16,1);S.add(halo);
 // 빛줄기: 전구에서 책상으로 퍼지는 원뿔, 가운데가 진하고 아래로 갈수록 옅음
 const shaftL=lamp.position.distanceTo(lamp.target.position),shaftR=shaftL*Math.tan(.6)*.95;
 const shaftM=new T3.ShaderMaterial({transparent:true,depthWrite:false,blending:T3.AdditiveBlending,side:T3.DoubleSide,uniforms:{uI:{value:0},uT:{value:0}},
  vertexShader:'varying vec2 vUv;varying vec3 vN,vV;varying float vY;void main(){vUv=uv;vY=(modelMatrix*vec4(position,1.)).y;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform float uI,uT;varying vec2 vUv;varying vec3 vN,vV;varying float vY;void main(){if(vY<.5)discard;float f=pow(abs(dot(vN,vV)),2.2);float a=uI*f*pow(vUv.y,1.4)*(.35+.65*smoothstep(0.,.25,vUv.y))*(.9+.1*sin(vUv.x*40.+uT))*smoothstep(.5,14.,vY);gl_FragColor=vec4(vec3(1.,.82,.58)*max(a,0.)*.16,1.);}'});
 const shaft=new T3.Mesh(new T3.ConeGeometry(shaftR,shaftL,48,1,true),shaftM);{const d=new T3.Vector3().subVectors(lamp.position,lamp.target.position);shaft.position.copy(lamp.target.position).addScaledVector(d,.5);shaft.quaternion.setFromUnitVectors(new T3.Vector3(0,1,0),d.normalize())}shaft.renderOrder=5;S.add(shaft);
 // ── 소품
 const props=new T3.Group();S.add(props);
 const sh=o=>{o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});return o};
 function lathe(pts,mat,seg=48){return new T3.Mesh(new T3.LatheGeometry(pts.map(p=>new T3.Vector2(p[0],p[1])),seg),mat)}
 // 연필꽂이 (민트 도자기) + 연필들
 const cup=new T3.Group();cup.add(lathe([[0,0],[5.6,0],[6,.4],[6.1,11],[6.4,11.5],[5.7,11.5],[5.5,1.2],[0,1.2]],M({color:0x2fb7b0,roughness:.25,clearcoat:1,clearcoatRoughness:.1,side:T3.DoubleSide})));
 const pc=[0xff6b8a,0xffc446,0x6bd36b,0x5aa8ff,0xb48cff,0xff8f4d];
 pc.forEach((c,i)=>{const p=new T3.Group(),L=17+rnd()*5;const body=new T3.Mesh(new T3.CylinderGeometry(.42,.42,L,6),M({color:c,roughness:.45,clearcoat:.5}));body.position.y=L/2;
  const cone=new T3.Mesh(new T3.ConeGeometry(.42,1.6,6),new T3.MeshStandardMaterial({color:0xe9c99a,roughness:.8}));cone.position.y=L+.8;const tip=new T3.Mesh(new T3.ConeGeometry(.14,.55,6),new T3.MeshStandardMaterial({color:0x333333,roughness:.4}));tip.position.y=L+1.45;
  p.add(body,cone,tip);const a=i/pc.length*6.283;p.position.set(Math.cos(a)*2.3,1,Math.sin(a)*2.3);p.rotation.set(Math.sin(a)*.18,0,-Math.cos(a)*.18);cup.add(p)});
 cup.position.set(-40,0,-24);props.add(sh(cup));
 // 머그 (분홍) + 커피 + 하트
 const mugC=cv(512,256,(g,w,h)=>{g.fillStyle='#f4a3b8';g.fillRect(0,0,w,h);g.fillStyle='#fff3f6';g.font='bold 120px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('♥',0,h*.52);g.fillText('♥',w,h*.52)});
 const mug=new T3.Group();const mugM=M({color:0xf4a3b8,roughness:.3,clearcoat:1,clearcoatRoughness:.12,side:T3.DoubleSide});
 mug.add(lathe([[0,0],[4.8,0],[5.2,.5],[5.2,10],[5.5,10.4],[4.8,10.4],[4.6,1],[0,1]],mugM));
 {const sk=new T3.Mesh(new T3.CylinderGeometry(5.22,5.22,9.4,48,1,true),M({map:tex(mugC),roughness:.3,clearcoat:1,clearcoatRoughness:.12}));sk.position.y=5.2;mug.add(sk)}
 const coffee=new T3.Mesh(new T3.CircleGeometry(4.7,40),M({color:0x2a1408,roughness:.08,clearcoat:1}));coffee.rotation.x=-Math.PI/2;coffee.position.y=8.6;mug.add(coffee);
 const handle=new T3.Mesh(new T3.TorusGeometry(2.8,.75,16,32,Math.PI),M({color:0xf4a3b8,roughness:.3,clearcoat:1}));handle.rotation.z=-Math.PI/2;handle.position.set(5.2,5.2,0);mug.add(handle);
 mug.position.set(38,0,-22);mug.rotation.y=-.56;props.add(sh(mug));
 // 누운 연필
 const pen=new T3.Group();{const L=19;const b=new T3.Mesh(new T3.CylinderGeometry(.45,.45,L,6),M({color:0xffc935,roughness:.4,clearcoat:.6}));const er=new T3.Mesh(new T3.CylinderGeometry(.45,.45,1.4,16),new T3.MeshStandardMaterial({color:0xff8fa6,roughness:.85}));er.position.y=L/2+1.6;
  const fe=new T3.Mesh(new T3.CylinderGeometry(.48,.48,1,16),M({color:0xcfd6d6,metalness:1,roughness:.25}));fe.position.y=L/2+.5;const cn=new T3.Mesh(new T3.ConeGeometry(.45,1.8,6),new T3.MeshStandardMaterial({color:0xe9c99a,roughness:.8}));cn.position.y=-L/2-.9;cn.rotation.x=Math.PI;
  const tp=new T3.Mesh(new T3.ConeGeometry(.15,.6,6),new T3.MeshStandardMaterial({color:0x333333}));tp.position.y=-L/2-1.6;tp.rotation.x=Math.PI;pen.add(b,er,fe,cn,tp)}
 pen.rotation.set(0,0,Math.PI/2);const penW=new T3.Group();penW.add(pen);penW.position.set(-36,.45,24);penW.rotation.y=.42;props.add(sh(penW));
 // 포스트잇 두 장
 const noteC=cv(256,256,(g,w,h)=>{g.fillStyle='#ffe45c';g.fillRect(0,0,w,h);g.strokeStyle='rgba(255,93,122,.8)';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(40,90);g.bezierCurveTo(90,40,140,140,210,80);g.stroke();g.strokeStyle='rgba(60,60,60,.55)';g.lineWidth=5;[140,175,205].forEach(y=>{g.beginPath();g.moveTo(40,y);g.lineTo(40+rnd()*150,y);g.stroke()})});
 [[40,20,.25,0],[43,23,.1,.08]].forEach(([x,z,r,y],i)=>{const n=new T3.Mesh(new T3.BoxGeometry(11,.08,11),[0,0,new T3.MeshStandardMaterial({map:i?tex(noteC):null,color:i?0xffffff:0xffd63a,roughness:.85}),0,0,0].map(m=>m||new T3.MeshStandardMaterial({color:0xf2cf3a,roughness:.85})));n.position.set(x,.04+i*.09,z);n.rotation.y=r;props.add(sh(n))});
 // 클립 (금속 선)
 {const pts=[[0,0],[0,5],[1.6,5],[1.6,-.8],[-.9,-.8],[-.9,4.2],[.8,4.2],[.8,1]].map(p=>new T3.Vector3(p[0],0,p[1]));const cur=new T3.CatmullRomCurve3(pts,false,'catmullrom',.15);
  const clip=new T3.Mesh(new T3.TubeGeometry(cur,80,.12,8),M({color:0xd8dee0,metalness:1,roughness:.2}));clip.position.set(-18,.13,27);clip.rotation.y=-.6;props.add(sh(clip))}
 // 지우개
 {const e=new T3.Group();const wb=new T3.Mesh(new G.RoundedBoxGeometry(6,1.6,2.6,3,.35),new T3.MeshStandardMaterial({color:0xf5f2ec,roughness:.9}));const sl=new T3.Mesh(new T3.BoxGeometry(3.6,1.7,2.7),M({color:0x3f7be0,roughness:.5,clearcoat:.4}));sl.position.x=.9;e.add(wb,sl);e.position.set(-6,.8,30);e.rotation.y=.2;props.add(sh(e))}
 const blobT=tex(cv(128,128,(g)=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.45,'rgba(0,0,0,.6)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,128,128)}));
 const blob=(x,z,w,d,op,ry)=>{const m=new T3.Mesh(new T3.PlaneGeometry(w,d),new T3.MeshBasicMaterial({map:blobT,transparent:true,opacity:op,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));m.rotation.set(-Math.PI/2,0,ry||0);m.position.set(x,.02,z);S.add(m);return m};
 blob(-40,-24,17,17,.7);blob(38,-22,15,15,.7);blob(-36,24,25,3.2,.55,.42);blob(-6,30,9,5,.6,.2);blob(-72,-30,22,22,.75);blob(-20,-36,15,15,.65);blob(-48,14,24,28,.4,.35);blob(41.5,21.5,14,14,.25,.2);
 const stBlob=blob(0,0,1,1,0),chBlobs=[];
 // 다육이 화분
 {const pot=new T3.Group();pot.add(lathe([[0,0],[3.6,0],[4.6,5.4],[5,5.6],[5,6.4],[4.3,6.4],[3.9,1],[0,1]],M({color:0xd9764a,roughness:.75})));
  const soil=new T3.Mesh(new T3.CircleGeometry(4.3,32),new T3.MeshStandardMaterial({color:0x3b2617,roughness:1}));soil.rotation.x=-Math.PI/2;soil.position.y=5.6;pot.add(soil);
  const leafG=new T3.SphereGeometry(1,16,10);leafG.scale(1,.42,2.3);leafG.translate(0,0,2);
  [[8,0,.55,1],[7,.45,.85,.78],[5,.2,1.15,.55]].forEach(([n,off,tilt,sc],ly)=>{for(let i=0;i<n;i++){const lf=new T3.Mesh(leafG,M({color:new T3.Color().setHSL(.3+ly*.02,.45,.42+ly*.07),roughness:.45,clearcoat:.4}));
   const a=(i/n+off)*6.283;lf.position.y=6+ly*.7;lf.rotation.set(0,a,0,'YXZ');lf.rotateX(-tilt);lf.scale.setScalar(sc);pot.add(lf)}});
  pot.position.set(-20,0,-36);props.add(sh(pot))}
 // 공방 노트 (표지에 로고)
 {const coverC=cv(512,700,(g,w,h)=>{g.fillStyle='#c9a274';g.fillRect(0,0,w,h);for(let i=0;i<4000;i++){g.fillStyle=`rgba(${rnd()<.5?90:255},${rnd()<.5?60:230},40,.06)`;g.fillRect(rnd()*w,rnd()*h,2,2)}
   g.fillStyle='#fff8ec';g.beginPath();g.roundRect(60,180,w-120,250,24);g.fill();sprite(g,KAR,'happy',140,205,7,'#ff8fa6');sprite(g,ELLI,'wink',260,205,7,'#ffb83a');
   g.fillStyle='#e8364f';g.font='900 46px "Trebuchet MS",sans-serif';g.textAlign='center';g.fillText('Karly & Elli',w/2,380);g.fillStyle='#7a5a3a';g.font='bold 30px "Trebuchet MS",sans-serif';g.fillText('WORKSHOP NOTE',w/2,416);
   g.fillStyle='#3a2a1e';g.fillRect(w-70,0,16,h)});
  const pg_=new T3.MeshStandardMaterial({color:0xf6f0e2,roughness:.9}),cvM=new T3.MeshStandardMaterial({map:tex(coverC),roughness:.7});
  const nb=new T3.Mesh(new T3.BoxGeometry(16,1.3,22),[pg_,pg_,cvM,new T3.MeshStandardMaterial({color:0xc9a274}),pg_,pg_]);nb.position.set(-48,.65,14);nb.rotation.y=.35;props.add(sh(nb))}
 // 칼리·엘리 아크릴 키링
 {const acr=M({color:0xffffff,roughness:.05,clearcoat:1,clearcoatRoughness:.02,transparent:true,opacity:.22,depthWrite:false}),ringM=M({color:0xd8dee0,metalness:1,roughness:.2});
  [[KAR,'happy','#ff80a0',27,16,2.6],[ELLI,'wink','#ffc446',33,8,2.1]].forEach(([SP,fr,col,x,z,ry])=>{const k=new T3.Group();
   const pc_=cv(320,360,(g,w,h)=>{g.fillStyle='#fff';g.beginPath();g.roundRect(6,6,w-12,h-12,50);g.fill();g.imageSmoothingEnabled=false;const t_=cv(16,18,g2=>{const Rw=SP.fr[fr];const C=[...col.match(/\w\w/g)].map(x=>parseInt(x,16));for(let y=0;y<18;y++)for(let x=0;x<16;x++){const v=SP.lv[Rw[y][x]];if(v!=null){g2.fillStyle=`rgb(${C.map(a=>Math.round(Math.min(255,a*v+(255-a)*Math.max(0,v-.9)*4))).join(',')})`;g2.fillRect(x,y,1,1)}}});g.drawImage(t_,16,18,288,324)});const pt=tex(pc_);
   const body=new T3.Mesh(new G.RoundedBoxGeometry(5.2,.45,5.9,3,.6),acr);body.position.y=.25;
   const print=new T3.Mesh(new T3.PlaneGeometry(4.6,5.2),new T3.MeshStandardMaterial({map:pt,roughness:.6}));print.rotation.x=-Math.PI/2;print.position.y=.36;print.renderOrder=-1;
   const ring=new T3.Mesh(new T3.TorusGeometry(1.3,.16,10,32),ringM);ring.rotation.x=-Math.PI/2;ring.position.set(0,.2,-4.1);
   const ring2=new T3.Mesh(new T3.TorusGeometry(2.1,.18,10,40),ringM);ring2.rotation.x=-Math.PI/2;ring2.position.set(.8,.2,-7.2);
   k.add(body,print,ring,ring2);k.position.set(x,0,z);k.rotation.y=ry;props.add(sh(k));blob(x,z,8,8,.35)})}
 // ── 벽 · 코르크보드 · 밤 창문 (멜트다운 냉각탑)
 const WZ=-70,room=new T3.Group();S.add(room);
 const wallC=cv(512,512,(g,w,h)=>{g.fillStyle='#8a7a6a';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=rnd()<.5?60:200;g.fillStyle=`rgba(${v},${v-10},${v-20},.05)`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*3)}});
 const wallT=tex(wallC);wallT.wrapS=wallT.wrapT=T3.RepeatWrapping;wallT.repeat.set(5,2.4);
 const wall=new T3.Mesh(new T3.PlaneGeometry(420,190),new T3.MeshStandardMaterial({map:wallT,color:0xb0a090,roughness:.95,normalMap:nmap(wallC,256,256,1.2),normalScale:new T3.Vector2(.6,.6)}));wall.material.normalMap.repeat.copy(wallT.repeat);wall.position.set(0,95,WZ);wall.receiveShadow=true;room.add(wall);
 // 걸레받이
 {const sk=new T3.Mesh(new T3.BoxGeometry(420,4,1.2),new T3.MeshStandardMaterial({color:0x4a3526,roughness:.7}));sk.position.set(0,2,WZ+.6);room.add(sk)}
 // 코르크보드: 폴라로이드 · 포스트잇 · 노심 설계도 · 빨간 실
 const corkC=cv(1100,760,(g,w,h)=>{g.fillStyle='#b98a55';g.fillRect(0,0,w,h);for(let i=0;i<26000;i++){const v=rnd();g.fillStyle=v<.5?`rgba(90,55,25,${.15+rnd()*.25})`:`rgba(235,200,150,${.1+rnd()*.2})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*2)}
   const pins=[];const pin=(x,y,c)=>{pins.push([x,y]);g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(x+4,y+5,11,0,6.283);g.fill();g.fillStyle=c;g.beginPath();g.arc(x,y,11,0,6.283);g.fill();g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.arc(x-3,y-4,4,0,6.283);g.fill()};
   const card=(x,y,w_,h_,rot,draw)=>{g.save();g.translate(x,y);g.rotate(rot);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(-w_/2+8,-h_/2+10,w_,h_);draw(-w_/2,-h_/2,w_,h_);g.restore()};
   // 폴라로이드 두 장
   [[KAR,'happy','#ff8fa6','#3b2a4a',200,230,-.08],[ELLI,'wink','#ffb83a','#20374a',390,215,.07]].forEach(([SP,fr,col,bg,x,y,r])=>card(x,y,170,200,r,(x0,y0,w_,h_)=>{g.fillStyle='#f7f4ec';g.fillRect(x0,y0,w_,h_);g.fillStyle=bg;g.fillRect(x0+12,y0+12,w_-24,w_-24);sprite(g,SP,fr,x0+22,y0+18,8.2,col);g.fillStyle='#555';g.font='italic 20px "Segoe Print","Comic Sans MS",cursive';g.textAlign='center';g.fillText(SP===KAR?'Karly ♥':'Elli ♥',x0+w_/2,y0+h_-16)}));
   pin(200,140,'#e8364f');pin(390,122,'#3f7be0');
   // 노심 설계도 (청사진)
   // 멜트다운이 아닐 때: 로고 시안 메모
   const planCard=(x,y,w_,h_,rot)=>card(x,y,w_,h_,rot,(x0,y0,ww,hh)=>{g.fillStyle='#f3ead6';g.fillRect(x0,y0,ww,hh);g.strokeStyle='rgba(120,90,60,.25)';g.lineWidth=1;for(let i=40;i<hh;i+=24){g.beginPath();g.moveTo(x0+10,y0+i);g.lineTo(x0+ww-10,y0+i);g.stroke()}
    g.fillStyle='#4a3a2a';g.font='bold 24px "Comic Sans MS",cursive';g.textAlign='left';g.fillText('LOGO v3',x0+18,y0+34);g.strokeStyle='#e8364f';g.lineWidth=4;g.beginPath();g.roundRect(x0+40,y0+70,ww-80,150,26);g.stroke();
    sprite(g,KAR,'happy',x0+ww/2-110,y0+86,6,'#ff8fa6');sprite(g,ELLI,'wink',x0+ww/2+14,y0+86,6,'#ffb83a');g.fillStyle='#e8364f';g.font='900 30px "Trebuchet MS",sans-serif';g.textAlign='center';g.fillText('Karly & Elli',x0+ww/2,y0+214);
    g.fillStyle='#3f7be0';g.font='bold 22px "Comic Sans MS",cursive';g.fillText(tr('도장 쾅!'),x0+ww-80,y0+hh-22);g.strokeStyle='#3f7be0';g.lineWidth=3;g.beginPath();g.moveTo(x0+ww-150,y0+hh-40);g.quadraticCurveTo(x0+ww-200,y0+hh-80,x0+ww-170,y0+hh-90);g.stroke()});
   (MD?card:planCard)(760,300,380,300,.03,(x0,y0,w_,h_)=>{g.fillStyle='#1d4f8a';g.fillRect(x0,y0,w_,h_);g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=1;for(let i=0;i<w_;i+=19){g.beginPath();g.moveTo(x0+i,y0);g.lineTo(x0+i,y0+h_);g.stroke()}for(let i=0;i<h_;i+=19){g.beginPath();g.moveTo(x0,y0+i);g.lineTo(x0+w_,y0+i);g.stroke()}
    g.strokeStyle='rgba(230,245,255,.9)';g.lineWidth=2.5;const cx=x0+w_*.42,cy=y0+h_*.52;[110,84,58,20].forEach(r=>{g.beginPath();g.arc(cx,cy,r,0,6.283);g.stroke()});
    for(let i=0;i<16;i++){const a=i/16*6.283;g.beginPath();g.arc(cx+Math.cos(a)*84,cy+Math.sin(a)*84,9,0,6.283);g.stroke()}
    g.fillStyle='rgba(230,245,255,.95)';g.font='bold 22px monospace';g.textAlign='left';g.fillText('CORE-13 · REV.2',x0+16,y0+32);g.font='15px monospace';g.fillText('CONTROL ROD ARRAY',x0+w_-180,y0+h_-60);g.fillText('MAX 2800°C',x0+w_-180,y0+h_-38);
    g.strokeStyle='#ff5d7a';g.lineWidth=3;g.beginPath();g.arc(cx+84,cy-20,30,0,6.283);g.stroke();g.fillStyle='#ff5d7a';g.font='bold 20px "Comic Sans MS",cursive';g.fillText(tr('여기 조심!!'),cx+118,cy-50)});
   pin(640,170,'#ffc446');pin(880,180,'#6bd36b');
   // 포스트잇
   [[150,520,-.1,'#ffe45c','폰트 정하기'],[330,560,.12,'#ff9fb6','엘리 간식 ✓'],[560,600,-.05,'#9fe8c9','로고 쾅!']].forEach(([x,y,r,c,t_])=>card(x,y,150,140,r,(x0,y0,w_,h_)=>{g.fillStyle=c;g.fillRect(x0,y0,w_,h_);g.fillStyle='rgba(60,40,40,.85)';g.font='bold 24px "Comic Sans MS",cursive';g.textAlign='center';g.fillText(tr(t_),x0+w_/2,y0+h_/2+8)}));
   pin(150,462,'#3f7be0');pin(330,500,'#e8364f');pin(560,542,'#ffc446');
   // 빨간 실
   g.strokeStyle='rgba(200,20,40,.85)';g.lineWidth=3;g.beginPath();g.moveTo(200,140);g.quadraticCurveTo(300,200,390,122);g.quadraticCurveTo(520,180,640,170);g.quadraticCurveTo(620,380,560,542);g.stroke();
   pins.forEach(([x,y])=>{g.fillStyle='rgba(0,0,0,0)'});
   // 나무 틀
   g.strokeStyle='#5a3a22';g.lineWidth=34;g.strokeRect(17,17,w-34,h-34);g.strokeStyle='rgba(255,220,170,.15)';g.lineWidth=3;g.strokeRect(4,4,w-8,h-8)});
 const cork=new T3.Mesh(new T3.BoxGeometry(66,45.6,1.6),[0,0,0,0,1,0].map(i=>i?new T3.MeshStandardMaterial({map:tex(corkC),roughness:.9}):new T3.MeshStandardMaterial({color:0x5a3a22,roughness:.8})));cork.position.set(-58,52,WZ+.9);cork.receiveShadow=true;room.add(cork);
 // 창문: 타이틀의 그 도시 — 비 오는 밤, 젖어 번진 창문 불빛, 멀리 냉각탑 쪽에서 은은한 초록 노심 빛
 const nightC=cv(800,900,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#05070d');gr.addColorStop(.55,'#0c121c');gr.addColorStop(1,'#1a1c22');g.fillStyle=gr;g.fillRect(0,0,w,h);
   // 낮게 깔린 비구름
   for(let i=0;i<70;i++){g.fillStyle=`rgba(${60+rnd()*30},${70+rnd()*30},${85+rnd()*30},${.04+rnd()*.06})`;g.beginPath();g.ellipse(rnd()*w,rnd()*h*.5,60+rnd()*160,18+rnd()*40,0,0,6.283);g.fill()}
   // 지평선: 도시 불빛이 구름에 비친 빛 + 노심 쪽 초록빛
   {const hz=g.createLinearGradient(0,h*.4,0,h*.76);hz.addColorStop(0,'rgba(90,110,120,0)');hz.addColorStop(.7,'rgba(150,140,120,.22)');hz.addColorStop(1,'rgba(210,170,120,.4)');g.fillStyle=hz;g.fillRect(0,h*.4,w,h*.36)}
   if(MD){const rg=g.createRadialGradient(w*.38,h*.68,10,w*.38,h*.68,w*.42);rg.addColorStop(0,'rgba(110,255,160,.30)');rg.addColorStop(.5,'rgba(80,220,140,.10)');rg.addColorStop(1,'rgba(60,200,120,0)');g.fillStyle=rg;g.fillRect(0,h*.3,w,h*.6)}
   // 냉각탑 (쌍곡선 실루엣) + 수증기(초록빛을 받음)
   const tw=(cx,base,hh,ww)=>{g.fillStyle='#05080c';g.beginPath();g.moveTo(cx-ww,base);g.quadraticCurveTo(cx-ww*.55,base-hh*.6,cx-ww*.72,base-hh);g.lineTo(cx+ww*.72,base-hh);g.quadraticCurveTo(cx+ww*.55,base-hh*.6,cx+ww,base);g.fill();
    for(let i=0;i<30;i++){g.fillStyle=`rgba(${150+rnd()*40},${200+rnd()*40},${180+rnd()*30},${.04+rnd()*.06})`;g.beginPath();g.arc(cx+(rnd()-.3)*ww*1.6,base-hh-20-rnd()*140,20+rnd()*40,0,6.283);g.fill()}
    g.fillStyle='rgba(140,255,170,.2)';g.fillRect(cx-ww*.72,base-hh,ww*1.44,3)};
   if(MD){tw(w*.30,h*.74,210,80);tw(w*.52,h*.74,150,58)}
   // 건물: 뒷줄은 흐리게, 앞줄은 창문 격자(따뜻한 불 · 형광등 · 빈 창이 섞임)
   const bld=(n,base,hmin,hmax,col,wa)=>{for(let k=0;k<n;k++){const bw=50+rnd()*110,bh=hmin+rnd()*(hmax-hmin),x=rnd()*w-20;g.fillStyle=col;g.fillRect(x,base-bh,bw,bh+400);
     for(let yy=base-bh+10;yy<h;yy+=14)for(let xx=x+7;xx<x+bw-8;xx+=12){const r=rnd();if(r<.45)continue;const cc=r<.8?[255,205,140]:r<.93?[200,235,255]:[150,255,180];g.fillStyle=`rgba(${cc},${(wa*(.35+rnd()*.65)).toFixed(2)})`;g.fillRect(xx,yy,6,8)}}};
   bld(16,h*.77,40,150,'#080b12',.35);bld(10,h*.86,90,260,'#06080d',.8);
   // 네온 몇 개
   for(let i=0;i<5;i++){const x=rnd()*w,y=h*.62+rnd()*h*.22,c=[[255,90,140],[90,220,255],[120,255,160]][rnd()*3|0],gr2=g.createRadialGradient(x,y,0,x,y,40);gr2.addColorStop(0,`rgba(${c},.5)`);gr2.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr2;g.fillRect(x-40,y-40,80,80);g.fillStyle=`rgba(${c},.9)`;g.fillRect(x-14,y-3,28,6)}
   // 비에 젖어 번진 듯 흐리게 한 번 더 덮기
   g.fillStyle='rgba(20,26,34,.18)';g.fillRect(0,0,w,h)});
 const WX=8,WY=53,WW=40,WH=46;
 // 젖은 유리: 창밖은 김이 서려 뿌옇고, 물방울 속만 맑게 비치며 거꾸로 굴절됨. 큰 방울은 멈칫거리며 흘러내리고 지나간 자리엔 맑은 길과 잔방울이 남음
 const blurC=(()=>{const a=document.createElement('canvas');a.width=72;a.height=81;const ga=a.getContext('2d');ga.imageSmoothingQuality='high';ga.drawImage(nightC,0,0,72,81);
  const b=document.createElement('canvas');b.width=100;b.height=112;const gb=b.getContext('2d');gb.imageSmoothingQuality='high';gb.drawImage(a,0,0,100,112);
  const c=cv(200,225,(g,w,h)=>{g.imageSmoothingQuality='high';g.drawImage(b,0,0,w,h);g.fillStyle='rgba(120,140,160,.07)';g.fillRect(0,0,w,h)});a.width=b.width=0;return c})();
 const glassM=new T3.ShaderMaterial({uniforms:{tS:{value:tex(nightC)},tB:{value:tex(blurC)},uT:{value:0},uC:{value:new T3.Color(0xc0c8dc)},uA:{value:WW/WH}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D tS,tB;uniform float uT,uA;uniform vec3 uC;varying vec2 vUv;
vec3 h3(float p){vec3 q=fract(vec3(p)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
// 붙어 있는 잔방울: 칸마다 하나, 생겼다가 천천히 마름
vec3 beads(vec2 p,float sc,float t,float dens){p*=sc;vec2 id=floor(p),f=fract(p)-.5;vec3 n=h3(id.x*71.3+id.y*113.7+sc);
 vec2 c=(n.xy-.5)*.55;float life=fract(t*.035+n.x*7.31);float r=(.1+.27*n.z*n.z)*smoothstep(0.,.08,life)*smoothstep(1.,.75,life)*step(dens,n.y);
 vec2 d=f-c;d.y*=1.12;float l=length(d);float m=r>1e-3?smoothstep(r,r*.45,l):0.;return vec3(d/max(r,1e-3)*m,m);}
float wob(float y,vec3 n,float cw){return (n.z-.5)*cw*.45+cw*.09*sin(y*23.+n.x*6.)+cw*.05*sin(y*61.+n.y*4.);}
// 흘러내리는 방울: 기둥마다 하나, 멈칫멈칫 내려가며 꼬리에 맑은 길과 잔방울을 남김
vec3 slide(vec2 p,float t,float nc,float sd){float cw=uA/nc;float col=floor(p.x/cw);vec3 n=h3(col*17.13+sd);
 float lx=p.x-(col+.5)*cw;float sp=.045+.08*n.x;float tt=t*sp+n.y*3.;
 float s=floor(tt*3.)+pow(fract(tt*3.),3.);float hy=1.15-fract(s/3.+n.z)*1.45;
 float R=cw*(.2+.12*n.x);vec2 dv=vec2(lx-wob(hy,n,cw),p.y-hy);dv.y*=dv.y>0.?.62:1.15;float l=length(dv);float m=smoothstep(R,R*.42,l);
 float above=p.y-hy;float tl=.22+.25*n.y;float tx=abs(lx-wob(p.y,n,cw));
 float trail=smoothstep(R*.75,R*.25,tx)*smoothstep(tl,0.,above)*step(0.,above);
 float ty=fract(above*34.+n.x)-.5;float tr=R*.32*smoothstep(tl,0.,above)*step(.3,h3(floor(above*34.+n.x)+col).x);
 vec2 td=vec2(lx-wob(p.y,n,cw),ty/34.);float tm=tr>1e-4?smoothstep(tr,tr*.4,length(td))*step(0.,above):0.;
 vec2 nr=dv/max(R,1e-3)*m+td/max(tr,1e-4)*tm*.6;return vec3(nr,max(max(m,tm),trail*.55));}
void main(){vec2 p=vec2(vUv.x*uA,vUv.y);float t=uT;
 vec3 s1=slide(p,t,7.,3.),s2=slide(p+vec2(.11,0.),t*1.17+9.,11.,7.);float tr=clamp(s1.z+s2.z,0.,1.);
 vec3 a=beads(p,17.,t,.45),b=beads(p+3.17,31.,t*1.3,.32);float keep=1.-smoothstep(.2,.6,tr);
 vec2 nr=(a.xy*.55+b.xy*.4)*keep+s1.xy+s2.xy;float clr=clamp((a.z*.85+b.z*.75)*keep+tr,0.,1.);
 vec3 sharp=texture2D(tS,vUv-nr*.045).rgb,fog=texture2D(tB,vUv+nr*.006).rgb;
 vec3 col=mix(fog*.9+.01,sharp*1.3+.018,clr);
 float ln=length(nr);col*=1.-.3*smoothstep(.55,1.05,ln)*clr;col+=fog*.35*smoothstep(.2,.9,ln)*clr;
 vec3 N=normalize(vec3(-nr*1.3,1.));float sp=pow(max(dot(N,normalize(vec3(-.35,.55,.76))),0.),36.)*clr;float sp2=pow(max(dot(N,normalize(vec3(.5,-.3,.81))),0.),30.)*clr;
 col+=sp*vec3(1.,.88,.7)*1.3+sp2*vec3(.55,.7,.9)*.25;
 gl_FragColor=vec4(col*uC,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`});
 const glass=new T3.Mesh(new T3.PlaneGeometry(WW,WH),glassM);glass.position.set(WX,WY,WZ+.2);room.add(glass);
 function rainUpd(T){glassM.uniforms.uT.value=T}
 {const fm=new T3.MeshStandardMaterial({color:0xe9e2d6,roughness:.6}),bar=(w_,h_,x,y)=>{const b=new T3.Mesh(new T3.BoxGeometry(w_,h_,2.2),fm);b.position.set(WX+x,WY+y,WZ+1.1);room.add(b)};
  bar(WW+5,2.6,0,WH/2+1.3);bar(WW+5,2.6,0,-WH/2-1.3);bar(2.6,WH,-WW/2-1.3,0);bar(2.6,WH,WW/2+1.3,0);bar(1.4,WH,0,0);bar(WW,1.4,0,4);
  const sill=new T3.Mesh(new T3.BoxGeometry(WW+10,1.6,6),fm);sill.position.set(WX,WY-WH/2-3.4,WZ+3);sill.castShadow=true;room.add(sill)}
 // 냉각탑 경고등 (창 위에 붙은 빛)
 const towerL=new T3.Sprite(new T3.SpriteMaterial({map:null,color:0xff3040,transparent:true,blending:T3.AdditiveBlending,depthWrite:false,opacity:0}));towerL.position.set(WX-WW/2+WW*.30,WY+WH/2-WH*(1-(1-.74)-210/900)-0.0,WZ+.4);towerL.scale.set(3.2,3.2,1);room.add(towerL);
 towerL.position.y=WY+WH/2-WH*((900*.74-210)/900);
 // 달빛 + 벽에 번지는 작업등 빛
 const wallGlow=new T3.PointLight(0xffb070,0,95,1.3);wallGlow.position.set(-36,70,WZ+16);S.add(wallGlow);
 // ── 종이 (반으로 접혀 내려와 펼쳐짐)
 const PW=42,PH=30,paper=new T3.Group(),quad=(u0,v0)=>{const gm=new T3.PlaneGeometry(PW/2,PH/2,18,12);const uv=gm.attributes.uv;for(let i=0;i<uv.count;i++){uv.setX(i,u0+uv.getX(i)*.5);uv.setY(i,v0+uv.getY(i)*.5)}gm.rotateX(-Math.PI/2);return gm};
 const pLb=new T3.Mesh(quad(0,0),mPaper);pLb.position.set(-PW/4,0,PH/4);const hzL=new T3.Group(),pLt=new T3.Mesh(quad(0,.5),mPaper);pLt.position.set(-PW/4,0,-PH/4);hzL.add(pLt);
 const hinge=new T3.Group(),pRb=new T3.Mesh(quad(.5,0),mPaper);pRb.position.set(PW/4,0,PH/4);const hzR=new T3.Group(),pRt=new T3.Mesh(quad(.5,.5),mPaper);pRt.position.set(PW/4,0,-PH/4);hzR.add(pRt);hinge.add(pRb,hzR);
 paper.add(pLb,hzL,hinge);sh(paper);S.add(paper);
 // 낙관 (종이 위에 젖은 잉크 → 마름)
 const SEW=27,SEH=SEW*.625;const sealM=M({map:sealT,transparent:true,roughness:.15,clearcoat:1,clearcoatRoughness:.05,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,opacity:0});
 const sealG=new T3.PlaneGeometry(SEW,SEH,24,14);sealG.rotateX(-Math.PI/2);const seal=new T3.Mesh(sealG,sealM);seal.position.set(0,.03,0);
 const INK={rev:{value:0},bleed:{value:0}};
 sealM.onBeforeCompile=sh_=>{sh_.uniforms.uRev=INK.rev;sh_.uniforms.uBleed=INK.bleed;
  sh_.fragmentShader=sh_.fragmentShader.replace('#include <common>','#include <common>\nuniform float uRev,uBleed;float vh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(vh(i),vh(i+vec2(1,0)),f.x),mix(vh(i+vec2(0,1)),vh(i+vec2(1,1)),f.x),f.y);}')
   .replace('#include <map_fragment>','#include <map_fragment>\n{vec2 c=vMapUv-.5;c.x*=1.6;float d=length(c);float n=vn(vMapUv*14.)*.6+vn(vMapUv*41.)*.3;float e=uRev*1.25-d-n*.22;float m=smoothstep(0.,.045,e);\nvec2 o=vec2(uBleed*.0042,uBleed*.0067);float bl=(texture2D(map,vMapUv+o).a+texture2D(map,vMapUv-o).a+texture2D(map,vMapUv+vec2(o.x,-o.y)).a+texture2D(map,vMapUv+vec2(-o.x,o.y)).a)*.25;\ndiffuseColor.a=max(diffuseColor.a,bl*.5*uBleed)*m;diffuseColor.rgb*=mix(.72,1.,smoothstep(0.,.14,e));}')};
 sealM.customProgramCacheKey=()=>'mdInk';seal.receiveShadow=true;paper.add(seal);
 const bend=[pLb,pLt,pRb,pRt,seal].map(m=>{const a=m.geometry.attributes.position;return {m,a,b:Float32Array.from(a.array),ox:m.position.x,oz:m.position.z}});
 // 부드러운 종이 펼침: 접힌 선 근처가 먼저 일어나고 끝이 늦게 따라오며 둥글게 말렸다 펴짐
 // 평면 좌표 (x,z) → 종이 그룹 좌표. uv: 옆 펼침, uh: 위 펼침 (0=접힘, 1=펼침)
 const fz=(u,lam,sig)=>{const p=cl(u*(1+lam)-lam*sig);return p*p*p*(p*(p*6-15)+10)};
 const ang=(u,lam,sig)=>Math.PI*(1-fz(u,lam,sig));
 function curve(u,lam,s,L,o){const n=Math.max(1,Math.ceil(s/1.1)),ds=s/n;let x=0,y=0;for(let k=0;k<n;k++){const a=ang(u,lam,(k+.5)*ds/L);x+=Math.cos(a)*ds;y+=Math.sin(a)*ds}const a=ang(u,lam,s/L);o[0]=x;o[1]=y;o[2]=-Math.sin(a);o[3]=Math.cos(a);return o}
 const CV=[0,0,0,0],P3=[0,0,0];
 function fold(x,z,uv_,uh,rest,o){let y=rest,zz=z;
  if(z<0){const lam=.34+.14*(x/21)+.05*Math.sin(x*.4);curve(uh,lam,-z,PH/2,CV);zz=-CV[0];y=CV[1]+rest*CV[3]+.06*(1-uh)}
  let X=x,Y=y;if(x>0){const lam=.36+.12*(zz/15)+.04*Math.sin(zz*.5);curve(uv_,lam,x,PW/2,CV);X=CV[0]+y*CV[2];Y=CV[1]+y*CV[3]+.13*(1-uv_)}
  o[0]=X;o[1]=Y;o[2]=zz;return o}
 let curlSt=-1;
 function deform(uv_,uh,rest){const Rs=(gx,gz)=>rest*(.5*Math.pow(cl((Math.abs(gx)-16)/5),2)+.32*Math.pow(cl((Math.abs(gz)-11)/4),2)+.1*Math.exp(-gx*gx/1.4)+.07*Math.exp(-gz*gz/1.4));
  for(const B of bend){const a=B.a,b=B.b;for(let i=0;i<a.count;i++){const gx=b[i*3]+B.ox,gz=b[i*3+2]+B.oz;
    if(B.m===seal){a.array[i*3+1]=Rs(gx,gz);continue}
    fold(gx,gz,uv_,uh,Rs(gx,gz),P3);a.array[i*3]=P3[0]-B.ox;a.array[i*3+1]=(B.m===pLb?Math.max(0,P3[1]):P3[1]);a.array[i*3+2]=P3[2]-B.oz}
   a.needsUpdate=true;B.m.geometry.computeVertexNormals();B.m.geometry.computeBoundingSphere()}}
 // 잉크 튐 + 먼지 퍼프
 // ── 3D 도장
 const stamp=new T3.Group(),stampIn=new T3.Group();stamp.add(stampIn);S.add(stamp);
 const BW=SEW+1.6,BD=SEH+1.4,RUB=.9,WOOD=3.4,NR=2.4,NH=10,KR=5.2;
 const stWood=woodT.clone();stWood.repeat.set(1.1,.7);stWood.needsUpdate=true;
 const mStW=M({map:stWood,color:0xffe0bf,roughness:.42,clearcoat:.7,clearcoatRoughness:.25});
 const rub=new T3.Mesh(new T3.BoxGeometry(BW,RUB,BD),[...Array(6)].map((_,i)=>i===3?M({map:rubT,roughness:.35,clearcoat:1,clearcoatRoughness:.08}):new T3.MeshStandardMaterial({color:0xe2445f,roughness:.55})));rub.position.y=RUB/2;
 const base=new T3.Mesh(new G.RoundedBoxGeometry(BW,WOOD,BD,4,.7),mStW);base.position.y=RUB+WOOD/2;
 const lab=new T3.Mesh(new T3.BoxGeometry(BW*.82,.12,BD*.14),M({color:0xff7f98,roughness:.35,clearcoat:.8}));lab.position.set(0,RUB+WOOD+.04,BD*.3);
 const neck=lathe([[NR*1.5,0],[NR*1.5,.5],[NR,1.4],[NR*.9,NH*.55],[NR*1.05,NH*.62],[NR*.82,NH*.7],[NR*.95,NH],[0,NH]],mStW,40);neck.position.y=RUB+WOOD;
 const knob=new T3.Mesh(new T3.SphereGeometry(KR,48,32),M({map:stWood,color:0xffd6a8,roughness:.3,clearcoat:1,clearcoatRoughness:.08}));knob.position.y=RUB+WOOD+NH+KR*.78;knob.scale.set(1,.92,1);
 stampIn.add(rub,base,lab,neck,knob);sh(stamp);stamp.visible=false;
 // ── 이스터에그: 낙관에서 튀어나와 우왕좌왕하는 칼리·엘리 (서 있는 도트, 진짜 그림자)
 const chars=[];
 if(opt.bad){const mk=(SP,col,x0)=>{const c=document.createElement('canvas');c.width=16;c.height=18;const t=new T3.CanvasTexture(c);t.magFilter=t.minFilter=T3.NearestFilter;t.colorSpace=T3.SRGBColorSpace;t.generateMipmaps=false;
   const g=new T3.PlaneGeometry(5.6,6.3);g.translate(0,3.15,0);const m=new T3.Mesh(g,new T3.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.6,alphaTest:.5,side:T3.DoubleSide,roughness:.8}));m.castShadow=true;m.visible=false;paper.add(m);
   const paint=fr=>{const g2=c.getContext('2d'),Rw=SP.fr[fr]||SP.fr.stand,C=v=>`rgb(${col.map(a=>Math.round(Math.min(255,a*v+(255-a)*Math.max(0,v-.9)*4))).join(',')})`;g2.clearRect(0,0,16,18);for(let y=0;y<SP.h;y++)for(let x=0;x<SP.w;x++){const v=SP.lv[Rw[y][x]];if(v!=null){g2.fillStyle=C(v);g2.fillRect(x,y,1,1)}}t.needsUpdate=true};
   return {m,paint,fr:'',x0}};
  chars.push(mk(KAR,[255,128,160],-3.86),mk(ELLI,[255,196,70],3.86))}
 const bub=(txt)=>{const c=cv(256,128,(g,w,h)=>{g.fillStyle='#fff';g.strokeStyle='#1a1a1a';g.lineWidth=8;g.beginPath();g.roundRect(8,8,w-16,h-40,28);g.fill();g.stroke();g.beginPath();g.moveTo(w*.42,h-34);g.lineTo(w*.5,h-6);g.lineTo(w*.58,h-34);g.fill();g.stroke();g.fillStyle='#e8364f';g.font='900 66px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,(h-32)/2+4)});
  const sp_=new T3.Sprite(new T3.SpriteMaterial({map:tex(c),depthTest:false,transparent:true}));sp_.scale.set(8.4,4.2,1);sp_.visible=false;sp_.renderOrder=9;S.add(sp_);return sp_};
 const bubs=opt.bad?[bub('!!'),bub(tr('히익!'))]:[];
 // 경로: [x, z, 초, 점프높이] — 종이 기준 좌표
 const RT=[[[-3.86,.16,0,0],[-3.86,-1,.18,3],[17,-9,.38,0],[19,-9,.09,0],[-14,11,.52,2.4],[-4,-12,.3,5],[-19,4,.33,0],[-62,4,.55,0]],
  [[3.86,.16,0,0],[3.86,-1,.2,3.4],[19,11,.36,0],[-18,6,.6,0],[6,-13,.32,6],[18,11,.26,0],[62,12,.55,0]]];
 const BT=9.9;
 // ── 먼지 입자 (작업등 빛줄기 안)
 const dotC=cv(64,64,(g)=>{const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.4,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)});const dotT=tex(dotC);
 halo.material.map=dotT;halo.material.needsUpdate=true;towerL.material.map=dotT;towerL.material.needsUpdate=true;
 const ND=q<1?90:200,dP=new Float32Array(ND*3),dS=[];for(let i=0;i<ND;i++){dS.push([rnd()*70-38,rnd()*60+2,rnd()*60-34,rnd()*6.28,.3+rnd()*.7])}
 const dG=new T3.BufferGeometry();dG.setAttribute('position',new T3.BufferAttribute(dP,3));
 const dM=new T3.PointsMaterial({map:dotT,size:.38,color:0xffe2b8,transparent:true,opacity:0,depthWrite:false,blending:T3.AdditiveBlending});const dust=new T3.Points(dG,dM);S.add(dust);
 // 퍼프 입자 (도장 쾅)
 const NP=40,pP=new Float32Array(NP*3),pV=[];for(let i=0;i<NP;i++){const a=i/NP*6.283+rnd()*.2;pV.push([Math.cos(a)*(BW*.5+rnd()*2),Math.sin(a)*(BD*.5+rnd()*2),Math.cos(a)*(6+rnd()*10),Math.sin(a)*(5+rnd()*8),.5+rnd()*1.5])}
 const pG=new T3.BufferGeometry();pG.setAttribute('position',new T3.BufferAttribute(pP,3));const pM=new T3.PointsMaterial({map:dotT,size:2.4,color:0xfff4e6,transparent:true,opacity:0,depthWrite:false});const puff=new T3.Points(pG,pM);S.add(puff);
 // 머그 김
 const NS=14,stG=new T3.BufferGeometry(),stP=new Float32Array(NS*3);stG.setAttribute('position',new T3.BufferAttribute(stP,3));
 const stM=new T3.PointsMaterial({map:dotT,size:6,color:0xffffff,transparent:true,opacity:0,depthWrite:false});const steam=new T3.Points(stG,stM);S.add(steam);
 // ── 후처리: 초점 흐림 · 빛 번짐 · 색감/비네팅/필름 입자
 const comp=new G.EffectComposer(R);comp.renderTarget1.samples=comp.renderTarget2.samples=q<1?2:4;comp.addPass(new G.RenderPass(S,cam));if(HI&&G.UnrealBloomPass){const bp=new G.UnrealBloomPass(new T3.Vector2(512,320),.28,.55,.86);comp.addPass(bp)}
 comp.addPass(new G.OutputPass());
 const grade=new G.ShaderPass({uniforms:{tDiffuse:{value:null},uT:{value:0},uV:{value:1},uFade:{value:0},uG:{value:0},uPx:{value:new T3.Vector2(1/1280,1/800)},uFl:{value:new T3.Vector3(0,0,0)},uAsp:{value:1.6},uB:{value:q<1?.6:1}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D tDiffuse;uniform float uT,uV,uFade,uG,uB;uniform vec2 uPx;uniform vec3 uFl;uniform float uAsp;float ghost(vec2 p,vec2 c,float r){vec2 d=(p-c)*vec2(uAsp,1.);return smoothstep(r,r*.55,length(d));}varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 uv=vUv;float row=floor(uv.y*28.),rh=h(vec2(row,uT));if(rh>1.-uG*.55)uv.x+=(h(vec2(uT,row))-.5)*.12*uG;vec2 d=uv-.5;float ca=.0016*length(d)*2.+uG*.014;vec3 c;c.r=texture2D(tDiffuse,uv+d*ca+vec2(uG*.006,0.)).r;c.g=texture2D(tDiffuse,uv).g;c.b=texture2D(tDiffuse,uv-d*ca).b;float bl=smoothstep(.2,.7,length(d*vec2(1.,1.25)))*uB;if(bl>.01){vec2 o=uPx*bl*${HI?'4.6':'3.2'};c=(c*2.+texture2D(tDiffuse,uv+o).rgb+texture2D(tDiffuse,uv-o).rgb+texture2D(tDiffuse,uv+vec2(o.x,-o.y)).rgb+texture2D(tDiffuse,uv+vec2(-o.x,o.y)).rgb)/6.;}c=mix(c,c*vec3(1.25,.55,.55),uG*.6);c*=1.-uG*.25*step(.5,fract(gl_FragCoord.y*.5));c+=(h(uv*700.+uT*3.)-.5)*.22*uG;
   float v=smoothstep(.95,.25,length(d*vec2(1.05,1.15)));c*=mix(1.,v,.75*uV);c=mix(c,c*vec3(1.04,.98,.9),.5);if(uFl.z>.001){vec2 L=uFl.xy,C=vec2(.5),dir=C-L;vec2 q=(vUv-L)*vec2(uAsp,1.);float glow=exp(-length(q)*9.)*.6+exp(-abs(q.y)*90.)*exp(-abs(q.x)*2.2)*.35;
   vec3 fl=vec3(1.,.78,.5)*glow;fl+=vec3(.5,.8,1.)*ghost(vUv,L+dir*1.35,.05)*.18+vec3(1.,.6,.3)*ghost(vUv,L+dir*1.7,.11)*.1+vec3(.6,1.,.7)*ghost(vUv,L+dir*2.15,.035)*.22+vec3(1.,.5,.6)*ghost(vUv,L+dir*.6,.02)*.25;c+=fl*uFl.z;}
   c+= (h(vUv*1000.+uT)-.5)*.035;c*=1.-uFade;gl_FragColor=vec4(c,1.);}`});
 comp.addPass(grade);
 // ── 크기
 let W=1,H=1,fitK=1;function applyDpr(){const p=DPR*fs;R.setPixelRatio(p);comp.setPixelRatio(p);grade.uniforms.uPx.value.set(1/(W*p),1/(H*p))}
 function size(){W=host.clientWidth||innerWidth;H=host.clientHeight||innerHeight;DPR=Math.max(.6,Math.min(2,devicePixelRatio||1,Math.sqrt(BUDGET/(W*H))));R.setSize(W,H,false);comp.setSize(W,H);applyDpr();cam.aspect=W/H;cam.updateProjectionMatrix();grade.uniforms.uAsp.value=W/H;fitK=Math.max(1,1.55/cam.aspect*.66)}
 size();addEventListener('resize',size);
 // ── 시간 도구
 const cl=x=>x<0?0:x>1?1:x,seg=(t,a,b)=>cl((t-a)/(b-a)),lerp=(a,b,e)=>a+(b-a)*e;
 const E={o:p=>1-Math.pow(1-p,3),i:p=>p*p*p,io:p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,s:p=>p*p*(3-2*p),back:p=>{const c=1.7;return 1+(c+1)*Math.pow(p-1,3)+c*Math.pow(p-1,2)}};
 // 끊김 없는 곡선 보간: 키 [t, 값...] 사이를 속도가 이어지게 (에르미트, 양 끝은 멈춤)
 function spl(K,t,flat){const n=K.length;if(t<=K[0][0])return K[0].slice(1);if(t>=K[n-1][0])return K[n-1].slice(1);let i=0;while(t>K[i+1][0])i++;const a=K[i],b=K[i+1],h_=b[0]-a[0],u=(t-a[0])/h_,u2=u*u,u3=u2*u;
  const h00=2*u3-3*u2+1,h10=u3-2*u2+u,h01=-2*u3+3*u2,h11=u3-u2;const o=[];for(let j=1;j<a.length;j++){const m=(I)=>{if(I<=0||I>=n-1||(flat&&flat.includes(I)))return 0;if((K[I][j]-K[I-1][j])*(K[I+1][j]-K[I][j])<=0)return 0;return (K[I+1][j]-K[I-1][j])/(K[I+1][0]-K[I-1][0])};o.push(h00*a[j]+h10*h_*m(i)+h01*b[j]+h11*h_*m(i+1))}return o}
 // 카메라 키프레임 [t, 거리, 내려다보는 각도, 좌우 회전, 목표 x, z]
 const CK=[[0,100,12,22,-24,-34,44],[1.5,94,15,20,-22,-32,40],[3.3,86,50,4,0,-2,0],[4.6,78,47,1.5,0,0,0],[6.2,74,45,0,0,0,0],[8.6,72,44,-1,0,0,0],[11.0,44,37,-4,0,-.5,0],[13,42,36,-5,0,-.5,0]];
 function camAt(t){return [t,...spl(CK,t)]}
 const SK1=[[5.45,36,60,-30,.5,-.35],[5.8,20,34,-16,.24,-.14],[6.12,3,8.5,-1.5,-.03,.05],[6.5,0,11.5,0,0,0]],SK2=[[7.2,0,0,0,0,0],[7.65,-1,5,-3,-.04,.1],[8.05,-6,26,-12,-.18,.33],[8.55,-15,82,-27,-.36,.56]];
 const DUR=opt.bad?14.6:14.2,CUES=opt.bad?[[.35,'sw'],[.62,'sw'],[.9,'lampOn'],[3.0,'slide'],[4.85,'tap'],[5.2,'unfold'],[6.1,'unfold'],[7.25,'whoosh'],[8.42,'slam'],[9.0,'peel'],[9.15,'whoosh1'],[9.25,'motif'],[11.4,'glitch'],[11.42,'pop'],[11.5,'squeak'],[11.9,'boing'],[12.7,'blip'],[13.1,'boing'],[14.2,'cut']]:[[.35,'sw'],[.62,'sw'],[.9,'lampOn'],[3.0,'slide'],[4.85,'tap'],[5.2,'unfold'],[6.1,'unfold'],[7.25,'whoosh'],[8.42,'slam'],[9.0,'peel'],[9.15,'whoosh1'],[9.25,'motif'],[11.6,'sparkle'],[13.0,'lampOff'],[13.55,'outro']];
 const v3=new T3.Vector3();
 // ── 한 순간 그리기
 const PS=3,PP=4.35,EX=PP-2.55;
 function renderAt(T){const t=T<=PS?T:T<PS+PP?PS+(T-PS)*2.55/PP:T-EX,tp=T-PS;
  if((t>=2.9&&t<5.6)||(t>=5.4&&t<8.7)||(opt.bad&&t>9.5&&t<12.6))R.shadowMap.needsUpdate=true;
  // 작업등: 딸깍딸깍 깜빡이다 켜짐 → 마지막에 꺼짐
  let L=0;if(t>.35&&t<.45)L=.35;else if(t>.62&&t<.68)L=.25;else if(t>=.9)L=E.o(seg(t,.9,2.2));
  if(t>11.2){L=t<11.32?.4:t<11.42?.15:t<11.5?.5:Math.max(0,1-seg(t,11.5,11.75))}
  lamp.intensity=L*3.6*(1+.012*Math.sin(T*23)+.008*Math.sin(T*41));hemi.intensity=.03+L*.10;rim.intensity=.25+L*.1;wallGlow.intensity=L*38;
  {const bb=opt.bad&&t>9.6,ph=bb?(t*6.5)%1:(t*.8)%1;towerL.material.opacity=bb?(ph<.5?1:.1):(ph<.18?.95:.06);towerL.scale.setScalar(bb?4.6:3.2);if(!MD)towerL.material.opacity=0}bulbM.emissiveIntensity=L*6;mIn.emissiveIntensity=L*1.6;halo.material.opacity=L*.8;shaftM.uniforms.uI.value=L*(opt.bad&&t>9.6?(Math.sin(t*53)>-.6?1:.2):1);shaftM.uniforms.uT.value=t;S.environmentIntensity=.04+L*.14;
  grade.uniforms.uT.value=(t*24|0)%97;grade.uniforms.uFade.value=cl((t-11.75)/.5);
  // 카메라 (+ 쾅 흔들림)
  const c=camAt(t),D=Math.max(c[1]*fitK,(SEW/2+2.5)/(Math.tan(cam.fov*Math.PI/360)*cam.aspect)),pt=c[2]*Math.PI/180,yw=c[3]*Math.PI/180;let jx=0,jy=0;const sk=seg(t,6.62,7.1);if(sk>0&&sk<1){const a=(1-sk)*(1-sk)*.9;jx=Math.sin(t*90)*a;jy=Math.cos(t*77)*a}
  cam.position.set(c[4]+Math.sin(yw)*Math.cos(pt)*D+jx,c[6]+Math.sin(pt)*D+jy,c[5]+Math.cos(yw)*Math.cos(pt)*D);const hh=T*1.0;cam.position.x+=(Math.sin(hh*1.3)+Math.sin(hh*2.9+1)*.5)*.22;cam.position.y+=(Math.sin(hh*1.7+2)+Math.sin(hh*3.7)*.4)*.18;
  cam.lookAt(c[4]+jx*.4+Math.sin(hh*.9+.5)*.25,c[6]+Math.sin(hh*1.1)*.15,c[5]);
  if(window.__sigCam){const k=window.__sigCam;cam.position.set(WX+(k.x||0),WY+(k.y||0),WZ+k.d);cam.lookAt(WX+(k.x||0),WY+(k.y||0),WZ)}
  v3.copy(lamp.position).project(cam);{const on=v3.z<1&&Math.abs(v3.x)<1.15&&Math.abs(v3.y)<1.15;grade.uniforms.uFl.value.set(v3.x*.5+.5,v3.y*.5+.5,on?L*cl(1.2-Math.max(Math.abs(v3.x),Math.abs(v3.y))):0)}
  // 종이: 책상 위를 대각선으로 스르륵 미끄러져 들어옴 → 잠깐 멈춤 → 옆으로 펼침 → 위로 펼침
  if(T<PS){paper.visible=false}else{paper.visible=true;
   const u=1-Math.pow(1-cl(tp/1.9),4),bx=(1-u)*(1-u)*-68+2*(1-u)*u*-26+u*u*0,bz=(1-u)*(1-u)*42+2*(1-u)*u*34+u*u*0;
   paper.position.set(bx,.04+Math.sin(u*Math.PI)*.35,bz);paper.rotation.set(0,lerp(-1.0,-.12,u),0)}
  const uv_=seg(tp,2.15,3.35),uh=seg(tp,3.1,4.25);
  if(T>=PS&&tp<2.1){if(curlSt!==0){deform(0,0,0);curlSt=0}}else if(tp>=2.1&&tp<5.4){deform(uv_,uh,cl((tp-4.1)/1.0));curlSt=1}else if(tp>=5.4&&curlSt!==2){deform(1,1,1);curlSt=2}
  // 도장: 오른쪽 위에서 호를 그리며 → 준비 동작 → 쾅 → 들림
  const sa=seg(t,5.45,6.25),sb=seg(t,6.25,6.5),sc=seg(t,6.5,6.62),sl=seg(t,7.2,8.5);stamp.visible=t>=5.45&&t<8.55;
  if(stamp.visible){let x,y,z,rz,rx;
   if(t<6.5){[x,y,z,rz,rx]=spl(SK1,t)}else if(t<6.62){x=0;z=0;rz=0;rx=0;y=lerp(11.5,0,E.i(seg(t,6.5,6.62)))}
   else if(t<7.2){const d=t-6.62,w=Math.exp(-d*7);x=0;z=0;y=0;rx=.028*Math.sin(d*34)*w;rz=.012*Math.sin(d*27+1)*w}
   else{[x,y,z,rz,rx]=spl(SK2,t)}
   y=Math.max(y,(BD/2)*Math.abs(Math.sin(rx)));stamp.position.set(x,y,z);
   {const k_=cl(1-y/22);stBlob.position.set(x,.04,z);stBlob.rotation.z=-.12+rz;stBlob.scale.set(BW*(1.25-k_*.15),BD*(1.3-k_*.2),1);stBlob.material.opacity=.8*k_*k_}stamp.rotation.set(rx,-.12+rz,0);
   const sq=seg(t,6.62,6.9);stampIn.scale.set(1+Math.sin(sq*Math.PI)*.03,1-Math.sin(sq*Math.PI)*.12,1+Math.sin(sq*Math.PI)*.03)}
  if(!stamp.visible)stBlob.material.opacity=0;
  // 낙관: 쾅 순간 찍히고, 들리며 드러남 → 젖은 광택이 마름
  sealM.opacity=t<6.62?0:1;INK.rev.value=t<6.62?0:t<7.22?.32:lerp(.3,1,E.io(seg(t,7.2,8.7)));INK.bleed.value=E.o(seg(t,7.3,10));
  const dry=seg(t,7.4,10.4);sealM.clearcoat=1-dry;sealM.roughness=lerp(.12,.78,dry);
  // 먼지 퍼프
  const pu=seg(t,6.62,7.5);pM.opacity=pu>0&&pu<1?(1-pu)*.55:0;for(let i=0;i<NP;i++){const p=pV[i],e=E.o(pu);const ca=Math.cos(-.12),sa_=Math.sin(-.12);const lx=p[0]+p[2]*e,lz=p[1]+p[3]*e;pP[i*3]=lx*ca+lz*sa_;pP[i*3+1]=.3+p[4]*e*2;pP[i*3+2]=-lx*sa_+lz*ca}pG.attributes.position.needsUpdate=true;
  // 먼지 · 김
  rainUpd(T);
  dM.opacity=.55*L;for(let i=0;i<ND;i++){const d=dS[i];dP[i*3]=d[0]+Math.sin(T*.4+d[3])*2;dP[i*3+1]=2+((d[1]+T*d[4]*1.6)%60);dP[i*3+2]=d[2]+Math.cos(T*.3+d[3])*2}dG.attributes.position.needsUpdate=true;
  stM.opacity=.07*L;for(let i=0;i<NS;i++){const ph=((T*.35+i/NS)%1);stP[i*3]=38+Math.sin(ph*6+i)*1.6*ph;stP[i*3+1]=10+ph*16;stP[i*3+2]=-22+Math.cos(ph*5+i)*1.2*ph}stG.attributes.position.needsUpdate=true;
  if(opt.bad){const b=t-9.6;grade.uniforms.uG.value=b<0?0:Math.min(1,.18+b*.16+(Math.sin(t*37)>.86?.3:0)+(t>12.3?.8:0));grade.uniforms.uFade.value=t>12.62?1:0;
   if(b>0){sealM.map=sealT2;lamp.intensity*=(.55+.45*(Math.sin(t*53)>-.6?1:.15));lamp.color.setRGB(1,lerp(.82,.42,cl(b/2)),lerp(.6,.38,cl(b/2)))}
   const cy=Math.atan2(cam.position.x-0,cam.position.z-0)-paper.rotation.y;
   chars.forEach((ch,i)=>{const r=RT[i];ch.m.visible=b>0&&t<12.5;if(chBlobs[i])chBlobs[i].visible=ch.m.visible;if(!ch.m.visible)return;let tt=t-BT-i*.12,x=r[0][0],z=r[0][1],y=0,dir=1,pop=E.back(cl(b/.25));
    for(let j=1;j<r.length;j++){const d=r[j][2];if(tt<=0)break;const e=cl(tt/d);const px=x;x=lerp(r[j-1][0],r[j][0],e);z=lerp(r[j-1][1],r[j][1],e);y=Math.sin(e*Math.PI)*r[j][3];dir=r[j][0]>=r[j-1][0]?1:-1;tt-=d}
    ch.m.position.set(x,y+.05,z);if(!chBlobs[i]){chBlobs[i]=blob(0,0,4.4,2.2,0);paper.add(chBlobs[i]);chBlobs[i].rotation.set(-Math.PI/2,0,0)}chBlobs[i].position.set(x,.06,z);chBlobs[i].material.opacity=.55*cl(1-y/6);ch.m.rotation.y=cy;ch.m.scale.set(dir*pop,pop,1);
    const fr=t<BT?'wow':(((t*18)|0)%2?'walk1':'walk2');if(fr!==ch.fr){ch.paint(fr);ch.fr=fr}
    const bb=bubs[i];bb.visible=b>.05+i*.05&&b<.75+i*.1;if(bb.visible){ch.m.getWorldPosition(v3);bb.position.set(v3.x,v3.y+9.4,v3.z)}})}
  comp.render()}
 function warm(){const hid=[];S.traverse(o=>{if(!o.visible){hid.push(o);o.visible=true}});const op=sealM.opacity;sealM.opacity=1;R.shadowMap.needsUpdate=true;
  try{S.traverse(o=>{const m=o.material;if(m)(Array.isArray(m)?m:[m]).forEach(mm=>{for(const k of ['map','normalMap','roughnessMap','emissiveMap'])if(mm[k]&&mm[k].isTexture)R.initTexture(mm[k])})});comp.render()}catch(e){}
  hid.forEach(o=>o.visible=false);sealM.opacity=op;R.shadowMap.needsUpdate=true}
 warm();
 // ── 실시간 재생
 let raf=0,t0=0,last=-1,k=1;
 function play(kk,done){k=kk||1;t0=performance.now();last=-1;let acc=0,cnt=0,lf=0;(function f(){if(opt.isDone&&opt.isDone())return;const now=performance.now();if(lf){acc+=now-lf;cnt++}lf=now;
  if(cnt>=45){const avg=acc/cnt;acc=cnt=0;let n=fs;if(avg>23)n=Math.max(.55,fs*.85);else if(avg<12&&fs<1)n=Math.min(1,fs*1.08);if(Math.abs(n-fs)>.04){fs=n;applyDpr()}}
  const t=(now-t0)/1000/k;for(const cu of CUES)if(cu[0]>last&&cu[0]<=t&&opt.onCue)opt.onCue(cu[1]);last=t;renderAt(Math.min(t,DUR));if(t<DUR)raf=requestAnimationFrame(f);else done&&done()})()}
 function stop(){cancelAnimationFrame(raf);removeEventListener('resize',size);try{R.dispose();pm.dispose()}catch(e){}try{R.forceContextLoss()}catch(e){}R.domElement.remove();CVS.forEach(c=>{try{c.width=0;c.height=0}catch(e){}});CVS.length=0}
 return {renderAt,play,stop,dur:DUR,renderer:R,size}
};

const TR={en:{'히익!':'Eek!','폰트 정하기':'pick fonts','엘리 간식 ✓':'Elli snack ✓','로고 쾅!':'stamp it!','도장 쾅!':'stamp!','여기 조심!!':'careful!!','눌러서 시작':'TAP TO START','누르면 건너뛰기':'tap to skip'}};
function makeSX(VOL,LS){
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
 return mkSX(true)}
function hasGL(){try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}}
function loadEngine(url){return new Promise(res=>{if(window.MDGL)return res(true);const s=document.createElement('script');s.src=url;s.async=true;s.onload=()=>res(!!window.MDGL);s.onerror=()=>res(false);document.head.appendChild(s);setTimeout(()=>res(!!window.MDGL),8000)})}
function audioBlocked(){try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;const a=new A(),b=a.state!=='running';a.close&&a.close();return b}catch(e){return false}}
let busy=null;
function play(o){
 if(busy)return busy;
 o=Object.assign({sound:true,gate:'auto',easterEgg:0,meltdown:false,lang:'auto',quality:'auto',volume:1,skip:true,zIndex:2147483000,engine:BASE+'ke-engine.js',onDone:null,onCue:null},o||{});
 const lang=o.lang==='auto'?((navigator.language||'').toLowerCase().indexOf('ko')===0?'ko':'en'):o.lang,tr=x=>(lang==='en'&&TR.en[x])||x;
 busy=new Promise(res=>{
  const root=document.createElement('div');root.className='ke-sig';root.setAttribute('aria-label','Karly & Elli Workshop');
  root.style.cssText='position:fixed;inset:0;z-index:'+o.zIndex+';background:#050302;overflow:hidden;opacity:1;transition:opacity .45s;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none';
  document.body.appendChild(root);
  let done=false,G=null,SX=null,endDump=null,started=false;
  const finish=()=>{if(done)return;done=true;try{SX&&SX.close(1600)}catch(e){}root.style.opacity='0';removeEventListener('keydown',onKey,true);setTimeout(()=>{try{G&&G.stop()}catch(e){}root.remove();busy=null;try{o.onDone&&o.onDone()}catch(e){}res()},460)};
  const sx=(k,...a)=>{if(SX)try{SX[k](...a)}catch(e){}};
  const onKey=e=>{if(!started){begin();return}if(o.skip&&e.timeStamp>startAt+250){e.preventDefault();finish()}};
  addEventListener('keydown',onKey,true);
  let startAt=0;
  root.addEventListener('pointerdown',e=>{e.preventDefault();if(started&&o.skip&&e.timeStamp>startAt+250)finish()});
  root.addEventListener('pointerup',e=>{e.preventDefault();if(!started)begin()});
  // 글리치 글자 비 (이스터에그)
  function dump(){const W_=innerWidth,H_=innerHeight,nz=document.createElement('canvas');nz.width=160;nz.height=90;nz.style.cssText='position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;mix-blend-mode:screen;pointer-events:none;opacity:0';root.appendChild(nz);const nc=nz.getContext('2d');
   const pre=document.createElement('pre');pre.style.cssText='position:absolute;inset:0;margin:0;padding:4px 6px;overflow:hidden;font:12px/14px ui-monospace,Menlo,Consolas,monospace;color:rgba(255,80,80,.62);text-shadow:0 0 6px rgba(255,40,40,.5);white-space:pre;pointer-events:none;mix-blend-mode:screen';root.appendChild(pre);
   const cols=Math.ceil(W_/7.3),rows=Math.ceil(H_/14)+2,HX='0123456789ABCDEF',MSG=o.meltdown?['!! CORE-13 MEMORY FAULT !!','KARLY.EXE · ELLI.EXE ESCAPED','!! CONTAINMENT BREACH !!','ERR 0xDEAD_BEEF','FATAL: WORKSHOP.SYS']:['KARLY.EXE · ELLI.EXE ESCAPED','!! WORKSHOP.SYS FAULT !!','ERR 0xDEAD_BEEF','INK OVERFLOW','STAMP.DLL NOT RESPONDING'];
   const line=n=>{let s='';while(s.length<cols){if(Math.random()<.04*n)s+=' '+MSG[Math.random()*MSG.length|0]+' ';else{s+='0x';for(let i=0;i<4;i++)s+=HX[Math.random()*16|0];s+=Math.random()<.3?'█▓▒░'[Math.random()*4|0]:' '}}return s.slice(0,cols)};
   const L=[],t0=performance.now();let live=true;
   (function f(){if(done||!live)return;const e=(performance.now()-t0)/1000,img=nc.createImageData(160,90);for(let i=0;i<img.data.length;i+=4){const v=Math.random()*255*(Math.random()<.5?1:.25);img.data[i]=v;img.data[i+1]=v*.55;img.data[i+2]=v*.5;img.data[i+3]=255}nc.putImageData(img,0,0);
    nz.style.opacity=(.04+Math.min(.22,e*.1)*Math.random()).toFixed(2);if(e>1.2){const add=Math.min(4,1+(e-1.2)*2.6|0);for(let i=0;i<add;i++)L.push(line(e*.7));while(L.length>rows)L.shift();pre.textContent=L.join('\n')}requestAnimationFrame(f)})();
   return ()=>{live=false;nz.remove();pre.remove()}}
  const cue=c=>{if(done)return;try{o.onCue&&o.onCue(c)}catch(e){}
   if(c==='whoosh1')sx('whoosh',1);else if(c==='slide')sx('slide',1.9);else if(c==='lampOn'){sx('room');sx('lampOn')}
   else if(c==='glitch'){sx('roomOff',.15);sx('static',3.2);endDump=dump()}else if(c==='pop'){sx('pop');sx('pop',1)}else if(c==='cut'){sx('cut');endDump&&endDump()}else sx(c)};
  // WebGL이 없을 때: 간단한 글자 로고
  function fallback(){const d=document.createElement('div');d.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#e8364f;font:900 clamp(28px,7vw,64px)/1 "Trebuchet MS",sans-serif;opacity:0;transition:opacity .8s';
   d.innerHTML='<div>Karly <span style="color:#ffc446">&amp;</span> Elli</div><div style="font:700 clamp(12px,2.4vw,20px)/1 \'Trebuchet MS\',sans-serif;letter-spacing:.5em;padding-left:.5em">WORKSHOP</div>';root.appendChild(d);
   requestAnimationFrame(()=>d.style.opacity='1');setTimeout(()=>{d.style.opacity='0'},2400);setTimeout(finish,3300)}
  function begin(){if(started)return;started=true;startAt=performance.now();if(gateEl)gateEl.remove();
   const bad=o.easterEgg===true||(typeof o.easterEgg==='number'&&Math.random()<o.easterEgg);
   SX=o.sound?makeSX({intro:o.volume},{get:()=>null}):null;
   if(o.skip){const h=document.createElement('div');h.textContent=tr('누르면 건너뛰기');h.style.cssText='position:absolute;right:14px;bottom:12px;z-index:2;font:11px/1 ui-monospace,Menlo,monospace;letter-spacing:.1em;color:rgba(255,230,200,.35);pointer-events:none';root.appendChild(h)}
   loadEngine(o.engine).then(ok=>{if(done)return;if(!ok||!hasGL())return fallback();
    const host=document.createElement('div');host.style.cssText='position:absolute;inset:0';root.prepend(host);
    const q=o.quality==='auto'?((Math.min(innerWidth,innerHeight)<700||(navigator.hardwareConcurrency||8)<=4)?.75:1):(o.quality==='low'?.75:1);
    try{G=mdSigGL(host,{q,bad,meltdown:o.meltdown,tr,isDone:()=>done,onCue:cue})}catch(e){console.warn('KESignature',e);host.remove();return fallback()}
    G.play(1,()=>{if(done)return;endDump&&endDump();finish()})})}
  // 소리 시작 화면: 브라우저가 소리를 막을 때만 (gate:'auto')
  let gateEl=null;
  const needGate=o.gate===true||(o.gate==='auto'&&o.sound&&audioBlocked());
  if(needGate){gateEl=document.createElement('div');gateEl.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;color:rgba(255,230,200,.85);font:700 13px/1 ui-monospace,Menlo,monospace;letter-spacing:.35em';
   gateEl.innerHTML='<div style="width:14px;height:14px;border-radius:50%;background:#ffc070;box-shadow:0 0 24px 6px rgba(255,190,110,.55);animation:keP 1.6s ease-in-out infinite"></div><div>'+tr('눌러서 시작')+'</div><style>@keyframes keP{0%,100%{opacity:.35;transform:scale(.8)}50%{opacity:1;transform:scale(1)}}</style>';root.appendChild(gateEl)}
  else begin();
 });
 return busy}
window.KESignature={play,version:'2026.1214.1234'};
// <script src="ke-signature.js" data-autoplay data-meltdown data-egg="0.35"> 로 자동 재생
if(SELF&&SELF.hasAttribute('data-autoplay')){const go=()=>play({meltdown:SELF.hasAttribute('data-meltdown'),easterEgg:SELF.hasAttribute('data-egg')?(+SELF.getAttribute('data-egg')||0):0,lang:SELF.getAttribute('data-lang')||'auto'});document.readyState==='loading'?addEventListener('DOMContentLoaded',go):go()}
})();
