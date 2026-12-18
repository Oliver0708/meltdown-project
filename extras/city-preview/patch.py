import sys
src=open('/home/user/cityprev/city-now.js',encoding='utf-8').read()
s=src
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count:
        print('COUNT MISMATCH',n,'for:',old[:90]);sys.exit(1)
    s=s.replace(old,new)

# 0. global name
rep("window.mdCity3D=function(host,opt){","window.mdCity3DNext=function(host,opt){")
# 1. light wave state
rep("const tgt=d=>(now()-tChg>d?target:prevT);",
 "const tgt=d=>(now()-tChg>d?target:prevT);\n // [개선 1] 빛의 물결: 켜질 땐 가운데서 바깥으로, 꺼질 땐 가장자리에서 안쪽으로. 사람도 이 물결이 닿는 순간 반응\n let WV=30,rise=true,BT=0;const wd=ax=>rise?Math.min(1.6,ax/WV):Math.min(1.2,Math.max(0,26-ax)/45);")
rep("[front,mid,back,far].forEach(L=>L.forEach(b=>b.dly=Math.min(1.6,Math.abs(b.x)/60)+(b.z<-60?.25:0)));",
 "[front,mid,back,far].forEach(L=>L.forEach(b=>{b.ax=Math.abs(b.x);b.dz=b.z<-60?.25:0;b.dly=Math.min(1.6,b.ax/60)+b.dz}));")
rep("tw.list.forEach((b,i)=>{const tg=tgt(b.dly);","tw.list.forEach((b,i)=>{const tg=tgt(wd(b.ax)+b.dz);")
rep("lamps.push({bulbM,halo,coneM,pool,st,pl,th:rnd(),fl:rnd()<.45,dly:Math.min(1.6,Math.abs(x)/60),pw:0})",
 "lamps.push({bulbM,halo,coneM,pool,st,pl,th:rnd(),fl:rnd()<.45,dly:Math.min(1.6,Math.abs(x)/60),pw:0,ax:Math.abs(x),x,z:z+dir*1.5,k:0})")
rep("lamps.forEach(l=>{const tg=tgt(l.dly);","lamps.forEach(l=>{const tg=tgt(wd(l.ax));")
rep("l.bulbM.color.setScalar(.08+k);","l.k=k;l.bulbM.color.setScalar(.08+k);")
rep("dly:b.dly,pw:0,ph:rnd()*9})","dly:b.dly,ax:b.ax,dz:b.dz,pw:0,ph:rnd()*9})")
rep("neons.forEach(n=>{const tg=tgt(n.dly);","neons.forEach(n=>{const tg=tgt(wd(n.ax)+n.dz);")

# 2. per-person scene-driven rim
rep("const rimSh=(m,k)=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\\n float rimF=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.2);totalEmissiveRadiance+=vec3('+k+')*rimF;')};return m};",
 "// [개선 2] 테두리 빛을 고정값 대신 장면의 빛(가로등 · 네온 · 지나가는 전조등)이 정함. 사람마다 재질을 복제하되 셰이더 프로그램은 하나를 공유\n const rimSh=(m,k)=>{m.userData.k=parseFloat(k);return m};\n const persMat=(base,U)=>{const m=base.clone();const k=base.userData.k||.5;m.onBeforeCompile=s=>{s.uniforms.uK={value:k};s.uniforms.uRim=U.uRim;s.uniforms.uAmb=U.uAmb;s.uniforms.uLD=U.uLD;\n  s.fragmentShader='uniform float uK;uniform float uRim;uniform float uAmb;uniform vec3 uLD;\\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\\n float rimF=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.2);float ndl=max(0.,dot(normal,uLD));totalEmissiveRadiance+=vec3(uK)*(uRim*(ndl*.28+rimF*ndl*1.7)+uAmb*rimF);')};m.customProgramCacheKey=()=>'mdPersonRimV2';return m};")
