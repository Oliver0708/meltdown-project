// ---------- 타이틀 배경 (3D): 원자로가 전기를 대는 밤의 도시 ----------
// 비에 젖은 거리 · 길 건너 건물들 · 끝없이 이어지는 도시. 마지막에 모니터 형광색 한 가지로 물들여 CRT 감시 화면처럼
// mood: -1 정전(텅 빈 거리) · 0 침울(구부정한 사람, 우산, 희미한 폰, 낡은 차, 비) · 1 전기가 돌아온 활기찬 도시
window.mdCity3D=function(host,opt){opt=opt||{};const G=window.MDGL,T=G.THREE,lite=!!opt.lite;let PR=opt.pr||1.5;
 const cv=document.createElement('canvas');cv.className='tt-bg3';host.insertBefore(cv,host.firstChild);
 const R=new T.WebGLRenderer({canvas:cv,antialias:!lite,alpha:false,powerPreference:'high-performance'});R.setClearColor(0x000000,1);R.info.autoReset=false;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.1;
 const S=new T.Scene();S.fog=new T.FogExp2(0x000000,.012);const cam=new T.PerspectiveCamera(42,1,.1,600);
 let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const now=()=>performance.now()/1000;let target=0,prevT=0,tChg=0,mood=0,burst=0,burstAt=-9,run=false,last=now(),col=new T.Color('#7dff9a'),colT=0;
 const tgt=d=>(now()-tChg>d?target:prevT);
 const fogU={uFogD:{value:.012},uFogC:{value:new T.Color(0,0,0)}};const LTU={value:0},CARU={value:[new T.Vector3(),new T.Vector3(),new T.Vector3()]};
 // ── 건물 셰이더: 창문 격자를 셰이더로. 창마다 문턱값이 있어 전력(uPw)이 오르면 하나씩 켜짐
 const bVS=`attribute float aPw;attribute float aSeed;varying vec3 vW;varying vec3 vN;flat varying float vPw;flat varying float vSeed;varying float vFog;varying vec2 vUv;
  void main(){vec4 w=modelMatrix*${'instanceMatrix'}*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix*instanceMatrix)*normal);vPw=aPw;vSeed=aSeed;vUv=uv;vec4 mv=viewMatrix*w;vFog=-mv.z;gl_Position=projectionMatrix*mv;}`;
 const bFS=`uniform float uT;uniform float uFogD;uniform vec3 uFogC;uniform float uWin;uniform float uRow;uniform float uL;uniform vec3 uCar[3];varying vec3 vW;varying vec3 vN;flat varying float vPw;flat varying float vSeed;varying float vFog;
  // sin 없는 해시: 큰 수에서도 화면 점마다 값이 흔들리지 않음(창문 안 점무늬 방지)
  float h(vec2 p){vec3 p3=fract(vec3(p.xyx+vSeed*17.13)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
  float h1(float x){return h(vec2(x,x*1.7+3.1));}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  // 계단 없이 부드러운 경계(화면 픽셀 크기만큼 흐림)
  float bx(float x,float a,float b,float w){return smoothstep(a-w,a+w,x)-smoothstep(b-w,b+w,x);}
  void main(){float up=step(.6,vN.y);float pw=clamp(vPw,0.,1.),off=clamp(-vPw,0.,1.);float gy=vW.y;
   vec2 q=abs(vN.x)>.5?vec2(vW.z,vW.y):vec2(vW.x,vW.y);q.y-=1.2;
   // 1층 가게(길 건너 앞줄 정면만): 큰 유리창 안의 불빛 · 내려진 셔터
   float shop=step(uRow,.5)*step(.5,vN.z)*(1.-step(3.15,gy));
   // 벽 질감: 건물마다 재료(벽돌 · 타일 · 콘크리트 패널) + 빗물 얼룩 + 아래쪽 때 + 바닥 불빛 반사
   float tone=.75+.5*h1(1.),mt=h1(2.);float stain=vn(vec2(q.x*2.2,q.y*.18))*.55+vn(vec2(q.x*7.,q.y*.6))*.25;
   vec3 wall=vec3(.022,.024,.027)*tone*(.75+.5*stain);
   vec2 ts=mt<.34?vec2(4.,8.):mt<.67?vec2(1.4,1.1):vec2(6.,6.);vec2 tq=q*ts;tq.x+=step(mt,.34)*step(1.,mod(floor(tq.y),2.))*.5;
   vec2 tf=fract(tq),tw=fwidth(tq);float tfade=1.-smoothstep(.15,.45,max(tw.x,tw.y));
   float mort=1.-smoothstep(0.,tw.x*1.2+.05,min(tf.x,1.-tf.x))*smoothstep(0.,tw.y*1.2+.05,min(tf.y,1.-tf.y));
   wall*=(1.-.32*mort*tfade)*(1.+(h(floor(tq)+31.)-.5)*.35*tfade);
   wall*=.62+.38*smoothstep(0.,1.6,gy);wall+=vec3(.016,.015,.013)*(1.-smoothstep(0.,2.2,gy))*(1.-up)*(.5+.5*pw);
   vec2 g=q/vec2(2.1,3.3)*uWin;vec2 cell=floor(g),f=fract(g);vec2 fw=fwidth(g);float lod=smoothstep(.1,.3,max(fw.x,fw.y));
   float ax=min(.25,fw.x*1.2),ay=min(.25,fw.y*1.2);float wy=step(0.,q.y)*(1.-up)*(1.-shop);
   float win=bx(f.x,.16,.84,ax)*bx(f.y,.2,.82,ay)*wy;
   float winO=bx(f.x,.12,.88,ax)*bx(f.y,.16,.86,ay)*wy,sill=bx(f.x,.09,.91,ax)*bx(f.y,.115,.165,ay)*wy;
   float th=h(cell);
   // 몇몇 집은 수십 초마다 불을 켜고 끔(살아 있는 건물)
   float tog=step(.9,h(cell+33.)),per=floor(uT/(18.+40.*h(cell+34.))+h(cell+35.)*7.);th=mix(th,h(cell+per*1.37),tog);
   float litP=mix(.07,.66,pw)*(1.-off),lit=step(th,litP);
   float fl=step(.975,h(cell+7.))*step(vPw,.45)*(.5+.5*sin(uT*(.9+th*1.2)+th*40.));lit*=1.-fl*.6;
   float kind=h(cell+3.);vec3 lc=kind<.55?vec3(1.,.8,.55):kind<.85?vec3(1.,.93,.82):vec3(.75,.88,1.);
   float warm=.45+.75*h(cell+11.),blind=.75+.25*step(.5,h(cell+5.))*smoothstep(.3,.7,f.y);
   float room=.75+.35*smoothstep(.2,.82,f.y);
   float mull=1.-.55*bx(f.x,.47,.53,ax)*step(.6,h(cell+13.))*(1.-smoothstep(.04,.1,fw.x));
   // 커튼(양옆으로 젖힌 천 주름) · TV 불빛 · 창가 사람 · 화분 실루엣
   float ck=h(cell+17.),cl=.16+.24*h(cell+18.),cr=.84-.24*h(cell+19.);float cur=step(ck,.42)*(1.-bx(f.x,cl,cr,ax*1.5));
   float fold=.55+.45*sin(f.x*70.+th*9.);
   float tv=step(.93,h(cell+21.)),tvf=.55+.45*vn(vec2(uT*4.,cell.x*3.+cell.y));
   float sx=.3+.4*h(cell+24.),sil=step(.955,h(cell+23.))*max(1.-smoothstep(.055,.075,length((f-vec2(sx,.6))*vec2(1.,.8))),bx(f.x,sx-.11,sx+.11,ax)*(1.-smoothstep(.48,.52,f.y)));
   float pot=step(.9,h(cell+25.))*(1.-smoothstep(.06,.09,length((f-vec2(.26,.27))*vec2(1.,1.4))));
   vec3 glass=vec3(.018,.022,.028)+vec3(.045)*smoothstep(.2,.9,f.y)*(.3+.7*h(cell+9.));
   vec3 L=lit*lc*warm*blind*room*mull*(.30+.28*pw)*mix(1.,.38*fold,cur)*(1.-.88*sil)*(1.-.8*pot);
   L=mix(L,lit*vec3(.55,.72,1.)*(.18+.3*tvf)*room,tv*(1.-cur));
   vec3 cD=mix(wall,glass,win)+win*L;
   cD*=1.-.45*(winO-win);cD+=sill*vec3(.02)*(1.+pw);
   float fb=bx(fract(g.y),-.06,.06,ay)*step(0.,q.y),pil=bx(fract(q.x/6.3),-.05,.05,min(.25,fwidth(q.x/6.3)*1.2));cD+=(vec3(.03)*fb+vec3(.02)*pil)*(1.-up)*(1.-shop);
   vec3 cA=mix(wall,glass,.42)+.42*litP*vec3(1.,.86,.66)*.85*(.30+.28*pw)*(1.-up);
   vec3 c=mix(cD,cA,lod*(1.-up));
   // 가게: 칸마다 유리 · 진열장 선반 · 셔터
   if(shop>.5){float bq=q.x/4.2,bay=floor(bq),bf=fract(bq),bw=fwidth(bq);float sh=h(vec2(bay,7.)),open=step(.3+(1.-pw)*.45,sh)*(1.-off);
    float gl=bx(bf,.07,.93,bw*1.2)*bx(gy,.3,2.55,.02);float door=bx(bf,.42,.58,bw)*step(gy,2.2);
    vec3 inn=vec3(1.,.9,.74)*(.22+.42*pw)*(.55+.45*smoothstep(.3,2.5,gy))*(.8+.2*step(.5,fract(gy*2.4)))*(1.-.5*door*step(.6,sh));
    vec3 shut=vec3(.036,.037,.04)*(.55+.45*smoothstep(.3,.5,fract(gy*10.)))*(.8+.4*stain);
    vec3 fr=wall*.7;c=mix(fr,mix(shut,inn,open),gl);c+=vec3(.05)*bx(gy,2.7,3.05,.02)*bx(bf,.04,.96,bw)*(.3+.7*pw)*(1.-off);}
   c+=vec3(.012)*smoothstep(0.,40.,vW.y)*(1.-up);c+=up*vec3(.01)*tone;
   // 지나가는 차 전조등이 정면을 쓸고 감
   for(int i=0;i<3;i++){vec3 k=uCar[i];if(k.z>0.){float dx=vW.x-(k.x+k.y*7.);c+=vec3(.9,.95,1.)*k.z*.05*exp(-dx*dx/30.)*(1.-smoothstep(.5,4.5,gy))*step(.5,vN.z)*step(uRow,.5);}}
   // 번개: 위에서 쏟아지는 빛
   c+=vec3(.05)*uL*(.25+.75*smoothstep(0.,80.,vW.y))*(1.-up*.3);
   float fg=1.-exp(-uFogD*uFogD*vFog*vFog);gl_FragColor=vec4(mix(c,uFogC,fg),1.);}`;
 function towers(list,row){const geo=new T.BoxGeometry(1,1,1);geo.translate(0,.5,0);const n=list.length,m=new T.ShaderMaterial({uniforms:{uT:{value:0},uWin:{value:1},uRow:{value:row},uL:LTU,uCar:CARU,...fogU},vertexShader:bVS,fragmentShader:bFS});m.extensions={derivatives:true};
  const im=new T.InstancedMesh(geo,m,n),pw=new Float32Array(n),sd=new Float32Array(n),O=new T.Object3D();
  list.forEach((b,i)=>{O.position.set(b.x,0,b.z);O.scale.set(b.w,b.h,b.d);O.updateMatrix();im.setMatrixAt(i,O.matrix);sd[i]=rnd()*10});
  geo.setAttribute('aPw',new T.InstancedBufferAttribute(pw,1));geo.setAttribute('aSeed',new T.InstancedBufferAttribute(sd,1));S.add(im);return {im,pw,list,m}}
 // 길 건너 건물 줄 + 뒤쪽 도시 세 겹
 const rows=[];const row=(z,xs,wmin,wmax,hmin,hmax,dmin,dmax)=>{const L=[];let x=-xs;while(x<xs){const w=wmin+rnd()*(wmax-wmin);L.push({x:x+w/2,z:z-(dmin+rnd()*(dmax-dmin))/2,w:w*.96,h:hmin+rnd()*(hmax-hmin),d:dmin+rnd()*(dmax-dmin)});x+=w}return L};
 let front=row(-6,70,7,15,10,32,8,12),mid=row(-34,140,9,20,20,60,10,16);const back=row(-80,260,12,26,35,110,14,20),far=row(-150,420,16,34,50,170,18,24);
 // 발전소가 보이는 틈: 카메라에서 오른쪽 먼 발전소까지 이어지는 시선 위의 건물은 비우거나 낮춤(대각선 큰길)
 const AV={px:160,pz:-330},xL=z=>AV.px*(20.5-z)/(20.5-AV.pz);AV.xL=xL;
 front=front.filter(b=>Math.abs(b.x-xL(b.z))>b.w/2+6);mid=mid.filter(b=>Math.abs(b.x-xL(b.z))>b.w/2+12);
 back.forEach(b=>{if(Math.abs(b.x-xL(b.z))<b.w/2+26)b.h=Math.min(b.h,7+rnd()*6)});far.forEach(b=>{if(Math.abs(b.x-xL(b.z))<b.w/2+44)b.h=Math.min(b.h,6+rnd()*5)});
 const WAVE=x=>Math.min(2.4,Math.abs(x)/14);
 [front,mid,back,far].forEach(L=>L.forEach(b=>b.dly=WAVE(b.x)+(b.z<-60?.3:0)));
 const TW=[towers(front,0),towers(mid,1),towers(back,2),towers(far,3)];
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
    // 아스팔트: 자갈 알갱이 · 금 · 덧댄 자국 / 인도: 보도블록 줄눈 · 횡단보도 앞 노란 점자블록
    float gr=n(p*38.)*.6+n(p*90.)*.4;base*=mix(.82+.36*gr,1.,side);float crk=(1.-side)*(1.-smoothstep(.0,.035,abs(n(p*vec2(.9,2.3)+7.)-.5)))*step(.55,n(p*.3+2.));base*=1.-.45*crk;
    base*=1.+(1.-side)*.25*(step(.72,n(p*vec2(.12,.5)+11.))-.3);
    vec2 bq=p*vec2(5.,2.5);bq.x+=step(1.,mod(floor(bq.y),2.))*.5;vec2 bf=fract(bq),bw=fwidth(bq);float jt=(1.-smoothstep(0.,bw.x+.06,min(bf.x,1.-bf.x))*smoothstep(0.,bw.y+.06,min(bf.y,1.-bf.y)))*(1.-smoothstep(.2,.5,max(bw.x,bw.y)));
    base*=1.-side*.4*jt;base*=1.+side*(n(floor(bq)*1.7)-.5)*.3;
    float tac=step(abs(p.x-6.6),1.5)*(step(abs(p.y+2.75),.38)+step(abs(p.y-9.05),.38));vec2 tg=fract(p*6.)-.5;base+=tac*vec3(.06,.055,.03)*(.6+.4*(1.-smoothstep(.12,.2,length(tg))));k*=1.-tac*.4;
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
  S.add(gp);lamps.push({bulbM,halo,coneM,pool,st,pl,th:rnd(),fl:rnd()<.45,dly:WAVE(x),pw:0,hx:x,hz:z+dir*1.5,k:0})});
 // ── 네온 간판 (길 건너 건물 1층 · 세로 간판)
 const neons=[];const NT=['호텔','24시','편의점','노래방','약국','PC방','국밥','분식','당구장','HOTEL','CAFE','BAR','OPEN','24H'],KF='"Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo","NanumGothic",sans-serif';
 front.forEach(b=>{if(rnd()<.6&&Math.abs(b.x)<60){const txt=NT[rnd()*NT.length|0],vert=rnd()<.4,c=document.createElement('canvas');c.width=vert?96:512;c.height=vert?512:128;const g=c.getContext('2d');
  g.strokeStyle='#fff';g.fillStyle='#fff';g.lineWidth=7;g.shadowColor='#fff';g.shadowBlur=14;g.strokeRect(10,10,c.width-20,c.height-20);const ko=/[가-힣]/.test(txt);g.font=ko?`900 ${vert?66:84}px ${KF}`:`700 ${vert?64:78}px "Courier New",monospace`;g.textAlign='center';g.textBaseline='middle';
  if(vert){[...txt].slice(0,6).forEach((ch,k,a)=>g.fillText(ch,48,256+(k-(a.length-1)/2)*74))}else g.fillText(txt,256,68);
  const tex=new T.CanvasTexture(c),w=vert?1.1:Math.min(b.w*.7,5.5),h=vert?5:w/4,m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false}));
  m.position.set(b.x+(vert?(rnd()-.5)*b.w*.6:0),vert?7+rnd()*5:4.2+rnd()*1.5,b.z+b.d/2+.15);S.add(m);
  const gl=new T.Sprite(new T.SpriteMaterial({map:glowT,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0}));gl.scale.set(w*2.2,h*2.6,1);gl.position.copy(m.position);gl.position.z+=.2;S.add(gl);
  neons.push({m,gl,st:streak(m.position.x,-2.2,w*.6,10,0xffffff,0),th:.3+rnd()*.5,dly:b.dly,pw:0,ph:rnd()*9})}});
 // 발밑 물결
 const ripM=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}),rips=[...Array(18)].map(()=>{const m=new T.Mesh(new T.TorusGeometry(1,.035,4,28),ripM.clone());m.rotation.x=Math.PI/2;m.visible=false;S.add(m);return {m,t:9}});let ripI=0,rainK=0;
 function splash(x,z,k){const r=rips[ripI++%rips.length];r.t=0;r.k=k||1;r.m.position.set(x,.02,z);r.m.visible=true}
 // 화면에 보이는 가로 범위(거리 d에서)
 const halfW=d=>Math.tan(cam.fov*Math.PI/360)*cam.aspect*d;
 // ── 높음 설정 전용 디테일: 옥상 소품 · 건물 턱 · 전선 · 바닥 빗방울 튐 · 김 · 항공 경고등
 const HI=!lite&&(opt.pr||1)>=1.25;let HID=null;
 if(HI){const dm=new T.MeshStandardMaterial({color:0x101114,roughness:.7,metalness:.3}),O=new T.Object3D();
  const inst=(geo,list)=>{const im=new T.InstancedMesh(geo,dm,list.length);list.forEach((p,i)=>{O.position.set(p[0],p[1],p[2]);O.rotation.set(0,p[6]||0,0);O.scale.set(p[3],p[4],p[5]);O.updateMatrix();im.setMatrixAt(i,O.matrix)});S.add(im);return im};
  const boxes=[],tanks=[],poles=[],ledges=[],beacons=[];
  [front,mid].forEach((L,li)=>L.forEach(b=>{const top=b.h,cz=b.z;
   // 옥상: 실외기 · 물탱크 · 안테나
   const na=1+(rnd()*3|0);for(let k=0;k<na;k++)boxes.push([b.x+(rnd()-.5)*b.w*.7,top+.45,cz+(rnd()-.5)*b.d*.6,1+rnd()*1.4,.9,.8+rnd()*.6,rnd()*.4]);
   if(rnd()<.45){const tx=b.x+(rnd()-.5)*b.w*.5,tz=cz+(rnd()-.5)*b.d*.4;tanks.push([tx,top+2.4,tz,1.3,1.8,1.3]);for(const dx of[-.8,.8])for(const dz of[-.8,.8])poles.push([tx+dx,top+.75,tz+dz,.12,1.5,.12])}
   if(rnd()<.35){const ax=b.x+(rnd()-.5)*b.w*.6,ah=3+rnd()*5;poles.push([ax,top+ah/2,cz,.08,ah,.08]);beacons.push([ax,top+ah+.15,cz,rnd()*6])}
   // 앞줄 건물 정면: 층마다 얇은 턱 + 가끔 발코니
   if(li===0)for(let y=3.3;y<top-1;y+=3.3){if(rnd()<.55)ledges.push([b.x,y,cz+b.d/2+.08,b.w*.98,.12,.18]);if(rnd()<.12)ledges.push([b.x+(rnd()-.5)*b.w*.5,y-.05,cz+b.d/2+.45,2.2,.1,.9])}}));
  back.forEach(b=>{if(rnd()<.25)beacons.push([b.x,b.h+.4,b.z,rnd()*6])});far.forEach(b=>{if(rnd()<.2)beacons.push([b.x,b.h+.4,b.z,rnd()*6])});
  inst(new T.BoxGeometry(1,1,1),boxes);inst(new T.CylinderGeometry(.5,.5,1,14),tanks);inst(new T.BoxGeometry(1,1,1),poles);inst(new T.BoxGeometry(1,1,1),ledges);
  // 항공 경고등: 천천히 깜빡이는 빨간 점(모니터 색으로 물들어도 깜빡임은 읽힘)
  const bg=new T.BufferGeometry(),bp=new Float32Array(beacons.length*3),bs=new Float32Array(beacons.length);beacons.forEach((b,i)=>{bp.set([b[0],b[1],b[2]],i*3);bs[i]=b[3]});bg.setAttribute('position',new T.BufferAttribute(bp,3));bg.setAttribute('aS',new T.BufferAttribute(bs,1));
  const bM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:{value:0},uA:{value:1}},
   vertexShader:'attribute float aS;uniform float uT;varying float vA;void main(){float ph=fract(uT*.5+aS*.17);vA=smoothstep(.0,.05,ph)*(1.-smoothstep(.12,.3,ph));vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(260./-mv.z,2.,14.);gl_Position=projectionMatrix*mv;}',
   fragmentShader:'uniform float uA;varying float vA;void main(){float d=length(gl_PointCoord-.5);float k=smoothstep(.5,.0,d);gl_FragColor=vec4(vec3(1.,.25,.2)*k*vA*uA*1.6,1.);}'});S.add(new T.Points(bg,bM));
  // 전선: 가로등 사이로 처진 줄 + 길 건너는 줄 몇 가닥
  const wM=new T.MeshBasicMaterial({color:0x07080a});const wire=(a,b,sag)=>{const m=a.clone().lerp(b,.5);m.y-=sag;const cu=new T.CatmullRomCurve3([a,a.clone().lerp(m,.5).setY((a.y+m.y)/2-sag*.18),m,m.clone().lerp(b,.5).setY((m.y+b.y)/2-sag*.18),b]);S.add(new T.Mesh(new T.TubeGeometry(cu,24,.018,4,false),wM))};
  const nearL=lamps.filter(l=>l.hz>5).sort((a,b)=>a.hx-b.hx),farL=lamps.filter(l=>l.hz<5).sort((a,b)=>a.hx-b.hx);
  [nearL,farL].forEach(L=>{for(let i=0;i+1<L.length;i++){const a=new T.Vector3(L[i].hx,5.6,L[i].hz),b=new T.Vector3(L[i+1].hx,5.6,L[i+1].hz);wire(a,b,.9);wire(a.clone().setY(5.2),b.clone().setY(5.2),1.1)}});
  for(let i=0;i<3;i++){const x=-18+i*17+rnd()*4;wire(new T.Vector3(x,7.6,-6+.3),new T.Vector3(x+3,6.4,9.6),1.6)}
  // 바닥 빗방울 튐: 점 하나하나가 셰이더 안에서 생겼다 사라짐(한 번에 그림)
  const NSP=900,sg=new T.BufferGeometry(),sp=new Float32Array(NSP*3),ss=new Float32Array(NSP);for(let i=0;i<NSP;i++){sp.set([(rnd()-.5)*70,.03,-3.5+rnd()*16],i*3);ss[i]=rnd()}
  sg.setAttribute('position',new T.BufferAttribute(sp,3));sg.setAttribute('aS',new T.BufferAttribute(ss,1));
  const sM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:{value:0},uA:{value:0}},
   vertexShader:'attribute float aS;uniform float uT;varying float vA;void main(){float sp=1.7+aS*1.3,ph=fract(uT*sp+aS*13.);vec3 p=position;p.x+=(fract(floor(uT*sp+aS*13.)*.37+aS*7.)-.5)*3.;p.z+=(fract(floor(uT*sp+aS*13.)*.61+aS*3.)-.5)*1.5;p.y+=ph*.12;vA=(1.-ph)*step(ph,.35);vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(55./-mv.z,1.,3.)*(1.+ph*1.4);gl_Position=projectionMatrix*mv;}',
   fragmentShader:'uniform float uA;varying float vA;void main(){float d=length(gl_PointCoord-.5);float k=smoothstep(.5,.2,d)*smoothstep(.0,.25,d+.05);gl_FragColor=vec4(vec3(.8,.85,.9)*k*vA*uA,1.);}'});S.add(new T.Points(sg,sM));
  // 맨홀 · 환기구 김
  const stM=new T.SpriteMaterial({map:glowT,color:0x9aa3ad,transparent:true,depthWrite:false,opacity:0});const puffs=[];[[-11,6.2],[14,1.2],[3,-4.8]].forEach(([x,z])=>{for(let k=0;k<7;k++){const s=new T.Sprite(stM.clone());s.position.set(x,0,z);S.add(s);puffs.push({s,x,z,ph:k/7,sp:.08+rnd()*.05})}});
  HID={update(t,P,D,rK){bM.uniforms.uT.value=t;bM.uniforms.uA.value=1-D*.9;sM.uniforms.uT.value=t;sM.uniforms.uA.value=rK*.32;
   for(const p of puffs){const ph=(t*p.sp+p.ph)%1;p.s.position.set(p.x+Math.sin(t*.5+p.ph*9)*.3*ph,.2+ph*3.2,p.z);p.s.scale.setScalar(.6+ph*2.6);p.s.material.opacity=Math.sin(ph*Math.PI)*.10*(1-D*.5)}}}}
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
 // 배달 오토바이: 작은 차체 · 배달통 · 헬멧 쓴 사람 · 전조등 하나
 function mkMoto(){const C={g:new T.Group(),nice:0,moto:1},m0=carM[0],add=(geo,mat,x,y,z,rx,rz)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);if(rx)o.rotation.x=rx;if(rz)o.rotation.z=rz;C.g.add(o);return o};
  for(const wx of[-.62,.62])add(new T.CylinderGeometry(.27,.27,.12,14),tireM,wx,.27,0,Math.PI/2);
  add(new T.BoxGeometry(1.15,.32,.34),m0,0,.55,0);add(new T.BoxGeometry(.5,.12,.3),tireM,-.2,.78,0);add(new T.BoxGeometry(.12,.55,.3),m0,.5,.85,0,0,-.3);add(new T.CylinderGeometry(.02,.02,.6,6),m0,.62,1.13,0,Math.PI/2);
  add(new T.BoxGeometry(.48,.44,.46),carM[1],-.6,1.02,0);
  add(new T.BoxGeometry(.3,.55,.36),m0,-.12,1.15,0,0,.25);add(new T.SphereGeometry(.16,12,10),glassM,-.02,1.58,0);add(new T.BoxGeometry(.5,.1,.08),m0,.2,1.25,.15,0,-.6);add(new T.BoxGeometry(.5,.1,.08),m0,.2,1.25,-.15,0,-.6);
  const h=add(new T.BoxGeometry(.05,.1,.12),new T.MeshBasicMaterial({color:0xffffff}),.7,.95,0);const s=new T.Sprite(new T.SpriteMaterial({map:glowT,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.8}));s.scale.set(1.3,.9,1);s.position.set(.85,.95,0);C.g.add(s);
  add(new T.BoxGeometry(.04,.06,.14),new T.MeshBasicMaterial({color:0xff4040}),-.86,.9,0);
  const beam=new T.Mesh(new T.PlaneGeometry(6,1.6),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uA:{value:.3}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uA;varying vec2 vU;void main(){float k=(1.-vU.x)*(1.-abs(vU.y-.5)*2.);gl_FragColor=vec4(vec3(1.)*uA*k*k,1.);}'}));beam.rotation.x=-Math.PI/2;beam.position.set(3.7,.05,0);C.g.add(beam);
  C.st=streak(0,0,.8,4,0xffffff,.18);return C}
 const cars=[];
 // ── 사람들 (city_people.js)
 let ltn=0;const SFX=!opt.wall&&window.mdCitySfx?window.mdCitySfx({cam,lightning:v=>{ltn=Math.max(ltn,v)}}):null;if(SFX){const un=()=>SFX.unlock();['pointerdown','keydown','touchend'].forEach(e=>addEventListener(e,un,{capture:true,passive:true}))}
 const PEO=window.mdCityPeople({port:()=>PORT,T,G,S,cam,glowT,lite,lamps,neons,cars,WAVE,halfW,fogU,splash,now,sfx:(...a)=>SFX&&SFX.ev(...a),target:()=>target,burstAt:()=>burstAt,rainK:()=>rainK});
 const PLUS=window.mdCityPlus?window.mdCityPlus({T,G,S,cam,glowT,lite,HI,rnd,addM,streak,front,mid,back,far,TW,lamps,neons,AV,PEO,fogU,wall:!!opt.wall,zn:10.6,now}):null;let ltnP=0;
 function spawnCar(m){const moto=Math.random()<.28,nice=m>.55&&!moto?1:0,dir=rnd()<.5?1:-1,sx=dir>0?-(halfW(cam.position.z-4)+6):halfW(cam.position.z-4)+6;if(cars.some(O=>O.dir===dir&&Math.abs(O.x-sx)<9))return;const C=moto?mkMoto():mkCar(nice);C.dir=dir;C.hw=halfW(cam.position.z-4)+6;C.x=dir>0?-C.hw:C.hw;C.z=dir>0?5.6:1.8;C.v=moto?8+rnd()*4:nice?15+rnd()*6:5+rnd()*2;C.v0=C.v;C.g.position.set(C.x,0,C.z);C.g.rotation.y=dir>0?0:Math.PI;S.add(C.g);cars.push(C)}
 function moveCar(C,dt,t){const sd=PEO.stopFor(C);
  // 앞차 따라가기: 같은 차선의 바로 앞차와 간격을 두고 줄 서기(겹치지 않게)
  let lead=null,gap=1e9;for(const O of cars)if(O!==C&&O.dir===C.dir){const d=(O.x-C.x)*C.dir;if(d>0&&d<gap){gap=d;lead=O}}
  let vt=sd>=0?Math.min(C.v0,sd*1.5):C.v0;const SAFE=6.4;if(lead)vt=Math.min(vt,Math.max(0,(gap-SAFE)*1.7));
  C.v+=(vt-C.v)*Math.min(1,dt*(vt<C.v?2.8:1.1));if(lead&&gap<SAFE-.6)C.v=Math.min(C.v,Math.max(0,lead.v));if(sd>=0)C.v=Math.min(C.v,sd*2.6);C.x+=C.dir*C.v*dt;C.g.position.x=C.x;if(C.moto){C.g.rotation.x=Math.sin(t*1.7+C.x)*.025}else if(!C.nice){C.g.position.y=Math.abs(Math.sin(t*9+C.x))*.03;C.g.rotation.z=Math.sin(t*5)*.008}C.st.position.set(C.x+C.dir*2.4,.02,C.z+4.5);C.st.rotation.z=0;
  if(C.x<-C.hw-2||C.x>C.hw+2){S.remove(C.g);S.remove(C.st);C.g.traverse(o=>{o.geometry&&o.geometry.dispose()});return false}return true}
 // ── 비: 화면 앞 공간에 떨어지는 빗줄기 (셰이더로 순환)
 const NR=lite?700:1600,rp=new Float32Array(NR*6);for(let i=0;i<NR;i++){const x=(rnd()-.5)*70,y=rnd()*22,z=-6+rnd()*22;rp.set([x,y,z,x-.05,y-.55,z],i*6)}
 const rG=new T.BufferGeometry();rG.setAttribute('position',new T.BufferAttribute(rp,3));
 const NL=lamps.length,rainM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:{value:0},uA:{value:.0},uLp:{value:lamps.map(l=>new T.Vector3(l.hx,l.hz,0))}},vertexShader:'#define NL '+NL+'\nuniform float uT;uniform vec3 uLp[NL];varying float vA;void main(){vec3 p=position;p.y=mod(p.y-uT*14.,22.);vA=smoothstep(0.,2.,p.y);float gl=0.;for(int i=0;i<NL;i++){vec3 L=uLp[i];if(L.z>0.){float dy=5.9-p.y;if(dy>0.){vec2 d=p.xz-L.xy;float r=dy*.45+.25;gl+=L.z*(1.-smoothstep(0.,r*r,dot(d,d)))*(1.-dy/7.);}}}vA*=1.+gl*5.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'uniform float uA;varying float vA;void main(){gl_FragColor=vec4(vec3(.5,.55,.6)*uA*vA*.45,1.);}'});
 S.add(new T.LineSegments(rG,rainM));
 // ── 하늘: 도시 불빛이 낮은 구름에 번짐
 const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{uP:{value:0},uL:LTU},vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uP;uniform float uL;varying vec3 vP;void main(){vec3 n=normalize(vP);float y=n.y;float k=exp(-max(y,0.)*7.);float lk=exp(-max(y,0.)*2.5)*(.6+.4*smoothstep(-.2,.6,n.x));gl_FragColor=vec4(vec3(.55,.5,.45)*k*(.02+.09*uP)+vec3(.8,.85,1.)*uL*lk*.55,1.);}'});
 const sky=new T.Mesh(new T.SphereGeometry(500,24,12),skyM);S.add(sky);
 S.add(new T.HemisphereLight(0x8090a0,0x000000,.06));const moon=new T.DirectionalLight(0x9fb0c8,.12);moon.position.set(-20,40,30);S.add(moon);
 // ── 후처리: 블룸 → 형광 단색 + 비네트 + 잡음 + 번쩍
 const comp=new G.EffectComposer(R);comp.addPass(new G.RenderPass(S,cam));
 const bloom=new G.UnrealBloomPass(new T.Vector2(256,256),.6,.45,.32);if(!lite)comp.addPass(bloom);
 // 카메라 유리에 맺힌 빗방울(굴절 지도): R,G=방울 안 기울기 · B=나타나는 시점 · A=방울 모양
 const dropT=(()=>{const N=512,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),id=g.createImageData(N,N),d=id.data;for(let i=0;i<d.length;i+=4){d[i]=d[i+1]=128}
  const put=(cx,cy,r,ph,sy)=>{for(let y=-r*sy;y<=r*sy;y++)for(let x=-r;x<=r;x++){const nx=x/r,ny=y/(r*sy),q=nx*nx+ny*ny;if(q>1)continue;const X=((cx+x)%N+N)%N|0,Y=((cy+y)%N+N)%N|0,k=(Y*N+X)*4,a=Math.min(1,(1-q)*3);d[k]=128+nx*120;d[k+1]=128+ny*120;d[k+2]=ph*255;d[k+3]=Math.max(d[k+3],a*255)}};
  for(let i=0,nd=lite?24:52;i<nd;i++){const r=2+Math.random()**2.6*10;put(Math.random()*N,Math.random()*N,r,Math.random(),1+Math.random()*.25)}
  for(let i=0;i<7;i++){const x=Math.random()*N,y=Math.random()*N,r=5+Math.random()*6,ph=.6+Math.random()*.4;put(x,y,r,ph,1.3);for(let k=1;k<9;k++)put(x+(Math.random()-.5)*1.5,y-r*1.1-k*3.2,Math.max(1,r*.28*(1-k/10)),ph,1)}
  g.putImageData(id,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearFilter;t.generateMipmaps=false;return t})();
 const tint=new G.ShaderPass({uniforms:{tDiffuse:{value:null},tDrop:{value:dropT},uRain:{value:0},uAsp:{value:1},uT2:{value:0},uC:{value:new T.Color()},uT:{value:0},uF:{value:0},uD:{value:0},uTd:{value:opt.wall?0:.55},uPt:{value:0}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D tDiffuse;uniform sampler2D tDrop;uniform float uRain;uniform float uAsp;uniform float uT2;uniform vec3 uC;uniform float uT;uniform float uF;uniform float uD;uniform float uTd;uniform float uPt;varying vec2 vU;
   float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
   void main(){vec2 du=vU*vec2(uAsp,1.)*1.15;vec4 d1=texture2D(tDrop,du);float p1=fract(uT2*.035+d1.b);float v1=d1.a*smoothstep(0.,.06,p1)*(1.-smoothstep(.62,.8,p1));
    vec4 d2=texture2D(tDrop,du*.8+vec2(.31,uT2*.018));float v2=d2.a*step(.6,d2.b);vec2 n=(d1.rg-.5)*v1+(d2.rg-.5)*v2;float em=.3+.7*smoothstep(.2,.55,length((vU-.5)*vec2(1.,.85)));n*=em;float dv=max(v1,v2)*uRain*em;
    vec2 uv=vU-n*.05*uRain;vec3 c=texture2D(tDiffuse,uv).rgb;if(dv>.02){c=mix(c,(c+texture2D(tDiffuse,uv+vec2(.004,0)).rgb+texture2D(tDiffuse,uv-vec2(0,.004)).rgb)/3.,dv*.6);c*=1.-dv*.1*smoothstep(.2,.5,length(n)*2.);c+=vec3(.035)*dv*smoothstep(.1,.45,-n.y-n.x*.4);}
    float l=dot(c,vec3(.299,.587,.114));vec3 m=uC*l*1.15+vec3(1.)*smoothstep(.9,2.4,l)*.35;
    vec2 d=vU-.5;d.y*=1.-uPt*.55;m*=1.-dot(d,d)*(1.25-uPt*.35);m*=1.+uPt*.35*(1.-smoothstep(.05,.55,vU.y));vec2 tq=vec2((vU.x-.5)*1.5,vU.y-.55);m*=1.-uTd*exp(-dot(tq,tq)*10.);m+=(h(vU*vec2(913.,577.)+floor(uT*12.)*.1)-.5)*.018;m*=1.-uD*.55;m+=uC*uF*.9+vec3(uF*.25);gl_FragColor=vec4(max(m,0.),1.);}`});
 comp.addPass(tint);comp.addPass(new G.OutputPass());
 // 화면 크기 · 카메라: 가로는 길 건너 건물을 정면으로, 세로는 뒤로 물러나 넓게
 let W=0,H=0,PORT=0;function size(){const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight,pr=Math.min(lite?1:PR,devicePixelRatio||1);if(w===W&&h===H)return;W=w;H=h;R.setPixelRatio(pr);R.setSize(W,H,false);comp.setPixelRatio(pr);comp.setSize(W,H);bloom.resolution.set(W/2,H/2);cam.aspect=W/H;if(refl)refl.getRenderTarget().setSize(Math.round(W*pr*RQ),Math.round(H*pr*RQ));
  const port=W/H<1;PORT=port?1:0;tint.uniforms.uPt.value=PORT;R.toneMappingExposure=port?1.3:1.1;cam.fov=port?64:52;cam.position.set(0,port?5.4:5.6,port?22.5:20.5);cam.updateProjectionMatrix()}
 let swayT=rnd()*9,dbgC=null;
 let kick=0,flt=0;function frame(){if(!run)return;requestAnimationFrame(frame);if(opt.wall&&window.__mdFps){const t_=performance.now();if(t_-flt<1000/window.__mdFps-3)return;flt=t_}size();R.info.reset();const t=now(),dt=Math.min(.05,t-last)*(window.__cityTS||1);last=t;swayT+=dt;
  if(t-colT>.5){colT=t;const v=(getComputedStyle(document.documentElement).getPropertyValue('--glow')||'').trim();if(v){try{col.set(v)}catch(e){}}}
  mood+=(target+burst-mood)*Math.min(1,dt*1.5);if(burst>0)burst=Math.max(0,burst-dt*.45);const P=Math.max(0,mood),D=Math.max(0,-mood);
  if(dbgC){cam.position.set(dbgC[0],dbgC[1],dbgC[2]);cam.lookAt(dbgC[3],dbgC[4],dbgC[5])}else cam.lookAt(Math.sin(swayT*.11)*.6,(cam.fov>60?2.2:1.6)+Math.sin(swayT*.17)*.12,-10);
  // 건물 전력: 가운데서부터 시간차로
  TW.forEach(tw=>{let ch=false;tw.list.forEach((b,i)=>{const tg=tgt(b.dly);const p=tw.pw[i];const np=p+(tg+Math.min(.3,burst*.3)-p)*Math.min(1,dt*(tg>p?2.2:1.4));if(Math.abs(np-p)>1e-4){tw.pw[i]=np;ch=true}});if(ch)tw.im.geometry.attributes.aPw.needsUpdate=true;tw.m.uniforms.uT.value=t});
  // 가로등
  lamps.forEach(l=>{const tg=tgt(l.dly);l.pw+=(tg-l.pw)*Math.min(1,dt*2);const p=l.pw;let on=p>-.35&&l.th<.55+.6*p;if(on&&p<.4&&l.fl&&Math.sin(t*(11+l.th*13))>.25)on=false;const k=on?(.55+.45*Math.max(0,p)):0;
   l.k=k;l.bulbM.color.setScalar(.08+k);l.halo.material.opacity=.6*k*(1+kick*.5);l.coneM.uniforms.uA.value=k;l.pool.material.opacity=(.2+.14*PORT)*k;l.st.material.opacity=(refl?.1:.3)*(1+.7*PORT)*k;if(l.pl)l.pl.intensity=k*10});
  // 네온
  neons.forEach(n=>{const tg=tgt(n.dly);n.pw+=(tg-n.pw)*Math.min(1,dt*2);const p=n.pw;let on=p>n.th;if(on&&p<n.th+.15&&Math.sin(t*23+n.ph)>0)on=false;const k=on?1:0,o=n.m.material.opacity;n.m.material.opacity=o+(k-o)*Math.min(1,dt*12);n.gl.material.opacity=n.m.material.opacity*.35;n.st.material.opacity=n.m.material.opacity*(refl?.1:.3)});
  // 사람
  PEO.update(dt,P,D,rainK);
  if(SFX){let nl=0;neons.forEach(n=>nl+=n.m.material.opacity);SFX.update(dt,{P,D,rainK,cars,neon:neons.length?nl/neons.length:0,people:PEO.people.length,sig:PEO.sig()})}
  // 차
  const cr=mood<-.2?0:.1+.32*P;if(Math.random()<cr*dt&&cars.length<3)spawnCar(P);for(let i=cars.length-1;i>=0;i--)if(!moveCar(cars[i],dt,t))cars.splice(i,1);
  if(HID)HID.update(t,P,D,rainK);
  for(let i=0;i<3;i++){const c=cars[i],v=CARU.value[i];if(c)v.set(c.x,c.dir,c.nice?1:.45);else v.z=0}
  {const u=rainM.uniforms.uLp.value;lamps.forEach((l,i)=>u[i].z=l.k)}
  if(PLUS){if(ltn>ltnP+.2)PLUS.flash(ltn);PLUS.update(t,dt,P,D,rainK,ltn,ltnF=>{ltn=Math.max(ltn,ltnF)})}ltnP=ltn;LTU.value=ltn*ltn;
  rips.forEach(r=>{if(r.t>1)return;r.t+=dt*1.6;const s=(.05+r.t*.4)*(r.k||1);r.m.scale.set(s,s,1);r.m.material.opacity=(1-r.t)*.35*rainK;if(r.t>1)r.m.visible=false});
  // 날씨 · 하늘 · 안개
  rainK=Math.max(0,1-P*1.6)*(1-D*.3);rainM.uniforms.uT.value=t;rainM.uniforms.uA.value=Math.max(0,.55-P*.9)*(1-D*.3);skyM.uniforms.uP.value=P;
  const fd=.011+.012*(1-P)+.01*D;S.fog.density=fd;fogU.uFogD.value=fd;const fc=(.018+.03*P)*(1-D*.8);S.fog.color.setRGB(fc,fc*.97,fc*.92);fogU.uFogC.value.copy(S.fog.color);if(roadM)roadM.roughness=.18+.25*P;if(refl){refl.material.uniforms.uT.value=t;refl.material.uniforms.uWet.value=Math.max(.25,1-P*.55)}
  kick=Math.max(0,kick-dt*3.2);bloom.strength=.45+.4*P+burst*.9+kick*(.25+.45*P);tint.uniforms.uC.value.copy(col);tint.uniforms.uT.value=t%10;tint.uniforms.uT2.value=t%2000;tint.uniforms.uAsp.value=W/Math.max(1,H);tint.uniforms.uRain.value+=(rainK*(opt.wall?.6:1)-tint.uniforms.uRain.value)*Math.min(1,dt*.8);ltn=Math.max(0,ltn-dt*2.6);tint.uniforms.uF.value=Math.max(0,burst-.55)*.9+kick*kick*.05*P+(ltn>.05?ltn*ltn*(Math.sin(t*47)>-.3?.45:.1)*(window.mdFx&&!mdFx.flash()?.12:1):0);tint.uniforms.uD.value=D;
  comp.render()}
 return {mood(v){if(v===target)return;SFX&&SFX.ev('mood',v,target);prevT=target;target=v;tChg=now()},
  pulse(s){kick=Math.max(kick,s||.6)},
  zap(v){ltn=Math.max(ltn,v||1)},
  burst(){SFX&&SFX.ev('burst');prevT=target;target=1;tChg=now()-.15;burst=1;burstAt=now()},
  start(){SFX&&SFX.start();if(run)return;run=true;last=now();size();if(!PEO.people.length)PEO.seed(lite?3:5);requestAnimationFrame(frame)},
  stop(){run=false;SFX&&SFX.stop()},
  dispose(){run=false;SFX&&SFX.stop();try{S.traverse(o=>{[].concat(o.material||[]).forEach(m=>{for(const k in m){const v=m[k];if(v&&v.isTexture&&v.image&&v.image.getContext){try{v.image.width=0;v.image.height=0}catch(e){}}}})})}catch(e){}try{R.dispose()}catch(e){}try{R.forceContextLoss()}catch(e){}cv.remove()},
  lower(){if(PR<=.76)return false;PR=PR>1?1:.75;W=0;size();return true},
  dbg(v){dbgC=v;if(!v){W=0}},plus:()=>PLUS,_s:()=>S,_c:()=>cam,stats(){return PEO.stats()},force(i,m){PEO.force(i,m)},coverT(c,h){return PEO.cover(c,h==null?1:h)},demo(m){return PEO.demo(m)},info(){return {calls:R.info.render.calls,tris:R.info.render.triangles,cars:cars.map(c=>[c.dir,+c.x.toFixed(1),+c.v.toFixed(1)]),sig:PEO.sig()}},get value(){return mood},canvas:cv}};
