// ---------- 3D 노심 (초록 형광 터미널 톤) ----------
// mdCore3D(canvas,{q}) → {frame(st), size(), stop()}
// st: {now, dt, heat, kick, melted, scr, play, col:[r,g,b], band(d)->0..1, lit(ci)->0..1, rip:[t...], sweep, cx, cy, R, W, H}
window.mdCore3D=function(cv,opt){
 opt=opt||{};const G=window.MDGL,T3=G.THREE,q=opt.q||1;
 const R=new T3.WebGLRenderer({canvas:cv,antialias:q>=1,alpha:true,powerPreference:'high-performance'});
 R.setClearColor(0x000000,0);
 const S=new T3.Scene(),cam=new T3.PerspectiveCamera(28,1,1,400);
 const U=10; // 노심 반지름(장면 단위)
 const C3=new T3.Color(),tmpC=new T3.Color();
 const add=T3.CustomBlending;const glowB=m=>{m.blending=T3.CustomBlending;m.blendEquation=T3.AddEquation;m.blendSrc=T3.SrcAlphaFactor;m.blendDst=T3.OneFactor;m.blendSrcAlpha=T3.ZeroFactor;m.blendDstAlpha=T3.OneFactor;return m};
 // ── 연료봉 배열: 앱과 같은 육각 격자
 const rods=opt.rods;rods.forEach(o=>{if(o.d==null)o.d=Math.min(1,Math.hypot(o.x,o.y)/.93);o.a=Math.atan2(o.y,o.x)});
 const fuel=rods.filter(o=>!o.ctl),ctl=rods.filter(o=>o.ctl);
 const P=o=>[o.x*U,o.y*U];
 // ── 바닥판: 어두운 원판 + 동심원 + 눈금 + 방사선
 const root=new T3.Group();S.add(root);
 const plate=new T3.Mesh(new T3.CircleGeometry(U*1.12,96),new T3.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.72}));plate.rotation.x=-Math.PI/2;plate.position.y=-.02;root.add(plate);
 function lines(pts,mat){const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pts,3));return new T3.LineSegments(g,mat)}
 const circ=(r,y,n,out)=>{for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283;out.push(Math.cos(a)*r,y,Math.sin(a)*r,Math.cos(b)*r,y,Math.sin(b)*r)}return out};
 const gridM=new T3.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.22,depthWrite:false});
 const gp=[];[1.12,1.0,.72,.44,.18].forEach(k=>circ(U*k,0,128,gp));for(let i=0;i<72;i++){const a=i/72*6.283,r1=U*1.12,r2=U*(i%6?1.17:1.24);gp.push(Math.cos(a)*r1,0,Math.sin(a)*r1,Math.cos(a)*r2,0,Math.sin(a)*r2)}
 for(let i=0;i<12;i++){const a=i/12*6.283;gp.push(Math.cos(a)*U*.2,0,Math.sin(a)*U*.2,Math.cos(a)*U*1.0,0,Math.sin(a)*U*1.0)}
 glowB(gridM);const grid=lines(gp,gridM);root.add(grid);
 // ── 원자로 용기 벽: 아래로 내려가는 원통 (위는 밝고 아래로 사라짐)
 const vw=[],vc=[];const VH=4.2;circ(U*1.12,0,128,vw);circ(U*1.12,-VH,128,vw);for(let i=0;i<vw.length/3;i++)vc.push(1,1,1);
 const nv=vw.length/3;for(let i=0;i<vc.length/3;i++){}
 const wallG=new T3.BufferGeometry();
 {const p=[],c=[];circ(U*1.12,0,128,p);for(let i=0;i<256;i++)c.push(1,1,1);const p2=[];circ(U*1.12,-VH,128,p2);for(const v of p2)p.push(v);for(let i=0;i<256;i++)c.push(.25,.25,.25);
  for(let i=0;i<36;i++){const a=i/36*6.283,x=Math.cos(a)*U*1.12,z=Math.sin(a)*U*1.12;p.push(x,0,z,x,-VH,z);c.push(.8,.8,.8,0,0,0)}
  wallG.setAttribute('position',new T3.Float32BufferAttribute(p,3));wallG.setAttribute('color',new T3.Float32BufferAttribute(c,3))}
 const wallM=glowB(new T3.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.35,depthWrite:false}));const wall=new T3.LineSegments(wallG,wallM);root.add(wall);
 // 벽 안쪽 은은한 면 (위가 밝음)
 const shellM=new T3.ShaderMaterial({transparent:true,depthWrite:false,side:T3.DoubleSide,uniforms:{uC:{value:new T3.Color()},uI:{value:.2}},
  vertexShader:'varying float vY;void main(){vY=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 uC;uniform float uI;varying float vY;void main(){float k=smoothstep(-'+VH.toFixed(1)+',0.,vY);gl_FragColor=vec4(uC*k*k*uI,1.);}'});
 glowB(shellM);const shell=new T3.Mesh(new T3.CylinderGeometry(U*1.12,U*1.12,VH,96,1,true),shellM);shell.position.y=-VH/2;root.add(shell);
 // ── 연료봉 (인스턴스): 아래가 어둡고 위가 밝은 기둥
 const rodMat=k=>{const m=glowB(new T3.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}));
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vH;').replace('#include <begin_vertex>','#include <begin_vertex>\nvH=position.y+.5;');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vH;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=(.08+.92*pow(vH,'+k+'))+step(.94,vH)*.6;')};return m};
 const fG=new T3.CylinderGeometry(.2,.2,1,8,1,false);
 const fuelM=new T3.InstancedMesh(fG,rodMat('2.2'),fuel.length);fuelM.instanceColor=new T3.InstancedBufferAttribute(new Float32Array(fuel.length*3),3);root.add(fuelM);
 // ── 제어봉: 굵은 기둥이 위로 뽑혀 올라옴 + 꼭대기 고리
 const cG=new T3.CylinderGeometry(.3,.3,1,12,1,false);
 const ctlM=new T3.InstancedMesh(cG,rodMat('1.2'),ctl.length);ctlM.instanceColor=new T3.InstancedBufferAttribute(new Float32Array(ctl.length*3),3);root.add(ctlM);
 const capG=new T3.TorusGeometry(.62,.07,6,24);capG.rotateX(Math.PI/2);
 const capM=new T3.InstancedMesh(capG,glowB(new T3.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false})),ctl.length);capM.instanceColor=new T3.InstancedBufferAttribute(new Float32Array(ctl.length*3),3);root.add(capM);
 // 제어봉 가이드 선 (바닥에서 위로)
 const guideM=glowB(new T3.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.18,depthWrite:false}));{const p=[];ctl.forEach(o=>{const [x,z]=P(o);p.push(x,0,z,x,7.4,z)});root.add(lines(p,guideM))}
 // 제어봉 구멍 (바닥판의 고리)
 {const p=[];ctl.forEach(o=>{const [x,z]=P(o);for(let i=0;i<16;i++){const a=i/16*6.283,b=(i+1)/16*6.283;p.push(x+Math.cos(a)*.62,0.01,z+Math.sin(a)*.62,x+Math.cos(b)*.62,0.01,z+Math.sin(b)*.62)}});root.add(lines(p,gridM))}
 // ── 체렌코프 빛 기둥 + 바닥 빛무리
 const glowM=new T3.ShaderMaterial({transparent:true,depthWrite:false,side:T3.DoubleSide,uniforms:{uC:{value:new T3.Color()},uI:{value:0},uT:{value:0}},
  vertexShader:'varying vec2 vU;varying vec3 vN,vV;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 uC;uniform float uI,uT;varying vec2 vU;varying vec3 vN,vV;void main(){float f=pow(abs(dot(vN,vV)),1.6);float k=pow(1.-vU.y,1.8)*(.85+.15*sin(vU.x*40.+uT*3.));gl_FragColor=vec4(uC*f*k*uI*.5,1.);}'});
 glowB(glowM);const pillar=new T3.Mesh(new T3.CylinderGeometry(U*.55,U*.85,9,48,1,true),glowM);pillar.position.y=4.5;root.add(pillar);
 const dotC=document.createElement('canvas');dotC.width=dotC.height=128;{const g=dotC.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128)}
 const dotT=new T3.CanvasTexture(dotC);
 const pool=new T3.Mesh(new T3.PlaneGeometry(U*3.2,U*3.2),glowB(new T3.MeshBasicMaterial({map:dotT,transparent:true,depthWrite:false,opacity:.5})));pool.rotation.x=-Math.PI/2;pool.position.y=.03;root.add(pool);
 // ── 킥 파동 고리 (바닥판 위로 퍼짐)
 const ringG=(()=>{const p=[];circ(1,0,96,p);const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));return g})();
 const rings=[...Array(4)].map(()=>{const m=new T3.LineSegments(ringG,glowB(new T3.LineBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false})));m.position.y=.05;root.add(m);return m});
 // ── 레이더: 회전하는 부채꼴
 const sweepM=new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uC:{value:new T3.Color()},uA:{value:0},uI:{value:.25}},
  vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 uC;uniform float uA,uI;varying vec2 vP;void main(){float a=atan(vP.y,vP.x);float d=mod(uA-a,6.2832);float r=length(vP)/'+(U*1.12).toFixed(2)+';float k=exp(-d*3.)*step(r,1.)*(.4+.6*r);gl_FragColor=vec4(uC*k*uI,1.);}'});
 glowB(sweepM);const sweep=new T3.Mesh(new T3.CircleGeometry(U*1.12,96),sweepM);sweep.rotation.x=-Math.PI/2;sweep.position.y=.04;root.add(sweep);
 // ── 불꽃 입자 (뜨거울 때 위로)
 const NP=q<1?140:260,pp=new Float32Array(NP*3),ps=[...Array(NP)].map(()=>({a:Math.random()*6.283,r:Math.sqrt(Math.random())*U,y:Math.random()*10,v:1+Math.random()*3}));
 const pG=new T3.BufferGeometry();pG.setAttribute('position',new T3.BufferAttribute(pp,3));
 const pM=glowB(new T3.PointsMaterial({map:dotT,size:.5,transparent:true,depthWrite:false,opacity:0}));root.add(new T3.Points(pG,pM));
 // ── 크기·카메라: 앱의 노심 위치(cx,cy,R)에 정확히 겹치게
 let W=1,H=1,BW=0,BH=0,DPR=1;
 function size(w,h){W=w;H=h}
 function box(Rb){const bw=Math.ceil(Rb*3.1/8)*8,bh=Math.ceil(Rb*3.5/8)*8;if(Math.abs(bw-BW)>8||Math.abs(bh-BH)>8){BW=bw;BH=bh;DPR=Math.min(q<1?1.25:1.6,devicePixelRatio||1)*(q<1?.85:1);R.setPixelRatio(DPR);R.setSize(BW,BH,false)}}
 const M4=new T3.Matrix4(),O=new T3.Object3D();
 function frame(st){const {now,heat,kick,melted,scr}=st,col=st.col||[120,255,170];
  C3.setRGB(col[0]/255,col[1]/255,col[2]/255);
  // 카메라: 앱 화면의 노심 원(cx,cy,R)에 바닥판 반지름이 맞도록 거리 계산 + 약간 비스듬히
  W=st.W;H=st.H;box(st.R/(1+.06*(st.kick||0)));cam.aspect=W/H;
  const pitch=(st.pitch??54)*Math.PI/180,fovY=cam.fov*Math.PI/180,pxPerUnit=st.R/U*.93;const D=(H/2)/Math.tan(fovY/2)/pxPerUnit;
  const jx=melted?(Math.random()-.5)*.25:0,jy=melted?(Math.random()-.5)*.25:0,drift=Math.sin(now*.23)*.6;
  cam.position.set(Math.sin(drift*.05)*D*Math.cos(pitch)+jx,Math.sin(pitch)*D+jy,Math.cos(drift*.05)*D*Math.cos(pitch));cam.lookAt(jx,0,jy);
  st.bx=st.cx-BW/2;st.by=st.cy-BH*.62;cam.setViewOffset(W,H,(W/2-st.cx)+st.bx,(H/2-st.cy+st.R*.12)+st.by,BW,BH);cam.updateProjectionMatrix();
  const hot=Math.min(1,heat*1.1),kk=kick||0;
  gridM.color.copy(C3);guideM.color.copy(C3);gridM.opacity=.16+.12*hot;wallM.color.copy(C3);wallM.opacity=.28+.2*hot;shellM.uniforms.uC.value.copy(C3);shellM.uniforms.uI.value=.12+.35*hot+.2*kk;
  // 킥 파동
  const rip=st.rip||[];rings.forEach((m,i)=>{const t0=rip[rip.length-1-i];if(t0==null){m.material.opacity=0;return}const e=(now-t0)/.9;if(e<0||e>1){m.material.opacity=0;return}m.scale.setScalar(U*Math.min(1.12,(now-t0)*1.9));m.material.color.copy(C3);m.material.opacity=(1-e)*.9});
  // 연료봉
  fuel.forEach((o,i)=>{const [x,z]=P(o);const e=o.sp||0,w=o.rp||0,bb=o.b??.3;
   const h=.35+e*1.9+w*1.5+hot*.5+(melted?Math.random()*2:0);O.position.set(x,h/2,z);O.scale.set(1,h,1);O.updateMatrix();fuelM.setMatrixAt(i,O.matrix);
   const b=Math.min(1.5,.1+bb*1.1+(o.hot||0)*.4);if(o.sc>0)tmpC.setRGB(1,.75,.35).multiplyScalar(.5+o.sc);else tmpC.copy(C3).multiplyScalar(b);fuelM.setColorAt(i,tmpC)});
  fuelM.instanceMatrix.needsUpdate=true;fuelM.instanceColor.needsUpdate=true;
  // 제어봉: 삽입(차가움)=낮게, 인출(뜨거움)=높이 · 긴급정지 시 쾅 떨어짐
  const ins=Math.max(scr||0,1-Math.min(1,heat*1.15));
  ctl.forEach((o,i)=>{const [x,z]=P(o),lit=Math.min(1.2,o.lit||0);const top=.5+(1-ins)*6.2+(melted?Math.sin(now*30+i)*.3:0);const len=top+VH*.6;
   O.position.set(x,top-len/2,z);O.scale.set(1,len,1);O.updateMatrix();ctlM.setMatrixAt(i,O.matrix);tmpC.copy(C3).multiplyScalar(.22+.45*lit+(scr>0?.8*scr:0));ctlM.setColorAt(i,tmpC);
   O.position.set(x,top+.02,z);O.scale.setScalar(1+.35*lit);O.updateMatrix();capM.setMatrixAt(i,O.matrix);tmpC.copy(C3).multiplyScalar(.5+1.2*lit+(scr>0?1.5*scr:0));capM.setColorAt(i,tmpC)});
  ctlM.instanceMatrix.needsUpdate=true;ctlM.instanceColor.needsUpdate=true;capM.instanceMatrix.needsUpdate=true;capM.instanceColor.needsUpdate=true;
  // 빛 기둥 · 빛무리 · 레이더 · 불꽃
  glowM.uniforms.uC.value.copy(C3);glowM.uniforms.uI.value=.15+hot*1.1+kk*.6+(melted?1.5:0);glowM.uniforms.uT.value=now;pillar.scale.set(1,.6+hot*.8+kk*.3,1);pillar.position.y=4.5*pillar.scale.y;
  pool.material.color.copy(C3);pool.material.opacity=.25+hot*.5+kk*.3;
  sweepM.uniforms.uC.value.copy(C3);sweepM.uniforms.uA.value=-(st.sweep??now*1.3);sweepM.uniforms.uI.value=st.play?.35:.18;
  pM.color.copy(C3);pM.opacity=Math.max(0,hot-.45)*1.4+(melted?.8:0);const pv=(st.dt||.016)*(1+hot*2);
  for(let i=0;i<NP;i++){const p=ps[i];p.y+=p.v*pv;if(p.y>12){p.y=0;p.a=Math.random()*6.283;p.r=Math.sqrt(Math.random())*U}pp[i*3]=Math.cos(p.a)*p.r;pp[i*3+1]=p.y;pp[i*3+2]=Math.sin(p.a)*p.r}pG.attributes.position.needsUpdate=true;
  R.render(S,cam)}
 function stop(){R.dispose()}
 return {frame,size,stop,box:()=>[BW,BH]}
};