rep("function mkPerson(){const P={g:new T.Group(),u:0,ph:rnd()*6,s:.9+rnd()*.2,w:.92+rnd()*.18};const L=(geo,m,p)=>{const x=new T.Mesh(geo,m||bodyM);",
 "function mkPerson(){const P={g:new T.Group(),u:0,ph:rnd()*6,s:.9+rnd()*.2,w:.92+rnd()*.18,lw:0,U:{uRim:{value:0},uAmb:{value:.25},uLD:{value:new T.Vector3(0,1,0)}}};const MM=new Map(),pm=b=>{if(!MM.has(b))MM.set(b,persMat(b,P.U));return MM.get(b)};const L=(geo,m,p)=>{const x=new T.Mesh(geo,pm(m||bodyM));")
# face: chin underlight from the phone
rep("P.faceM=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false});",
 "P.faceM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uA:{value:0}},vertexShader:'varying vec3 vL;varying vec3 vN;void main(){vL=position;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uA;varying vec3 vL;varying vec3 vN;void main(){float k=smoothstep(.07,-.085,vL.y)*(.3+.7*max(0.,normalize(vN).x));gl_FragColor=vec4(vec3(uA*k),1.);}'});")
rep("u.add(new T.Mesh(G_.shaft,shoeM));const cp=new T.Mesh(G_.canopy,um);u.add(cp);u.add(new T.Mesh(G_.tip,shoeM));const hk=new T.Mesh(G_.hook,shoeM);",
 "u.add(new T.Mesh(G_.shaft,pm(shoeM)));const cp=new T.Mesh(G_.canopy,pm(um));u.add(cp);u.add(new T.Mesh(G_.tip,pm(shoeM)));const hk=new T.Mesh(G_.hook,pm(shoeM));")
# flashlight geometry + per person objects
rep("G_.canopy.translate(0,.9,0);G_.tip.translate(0,1.1,0);",
 "G_.canopy.translate(0,.9,0);G_.tip.translate(0,1.1,0);\n // [선택] 정전 때 폰 손전등: 손에서 앞아래로 뻗는 빛 원뿔 + 바닥에 떨어진 빛\n G_.flc=(()=>{const g=new T.ConeGeometry(.7,3.4,18,1,true);g.translate(0,-1.7,0);g.rotateZ(Math.PI/2);return g})();G_.flp=new T.CircleGeometry(.85,24);\n const flVS='varying float vX;void main(){vX=position.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',flFS='uniform float uA;varying float vX;void main(){float k=clamp(1.-vX/3.4,0.,1.);gl_FragColor=vec4(vec3(1.,.97,.9)*uA*k*k*.16,1.);}';")
rep("P.arms[0].h.add(u);P.umb=u;P.umbTop=cp}\n  return P}",
 "P.arms[0].h.add(u);P.umb=u;P.umbTop=cp}\n  P.flM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{uA:{value:0}},vertexShader:flVS,fragmentShader:flFS});P.fl=new T.Mesh(G_.flc,P.flM);P.fl.position.set(.34,1.2,.14);P.fl.visible=false;P.g.add(P.fl);\n  P.fpM=addM(0xfff6e6,0);P.fp=new T.Mesh(G_.flp,P.fpM);P.fp.rotation.x=-Math.PI/2;P.fp.visible=false;P.g.add(P.fp);\n  return P}")

# spawn init
rep("P.lift=0;P.od=null;","P.lift=0;P.od=null;P.wk=1;P.phK=0;P.phF=0;P.skA=0;P.skV=0;P.acc=0;P.fls=0;P.hipY=null;P.lw=0;")
rep("if(rainP>.3){if(P.rainType==='run'){P.mode='run';P.cover=R_()<.5?2:1}else if(P.rainType==='hood')P.cover=1}\n",
 "if(rainP>.3){if(P.rainType==='run'){P.mode='run';P.cover=R_()<.5?2:1}else if(P.rainType==='hood')P.cover=1}\n  if(sm<-.5){P.mode='dark';P.mt=5;P.flT=0;P.exitDir=dir;P.cover=0;P.fls=1}\n")

