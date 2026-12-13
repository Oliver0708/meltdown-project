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
  // 팔 · 손(장갑 모양 덩어리 + 엄지)
  const sl=coat||puff?(puff?.025:.01):0;
  [[-1,SHL,ELL,HAL],[1,SHR,ELR,HAR]].forEach(([sd,s_,e_,h_])=>{const z=sd*sw;
   B.lathe([[.001,.93],[.042+sl,.94],[.047+sl,1.0],[.052+sl,1.12],[.057+sl,1.2],[.062+sl,1.32],[.068+sl,1.45],[.045,1.53],[.001,1.545]],10,0,z,1,1,armW(s_,e_,h_),puff?SH.puff:coat?SH.coat:SH.jacket);
   B.lathe([[.001,.8],[.032,.81],[.042,.86],[.038,.91],[.001,.935]],8,.005,z,.8,1,W(h_),SH.skin,1);B.sphere(.035,.885,z,.017,.024,.017,6,W(h_),SH.skin,1)});
  return B.geo()}
 // ── 사람 전용 재질: 장면의 빛 값(가로등 · 네온 · 전조등 · 폰)을 사람마다 받아서 계산. 점광원은 쓰지 않음
 const VS=`attribute float aSh;attribute float aSk;varying float vSh;varying float vSk;varying vec3 vN;varying vec3 vW;varying float vFog;
  #include <common>
  #include <skinning_pars_vertex>
  void main(){vSh=aSh;vSk=aSk;
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  vW=(modelMatrix*vec4(transformed,1.)).xyz;vN=normalize(mat3(modelMatrix)*objectNormal);vFog=-mvPosition.z;}`;
 const FS=`uniform float uRim;uniform vec3 uRimD;uniform float uHL;uniform vec3 uHLD;uniform float uFill;uniform vec3 uFillD;uniform float uPh;uniform vec3 uPhP;uniform float uAmb;uniform float uWet;uniform float uFl;uniform vec3 uFlP;uniform vec3 uFlD;uniform float uFogD;uniform vec3 uFogC;uniform float uScr;
  varying float vSh;varying float vSk;varying vec3 vN;varying vec3 vW;varying float vFog;
  void main(){vec3 N=normalize(vN)*(gl_FrontFacing?1.:-1.);vec3 V=normalize(cameraPosition-vW);float nv=max(0.,dot(N,V));float fres=pow(1.-nv,2.4);
   float rim=fres*max(0.,dot(N,uRimD)*.8+.2)*uRim;float hl=pow(1.-nv,1.6)*max(0.,dot(N,uHLD))*uHL;
   float spec=pow(max(0.,dot(reflect(-V,N),uRimD)),18.)*uRim*uWet*.6;
   vec3 Lp=uPhP-vW;float dp=length(Lp);float ph=max(0.,dot(N,Lp/dp))*uPh/(1.+dp*dp*22.)*(.25+.75*vSk);
   float fill=max(0.,dot(N,uFillD)*.6+.4)*uFill;
   float base=vSh+uScr;
   vec3 c=vec3(base)*(uAmb+fill)+vec3(1.,.95,.86)*(rim+hl+spec)+vec3(.85,.93,1.)*ph+vec3(uScr*2.2);
   float fg=1.-exp(-uFogD*uFogD*vFog*vFog);gl_FragColor=vec4(mix(c,uFogC,fg),1.);}`;
 function mkMat(){return new T.ShaderMaterial({uniforms:{uRim:{value:0},uRimD:{value:new T.Vector3(0,1,0)},uHL:{value:0},uHLD:{value:new T.Vector3(1,0,0)},uFill:{value:0},uFillD:{value:new T.Vector3(0,0,-1)},uPh:{value:0},uPhP:{value:new T.Vector3()},uAmb:{value:.03},uWet:{value:0},uFl:{value:0},uFlP:{value:new T.Vector3()},uFlD:{value:new T.Vector3()},uScr:{value:0},...C.fogU},vertexShader:VS,fragmentShader:FS,side:T.DoubleSide})}
 // 소품용: 같은 재질을 쓰려면 밝기 속성(aSh)이 있어야 함
 const accGeo=(g,sh,scr)=>{const n=g.attributes.position.count;g.setAttribute('aSh',new T.Float32BufferAttribute(new Array(n).fill(sh),1));g.setAttribute('aSk',new T.Float32BufferAttribute(new Array(n).fill(0),1));return g};
 const merge=(list)=>{const P=[],I=[];let off=0;list.forEach(g=>{g=g.index?g:g;const p=g.attributes.position.array;for(let i=0;i<p.length;i++)P.push(p[i]);const ix=g.index?g.index.array:[...Array(p.length/3).keys()];ix.forEach(v=>I.push(v+off));off+=p.length/3});const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setIndex(I);o.computeVertexNormals();return o};
 // ── 우산: 캐노피는 꼭짓점을 직접 움직여 접힘 ↔ 펼침 (살대 사이 천이 접혀 들어감)
 const CSEG=16,CPR=[[.0,.16],[.05,.155],[.22,.12],[.4,.05],[.55,-.04],[.64,-.13]];
 function mkCanopy(sc){const n=CPR.length*CSEG,pos=new Float32Array(n*3),I=[];for(let i=0;i<CPR.length-1;i++)for(let j=0;j<CSEG;j++){const a=i*CSEG+j,b=i*CSEG+(j+1)%CSEG,c=a+CSEG,d=b+CSEG;I.push(a,b,c,b,d,c)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(I);accGeo(g,.06);const cp={g,sc,set(o){const p=g.attributes.position.array;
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
 const get=a=>pool.find(p=>!p.on&&p.A===a)||null;
 // ── 성격(반응 · 걸음 버릇)
 function persona(P){const A=P.A;P.jit=R_()*.4;P.rate=.6+R_()*1.1;P.spd=(A==='elder'?.62:A==='student'?1.12:A==='child'?1.0:.85+R_()*.3);P.stride=(A==='elder'?.7:A==='longhair'?.85:A==='student'?1.08:.9+R_()*.2)*(A==='child'?.75:1);
  P.swing=A==='puffer'?.3:.6+R_()*.7;P.slump=A==='elder'?1.25:.8+R_()*.35;P.bobK=A==='student'?1.4:A==='elder'?.5:.8+R_()*.4;P.minSlump=A==='elder'?.45:0;
  P.pocket=A==='puffer'||(A!=='elder'&&A!=='child'&&R_()<.2);P.hasPhone=A!=='elder'&&A!=='child';
  P.rainType=P.hasUmb?'umb':A==='student'?'hood':A==='elder'?'ignore':R_()<.38?'run':R_()<.45?'hood':'ignore';P.lightType=A==='elder'?'lookup':R_()<.5?'straight':R_()<.65?'lookup':'stretch';P.glT=2+R_()*6}
 // ── 생성
 function place(P,lane,dir,x,z,m){P.on=true;P.lane=lane;P.dir=dir;P.rot=dir>0?0:Math.PI;P.g.rotation.y=P.rot;P.x=x;P.z=z;P.z0=z;persona(P);
  const sm=Math.max(-1,Math.min(1,C.target()));P.seenM=sm;P.nextM=sm;P.wait=0;P.u=Math.max(0,sm)*.75;P.mode='walk';P.mt=0;P.cover=0;P.look=0;P.sp=.6;P.pal=null;P.kid=null;P.zOff=0;P.zT=0;P.lift=0;P.od=null;P.hup=0;P.ph=R_()*6;P.prevSp=.6;
  const rainP=Math.max(0,1-Math.max(0,sm)*1.6);P.uo=P.hasUmb&&rainP>.2?1:0;P.umbG.visible=P.hasUmb;if(P.case)P.case.visible=!P.hasUmb;
  if(rainP>.3){if(P.rainType==='run'){P.mode='run';P.cover=R_()<.5?2:1}else if(P.rainType==='hood')P.cover=P.hood?3:1}
  P.g.position.set(x,0,z);P.g.scale.setScalar(P.A==='child'?.62:1);S.add(P.g);people.push(P)}
 function spawn(anyX){let A=nextA(),lane=R_()<.68?0:1;const dir=R_()<.5?1:-1,hw=C.halfW(cam.position.z-(lane?-3.9:10.6))+1.5;
  let x=anyX?(R_()*2-1)*hw*.9:(dir>0?-hw:hw);const z=lane?-3.9+(R_()-.5)*1.2:10.6+(R_()-.5)*2.2;
  if(people.some(o=>o.lane===lane&&Math.abs(o.x-x)<1.8&&Math.abs(o.z-z)<1))return;
  const rain=Math.max(0,1-Math.max(0,C.target())*1.6)>.3;
  if(A==='pair'||A==='child'){const lead=get(A==='child'?(R_()<.5?'longhair':'worker'):(R_()<.5?'worker':'longhair'));const kid=A==='child'?get('child'):get(R_()<.5?'longhair':'student');if(!lead||!kid)return;
   lead.hasUmb=A==='pair'||rain&&R_()<.6;kid.hasUmb=false;place(lead,lane,dir,x,z);const zz=z+(z>10.6||lane?-1:1)*(A==='pair'?.42:.5);place(kid,lane,dir,x-dir*.15,zz);
   lead.pal=kid;kid.pal=lead;lead.shared=A==='pair';kid.sheltered=A==='pair';if(A==='child'){lead.kid=kid;kid.parent=lead;kid.spd=lead.spd}kid.spd=lead.spd;kid.mode=lead.mode==='run'?'walk':kid.mode;kid.cover=0;kid.rainType='ignore';lead.big=A==='pair';lead.can.sc=A==='pair'?1.4:1;lead.can.set(lead.uo);return}
  const P=get(A);if(!P)return;P.hasUmb=A!=='elder'&&A!=='puffer'&&R_()<.55;P.shared=false;P.big=false;P.can.sc=1;P.sheltered=false;P.parent=null;place(P,lane,dir,x,z);P.can.set(P.uo)}
 // ── 장면의 빛을 사람마다 계산 (가로등 역광 · 네온과 가게 채움 · 전조등 · 폰)
 const tv=new T.Vector3(),tv2=new T.Vector3(),hv=new T.Vector3();
 function light(P,P1,D){const u=P.mat.uniforms,px=P.g.position.x,pz=P.g.position.z,py=1.3;
  let s=0;hv.set(0,0,0);for(const l of C.lamps){if(!(l.k>0))continue;const dx=l.hx-px,dy=5.9-py,dz=l.hz-pz,d2=dx*dx+dz*dz,wgt=l.k*Math.exp(-d2/(2*4.2*4.2));if(wgt<.01)continue;s+=wgt;const il=1/Math.sqrt(d2+dy*dy);hv.x+=dx*il*wgt;hv.y+=dy*il*wgt;hv.z+=dz*il*wgt}
  if(s>0)hv.normalize();else hv.set(0,1,-.3).normalize();u.uRim.value+=(Math.min(1.5,s*1.5)-u.uRim.value)*.25;u.uRimD.value.lerp(hv,.25);
  // 네온 · 가게 창문: 앞쪽(-z)에서 받치는 채움 빛
  let n=0;for(const ne of C.neons){const o=ne.m.material.opacity;if(o<.02)continue;const dx=ne.m.position.x-px,dz=ne.m.position.z-pz;n+=o*Math.exp(-dx*dx/(2*7*7))/(1+dz*dz*.012)}
  u.uFill.value+=((.04+.22*P1)*(1-D)+n*.18-u.uFill.value)*.2;u.uFillD.value.set(0,.2,-1).normalize();
  u.uAmb.value=(.025+.03*P1)*(1-D*.7);
  // 전조등: 다가오는 차가 옆에서 훑고 지나감
  let h=0;tv2.set(1,0,0);for(const c of C.cars){const rel=(px-c.x)*c.dir;if(rel<-1||rel>12)continue;const k=(1-rel/12)*(c.nice?1.2:.45)/(1+Math.abs(pz-c.z)*.08);if(k>h){h=k;tv2.set(c.x-px,.2,c.z-pz).normalize()}}
  u.uHL.value+=(h-u.uHL.value)*.3;u.uHLD.value.copy(tv2);
  // 그림자: 전조등이 오면 반대쪽으로 길게
  P.shadow.scale.set(1+h*2.4,1,1);P.shadow.position.x=-tv2.x*h*.9*(P.dir);P.shadow.material=shadowM;
  // 폰
  P.phone.getWorldPosition(tv);u.uPhP.value.copy(tv);u.uWet.value=Math.min(1,u.uWet.value+(C.rainK()>.2?.002:-.004));if(u.uWet.value<0)u.uWet.value=0}
 // ── 스프링(2차 동작): 늦게 따라오고 살짝 출렁임
 const spring=(s,tgt,k,c,dt)=>{s[1]+=(-(s[0]-tgt)*k-s[1]*c)*dt;s[0]+=s[1]*dt;return s[0]};
 // 걸음 곡선(정상 보행 참고): q=0 뒤꿈치 착지 → .5 발끝 차기 → 흔들기
 const KNEE=[[0,.08],[.12,.24],[.38,.04],[.5,.28],[.62,.98],[.76,.8],[.9,.16],[1,.08]],ANK=[[0,.22],[.08,0],[.4,-.04],[.5,-.45],[.58,-.28],[.7,.05],[.88,.12],[1,.22]];
 const KNEE_R=[[0,.25],[.15,.45],[.35,.3],[.5,.6],[.65,1.7],[.8,1.4],[.95,.4],[1,.25]];
 const sm=(o,k,v,a)=>{o[k]+=(v-o[k])*a};
 // ── 한 사람 움직이기
 function pose(P,dt,rainK){P.mt+=dt;const b=P.b,now=C.now();
  // 빛의 물결: 빛이 내 자리에 닿는 순간 반응
  const gm=Math.max(-1,Math.min(1,C.target())),bst=now-C.burstAt()<1.5;if(gm!==P.nextM){P.nextM=gm;P.wait=bst?.08+Math.min(.42,C.WAVE(P.x)*.45)+P.jit*.3:C.WAVE(P.x)+P.jit}
  if(P.wait>0)P.wait-=dt;else if(P.seenM!==P.nextM){const was=P.seenM;P.seenM=P.nextM;
   if(P.seenM>.5&&was<=.5){P.hup=1;if(!bst&&P.mode==='walk'&&P.lightType!=='straight'&&!P.pal){P.mode=P.lightType;P.mt=0}}
   if(P.seenM<=.2&&was>.5&&!P.hasUmb&&!P.sheltered){if(P.rainType==='run'){P.mode='run';P.cover=R_()<.5?2:1}else if(P.rainType==='hood')P.cover=P.hood?3:1}}
  const P1=Math.max(0,P.seenM),D=Math.max(0,-P.seenM),rainP=Math.max(0,1-P1*1.6)*(1-D*.3);
  P.u+=(P1-P.u)*Math.min(1,dt*P.rate*(P1>P.u?(bst?3.6:1.5):.8));const u=Math.max(P.minSlump?0:0,P.u);if(P.hup>0)P.hup=Math.max(0,P.hup-dt*1.1);
  // ── 행동 고르기
  const wantOpen=P.hasUmb&&rainP>.2;if(!wantOpen)P.od=null;else if(P.od==null)P.od=R_()*.8;
  if(D>.3&&P.mode!=='run'&&!P.parent){P.mode='run';P.cover=0}
  if(P.mode==='walk'){if(wantOpen&&P.uo<.5&&(P.od-=dt)<=0){P.mode='open';P.mt=0}else if(!P.hasUmb&&!P.sheltered&&P.rainType==='run'&&rainP>.45&&R_()<dt*.15){P.mode='run';P.cover=R_()<.5?2:1}else if(rainP>.2&&D<.1&&!P.pal&&R_()<dt*.03){P.mode='look';P.mt=0;P.lookT=1.6+R_()*1.6;P.back=R_()<.45}}
  else if(P.mode==='open'){if(P.mt>1.25)P.mode='walk'}
  else if(P.mode==='look'){if(P.mt>P.lookT){if(P.back){P.dir*=-1;P.rot=P.dir>0?0:Math.PI}P.mode='walk'}}
  else if(P.mode==='lookup'){if(P.mt>2.2+P.jit)P.mode='walk'}
  else if(P.mode==='stretch'){if(P.mt>1.7)P.mode='walk'}
  else if(P.mode==='run'&&rainP<.1&&D<.1&&P.cover){P.mode='walk';P.cover=0}
  if(rainP<.1&&P.cover&&P.mode!=='run')P.cover=0;
  if(P.parent){P.mode=P.parent.mode==='run'?'walk':P.parent.mode==='open'?'walk':P.mode;if(P.parent.on&&P.dir!==P.parent.dir){P.dir=P.parent.dir;P.rot=P.parent.rot}}
  const run=P.mode==='run',stop=P.mode==='open'||P.mode==='look'||P.mode==='lookup'||P.mode==='stretch';
  // ── 방향: 제자리에서 돌지 않고 호를 그리며 돎
  let dr=P.rot-P.g.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));const turning=Math.abs(dr)>.08;if(turning)P.g.rotation.y+=Math.sign(dr)*Math.min(Math.abs(dr),dt*2.4);
  // ── 속도: 1~2걸음에 걸쳐 가속 · 감속
  let vT=stop?0:run?(3.1+D*1.5)*P.spd:(.72+.85*u)*(1+D*1.8)*P.spd*(P.cover?1.35:1);if(turning)vT*=.55;
  const pal=P.pal&&P.pal.on?P.pal:null;
  if(pal&&!stop&&vT>0){const ah=(pal.x-P.x)*P.dir,lead=P.parent||(P.sheltered?pal:null);vT=Math.max(.25,vT+Math.max(-.35,Math.min(.35,(ah-(lead?.1:.15))*1.2)));if(lead&&lead.sp<.1)vT=0}
  P.zT*=Math.pow(.4,dt);const want=vT;for(const o of people){if(o===P||o===pal||o.lane!==P.lane)continue;const dx=(o.x-P.x)*P.dir,dz=(o.z+o.zOff)-(P.z+P.zOff);if(dx<=0||dx>2.6||Math.abs(dz)>.6)continue;
   if(o.dir===P.dir&&dx<1.4){if(o.sp>want*.65)vT=Math.min(vT,Math.max(o.sp,.3));else P.zT=(dz>0?-1:1)*.75}else if(o.dir!==P.dir)P.zT=(dz>0?-1:1)*.65}
  if(!stop&&P.sp<.15&&want>.3){P.stuck=(P.stuck||0)+dt;if(P.stuck>2){P.zT=(P.zOff>0?-1:1)*.9;vT=Math.max(vT,.6)}}else P.stuck=0;
  P.zOff+=(P.zT-P.zOff)*Math.min(1,dt*2.5);
  P.sp+=(vT-P.sp)*Math.min(1,dt*2.4);const v=Math.max(0,P.sp),acc=Math.max(-3,Math.min(3,(P.sp-P.prevSp)/Math.max(dt,1e-3)));P.prevSp=P.sp;
  const ry=P.g.rotation.y;P.x+=Math.cos(ry)*v*dt;P.z-=Math.sin(ry)*v*dt;if(!turning)P.z+=(P.z0-P.z)*Math.min(1,dt*.8);
  P.dir=Math.cos(ry)>=0?1:-1;P.g.position.set(P.x,0,P.z+P.zOff);
  // ── 하체: 위상 곡선
  const A=(run?.62:.2+.2*u+D*.15)*P.stride,k=6.2832/(4*(LT+LS)*Math.sin(A))*(run?1.15:1);P.ph+=v*dt*k;const mv=Math.min(1,v/.35),phs=P.ph;
  const kS=run?1:(.72+.28*u),aS=run?1:(.6+.4*u);let hipH=0;const lg=[[THL,KNL,FTL,0],[THR,KNR,FTR,Math.PI]];
  for(const [th,kn,ft,off] of lg){const pl=phs+off,q=fr((pl-Math.PI/2)/6.2832);const ta=Math.sin(pl)*A*mv;const ka=-(run?curve(KNEE_R,q):curve(KNEE,q))*kS*mv-.03;const fa=-(ta+ka)+curve(ANK,q)*aS*mv;
   b[th].rotation.z=ta;b[kn].rotation.z=ka;b[ft].rotation.z=fa;const drop=.02+LT*Math.cos(ta)+LS*Math.cos(ta+ka)+.07*Math.cos(fa+ta+ka);hipH=Math.max(hipH,drop)}
  // 디딤발 높이로 몸 높이 보정 + 골반 이동 · 처짐
  const hy=hipH+(run?Math.abs(Math.sin(phs))*.05:0)*mv;b[HIP].position.y+=(hy-b[HIP].position.y)*Math.min(1,dt*20);
  b[HIP].position.z=.025*(-Math.cos(phs))*mv;b[HIP].rotation.x=.06*(-Math.cos(phs))*mv;b[HIP].rotation.y=Math.sin(phs)*(run?.16:.1)*mv;
  // ── 상체: 층마다 목표를 정하고 부드럽게 섞음(0.2~0.3초)
  const a8=Math.min(1,dt*8);const up=P.mode==='lookup'?Math.min(1,P.mt*2)*Math.min(1,(2.6-P.mt)*2):P.mode==='stretch'?Math.sin(Math.min(1,P.mt/1.6)*Math.PI):0;P.lift+=(Math.max(0,up)-P.lift)*Math.min(1,dt*6);
  const slump=Math.max(P.minSlump,(1-u))*P.slump;
  sm(b[TOR].rotation,'z',run?-(P.cover?.42:.3):-(.36*slump+.04)+P.lift*(P.mode==='stretch'?.25:.12)-acc*.035,a8);b[TOR].rotation.y=-Math.sin(phs)*(run?.22:.16)*P.swing*mv;b[TOR].rotation.x=-b[HIP].rotation.x*.8;
  // 머리: 몸이 흔들려도 시선은 거의 수평 + 두리번 · 대화 · 폰 힐끗 · 빛이 닿을 때 고개 들기
  P.glT-=dt;if(P.glT<0){P.glT=3+R_()*7;P.gl=1.2}if(P.gl>0)P.gl-=dt;
  const talk=pal&&!run?Math.max(0,Math.sin(P.mt*.9+P.jit*7))*.6*(pal.z+pal.zOff>P.z+P.zOff?1:-1)*P.dir:0;
  const lk=P.mode==='look'?Math.sin(P.mt*2.6)*.9*Math.min(1,P.mt*2):talk;P.look+=(lk-P.look)*Math.min(1,dt*6);b[NECK].rotation.y=P.look-b[TOR].rotation.y*.85;b[NECK].rotation.x=-b[TOR].rotation.x;
  const gl=P.gl>0&&u>.5&&!run&&P.hasPhone?Math.sin(Math.min(1,P.gl/1.2)*Math.PI)*.35:0,hu=Math.sin(Math.min(1,P.hup||0)*Math.PI)*.55;
  sm(b[NECK].rotation,'z',run?-.15:-(.38*slump+.12*u)*(P.mode==='look'||talk?.3:1)-gl+P.lift*.55+hu-b[TOR].rotation.z*.3,a8);sm(b[HEAD].rotation,'z',run?-.1:-(.42*slump+.18*u)*(P.mode==='look'||talk?.2:1)-gl*.5+P.lift*.45,a8);
  // 2차 동작: 코트 자락 · 머리카락
  b[SKIRT].rotation.z=spring(P.spr.sk,-b[TOR].rotation.z*.7-acc*.08+Math.sin(phs)*(run?.1:.04),90,9,dt);b[HAIR].rotation.z=spring(P.spr.hair,-b[TOR].rotation.z*.5-acc*.12+Math.cos(phs*2)*.05,60,6,dt);
  // ── 팔
  const L=b,sw=Math.sin(phs-.25)*mv,lag=Math.sin(phs-.9)*mv;
  const armT={sl:-sw*(run?.9:(.28+.3*u)*P.swing),el:run?1.3:.18+.25*u+.15*Math.max(0,lag),slx:0,sr:sw*(run?.9:(.28+.3*u)*P.swing),er:run?1.3:.18+.25*u+.15*Math.max(0,-lag),srx:0};
  if(P.pocket&&!run&&!(P.A==='puffer'&&u>.6)){armT.sl=.12;armT.el=.45;armT.slx=.18;armT.sr=.12;armT.er=.45;armT.srx=-.18}
  // 우산(왼손): 펴는 동작(들어 올림 → 팡 펼침) · 그친 비엔 걸으며 접음
  if(P.hasUmb){if(P.mode==='open'){const t=P.mt;P.uo=t<.45?0:Math.min(1.12,(t-.45)/.22);if(t>.67)P.uo=1+.12*Math.exp(-(t-.67)*7)*Math.cos((t-.67)*24)}else if(wantOpen||P.shared&&rainP>.1)P.uo=Math.min(1,P.uo+dt*2);else P.uo=Math.max(0,P.uo-dt*.8);
   const raise=P.mode==='open'?Math.min(1,P.mt/.4):Math.min(1,P.uo*1.6);armT.sl=.55*raise+armT.sl*(1-raise);armT.el=1.45*raise+.15*(1-raise);armT.slx=-.25*raise}
  else if(P.case&&!run){armT.sl=-sw*.12;armT.el=.06}
  if(P.cover===1||P.cover===2){armT.sl=2.55;armT.el=1.95;armT.slx=-.55;if(P.cover===2){armT.sr=2.55;armT.er=1.95;armT.srx=.55}}
  if(P.mode==='stretch'){armT.sl=armT.sr=2.9*P.lift;armT.el=armT.er=.2}
  // 폰(오른손): 구부정하면 허리춤, 꼿꼿하면 가슴 높이 · 지팡이는 걸음 박자에 맞춰 짚음
  const usePh=P.hasPhone&&!run&&P.cover!==2&&P.mode!=='stretch'&&!(P.pocket&&!(P.A==='puffer'&&u>.6));
  if(usePh){armT.sr=.12+.3*u;armT.srx=.18;armT.er=.95+.75*u}
  if(P.cane){armT.sr=.3+Math.sin(phs)*.18*mv;armT.er=.35}
  // 아이 · 부모: 손잡기
  if(P.kid&&P.kid.on){armT.sr=.15;armT.er=.2;armT.srx=(P.kid.z>P.z?.35:-.35)}if(P.parent){armT.sl=.5;armT.el=.3;armT.slx=(P.parent.z>P.z?.4:-.4)}
  sm(L[SHL].rotation,'z',armT.sl,a8);sm(L[ELL].rotation,'z',armT.el,a8);sm(L[SHL].rotation,'x',armT.slx,a8);sm(L[SHR].rotation,'z',armT.sr,a8);sm(L[ELR].rotation,'z',armT.er,a8);sm(L[SHR].rotation,'x',armT.srx,a8);
  L[SHL].position.x=L[SHR].position.x=.05*slump*.8;
  // 손이 주머니에 있으면 손을 숨김
  const hideH=P.pocket&&!usePh&&!run&&P.cover!==1&&P.cover!==2&&!P.hasUmb;L[HAL].scale.setScalar(hideH&&!P.case?.01:1);L[HAR].scale.setScalar(hideH?.01:1);
  // 우산 자세: 대는 늘 수직(+살짝 뒤로), 공유 우산은 일행 쪽으로 기울임
  if(P.hasUmb){const raise=P.mode==='open'?Math.min(1,P.mt/.4):Math.min(1,P.uo*1.6),tot=L[TOR].rotation.z+L[SHL].rotation.z+L[ELL].rotation.z;P.umbG.rotation.z=-tot+(1-raise)*Math.PI+.3*raise+spring(P.spr.umb,-acc*.05,50,7,dt);
   P.umbG.rotation.x=(.25+(P.shared?(pal&&pal.z+pal.zOff>P.z+P.zOff?.2:-.2):0))*raise-L[SHL].rotation.x;P.can.set(Math.max(0,Math.min(1.12,P.uo)))}
  P.phone.visible=usePh;const pb=usePh?.22+.98*u:0;P.glow.material.opacity=usePh?.08+.4*u:0;P.mat.uniforms.uPh.value=pb*.9;
  if(P.hood)P.hood.visible=P.cover===3;
  // 아이: 비 오는 날 가끔 웅덩이에서 첨벙
  if(P.A==='child'&&rainK>.3&&P.mode==='walk'&&R_()<dt*.15){P.jump=.5}if(P.jump>0){P.jump-=dt;b[HIP].position.y+=Math.sin((.5-P.jump)/.5*Math.PI)*.12;if(P.jump<=0)C.splash(P.x,P.z+P.zOff,1.6)}
  // 발 디딤 물결
  const sg=Math.sin(phs)>0;if(sg!==P.sg&&mv>.3){P.sg=sg;if(rainK>.08&&P.lane===0)C.splash(P.x+P.dir*Math.abs(Math.sin(A))*.9,P.z+P.zOff+(sg?.1:-.1),run?1.5:1)}
  light(P,P1,D);
  const hw=C.halfW(cam.position.z-P.z)+3.5;if(P.x<-hw||P.x>hw){P.on=false;S.remove(P.g);if(P.pal&&P.pal.pal===P)P.pal.pal=null;P.pal=null;P.kid=null;P.parent=null;return false}return true}
 return {people,
  update(dt,P,D,rainK){const rate=P<=0&&D>0?.7*(1-D):.7+1.5*P;if(R_()<rate*dt)spawn(false);for(let i=people.length-1;i>=0;i--)if(!pose(people[i],dt,rainK))people.splice(i,1)},
  seed(n){for(let i=0;i<n;i++)spawn(true)},
  stats(){return people.map(p=>({a:p.A,x:+p.x.toFixed(1),sp:+p.sp.toFixed(2),m:p.mode,l:p.lane,u:+p.u.toFixed(2)}))},
  calls(){return people.length}}};
