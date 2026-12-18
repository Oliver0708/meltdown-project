// ---------- 타이틀 배경 (3D): 원자로가 전기를 대는 밤의 도시 ----------
// 비에 젖은 거리 · 길 건너 건물들 · 끝없이 이어지는 도시. 마지막에 모니터 형광색 한 가지로 물들여 CRT 감시 화면처럼
// mood: -1 정전(텅 빈 거리) · 0 침울(구부정한 사람, 우산, 희미한 폰, 낡은 차, 비) · 1 전기가 돌아온 활기찬 도시
window.mdCity3DNext=function(host,opt){opt=opt||{};const G=window.MDGL,T=G.THREE,lite=!!opt.lite,PR=opt.pr||1.5;
 const cv=document.createElement('canvas');cv.className='tt-bg3';host.insertBefore(cv,host.firstChild);
 const R=new T.WebGLRenderer({canvas:cv,antialias:!lite,alpha:false,powerPreference:'high-performance'});R.setClearColor(0x000000,1);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.1;
 const S=new T.Scene();S.fog=new T.FogExp2(0x000000,.012);const cam=new T.PerspectiveCamera(42,1,.1,600);
 let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const now=()=>performance.now()/1000;let target=0,prevT=0,tChg=0,mood=0,burst=0,run=false,last=now(),col=new T.Color('#7dff9a'),colT=0;
 const tgt=d=>(now()-tChg>d?target:prevT);
 // [개선 1] 빛의 물결: 켜질 땐 가운데서 바깥으로, 꺼질 땐 가장자리에서 안쪽으로. 사람도 이 물결이 닿는 순간 반응
 let WV=30,rise=true,BT=0;const wd=ax=>rise?Math.min(1.6,ax/WV):Math.min(1.2,Math.max(0,26-ax)/45);
 const fogU={uFogD:{value:.012},uFogC:{value:new T.Color(0,0,0)}};
 // ── 건물 셰이더: 창문 격자를 셰이더로. 창마다 문턱값이 있어 전력(uPw)이 오르면 하나씩 켜짐
 const bVS=`attribute float aPw;attribute float aSeed;varying vec3 vW;varying vec3 vN;varying float vPw;varying float vSeed;varying float vFog;varying vec2 vUv;
  void main(){vec4 w=modelMatrix*${'instanceMatrix'}*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix*instanceMatrix)*normal);vPw=aPw;vSeed=aSeed;vUv=uv;vec4 mv=viewMatrix*w;vFog=-mv.z;gl_Position=projectionMatrix*mv;}`;
 const bFS=`uniform float uT;uniform float uFogD;uniform vec3 uFogC;uniform float uWin;varying vec3 vW;varying vec3 vN;varying float vPw;varying float vSeed;varying float vFog;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+vSeed*13.7)*43758.5453);}
  void main(){vec3 c=vec3(.022,.024,.027);float up=step(.6,vN.y);
   vec2 q=abs(vN.x)>.5?vec2(vW.z,vW.y):vec2(vW.x,vW.y);q.y-=1.2;vec2 cell=floor(q/vec2(2.1,3.3)*uWin);vec2 f=fract(q/vec2(2.1,3.3)*uWin);
   float win=step(.16,f.x)*step(f.x,.84)*step(.2,f.y)*step(f.y,.82)*step(0.,q.y)*(1.-up);
   float th=h(cell),lit=step(th,mix(.07,.66,clamp(vPw,0.,1.))*(1.-clamp(-vPw,0.,1.)));
   float fl=step(.93,h(cell+7.))*step(vPw,.45)*step(.3,sin(uT*(6.+th*9.)+th*40.));lit*=1.-fl;
   float warm=.25+1.1*h(cell+3.)*h(cell+11.),blind=.7+.3*step(.5,h(cell+5.))*smoothstep(.3,.7,f.y);
   vec3 glass=vec3(.02,.025,.03)+vec3(.05)*smoothstep(.2,.9,f.y)*(.3+.7*h(cell+9.));
   c=mix(c,glass,win);c+=win*lit*vec3(1.,.82,.6)*warm*blind*(.32+.3*clamp(vPw,0.,1.));
   float fb=(1.-step(.06,fract(q.y/3.3)))*(1.-up)*step(0.,q.y),pil=(1.-step(.05,fract(q.x/6.3)))*(1.-up);c+=vec3(.03)*fb+vec3(.02)*pil;c+=vec3(.012)*smoothstep(0.,40.,vW.y)*(1.-up);
   c+=up*vec3(.01);float fg=1.-exp(-uFogD*uFogD*vFog*vFog);gl_FragColor=vec4(mix(c,uFogC,fg),1.);}`;
 function towers(list){const geo=new T.BoxGeometry(1,1,1);geo.translate(0,.5,0);const n=list.length,m=new T.ShaderMaterial({uniforms:{uT:{value:0},uWin:{value:1},...fogU},vertexShader:bVS,fragmentShader:bFS});
  const im=new T.InstancedMesh(geo,m,n),pw=new Float32Array(n),sd=new Float32Array(n),O=new T.Object3D();
  list.forEach((b,i)=>{O.position.set(b.x,0,b.z);O.scale.set(b.w,b.h,b.d);O.updateMatrix();im.setMatrixAt(i,O.matrix);sd[i]=rnd()*10});
  geo.setAttribute('aPw',new T.InstancedBufferAttribute(pw,1));geo.setAttribute('aSeed',new T.InstancedBufferAttribute(sd,1));S.add(im);return {im,pw,list,m}}
 // 길 건너 건물 줄 + 뒤쪽 도시 세 겹
 const rows=[];const row=(z,xs,wmin,wmax,hmin,hmax,dmin,dmax)=>{const L=[];let x=-xs;while(x<xs){const w=wmin+rnd()*(wmax-wmin);L.push({x:x+w/2,z:z-(dmin+rnd()*(dmax-dmin))/2,w:w*.96,h:hmin+rnd()*(hmax-hmin),d:dmin+rnd()*(dmax-dmin)});x+=w}return L};
 const front=row(-6,70,7,15,10,32,8,12),mid=row(-34,140,9,20,20,60,10,16),back=row(-80,260,12,26,35,110,14,20),far=row(-150,420,16,34,50,170,18,24);
 [front,mid,back,far].forEach(L=>L.forEach(b=>{b.ax=Math.abs(b.x);b.dz=b.z<-60?.25:0;b.dly=Math.min(1.6,b.ax/60)+b.dz}));
 const TW=[towers(front),towers(mid),towers(back),towers(far)];
 // 바닥: 젖은 도로 · 인도. 진짜 거울 반사를 빗물 물결로 일렁이게 (가벼움이면 반사 없이)
 const RQ=opt.refl==null?(lite?0:.5):opt.refl;let refl=null,roadM=null;
 const groundGeo=new T.PlaneGeometry(400,60);
 if(RQ>0&&G.Reflector){refl=new G.Reflector(groundGeo,{textureWidth:512,textureHeight:512,clipBias:.003,shader:{uniforms:{color:{value:new T.Color(0x7f7f7f)},tDiffuse:{value:null},textureMatrix:{value:null},uT:{value:0},uWet:{value:1},...fogU},
  vertexShader:'uniform mat4 textureMatrix;varying vec4 vUv;varying vec3 vW;varying float vFog;void main(){vUv=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mv=viewMatrix*w;vFog=-mv.z;gl_Position=projectionMatrix*mv;}',
  fragmentShader:`uniform sampler2D tDiffuse;uniform float uT;uniform float uWet;uniform float uFogD;uniform vec3 uFogC;varying vec4 vUv;varying vec3 vW;varying float vFog;
   float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
   void main(){vec2 p=vW.xz;float side=step(8.5,p.y)+step(p.y,-2.2);
    float pud=smoothstep(.45,.7,n(p*.35+3.))*(1.-side*.5);
    vec2 cell=floor(p*1.6),fc=fract(p*1.6)-.5;float t0=h(cell)*6.,ph=fract(uT*.9+t0),rr=length(fc)-ph*.45,ring=(1.-smoothstep(0.,.04,abs(rr)))*(1.-ph)*uWet;
    vec2 d=vec2(n(p*2.+uT*.6)-.5,n(p*2.3-uT*.5)-.5)*.024*uWet+fc*ring*.04;
    vec4 uv=vUv;uv.xy+=d*uv.w;vec3 r=texture2DProj(tDiffuse,uv).rgb;
    float k=mix(.5,.18,side)+pud*.4;vec3 base=mix(vec3(.011,.012,.014),vec3(.03,.031,.034),side)*(.8+.4*n(p*4.));
    float lane=(1.-side)*step(abs(p.y-3.9),.07)*step(.5,fract(p.x/6.));base+=lane*vec3(.08);
    vec3 col=base+r*k*(.35+.65*uWet)+ring*.02;float fg=1.-exp(-uFogD*uFogD*vFog*vFog);gl_FragColor=vec4(mix(col,uFogC,fg),1.);}`}});
  refl.rotation.x=-Math.PI/2;refl.position.set(0,0,4);S.add(refl)}
 else{roadM=new T.MeshStandardMaterial({color:0x07080a,roughness:.22,metalness:.35});const road=new T.Mesh(groundGeo,roadM);road.rotation.x=-Math.PI/2;road.position.set(0,0,4);S.add(road)}
 const curbM=new T.MeshStandardMaterial({color:0x1a1b1f,roughness:.6});[[8.5],[-2.2]].forEach(([z])=>{const cb=new T.Mesh(new T.BoxGeometry(400,.14,.28),curbM);cb.position.set(0,.07,z);S.add(cb)});
 // 빛 번짐용 텍스처(원형 그라디언트)
 const gC=document.createElement('canvas');gC.width=gC.height=128;{const g=gC.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128)}
 const glowT=new T.CanvasTexture(gC);
 const sC=document.createElement('canvas');sC.width=32;sC.height=256;{const g=sC.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.15,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,32,256);const h=g.createLinearGradient(0,0,32,0);h.addColorStop(0,'rgba(0,0,0,1)');h.addColorStop(.5,'rgba(0,0,0,0)');h.addColorStop(1,'rgba(0,0,0,1)');g.globalCompositeOperation='destination-out';g.fillStyle=h;g.fillRect(0,0,32,256)}
 const streakT=new T.CanvasTexture(sC);
 const addM=(c,o,tex)=>new T.MeshBasicMaterial({color:c,map:tex||glowT,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,fog:false});
 // 젖은 바닥에 길게 비친 빛줄기
 const streak=(x,z,w,len,c,o)=>{const m=new T.Mesh(new T.PlaneGeometry(w,len),addM(c,o,streakT));m.rotation.x=-Math.PI/2;m.position.set(x,.02,z+len/2);S.add(m);return m};
 // ── 가로등
 const poleM=new T.MeshStandardMaterial({color:0x141518,roughness:.6,metalness:.6});const lamps=[];
 const lampPts=[];for(let x=-30;x<=30;x+=12)lampPts.push([x+(rnd()-.5)*2,9.1]);for(let x=-30;x<=30;x+=15)lampPts.push([x+(rnd()-.5)*3,-2.6]);
 lampPts.forEach(([x,z],i)=>{const gp=new T.Group();gp.position.set(x,0,z);const near=z>0,dir=near?-1:1;
  const pole=new T.Mesh(new T.CylinderGeometry(.08,.12,6.2,8),poleM);pole.position.y=3.1;gp.add(pole);const arm=new T.Mesh(new T.BoxGeometry(.12,.1,1.6),poleM);arm.position.set(0,6.1,dir*.8);gp.add(arm);
  const head=new T.Mesh(new T.BoxGeometry(.5,.16,.7),poleM);head.position.set(0,6.0,dir*1.5);gp.add(head);
  const bulbM=new T.MeshBasicMaterial({color:0xfff1d6});const bulb=new T.Mesh(new T.BoxGeometry(.42,.05,.6),bulbM);bulb.position.set(0,5.9,dir*1.5);gp.add(bulb);
  const halo=new T.Sprite(new T.SpriteMaterial({map:glowT,color:0xfff1d6,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.8}));halo.scale.set(3.2,3.2,1);halo.position.set(0,5.85,dir*1.5);gp.add(halo);
  const coneM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uA:{value:.0}},vertexShader:'varying float vY;void main(){vY=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uA;varying float vY;void main(){float k=clamp((vY+2.9)/5.8,0.,1.);gl_FragColor=vec4(vec3(1.,.95,.84)*uA*k*k*.1,1.);}'});
  const cone=new T.Mesh(new T.ConeGeometry(2.6,5.8,24,1,true),coneM);cone.position.set(0,3.0,dir*1.5);gp.add(cone);
  const pool=new T.Mesh(new T.CircleGeometry(3.2,32),addM(0xfff1d6,.0));pool.rotation.x=-Math.PI/2;pool.position.set(0,.03,dir*1.5);gp.add(pool);
  const st=streak(x,z+dir*1.5,1.6,near?3:14,0xfff1d6,0);
  const pl=i%3===0&&!lite?new T.PointLight(0xffe7c4,0,22,1.6):null;if(pl){pl.position.set(x,5.7,z+dir*1.5);S.add(pl)}
  S.add(gp);lamps.push({bulbM,halo,coneM,pool,st,pl,th:rnd(),fl:rnd()<.45,dly:Math.min(1.6,Math.abs(x)/60),pw:0,ax:Math.abs(x),x,z:z+dir*1.5,k:0})});
 // ── 네온 간판 (길 건너 건물 1층 · 세로 간판)
 const neons=[];const NT=['HOTEL','24H','BAR','CAFE','OPEN','NOODLES','ARCADE','PHARMACY','KARAOKE','DINER'];
 front.forEach(b=>{if(rnd()<.6&&Math.abs(b.x)<60){const txt=NT[rnd()*NT.length|0],vert=rnd()<.4,c=document.createElement('canvas');c.width=vert?96:512;c.height=vert?512:128;const g=c.getContext('2d');
  g.strokeStyle='#fff';g.fillStyle='#fff';g.lineWidth=7;g.shadowColor='#fff';g.shadowBlur=14;g.strokeRect(10,10,c.width-20,c.height-20);g.font=`700 ${vert?64:78}px "Courier New",monospace`;g.textAlign='center';g.textBaseline='middle';
  if(vert){[...txt].slice(0,6).forEach((ch,k,a)=>g.fillText(ch,48,256+(k-(a.length-1)/2)*74))}else g.fillText(txt,256,68);
  const tex=new T.CanvasTexture(c),w=vert?1.1:Math.min(b.w*.7,5.5),h=vert?5:w/4,m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false}));
  m.position.set(b.x+(vert?(rnd()-.5)*b.w*.6:0),vert?7+rnd()*5:4.2+rnd()*1.5,b.z+b.d/2+.15);S.add(m);
  const gl=new T.Sprite(new T.SpriteMaterial({map:glowT,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0}));gl.scale.set(w*2.2,h*2.6,1);gl.position.copy(m.position);gl.position.z+=.2;S.add(gl);
  neons.push({m,gl,st:streak(m.position.x,-2.2,w*.6,10,0xffffff,0),th:.3+rnd()*.5,dly:b.dly,ax:b.ax,dz:b.dz,pw:0,ph:rnd()*9})}});
 // ── 사람: 관절 있는 실루엣. u=허리 편 정도
 // [개선 2] 테두리 빛을 고정값 대신 장면의 빛(가로등 · 네온 · 지나가는 전조등)이 정함. 사람마다 재질을 복제하되 셰이더 프로그램은 하나를 공유
 const rimSh=(m,k)=>{m.userData.k=parseFloat(k);return m};
 const persMat=(base,U)=>{const m=base.clone();const k=base.userData.k||.5;m.onBeforeCompile=s=>{s.uniforms.uK={value:k};s.uniforms.uRim=U.uRim;s.uniforms.uAmb=U.uAmb;s.uniforms.uLD=U.uLD;
  s.fragmentShader='uniform float uK;uniform float uRim;uniform float uAmb;uniform vec3 uLD;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n float rimF=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.2);float ndl=max(0.,dot(normal,uLD));totalEmissiveRadiance+=vec3(uK)*(uRim*(ndl*.28+rimF*ndl*1.7)+uAmb*rimF);')};m.customProgramCacheKey=()=>'mdPersonRimV2';return m};
 const bodyM=rimSh(new T.MeshStandardMaterial({color:0x1a1b1e,roughness:.6,metalness:.1}),'.55'),skinM=rimSh(new T.MeshStandardMaterial({color:0x34302c,roughness:.7}),'.45');
 const cyl=(r1,r2,h,n)=>{const g=new T.CylinderGeometry(r1,r2,h,n||10);g.translate(0,-h/2,0);return g};
 const lathe=(pts,n)=>new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),n||14);
 const coatM=rimSh(new T.MeshStandardMaterial({color:0x141518,roughness:.75,metalness:.05}),'.5'),pantM=rimSh(new T.MeshStandardMaterial({color:0x101113,roughness:.8}),'.42'),shoeM=rimSh(new T.MeshStandardMaterial({color:0x08090a,roughness:.4,metalness:.3}),'.35');
 const G_={
  tor:lathe([[.001,-.02],[.15,0],[.16,.1],[.15,.22],[.17,.36],[.2,.48],[.19,.55],[.12,.6],[.06,.62],[.001,.62]],16),
  coat:lathe([[.13,.62],[.2,.55],[.21,.4],[.19,.22],[.2,.05],[.23,-.2],[.27,-.48],[.27,-.5]],16),
  jacket:lathe([[.13,.62],[.21,.55],[.215,.38],[.2,.2],[.19,.06],[.2,-.06],[.19,-.08]],16),
  pelvis:new T.SphereGeometry(.16,12,8),neck:cyl(.05,.055,.1,8),head:new T.SphereGeometry(.112,16,12),
  hair:new T.SphereGeometry(.118,16,10,0,6.283,0,1.35),hood:new T.SphereGeometry(.16,16,10,0,6.283,0,1.9),
  brim:new T.CylinderGeometry(.19,.19,.015,20),crown:new T.CylinderGeometry(.11,.12,.12,16),
  th:cyl(.095,.072,.46),sh:cyl(.07,.05,.45),knee:new T.SphereGeometry(.072,10,8),shoe:new T.BoxGeometry(.26,.075,.1),
  ua:cyl(.062,.05,.3),fa:cyl(.05,.04,.27),elb:new T.SphereGeometry(.053,10,8),hand:new T.SphereGeometry(.045,10,8),
  pack:new G.RoundedBoxGeometry(.18,.34,.28,2,.05),bag:new G.RoundedBoxGeometry(.22,.2,.07,2,.03),strap:cyl(.012,.012,.5,4),
  phone:new T.BoxGeometry(.075,.14,.012),face:new T.SphereGeometry(.114,14,10,Math.PI/2,Math.PI,Math.PI*.3,Math.PI*.55),shadow:new T.CircleGeometry(.55,20),
  // 우산: 살대가 보이는 팔각 캐노피 + 대 + J자 손잡이
  canopy:lathe([[.001,.16],[.05,.155],[.22,.12],[.4,.05],[.55,-.04],[.64,-.13]],8),
  shaft:(()=>{const g=new T.CylinderGeometry(.011,.011,.9,6);g.translate(0,.45,0);return g})(),
  hook:new T.TorusGeometry(.045,.012,6,12,Math.PI),tip:new T.ConeGeometry(.014,.09,6)};
 G_.canopy.translate(0,.9,0);G_.tip.translate(0,1.1,0);
 // [선택] 정전 때 폰 손전등: 손에서 앞아래로 뻗는 빛 원뿔 + 바닥에 떨어진 빛
 G_.flc=(()=>{const g=new T.ConeGeometry(.7,3.4,18,1,true);g.translate(0,-1.7,0);g.rotateZ(Math.PI/2);return g})();G_.flp=new T.CircleGeometry(.85,24);
 const flVS='varying float vX;void main(){vX=position.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',flFS='uniform float uA;varying float vX;void main(){float k=clamp(1.-vX/3.4,0.,1.);gl_FragColor=vec4(vec3(1.,.97,.9)*uA*k*k*.16,1.);}';
 const shadowM=new T.MeshBasicMaterial({color:0x000000,map:glowT,transparent:true,opacity:.75,depthWrite:false});
 function mkPerson(){const P={g:new T.Group(),u:0,ph:rnd()*6,s:.9+rnd()*.2,w:.92+rnd()*.18,lw:0,U:{uRim:{value:0},uAmb:{value:.25},uLD:{value:new T.Vector3(0,1,0)}}};const MM=new Map(),pm=b=>{if(!MM.has(b))MM.set(b,persMat(b,P.U));return MM.get(b)};const L=(geo,m,p)=>{const x=new T.Mesh(geo,pm(m||bodyM));if(p)x.position.set(...p);return x};
  const coat=rnd()<.55,cm=coat?coatM:bodyM;
  P.hip=new T.Group();P.hip.position.y=.93;P.g.add(P.hip);const pv=L(G_.pelvis,pantM);pv.scale.set(.8,.55,1.15);P.hip.add(pv);
  P.tor=new T.Group();P.hip.add(P.tor);const tr=L(G_.tor,cm);tr.scale.set(.78*P.w,1,1.12*P.w);P.tor.add(tr);
  const sk=L(coat?G_.coat:G_.jacket,cm);sk.scale.set(.8*P.w,1,1.1*P.w);P.tor.add(sk);P.skirt=coat?sk:null;
  P.neck=new T.Group();P.neck.position.y=.6;P.tor.add(P.neck);P.neck.add(L(G_.neck,skinM,[0,.1,0]));
  P.head=new T.Group();P.head.position.y=.1;P.neck.add(P.head);const hd=L(G_.head,skinM,[.01,.11,0]);hd.scale.set(.95,1.12,.9);P.head.add(hd);
  P.faceM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uA:{value:0}},vertexShader:'varying vec3 vL;varying vec3 vN;void main(){vL=position;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uA;varying vec3 vL;varying vec3 vN;void main(){float k=smoothstep(.07,-.085,vL.y)*(.3+.7*max(0.,normalize(vN).x));gl_FragColor=vec4(vec3(uA*k),1.);}'});const fc=new T.Mesh(G_.face,P.faceM);fc.position.set(.012,.11,0);fc.scale.set(.97,1.14,.92);P.head.add(fc);
  const sh=new T.Mesh(G_.shadow,shadowM);sh.rotation.x=-Math.PI/2;sh.position.y=.012;P.g.add(sh);
  const hv=rnd();if(hv<.3){const h=L(G_.hood,cm,[-.02,.1,0]);h.rotation.z=.35;P.head.add(h)}else if(hv<.5){P.head.add(L(G_.brim,coatM,[0,.2,0]));P.head.add(L(G_.crown,coatM,[0,.27,0]))}else{const h=L(G_.hair,pantM,[-.01,.12,0]);h.rotation.z=.4;P.head.add(h)}
  P.legs=[-1,1].map(sd=>{const t=new T.Group();t.position.set(0,-.02,sd*.095);P.hip.add(t);t.add(L(G_.th,pantM));const k=new T.Group();k.position.y=-.46;t.add(k);k.add(L(G_.knee,pantM));k.add(L(G_.sh,pantM));
   const f=new T.Group();f.position.y=-.45;k.add(f);f.add(L(G_.shoe,shoeM,[.06,-.02,0]));return {t,k,f}});
  P.arms=[-1,1].map(sd=>{const s=new T.Group();s.position.set(0,.53,sd*.205*P.w);P.tor.add(s);s.add(L(G_.ua,cm));const e=new T.Group();e.position.y=-.3;s.add(e);e.add(L(G_.elb,cm));e.add(L(G_.fa,cm));
   const hnd=new T.Group();hnd.position.y=-.28;e.add(hnd);hnd.add(L(G_.hand,skinM));return {s,e,h:hnd}});
  if(rnd()<.35){const pk=L(G_.pack,pantM,[-.2,.3,0]);P.tor.add(pk)}else if(rnd()<.35){const b=L(G_.bag,pantM,[0,-.05,.26]);P.hip.add(b);const st=L(G_.strap,pantM,[0,.5,.14]);st.rotation.x=.5;P.tor.add(st)}
  // 폰: 오른손
  P.phoneM=new T.MeshBasicMaterial({color:0xffffff});const ph=new T.Mesh(G_.phone,P.phoneM);ph.position.set(.03,-.03,0);ph.rotation.z=1.2;P.arms[1].h.add(ph);
  P.glow=new T.Sprite(new T.SpriteMaterial({map:glowT,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.4}));P.glow.scale.set(.42,.42,1);ph.add(P.glow);
  // 우산: 왼손에 쥠 (대는 늘 수직이 되게 자세마다 반대로 돌림)
  P.umb=null;if(rnd()<.6){const u=new T.Group(),um=rimSh(new T.MeshStandardMaterial({color:0x17181c,roughness:.3,metalness:.25,side:T.DoubleSide}),'.5');
   u.add(new T.Mesh(G_.shaft,pm(shoeM)));const cp=new T.Mesh(G_.canopy,pm(um));u.add(cp);u.add(new T.Mesh(G_.tip,pm(shoeM)));const hk=new T.Mesh(G_.hook,pm(shoeM));hk.position.set(.045,0,0);hk.rotation.z=Math.PI;u.add(hk);
   P.arms[0].h.add(u);P.umb=u;P.umbTop=cp}
  P.flM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{uA:{value:0}},vertexShader:flVS,fragmentShader:flFS});P.fl=new T.Mesh(G_.flc,P.flM);P.fl.position.set(.34,1.2,.14);P.fl.visible=false;P.g.add(P.fl);
  P.fpM=addM(0xfff6e6,0);P.fp=new T.Mesh(G_.flp,P.fpM);P.fp.rotation.x=-Math.PI/2;P.fp.visible=false;P.g.add(P.fp);
  return P}
 // 발밑 물결
 const ripM=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}),rips=[...Array(18)].map(()=>{const m=new T.Mesh(new T.TorusGeometry(1,.035,4,28),ripM.clone());m.rotation.x=Math.PI/2;m.visible=false;S.add(m);return {m,t:9}});let ripI=0,rainK=0;
 function splash(x,z){const r=rips[ripI++%rips.length];r.t=0;r.m.position.set(x,.02,z);r.m.visible=true}
 const people=[],NPOOL=lite?8:14,pool=[...Array(NPOOL)].map(mkPerson);
 // 화면에 보이는 가로 범위(거리 d에서)
 const halfW=d=>Math.tan(cam.fov*Math.PI/360)*cam.aspect*d;
 const R_=Math.random;
 // 사람마다 성격: 반응 시차 · 바뀌는 속도 · 걸음 버릇 · 비/불빛에 대한 반응 방식
 function persona(P){P.react=.15+R_()*2.6;P.rate=.5+R_()*1.3;P.spd=.82+R_()*.4;P.stride=.85+R_()*.3;P.swing=.6+R_()*.8;P.slump=.8+R_()*.4;P.bobK=.7+R_()*.6;
  P.rainType=P.umb?'umb':R_()<.38?'run':R_()<.45?'hood':'ignore';P.lightType=R_()<.5?'straight':R_()<.65?'lookup':'stretch';P.glT=2+R_()*6}
 function spawnPerson(m,anyX,lead){const P=pool.find(p=>!p.on);if(!P)return null;const lane=lead?lead.lane:rnd()<.7?0:1,dir=lead?lead.dir:rnd()<.5?1:-1;P.on=true;P.dir=dir;P.lane=lane;persona(P);
  const sm=Math.max(-1,Math.min(1,target));P.seenM=sm;P.nextM=sm;P.wait=0;P.u=Math.max(0,sm)*.75;P.mode='walk';P.mt=0;P.cover=0;P.look=0;P.rot=dir>0?0:Math.PI;P.sp=0;P.pal=null;P.zOff=0;P.zT=0;P.lift=0;P.od=null;P.wk=1;P.phK=0;P.phF=0;P.skA=0;P.skV=0;P.acc=0;P.fls=0;P.hipY=null;P.lw=0;
  const rainP=Math.max(0,1-Math.max(0,sm)*1.6);P.uo=P.umb&&rainP>.2?1:0;
  if(rainP>.3){if(P.rainType==='run'){P.mode='run';P.cover=R_()<.5?2:1}else if(P.rainType==='hood')P.cover=1}
  if(sm<-.5){P.mode='dark';P.mt=5;P.flT=0;P.exitDir=dir;P.cover=0;P.fls=1}
  const hw=halfW(cam.position.z-(lane?-3.9:10.6))+1.5;P.hw=hw+2.5;
  if(lead){P.x=lead.x-dir*(.5+R_()*.3);P.z=lead.z+(lead.z>10.6?-.6:.6);P.pal=lead;lead.pal=P;P.spd=lead.spd;P.mode=lead.mode;P.cover=lead.cover&&P.cover}
  else{P.x=anyX?(rnd()*2-1)*hw*.9:(dir>0?-hw:hw);P.z=lane?-3.9+(rnd()-.5)*1.4:10.6+(rnd()-.5)*2.4;
   if(people.some(o=>o.lane===lane&&Math.abs(o.x-P.x)<1.6&&Math.abs(o.z-P.z)<.9)){P.on=false;return null}}
  P.z0=P.z;P.g.position.set(P.x,0,P.z);P.g.rotation.y=P.rot;P.g.scale.setScalar(P.s);S.add(P.g);people.push(P);
  if(!lead&&lane===0&&R_()<.22)spawnPerson(m,anyX,P);return P}
 function posePerson(P,dt,P1g,Dg){P.mt+=dt;
  // ── 각자 늦게 알아차림: 바뀐 분위기를 반응 시차만큼 지나서야 받아들임
  const gm=Math.max(-1,Math.min(1,target));if(gm!==P.nextM){P.nextM=gm;P.wait=wd(Math.abs(P.x))+(BT>0?.03+P.react*.04:.08+P.react*.16)}if(P.wait>0)P.wait-=dt;else if(P.seenM!==P.nextM){const was=P.seenM;P.seenM=P.nextM;
   if(P.seenM>.5&&was<=.5){P.wk=0;P.phF=1}
   if(P.seenM>.5&&was<=.5&&BT<=0&&P.mode==='walk'&&P.lightType!=='straight'){P.mode=P.lightType;P.mt=0}
   if(P.seenM<=.2&&was>.5&&!P.umb){if(P.rainType==='run'){P.mode='run';P.cover=R_()<.5?2:1}else if(P.rainType==='hood')P.cover=1}}
  const P1=Math.max(0,P.seenM),D=Math.max(0,-P.seenM),rainP=Math.max(0,1-P1*1.6)*(1-D*.3);
  P.u+=(P1-P.u)*Math.min(1,dt*P.rate*(BT>0?3:1)*(P1>P.u?1.3:.7));const u=P.u;
  // ── 행동 고르기
  const wantOpen=P.umb&&rainP>.2;
  if(!wantOpen)P.od=null;else if(P.od==null)P.od=R_()*.8;
  if(D>.3&&P.mode!=='run'&&P.mode!=='dark'){if(P.rainType==='run'&&R_()<.5){P.mode='run';P.cover=0}else{P.mode='dark';P.mt=0;P.cover=0;P.flT=.6+R_()*.8;P.exitDir=P.x>0?1:-1}}
  if(P.mode==='dark'&&D<.1)P.mode='walk';
  if(P.mode==='walk'){if(wantOpen&&P.uo<.5&&(P.od-=dt)<=0){P.mode='open';P.mt=0}else if(!P.umb&&P.rainType==='run'&&rainP>.45&&R_()<dt*.15){P.mode='run';P.cover=R_()<.5?2:1}else if(rainP>.2&&D<.1&&!P.pal&&R_()<dt*.03){P.mode='look';P.mt=0;P.lookT=1.6+R_()*1.6;P.back=R_()<.45}}
  else if(P.mode==='open'){if(P.mt>1.25)P.mode='walk'}
  else if(P.mode==='look'){if(P.mt>P.lookT){if(P.back){P.dir*=-1;P.rot=P.dir>0?0:Math.PI;if(P.pal){P.pal.pal=null;P.pal=null}}P.mode='walk'}}
  else if(P.mode==='lookup'){if(P.mt>2.2+P.react*.4)P.mode='walk'}
  else if(P.mode==='stretch'){if(P.mt>1.7)P.mode='walk'}
  else if(P.mode==='dark'){if(P.mt>P.flT&&P.dir!==P.exitDir){P.dir=P.exitDir;P.rot=P.dir>0?0:Math.PI;if(P.pal){P.pal.pal=null;P.pal=null}}}
  else if(P.mode==='run'&&rainP<.1&&D<.1&&P.cover){P.mode='walk';P.cover=0}
  if(rainP<.1&&P.cover&&P.mode!=='run')P.cover=0;
  const run=P.mode==='run',stop=P.mode==='open'||P.mode==='look'||P.mode==='lookup'||P.mode==='stretch'||(P.mode==='dark'&&P.mt<P.flT);
  // 몸 방향(돌아설 때 부드럽게)
  let dr=P.rot-P.g.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));P.g.rotation.y+=dr*Math.min(1,dt*5);
  const turning=Math.abs(dr)>.3;
  // ── 이동
  // [개선 3] 제자리에서 돌지 않고 걸으며 호를 그려 돌아섬
  let vT=stop?0:(run?(3.1+D*1.5)*P.spd:(.72+.85*u)*(1+D*1.8)*P.spd*(P.cover?1.35:1)*(P.mode==='dark'?.5:1))*(turning?.35:1);
  // 일행이면 보조 맞추고, 앞사람이 느리면 따라가고, 마주 오면 옆으로 비켜 감
  if(P.pal&&P.pal.on&&!stop&&vT>0){const ah=(P.pal.x-P.x)*P.dir;vT=Math.max(.25,vT+Math.max(-.35,Math.min(.35,(ah-.15)*1.2)))}
  // 앞이 막히면: 비슷한 속도면 보조를 맞추고, 멈췄거나 많이 느리면 옆으로 비켜 추월. 마주 오면 비켜 감
  P.zT*=Math.pow(.4,dt);const want=vT;for(const o of people){if(o===P||o===P.pal||o.lane!==P.lane)continue;const dx=(o.x-P.x)*P.dir,dz=(o.z+o.zOff)-(P.z+P.zOff);if(dx<=0||dx>2.6||Math.abs(dz)>.6)continue;
   if(o.dir===P.dir&&dx<1.4){if(o.sp>want*.65)vT=Math.min(vT,Math.max(o.sp,.3));else P.zT=(dz>0?-1:1)*.75}else if(o.dir!==P.dir)P.zT=(dz>0?-1:1)*.65}
  // 정체 풀기: 걷는 중인데 2초 넘게 거의 안 움직이면 옆으로 빠져나감
  if(!stop&&P.sp<.15&&want>.3){P.stuck=(P.stuck||0)+dt;if(P.stuck>2){P.zT=(P.zOff>0?-1:1)*.9;vT=Math.max(vT,.6)}}else P.stuck=0;
  P.zOff+=(P.zT-P.zOff)*Math.min(1,dt*2.5);P.g.position.z=P.z+P.zOff;
  P.acc+=(Math.max(-.09,Math.min(.09,-(vT-P.sp)*.05))-P.acc)*Math.min(1,dt*5);
  P.sp+=(vT-P.sp)*Math.min(1,dt*4);const v=Math.max(0,P.sp),ry=P.g.rotation.y;P.x+=Math.cos(ry)*v*dt;P.z-=Math.sin(ry)*v*dt;P.z+=(P.z0-P.z)*Math.min(1,dt*.8);P.g.position.x=P.x;P.g.position.z=P.z+P.zOff;
  const A=(run?.62:.2+.2*u+D*.15)*P.stride,k=6.283/(4*.91*Math.sin(A))*(run?1.15:1);P.ph+=v*dt*k;const mv=Math.min(1,v/.4),s=Math.sin(P.ph)*mv,c=Math.cos(P.ph);
  P.legs[0].t.rotation.z=s*A;P.legs[1].t.rotation.z=-s*A;
  // [개선 3] 무게 있는 걸음: 뒤꿈치로 딛고 → 발바닥 붙이고 → 발끝으로 밀어냄. 디딜 때 무릎이 살짝 받아 줌. 골반은 디딘 발 쪽으로 옮겨 가고 반대쪽이 처짐
  const fa=mv*(run?1.25:.65+.35*u);
  P.legs.forEach((l,i)=>{const q=((P.ph+i*Math.PI-Math.PI/2)%6.2832+6.2832)%6.2832;
   l.k.rotation.z=-(.05+Math.max(0,-Math.sin(q))*mv*(run?1.35:.7+.2*u)+(q<1.3?Math.sin(q/1.3*Math.PI)*(run?.24:.13)*mv:0));
   l.f.rotation.z=footP(q)*fa-(l.t.rotation.z+l.k.rotation.z)});
  P.hip.position.z=.022*c*mv*(run?.5:1);P.hip.rotation.x=-.06*c*mv*(run?.6:1);P.tor.rotation.x=.045*c*mv;
  const sg=s>0;if(sg!==P.sg&&mv>.3){P.sg=sg;if(rainK>.08&&P.lane===0)splash(P.x+P.dir*Math.abs(Math.sin(A))*.9,P.z+(sg?.1:-.1))}
  // 발이 땅에 정확히 닿도록 골반 높이를 다리 자세에서 계산 (미끄러지거나 땅에 박히지 않게)
  {const r=P.hip.rotation.x,cr=Math.cos(r),sr=Math.sin(r);let ym=9;P.legs.forEach((l,i)=>{const a1=l.t.rotation.z,a2=a1+l.k.rotation.z,a3=a2+l.f.rotation.z,zi=(i?1:-1)*.095,y=-.02-.46*Math.cos(a1)-.45*Math.cos(a2),ca=Math.cos(a3),sa=Math.sin(a3);
   for(const hx of [-.07,.19]){const yy=(y+hx*sa-.0575*ca)*cr-zi*sr;if(yy<ym)ym=yy}});
   const hy=-ym+.004+(run?.06*Math.abs(s):0);P.hipY=P.hipY==null?hy:P.hipY+(hy-P.hipY)*Math.min(1,dt*30);P.hip.position.y=P.hipY}
  P.hip.rotation.y=s*(run?.16:.1);
  P.tor.rotation.y=-s*(run?.22:.16)*P.swing;const up=P.mode==='lookup'?Math.min(1,P.mt*2)*Math.min(1,(2.6-P.mt)*2):P.mode==='stretch'?Math.sin(Math.min(1,P.mt/1.6)*Math.PI):0;if(P.wk<1)P.wk=Math.min(1,P.wk+dt/.9);const wkp=P.wk<1?Math.sin(P.wk*Math.PI)*.85:0;P.lift+=(Math.max(0,up,wkp)-P.lift)*Math.min(1,dt*8);
  P.tor.rotation.z=(run?-(P.cover?.42:.3):-(.36*(1-u)*P.slump+.04)+P.lift*(P.mode==='stretch'?.25:.12))+P.acc;
  if(P.skirt){const tg=-P.tor.rotation.z*.75+s*(run?.12:.05)-Math.min(.2,v*.05);P.skV+=((tg-P.skA)*90-P.skV*11)*dt;P.skA+=P.skV*dt;P.skirt.rotation.z=P.skA;P.skirt.rotation.x=c*.03}
  // 머리: 두리번거림
  // 두리번 · 일행과 대화 · 폰 힐끗
  P.glT-=dt;if(P.glT<0){P.glT=3+R_()*7;P.gl=1.2}if(P.gl>0)P.gl-=dt;
  const talk=P.pal&&P.pal.on&&!run?Math.max(0,Math.sin(P.mt*.9+P.react*3))*.6*(P.pal.z>P.z?-1:1)*P.dir:0;
  const lk=P.mode==='look'?Math.sin(P.mt*2.6)*.9*Math.min(1,P.mt*2):P.mode==='dark'?Math.sin(P.mt*1.1+P.react*4)*.55:talk;P.look+=(lk-P.look)*Math.min(1,dt*6);P.neck.rotation.y=P.look+s*(run?.22*P.swing-.16:.16*P.swing-.1)*.85;
  const gl=P.gl>0&&u>.5&&!run?Math.sin(Math.min(1,P.gl/1.2)*Math.PI)*.35:0;
  P.neck.rotation.z=run?-.15:-(.38*(1-u)*P.slump+.12*u)*(P.mode==='look'||talk?.3:1)-gl+P.lift*.55;P.head.rotation.z=run?-.1:-(.42*(1-u)*P.slump+.18*u)*(P.mode==='look'||talk?.2:1)-gl*.5+P.lift*.45;
  P.arms.forEach(a=>{a.s.position.x=.05*(1-u);a.s.rotation.x=0});
    const ar0=P.arms[0],ar1=P.arms[1];
  // ── 우산: 펴는 동작(들어 올림 → 팡 펼침) · 그친 비엔 걸으며 접음
  if(P.umb){if(P.mode==='open'){const t=P.mt;P.uo=t<.45?0:Math.min(1.12,(t-.45)/.22);if(t>.67)P.uo=1+.12*Math.exp(-(t-.67)*7)*Math.cos((t-.67)*24)}
   else if(wantOpen)P.uo=Math.min(1,P.uo+dt*2);else P.uo=Math.max(0,P.uo-dt*.8);
   const raise=P.mode==='open'?Math.min(1,P.mt/.4):Math.min(1,P.uo*1.6),op=Math.max(0,Math.min(1.15,P.uo));
   ar0.s.rotation.z=.55*raise+(-s*.25)*(1-raise);ar0.e.rotation.z=1.45*raise+.15*(1-raise);ar0.s.rotation.x=-.25*raise;
   const tot=P.tor.rotation.z+ar0.s.rotation.z+ar0.e.rotation.z;P.umb.rotation.z=-tot+(1-raise)*Math.PI+.3*raise;P.umb.rotation.x=.25*raise+P.acc*1.5;
   const o=Math.max(.08,op);P.umbTop.scale.set(o,1+.45*(1-Math.min(1,op)),o)}
  else if(P.cover){// 손으로 머리 가리기
   ar0.s.rotation.z=2.55;ar0.e.rotation.z=1.95;ar0.s.rotation.x=-.55;
   if(P.cover>1){ar1.s.rotation.z=2.55;ar1.e.rotation.z=1.95;ar1.s.rotation.x=.55}}
  else if(P.mode==='stretch'){ar0.s.rotation.z=2.9*P.lift;ar0.e.rotation.z=.2;ar1.s.rotation.z=2.9*P.lift;ar1.e.rotation.z=.2}
  else{ar0.s.rotation.z=-s*(run?.9:(.28+.3*u)*P.swing);ar0.e.rotation.z=run?1.3+.2*Math.sin(P.ph+.9)*mv:.18+.25*u+.16*Math.max(0,-Math.sin(P.ph-.55))*mv}
  // 폰 든 팔: 구부정하면 허리춤, 꼿꼿하면 가슴 높이. 뛸 땐 흔듦 (두 손으로 가리면 폰은 숨김)
  P.fls+=((P.mode==='dark'&&P.mt>.35?1:0)-P.fls)*Math.min(1,dt*6);
  if(P.mode==='dark'){const r=P.fls;ar1.s.rotation.z=.12+.85*r;ar1.s.rotation.x=.15;ar1.e.rotation.z=.95-.6*r}
  else if(!(P.cover>1)&&P.mode!=='stretch'){if(run&&!P.cover){ar1.s.rotation.z=s*.9;ar1.e.rotation.z=1.3}else if(run){ar1.s.rotation.z=s*.7;ar1.e.rotation.z=1.2}else{ar1.s.rotation.z=.12+.3*u;ar1.s.rotation.x=.18;ar1.e.rotation.z=.95+.75*u}}
  // [개선 1] 폰 화면은 물결이 닿는 순간 탁 켜지고 살짝 번쩍임. 얼굴엔 턱 아래에서 올라오는 폰 빛
  const showPh=!run&&!(P.cover>1),phT=P.mode==='dark'?1.25:P.seenM>.5?1:.18;P.phK+=(phT-P.phK)*Math.min(1,dt*9);P.phF=Math.max(0,P.phF-dt*2.2);const pk=showPh?P.phK+.6*P.phF:0;
  P.phoneM.color.setScalar(showPh?.04+pk:.02);P.glow.material.opacity=showPh?.08+.4*pk:0;P.faceM.uniforms.uA.value=showPh?(.03+.34*pk)*(Math.abs(P.look)<.3?1:.55):0;
  {const fo=P.fls;P.fl.visible=P.fp.visible=fo>.02;if(P.fl.visible){const a=P.look*.8;P.fl.rotation.set(0,a,-.42+Math.sin(P.mt*2.3+P.ph)*.05);P.flM.uniforms.uA.value=fo;P.fp.position.set(2.5*Math.cos(a),.03,-2.5*Math.sin(a));P.fpM.opacity=.45*fo}}
  lightP(P,P1g,Dg);
  if(P.x<-P.hw||P.x>P.hw){P.on=false;S.remove(P.g);return false}return true}
 // ── 차: nice=1 매끈한 쿠페 / 0 낡은 박스 세단
 const carM=[new T.MeshStandardMaterial({color:0x17181b,roughness:.55,metalness:.4}),new T.MeshStandardMaterial({color:0x1d2026,roughness:.18,metalness:.9})],glassM=new T.MeshStandardMaterial({color:0x050608,roughness:.08,metalness:.9}),tireM=new T.MeshStandardMaterial({color:0x050505,roughness:.9});
 function mkCar(nice){const C={g:new T.Group(),nice};const RB=G.RoundedBoxGeometry;
  const body=new T.Mesh(new RB(nice?4.6:4.1,nice?.62:.9,1.9,3,nice?.22:.08),carM[nice]);body.position.y=nice?.55:.72;C.g.add(body);
  const cab=new T.Mesh(new RB(nice?2.2:2.3,nice?.5:.78,1.7,3,nice?.25:.06),glassM);cab.position.set(nice?-.25:-.2,nice?1.05:1.5,0);if(nice)cab.scale.set(1,1,.95);C.g.add(cab);
  for(const wx of [-1.35,1.35])for(const wz of [-.92,.92]){const w=new T.Mesh(new T.CylinderGeometry(.36,.36,.25,14),tireM);w.rotation.x=Math.PI/2;w.position.set(wx,.36,wz);C.g.add(w)}
  const hlM=new T.MeshBasicMaterial({color:0xffffff});C.hl=[];[-.65,.65].forEach((z,i)=>{if(!nice&&i)return;const h=new T.Mesh(new T.BoxGeometry(.06,nice?.08:.2,nice?.5:.3),hlM);h.position.set(nice?2.3:2.06,nice?.62:.75,z);C.g.add(h);const s=new T.Sprite(new T.SpriteMaterial({map:glowT,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:nice?1:.5}));s.scale.set(nice?2.2:1.2,nice?1.2:.9,1);s.position.copy(h.position);s.position.x+=.15;C.g.add(s)});
  const tl=new T.Mesh(new T.BoxGeometry(.05,.08,nice?1.6:.25),new T.MeshBasicMaterial({color:nice?0xff5050:0x803030}));tl.position.set(nice?-2.3:-2.06,nice?.68:.8,0);C.g.add(tl);
  const beamM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uA:{value:nice?.5:.18}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uA;varying vec2 vU;void main(){float k=(1.-vU.x)*(1.-abs(vU.y-.5)*2.);gl_FragColor=vec4(vec3(1.)*uA*k*k,1.);}'});
  const beam=new T.Mesh(new T.PlaneGeometry(nice?16:7,nice?3.2:2.2),beamM);beam.rotation.x=-Math.PI/2;beam.position.set(nice?2.3+8:2.06+3.5,.05,0);C.g.add(beam);
  C.st=streak(0,0,1.4,nice?9:4,0xffffff,nice?.35:.12);return C}
 const cars=[];
 // [개선 3] 발목 각도 곡선 (q=0 뒤꿈치 닿음, 0~π 디딤, π~2π 흔듦). 양수=발끝 듦
 const sm3=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
 const footP=q=>q<.5?.22*(1-sm3(0,.5,q)):q<2.2?0:q<3.4?-.42*sm3(2.2,3.4,q):q<4.5?-.42+.47*sm3(3.4,4.5,q):.05+.17*sm3(4.5,6.2832,q);
 // [개선 2] 사람 한 명에게 닿는 빛을 모아 방향과 세기로: 가까운 가로등(가로 거리로 감쇠) + 네온 + 다가오는 전조등
 const _v=new T.Vector3(),_d=new T.Vector3();
 function lightP(P,P1g,Dg){const px=P.x,pz=P.g.position.z,py=1.3*P.s;_d.set(0,0,0);let w=0;
  for(const l of lamps){if(l.k<.01)continue;const dx=l.x-px;if(Math.abs(dx)>10)continue;const dz=l.z-pz,g=l.k*Math.exp(-dx*dx/24.5)/(1+.04*dz*dz);if(g<.003)continue;_v.set(dx,5.9-py,dz).normalize().multiplyScalar(g);_d.add(_v);w+=g}
  for(const n of neons){const o=n.m.material.opacity;if(o<.02)continue;const dx=n.m.position.x-px;if(Math.abs(dx)>8)continue;const dz=n.m.position.z-pz,g=.5*o*Math.exp(-dx*dx/18)/(1+.03*dz*dz);_v.set(dx,n.m.position.y-py,dz).normalize().multiplyScalar(g);_d.add(_v);w+=g}
  for(const C of cars){const hx=C.x+C.dir*2.3,ah=(px-hx)*C.dir;if(ah<-.5||ah>14)continue;const dz=C.z-pz,g=(C.nice?1.1:.45)*Math.exp(-Math.max(0,ah)/6)/(1+.15*dz*dz);_v.set(hx-px,.6-py,dz).normalize().multiplyScalar(g);_d.add(_v);w+=g}
  P.lw+=(w-P.lw)*.25;if(w>1e-4)_d.multiplyScalar(1/w);else _d.set(0,1,0);_d.transformDirection(cam.matrixWorldInverse);P.U.uLD.value.lerp(_d,.3).normalize();
  P.U.uRim.value=Math.min(2.2,P.lw*1.6);P.U.uAmb.value=(.2+.22*P1g)*(1-.85*Dg)}
 function spawnCar(m){const nice=m>.55?1:0,dir=rnd()<.5?1:-1,C=mkCar(nice);C.dir=dir;C.hw=halfW(cam.position.z-4)+6;C.x=dir>0?-C.hw:C.hw;C.z=dir>0?5.6:1.8;C.v=nice?15+rnd()*6:5+rnd()*2;C.g.position.set(C.x,0,C.z);C.g.rotation.y=dir>0?0:Math.PI;S.add(C.g);cars.push(C)}
 function moveCar(C,dt,t){C.x+=C.dir*C.v*dt;C.g.position.x=C.x;if(!C.nice){C.g.position.y=Math.abs(Math.sin(t*9+C.x))*.03;C.g.rotation.z=Math.sin(t*5)*.008}C.st.position.set(C.x+C.dir*2.4,.02,C.z+4.5);C.st.rotation.z=0;
  if(C.x<-C.hw-2||C.x>C.hw+2){S.remove(C.g);S.remove(C.st);C.g.traverse(o=>{o.geometry&&o.geometry.dispose()});return false}return true}
 // ── 비: 화면 앞 공간에 떨어지는 빗줄기 (셰이더로 순환)
 const NR=lite?700:1600,rp=new Float32Array(NR*6);for(let i=0;i<NR;i++){const x=(rnd()-.5)*70,y=rnd()*22,z=-6+rnd()*22;rp.set([x,y,z,x-.05,y-.55,z],i*6)}
 const rG=new T.BufferGeometry();rG.setAttribute('position',new T.BufferAttribute(rp,3));
 const rainM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:{value:0},uA:{value:.0}},vertexShader:'uniform float uT;varying float vA;void main(){vec3 p=position;p.y=mod(p.y-uT*14.,22.);vA=smoothstep(0.,2.,p.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'uniform float uA;varying float vA;void main(){gl_FragColor=vec4(vec3(.5,.55,.6)*uA*vA*.45,1.);}'});
 S.add(new T.LineSegments(rG,rainM));
 // ── 하늘: 도시 불빛이 낮은 구름에 번짐
 const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{uP:{value:0}},vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uP;varying vec3 vP;void main(){float y=normalize(vP).y;float k=exp(-max(y,0.)*7.);gl_FragColor=vec4(vec3(.55,.5,.45)*k*(.02+.09*uP),1.);}'});
 const sky=new T.Mesh(new T.SphereGeometry(500,24,12),skyM);S.add(sky);
 S.add(new T.HemisphereLight(0x8090a0,0x000000,.06));const moon=new T.DirectionalLight(0x9fb0c8,.12);moon.position.set(-20,40,30);S.add(moon);
 // ── 후처리: 블룸 → 형광 단색 + 비네트 + 잡음 + 번쩍
 const comp=new G.EffectComposer(R);comp.addPass(new G.RenderPass(S,cam));
 const bloom=new G.UnrealBloomPass(new T.Vector2(256,256),.6,.45,.32);if(!lite)comp.addPass(bloom);
 const tint=new G.ShaderPass({uniforms:{tDiffuse:{value:null},uC:{value:new T.Color()},uT:{value:0},uF:{value:0},uD:{value:0}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D tDiffuse;uniform vec3 uC;uniform float uT;uniform float uF;uniform float uD;varying vec2 vU;
   float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
   void main(){vec3 c=texture2D(tDiffuse,vU).rgb;float l=dot(c,vec3(.299,.587,.114));vec3 m=uC*l*1.15+vec3(1.)*smoothstep(.9,2.4,l)*.35;
    vec2 d=vU-.5;m*=1.-dot(d,d)*1.25;vec2 tq=vec2((vU.x-.5)*1.5,vU.y-.55);m*=1.-.55*exp(-dot(tq,tq)*10.);m+=(h(vU*vec2(913.,577.)+uT)-.5)*.035;m*=1.-uD*.55;m+=uC*uF*.9+vec3(uF*.25);gl_FragColor=vec4(max(m,0.),1.);}`});
 comp.addPass(tint);comp.addPass(new G.OutputPass());
 // 화면 크기 · 카메라: 가로는 길 건너 건물을 정면으로, 세로는 뒤로 물러나 넓게
 let W=0,H=0;function size(){const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight,pr=Math.min(lite?1:PR,devicePixelRatio||1);if(w===W&&h===H)return;W=w;H=h;R.setPixelRatio(pr);R.setSize(W,H,false);comp.setPixelRatio(pr);comp.setSize(W,H);bloom.resolution.set(W/2,H/2);cam.aspect=W/H;if(refl)refl.getRenderTarget().setSize(Math.round(W*pr*RQ),Math.round(H*pr*RQ));
  const port=W/H<1;cam.fov=port?72:52;cam.position.set(0,port?7.5:5.6,port?27:20.5);cam.updateProjectionMatrix()}
 let swayT=rnd()*9,dbgC=null;
 function frame(){if(!run)return;requestAnimationFrame(frame);size();const t=now(),dt=Math.min(.05,t-last)*(window.__cityTS||1);last=t;swayT+=dt;
  if(t-colT>.5){colT=t;const v=(getComputedStyle(document.documentElement).getPropertyValue('--glow')||'').trim();if(v){try{col.set(v)}catch(e){}}}
  if(BT>0)BT-=dt;mood+=(target+burst-mood)*Math.min(1,dt*1.5);if(burst>0)burst=Math.max(0,burst-dt*.45);const P=Math.max(0,mood),D=Math.max(0,-mood);
  if(dbgC){cam.position.set(dbgC[0],dbgC[1],dbgC[2]);cam.lookAt(dbgC[3],dbgC[4],dbgC[5])}else cam.lookAt(Math.sin(swayT*.11)*.6,(cam.fov>60?2.6:1.6)+Math.sin(swayT*.17)*.12,-10);
  // 건물 전력: 가운데서부터 시간차로
  TW.forEach(tw=>{let ch=false;tw.list.forEach((b,i)=>{const tg=tgt(wd(b.ax)+b.dz);const p=tw.pw[i];const np=p+(tg+Math.min(.3,burst*.3)-p)*Math.min(1,dt*(tg>p?2.2:1.4));if(Math.abs(np-p)>1e-4){tw.pw[i]=np;ch=true}});if(ch)tw.im.geometry.attributes.aPw.needsUpdate=true;tw.m.uniforms.uT.value=t});
  // 가로등
  lamps.forEach(l=>{const tg=tgt(wd(l.ax));l.pw+=(tg-l.pw)*Math.min(1,dt*2);const p=l.pw;let on=p>-.35&&l.th<.55+.6*p;if(on&&p<.4&&l.fl&&Math.sin(t*(11+l.th*13))>.25)on=false;const k=on?(.55+.45*Math.max(0,p)):0;
   l.k=k;l.bulbM.color.setScalar(.08+k);l.halo.material.opacity=.6*k;l.coneM.uniforms.uA.value=k;l.pool.material.opacity=.2*k;l.st.material.opacity=(refl?.1:.3)*k;if(l.pl)l.pl.intensity=k*10});
  // 네온
  neons.forEach(n=>{const tg=tgt(wd(n.ax)+n.dz);n.pw+=(tg-n.pw)*Math.min(1,dt*2);const p=n.pw;let on=p>n.th;if(on&&p<n.th+.15&&Math.sin(t*23+n.ph)>0)on=false;const k=on?1:0,o=n.m.material.opacity;n.m.material.opacity=o+(k-o)*Math.min(1,dt*12);n.gl.material.opacity=n.m.material.opacity*.35;n.st.material.opacity=n.m.material.opacity*(refl?.1:.3)});
  // 사람
  const rate=mood<0?Math.max(.06,.7*(1+mood)):.7+1.5*P;if(Math.random()<rate*dt)spawnPerson(P);for(let i=people.length-1;i>=0;i--)if(!posePerson(people[i],dt,P,D))people.splice(i,1);
  // 차
  const cr=mood<-.2?0:.1+.32*P;if(Math.random()<cr*dt&&cars.length<3)spawnCar(P);for(let i=cars.length-1;i>=0;i--)if(!moveCar(cars[i],dt,t))cars.splice(i,1);
  rips.forEach(r=>{if(r.t>1)return;r.t+=dt*1.6;const s=.05+r.t*.4;r.m.scale.set(s,s,1);r.m.material.opacity=(1-r.t)*.35*rainK;if(r.t>1)r.m.visible=false});
  // 날씨 · 하늘 · 안개
  rainK=Math.max(0,1-P*1.6)*(1-D*.3);rainM.uniforms.uT.value=t;rainM.uniforms.uA.value=Math.max(0,.55-P*.9)*(1-D*.3);skyM.uniforms.uP.value=P;
  const fd=.011+.012*(1-P)+.01*D;S.fog.density=fd;fogU.uFogD.value=fd;const fc=(.018+.03*P)*(1-D*.8);S.fog.color.setRGB(fc,fc*.97,fc*.92);fogU.uFogC.value.copy(S.fog.color);if(roadM)roadM.roughness=.18+.25*P;if(refl){refl.material.uniforms.uT.value=t;refl.material.uniforms.uWet.value=Math.max(.25,1-P*.55)}
  bloom.strength=.45+.4*P+burst*.9;tint.uniforms.uC.value.copy(col);tint.uniforms.uT.value=t%10;tint.uniforms.uF.value=Math.max(0,burst-.55)*.9;tint.uniforms.uD.value=D;
  comp.render()}
 return {mood(v){if(v===target)return;rise=v>target;WV=30;prevT=target;target=v;tChg=now()},
  burst(){rise=true;WV=45;BT=1.6;prevT=target;target=1;tChg=now();burst=1},
  start(){if(run)return;run=true;last=now();size();if(!people.length)for(let i=0;i<(lite?3:5);i++)spawnPerson(Math.max(0,mood),true);requestAnimationFrame(frame)},
  stop(){run=false},
  dispose(){run=false;try{R.dispose()}catch(e){}cv.remove()},
  dbg(v){dbgC=v;if(!v){W=0}},stats(){return people.map(p=>({x:+p.x.toFixed(1),sp:+p.sp.toFixed(2),m:p.mode,l:p.lane}))},get value(){return mood},canvas:cv}};