# reaction on the wave
rep("if(gm!==P.nextM){P.nextM=gm;P.wait=P.react}",
 "if(gm!==P.nextM){P.nextM=gm;P.wait=wd(Math.abs(P.x))+(BT>0?.03+P.react*.04:.08+P.react*.16)}")
rep("if(P.seenM>.5&&was<=.5&&P.mode==='walk'&&P.lightType!=='straight'){P.mode=P.lightType;P.mt=0}",
 "if(P.seenM>.5&&was<=.5){P.wk=0;P.phF=1}\n   if(P.seenM>.5&&was<=.5&&BT<=0&&P.mode==='walk'&&P.lightType!=='straight'){P.mode=P.lightType;P.mt=0}")
rep("P.u+=(P1-P.u)*Math.min(1,dt*P.rate*(P1>P.u?1.3:.7));",
 "P.u+=(P1-P.u)*Math.min(1,dt*P.rate*(BT>0?3:1)*(P1>P.u?1.3:.7));")
# blackout: flashlight mode
rep("if(D>.3&&P.mode!=='run'){P.mode='run';P.cover=0}",
 "if(D>.3&&P.mode!=='run'&&P.mode!=='dark'){if(P.rainType==='run'&&R_()<.5){P.mode='run';P.cover=0}else{P.mode='dark';P.mt=0;P.cover=0;P.flT=.6+R_()*.8;P.exitDir=P.x>0?1:-1}}\n  if(P.mode==='dark'&&D<.1)P.mode='walk';")
rep("else if(P.mode==='run'&&rainP<.1&&D<.1&&P.cover){P.mode='walk';P.cover=0}",
 "else if(P.mode==='dark'){if(P.mt>P.flT&&P.dir!==P.exitDir){P.dir=P.exitDir;P.rot=P.dir>0?0:Math.PI;if(P.pal){P.pal.pal=null;P.pal=null}}}\n  else if(P.mode==='run'&&rainP<.1&&D<.1&&P.cover){P.mode='walk';P.cover=0}")
rep("stop=P.mode==='open'||P.mode==='look'||P.mode==='lookup'||P.mode==='stretch';",
 "stop=P.mode==='open'||P.mode==='look'||P.mode==='lookup'||P.mode==='stretch'||(P.mode==='dark'&&P.mt<P.flT);")
# 3. weighted walk: turn on an arc, accel lean
rep("let vT=stop||turning?0:run?(3.1+D*1.5)*P.spd:(.72+.85*u)*(1+D*1.8)*P.spd*(P.cover?1.35:1);",
 "// [개선 3] 제자리에서 돌지 않고 걸으며 호를 그려 돌아섬\n  let vT=stop?0:(run?(3.1+D*1.5)*P.spd:(.72+.85*u)*(1+D*1.8)*P.spd*(P.cover?1.35:1)*(P.mode==='dark'?.5:1))*(turning?.35:1);")
rep("P.sp+=(vT-P.sp)*Math.min(1,dt*4);const v=Math.max(0,P.sp);P.x+=P.dir*v*dt;P.g.position.x=P.x;",
 "P.acc+=(Math.max(-.09,Math.min(.09,-(vT-P.sp)*.05))-P.acc)*Math.min(1,dt*5);\n  P.sp+=(vT-P.sp)*Math.min(1,dt*4);const v=Math.max(0,P.sp),ry=P.g.rotation.y;P.x+=Math.cos(ry)*v*dt;P.z-=Math.sin(ry)*v*dt;P.z+=(P.z0-P.z)*Math.min(1,dt*.8);P.g.position.x=P.x;P.g.position.z=P.z+P.zOff;")