// ── 앱 연결: 3D 엔진을 백그라운드에서 받고, 노심 그리기 중간에 3D 그림을 끼워 넣음
window.C3D={on:false,k:null,cv:null,want:(()=>{try{return localStorage.getItem('mdv2-core3d')!=='0'}catch(e){return true}})(),
 set(v){this.want=v;try{localStorage.setItem('mdv2-core3d',v?'1':'0')}catch(e){}if(v)this.init();else this.on=false},
 init(){if(!this.want){this.on=false;return}if(this.k){this.on=true;return}if(this.busy)return;
  try{const c=document.createElement('canvas');if(!(c.getContext('webgl2')||c.getContext('webgl')))return}catch(e){return}
  this.busy=1;const go=()=>{try{const q=(Math.min(innerWidth,innerHeight)<700||(navigator.hardwareConcurrency||8)<=4)?.75:1;this.cv=document.createElement('canvas');this.k=mdCore3D(this.cv,{q,rods});this.on=this.want}catch(e){console.warn('C3D',e);this.on=false}};
  if(window.MDGL)return go();if(!document.querySelector('script[src="mdgl.js"]')){const s=document.createElement('script');s.src='mdgl.js';s.async=true;document.head.appendChild(s)}
  let n=0;const iv=setInterval(()=>{if(window.MDGL){clearInterval(iv);go()}else if(++n>60){clearInterval(iv);this.busy=0}},250)},
 draw(g,st){if(st.R<24)return;try{this.k.frame(st);const [bw,bh]=this.k.box();g.drawImage(this.cv,-bw/2,-bh*.62,bw,bh)}catch(e){console.warn('C3D draw',e);this.on=false}}};
setTimeout(()=>C3D.init(),400);

{const b=document.getElementById('vCore3d');if(b){b.classList.toggle('on',C3D.want);b.addEventListener('click',()=>{C3D.set(!C3D.want);b.classList.toggle('on',C3D.want)})}}
