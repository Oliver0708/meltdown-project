// ---------- 성능 옵션: 자동 · 높음 · 보통 · 가벼움 ----------
// 자동은 기기에 맞춰 시작하고, 재생 중 계속 버벅이면 한 단계씩 낮춤 (올리지는 않음)
window.MDP=(()=>{const LV={hi:{dpr:1,parts:800,voices:16,fps:0,half:0,clk:90},mid:{dpr:.8,parts:480,voices:10,fps:0,half:0,clk:60},lo:{dpr:.6,parts:240,voices:6,fps:30,half:1,clk:40}},ORD=['hi','mid','lo'];
 let mode='auto';try{mode=localStorage.getItem('mdv2-perf')||'auto'}catch(e){}if(!(mode in LV)&&mode!=='auto')mode='auto';
 const weak=Math.min(innerWidth,innerHeight)<700||(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=3;
 const P={mode,cur:mode==='auto'?(weak?'mid':'hi'):mode,v:0,L:null,fpsMine:0,cbs:[],
  apply(){this.L=LV[this.cur];this.v++;const f=this.L.fps;if(!window.__mdFps||window.__mdFps===this.fpsMine){window.__mdFps=f;this.fpsMine=f}this.cbs.forEach(c=>{try{c()}catch(e){}})},
  set(m){this.mode=m;try{localStorage.setItem('mdv2-perf',m)}catch(e){}this.cur=m==='auto'?(weak?'mid':'hi'):m;slow=0;this.apply()},
  on(c){this.cbs.push(c)}};
 let last=0,ema=60,slow=0;
 function mon(t){requestAnimationFrame(mon);const dt=t-last;last=t;if(dt<=0||dt>250||document.hidden||window.__mdSig)return;ema+=(1000/dt-ema)*.05;
  if(P.mode!=='auto'||P.cur==='lo')return;const crt=document.getElementById('crt');if(!crt||!crt.classList.contains('on'))return;
  const cap=P.L.fps||60;if(ema<cap*.62){slow+=dt;if(slow>4000){P.cur=ORD[ORD.indexOf(P.cur)+1];slow=0;ema=60;P.apply()}}else slow=Math.max(0,slow-dt*.5)}
 requestAnimationFrame(mon);P.apply();return P})();
// ---------- 3D 노심: RBMK 뚜껑 상판 + 원자로 수조 (초록 형광 터미널 톤) ----------
// mdCore3D(canvas,{q,rods}) → {frame(st), stop(), box()} · 앱의 노심 원(cx,cy,R) 둘레만 잘라 그림
// 앱의 연료봉 배열(rods)에 담긴 값(sp 소리, rp 킥 파동, b 밝기, sc 수식 구역, lit 제어봉 점등)을 뚜껑마다 이어받음
window.mdCore3D=function(cv,opt){
 opt=opt||{};const G=window.MDGL,T3=G.THREE,q=opt.q||1,rods=opt.rods;
 const R=new T3.WebGLRenderer({canvas:cv,antialias:q>=1,alpha:true,powerPreference:'high-performance'});R.setClearColor(0x000000,0);
 const S=new T3.Scene(),cam=new T3.PerspectiveCamera(28,1,1,400),U=10,LIDR=U*1.0,POOL=U*1.3;
 const C3=new T3.Color(),tc=new T3.Color(),tc2=new T3.Color();
 const glowB=m=>{m.blending=T3.CustomBlending;m.blendEquation=T3.AddEquation;m.blendSrc=T3.SrcAlphaFactor;m.blendDst=T3.OneFactor;m.blendSrcAlpha=T3.ZeroFactor;m.blendDstAlpha=T3.OneFactor;m.transparent=true;m.depthWrite=false;return m};
 const root=new T3.Group();S.add(root);
 rods.forEach(o=>{if(o.d==null)o.d=Math.min(1,Math.hypot(o.x,o.y)/.93)});
 const dotC=document.createElement('canvas');dotC.width=dotC.height=128;{const g=dotC.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.4,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128)}
 const dotT=new T3.CanvasTexture(dotC);
 function lines(pts,mat,cols){const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pts,3));if(cols)g.setAttribute('color',new T3.Float32BufferAttribute(cols,3));return new T3.LineSegments(g,mat)}
 const circ=(r,y,n,out)=>{for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283;out.push(Math.cos(a)*r,y,Math.sin(a)*r,Math.cos(b)*r,y,Math.sin(b)*r)}return out};
 // ── 수조: 물속에서 올라오는 체렌코프 빛 + 일렁이는 빛 무늬 + 킥 물결
 const waterM=glowB(new T3.ShaderMaterial({uniforms:{uC:{value:new T3.Color()},uI:{value:.4},uT:{value:0},uRip:{value:new T3.Vector4(-9,-9,-9,-9)},uSn:{value:new T3.Vector4(-9,-9,-9,-9)},uNow:{value:0},uR:{value:POOL},uL:{value:LIDR}},
  vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 uC;uniform float uI,uT,uNow,uR,uL;uniform vec4 uRip,uSn;varying vec2 vP;
   float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   float rip(float t0,float r){float e=uNow-t0;if(e<0.||e>1.6)return 0.;float rr=e*1.9*${U.toFixed(1)};return exp(-pow((r-rr)/1.1,2.))*(1.-e/1.6);}
   float sn(float t0,float r){float e=uNow-t0;if(e<0.||e>.45)return 0.;float rr=(1.-e*2.2)*uR;return exp(-pow((r-rr)/.9,2.))*(1.-e/.45);}
   void main(){float r=length(vP)/uR;if(r>1.)discard;vec2 q=vP*.95;float c=n(q+vec2(uT*.5,uT*.4))*n(q*1.9-vec2(uT*.45,-uT*.3));c=pow(c,1.6)*2.2;
    float rr=length(vP);float w=rip(uRip.x,rr)+rip(uRip.y,rr)+rip(uRip.z,rr)+rip(uRip.w,rr)+1.3*(sn(uSn.x,rr)+sn(uSn.y,rr)+sn(uSn.z,rr));
    float core=exp(-r*r*2.2);float edge=smoothstep(.96,1.,r);float cl=smoothstep(.55,1.,c);vec3 col=uC*(core*.5+cl*1.1+c*.1+w*1.8)*uI+uC*edge*.12;gl_FragColor=vec4(col,1.);}`}));
 const deep=new T3.Mesh(new T3.CircleGeometry(POOL*1.035,128),new T3.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.78,depthWrite:false}));deep.rotation.x=-Math.PI/2;deep.position.y=-.16;deep.renderOrder=-2;root.add(deep);
 const water=new T3.Mesh(new T3.CircleGeometry(POOL,128),waterM);water.rotation.x=-Math.PI/2;water.position.y=-.12;root.add(water);
 // 수조 벽: 위 테두리 밝고 아래로 사라짐 + 콘크리트 테두리 눈금
 const wallM=glowB(new T3.LineBasicMaterial({vertexColors:true,opacity:.22}));const VH=4.5;
 {const p=[],c=[];circ(POOL,0,128,p);for(let i=0;i<256;i++)c.push(1,1,1);const p2=[];circ(POOL*1.03,0,128,p2);for(const v of p2)p.push(v);for(let i=0;i<256;i++)c.push(.6,.6,.6);
  const p3=[];circ(POOL,-VH,128,p3);for(const v of p3)p.push(v);for(let i=0;i<256;i++)c.push(.15,.15,.15);
  for(let i=0;i<48;i++){const a=i/48*6.283,x=Math.cos(a)*POOL,z=Math.sin(a)*POOL;p.push(x,0,z,x,-VH,z);c.push(.7,.7,.7,0,0,0)}
  root.add(lines(p,wallM,c))}
 const shellM=glowB(new T3.ShaderMaterial({side:T3.DoubleSide,uniforms:{uC:{value:new T3.Color()},uI:{value:.2}},vertexShader:'varying float vY;void main(){vY=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 uC;uniform float uI;varying float vY;void main(){float k=smoothstep(-'+VH.toFixed(1)+',0.,vY);gl_FragColor=vec4(uC*k*k*uI,1.);}'}));
 {const sh=new T3.Mesh(new T3.CylinderGeometry(POOL,POOL,VH,96,1,true),shellM);sh.position.y=-VH/2;root.add(sh)}
 // ── 뚜껑 격자: 원 안의 사각 뚜껑마다 가장 가까운 연료봉의 값을 이어받음
 const CELL=q<1?.9:.72,caps=[];for(let i=-30;i<=30;i++)for(let j=-30;j<=30;j++){const x=i*CELL,z=j*CELL;if(Math.hypot(x,z)>LIDR-CELL*.45)continue;
  let best=0,bd=1e9;for(let k=0;k<rods.length;k++){const dx=rods[k].x*U-x,dz=rods[k].y*U-z,d=dx*dx+dz*dz;if(d<bd){bd=d;best=k}}caps.push({x,z,rod:rods[best],y:0,v:0,rx:0,rz:0,ph:Math.random()*6.283,ctl:false})}
 rods.filter(o=>o.ctl).forEach(o=>{let best=null,bd=1e9;for(const c of caps){const d=(c.x-o.x*U)**2+(c.z-o.y*U)**2;if(d<bd){bd=d;best=c}}if(best){best.ctl=true;best.crod=o}});
 const NC=caps.length,CH=.34;
 // 뚜껑 재질: 윗면은 어두운 금속 + 밝은 테두리, 옆면은 아래 빛을 받아 밝음
 const capMat=new T3.MeshBasicMaterial({color:0xffffff});
 capMat.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vN;varying vec2 vU2;varying float vYh;').replace('#include <begin_vertex>','#include <begin_vertex>\nvN=normal;vU2=uv;vYh=position.y/'+CH.toFixed(2)+'+.5;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vN;varying vec2 vU2;varying float vYh;').replace('#include <color_fragment>',`#include <color_fragment>
   vec3 ic=diffuseColor.rgb;float top=step(.5,vN.y);vec2 e=min(vU2,1.-vU2);float bd=1.-smoothstep(.04,.12,min(e.x,e.y));float cross=(1.-smoothstep(.0,.035,abs(vU2.x-.5)))*(1.-smoothstep(.0,.035,abs(vU2.y-.5)))*0.;
   vec3 topC=ic*(.32+bd*.95);vec3 sideC=ic*(.25+(1.-vYh)*1.1);diffuseColor.rgb=mix(sideC,topC,top);`)};
 const capG=new T3.BoxGeometry(CELL*.8,CH,CELL*.8);
 const capsM=new T3.InstancedMesh(capG,capMat,NC);capsM.instanceColor=new T3.InstancedBufferAttribute(new Float32Array(NC*3),3);root.add(capsM);
 // 뚜껑 아래 빛: 들린 만큼 틈으로 빛이 터져 나옴
 const lgM=glowB(new T3.MeshBasicMaterial({map:dotT,color:0xffffff}));const lgG=new T3.PlaneGeometry(CELL*2.2,CELL*2.2);lgG.rotateX(-Math.PI/2);
 const leak=new T3.InstancedMesh(lgG,lgM,NC);leak.instanceColor=new T3.InstancedBufferAttribute(new Float32Array(NC*3),3);root.add(leak);
 // 상판 테두리 링 (뚜껑 둘레의 금속 띠)
 const rimM=glowB(new T3.LineBasicMaterial({color:0xffffff,opacity:.7}));{const p=[];circ(LIDR,CH*.5,160,p);circ(LIDR+.25,CH*.5,160,p);circ(LIDR+.25,-.1,160,p);root.add(lines(p,rimM))}
 // ── 제어봉: 제어 채널 뚜껑에서 위로 뽑혀 나옴 (가이드 선)
 const ctlCaps=caps.filter(c=>c.ctl),NK=ctlCaps.length;
 const rodMat=glowB(new T3.MeshBasicMaterial({color:0xffffff}));rodMat.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vH;').replace('#include <begin_vertex>','#include <begin_vertex>\nvH=position.y+.5;');sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vH;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=(.15+.85*vH)+step(.95,vH)*.8;')};
 const ctlM=new T3.InstancedMesh(new T3.CylinderGeometry(.16,.16,1,8,1,false),rodMat,NK);ctlM.instanceColor=new T3.InstancedBufferAttribute(new Float32Array(NK*3),3);root.add(ctlM);
 const guideM=glowB(new T3.LineBasicMaterial({color:0xffffff,opacity:.14}));{const p=[];ctlCaps.forEach(c=>p.push(c.x,0,c.z,c.x,6.4,c.z));root.add(lines(p,guideM))}
 // ── 바깥 눈금 고리 (앱의 TK 값) : 3D 바닥과 같은 각도
 const TR=POOL*1.12,tkP=new Float32Array(72*6),tkC=new Float32Array(72*6);const tkG=new T3.BufferGeometry();tkG.setAttribute('position',new T3.BufferAttribute(tkP,3));tkG.setAttribute('color',new T3.BufferAttribute(tkC,3));
 const tkM=glowB(new T3.LineBasicMaterial({vertexColors:true,opacity:1}));root.add(new T3.LineSegments(tkG,tkM));
 // ── 빛 기둥 + 불꽃
 const glowM=glowB(new T3.ShaderMaterial({side:T3.DoubleSide,uniforms:{uC:{value:new T3.Color()},uI:{value:0},uT:{value:0}},
  vertexShader:'varying vec2 vU;varying vec3 vN,vV;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 uC;uniform float uI,uT;varying vec2 vU;varying vec3 vN,vV;void main(){float f=pow(abs(dot(vN,vV)),1.6);float k=pow(1.-vU.y,2.)*(.85+.15*sin(vU.x*40.+uT*3.));gl_FragColor=vec4(uC*f*k*uI*.35,1.);}'}));
 const WHT=new T3.Color(1,1,1),shockM=glowB(new T3.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false})),shock=new T3.Mesh(new T3.TorusGeometry(1,.06,6,96),shockM);shock.rotation.x=Math.PI/2;shock.position.y=.15;shock.visible=false;root.add(shock);
 const pillar=new T3.Mesh(new T3.CylinderGeometry(U*.5,U*.8,8,48,1,true),glowM);pillar.position.y=4;root.add(pillar);
 const NP=q<1?140:240,pp=new Float32Array(NP*3),ps=[...Array(NP)].map(()=>({a:Math.random()*6.283,r:Math.sqrt(Math.random())*U,y:Math.random()*10,v:1+Math.random()*3}));
 const pG=new T3.BufferGeometry();pG.setAttribute('position',new T3.BufferAttribute(pp,3));const pM=glowB(new T3.PointsMaterial({map:dotT,size:.5,opacity:0}));root.add(new T3.Points(pG,pM));
 // ── 하이햇: 바깥 뚜껑 위 작은 불꽃
 const NS=60,spP=new Float32Array(NS*3),spC=new Float32Array(NS*3),spk=[...Array(NS)].map(()=>({l:0,x:0,y:0,z:0,vy:0}));let spI=0,lastHat=0;
 const spG=new T3.BufferGeometry();spG.setAttribute('position',new T3.BufferAttribute(spP,3));spG.setAttribute('color',new T3.BufferAttribute(spC,3));
 const spM=glowB(new T3.PointsMaterial({map:dotT,size:.75,vertexColors:true,opacity:1}));root.add(new T3.Points(spG,spM));
 const outer=caps.filter(c=>Math.hypot(c.x,c.z)>LIDR*.55);
 // ── 음 높이: 상판 위를 도는 빛줄기 (높은 음 ↔ 낮은 음 방향)
 const beamM=glowB(new T3.ShaderMaterial({uniforms:{uC:{value:new T3.Color()},uA:{value:0},uI:{value:0}},
  vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 uC;uniform float uA,uI;varying vec2 vP;void main(){float a=atan(vP.y,vP.x);float d=abs(atan(sin(a-uA),cos(a-uA)));float r=length(vP)/'+LIDR.toFixed(1)+';float k=exp(-d*d*9.)*smoothstep(1.02,.2,r)*(.35+.65*r);gl_FragColor=vec4(uC*k*uI,1.);}'}));
 const beam=new T3.Mesh(new T3.CircleGeometry(LIDR*1.02,96),beamM);beam.rotation.x=-Math.PI/2;beam.position.y=CH+.06;root.add(beam);
 let wt=0;
 // ── 크기·카메라: 노심 둘레 상자만 그림
 let W=1,H=1,BW=0,BH=0,DPR=1;
 let PV=-1;function box(Rb){const bw=Math.ceil(Rb*3.9/8)*8,bh=Math.ceil(Rb*4.0/8)*8,pv=window.MDP?MDP.v:0;if(Math.abs(bw-BW)>8||Math.abs(bh-BH)>8||pv!==PV){PV=pv;BW=bw;BH=bh;DPR=Math.min(q<1?1.25:1.6,devicePixelRatio||1)*(q<1?.85:1)*(window.MDP?MDP.L.dpr:1);R.setPixelRatio(DPR);R.setSize(BW,BH,false)}}
 const O=new T3.Object3D();let lt=0;
 // ── 높음 설정 전용: 물속에서 늘 피어오르는 체렌코프 빛 알갱이 · 테두리 볼트 · 냉각수 배관(출력만큼 빛이 노심 쪽으로 흐름)
 let HX=null;if(opt.hi){
  const NB=170,bG=new T3.BufferGeometry(),bP=new Float32Array(NB*3),bC=new Float32Array(NB*3),bs=[...Array(NB)].map(()=>({a:Math.random()*6.283,r:Math.sqrt(Math.random())*LIDR*.95,y:-Math.random()*3,v:.4+Math.random()*.9,w:Math.random()}));
  bG.setAttribute('position',new T3.BufferAttribute(bP,3));bG.setAttribute('color',new T3.BufferAttribute(bC,3));const bM=glowB(new T3.PointsMaterial({map:dotT,size:.22,vertexColors:true,sizeAttenuation:true}));root.add(new T3.Points(bG,bM));
  // 테두리 볼트 + 바깥 콘크리트 고리(8칸으로 끊김)
  const rP=[],rC=[];for(let i=0;i<96;i++){const a=i/96*6.283,x=Math.cos(a)*POOL*1.016,z=Math.sin(a)*POOL*1.016;rP.push(x,.02,z)}
  const rG=new T3.BufferGeometry();rG.setAttribute('position',new T3.Float32BufferAttribute(rP,3));const rM=glowB(new T3.PointsMaterial({map:dotT,size:.16,color:0xffffff,opacity:.5}));root.add(new T3.Points(rG,rM));
  const sP=[];for(let s=0;s<8;s++){const a0=s/8*6.283+.06,a1=(s+1)/8*6.283-.06;for(let k=0;k<12;k++){const p=a0+(a1-a0)*k/12,q=a0+(a1-a0)*(k+1)/12;for(const rr of[POOL*1.2,POOL*1.26])sP.push(Math.cos(p)*rr,0,Math.sin(p)*rr,Math.cos(q)*rr,0,Math.sin(q)*rr)}const ae=a1;sP.push(Math.cos(ae)*POOL*1.2,0,Math.sin(ae)*POOL*1.2,Math.cos(ae)*POOL*1.26,0,Math.sin(ae)*POOL*1.26)}
  const segM=glowB(new T3.LineBasicMaterial({color:0xffffff,opacity:.16}));root.add(lines(sP,segM));
  // 냉각수 배관 4개: 바깥에서 수조로 들어오는 관, 안쪽으로 흐르는 빛 띠
  const pipeM=glowB(new T3.ShaderMaterial({uniforms:{uC:{value:new T3.Color()},uT:{value:0},uI:{value:.3}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform vec3 uC;uniform float uT,uI;varying vec2 vU;void main(){float edge=pow(1.-abs(vU.y-.5)*2.,1.5);float flow=smoothstep(.55,1.,sin((vU.x*14.+uT*3.)*1.))*.9+.25;float fade=smoothstep(0.,.25,vU.x)*smoothstep(1.,.85,vU.x);gl_FragColor=vec4(uC*edge*flow*fade*uI,1.);}'}));
  [.62,2.2,3.92,5.5].forEach(a=>{const ca=Math.cos(a),sa=Math.sin(a),p0=new T3.Vector3(ca*POOL*2.1,-1.2,sa*POOL*2.1),p1=new T3.Vector3(ca*POOL*1.45,-.4,sa*POOL*1.45),p2=new T3.Vector3(ca*POOL*1.04,.05,sa*POOL*1.04);
   root.add(new T3.Mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3([p0,p1,p2]),40,.16,8,false),pipeM))});
  HX={update(now,dt,hot,kk,melted){bM.size=.18+hot*.12;for(let i=0;i<NB;i++){const b=bs[i];b.y+=b.v*dt*(.6+hot*1.6+kk*2);if(b.y>.6+hot*3){b.y=-.2;b.a=Math.random()*6.283;b.r=Math.sqrt(Math.random())*LIDR*.95}
    const al=Math.max(0,Math.min(1,(b.y+.2)*3))*(1-Math.max(0,b.y)/(.6+hot*3))*(.35+.65*b.w)*(.4+hot*.9);bP[i*3]=Math.cos(b.a+now*.05)*b.r;bP[i*3+1]=b.y+.1;bP[i*3+2]=Math.sin(b.a+now*.05)*b.r;bC[i*3]=C3.r*al;bC[i*3+1]=C3.g*al;bC[i*3+2]=C3.b*al}
    bG.attributes.position.needsUpdate=true;bG.attributes.color.needsUpdate=true;rM.color.copy(C3);rM.opacity=.25+hot*.35+kk*.3;segM.color.copy(C3);segM.opacity=.12+hot*.12;
    pipeM.uniforms.uC.value.copy(C3);pipeM.uniforms.uT.value+=dt*(.4+hot*2.2);pipeM.uniforms.uI.value=.32+hot*.7+(melted?.6:0)}}}
 function frame(st){const {now,heat,kick,melted,scr}=st,col=st.col||[120,255,170],dt=Math.min(.05,st.dt||.016),kk=kick||0,hot=Math.min(1,heat*1.1),pre=st.pre||0,mt=st.mt??-1,mb=mt>=0?Math.exp(-mt*1.6):0;
  C3.setRGB(col[0]/255,col[1]/255,col[2]/255);if(pre>0)C3.lerp(WHT,pre*pre*.65);if(mb>0)C3.lerp(WHT,mb*.8);
  W=st.W;H=st.H;box(st.R/(1+.06*kk));cam.aspect=W/H;
  const pitch=(st.pitch??56)*Math.PI/180,fovY=cam.fov*Math.PI/180,ppu=st.R/U*.84*(1+.014*kk+.1*pre*pre-.06*mb),D=(H/2)/Math.tan(fovY/2)/ppu;cam.far=Math.max(400,D+160);cam.near=Math.max(1,D-140);
  const sk=(melted?.3:0)+mb*2.2+pre*pre*.12,jx=sk?(Math.random()-.5)*sk:0,jy=sk?(Math.random()-.5)*sk:0,sw=Math.sin(now*.17)*.05;
  cam.position.set(Math.sin(sw)*Math.cos(pitch)*D+jx,Math.sin(pitch)*D+jy,Math.cos(sw)*Math.cos(pitch)*D);cam.lookAt(jx,0,jy);
  st.bx=st.cx-BW/2;st.by=st.cy-BH*.56;cam.setViewOffset(W,H,(W/2-st.cx)+st.bx,(H/2-st.cy+st.R*.06)+st.by,BW,BH);cam.updateProjectionMatrix();
  // 수조
  waterM.uniforms.uC.value.copy(C3);waterM.uniforms.uI.value=.22+hot*.7+kk*.45+(melted?1.2:0);wt+=dt*(.45+(st.lv||0)*3.2);waterM.uniforms.uT.value=wt;const sr=st.rin||[];waterM.uniforms.uSn.value.set(sr[sr.length-1]??-9,sr[sr.length-2]??-9,sr[sr.length-3]??-9,-9);waterM.uniforms.uNow.value=now;
  const rp=st.rip||[];if(mt>=0&&mt<3)waterM.uniforms.uRip.value.set(now-mt,now-mt-.12,rp[rp.length-1]??-9,rp[rp.length-2]??-9);else waterM.uniforms.uRip.value.set(rp[rp.length-1]??-9,rp[rp.length-2]??-9,rp[rp.length-3]??-9,rp[rp.length-4]??-9);
  wallM.color.copy(C3);shellM.uniforms.uC.value.copy(C3);shellM.uniforms.uI.value=.04+.12*hot+.1*kk;rimM.color.copy(C3);rimM.opacity=.35+.35*hot+.3*kk+.6*(st.snr||0);guideM.color.copy(C3);
  // 뚜껑: 소리·킥 파동만큼 들썩 + 에너지가 크면 제멋대로 튐 + 멜트다운 땐 날아감
  const g=26,chaos=Math.max(0,hot-.55)*1.6+(melted?2:0);
  for(let i=0;i<NC;i++){const c=caps[i],o=c.rod,e=o.sp||0,w=o.rp||0,b=o.b??.3;
   if(melted){if(c.v===0&&c.y<.01&&Math.random()<dt*3)c.v=6+Math.random()*12;c.rx+=dt*(c.ph-3)*2;c.rz+=dt*(3-c.ph);}
   else if(c.y<.01&&c.v<=0&&Math.random()<dt*(e*w*6+chaos*e*.8)){c.v=2+e*3+chaos*3*Math.random()}
   c.v-=g*dt;c.y+=c.v*dt;if(c.y<0){c.y=0;c.v=c.v<-3&&!melted?-c.v*.25:0;if(!melted){c.rx*=.5;c.rz*=.5}}
   if(!melted){c.rx*=Math.pow(.02,dt);c.rz*=Math.pow(.02,dt)}
   const lift=e*.35+w*.55+c.y-kk*.09*(1-o.d*.6),lit=c.ctl?Math.min(1.2,c.crod.lit||0):0;
   O.position.set(c.x,CH/2+lift,c.z);O.rotation.set(c.rx*.3+(c.y>0?Math.sin(c.ph+now*9)*.08*Math.min(1,c.y):0),0,c.rz*.3);O.scale.set(1,1,1);O.updateMatrix();capsM.setMatrixAt(i,O.matrix);
   const br=c.ctl?.45+lit*1.2+(scr>0?scr:0):.28+b*1.0+lift*.8+(o.hot||0)*.35;if(o.sc>0&&!c.ctl)tc.setRGB(1,.75,.35).multiplyScalar(.4+o.sc);else if(c.ctl)tc.copy(C3).lerp(tc2.setRGB(1,1,1),.35).multiplyScalar(br);else tc.copy(C3).multiplyScalar(br);capsM.setColorAt(i,tc);
   O.position.set(c.x,.02,c.z);O.rotation.set(0,0,0);O.scale.setScalar(.8+lift*.9);O.updateMatrix();leak.setMatrixAt(i,O.matrix);tc.copy(C3).multiplyScalar(Math.min(1.8,.14+lift*2+b*.4+lit*.7+hot*.25));leak.setColorAt(i,tc)}
  capsM.instanceMatrix.needsUpdate=true;capsM.instanceColor.needsUpdate=true;leak.instanceMatrix.needsUpdate=true;leak.instanceColor.needsUpdate=true;
  // 제어봉: 삽입(차가움)=낮게, 인출(뜨거움)=높이 · 긴급정지 땐 쾅
  const ins=Math.max(scr||0,1-Math.min(1,heat*1.15));
  ctlCaps.forEach((c,i)=>{const lit=Math.min(1.2,c.crod.lit||0),top=CH+.1+(1-ins)*5.6+(melted?Math.sin(now*30+i)*.3:0);O.position.set(c.x,top/2,c.z);O.rotation.set(0,0,0);O.scale.set(1,top,1);O.updateMatrix();ctlM.setMatrixAt(i,O.matrix);tc.copy(C3).multiplyScalar(.3+.9*lit+(scr>0?1.2*scr:0));ctlM.setColorAt(i,tc)});
  ctlM.instanceMatrix.needsUpdate=true;ctlM.instanceColor.needsUpdate=true;
  // 하이햇 불꽃
  if((st.hatN||0)!==lastHat){const nn=Math.min(8,((st.hatN||0)-lastHat)*5);lastHat=st.hatN||0;for(let j=0;j<nn&&outer.length;j++){const c=outer[Math.random()*outer.length|0],p=spk[spI++%NS];p.l=1;p.x=c.x+(Math.random()-.5)*.3;p.z=c.z+(Math.random()-.5)*.3;p.y=CH+.2;p.vy=1+Math.random()*2.5}}
  for(let j=0;j<NS;j++){const p=spk[j];if(p.l>0){p.l-=dt*3.2;p.y+=p.vy*dt;p.vy-=dt*4}const a=Math.max(0,p.l);spP[j*3]=p.x;spP[j*3+1]=p.y;spP[j*3+2]=p.z;const wv=.55+.45*a;spC[j*3]=(C3.r*(1-wv)+wv)*a*1.4;spC[j*3+1]=(C3.g*(1-wv)+wv)*a*1.4;spC[j*3+2]=(C3.b*(1-wv)+wv)*a*1.4}
  spG.attributes.position.needsUpdate=true;spG.attributes.color.needsUpdate=true;
  // 음 높이 빛줄기
  beamM.uniforms.uC.value.copy(C3);const ta=Math.PI/2-((st.cen??.5)-.5)*Math.PI*1.6;beamM.uniforms.uA.value=-ta;beamM.uniforms.uI.value=st.play?Math.min(.9,(st.cenE||0)*1.4):0;
  // 눈금 고리
  const TK=st.tk,rot=st.tkr||0,swa=now*1.3%6.283;
  for(let k=0;k<72;k++){const h=k<36?k:71-k,v=TK?TK[k]:0,a=Math.PI/2+(k<36?1:-1)*(h+.5)/36*Math.PI+rot,da=((swa-a)%6.283+6.283)%6.283,swb=da<1.2?(1-da/1.2):0,l=(k%6?.45:1)+v*3.2+swb*.5;
   const ca=Math.cos(a),sa=Math.sin(a);tkP.set([ca*TR,0,sa*TR,ca*(TR+l),0,sa*(TR+l)],k*6);const bb=Math.min(1,.35+v*.65+swb*.5);tkC.set([C3.r*bb*.6,C3.g*bb*.6,C3.b*bb*.6,C3.r*bb,C3.g*bb,C3.b*bb],k*6)}
  tkG.attributes.position.needsUpdate=true;tkG.attributes.color.needsUpdate=true;
  // 빛 기둥 · 불꽃
  glowM.uniforms.uC.value.copy(C3);glowM.uniforms.uI.value=.1+hot*1.0+kk*.5+(melted?1.5:0);glowM.uniforms.uT.value=now;pillar.scale.set(1+mb*.8,.5+hot*.9+kk*.3+pre*pre*1.2+mb*2.6,1+mb*.8);glowM.uniforms.uI.value+=pre*pre*.8+mb*3;pillar.position.y=4*pillar.scale.y;
  if(mt>=0&&mt<1.6){const k=mt/1.6;shock.visible=true;const s=LIDR*.6+POOL*1.5*(1-Math.pow(1-k,3));shock.scale.set(s,s,1+k*6);shockM.color.copy(C3);shockM.opacity=(1-k)*1.4}else shock.visible=false;
  pM.color.copy(C3);pM.opacity=Math.max(0,hot-.45)*1.4+(melted?.8:0);const pv=dt*(1+hot*2);
  for(let i=0;i<NP;i++){const p=ps[i];p.y+=p.v*pv;if(p.y>12){p.y=0;p.a=Math.random()*6.283;p.r=Math.sqrt(Math.random())*U}pp[i*3]=Math.cos(p.a)*p.r;pp[i*3+1]=p.y;pp[i*3+2]=Math.sin(p.a)*p.r}pG.attributes.position.needsUpdate=true;
  if(HX)HX.update(now,dt,hot,kk,melted);
  R.render(S,cam)}
 function stop(){R.dispose();try{R.forceContextLoss()}catch(_){}}
 // 미리 데우기: 숨은 것까지 잠깐 켜서 셰이더를 컴파일하고 한 번 그려 둠 (첫 화면에서 멈칫하지 않게)
 function warm(){try{if(!BW)box(160);const hid=[];S.traverse(o=>{if(!o.visible){hid.push(o);o.visible=true}});R.compile(S,cam);R.render(S,cam);hid.forEach(o=>o.visible=false)}catch(e){console.warn('C3D warm',e)}}
 return {frame,stop,warm,box:()=>[BW,BH]}
};

// ── 소리 분석 (본편 재생): 스네어·하이햇 감지 + 음량. 결과는 SV2에 (2D·3D 노심이 함께 사용)
window.mdMX=function(fd,ny,now,dt){mdMX.sv=SV2;const M=mdMX.s||(mdMX.s={pv:{},av:{sn:.02,hh:.01},lsn:-9,lhh:-9});
 SV2.hat=(SV2.hat||0)*Math.pow(.004,dt);SV2.snr=(SV2.snr||0)*Math.pow(.01,dt);if(!fd){SV2.lv=(SV2.lv||0)*.9;return}
 const n=fd.length,band=(f0,f1)=>{const i0=Math.max(1,Math.floor(f0/ny*n)),i1=Math.min(n-1,Math.ceil(f1/ny*n));let s=0;for(let i=i0;i<=i1;i++){const v=fd[i]/255;s+=v*v}return s/Math.max(1,i1-i0+1)};
 const body=band(160,360),noise=band(1600,5200),hh=band(7000,15000),all=band(40,12000);SV2.lv=Math.sqrt(all);
 const fx=(k,v)=>{const h=M.pv[k]||(M.pv[k]=[]);h.push([now,v]);while(h.length>2&&h[1][0]<=now-.05)h.shift();const p=h[0][0]<=now-.03?h[0][1]:v;return Math.max(0,v-p)};
 const fsn=fx('b',body)*.6+fx('n',noise)*1.4,fhh=fx('h',hh);
 M.av.sn+=(fsn-M.av.sn)*.05;M.av.hh+=(fhh-M.av.hh)*.05;
 if(fsn>Math.max(.012,M.av.sn*2.6)&&noise>.02&&now-M.lsn>.13){M.lsn=now;SV2.snr=Math.min(1,fsn*14);(SV2.rin=SV2.rin||[]).push(now);if(SV2.rin.length>3)SV2.rin.shift();SV2.snN=(SV2.snN||0)+1}
 if(fhh>Math.max(.006,M.av.hh*2.4)&&hh>.008&&now-M.lhh>.06){M.lhh=now;SV2.hat=Math.min(1,.35+fhh*30);SV2.hatN=(SV2.hatN||0)+1}};
// ── 앱 연결: 3D 엔진을 백그라운드에서 받고, 노심 그리기 중간에 3D 그림을 끼워 넣음
window.C3D={on:false,k:null,cv:null,want:(()=>{try{return localStorage.getItem('mdv2-core3d')!=='0'}catch(e){return true}})(),
 set(v){this.want=v;try{localStorage.setItem('mdv2-core3d',v?'1':'0')}catch(e){}if(v)this.init();else this.on=false},
 suspendForLab(){this.labPaused=true;this.on=false;const k=this.k,cv=this.cv;this.k=null;this.cv=null;
  try{k?.stop()}catch(_){}if(cv){cv.width=1;cv.height=1}},
 resumeAfterLab(){if(!this.labPaused)return;this.labPaused=false;if(this.want)this.init()},
 init(){if(this.labPaused)return;if(!this.want){this.on=false;return}if(this.k){this.on=true;return}if(this.busy)return;
  try{const c=document.createElement('canvas'),g=c.getContext('webgl2')||c.getContext('webgl');if(!g)return;try{const x=g.getExtension('WEBGL_lose_context');x&&x.loseContext()}catch(e){}}catch(e){return}
  this.busy=1;const go=()=>{if(this.labPaused){this.busy=0;return}try{const q=(Math.min(innerWidth,innerHeight)<700||(navigator.hardwareConcurrency||8)<=4)?.75:1;this.cv=document.createElement('canvas');this.k=mdCore3D(this.cv,{q,rods,hi:!!(window.MDP&&MDP.cur==='hi')});this.on=this.want;this.busy=0;const cv0=this.cv;cv0.addEventListener('webglcontextlost',e=>{e.preventDefault();if(this.cv!==cv0)return;this.on=false;this.k=null;this.cv=null;this.busy=0;console.warn('C3D context lost → 2D core, retry');setTimeout(()=>{if(!this.k)this.init()},1200)})}catch(e){console.warn('C3D',e);this.on=false;this.busy=0}};
  if(window.MDGL)return go();if(!document.querySelector('script[src="mdgl.js"]')){const s=document.createElement('script');s.src='mdgl.js';s.async=true;document.head.appendChild(s)}
  let n=0;const iv=setInterval(()=>{if(window.MDGL){clearInterval(iv);go()}else if(++n>60){clearInterval(iv);this.busy=0}},250)},
 draw(g,st){if(st.R<24)return;try{st.tk=this.tk;st.tkr=this.tkr;st.rip=SV2.rip;st.rin=SV2.rin;st.hat=SV2.hat;st.hatN=SV2.hatN;st.snr=SV2.snr;st.cen=SV2.cen;st.cenE=SV2.cenE;st.lv=SV2.lv;this.acc=(this.acc||0)+(st.dt||.016);this.fc=(this.fc||0)+1;if(!(window.MDP&&MDP.L.half&&this.fc%2)){st.dt=Math.min(.05,this.acc);this.acc=0;this.k.frame(st)}const [bw,bh]=this.k.box();g.drawImage(this.cv,-bw/2,-bh*.56,bw,bh)}catch(e){console.warn('C3D draw',e);this.on=false}}};
setTimeout(()=>{if(!document.getElementById('mdSplash'))C3D.init()},400);
{const b=document.getElementById('vCore3d');if(b){b.classList.toggle('on',C3D.want);b.addEventListener('click',()=>{C3D.set(!C3D.want);b.classList.toggle('on',C3D.want)})}}

{const box=document.getElementById('vPerf');if(box){const now=document.getElementById('vPerfNow'),NM={hi:'높음',mid:'보통',lo:'가벼움'},tr=x=>(window.mdTr?mdTr(x):x);
 const ui=()=>{box.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.perf===MDP.mode));if(now)now.textContent=MDP.mode==='auto'?tr('지금')+': '+tr(NM[MDP.cur]):''};
 box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;MDP.set(b.dataset.perf);ui()});MDP.on(ui);ui()}}