# gait
rep("""  const kn=i=>-(.05+Math.max(0,(i?-1:1)*c)*mv*(run?1.35:.7+.2*u));P.legs[0].k.rotation.z=kn(0);P.legs[1].k.rotation.z=kn(1);
  P.legs.forEach(l=>l.f.rotation.z=-(l.t.rotation.z+l.k.rotation.z)*.9);""",
"""  // [개선 3] 무게 있는 걸음: 뒤꿈치로 딛고 → 발바닥 붙이고 → 발끝으로 밀어냄. 디딜 때 무릎이 살짝 받아 줌. 골반은 디딘 발 쪽으로 옮겨 가고 반대쪽이 처짐
  const fa=mv*(run?1.25:.65+.35*u);
  P.legs.forEach((l,i)=>{const q=((P.ph+i*Math.PI-Math.PI/2)%6.2832+6.2832)%6.2832;
   l.k.rotation.z=-(.05+Math.max(0,-Math.sin(q))*mv*(run?1.35:.7+.2*u)+(q<1.3?Math.sin(q/1.3*Math.PI)*(run?.24:.13)*mv:0));
   l.f.rotation.z=footP(q)*fa-(l.t.rotation.z+l.k.rotation.z)});
  P.hip.position.z=.022*c*mv*(run?.5:1);P.hip.rotation.x=-.06*c*mv*(run?.6:1);P.tor.rotation.x=.045*c*mv;""")
rep("P.hip.position.y=.93-.035*(1-u)+(1-Math.abs(s))*(run?.07:.03)*mv*P.bobK-(run?.04:0);P.hip.rotation.y=s*(run?.16:.1);",
 "// 발이 땅에 정확히 닿도록 골반 높이를 다리 자세에서 계산 (미끄러지거나 땅에 박히지 않게)\n  {const r=P.hip.rotation.x,cr=Math.cos(r),sr=Math.sin(r);let ym=9;P.legs.forEach((l,i)=>{const a1=l.t.rotation.z,a2=a1+l.k.rotation.z,a3=a2+l.f.rotation.z,zi=(i?1:-1)*.095,y=-.02-.46*Math.cos(a1)-.45*Math.cos(a2),ca=Math.cos(a3),sa=Math.sin(a3);\n   for(const hx of [-.07,.19]){const yy=(y+hx*sa-.0575*ca)*cr-zi*sr;if(yy<ym)ym=yy}});\n   const hy=-ym+.004+(run?.06*Math.abs(s):0);P.hipY=P.hipY==null?hy:P.hipY+(hy-P.hipY)*Math.min(1,dt*30);P.hip.position.y=P.hipY}\n  P.hip.rotation.y=s*(run?.16:.1);")
rep("P.tor.rotation.z=run?-(P.cover?.42:.3):-(.36*(1-u)*P.slump+.04)+P.lift*(P.mode==='stretch'?.25:.12);",
 "P.tor.rotation.z=(run?-(P.cover?.42:.3):-(.36*(1-u)*P.slump+.04)+P.lift*(P.mode==='stretch'?.25:.12))+P.acc;")
rep("P.lift+=(Math.max(0,up)-P.lift)*Math.min(1,dt*6);",
 "if(P.wk<1)P.wk=Math.min(1,P.wk+dt/.9);const wkp=P.wk<1?Math.sin(P.wk*Math.PI)*.85:0;P.lift+=(Math.max(0,up,wkp)-P.lift)*Math.min(1,dt*8);")
rep("if(P.skirt){P.skirt.rotation.z=-P.tor.rotation.z*.75+s*(run?.12:.05);P.skirt.rotation.x=c*.03}",
 "if(P.skirt){const tg=-P.tor.rotation.z*.75+s*(run?.12:.05)-Math.min(.2,v*.05);P.skV+=((tg-P.skA)*90-P.skV*11)*dt;P.skA+=P.skV*dt;P.skirt.rotation.z=P.skA;P.skirt.rotation.x=c*.03}")
rep("const lk=P.mode==='look'?Math.sin(P.mt*2.6)*.9*Math.min(1,P.mt*2):talk;P.look+=(lk-P.look)*Math.min(1,dt*6);P.neck.rotation.y=P.look;",
 "const lk=P.mode==='look'?Math.sin(P.mt*2.6)*.9*Math.min(1,P.mt*2):P.mode==='dark'?Math.sin(P.mt*1.1+P.react*4)*.55:talk;P.look+=(lk-P.look)*Math.min(1,dt*6);P.neck.rotation.y=P.look+s*(run?.22*P.swing-.16:.16*P.swing-.1)*.85;")
