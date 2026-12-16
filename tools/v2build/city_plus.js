// ---------- 타이틀 도시 디테일 2: 멀리 보이는 발전소 · 안개 층 · 큰길 불빛 · 한글 간판 · 실외기 · 빨간 십자가 · 번개 · 칼리 ----------
// city3d.js가 만든 장면에 얹음. 화면이 형광 단색이라 모양 · 밝기 차이 · 깜빡임으로 읽히게
window.mdCityPlus=function(C){const {T,S,cam,glowT,lite,HI,rnd,front,mid,back,far,AV,fogU}=C;const R_=Math.random,xL=AV.xL;
 const add=(c,o)=>new T.MeshBasicMaterial({color:c,map:glowT,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,fog:false});
 const spr=(c,o,sx,sy,x,y,z)=>{const s=new T.Sprite(new T.SpriteMaterial({map:glowT,color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,fog:false}));s.scale.set(sx,sy,1);s.position.set(x,y,z);S.add(s);return s};
 const camZ=()=>cam.position.z;
 // ── 큰길 바닥(본 도로 너머) + 가운데 차선
 {const gm=new T.MeshStandardMaterial({color:0x060708,roughness:.35,metalness:.3});const gp=new T.Mesh(new T.PlaneGeometry(1600,700),gm);gp.rotation.x=-Math.PI/2;gp.position.set(0,-.02,-376);S.add(gp);
  const dm=new T.MeshBasicMaterial({color:0x303234});for(let z=-24;z>-230;z-=9){const d=new T.Mesh(new T.PlaneGeometry(.22,3.2),dm);d.rotation.x=-Math.PI/2;d.rotation.z=Math.atan2(AV.px,20.5-AV.pz);d.position.set(xL(z),0,z);S.add(d)}}
 // ── 큰길 가로등 줄 · 오가는 차 불빛: 멀어질수록 작아지며 안개에 잠김(깊이감)
 const avL=[];for(let z=-22;z>-260;z-=13){const k=Math.atan2(AV.px,20.5-AV.pz),nx=Math.cos(k),nz=-Math.sin(k);for(const sd of[-1,1]){const x=xL(z)+nx*sd*7,zz=z+nz*sd*7;avL.push({s:spr(0xfff1d6,0,2.4,2.4,x,6,zz),d:Math.hypot(x,camZ()-zz)})}}
 const avC=[...Array(lite?2:4)].map((_,i)=>({t:R_(),v:.025+R_()*.03,dir:i%2?1:-1,a:spr(0xffffff,0,1.6,1,0,.8,0),b:spr(0xff5050,0,1.2,.8,0,.8,0)}));
 // ── 발전소: 냉각탑 둘 · 원자로 돔 · 터빈 건물 · 굴뚝. 평소엔 하늘보다 조금 어두운 실루엣, 번개가 치면 또렷이
 const PL=new T.Group();PL.position.set(AV.px,0,AV.pz);S.add(PL);const pm=new T.MeshBasicMaterial({color:0x010101,fog:false});
 const tower=(x,z,H,rw)=>{const yw=.72*H,c=yw/1.392,pts=[];for(let i=0;i<=16;i++){const y=i/16*H;pts.push(new T.Vector2(rw*Math.sqrt(1+((y-yw)/c)**2),y))}const m=new T.Mesh(new T.LatheGeometry(pts,40),pm);m.material.side=T.DoubleSide;m.position.set(x,0,z);PL.add(m);return {x,z,H,r:rw*1.14}};
 const TWR=[tower(0,0,88,15),tower(46,-28,80,14)];
 {const re=new T.Mesh(new T.CylinderGeometry(13,13,24,32),pm);re.position.set(-34,12,8);PL.add(re);const dome=new T.Mesh(new T.SphereGeometry(13,32,12,0,6.283,0,Math.PI/2),pm);dome.position.set(-34,24,8);PL.add(dome);
  const tb=new T.Mesh(new T.BoxGeometry(34,19,26),pm);tb.position.set(-66,9.5,0);PL.add(tb);const st=new T.Mesh(new T.CylinderGeometry(2,3.2,128,12),pm);st.position.set(74,64,-6);PL.add(st);
  for(const [x,h] of [[-80,26],[-56,23]]){const p=new T.Mesh(new T.BoxGeometry(1.2,h,1.2),pm);p.position.set(x,h/2,14);PL.add(p)}}
 // 발전소 불: 경고등(굴뚝 · 냉각탑 꼭대기) + 작업등 점들
 const bPts=[[74,129,-6,0],[74,92,-6,.5],[0,89,0,.25],[46,81,-28,.75],[-34,37.5,8,.4]],lp=[];for(let i=0;i<46;i++){const k=R_();lp.push(k<.5?[-66+(R_()-.5)*32,2+R_()*16,13.2]:k<.8?[-34+(R_()-.5)*24,3+R_()*20,21.3]:[(R_()-.5)*24,1+R_()*6,15])}
 const mkPts=(arr,vs,fs,u)=>{const g=new T.BufferGeometry(),p=new Float32Array(arr.length*3),a=new Float32Array(arr.length);arr.forEach((v,i)=>{p.set([v[0],v[1],v[2]],i*3);a[i]=v[3]==null?R_():v[3]});g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('aS',new T.BufferAttribute(a,1));const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:u,vertexShader:vs,fragmentShader:fs});const o=new T.Points(g,m);PL.add(o);return m};
 const beaconM=mkPts(bPts,'attribute float aS;uniform float uT;varying float vA;void main(){float ph=fract(uT*.45+aS);vA=smoothstep(0.,.04,ph)*(1.-smoothstep(.1,.28,ph));vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(900./-mv.z,2.,7.);gl_Position=projectionMatrix*mv;}',
  'uniform float uA;varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.3,.25)*smoothstep(.5,0.,d)*vA*uA*1.8,1.);}',{uT:{value:0},uA:{value:1}});
 const workM=mkPts(lp,'attribute float aS;uniform float uT;varying float vA;void main(){vA=.55+.45*step(.08,fract(uT*.07+aS*3.));vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(500./-mv.z,1.,3.);gl_Position=projectionMatrix*mv;}',
  'uniform float uA;varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.9,.7)*smoothstep(.5,.1,d)*vA*uA,1.);}',{uT:{value:0},uA:{value:0}});
 // 뒤에서 비치는 빛(발전소 조명이 낮은 구름에 번짐) · 냉각탑 증기
 const back1=spr(0xffe6c0,0,620,190,AV.px-10,30,AV.pz-90),back2=spr(0xdfe8ff,0,900,420,AV.px+20,120,AV.pz-140);
 const steam=[];TWR.forEach(t=>{for(let k=0;k<(lite?6:11);k++){const s=new T.Sprite(new T.SpriteMaterial({map:glowT,color:0xd8dde2,transparent:true,depthWrite:false,fog:false,opacity:0}));PL.add(s);steam.push({s,t,ph:k/(lite?6:11),j:R_()})}});
 // ── 번개: 발전소 뒤 하늘을 가르는 줄기(가지 하나 둘)
 const boltM=new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false});let bolt=null,boltT=9;
 function mkBolt(){if(bolt){S.remove(bolt);bolt.geometry.dispose()}const pts=[];const seg=(x,y,z,len,dx,n,br)=>{let px=x,py=y;for(let i=0;i<n;i++){const nx=px+dx*len*.3+(R_()-.5)*len*.9,ny=py-len*(.7+R_()*.6);pts.push(px,py,z,nx,ny,z);if(br&&R_()<.22)seg(nx,ny,z,len*.6,(R_()<.5?-1:1),3+R_()*4|0,false);px=nx;py=ny;if(py<30)break}};
  seg(AV.px+(R_()-.4)*260,330,AV.pz-120,26,(R_()-.5)*.6,11,true);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));bolt=new T.LineSegments(g,boltM);S.add(bolt);boltT=0}
 // ── 안개 층: 건물 줄 사이에 낮게 깔린 도시 불빛 안개(앞줄 → 뒷줄로 갈수록 두껍게)
 const hazeM=[];[[-26,340,46,.55],[-64,640,100,.8],[-128,1100,170,1]].forEach(([z,w,h,k])=>{const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,uniforms:{uT:{value:0},uA:{value:0},uK:{value:k}},
   vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform float uT;uniform float uA;uniform float uK;varying vec2 vU;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){float y=vU.y;float m=n(vec2(vU.x*9.-uT*.02*uK,y*3.))*.6+n(vec2(vU.x*23.+uT*.015,y*6.))*.4;float k=exp(-y*4.5)*(.45+.55*m)*smoothstep(0.,.08,vU.x)*smoothstep(1.,.92,vU.x);gl_FragColor=vec4(vec3(.9,.86,.8)*k*uA*uK,1.);}'});
  const pl=new T.Mesh(new T.PlaneGeometry(w,h),m);pl.position.set(0,h/2-2,z);S.add(pl);hazeM.push(m)});
 // ── 빨간 십자가(옥상 네온) · 한글 간판 · 실외기 · 빗물 홈통
 const crosses=[];[...mid,...back].filter(b=>Math.abs(b.x-xL(b.z))>b.w/2+16&&b.h>14).sort(()=>rnd()-.5).slice(0,lite?2:5).forEach(b=>{const g=new T.Group(),cm=new T.MeshBasicMaterial({color:0xff7070,transparent:true,opacity:0,fog:false}),s=b.z<-60?2.2:1.4;
  const v=new T.Mesh(new T.BoxGeometry(.3*s,3.6*s,.3*s),cm),hz=new T.Mesh(new T.BoxGeometry(2.2*s,.3*s,.3*s),cm);hz.position.y=.7*s;g.add(v,hz);g.position.set(b.x+(rnd()-.5)*b.w*.4,b.h+2.4*s,b.z+b.d/2-1);S.add(g);
  const gl=spr(0xff8080,0,7*s,9*s,g.position.x,g.position.y+.4*s,g.position.z+.5);crosses.push({cm,gl,d:Math.hypot(g.position.x,camZ()-g.position.z),th:-.6+rnd()*.3,ph:rnd()*9})});
 let signM=null;const SG=[];
 if(!lite){const TX=['영어학원','치과','PC방','당구장','노래연습장','부동산','미용실','24시 사우나','한의원','태권도','수학학원','헬스클럽','안경','중국집'],KF='"Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo","NanumGothic",sans-serif';
  const cv=document.createElement('canvas');cv.width=1024;cv.height=1024;const g=cv.getContext('2d'),CW=512,CH=146;g.fillStyle='#000';g.fillRect(0,0,1024,1024);
  TX.forEach((t,i)=>{const x=(i%2)*CW,y=(i>>1)*CH;const st=i%3;g.fillStyle=st===1?'rgba(255,255,255,.85)':'rgba(255,255,255,.2)';g.fillRect(x+8,y+10,CW-16,CH-20);g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=5;g.strokeRect(x+10,y+12,CW-20,CH-24);
   g.fillStyle=st===1?'#000':'#fff';g.font=`900 ${t.length>5?70:88}px ${KF}`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x+CW/2,y+CH/2+4,CW-60)});
  const tex=new T.CanvasTexture(cv);tex.anisotropy=4;
  const P=[],U=[],A=[],I=[];let n=0;const NB=C.neons.map(e=>({x:e.m.position.x,y:e.m.position.y,w:e.m.geometry.parameters.width/2+.4,h:e.m.geometry.parameters.height/2+.5}));
  front.forEach(b=>{const fz=b.z+b.d/2+.07,cnt=1+(rnd()*2.6|0);for(let k=0;k<cnt;k++){const fl=1+k+(rnd()<.3?1:0),y=1.2+fl*3.3+1.65;if(y>b.h-1.2)break;const w=Math.min(b.w*(.55+rnd()*.35),6.5),hh=w/3.5*(.9+rnd()*.2),x=b.x+(rnd()-.5)*(b.w-w)*.9,ti=rnd()*TX.length|0;if(NB.some(e=>Math.abs(e.x-x)<e.w+w/2&&Math.abs(e.y-y)<e.h+hh/2)||SG.some(e=>Math.abs(e.y-y)<.2&&Math.abs(e.x-x)<(e.w+w)/2))continue;const u0=(ti%2)*.5,v0=1-((ti>>1)*CH)/1024,v1=v0-CH/1024;
   P.push(x-w/2,y-hh/2,fz,x+w/2,y-hh/2,fz,x+w/2,y+hh/2,fz,x-w/2,y+hh/2,fz);U.push(u0,v1,u0+.5,v1,u0+.5,v0,u0,v0);const th=rnd()*.9,fk=rnd()<.15?1:0;for(let j=0;j<4;j++)A.push(th,fk);I.push(n,n+1,n+2,n,n+2,n+3);n+=4;SG.push({x,y,w,h:hh})}});
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('uv',new T.Float32BufferAttribute(U,2));geo.setAttribute('aT',new T.Float32BufferAttribute(A,2));geo.setIndex(I);
  signM=new T.ShaderMaterial({uniforms:{tM:{value:tex},uP:{value:0},uD:{value:0},uT:{value:0},...fogU},vertexShader:'attribute vec2 aT;varying vec2 vU;varying vec2 vT;varying float vF;void main(){vU=uv;vT=aT;vec4 mv=modelViewMatrix*vec4(position,1.);vF=-mv.z;gl_Position=projectionMatrix*mv;}',
   fragmentShader:'uniform sampler2D tM;uniform float uP;uniform float uD;uniform float uT;uniform float uFogD;uniform vec3 uFogC;varying vec2 vU;varying vec2 vT;varying float vF;void main(){vec3 t=texture2D(tM,vU).rgb;float on=smoothstep(vT.x-.08,vT.x+.08,uP*.85+.32)*(1.-uD);if(vT.y>.5&&uP<.45)on*=step(.2,fract(uT*1.3+vT.x*7.)*fract(uT*.37+vT.x));vec3 c=vec3(.012)+t*(.03+.5*on);float fg=1.-exp(-uFogD*uFogD*vF*vF);gl_FragColor=vec4(mix(c,uFogC,fg),1.);}'});
  S.add(new T.Mesh(geo,signM))}
 if(HI){const dm=new T.MeshStandardMaterial({color:0x121316,roughness:.6,metalness:.4}),gm=new T.MeshStandardMaterial({color:0x08090b,roughness:.8}),O=new T.Object3D(),ac=[],fan=[],pipe=[];
  const hit=(x,y)=>SG.some(s=>Math.abs(s.x-x)<s.w/2+.5&&Math.abs(s.y-y)<s.h/2+.5);
  front.forEach(b=>{const fz=b.z+b.d/2;for(let cx=Math.ceil((b.x-b.w/2+.6)/2.1);(cx+1)*2.1<b.x+b.w/2-.4;cx++)for(let cy=1;1.2+cy*3.3+3<b.h;cy++){if(rnd()>.2)continue;const x=(cx+.5)*2.1+(rnd()-.5)*.5,y=1.2+cy*3.3+.36;if(hit(x,y))continue;ac.push([x,y,fz+.22]);fan.push([x-.12,y,fz+.43])}
   for(const sd of[-1,1])if(rnd()<.5)pipe.push([b.x+sd*(b.w/2-.18),b.h/2,fz+.1,b.h])});
  const im=(geo,mat,list,sc)=>{const m=new T.InstancedMesh(geo,mat,list.length);list.forEach((p,i)=>{O.position.set(p[0],p[1],p[2]);O.rotation.set(0,0,0);O.scale.set(1,sc?p[3]:1,1);O.updateMatrix();m.setMatrixAt(i,O.matrix)});S.add(m)};
  im(new T.BoxGeometry(.82,.52,.42),dm,ac);im(new T.CircleGeometry(.17,14),gm,fan);im(new T.CylinderGeometry(.07,.07,1,6),dm,pipe,1)}
 // ── 거리 소품: 자판기 둘 · 편의점 앞 플라스틱 탁자 · 볼라드 · 쓰레기봉투 더미 · 세워 둔 오토바이
 const SP=(C.PEO&&C.PEO.spots)||{XA:8.5,XB:-6.2,XC:6.6,doors:[]},vend=[],OBS=[];
 // 사람이 다니는 길(먼 인도 z -2.45 ~ -5.35, 가게 문 앞 통로, 정류장 · 차양 밑 · 횡단보도)은 비워 둠
 const freeX=(w,from,step,lim)=>{for(let x=from;Math.abs(x-from)<lim;x+=step){if((SP.doors||[]).some(d=>Math.abs(d-x)<1.1+w/2))continue;if(Math.abs(x-SP.XB)<1.9+w/2||Math.abs(x-SP.XA)<1.8+w/2||Math.abs(x-SP.XC)<2.6+w/2)continue;return x}return null};
 {const pm=new T.MeshStandardMaterial({color:0x131417,roughness:.45,metalness:.5}),wet=new T.MeshStandardMaterial({color:0x07080a,roughness:.22,metalness:.25}),pl=new T.MeshStandardMaterial({color:0x2a2c2e,roughness:.5,metalness:.05});
  const box=(w,h,d,x,y,z,m,ry)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m||pm);o.position.set(x,y,z);if(ry)o.rotation.y=ry;S.add(o);return o};
  // 자판기: 불 켜진 진열 칸(캔 줄) + 아래 버튼 줄 + 꺼내는 곳
  const vc=document.createElement('canvas');vc.width=128;vc.height=256;{const g=vc.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,128,256);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(8,8,112,150);for(let r=0;r<4;r++)for(let k=0;k<6;k++){g.fillStyle=`rgba(255,255,255,${.45+Math.random()*.5})`;g.fillRect(14+k*17.5,16+r*36,12,26);g.fillStyle='rgba(255,255,255,.9)';g.fillRect(16+k*17.5,46+r*36,8,3)}
   g.fillStyle='rgba(255,255,255,.55)';g.fillRect(84,170,30,22);for(let k=0;k<6;k++){g.fillStyle='rgba(255,255,255,.8)';g.fillRect(14+k*12,176,6,6)}g.fillStyle='rgba(255,255,255,.08)';g.fillRect(14,212,100,26)}
  const vt=new T.CanvasTexture(vc);
  const vx=freeX(2,SP.XB+3.4,.25,9);if(vx!=null)for(let i=0;i<2;i++){const x=vx-.5+i;box(.92,1.85,.6,x,.925,-5.68,pm);OBS.push({x,z:-5.68,hw:.46,hd:.3});const fm=new T.MeshBasicMaterial({map:vt,color:0x000000});const f=new T.Mesh(new T.PlaneGeometry(.82,1.64),fm);f.position.set(x,.95,-5.375);S.add(f);
   const gl=spr(0xffffff,0,2.6,3,x,1.1,-5.1);vend.push({fm,gl,x})}
  // 편의점 앞(차양 밑) 플라스틱 탁자와 의자
  const tx0=freeX(1.9,SP.XA+2.4,.25,6);if(tx0!=null)for(const tx of[tx0]){const tz=-5.68;OBS.push({x:tx,z:tz,hw:.95,hd:.36});const top=new T.Mesh(new T.CylinderGeometry(.38,.38,.04,18),pl);top.position.set(tx,.72,tz);S.add(top);box(.05,.7,.05,tx,.36,tz,pl);
   for(const a of[0,Math.PI]){const cx=tx+Math.cos(a)*.6,cz=tz;box(.4,.04,.4,cx,.43,cz,pl);box(.04,.42,.4,cx+Math.cos(a)*.2,.64,cz,pl);for(const ox of[-.17,.17])for(const oz of[-.17,.17])box(.03,.43,.03,cx+ox,.215,cz+oz,pl)}}
  // 볼라드(횡단보도 양쪽 연석)
  for(const [x,z] of [[SP.XC-1.8,-2.5],[SP.XC-2.5,-2.5],[SP.XC+2.5,-2.5],[SP.XC+1.8,9.1],[SP.XC+2.5,9.1],[SP.XC-2.5,9.1]]){const b=new T.Mesh(new T.CylinderGeometry(.09,.11,.8,10),pm);b.position.set(x,.4,z);S.add(b);const r=new T.Mesh(new T.CylinderGeometry(.095,.095,.06,10),new T.MeshBasicMaterial({color:0x6a6a6a}));r.position.set(x,.68,z);S.add(r)}
  // 쓰레기봉투 더미(가로등 밑, 젖어서 반들반들)
  const lp=C.lamps.filter(l=>l.hz<5&&Math.abs(l.hx-SP.XA)>3&&Math.abs(l.hx-SP.XB)>3).sort((a,b)=>Math.abs(a.hx)-Math.abs(b.hx))[0];
  if(lp){OBS.push({x:lp.hx+.45,z:-2.38,hw:.6,hd:.25});for(let k=0;k<5;k++){const r=.17+Math.random()*.08;const b=new T.Mesh(new T.SphereGeometry(r,10,8),wet);b.scale.set(1,.75+Math.random()*.2,1);b.position.set(lp.hx+.35+(Math.random()-.3)*.8,r*.7+(k>3?.22:0),-2.32-Math.random()*.12);b.rotation.set(Math.random(),Math.random()*3,0);S.add(b)}}
  // 세워 둔 오토바이(먼 인도)
  {const sx=freeX(1.4,SP.XB-3.4,-.25,8),g=new T.Group(),x=sx==null?SP.XB-3.4:sx;g.position.set(x,0,-2.42);g.rotation.y=Math.PI;OBS.push({x,z:-2.42,hw:.8,hd:.2});const ad=(geo,m,px,py,pz,rx,rz)=>{const o=new T.Mesh(geo,m);o.position.set(px,py,pz);if(rx)o.rotation.x=rx;if(rz)o.rotation.z=rz;g.add(o)};
   for(const wx of[-.6,.6])ad(new T.CylinderGeometry(.26,.26,.11,14),wet,wx,.26,0,Math.PI/2);ad(new T.BoxGeometry(1.1,.3,.32),pm,0,.52,0);ad(new T.BoxGeometry(.5,.12,.28),wet,-.2,.74,0);ad(new T.BoxGeometry(.12,.5,.28),pm,.5,.8,0,0,-.3);ad(new T.BoxGeometry(.46,.42,.44),pl,-.6,.98,0);g.rotation.x=.1;S.add(g)}}
 // ── 칼리: 가끔 앞 인도를 종종걸음으로 지나감(중간에 한 번 앉았다 감)
 let kar=null,karT=35+R_()*40;
 let petOff=false;try{petOff=localStorage.getItem('mdv2-pet')==='0'}catch(e){}
 if(typeof karPaint==='function'&&typeof KAR!=='undefined'&&!C.wall&&!petOff){const mk=fr=>{const c=document.createElement('canvas');c.width=KAR.w;c.height=KAR.h;karPaint(c,fr,false,[255,255,255]);const t=new T.CanvasTexture(c);t.magFilter=T.NearestFilter;t.minFilter=T.NearestFilter;return t};
  try{const tx={w1:mk('walk1'),w2:mk('walk2'),sit:mk('sit'),st:mk('stand')};const m=new T.MeshBasicMaterial({map:tx.st,transparent:true,alphaTest:.4,color:0x5a5a5a,fog:true}),h=.62,me=new T.Mesh(new T.PlaneGeometry(h*KAR.w/KAR.h,h),m);me.visible=false;S.add(me);
   const sh=new T.Mesh(new T.CircleGeometry(.3,16),new T.MeshBasicMaterial({color:0,map:glowT,transparent:true,opacity:.7,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.visible=false;S.add(sh);kar={me,m,sh,tx,h,on:false}}catch(e){kar=null}}
 // 칼리 동작: 걷기 → 한 번 앉기 · 비 오면 가끔 멈춰서 몸 털기(물방울 튐) · 번개 치면 깜짝 놀라 폴짝 → 전력으로 뛰어감
 const kSp={n:18,p:new Float32Array(54),v:new Float32Array(54),a:0};for(let i=1;i<54;i+=3)kSp.p[i]=-1;let kSpO=null;
 if(kar){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(kSp.p,3));kSpO=new T.Points(g,new T.PointsMaterial({color:0xcfe0ff,size:.05,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));kSpO.frustumCulled=false;S.add(kSpO);
  try{kar.tx.wow=(()=>{const c=document.createElement('canvas');c.width=KAR.w;c.height=KAR.h;karPaint(c,'wow',false,[255,255,255]);const t=new T.CanvasTexture(c);t.magFilter=t.minFilter=T.NearestFilter;return t})()}catch(e){kar.tx.wow=kar.tx.st}}
 function karUpd(dt,t,P,D,rainK){if(!kar)return;if(!kar.on){karT-=dt;if(karT>0||D>.2)return;karT=70+R_()*60;const dir=R_()<.5?1:-1,hw=Math.tan(cam.fov*Math.PI/360)*cam.aspect*(camZ()-C.zn)+1;Object.assign(kar,{on:true,dir,x:-dir*hw,hw,sitX:(R_()<.5?-1:1)*hw*(.45+R_()*.3),sat:0,st:0,md:'walk',mt:0,shT:2+R_()*3,shN:0});kar.me.visible=kar.sh.visible=true}
  const K=kar;K.mt+=dt;let v=1.25,fr,lift=0,wig=0;
  if(K.md==='walk'){fr=Math.floor(t*6.5)%2?'w1':'w2';
   if(!K.sat&&(K.sitX-K.x)*K.dir<0&&Math.abs(K.sitX-K.x)<.3){K.md='sit';K.mt=0;K.sat=1}
   else if(rainK>.35&&K.shN<2&&(K.shT-=dt)<0){K.md='shake';K.mt=0;K.shN++;K.shT=3+R_()*4}}
  if(K.md==='sit'){v=0;fr=K.mt<2.4?'sit':'st';if(K.mt>2.9){K.md='walk';K.mt=0}}
  if(K.md==='shake'){v=0;fr='st';const k=K.mt<.15?K.mt/.15:K.mt>.85?Math.max(0,(1.05-K.mt)/.2):1;wig=Math.sin(K.mt*55)*.045*k;
   if(K.mt>.2&&K.mt<.8&&R_()<dt*40){const i=(kSp.a++%kSp.n)*3;kSp.p[i]=K.x;kSp.p[i+1]=.35;kSp.p[i+2]=C.zn+.6;const an=R_()*6.283;kSp.v[i]=Math.cos(an)*1.6;kSp.v[i+1]=1+R_()*1.4;kSp.v[i+2]=Math.sin(an)*.8}
   if(K.mt>1.05){K.md='walk';K.mt=0}}
  if(K.md==='scare'){if(K.mt<.45){v=0;fr='wow';lift=Math.sin(K.mt/.45*Math.PI)*.32}else{v=4.2;fr=Math.floor(t*14)%2?'w1':'w2';lift=Math.abs(Math.sin(t*18))*.06}}
  K.x+=K.dir*v*dt;K.m.map=K.tx[fr]||K.tx.st;K.me.position.set(K.x+wig,K.h/2+lift+(K.md==='walk'?Math.abs(Math.sin(t*13))*.03:0),C.zn+.6);K.me.scale.x=K.dir>0?1:-1;K.me.quaternion.copy(cam.quaternion);if(wig)K.me.rotateZ(wig*2.2);K.sh.position.set(K.x,.015,C.zn+.6);K.sh.scale.setScalar(1-lift*1.2);
  const lk=C.lamps.reduce((a,l)=>a+l.k*Math.exp(-((l.hx-K.x)**2+(l.hz-C.zn)**2)/30),0);K.m.color.setScalar(.22+Math.min(.5,lk*.45)+P*.15+(K.md==='scare'&&K.mt<.3?.35:0));
  if(Math.abs(K.x)>K.hw+.5){K.on=false;K.me.visible=K.sh.visible=false}}
 function karSpray(dt){if(!kSpO)return;let any=0;for(let i=0;i<kSp.n*3;i+=3){if(kSp.p[i+1]<=0)continue;any=1;kSp.v[i+1]-=9.8*dt;kSp.p[i]+=kSp.v[i]*dt;kSp.p[i+1]+=kSp.v[i+1]*dt;kSp.p[i+2]+=kSp.v[i+2]*dt;if(kSp.p[i+1]<=0)kSp.p[i+1]=-1}kSpO.material.opacity=any?.8:0;kSpO.geometry.attributes.position.needsUpdate=true}
 // 벽지 모드: 소리 없는 번개(가끔)
 let wlT=50+R_()*40;
 return {flash(k){if(R_()<.75)mkBolt();if(kar&&kar.on&&kar.md!=='scare'){kar.md='scare';kar.mt=0;if(R_()<.4)kar.dir*=-1}if(C.PEO&&C.PEO.gaze)C.PEO.gaze(AV.px,AV.pz)},
  update(t,dt,P,D,rainK,ltn,setL){
   if(C.wall&&rainK>.5&&D<.3){wlT-=dt;if(wlT<0){wlT=55+R_()*50;setL(.7+R_()*.3)}}
   const fd=fogU.uFogD.value,att=d=>Math.exp(-fd*fd*d*d*.55);
   avL.forEach(a=>a.s.material.opacity=(.15+.5*P)*(1-D)*att(a.d)*.9);
   avC.forEach(c=>{c.t+=c.v*dt*(.4+P);if(c.t>1)c.t-=1;const z=-24-c.t*220,k=Math.atan2(AV.px,20.5-AV.pz),off=c.dir*2.6,x=xL(z)+Math.cos(k)*off,zz=z-Math.sin(k)*off,d=Math.hypot(x,camZ()-zz),o=(D>.2?0:(.25+.5*P))*att(d);c.a.position.set(x,.8,zz);c.b.position.set(x,.8,zz);c.a.material.opacity=c.dir<0?o:0;c.b.material.opacity=c.dir>0?o*.8:0});
   beaconM.uniforms.uT.value=t;beaconM.uniforms.uA.value=1-D*.6;workM.uniforms.uT.value=t;workM.uniforms.uA.value=(.3+.7*P)*(1-D*.85);
   const L=ltn*ltn;back1.material.opacity=(.1+.1*P)*(1-D*.7)+L*.9;back2.material.opacity=L*.75;
   steam.forEach(s=>{const ph=(t*.018+s.ph)%1,tw=s.t;s.s.position.set(tw.x+ph*ph*40+Math.sin(t*.2+s.j*9)*3,tw.H+ph*60,tw.z);s.s.scale.setScalar(tw.r*1.6+ph*55);s.s.material.opacity=Math.sin(ph*Math.PI)*((.025+.05*P)*(1-D*.6)+L*.35)});
   if(bolt){boltT+=dt;boltM.opacity=ltn>.05?Math.min(1,ltn*1.4)*(Math.sin(t*61)>-.4?1:.25):0;if(boltT>1.5){S.remove(bolt);bolt.geometry.dispose();bolt=null}}
   hazeM.forEach(m=>{m.uniforms.uT.value=t;m.uniforms.uA.value=((.05+.07*P)*(1-D*.8)+.03*rainK)+L*.25});
   crosses.forEach(c=>{const on=P*(1-D)>c.th||D<.2;const fl=on&&Math.sin(t*19+c.ph)>.97?.3:1;const o=on?fl*att(c.d*.6):.0;c.cm.opacity=o;c.gl.material.opacity=o*.28});
   if(signM){signM.uniforms.uP.value=P;signM.uniforms.uD.value=D;signM.uniforms.uT.value=t}
   vend.forEach(v=>{const on=(1-D)*(.55+.45*P);v.fm.color.setScalar(.12+.75*on);v.gl.material.opacity=.12*on});
   karUpd(dt,t,P,D,rainK);karSpray(dt)},
  karNow(){karT=0;return !!kar},karSt(){return kar&&kar.on?{md:kar.md,x:+kar.x.toFixed(2)}:null},obs:OBS}};
