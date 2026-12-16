// ---------- 도시 사람들: 빛으로 읽히는 느와르 실루엣 ----------
// 몸은 한 장의 메시(뼈 18개로 휘는 스킨드 메시). 공 관절 없이 무릎·팔꿈치가 매끈하게 접힘
// 빛은 장면에서 옴: 근처 가로등(역광 테두리) · 네온과 가게 불빛(채움) · 지나가는 전조등 · 손에 든 폰(얼굴 아래쪽)
// 걸음: 발목·무릎 위상 곡선, 골반 이동과 처짐, 디딤발 높이 보정, 아래팔 지연, 머리 수평, 스프링 2차 동작, 호를 그리는 회전
// 아키타입: 퇴근 직장인 · 학생 · 노인 · 패딩과 비니 · 긴 머리 · 한 우산 두 사람 · (드물게) 아이와 부모
window.mdCityPeople=function(C){const {T,S,cam,glowT,lite}=C,R_=Math.random;
 const sst=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 const curve=(K,q)=>{for(let i=1;i<K.length;i++)if(q<=K[i][0]){const a=K[i-1],b=K[i],t=(q-a[0])/(b[0]-a[0]),s=t*t*(3-2*t);return a[1]+(b[1]-a[1])*s}return K[K.length-1][1]};
 const fr=x=>x-Math.floor(x);
 // ── 뼈 번호
 const HIP=0,TOR=1,NECK=2,HEAD=3,SHL=4,ELL=5,HAL=6,SHR=7,ELR=8,HAR=9,THL=10,KNL=11,FTL=12,THR=13,KNR=14,FTR=15,SKIRT=16,HAIR=17;
 const HIPY=.97,LT=.45,LS=.43;
 // ── 메시 조립기: lathe(회전체)와 상자로 몸을 만들고, 꼭짓점마다 뼈 가중치를 줌
 function Builder(){const B={p:[],i:[],si:[],sw:[],sh:[],sk:[]};
  B.vert=(x,y,z,wf,sh,sk)=>{const w=wf(x,y,z);B.p.push(x,y,z);const s=[0,0,0,0],v=[0,0,0,0];w.slice(0,4).forEach(([b,ww],k)=>{s[k]=b;v[k]=ww});const tot=v[0]+v[1]+v[2]+v[3]||1;B.si.push(...s);B.sw.push(...v.map(a=>a/tot));B.sh.push(sh);B.sk.push(sk||0);return B.p.length/3-1};
  B.lathe=(prof,seg,cx,cz,sx,sz,wf,sh,sk,open)=>{const base=B.p.length/3;prof.forEach(([r,y])=>{for(let j=0;j<seg;j++){const a=j/seg*6.2832;B.vert(cx+Math.cos(a)*r*sx,y,cz+Math.sin(a)*r*sz,wf,sh,sk)}});
   for(let i=0;i<prof.length-1;i++)for(let j=0;j<seg;j++){const a=base+i*seg+j,b=base+i*seg+(j+1)%seg,c=a+seg,d=b+seg;if(prof[i][1]>prof[i+1][1])B.i.push(a,b,c,b,d,c);else B.i.push(a,c,b,b,c,d)}};
  B.sphere=(cx,cy,cz,rx,ry,rz,seg,wf,sh,sk,t0,t1)=>{const pr=[];t0=t0||0;t1=t1==null?Math.PI:t1;for(let k=0;k<=8;k++){const a=t0+(t1-t0)*k/8;pr.push([Math.max(.0005,Math.sin(a)),cy+Math.cos(a)*ry])}B.lathe(pr.map(([r,y])=>[r,y]),seg,cx,cz,rx,rz,wf,sh,sk)};
  B.box=(cx,cy,cz,w,h,d,wf,sh)=>{const X=[-w/2,w/2],Y=[-h/2,h/2],Z=[-d/2,d/2],F=[[[0,0,0],[0,1,0],[0,1,1],[0,0,1]],[[1,0,0],[1,0,1],[1,1,1],[1,1,0]],[[0,0,0],[0,0,1],[1,0,1],[1,0,0]],[[0,1,0],[1,1,0],[1,1,1],[0,1,1]],[[0,0,0],[1,0,0],[1,1,0],[0,1,0]],[[0,0,1],[0,1,1],[1,1,1],[1,0,1]]];
   F.forEach(f=>{const ix=f.map(([a,b,c])=>B.vert(cx+X[a],cy+Y[b],cz+Z[c],wf,sh,0));B.i.push(ix[0],ix[1],ix[2],ix[0],ix[2],ix[3])})};
  B.geo=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(B.p,3));g.setAttribute('skinIndex',new T.Float32BufferAttribute(B.si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(B.sw,4));
   g.setAttribute('aSh',new T.Float32BufferAttribute(B.sh,1));g.setAttribute('aSk',new T.Float32BufferAttribute(B.sk,1));g.setIndex(B.i);g.computeVertexNormals();return g};
  return B}
 const W=(b)=>()=>[[b,1]];
 const legW=(th,kn,ft)=>(x,y)=>{const t=sst(.44,.58,y),f=sst(.06,.17,y);return [[th,t],[kn,(1-t)*f],[ft,(1-t)*(1-f)]]};
 const armW=(sh,el,ha)=>(x,y)=>{const t=sst(1.12,1.28,y),h=sst(.9,.98,y);return [[sh,t],[el,(1-t)*h],[ha,(1-t)*(1-h)],[TOR,0]]};
 const torW=(x,y)=>{const t=sst(.98,1.14,y);return [[HIP,1-t],[TOR,t]]};
 const skirtW=(x,y)=>{const t=sst(.95,.55,y);return [[HIP,1-t],[SKIRT,t]]};
 const headW=(x,y)=>{const t=sst(1.6,1.69,y);return [[NECK,1-t],[HEAD,t]]};
 const hairW=(x,y)=>{const t=sst(1.66,1.38,y);return [[HEAD,1-t],[HAIR,t]]};
 // ── 아키타입별 몸 만들기
 const SH={coat:.075,jacket:.06,pants:.05,shoe:.03,skin:.17,hair:.035,bag:.045,puff:.085};
 function body(A,w){const B=Builder(),sz=1.1*w,sx=.78*w,sw=.225*w;
  const puff=A==='puffer',coat=A==='worker'||A==='elder'||A==='longcoat',hoodie=A==='student'||A==='child';
  // 몸통(골반부터 어깨까지): 패딩은 마디가 불룩
  let tp=[[.001,.84],[.14,.86],[.165,.94],[.155,1.05],[.15,1.15],[.165,1.3],[.19,1.42],[.2,1.49],[.17,1.55],[.08,1.58],[.001,1.585]];
  if(puff)tp=tp.map(([r,y],i)=>[r>.01?r+.045+(i%2?.012:0):r,y]);if(coat)tp=tp.map(([r,y])=>[r>.01?r+.012:r,y]);if(hoodie)tp=tp.map(([r,y])=>[r>.01?r+.02:r,y]);
  B.lathe(tp,14,0,0,sx,sz,torW,puff?SH.puff:coat?SH.coat:SH.jacket);
  // 코트 자락 / 치마
  if(coat)B.lathe([[.19,1.0],[.21,.85],[.235,.7],[.26,.52],[.27,.47]],14,0,0,sx,sz,skirtW,SH.coat,0,1);
  if(A==='longhair')B.lathe([[.17,.98],[.2,.85],[.24,.66],[.25,.62]],14,0,0,sx,sz,skirtW,SH.coat,0,1);
  // 다리 · 신발
  const slim=A==='student'||A==='longhair'?.9:1;
  [[-1,THL,KNL,FTL],[1,THR,KNR,FTR]].forEach(([sd,th,kn,ft])=>{const z=sd*.095*w;
   B.lathe([[.001,.06],[.048*slim,.075],[.052*slim,.13],[.068*slim,.3],[.07*slim,.5],[.085*slim,.64],[.1*slim,.82],[.108*slim,.93],[.001,.97]],10,0,z,1,1,legW(th,kn,ft),SH.pants);
   B.lathe([[.001,.0],[.05,.004],[.058,.04],[.042,.078],[.001,.085]],10,.05,z,A==='student'?2.3:2.05,1.05,W(ft),SH.shoe)});
  // 목 · 머리(얼굴은 폰 불빛을 받는 면)
  B.lathe([[.001,1.53],[.052,1.545],[.048,1.66],[.001,1.675]],8,0,0,1,1,headW,SH.skin,1);
  B.sphere(.014,1.78,0,.104,.126,.094,14,W(HEAD),SH.skin,1);B.sphere(.04,1.715,0,.062,.05,.07,10,W(HEAD),SH.skin,1);
  // 머리카락 · 모자
  if(A==='worker'&&w>1){/* 중절모 */B.lathe([[.001,1.865],[.2,1.87],[.2,1.857],[.001,1.85]],18,0,0,1,1,W(HEAD),SH.hair);B.lathe([[.001,1.99],[.095,1.985],[.11,1.88],[.001,1.86]],14,0,0,1,1,W(HEAD),SH.hair)}
  else if(A==='elder'){/* 납작한 모자 */B.lathe([[.001,1.9],[.105,1.89],[.115,1.85],[.001,1.84]],14,.02,0,1.25,1,W(HEAD),SH.hair)}
  else if(A==='puffer'){/* 비니 */B.sphere(-.005,1.8,0,.108,.115,.1,14,W(HEAD),SH.hair,0,0,1.55);B.lathe([[.112,1.8],[.115,1.77],[.001,1.765]],14,-.005,0,1,.94,W(HEAD),SH.hair)}
  else if(A==='longhair'){B.sphere(-.008,1.79,0,.106,.125,.1,14,W(HEAD),SH.hair,0,0,1.8);B.lathe([[.06,1.74],[.085,1.62],[.08,1.48],[.05,1.38],[.001,1.35]],10,-.07,0,.7,1,hairW,SH.hair)}
  else B.sphere(-.006,1.79,0,.104,.12,.096,14,W(HEAD),SH.hair,0,0,1.5);
  // 학생 · 아이: 등에 늘어진 후드 + 큰 백팩
  if(hoodie){B.sphere(-.13,1.52,0,.07,.07,.13,10,W(TOR),SH.jacket);B.box(-.25*w,1.25,0,.17,.4,.32*w,W(TOR),SH.bag)}
  if(A==='worker'&&w<=1)B.box(-.19*w,1.28,0,.06,.3,.3*w,W(TOR),SH.bag);
  // 목도리: 긴 머리 · 일부 직장인(목에 감고 앞으로 한 자락)
  if(A==='longhair'||(A==='worker'&&w<1.02)||A==='elder'){B.lathe([[.001,1.47],[.088,1.475],[.104,1.51],[.1,1.57],[.074,1.615],[.001,1.62]],12,0,0,1,1,(x,y)=>[[TOR,1-sst(1.52,1.6,y)],[NECK,sst(1.52,1.6,y)]],.11);B.box(.105,1.36,.04,.03,.26,.1,W(TOR),.11)}
  // 팔 · 손(장갑 모양 덩어리 + 엄지)
  const sl=coat||puff?(puff?.025:.01):0;
  [[-1,SHL,ELL,HAL],[1,SHR,ELR,HAR]].forEach(([sd,s_,e_,h_])=>{const z=sd*sw;
   B.lathe([[.001,.93],[.042+sl,.94],[.047+sl,1.0],[.052+sl,1.12],[.057+sl,1.2],[.062+sl,1.32],[.068+sl,1.45],[.045,1.53],[.001,1.545]],10,0,z,1,1,armW(s_,e_,h_),puff?SH.puff:coat?SH.coat:SH.jacket);
   B.lathe([[.001,.8],[.032,.81],[.042,.86],[.038,.91],[.001,.935]],8,.005,z,.8,1,W(h_),SH.skin,1);B.sphere(.035,.885,z,.017,.024,.017,6,W(h_),SH.skin,1)});
  return B.geo()}
 // ── 사람 전용 재질: 장면의 빛 값(가로등 · 네온 · 전조등 · 폰)을 사람마다 받아서 계산. 점광원은 쓰지 않음
 const VS=`attribute float aSh;attribute float aSk;varying float vSh;varying float vSk;varying vec3 vN;varying vec3 vW;varying float vFog;varying vec3 vO;
  #include <common>
  #include <skinning_pars_vertex>
  void main(){vSh=aSh;vSk=aSk;vO=position;
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  vW=(modelMatrix*vec4(transformed,1.)).xyz;vN=normalize(mat3(modelMatrix)*objectNormal);vFog=-mvPosition.z;}`;
 const FS=`uniform float uRim;uniform vec3 uRimD;uniform float uHL;uniform vec3 uHLD;uniform float uFill;uniform vec3 uFillD;uniform float uPh;uniform vec3 uPhP;uniform float uAmb;uniform float uWet;uniform float uFl;uniform vec3 uFlP;uniform vec3 uFlD;uniform float uFogD;uniform vec3 uFogC;uniform float uScr;
  varying float vSh;varying float vSk;varying vec3 vN;varying vec3 vW;varying float vFog;varying vec3 vO;
  float hh(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
  // 옷감 질감: 코트(잔 사선 결 + 앞 여밈 · 단추 · 허리띠) · 패딩(가로 누빔) · 바지(능직) · 목도리(골) — 멀어지면 평균으로
  float cloth(float s,vec3 o,out float btn){btn=0.;float fz=fwidth(o.y*60.),fade=1.-smoothstep(.35,.9,fz),k=1.;
   if(abs(s-.075)<.004){k=.88+.12*step(.5,fract(o.y*55.+abs(o.z)*55.));float fr=step(0.,o.x)*step(.55,o.y)*step(o.y,1.5);k*=1.-.4*fr*(1.-smoothstep(.004,.011,abs(o.z)));
    btn=fr*step(o.y,1.42)*step(.72,o.y)*(1.-smoothstep(.006,.016,length(vec2(o.z,(fract(o.y*8.)-.5)/8.))));k*=1.-.35*(1.-smoothstep(.008,.02,abs(o.y-1.0)))*step(.85,o.y);}
   else if(abs(s-.085)<.004){k=.68+.32*smoothstep(0.,.45,abs(fract(o.y*13.)-.5)*2.);fade=max(fade,.6);}
   else if(abs(s-.05)<.004)k=.86+.14*step(.5,fract((o.y+o.z*1.3)*80.));
   else if(abs(s-.11)<.004)k=.75+.25*smoothstep(0.,.5,abs(fract(o.y*70.)-.5)*2.);
   else if(abs(s-.06)<.004)k=.9+.1*hh(floor(o*140.));
   return mix(1.,k,fade);}
  void main(){vec3 N=normalize(vN)*(gl_FrontFacing?1.:-1.);vec3 V=normalize(cameraPosition-vW);float nv=max(0.,dot(N,V));float fres=pow(1.-nv,2.4);
   float rim=fres*max(0.,dot(N,uRimD)*.8+.2)*uRim;float hl=pow(1.-nv,1.6)*max(0.,dot(N,uHLD))*uHL;
   float spec=pow(max(0.,dot(reflect(-V,N),uRimD)),18.)*uRim*uWet*.6;
   vec3 Lp=uPhP-vW;float dp=length(Lp);float ph=max(0.,dot(N,Lp/dp))*uPh/(1.+dp*dp*22.)*(.25+.75*vSk);
   float fill=max(0.,dot(N,uFillD)*.6+.4)*uFill;
   float btn;float cl=cloth(vSh,vO,btn);float base=(vSh+uScr)*cl;
   // 젖은 어깨 · 머리 위 물기, 옷에 맺힌 빗방울 반짝임
   float wet=pow(max(0.,N.y),3.)*uWet*uRim*.18;float drop=step(.988,hh(floor(vO*95.)))*fres*uWet*uRim*2.5*(1.-vSk);
   vec3 c=vec3(base)*(uAmb+fill)+vec3(1.,.95,.86)*(rim*(.85+.3*cl)+hl+spec+wet+drop+btn*(rim+hl)*1.5)+vec3(.85,.93,1.)*ph+vec3(uScr*2.2);
   float fg=1.-exp(-uFogD*uFogD*vFog*vFog);gl_FragColor=vec4(mix(c,uFogC,fg),1.);}`;
 function mkMat(){return new T.ShaderMaterial({extensions:{derivatives:true},uniforms:{uRim:{value:0},uRimD:{value:new T.Vector3(0,1,0)},uHL:{value:0},uHLD:{value:new T.Vector3(1,0,0)},uFill:{value:0},uFillD:{value:new T.Vector3(0,0,-1)},uPh:{value:0},uPhP:{value:new T.Vector3()},uAmb:{value:.03},uWet:{value:0},uFl:{value:0},uFlP:{value:new T.Vector3()},uFlD:{value:new T.Vector3()},uScr:{value:0},...C.fogU},vertexShader:VS,fragmentShader:FS,side:T.DoubleSide})}
 // 소품용: 같은 재질을 쓰려면 밝기 속성(aSh)이 있어야 함
 const accGeo=(g,sh,scr)=>{const n=g.attributes.position.count;g.setAttribute('aSh',new T.Float32BufferAttribute(new Array(n).fill(sh),1));g.setAttribute('aSk',new T.Float32BufferAttribute(new Array(n).fill(0),1));return g};
 const merge=(list)=>{const P=[],I=[];let off=0;list.forEach(g=>{g=g.index?g:g;const p=g.attributes.position.array;for(let i=0;i<p.length;i++)P.push(p[i]);const ix=g.index?g.index.array:[...Array(p.length/3).keys()];ix.forEach(v=>I.push(v+off));off+=p.length/3});const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setIndex(I);o.computeVertexNormals();return o};
 // ── 우산: 캐노피는 꼭짓점을 직접 움직여 접힘 ↔ 펼침 (살대 사이 천이 접혀 들어감)
 const CSEG=16,CPR=[[.0,.16],[.05,.155],[.22,.12],[.4,.05],[.55,-.04],[.64,-.13]];
 function mkCanopy(sc){const n=CPR.length*CSEG,pos=new Float32Array(n*3),I=[];for(let i=0;i<CPR.length-1;i++)for(let j=0;j<CSEG;j++){const a=i*CSEG+j,b=i*CSEG+(j+1)%CSEG,c=a+CSEG,d=b+CSEG;I.push(a,b,c,b,d,c)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(I);accGeo(g,.06);{const a=g.attributes.aSh.array;for(let i=0;i<CPR.length;i++)for(let j=0;j<CSEG;j++)a[i*CSEG+j]=i===CPR.length-1?.095:j%2===0?.082:.05}const cp={g,sc,set(o){const p=g.attributes.position.array;
   for(let i=0;i<CPR.length;i++){const [ro,yo]=CPR[i],k=i/(CPR.length-1),rc=.012+.03*k,yc=.16-k*.62;for(let j=0;j<CSEG;j++){const a=j/CSEG*6.2832,rib=j%2===0,r=(rc+(ro-rc)*o)*(rib?1:1-.1*o-(1-o)*.45),y=(yc+(yo-yc)*o)+(rib?0:.012*o);p.set([Math.cos(a)*r*sc,(y+.9)*(sc>1?1.05:1),Math.sin(a)*r*sc],(i*CSEG+j)*3)}}
   g.attributes.position.needsUpdate=true;g.computeVertexNormals()}};cp.set(0);return cp}
 const umbStickG=accGeo(merge([(()=>{const g=new T.CylinderGeometry(.011,.011,.9,6);g.translate(0,.45,0);return g})(),(()=>{const g=new T.ConeGeometry(.014,.09,6);g.translate(0,1.1,0);return g})(),(()=>{const g=new T.TorusGeometry(.045,.012,6,12,Math.PI);g.rotateZ(Math.PI);g.translate(.045,0,0);return g})()]),.03);
 const phoneG=accGeo(new T.BoxGeometry(.075,.14,.014),.02),caseG=accGeo(new T.BoxGeometry(.36,.27,.08),.045),caneG=accGeo(merge([(()=>{const g=new T.CylinderGeometry(.012,.012,.9,6);g.translate(0,-.45,0);return g})(),(()=>{const g=new T.TorusGeometry(.04,.012,6,10,Math.PI);g.translate(-.04,0,0);return g})()]),.04);
 const hoodG=accGeo(new T.SphereGeometry(.145,14,10,0,6.283,0,1.9),.06),shadowG=new T.CircleGeometry(.55,20),shadowM=new T.MeshBasicMaterial({color:0x000000,map:glowT,transparent:true,opacity:.75,depthWrite:false});
 // ── 사람 하나 만들기
 const BONEP=[[null,0,HIPY,0],[HIP,0,0,0],[TOR,0,.6,0],[NECK,0,.1,0],[TOR,0,.53,-1],[SHL,0,-.3,0],[ELL,0,-.28,0],[TOR,0,.53,1],[SHR,0,-.3,0],[ELR,0,-.28,0],[HIP,0,-.02,-.095],[THL,0,-LT,0],[KNL,0,-LS,0],[HIP,0,-.02,.095],[THR,0,-LT,0],[KNR,0,-LS,0],[HIP,0,.02,0],[HEAD,-.06,.0,0]];
 function mkPerson(A){const w=A==='puffer'?1.08:A==='student'?.92:A==='longhair'?.9:A==='child'?.95:.96+R_()*.12;
  const P={A,g:new T.Group(),mat:mkMat(),w};const bones=BONEP.map(([par,x,y,z],i)=>{const b=new T.Bone();b.position.set(x,y,(i===SHL||i===SHR)?z*.225*w:(i===THL||i===THR)?z*w:z);return b});
  BONEP.forEach(([par],i)=>{if(par!=null)bones[par].add(bones[i])});
  const geo=body(A,w),mesh=new T.SkinnedMesh(geo,P.mat);mesh.frustumCulled=false;mesh.add(bones[HIP]);P.g.add(mesh);P.g.updateMatrixWorld(true);mesh.bind(new T.Skeleton(bones));P.mesh=mesh;P.b=bones;
  // 소품: 폰(오른손) · 우산 · 서류가방 · 지팡이(왼손) · 후드(학생)
  const ph=new T.Mesh(phoneG,P.mat);ph.position.set(.03,-.05,0);ph.rotation.z=1.2;bones[HAR].add(ph);P.phone=ph;
  P.glow=new T.Sprite(new T.SpriteMaterial({map:glowT,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0}));P.glow.scale.set(.36,.36,1);ph.add(P.glow);
  P.umbG=new T.Group();P.umbG.add(new T.Mesh(umbStickG,P.mat));P.can=mkCanopy(1);P.canM=new T.Mesh(P.can.g,P.mat);P.umbG.add(P.canM);bones[HAL].add(P.umbG);P.umbG.visible=false;
  if(A==='worker'){P.case=new T.Mesh(caseG,P.mat);P.case.position.set(0,-.2,0);bones[HAL].add(P.case)}
  if(A==='elder'){P.cane=new T.Mesh(caneG,P.mat);P.cane.position.set(.03,-.02,0);bones[HAR].add(P.cane);P.phone.visible=false}
  if(A==='student'||A==='child'){P.hood=new T.Mesh(hoodG,P.mat);P.hood.position.set(-.02,.1,0);P.hood.rotation.z=.35;bones[HEAD].add(P.hood);P.hood.visible=false}
  const sh=new T.Mesh(shadowG,shadowM);sh.rotation.x=-Math.PI/2;sh.position.y=.012;P.g.add(sh);P.shadow=sh;
  P.spr={sk:[0,0],hair:[0,0],can:[0,0],umb:[0,0]};return P}
 // 풀: 아키타입별로 미리 만들어 둠
 const MIX=lite?{worker:2,student:2,elder:1,puffer:1,longhair:2}:{worker:3,student:3,elder:2,puffer:2,longhair:3,child:1};
 const pool=[];Object.entries(MIX).forEach(([a,n])=>{for(let i=0;i<n;i++)pool.push(mkPerson(a))});
 const people=[];let bag=[];const nextA=()=>{if(!bag.length){bag=['worker','student','elder','puffer','longhair','worker','student','longhair','pair'].concat(lite?[]:['child']);for(let i=bag.length-1;i>0;i--){const j=R_()*(i+1)|0;[bag[i],bag[j]]=[bag[j],bag[i]]}}return bag.pop()};
 const get=(a,ex)=>pool.find(p=>!p.on&&p.A===a&&p!==ex)||null;
 // ── 성격(반응 · 걸음 버릇)
 function persona(P){const A=P.A;P.jit=R_()*.4;P.rate=.6+R_()*1.1;P.spd=(A==='elder'?.62:A==='student'?1.12:A==='child'?1.0:.85+R_()*.3);P.stride=(A==='elder'?.7:A==='longhair'?.85:A==='student'?1.08:.9+R_()*.2)*(A==='child'?.75:1);
  P.swing=A==='puffer'?.3:.6+R_()*.7;P.slump=A==='elder'?1.25:.8+R_()*.35;P.bobK=A==='student'?1.4:A==='elder'?.5:.8+R_()*.4;P.minSlump=A==='elder'?.45:0;
  P.pocket=A==='puffer'||(A!=='elder'&&A!=='child'&&R_()<.2);P.hasPhone=A!=='elder'&&A!=='child';P.flick=R_()<.3;
  P.rainType=P.hasUmb?'umb':A==='student'?'hood':A==='elder'?'ignore':R_()<.38?'run':R_()<.45?'hood':'ignore';P.paper=P.rainType==='run'&&(A==='worker'||A==='longhair')&&R_()<.4;
  P.lightType=A==='elder'?'lookup':R_()<.5?'straight':R_()<.65?'lookup':'stretch';P.glT=2+R_()*6}
 // ── 무대: 버스 정류장(먼 인도 왼쪽) · 횡단보도(오른쪽) · 가게 문 · 차양
 const XB=-6.2,XC=6.6,ZF=-3.9,ZN=10.6;
 const propM=new T.MeshStandardMaterial({color:0x16171b,roughness:.5,metalness:.45}),glassP=new T.MeshStandardMaterial({color:0x0b0d11,roughness:.08,metalness:.6,transparent:true,opacity:.5});
 const addMat=o=>new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false});
 let stopLit;{const g=new T.Group();g.position.set(XB,0,-4.7);const bx=(w,h,d,x,y,z,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m||propM);o.position.set(x,y,z);g.add(o);return o};
  bx(3.2,.08,1.3,0,2.45,0);bx(3.1,1.9,.04,0,1.35,-.6,glassP);bx(.06,2.45,.06,-1.5,1.22,-.6);bx(.06,2.45,.06,1.5,1.22,-.6);bx(2.2,.06,.38,0,.46,-.38);bx(.06,.46,.3,-.9,.23,-.38);bx(.06,.46,.3,.9,.23,-.38);
  bx(.03,2.6,.03,1.95,1.3,.1);const sg=bx(.46,.46,.03,1.95,2.45,.1,addMat(.0));stopLit=[bx(2.9,.02,1.1,0,2.4,0,addMat(0)),sg];S.add(g)}
 // 횡단보도: 차 진행 방향과 나란한 흰 띠
 // 신호등: 차 신호(위 멈춤·가운데 노랑·아래 진행) + 보행 신호(위 멈춤 / 아래 걸음). 화면이 초록 단색이라 불 '위치'와 깜빡임으로 읽힘
 // 주기: 0 차 진행 11s → 1 노랑 2s → 2 모두 멈춤 1s → 3 보행 9s → 4 보행 깜빡임 4s → 5 모두 멈춤 1.2s
 const SPH=[11,2,1,9,4,1.2],SIG={ph:0,t:4+R_()*5,n:0,on:1};const sigLamps=[];
 {const pm=propM,lamp=(g,x,y,z,r,kind,glow)=>{const o=new T.Mesh(new T.SphereGeometry(r,10,8),addMat(.05));o.position.set(x,y,z);g.add(o);let sp=null;if(glow&&!lite){sp=new T.Sprite(new T.SpriteMaterial({map:glowT,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0}));sp.scale.set(.7,.7,1);sp.position.copy(o.position);g.add(sp)}sigLamps.push({o,sp,kind})};
  const mk=(x,z,f)=>{const g=new T.Group();g.position.set(x,0,z);const b=(w,h,d,px,py,pz)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),pm);o.position.set(px,py,pz);g.add(o)};
   b(.08,3.5,.08,0,1.75,0);b(.12,.12,.12,0,.06,0);
   b(.28,.84,.26,0,3.15,0);for(const s of[-1,1]){lamp(g,s*.15,3.43,0,.07,'cR',s>0);lamp(g,s*.15,3.16,0,.07,'cY',s>0);lamp(g,s*.15,2.89,0,.07,'cG',s>0)}
   b(.3,.56,.2,0,2.3,f*.16);lamp(g,0,2.44,f*.27,.085,'pS',1);lamp(g,0,2.16,f*.27,.085,'pW',1);S.add(g)};
  mk(XC+1.95,-2.55,1);mk(XC-1.95,8.75,-1)}
 const sigWalk=()=>SIG.on&&(SIG.ph===3||SIG.ph===4);
 function sigTick(dt,D){SIG.on=D<.45?1:0;if((SIG.t+=dt)>SPH[SIG.ph]){SIG.t=0;SIG.ph=(SIG.ph+1)%6;if(SIG.ph===0)SIG.n++}
  const bl=SIG.ph===4?(Math.sin(SIG.t*Math.PI*3)>0?1:0):1,st={cR:SIG.ph>=2,cY:SIG.ph===1,cG:SIG.ph===0,pS:!sigWalk(),pW:sigWalk()&&bl};
  for(const L of sigLamps){const k=SIG.on&&st[L.kind]?1:0;L.o.material.opacity=k?.95:.05;if(L.sp)L.sp.material.opacity=k*.55}}
 {const m=new T.MeshBasicMaterial({color:0x8a8a84,transparent:true,opacity:.55,depthWrite:false});for(let z=-1.7;z<8.2;z+=.9){const s=new T.Mesh(new T.PlaneGeometry(3.0,.45),m);s.rotation.x=-Math.PI/2;s.position.set(XC,.012,z);S.add(s)}}
 // 가게 문(1층 네온 아래) · 차양(오른쪽 가게)
 const doors=C.neons.filter(n=>n.m.position.y<6.5&&Math.abs(n.m.position.x)<14).map(n=>n.m.position.x);if(!doors.length)doors.push(-2.5,3.5);
 const XA=doors.find(x=>x>2.5&&x<11)??8.5;{const aw=new T.Mesh(new T.BoxGeometry(3.4,.05,1.5),propM);aw.position.set(XA,3.05,-5.3);aw.rotation.x=-.22;S.add(aw)}
 const doorLit=doors.map(x=>{const d=new T.Mesh(new T.PlaneGeometry(1.1,2.2),addMat(0));d.position.set(x,1.1,-5.97);S.add(d);return d});
 // ── 생성
 function place(P,lane,dir,x,z){if(people.includes(P))return;P.on=true;P.lane=lane;P.dir=dir;P.rot=dir>0?0:Math.PI;P.g.rotation.y=P.rot;P.x=x;P.z=z;P.z0=z;persona(P);
  const sm=Math.max(-1,Math.min(1,C.target()));P.seenM=sm;P.nextM=sm;P.wait=0;P.u=Math.max(0,sm)*.75;P.mode='walk';P.mt=0;P.cover=0;P.look=0;P.sp=.6;P.pal=null;P.kid=null;P.zOff=0;P.zT=0;P.lift=0;P.od=null;P.hup=0;P.ph=R_()*6;P.prevSp=.6;
  P.goal=null;P.onArrive=null;P.vig=null;P.torch=0;P.flash=0;P.waitT=0;P.used={};
  const rainP=Math.max(0,1-Math.max(0,sm)*1.6);P.uo=P.hasUmb&&rainP>.2?1:0;P.uAng=P.uo>.5?6.58:Math.PI;P.umbG.visible=P.hasUmb;if(P.case)P.case.visible=!P.hasUmb;
  if(rainP>.3){if(P.rainType==='run'){P.mode='run';P.cover=P.paper?4:R_()<.5?2:1}else if(P.rainType==='hood')P.cover=P.hood?3:1}
  P.g.position.set(x,0,z);P.g.scale.setScalar(P.A==='child'?.62:1);S.add(P.g);people.push(P)}
 function spawn(anyX,where){let A=nextA(),lane=where==='fg'?2:R_()<.66?0:1;const dir=R_()<.5?1:-1;const zl=lane===2?16.4:lane?ZF+(R_()-.5)*1.1:ZN+(R_()-.5)*2.2,hw=C.halfW(cam.position.z-zl)+1.5;
  let x=anyX?(R_()*2-1)*hw*.9:(dir>0?-hw:hw),z=zl,door=null;
  // 먼 인도: 가끔 가게 문에서 나옴
  if(lane===1&&!anyX&&R_()<.3){door=doors[R_()*doors.length|0];if(Math.abs(door)<hw-1){x=door;z=-5.8}else door=null}
  if(people.some(o=>o.lane===lane&&Math.abs(o.x-x)<1.8&&Math.abs(o.z-z)<1))return;
  if(lane===2&&(A==='pair'||A==='child'))A='worker';
  const rain=Math.max(0,1-Math.max(0,C.target())*1.6)>.3;
  if(A==='pair'||A==='child'){if(door)return;const lead=get(A==='child'?(R_()<.5?'longhair':'worker'):(R_()<.5?'worker':'longhair'));const kid=A==='child'?get('child',lead):get(R_()<.5?'longhair':'student',lead);if(!lead||!kid)return;
   lead.hasUmb=A==='pair'||rain&&R_()<.6;kid.hasUmb=false;place(lead,lane,dir,x,z);const zz=z+(z>ZN||lane?-1:1)*(A==='pair'?.42:.5);place(kid,lane,dir,x-dir*.15,zz);
   lead.pal=kid;kid.pal=lead;lead.shared=A==='pair';kid.sheltered=A==='pair';if(A==='child'){lead.kid=kid;kid.parent=lead}kid.spd=lead.spd;kid.mode=lead.mode==='run'?'walk':kid.mode;kid.cover=0;kid.rainType='ignore';lead.big=A==='pair';lead.can.sc=A==='pair'?1.4:1;lead.can.set(lead.uo);return}
  const P=get(A);if(!P)return;P.hasUmb=A!=='elder'&&A!=='puffer'&&lane!==2&&R_()<.55;P.shared=false;P.big=false;P.can.sc=1;P.sheltered=false;P.parent=null;place(P,lane,dir,x,z);P.can.set(P.uo);
  if(lane===2){P.spd*=1.3;P.hasPhone=false}
  if(door){P.g.rotation.y=-Math.PI/2;P.goGoal(x,ZF+(R_()-.5)*.8,()=>{P.rot=dir>0?0:Math.PI;P.z0=P.z})}}
 // 목표 지점으로 걸어가기(도착하면 콜백)
 function goGoal(P,x,z,cb){P.goal={x,z};P.onArrive=cb}
 // 기다릴 자리 고르기: 이미 서 있거나 가는 사람과 60cm 이상 떨어진 곳
 function spot(P,cx,span,z){let x=cx;for(let k=0;k<10;k++){x=cx+(R_()-.5)*span;if(!people.some(o=>o!==P&&o.on&&Math.hypot((o.goal?o.goal.x:o.x)-x,(o.goal?o.goal.z:o.z+o.zOff)-z)<.62))break}return x}
 pool.forEach(P=>P.goGoal=(x,z,cb)=>goGoal(P,x,z,cb));
 // ── 장면의 빛을 사람마다 계산 (가로등 역광 · 네온과 가게 채움 · 전조등 · 폰)
 const tv=new T.Vector3(),tv2=new T.Vector3(),hv=new T.Vector3();
 function light(P,P1,D){const u=P.mat.uniforms,px=P.g.position.x,pz=P.g.position.z,py=1.3;
  let s=0;hv.set(0,0,0);for(const l of C.lamps){if(!(l.k>0))continue;const dx=l.hx-px,dy=5.9-py,dz=l.hz-pz,d2=dx*dx+dz*dz,wgt=l.k*Math.exp(-d2/(2*4.2*4.2));if(wgt<.01)continue;s+=wgt;const il=1/Math.sqrt(d2+dy*dy);hv.x+=dx*il*wgt;hv.y+=dy*il*wgt;hv.z+=dz*il*wgt}
  if(P.torch>.1){s+=P.torch*.35;hv.y+=.2}
  if(s>0)hv.normalize();else hv.set(0,1,-.3).normalize();u.uRim.value+=(Math.min(1.5,s*1.5)*(1+(C.port?C.port():0)*.45)-u.uRim.value)*.25;u.uRimD.value.lerp(hv,.25);
  let n=0;for(const ne of C.neons){const o=ne.m.material.opacity;if(o<.02)continue;const dx=ne.m.position.x-px,dz=ne.m.position.z-pz;n+=o*Math.exp(-dx*dx/(2*7*7))/(1+dz*dz*.012)}
  u.uFill.value+=((.04+.22*P1+(C.port?C.port():0)*.08)*(1-D)+n*.18-u.uFill.value)*.2;u.uFillD.value.set(0,.2,-1).normalize();
  {const pt=C.port?C.port():0;u.uAmb.value=(.025+.03*P1+.03*pt)*(1-D*.7)}
  let h=0;tv2.set(1,0,0);for(const c of C.cars){const rel=(px-c.x)*c.dir;if(rel<-1||rel>12)continue;const k=(1-rel/12)*(c.nice?1.2:.45)/(1+Math.abs(pz-c.z)*.08);if(k>h){h=k;tv2.set(c.x-px,.2,c.z-pz).normalize()}}
  u.uHL.value+=(h-u.uHL.value)*.3;u.uHLD.value.copy(tv2);
  P.shadow.scale.set(1+h*2.4,1,1);P.shadow.position.x=-tv2.x*h*.9*P.dir;
  P.phone.getWorldPosition(tv);u.uPhP.value.copy(tv);u.uWet.value=Math.max(0,Math.min(1,u.uWet.value+(C.rainK()>.2?.002:-.004)))}
 const spring=(s,tgt,k,c,dt)=>{s[1]+=(-(s[0]-tgt)*k-s[1]*c)*dt;s[0]+=s[1]*dt;return s[0]};
 const KNEE=[[0,.08],[.12,.24],[.38,.04],[.5,.28],[.62,.98],[.76,.8],[.9,.16],[1,.08]],ANK=[[0,.22],[.08,0],[.4,-.04],[.5,-.45],[.58,-.28],[.7,.05],[.88,.12],[1,.22]];
 const KNEE_R=[[0,.25],[.15,.45],[.35,.3],[.5,.6],[.65,1.7],[.8,1.4],[.95,.4],[1,.25]];
 const sm=(o,k,v,a)=>{o[k]+=(v-o[k])*a},E=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t)),ez=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 // 우산 각도(풀어 쓴 값): 아래로 늘어뜨림 π → 앞으로 비스듬히 2π-.75 → 머리 위 2π+.3
 const UH=Math.PI,UF=6.2832-.75,UO=6.2832+.3;
 const STOPM={xwait:1,open:1,close:1,look:1,lookup:1,stretch:1,wait:1,photo:1,wave:1,talk:1,point:1,palm:1,freeze:1,linger:1,shake:1,hoodoff:1,gaze:1};
 // ── 한 사람 움직이기
 function pose(P,dt,rainK){P.mt+=dt;const b=P.b,now=C.now();
  // 빛의 물결: 빛이 내 자리에 닿는 순간 반응
  const gm=Math.max(-1,Math.min(1,C.target())),bst=now-C.burstAt()<1.5;if(gm!==P.nextM){P.nextM=gm;P.wait=bst?.08+Math.min(.42,C.WAVE(P.x)*.45)+P.jit*.3:C.WAVE(P.x)+P.jit}
  if(P.wait>0)P.wait-=dt;else if(P.seenM!==P.nextM){const was=P.seenM;P.seenM=P.nextM;
   if(P.seenM>.5&&was<=.5){P.hup=1;if(!bst&&P.mode==='walk'&&!P.goal&&P.lightType!=='straight'&&!P.pal){P.mode=P.lightType;P.mt=0}}
   if(P.seenM<=.2&&was>.5&&!P.hasUmb&&!P.sheltered&&P.lane!==2){if(P.rainType==='run'){P.mode='run';P.cover=P.paper?4:R_()<.5?2:1}else if(P.rainType==='hood')P.cover=P.hood?3:1}
   // 정전: 멈칫 → 폰 손전등 → 두리번 → 빠져나감
   if(P.seenM<-.5&&was>=-.5){P.mode='freeze';P.mt=0;P.frzT=.3+R_()*.9;P.goal=null;P.vig=null}
   if(P.seenM>-.2&&was<=-.5&&(P.mode==='freeze'||P.mode==='torch'||P.mode==='leave'||P.mode==='linger')){P.mode='walk'}}
  const P1=Math.max(0,P.seenM),D=Math.max(0,-P.seenM),rainP=Math.max(0,1-P1*1.6)*(1-D*.3);
  P.u+=(P1-P.u)*Math.min(1,dt*P.rate*(P1>P.u?(bst?3.6:1.5):.8));const u=P.u;if(P.hup>0)P.hup=Math.max(0,P.hup-dt*1.1);
  // ── 행동 고르기
  const wantOpen=P.hasUmb&&(rainP>.2||P.shared&&rainP>.1),wantClose=P.hasUmb&&rainP<.12&&!P.shared;
  if(P.od==null)P.od=R_()*.9;
  const m=P.mode;
  if(m==='walk'&&!P.goal){if(wantOpen&&P.uo<.5){if((P.od-=dt)<=0){P.mode=R_()<.4&&!P.pal?'palm':'open';P.mt=0;P.od=null}}else if(wantClose&&P.uo>.5){if((P.od-=dt)<=0){P.mode='close';P.mt=0;P.od=null}}
   else if(!P.hasUmb&&!P.sheltered&&P.rainType==='run'&&rainP>.45&&P.lane!==2&&R_()<dt*.15){P.mode='run';P.cover=P.paper?4:R_()<.5?2:1}else if(rainP>.2&&D<.1&&!P.pal&&P.lane!==2&&R_()<dt*.025){P.mode='look';P.mt=0;P.lookT=1.6+R_()*1.6;P.back=R_()<.45}
   // 장소: 정류장에서 기다리기 · 차양 밑으로 피하기 · 가게로 들어가기 · 길 건너기
   else if(P.lane===1&&!P.pal&&Math.abs(P.x-XB)<.6&&!P.used.stop&&people.filter(o=>o.atStop).length<3&&R_()<(rainP>.3?.7:.35)){P.used.stop=1;P.atStop=1;const ox=spot(P,XB,2.2,-4.45);goGoal(P,ox,-4.45,()=>{P.mode='wait';P.mt=0;P.waitT=6+R_()*9;P.rot=R_()<.5?0:Math.PI})}
   else if(P.lane===1&&!P.pal&&!P.hasUmb&&rainP>.3&&Math.abs(P.x-XA)<.6&&!P.used.awn&&R_()<.6){P.used.awn=1;P.atAwn=1;goGoal(P,spot(P,XA,2.4,-5.0),-5.0,()=>{P.mode='wait';P.mt=0;P.waitT=99;P.rot=P.x<XA?0:Math.PI})}
   else if(P.lane===1&&!P.pal&&!P.used.door&&doors.some(x=>Math.abs(P.x-x)<.35)&&R_()<(rainP>.3?.45:.15)){P.used.door=1;const dx=doors.find(x=>Math.abs(P.x-x)<.35);goGoal(P,dx,-5.85,()=>{P.gone=1})}
   else if(P.lane!==2&&!P.pal&&!P.used.cross&&Math.abs(P.x-XC)<.4&&D<.3&&R_()<.45){P.used.cross=1;let gx=XC;for(let k=0;k<8;k++){gx=XC+(R_()-.5)*1.6;if(!people.some(o=>o!==P&&(o.mode==='xwait'||o.goal&&o.used&&o.used.cross)&&o.lane===P.lane&&Math.abs((o.goal?o.goal.x:o.x)-gx)<.6))break}goGoal(P,gx,P.z,()=>{P.mode='xwait';P.mt=0;P.rot=P.lane===0?Math.PI/2:-Math.PI/2})}}
  else if(m==='xwait'){if(D>.3||P.mt>28){P.mode='walk';P.rot=P.dir>0?0:Math.PI}else if(SIG.ph===3&&P.mt>.25+P.jit*.9){P.mode='walk';const to=P.lane===0?ZF:ZN-.6;P.crossing=1;goGoal(P,P.x+(R_()-.5)*.15,to,()=>{P.crossing=0;P.lane=P.lane===0?1:0;P.z0=P.z;P.rot=P.dir>0?0:Math.PI})}}
  else if(m==='open'){if(P.mt>2.0){P.mode='walk'}}
  else if(m==='close'){if(P.mt>2.3)P.mode='walk'}
  else if(m==='shake'){if(P.mt>1.6)P.mode='walk'}
  else if(m==='palm'){if(P.mt>1.0){if(P.hasUmb){P.mode='open';P.mt=0}else if(P.rainType==='run'&&!P.sheltered){P.mode='run';P.cover=P.paper?4:2}else{P.mode='walk';if(P.rainType==='hood')P.cover=P.hood?3:1}}}
  else if(m==='look'){if(P.mt>P.lookT){if(P.back){P.dir*=-1;P.rot=P.dir>0?0:Math.PI}P.mode='walk'}}
  else if(m==='lookup'){if(P.mt>2.2+P.jit)P.mode='walk'}
  else if(m==='gaze'){P.rot=P.gzR;if(P.mt>P.gzT){P.mode='walk';P.rot=P.dir>0?0:Math.PI}}
  else if(m==='stretch'){if(P.mt>1.7)P.mode='walk'}
  else if(m==='wait'){if(P.mt>P.waitT||(P.atAwn&&rainP<.15&&P.mt>1+P.jit*3)||D>.3){P.mode='walk';P.atStop=0;P.atAwn=0;P.z0=P.z;P.rot=R_()<.5?0:Math.PI;P.dir=P.rot?-1:1}}
  else if(m==='photo'||m==='wave'||m==='point'||m==='hoodoff'){const L_={photo:2.6,wave:1.9,point:2.1,hoodoff:1.2}[m];if(m==='hoodoff'&&P.mt>.5)P.cover=0;if(P.mt>L_)P.mode='walk'}
  else if(m==='talk'){if(P.mt>3.4)P.mode='walk'}
  else if(m==='freeze'){if(P.mt>P.frzT){P.mode='torch';P.mt=0;P.torchT=1.4+R_()*2}}
  else if(m==='torch'){if(P.mt>P.torchT){P.mode='leave';P.mt=0;P.dir=P.x<0?-1:1;P.rot=P.dir>0?0:Math.PI;P.goal=null}}
  else if(m==='linger'){if(P.mt>2.2){P.mode='leave';P.mt=0;P.dir=P.x<0?-1:1;P.rot=P.dir>0?0:Math.PI}}
  else if(m==='run'&&rainP<.1&&D<.1&&P.cover){P.mode='walk';P.cover=0}
  if(rainP<.1&&P.cover&&P.mode!=='run'&&P.mode!=='hoodoff')P.cover=P.cover===3?3:0;
  if(P.vig&&P.mode==='walk')P.vig=null;
  if(P.parent){const pm=P.parent.mode;P.mode=pm==='run'||pm==='open'||pm==='close'||pm==='palm'||pm==='shake'?'walk':pm==='leave'||pm==='torch'||pm==='freeze'?pm:P.mode;if(P.parent.on&&P.dir!==P.parent.dir&&!P.goal){P.dir=P.parent.dir;P.rot=P.parent.rot}}
  const md=P.mode,run=md==='run',stop=!!STOPM[md],dark=md==='freeze'||md==='torch'||md==='leave'||md==='linger';
  // ── 방향: 목표가 있으면 그쪽으로, 아니면 진행 방향. 제자리에서 돌지 않고 호를 그리며 돎
  if(P.goal&&!stop){const gx=P.goal.x-P.x,gz=P.goal.z-(P.z+P.zOff),d=Math.hypot(gx,gz);if(d<.22){const cb=P.onArrive;P.goal=null;P.onArrive=null;P.z+=P.zOff;P.zOff=0;cb&&cb()}else P.rot=Math.atan2(-gz,gx)}
  let dr=P.rot-P.g.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));const turning=Math.abs(dr)>.08;if(turning)P.g.rotation.y+=Math.sign(dr)*Math.min(Math.abs(dr),dt*(stop?3.2:2.4));
  // ── 속도: 1~2걸음에 걸쳐 가속 · 감속
  let vT=stop?0:run?(3.1+D*1.5)*P.spd:md==='leave'?1.75*P.spd:md==='torch'?.35:(.72+.85*u)*(1+D*1.8)*P.spd*(P.cover?1.35:1);if(turning&&!stop)vT*=.55;if(P.crossing&&SIG.ph!==3&&!stop)vT*=1.7;
  const pal=P.pal&&P.pal.on?P.pal:null;
  if(pal&&!stop&&vT>0&&!P.goal){const ah=(pal.x-P.x)*P.dir,lead=P.parent||(P.sheltered?pal:null);vT=Math.max(.25,vT+Math.max(-.35,Math.min(.35,(ah-(lead?.1:.15))*1.2)));if(lead&&lead.sp<.1)vT=0}
  P.zT*=Math.pow(.4,dt);const want=vT;if(!P.goal)for(const o of people){if(o===P||o===pal||o.pal===P)continue;const dx=(o.x-P.x)*P.dir,dz=(o.z+o.zOff)-(P.z+P.zOff);if(dx<=0||dx>2.6||Math.abs(dz)>.6)continue;
   // 앞을 가로질러 가는 사람(길 건너기 · 가게 들어가기): 비켜 가지 말고 잠깐 기다림
   if(o.crossing||o.goal&&Math.abs(Math.sin(o.g.rotation.y))>.6){if(dx<1.3)vT=Math.min(vT,.12);continue}
   const side=k=>{let sg=dz>0?-1:1;const t=P.z+P.zOff+sg*k,B=P.lane===1?[-5.05,-2.85]:P.lane===0?[9.45,12.6]:null;if(B&&(t<B[0]||t>B[1]))sg=-sg;return sg*k};
   if(o.dir===P.dir&&dx<1.4){if(o.sp>want*.65)vT=Math.min(vT,dx<.75?o.sp*.6:o.sp);else P.zT=side(.75)}else if(o.dir!==P.dir)P.zT=side(.65)}
  if(!stop&&P.sp<.15&&want>.3){P.stuck=(P.stuck||0)+dt;if(P.stuck>2){P.zT=(P.zOff>0?-1:1)*.9;vT=Math.max(vT,.6)}}else P.stuck=0;
  // 지킴이: 움직여야 하는데 6초 넘게 멈춰 있으면 목표 · 짝을 풀고 다시 걷고, 12초면 조용히 빠짐
  if(!stop&&!P.hold&&P.sp<.05&&want>.2){P.frz=(P.frz||0)+dt;if(P.frz>6&&P.frz-dt<=6){P.goal=null;P.onArrive=null;P.crossing=0;if(P.pal){if(P.pal.pal===P)P.pal.pal=null;P.pal=null}P.sheltered=false;P.parent=null;P.zT=(P.zOff>0?-1:1)*.8}if(P.frz>12)P.gone=1}else P.frz=0;
  if(P.vig==='puddle')P.zT=P.pud;
  P.zOff+=(P.zT-P.zOff)*Math.min(1,dt*2.5);
  if(!P.goal&&!P.crossing&&P.mode!=='wait'){const zz=P.z+P.zOff;if(P.lane===1){if(zz<-5.05)P.zOff=-5.05-P.z;else if(zz>-2.85)P.zOff=-2.85-P.z}else if(P.lane===0&&zz<9.45)P.zOff=9.45-P.z}
  P.sp+=(vT-P.sp)*Math.min(1,dt*2.4);const v=Math.max(0,P.sp),acc=Math.max(-3,Math.min(3,(P.sp-P.prevSp)/Math.max(dt,1e-3)));P.prevSp=P.sp;
  const ry=P.g.rotation.y;if(!P.hold){P.x+=Math.cos(ry)*v*dt;P.z-=Math.sin(ry)*v*dt}if(!turning&&!P.goal&&md!=='wait')P.z+=(P.z0-P.z)*Math.min(1,dt*.8);
  if(Math.abs(Math.cos(ry))>.3)P.dir=Math.cos(ry)>=0?1:-1;P.g.position.set(P.x,0,P.z+P.zOff);
  // ── 하체: 위상 곡선
  const A=(run?.62:.2+.2*u+D*.15)*P.stride,k=6.2832/(4*(LT+LS)*Math.sin(A))*(run?1.15:1);P.ph+=v*dt*k;const mv=Math.min(1,v/.35),phs=P.ph;
  const kS=run?1:(.72+.28*u),aS=run?1:(.6+.4*u);let hipH=0;const lg=[[THL,KNL,FTL,0],[THR,KNR,FTR,Math.PI]];
  const idle=md==='wait'||md==='xwait'||md==='talk'||md==='linger',ws=idle?Math.sin(now*.7+P.jit*9):0;
  for(const [th,kn,ft,off] of lg){const pl=phs+off,q=fr((pl-Math.PI/2)/6.2832);const ta=Math.sin(pl)*A*mv;let ka=-(run?curve(KNEE_R,q):curve(KNEE,q))*kS*mv-.03;
   if(idle)ka-=Math.max(0,(off?1:-1)*ws)*.16;const fa=-(ta+ka)+curve(ANK,q)*aS*mv;
   b[th].rotation.z=ta;b[kn].rotation.z=ka;b[ft].rotation.z=fa;const drop=.02+LT*Math.cos(ta)+LS*Math.cos(ta+ka)+.07*Math.cos(fa+ta+ka);hipH=Math.max(hipH,drop)}
  const hy=hipH+(run?Math.abs(Math.sin(phs))*.05:0)*mv;b[HIP].position.y+=(hy-b[HIP].position.y)*Math.min(1,dt*20);
  b[HIP].position.z=.025*(-Math.cos(phs))*mv+ws*.03;b[HIP].rotation.x=.06*(-Math.cos(phs))*mv+ws*.04;b[HIP].rotation.y=Math.sin(phs)*(run?.16:.1)*mv;
  // ── 상체: 층마다 목표를 정하고 부드럽게 섞음
  const a8=Math.min(1,dt*8),t=P.mt;const up=md==='gaze'?Math.min(1,t*1.4)*.75:md==='lookup'?Math.min(1,t*2)*Math.min(1,(2.6-t)*2):md==='stretch'?Math.sin(Math.min(1,t/1.6)*Math.PI):(md==='photo'||md==='point')?Math.min(1,t*2.5):0;P.lift+=(Math.max(0,up)-P.lift)*Math.min(1,dt*6);
  const slump=Math.max(P.minSlump,(1-u))*P.slump*(dark?.6:1);
  sm(b[TOR].rotation,'z',run?-(P.cover?.42:.3):-(.36*slump+.04)+P.lift*(md==='stretch'?.25:.12)-acc*.035+(idle?Math.sin(now*1.7+P.jit*5)*.012:0)+(md==='freeze'?.06:0),a8);b[TOR].rotation.y=-Math.sin(phs)*(run?.22:.16)*P.swing*mv;b[TOR].rotation.x=-b[HIP].rotation.x*.8;
  // 머리: 시선 수평 + 두리번 · 대화 · 폰 힐끗 · 빛이 닿을 때 고개 들기 · 정전엔 손전등으로 훑기
  P.glT-=dt;if(P.glT<0){P.glT=3+R_()*7;P.gl=1.2}if(P.gl>0)P.gl-=dt;
  const talk=pal&&!run?Math.max(0,Math.sin(P.mt*.9+P.jit*7))*.6*(pal.z+pal.zOff>P.z+P.zOff?1:-1)*P.dir*(md==='talk'?1.4:1):0;
  const across=P.lane===0?1:-1,lk=md==='look'||md==='torch'||md==='linger'?Math.sin(t*(md==='torch'?1.9:2.6)+P.jit*4)*.9*Math.min(1,t*2):md==='wait'?(P.atStop?Math.sin(now*.25+P.jit*6)*.7:Math.sin(now*.3)*.4):md==='wave'?.9*across*P.dir:md==='photo'?.55*across*P.dir:talk;
  P.look+=(lk-P.look)*Math.min(1,dt*5);b[NECK].rotation.y=P.look-b[TOR].rotation.y*.85;b[NECK].rotation.x=-b[TOR].rotation.x;
  const gl=P.gl>0&&u>.5&&!run&&P.hasPhone&&!dark?Math.sin(Math.min(1,P.gl/1.2)*Math.PI)*.35:0,hu=Math.sin(Math.min(1,P.hup||0)*Math.PI)*.55+(md==='palm'?Math.min(1,t*3)*.5:0)+(md==='photo'?.25:0);
  sm(b[NECK].rotation,'z',run?-.15:-(.38*slump+.12*u)*(md==='look'||talk||md==='torch'?.3:1)-gl+P.lift*.55+hu-b[TOR].rotation.z*.3,a8);sm(b[HEAD].rotation,'z',run?-.1:-(.42*slump+.18*u)*(md==='look'||talk?.2:1)-gl*.5+P.lift*.45,a8);
  b[SKIRT].rotation.z=spring(P.spr.sk,-b[TOR].rotation.z*.7-acc*.08+Math.sin(phs)*(run?.1:.04)*mv,90,9,dt);b[HAIR].rotation.z=spring(P.spr.hair,-b[TOR].rotation.z*.5-acc*.12+Math.cos(phs*2)*.05*mv,60,6,dt);
  // ── 팔
  const L=b,sw=Math.sin(phs-.25)*mv,lag=Math.sin(phs-.9)*mv;
  const T_={sl:-sw*(run?.9:(.28+.3*u)*P.swing),el:run?1.3:.18+.25*u+.15*Math.max(0,lag),slx:0,sr:sw*(run?.9:(.28+.3*u)*P.swing),er:run?1.3:.18+.25*u+.15*Math.max(0,-lag),srx:0};
  if(P.pocket&&!run&&!(P.A==='puffer'&&u>.6)&&!dark){T_.sl=.12;T_.el=.45;T_.slx=.18;T_.sr=.12;T_.er=.45;T_.srx=-.18}
  // ── 우산: 앞으로 가져와 → 오른손으로 살을 밀어 올려 펼침(딸깍) → 머리 위로 / 접을 땐 내려서 접고 두세 번 털고 옆에 듦
  let wF=0,wO=0,rh=0,rhUp=0,ang=P.uAng;
  if(P.hasUmb){
   if(md==='open'){wF=ez(t/.35)*(1-ez((t-1.2)/.55));wO=ez((t-1.2)/.55);rh=ez((t-.35)/.2)*(1-ez((t-1.25)/.3));rhUp=ez((t-.55)/.5);
    if(t>=1.05&&!P.uClk){P.uClk=1;C.sfx&&C.sfx('umb',P.x,P.z)}if(t<.5)P.uClk=0;P.uo=t<.55?0:t<1.05?.85*ez((t-.55)/.5):t<1.2?.85+(1.08-.85)*ez((t-1.05)/.15):1+.08*Math.exp(-(t-1.2)*8)*Math.cos((t-1.2)*26);
    ang=t<.35?E(UH,UF,ez(t/.35)):t<1.2?UF:E(UF,UO,ez((t-1.2)/.55))}
   else if(md==='close'){wO=1-ez(t/.4);wF=ez(t/.4)*(1-ez((t-1.7)/.6));rh=ez((t-.4)/.15)*(1-ez((t-1.0)/.25));rhUp=1-ez((t-.55)/.45);P.uo=t<.55?1:Math.max(0,1-ez((t-.55)/.45));
    const sh=t>1.0&&t<1.7?Math.sin((t-1.0)*28)*.32*(1-(t-1.0)/.7):0;ang=t<.4?E(UO,UF,ez(t/.4)):t<1.7?UF+sh:E(UF,UH,ez((t-1.7)/.6))}
   else if(md==='shake'){wF=ez(t/.3)*(1-ez((t-1.2)/.4));const sh=t>.3&&t<1.1?Math.sin((t-.3)*28)*.3*(1-(t-.3)/.8):0;ang=t<.3?E(UH,UF,ez(t/.3)):t<1.2?UF+sh:E(UF,UH,ez((t-1.2)/.4))}
   else if(P.uo>.5){wO=1;ang=UO}else{ang=UH+Math.sin(phs)*.12*mv}
   P.uAng=ang;
   // 왼팔: 늘어뜨림 ↔ 앞으로 들기 ↔ 머리 위
   const hang={sl:T_.sl*.6,el:.15,slx:0};T_.sl=hang.sl*(1-wF-wO)+.95*wF+.55*wO;T_.el=hang.el*(1-wF-wO)+.75*wF+1.45*wO;T_.slx=-.35*wF-.25*wO}
  else if(P.case&&!run){T_.sl=-sw*.12;T_.el=.06}
  // 머리 가리기: 손이 정수리(신문지면 신문지 양 끝)에 닿도록 계산한 각도. 팔을 어깨 위로 들면 옆으로 모으는 방향이 반대가 됨(안쪽 = 왼팔 +, 오른팔 -)
  if(P.cover===1||P.cover===2||P.cover===4){const K=P.cover===1?[2.245,1.418,.379]:P.cover===2?[2.186,1.479,.415]:[2.134,1.599,.139];T_.sl=K[0];T_.el=K[1];T_.slx=K[2];if(P.cover!==1){T_.sr=K[0];T_.er=K[1];T_.srx=-K[2]}}
  if(md==='stretch'){T_.sl=T_.sr=2.9*P.lift;T_.el=T_.er=.2}
  // 폰(오른손): 구부정하면 허리춤, 꼿꼿하면 가슴 높이
  let usePh=P.hasPhone&&!run&&P.cover!==2&&P.cover!==4&&md!=='stretch'&&!(P.pocket&&!(P.A==='puffer'&&u>.6))||dark&&P.hasPhone;
  if(usePh){T_.sr=.12+.3*u;T_.srx=.18;T_.er=.95+.75*u}
  if(dark&&usePh){T_.sr=E(T_.sr,1.25,P.torch);T_.er=E(T_.er,.25,P.torch);T_.srx=.12}
  if(md==='photo'){T_.sr=2.05;T_.er=.35;T_.srx=.15}
  if(md==='palm'){const k=ez(t/.25)*(1-ez((t-.75)/.25));T_.sr=E(T_.sr,1.35,k);T_.er=E(T_.er,.15,k);T_.srx=E(T_.srx,.05,k)}
  if(md==='wave'){T_.sl=2.75;T_.el=.45+.45*Math.sin(t*13)}
  if(md==='point'){T_.sl=2.35;T_.el=.1}
  if(md==='hoodoff'){const k=Math.sin(Math.min(1,t/1.1)*Math.PI);T_.sr=E(T_.sr,2.6,k);T_.er=E(T_.er,1.6,k);T_.srx=E(T_.srx,.4,k)}
  if(md==='talk'){T_.er+=Math.max(0,Math.sin(t*3.1+P.jit*5))*.35}
  if(P.cane){T_.sr=.3+Math.sin(phs)*.18*mv;T_.er=.35}
  if(P.kid&&P.kid.on){T_.sr=.15;T_.er=.2;T_.srx=(P.kid.z>P.z?.35:-.35)}if(P.parent){T_.sl=.5;T_.el=.3;T_.slx=(P.parent.z>P.z?.4:-.4)}
  // 오른손이 우산을 돕는 동안
  if(rh>0){T_.sr=E(T_.sr,1.0+.4*rhUp,rh);T_.er=E(T_.er,.6-.25*rhUp,rh);T_.srx=E(T_.srx,.48,rh);if(rh>.3)usePh=false}
  const aA=Math.min(1,dt*(md==='open'||md==='close'||md==='shake'?14:8));
  sm(L[SHL].rotation,'z',T_.sl,aA);sm(L[ELL].rotation,'z',T_.el,aA);sm(L[SHL].rotation,'x',T_.slx,aA);sm(L[SHR].rotation,'z',T_.sr,aA);sm(L[ELR].rotation,'z',T_.er,aA);sm(L[SHR].rotation,'x',T_.srx,aA);
  L[SHL].position.x=L[SHR].position.x=.05*slump*.8;
  const hideH=P.pocket&&!usePh&&!run&&P.cover!==1&&P.cover!==2&&!P.hasUmb&&!dark&&rh<.1;L[HAL].scale.setScalar(hideH&&!P.case?.01:1);L[HAR].scale.setScalar(hideH?.01:1);
  // 우산 자세: 대 각도는 몸 자세와 상관없이 정한 각도로(머리 위면 살짝 뒤로, 공유 우산은 일행 쪽으로)
  if(P.hasUmb){const tot=L[TOR].rotation.z+L[SHL].rotation.z+L[ELL].rotation.z;P.umbG.rotation.z=-tot+ang+spring(P.spr.umb,-acc*.05,50,7,dt)*wO;
   P.umbG.rotation.x=(.25+(P.shared?(pal&&pal.z+pal.zOff>P.z+P.zOff?.2:-.2):0))*wO-L[SHL].rotation.x*(wO+wF);P.umbG.position.y=-.02*(1-wO);P.can.set(Math.max(0,Math.min(1.12,P.uo)))}
  // 폰 · 사진 섬광 · 깜빡이는 폰 · 손전등
  P.phone.visible=usePh;P.phone.rotation.z=md==='photo'?2.77:1.2;let pb=usePh?.22+.98*u:0;
  if(md==='flick'||P.vig==='flick'){if(R_()<.25)pb*=.1}
  if(md==='photo'&&t>1.5&&t<1.62){P.flash=1}P.flash=Math.max(0,P.flash-dt*4);
  {const tg=((dark&&md!=='freeze')||(md==='freeze'&&t>.35))&&P.hasPhone?1:0;P.torch+=Math.max(-dt*3,Math.min(dt*3,tg-P.torch))}
  P.glow.material.opacity=usePh?.08+.4*u+P.flash+P.torch*.6:0;P.glow.scale.setScalar(.36+P.flash*2.4+P.torch*.5);P.mat.uniforms.uPh.value=pb*.9+P.flash*4+P.torch*1.2;
  if(!P.tc&&P.torch>0){P.tc=mkTorch();P.g.add(P.tc)}if(P.tc){P.tc.visible=P.torch>.02;P.tc.rotation.y=P.look*.8;if(P.tc.visible&&P.phone.visible){P.tc.updateMatrixWorld();const v=P.phone.getWorldPosition(_tv);P.tc.worldToLocal(v);P.tc.userData.cone.position.copy(v);P.tc.userData.pool.position.set(v.x+v.y*1.75,.02,v.z)}P.tc.children.forEach(o=>o.material.opacity=(o.userData.k||.25)*P.torch)}
  if(P.hood)P.hood.visible=P.cover===3;if(P.paperM)P.paperM.visible=P.cover===4;else if(P.cover===4){P.paperM=new T.Mesh(paperG,P.mat);P.paperM.position.set(.04,.24,0);b[HEAD].add(P.paperM)}
  // 아이: 비 오는 날 가끔 웅덩이에서 첨벙
  if(P.A==='child'&&rainK>.3&&md==='walk'&&R_()<dt*.15){P.jump=.5}if(P.jump>0){P.jump-=dt;b[HIP].position.y+=Math.sin((.5-P.jump)/.5*Math.PI)*.12;if(P.jump<=0){C.splash(P.x,P.z+P.zOff,1.6);C.sfx&&C.sfx('step',P.x,P.z,2.2)}}
  const sg=Math.sin(phs)>0;if(sg!==P.sg&&mv>.3){P.sg=sg;C.sfx&&C.sfx('step',P.x,P.z+P.zOff,(run?1.4:1)*(.5+rainK*.6));if(rainK>.08&&P.lane!==2)C.splash(P.x+P.dir*Math.abs(Math.sin(A))*.9,P.z+P.zOff+(sg?.1:-.1),run?1.5:1)}
  light(P,P1,D);
  const hw=C.halfW(cam.position.z-P.z)+3.5;if(P.x<-hw||P.x>hw||P.gone){P.on=false;P.gone=0;P.atStop=0;P.atAwn=0;S.remove(P.g);if(P.pal&&P.pal.pal===P)P.pal.pal=null;P.pal=null;P.kid=null;P.parent=null;return false}return true}
 // 손전등: 폰에서 앞쪽 아래로 뻗는 원뿔 빛 + 바닥 빛 웅덩이
 const paperG=accGeo(new T.BoxGeometry(.42,.015,.32),.12);
 const beamM=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{opacity:{value:0}},
  vertexShader:'varying float vY;varying vec3 vN;varying vec3 vV;void main(){vY=position.y;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform float opacity;varying float vY;varying vec3 vN;varying vec3 vV;void main(){float k=clamp((vY+2.4)/2.4,0.,1.);float e=pow(abs(dot(normalize(vN),vV)),1.6);gl_FragColor=vec4(vec3(1.,.97,.9)*opacity*k*k*e*1.4,1.);}'});
 // 손전등 빛줄기 밝기는 opacity로 조절(속성을 uniform에 연결)
 const _tv=new T.Vector3();
 function mkTorch(){const g=new T.Group();const bm=beamM();const cone=new T.Mesh(new T.ConeGeometry(.6,2.4,20,1,true).translate(0,-1.2,0),bm);Object.defineProperty(bm,'opacity',{get(){return bm.uniforms.opacity.value},set(v){bm.uniforms&&(bm.uniforms.opacity.value=v)},configurable:true});cone.rotation.z=Math.PI/2-.5;cone.position.set(.4,1.2,0);g.userData.cone=cone;cone.userData.k=.35;g.add(cone);
  const pool=new T.Mesh(new T.CircleGeometry(.75,20),new T.MeshBasicMaterial({color:0xffffff,map:glowT,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));pool.rotation.x=-Math.PI/2;pool.position.set(2.2,.02,0);pool.userData.k=.5;g.add(pool);g.userData.pool=pool;return g}
 // ── 낙숫물: 펼친 우산 가장자리 · 차양 · 정류장 지붕 끝에서 떨어지는 물방울
 const ND=lite?120:320,dG=new T.BufferGeometry(),dP=new Float32Array(ND*3).fill(-99),dV=new Float32Array(ND),dA=new Float32Array(ND);let dI=0;
 dG.setAttribute('position',new T.BufferAttribute(dP,3));dG.setAttribute('aA',new T.BufferAttribute(dA,1));
 const dM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uA:{value:0}},vertexShader:'attribute float aA;varying float vA;void main(){vA=aA;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(42./-mv.z,1.,3.);gl_Position=projectionMatrix*mv;}',fragmentShader:'uniform float uA;varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.85,.9,1.)*smoothstep(.5,.1,d)*vA*uA,1.);}'});
 const dO=new T.Points(dG,dM);dO.frustumCulled=false;S.add(dO);const _dv=new T.Vector3();
 const drop=(x,y,z,a)=>{const i=dI++%ND;dP[i*3]=x;dP[i*3+1]=y;dP[i*3+2]=z;dV[i]=-(.5+R_()*.6);dA[i]=a||1};
 function drips(dt,rainK){dM.uniforms.uA.value=Math.min(1,rainK*1.3)*.75;if(rainK>.2){
   if(R_()<dt*rainK*9)drop(XA+(R_()-.5)*3.2,2.92,-4.6,.8);if(R_()<dt*rainK*8)drop(XB+(R_()-.5)*3,2.4,-4.06,.8);
   for(const P of people)if(P.hasUmb&&P.uo>.8&&R_()<dt*rainK*(P.lane===2?3:7)){const a=P.can.g.attributes.position.array,j=(CPR.length-1)*CSEG+(R_()*CSEG|0);_dv.set(a[j*3],a[j*3+1],a[j*3+2]);P.canM.localToWorld(_dv);drop(_dv.x,_dv.y,_dv.z,1)}}
  for(let i=0;i<ND;i++){if(dP[i*3+1]<-50)continue;dV[i]-=9.8*dt;dP[i*3+1]+=dV[i]*dt;if(dP[i*3+1]<=0){if(R_()<.12)C.splash(dP[i*3],dP[i*3+2],.45);dP[i*3+1]=-99}}
  dG.attributes.position.needsUpdate=true;dG.attributes.aA.needsUpdate=true}
 // ── 연출 감독: 8~15초마다 작은 장면 하나를 화면 좌우 1/3에. 동시에 둘은 열지 않음
 let vigT=5+R_()*5,vig=null,fgT=10+R_()*12;
 function director(dt,D){if(vig){if(!vig.on||vig.mode==='walk'||vig.mode==='run'){vig=null;vigT=8+R_()*7}return}vigT-=dt;if(vigT>0)return;vigT=2;
  const st=C.target();if(st<-.5)return;
  const cand=people.filter(p=>{if(p.mode!=='walk'||p.goal||p.lane===2||p.parent||p.atStop)return false;const hw=C.halfW(cam.position.z-p.z);return Math.abs(p.x)>hw*.3&&Math.abs(p.x)<hw*.85});if(!cand.length)return;
  for(let tries=0;tries<6;tries++){const P=cand[R_()*cand.length|0];const opts=st>.5?['photo','wave','talk','point','hoodoff','shake','lookup']:['palm','puddle','flick','look'];const k=opts[R_()*opts.length|0];
   const ok=k==='photo'?P.hasPhone:k==='talk'?!!(P.pal&&P.pal.on):k==='point'?P.A==='child'||!!(P.kid&&P.kid.on):k==='hoodoff'?P.cover===3:k==='shake'?P.hasUmb&&P.uo<.3:k==='palm'?!P.hasUmb||P.uo<.5:k==='flick'?P.hasPhone&&P.flick:true;if(!ok)continue;
   const who=k==='point'&&P.kid?P.kid:P;
   if(k==='puddle'){P.vig='puddle';P.pud=(R_()<.5?-1:1)*.65;setTimeout(()=>{if(P.vig==='puddle')P.vig=null},1600);vig={on:true,mode:'x'};setTimeout(()=>vig&&(vig.on=false),1700);return}
   if(k==='flick'){P.vig='flick';setTimeout(()=>{if(P.vig==='flick')P.vig=null},2200);vig={on:true,mode:'x'};setTimeout(()=>vig&&(vig.on=false),2300);return}
   who.mode=k==='look'?'look':k;who.mt=0;if(k==='look'){who.lookT=2;who.back=false}if(k==='talk'&&P.pal){P.pal.mode='talk';P.pal.mt=0}vig=who;return}}
 return {people,spots:{XA,XB,XC,ZF,ZN,doors},
  update(dt,P,D,rainK){const rate=window.__cityNoSpawn?0:D>0?.7*(1-D*1.2):.7+1.5*P;if(R_()<Math.max(0,rate)*dt)spawn(false);
   // 앞층: 가끔 카메라 바로 앞을 크고 어두운 실루엣이 지나감 (휴대폰에선 더 자주)
   fgT-=dt;if(fgT<0){fgT=(cam.aspect<1?12:20)+R_()*(cam.aspect<1?12:20);if(D<.3)spawn(false,'fg')}
   for(let i=people.length-1;i>=0;i--)if(!pose(people[i],dt,rainK))people.splice(i,1);
   // 정전 마지막 한 명: 꺼진 가로등 밑에 잠시 섰다가 떠남
   if(D>.6&&people.length===1){const p=people[0];if(p.mode==='leave'&&!p.lingered){p.lingered=1;let best=null,bd=99;for(const l of C.lamps){const d=Math.abs(l.hx-p.x)+Math.abs(l.hz-p.z)*.5;if(d<bd&&Math.abs(l.hz-p.z)<4){bd=d;best=l}}if(best){goGoal(p,best.hx,p.z,()=>{p.mode='linger';p.mt=0});p.mode='walk'}}}
   director(dt,D);sigTick(dt,D);drips(dt,rainK);
   const lit=Math.max(0,P);stopLit[0].material.opacity=.06+.22*lit;stopLit[1].material.opacity=.15+.5*lit;doorLit.forEach(d=>d.material.opacity=.03+.12*lit)},
  // 차: 건너는 사람이 있으면 횡단보도 앞에서 멈춤
 stopFor(c){const line=(XC-c.x)*c.dir-4.2;if(line<-.8||line>45)return -1;
   if(window.__cityBlock||people.some(p=>p.crossing&&Math.abs(p.x-XC)<2&&p.z<9&&p.z>-2.6))return Math.max(0,line);
   if(!SIG.on||line<0)return -1;
   if(SIG.ph===1&&c.yN!==SIG.n){c.yN=SIG.n;c.yGo=line<c.v*.45}
   const go=c.yN===SIG.n&&c.yGo;if(SIG.ph===0||go)return -1;return line},
  sig(){return {ph:SIG.ph,t:+SIG.t.toFixed(1),on:SIG.on}},
  yieldFor(c){const ahead=(XC-c.x)*c.dir;if(ahead<1.5||ahead>11)return false;return !!window.__cityBlock||people.some(p=>p.crossing&&Math.abs(p.x-XC)<2&&p.z<9&&p.z>-2.6)},
  seed(n){for(let i=0;i<n;i++)spawn(true)},
  // 번개가 치면 한두 사람이 멈춰 서서 멀리 발전소 쪽을 올려다봄
  gaze(px,pz){const c=people.filter(p=>p.mode==='walk'&&!p.goal&&p.lane!==2&&!p.pal&&!p.crossing&&p.u<.6).sort(()=>R_()-.5).slice(0,1+(R_()<.4?1:0));c.forEach((p,i)=>setTimeout(()=>{if(!p.on||p.mode!=='walk'||p.goal)return;p.mode='gaze';p.mt=0;p.gzT=2.6+R_()*2;p.gzR=Math.atan2(-(pz-p.z),px-p.x)},250+i*500+R_()*400));return c.length},
  stats(){return people.map(p=>({go:p.goal?[+p.goal.x.toFixed(1),+p.goal.z.toFixed(1)]:0,cr:p.crossing?1:0,ry:+p.g.rotation.y.toFixed(2),zo:+p.zOff.toFixed(2),zT:+p.zT.toFixed(2),st:+(p.stuck||0).toFixed(1),dir:p.dir,gx:+p.g.position.x.toFixed(2),gz:+p.g.position.z.toFixed(2),pl:p.pal&&p.pal.on?people.indexOf(p.pal):-1,cr:p.crossing?1:0,mt:+(p.mt||0).toFixed(2),md:p.mode,h:p.hasUmb?1:0,uo:+(p.uo||0).toFixed(2),a:p.A,x:+p.x.toFixed(1),z:+p.z.toFixed(1),sp:+p.sp.toFixed(2),m:p.mode,l:p.lane,u:+p.u.toFixed(2)}))},
  force(i,mode){const p=people[i];if(p){p.mode=mode;p.mt=0}},
  cover(c,hold){const P=people.find(p=>p.lane!==2&&!p.pal&&!p.hasUmb&&p.A!=='child'&&p.A!=='elder');if(!P)return null;P.mode='run';P.cover=c;P.hold=hold?1:0;P.goal=null;return {x:P.x,z:P.z+P.zOff,a:P.A,dir:P.dir}},
  demo(mode){for(let i=people.length-1;i>=0;i--){const p=people[i];p.on=false;S.remove(p.g);p.pal=null;p.kid=null;p.parent=null}people.length=0;window.__cityNoSpawn=1;const P=get('worker')||get('longhair')||get('student');if(!P)return -1;P.hasUmb=true;P.shared=false;P.big=false;P.can.sc=1;P.sheltered=false;P.parent=null;place(P,0,1,0,ZN);P.hasUmb=true;P.umbG.visible=true;if(P.case)P.case.visible=false;
   P.uo=mode==='close'?1:0;P.uAng=mode==='close'?UO:UH;P.can.set(P.uo);P.mode=mode;P.mt=0;P.sp=0;P.hold=1;P.u=mode==='close'?1:0;return people.indexOf(P)},
  calls(){return people.length}}};