rep("P.faceM.opacity=.04+.3*u;\n","")
rep("P.umb.rotation.x=.25*raise;","P.umb.rotation.x=.25*raise+P.acc*1.5;")
rep("else{ar0.s.rotation.z=-s*(run?.9:(.28+.3*u)*P.swing);ar0.e.rotation.z=run?1.3:.18+.25*u}",
 "else{ar0.s.rotation.z=-s*(run?.9:(.28+.3*u)*P.swing);ar0.e.rotation.z=run?1.3+.2*Math.sin(P.ph+.9)*mv:.18+.25*u+.16*Math.max(0,-Math.sin(P.ph-.55))*mv}")
rep("if(!(P.cover>1)&&P.mode!=='stretch'){if(run&&!P.cover)",
 "P.fls+=((P.mode==='dark'&&P.mt>.35?1:0)-P.fls)*Math.min(1,dt*6);\n  if(P.mode==='dark'){const r=P.fls;ar1.s.rotation.z=.12+.85*r;ar1.s.rotation.x=.15;ar1.e.rotation.z=.95-.6*r}\n  else if(!(P.cover>1)&&P.mode!=='stretch'){if(run&&!P.cover)")
rep("const showPh=!run&&!(P.cover>1);P.phoneM.color.setScalar(showPh?.22+.98*u:.02);P.glow.material.opacity=showPh?.1+.42*u:0;",
 """// [개선 1] 폰 화면은 물결이 닿는 순간 탁 켜지고 살짝 번쩍임. 얼굴엔 턱 아래에서 올라오는 폰 빛
  const showPh=!run&&!(P.cover>1),phT=P.mode==='dark'?1.25:P.seenM>.5?1:.18;P.phK+=(phT-P.phK)*Math.min(1,dt*9);P.phF=Math.max(0,P.phF-dt*2.2);const pk=showPh?P.phK+.6*P.phF:0;
  P.phoneM.color.setScalar(showPh?.04+pk:.02);P.glow.material.opacity=showPh?.08+.4*pk:0;P.faceM.uniforms.uA.value=showPh?(.03+.34*pk)*(Math.abs(P.look)<.3?1:.55):0;
  {const fo=P.fls;P.fl.visible=P.fp.visible=fo>.02;if(P.fl.visible){const a=P.look*.8;P.fl.rotation.set(0,a,-.42+Math.sin(P.mt*2.3+P.ph)*.05);P.flM.uniforms.uA.value=fo;P.fp.position.set(2.5*Math.cos(a),.03,-2.5*Math.sin(a));P.fpM.opacity=.45*fo}}
  lightP(P,P1g,Dg);""")

# light gathering function + footP, placed after cars
rep(" const cars=[];\n",
 """ const cars=[];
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
""")
# burst / mood / BT decay
rep("mood+=(target+burst-mood)*Math.min(1,dt*1.5);","if(BT>0)BT-=dt;mood+=(target+burst-mood)*Math.min(1,dt*1.5);")
rep("const rate=mood<0?.7*(1+mood):.7+1.5*P;","const rate=mood<0?Math.max(.06,.7*(1+mood)):.7+1.5*P;")
rep("return {mood(v){if(v===target)return;prevT=target;target=v;tChg=now()},\n  burst(){prevT=target;target=1;tChg=now()-.6;burst=1},",
 "return {mood(v){if(v===target)return;rise=v>target;WV=30;prevT=target;target=v;tChg=now()},\n  burst(){rise=true;WV=45;BT=1.6;prevT=target;target=1;tChg=now();burst=1},")
open('/home/user/cityprev/city-next.js','w',encoding='utf-8').write(s)
print('ok',len(s))
