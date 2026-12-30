// Node CPU benchmark. Requires @napi-rs/canvas. No GPU, audio or browser timing.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {createCanvas}=require('@napi-rs/canvas')
global.window={}
require('../../../mdgl.js')
const G=window.MDGL,T=G.THREE
const noop=()=>{},touch=process.argv.includes('--touch')
let ms=0
class Renderer{
 info={reset:noop,render:{calls:15,triangles:42},memory:{textures:21}};shadowMap={};capabilities={};debug={}
 getSize(v){return v.set(1024,768)}
 getPixelRatio(){return this.pr}
 setPixelRatio(v){this.pr=v}
 setSize(){this.sizes=(this.sizes||0)+1}setClearColor(){}compile(){}render(){}setRenderTarget(){}
}
T.WebGLRenderer=Renderer
G.EffectComposer=class{addPass(){}setSize(){}setPixelRatio(){}render(){}}
function elem(tag){
 const o=tag==='canvas'?createCanvas(4,4):{style:{}}
 return Object.assign(o,{style:{},classList:{add:noop,remove:noop,toggle:noop},addEventListener:noop,appendChild:noop,append:noop,setAttribute:noop,querySelector:()=>elem('div'),querySelectorAll:()=>[],children:[],dataset:{}})
}
const events={},nodes={},document={body:elem('div'),createElement:elem,addEventListener(k,f){const prev=events[k];events[k]=(...args)=>{prev?.(...args);f(...args)}},getElementById:id=>nodes[id]??=elem('canvas'),querySelectorAll:()=>[]}
const context={document,window,innerWidth:1024,innerHeight:768,matchMedia:()=>({matches:touch}),addEventListener:noop,devicePixelRatio:2,navigator:{userAgent:'node'},requestAnimationFrame:noop,setTimeout:noop,location:{search:'?perf=1'},events,assert,advance:n=>ms+=n,performance:{now:()=>ms}}
Object.assign(window,context)
const html=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8')
const js=html.split('<script src="../mdgl.js"></script>')[1].split('<script>')[1].split('</script>')[0]
// 렌더러의 가시 메시 수를 같은 표본으로 비교한다. 실제 드로 콜은 ?perf=1에서 확인.
let randomState=42
Math.random=()=>((randomState=Math.imul(randomState,1664525)+1013904223>>>0)/4294967296)
const run=`yaw=0;pitch=0;buildNav();zoneInit();state='play';resize();
// CPU에서 카메라 절두체와 월드 바운딩 구의 교차를 검사한다. 그림자와 후처리는 제외.
const pv=new T.Matrix4(),center=new T.Vector3()
function visible(o){
 const g=o.isInstancedMesh?o:o.geometry
 if(!g.boundingSphere)g.computeBoundingSphere()
 const b=g.boundingSphere,r=b.radius*o.matrixWorld.getMaxScaleOnAxis()
 const {x,y,z}=center.copy(b.center).applyMatrix4(o.matrixWorld),m=pv.elements
 for(let i=0;i<3;i++)for(const sign of [-1,1]){
  const a=m[3]+sign*m[i],b=m[7]+sign*m[i+4],c=m[11]+sign*m[i+8]
  if(a*x+b*y+c*z+m[15]+sign*m[i+12]<-r*Math.hypot(a,b,c))return false
 }
 return true
}
let sum=0,total=0;
for(const k of ['top','maze','lab','e5','e6','b2','b3','e7']){
 const pts=[];MAP.forEach((row,r)=>Array.from(row).forEach((v,c)=>{
  const x=c*S,z=r*S;if((v===','||v==='.')&&REGOF(x,z)===k&&(v===','||free(x,z)))pts.push([x,z])
 }))
 let calls=0,tris=0,lit=0;
 for(let j=0;j<8;j++){
  const [x,z]=pts[Math.floor((j+.5)*pts.length/8)]
  P.x=x;P.z=z;cam.position.set(x,floorAt(x,z)+1.6,z);regSet(k,true);wxTick(0,.02);optTick(.02);scene.updateMatrixWorld(true)
  for(let i=0;i<4;i++){
   cam.rotation.set(0,i*Math.PI/2,0);cam.updateMatrixWorld(true)
   pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
   scene.traverseVisible(o=>{
    if(!o.layers.test(cam.layers))return
    if(o.isPointLight){lit++;return}
    if(!o.isMesh||o.frustumCulled&&!visible(o))return
    const g=o.geometry;calls+=Array.isArray(o.material)?g.groups.length:1
    tris+=(g.index||g.attributes.position).count/3*(o.isInstancedMesh?o.count:1)
   })
  }
 }
 console.log(k,Math.round(calls/32),Math.round(tris/32),lit/32);sum+=calls;total+=tris
}
// Use an actual wall cell and two real walkable positions from the current
// map, not just the synthetic AI harness.
let audibleWall=null;
outer:for(let r=2;r<ROWS-2;r++)for(let c=2;c<COLS-2;c++){
 if(MAP[r][c]!=='#')continue;
 for(const [dc,dr] of [[1,0],[0,1]]){
  const a=[(c-dc)*S,(r-dr)*S],b=[(c+dc)*S,(r+dr)*S];
  if(REGOF(...a)!=='lab'||REGOF(...b)!=='lab'||cellAt(...a)!=='.'||cellAt(...b)!=='.'||!free(...a)||!free(...b)||los(...a,...b))continue;
  const route=fpath(...a,...b);if(!route.length)continue;audibleWall={a,b,route};break outer
 }
}
assert(audibleWall,'connected lab rooms separated by a concrete wall');
const {a:wa,b:wb,route:wr}=audibleWall,barrier=acousticBarrier39(...wa,...wb,false),wd=Math.hypot(wb[0]-wa[0],wb[1]-wa[1]);
assert(barrier>.75&&barrier<1.35);
assert(acousticReach39(false,true,false,false,barrier,false)>wd,'walking carries through one actual concrete wall');
assert(acousticReach39(true,true,false,false,barrier,false)>wd);
assert(acousticReach39(false,true,true,false,barrier,false)<wd);
assert.deepEqual(acousticPoint39(wb[0]+.22,wb[1]-.18,false),wb);
assert(wr.length>1&&wd<routeMeters(...wa,wr));
console.log('PASS actual concrete partition transmits walking/running, quiet crouch, traversable indirect search');
// Reproduce the user's premature-close case: a search behind a real
// partition is within seven metres, but the record must stay visible.
{
 const old={x:P.x,z:P.z,ex:EN.x,ez:EN.z,st:EN.st,target,rg:RG.cur};
 const clue=clueAll().find(o=>o.title==='암실 문 안쪽 쪽지')||items[0],was=clue.read,oldFound=clue.foundT;
 P.x=wb[0];P.z=wb[1];EN.x=wa[0];EN.z=wa[1];EN.st='search';target=clue;
 interact();assert.equal(reading,clue);assert(clue.read);
 const stamp=now();assert(!readCloseAction40(stamp+.06)&&reading===clue);
 for(let i=0;i<160;i++)readThreatTick40(stamp+i/60);
 assert(reading===clue&&$('read').style.display==='flex','actual wall protects reading even while search is active');
 assert(enemyRunsWhileReading40());
 // The moment the actual enemy approaches on the reader side, the panel
 // can be interrupted with clear feedback after a brief grace.
 EN.x=P.x;EN.z=P.z-.7;EN.st='chase';EN.visible=true;
 // For the model/guard itself we use a real LOS-connected point if a
 // desk blocks the immediate offset.
 if(!los(EN.x,EN.z,P.x,P.z)||crossesLocker(EN.x,EN.z,P.x,P.z)){EN.x=P.x;EN.z=P.z}
 assert(!readThreatTick40(stamp+3));
 assert(readThreatTick40(stamp+3.6));assert(!reading&&$('read').style.display==='none');
 assert($('btoast').textContent.includes('단서를 내려놓았다'));
 bookOpen(clue);assert.equal(BOOK.sel,clue);closeRead();assert(clue.read);
 clue.read=was;clue.foundT=oldFound;target=old.target;P.x=old.x;P.z=old.z;EN.x=old.ex;EN.z=old.ez;EN.st=old.st;regSet(old.rg,true);
 console.log('PASS actual note stays open across wall, duplicate action guard, imminent danger interruption and notebook');
}

console.log('views',256,'mesh submissions',sum,'triangles',total)
assert(sum>0&&total>0)
if(touch){assert(total<7000000);assert(sum<27200)}
assert(perfHUD&&R.info.autoReset===false)
for(let i=0;i<60;i++)samplePerf(1/60,performance.now())
assert(perfHUD.textContent.includes('peak 16.7 ms')&&perfHUD.textContent.includes('60.0 FPS')&&perfHUD.textContent.includes('calls 15'))
assert(graphicsPrefs({perf:true}).perf&&!graphicsPrefs({}).perf);setPerf55(false);assert(!perfHUD&&R.info.autoReset===true);setPerf55(true);assert(perfHUD&&R.info.autoReset===false);console.log('PASS optional performance HUD toggle and graphics preference');
for(const hz of [60,90,120,144]){
 nextDraw=lastPeriod=0;let n=0
 for(let i=0;i<hz*10;i++)if(drawDue(i/hz+(i%2)*.0004,1/60))n++
 assert(Math.abs(n-600)<=1,hz+'Hz '+n)
}
let count=0;for(let i=0;i<600;i++)if(drawDue(11+i/60,1/12))count++
assert.equal(count,120)
// Desktop and touch: do not reallocate targets for duplicate resize events.
const sizesBefore=R.sizes;resize();resize();assert.equal(R.sizes,sizesBefore);
if(touch){
 const gate=$('turnGate');gate.showModal=()=>gate.open=true;gate.close=()=>gate.open=false;
 const pos=[P.x,P.z],wasState=state,wasT=now(),oldW=innerWidth,oldH=innerHeight;
 innerWidth=390;innerHeight=844;syncLandscape();resize();advance(500);tick();
 assert(gate.open);assert.equal(R.sizes,sizesBefore);assert.equal(now(),wasT);
 innerWidth=844;innerHeight=390;syncLandscape();resize();
 assert(!gate.open);assert.equal(R.sizes,sizesBefore+1);assert.equal(cam.aspect,844/390);
 assert.equal(state,wasState);assert.deepEqual([P.x,P.z],pos);assert.equal(now(),wasT);
 innerWidth=oldW;innerHeight=oldH;resize();
}
const old=now();document.hidden=true;events.visibilitychange();advance(90000);tick()
assert.equal(now(),old);document.hidden=false;events.visibilitychange();assert.equal(now(),old)
// The AA pass follows the real composer resolution, independent of the grain setting.
assert.equal(edgeAA.uniforms.uPx.value.x,1/Math.floor(innerWidth*PR));
assert.equal(edgeAA.uniforms.uPx.value.y,1/Math.floor(innerHeight*PR));
assert(edgeAA.material.fragmentShader.includes('hi-lo<max')&&edgeAA.material.fragmentShader.includes('dir*.28'));
torchLv=1;torch.shadow.needsUpdate=false;shadowLit=false;shadowAt=-1;
shadowFrame(10,false);assert(torch.shadow.autoUpdate);
shadowFrame(10.005,false);assert(!torch.shadow.autoUpdate);
shadowFrame(10.006,true);assert(torch.shadow.autoUpdate);
ZN.rev++;shadowFrame(10.007,false);assert(torch.shadow.autoUpdate);
shadowFrame(10.008,false);assert(!torch.shadow.autoUpdate);
shadowFrame(10.05,false);assert(torch.shadow.autoUpdate);
torchLv=0;shadowFrame(10.06,true);assert(!torch.shadow.autoUpdate);
torchLv=1;shadowFrame(10.061,false);assert(torch.shadow.autoUpdate);
console.log('PASS resolution-aware AA and same-frame shadow scheduling');
assert(!grain.material.fragmentShader.includes('undefined'))
// Full-color sampling and no camera-space dust/haze: prevent purple specks on both display paths.
for(const sh of [grain.material.fragmentShader,GRAIN0]){
 assert.equal(sh.split('texture2D(tDiffuse').length-1,1);
 assert(!sh.includes('c.r=')&&!sh.includes('c.g=')&&!sh.includes('c.b='));
}
assert(!cam.children.some(o=>o.isPoints||o.isSprite));
assert(!air14.cloud&&!air14.haze);
const oldFog=scene.fog.density;
regSet('b3',true);air14.update(0,1);
assert(Math.abs(scene.fog.density-air14.profiles.b3[2])<Math.abs(oldFog-air14.profiles.b3[2])||oldFog===air14.profiles.b3[2]);
const cg=cookieTex.userData.g,w=cookieTex.image.width,h=cookieTex.image.height;
const pixels=cg.getImageData(0,0,w,h).data;
for(let i=0;i<pixels.length;i+=4)assert(pixels[i]===pixels[i+1]&&pixels[i]===pixels[i+2]);
const vals=[];for(let x=w/2;x<w;x++)vals.push(pixels[(Math.floor(h/2)*w+x)*4]);
assert(vals.every((v,i)=>i===0||v<=vals[i-1]+1));assert(vals[0]>245&&vals.at(-1)<5);
// Exterior is real instanced geometry, no extra lamps/overdraw in basement,
 // with a bounded transparent rain pane and manufactured window frame.
{
 const prev=RG.cur;regSet('top',true);wxTick(1,.016);
 const frame=scene.getObjectByName('windowFrames51');
 assert(frame?.isInstancedMesh&&frame.count===WIN.length*6&&frame.userData.noCol);
 assert(WX.glass.length===WIN.length&&city.length===4&&roof51.length>149);
 for(const c of city){assert(c.mat.map.isTexture&&c.mat.map.image.width>=96);const d=c.mat.map.image.getContext('2d').getImageData(0,0,c.mat.map.image.width,c.mat.map.image.height).data;
  let dark=0,bright=0;for(let i=0;i<d.length;i+=4){if(d[i+1]<42)dark++;if(d[i+1]>95)bright++}
  assert(dark>d.length/4*.5&&bright>0,'dark facade with isolated lighted windows')
 }
 assert(WX.gm.transparent&&!WX.gm.depthWrite&&WX.gm.fragmentShader.includes('vPane')&&WX.gm.fragmentShader.includes('vec2(76.,48.)'));
 assert(WX.rain.NR===(HQ?720:360));
 const pane=exterior.filter(o=>o.material===WX.gm);assert.equal(pane.length,WIN.length);
 assert(pane.every(o=>o.visible&&o.geometry.parameters.width<S&&o.geometry.parameters.height<1.6));
 regSet('lab',true);wxTick(1.02,.016);assert(exterior.every(o=>!o.visible));
 regSet(prev,true);wxTick(1.04,.016);console.log('PASS detailed facade textures, batched roofs and frames, rain visibility',WIN.length,roof51.length,WX.rain.NR)
}
// A working tube in the research wing must illuminate actual surfaces in the
// finite renderer light pool; the source stays off the render layer.
{
 const saved={x:P.x,z:P.z,cam:cam.position.clone(),yaw,rg:RG.cur,blackT,torchOn,torchLv};
 const lamp=WING.tB.l;
 P.x=44;P.z=28;cam.position.set(P.x,1.6,P.z);yaw=0;regSet('lab',true);scene.updateMatrixWorld(true);
 lpPick(true);lpCopy(0);
 const pool=LP.P.find(q=>q.s===lamp);
 assert(pool&&pool.l.layers.test(cam.layers)&&!lamp.layers.test(cam.layers),'working wing fixture has a rendered light');
 assert(pool.l.intensity>2.5*(2.4*1.3)&&pool.l.distance>8);
 // Inverse-square irradiance at chest height beneath the actual fixture.
 const d=Math.hypot(pool.l.position.y-1.45,1.4),falloff=(1-Math.min(1,(d/pool.l.distance)**4))**2;
 const current=pool.l.intensity/(d*d)*falloff,previous=2.4*1.3/(d*d)*(1-Math.min(1,(d/8)**4))**2;
 assert(current/previous>2.7);
 const priorLamp=lamp.intensity;lamp.intensity=0;lpCopy(.2);assert.equal(pool.l.intensity,0,'unpowered tube stays dark');lamp.intensity=priorLamp;
 blackT=0;air14.update(0,10);assert(ceiling14.intensity>.35&&ceiling14.groundColor.g>.03);
 blackT=1;air14.update(0,10);assert(Math.abs(ceiling14.intensity-.25)<.01&&ceiling14.groundColor.g<.01);
 // Light budget must not be increased to make the silhouette visible.
 assert(LP.n<=gfx.lights&&VPOOL.length===(touch?3:4));
 console.log('PASS enhanced working fixture pool irradiance', (current/previous).toFixed(2)+'x', 'blackout and unchanged light budgets');
 P.x=saved.x;P.z=saved.z;cam.position.copy(saved.cam);yaw=saved.yaw;blackT=saved.blackT;torchOn=saved.torchOn;torchLv=saved.torchLv;regSet(saved.rg,true);air14.update(0,10);
}
console.log('PASS clean flashlight projection, no foreground particles, single RGB sample and regional fog');
assert(!grain.material.fragmentShader.includes('c.rgb+=(h')&&!GRAIN0.includes('c.rgb+=(h'))
torchOn=false;autoExpo(.1);assert.equal(grain.uniforms.uGain.value,0)
torchOn=true;hidden={};autoExpo(.1);assert.equal(grain.uniforms.uGain.value,0)
hidden=null;torchLv=1;autoExpo(.1);assert.equal(grain.uniforms.uGain.value,touch?0:.012)
{
 const panel=$('gfxPanel')
 panel.showModal=()=>{};panel.close=()=>panel.onclose();$('gfxBtn').blur=()=>{}
 for(const button of ['gfxClose','gfxCancel']){
  const before=now(),previous=gfx
  showGraphics();assert.notEqual(gfxStart,null);advance(500)
  $('gfxScale').value='0.75';$(button).onclick()
  assert.equal(gfxStart,null);assert.equal(now(),before);assert.equal(gfx,previous)
 }
}
if(!touch){
 const panel=$('gfxPanel')
 panel.showModal=()=>{};panel.close=()=>panel.onclose();$('gfxBtn').blur=()=>{}
 const before=now()
 showGraphics();advance(4000);tick()
 $('gfxFPS').value='120';$('gfxScale').value='0.75';$('gfxBloom').checked=false;$('gfxGrain').checked=false
 $('gfxSave').onclick()
 assert.equal(now(),before);assert.equal(PR,displayPR*.75);assert.equal(gfx.fps,120)
 assert(!bloom.enabled);autoExpo(.1);assert.equal(grain.uniforms.uGain.value,0)
 assert.equal(graphicsPrefs({fps:-2}).fps,60)
 for(const cap of [30,60,120,0]){
  nextDraw=lastPeriod=0;let draws=0
  for(let i=0;i<1440;i++)if(drawDue(i/144,cap?1/cap:0))draws++
  assert.equal(draws,cap?cap*10:1440)
 }
}
let freed=0
torch.shadow.map={dispose:()=>freed++}
for(const name of ['low','balanced','high','low','high']){
 const preset=quality[name]
 applyGraphics({...preset,fps:60})
 assert.equal(R.shadowMap.enabled,!!preset.shadow)
 assert.equal(torch.castShadow,!!preset.shadow)
 assert.equal(torch.shadow.mapSize.x,preset.shadow||512)
 assert.equal(bloom.enabled,preset.bloom)
 assert.equal(grain.enabled,preset.post)
 assert.equal(PR,displayPR*preset.scale)
 assert(LP.n<=preset.lights)
}
assert.equal(freed,1)
// Remastered wall and tile color/height share dimensions and actual UV repeat in all five material families.
const families=['top','maze','lab','e5','e6'],colors=new Set();
for(const key of families){
 const wall=SURFACE.wall(key),floor=SURFACE.floor(key,M.floor);
 assert(wall.map.image.width===wall.bumpMap.image.width);
 assert(floor.map.image.width===floor.bumpMap.image.width);
 assert.strictEqual(wall.bumpMap,wall.roughnessMap);
 assert.strictEqual(floor.bumpMap,floor.roughnessMap);
 assert(floor.map.repeat.equals(M.floor.map.repeat));
 assert(floor.bumpMap.repeat.equals(M.floor.map.repeat));
 assert.strictEqual(SURFACE.floor(key,M.floor),floor);
 colors.add(floor.map.source)
}
assert.equal(colors.size,5);
assert.strictEqual(SURFACE.floor('b3',M.floor).map.source,SURFACE.floor('e5',M.floor).map.source);
// Actual prop maps: separate physical features, no high-gloss uniform plastic.
for(const [m,kind] of [[M.steel,'steel'],[M.pipe,'pipe'],[M.plastic,'plastic'],[M.cloth,'cloth'],[M.bag,'bag'],[M.rubber,'rubber']]){
 assert.equal(m.userData.env37,kind);assert(m.map?.isTexture&&m.normalMap?.isTexture&&m.roughnessMap===m.metalnessMap);
 assert.strictEqual(m.normalMap,ENV37.maps(kind).normal);assert.equal(m.bumpMap,null);
 const im=m.roughnessMap.image,dat=im.getContext('2d').getImageData(0,0,im.width,im.height).data;
 let lo=255,hi=0,sum=0;for(let j=1;j<dat.length;j+=4){lo=Math.min(lo,dat[j]);hi=Math.max(hi,dat[j]);sum+=dat[j]}
 assert(hi-lo>7&&sum/(dat.length/4)>180,kind+' matte variation');
}
const prop37={crt:0,bag:0,archive:0};
scene.traverse(o=>{
 if(o.userData.crt37){prop37.crt++;assert(o.children.length>=4);const screen=o.children.find(m=>m.geometry===crtGlass37);assert(screen&&screen.geometry.attributes.position.count>40)}
 if(o.userData.stretcher37){prop37.bag++;const bag=o.children.find(m=>m.material===M.bag);assert(bag&&bag.geometry.attributes.position.count>1000);bag.geometry.computeBoundingBox();let sz=bag.geometry.boundingBox.getSize(new T.Vector3());assert(sz.x>1.9&&sz.z>.43&&sz.y>.17)}
 if(o.isInstancedMesh&&o.material?.userData?.env37==='cardboard'){prop37.archive++;assert(o.count>10)}
});
assert(prop37.crt>=4&&prop37.bag===1&&prop37.archive===3);
assert(M.screen.map===crtPhosphor37);
assert(SURFACE.floor('e5',M.floor).roughness>.8);
console.log('PASS distinct physical prop maps, CRT curved glass, single folded bag, instanced worn archive boxes',prop37);
console.log('PASS 3.0 five material families, color/relief alignment and source sharing');
// Live 13 meshes actually bind the new maps, including the broken mask
// plates; environmental fakes and scenery do not receive those materials.
const opMat=new Set(),opKinds=new Set();let maskUV=0,casts=0,receives=0;
ent.traverse(o=>{
 if(!o.isMesh||!o.material)return;
 const m=o.material;if(m.userData.op30){
  opKinds.add(m.userData.op30);opMat.add(m);
  assert(o.geometry.attributes.uv&&o.geometry.attributes.uv.count===o.geometry.attributes.position.count);
  assert(m.map?.isTexture&&m.normalMap?.isTexture&&m.roughnessMap?.isTexture&&m.metalnessMap===m.roughnessMap);
  assert(m.map.image.width===m.normalMap.image.width&&m.map.image.width===m.roughnessMap.image.width);
  if(m.side===T.DoubleSide&&o.geometry.type==='BufferGeometry'&&o.geometry.attributes.position.count===6)maskUV++;
  if(o.castShadow)casts++;if(o.receiveShadow)receives++;
 }
});
assert.equal(opKinds.size,6);assert(maskUV>=1&&receives>100);if(!touch)assert(casts>100);
assert(E13.plate.map!==E13.plate.emissiveMap);
assert(FAKES.every(f=>{let ok=true;f.g.traverse(o=>{if(o.material?.userData?.op30)ok=false});return ok}));
// B2 observer is an independent human-proportioned garment, not another
// clone of the live 13 mesh/material set. Verify placement and script pivot.
{
 const f=BX.fig,h=BX.figH;
 assert(f.userData.subject39&&h.userData.subject39Head&&h.parent===f);
 const models=new Set();let mCount=0;f.traverse(o=>{if(o.isMesh){mCount++;assert(!o.material.userData.op30);assert(!opMat.has(o.material));models.add(o.material);assert(o.userData.noCol)}});
 assert(mCount>=5&&models.size>=5);
 scene.updateMatrixWorld(true);const B=zBox(f);
 assert(B.mn[1]>.04&&B.mn[1]<.16&&B.mx[1]>1.45&&B.mx[1]<1.67);
 assert(B.mn[0]>124.58&&B.mx[0]<125.42&&B.mn[2]>51.87&&B.mx[2]<53.05,'observer fits existing chair and stays behind glass');
 const old={x:P.x,z:P.z,yaw,rg:RG.cur,figL:BX.figL,figA:BX.figA,figDone:BX.figDone,figT:BX.figT,ry:h.rotation.y,rz:h.rotation.z};
 P.x=125;P.z=56.2;yaw=0;RG.cur='b2';BX.figL=BX.figA=BX.figDone=BX.figT=0;
 for(let i=0;i<84;i++)subjectTick39(20+i/60,1/60);assert(BX.figL>=1.2&&!BX.figDone);
 yaw=Math.PI;P.x=126;for(let i=0;i<100;i++)subjectTick39(22+i/60,1/60);
 assert(BX.figDone&&BX.figT&&Math.abs(h.rotation.y-old.ry)>.04);
 P.x=old.x;P.z=old.z;yaw=old.yaw;RG.cur=old.rg;BX.figL=old.figL;BX.figA=old.figA;BX.figT=old.figT;BX.figDone=old.figDone;h.rotation.y=old.ry;h.rotation.z=old.rz;
 console.log('PASS independent seated garment, original chair fit, real head-turn trigger',mCount,models.size);
}
console.log('PASS 13-specific maps, face UV, body shadow response and original fakes',opKinds.size,opMat.size,maskUV,receives);
// New physical detail is a single shared box/material packed by world chunk.
{
 const ceiling=new Map(),types=new Set();
 scene.traverse(o=>{if(o.material?.userData?.ceil45)ceiling.set(o.material.userData.ceil45,o.material)});
 assert(ceiling.size>=6);
 for(const [k,m] of ceiling){assert(m.map.isTexture&&m.bumpMap===m.roughnessMap&&m.map.image.width===m.bumpMap.image.width);assert(m.map.repeat.equals(m.bumpMap.repeat));assert(m.roughness===1&&m.metalness===0)}
 assert.notEqual(ceiling.get('clinical').map.image,ceiling.get('stores').map.image);
 let parts=0;for(const q of DETAIL45.packs){assert(q.mesh.isInstancedMesh&&q.mesh.userData.noCol&&q.mesh.receiveShadow&&!q.mesh.castShadow);
  assert.equal(q.parts.length,q.mesh.count);types.add(q.key.split(':')[0]);parts+=q.parts.length;
  for(const a of q.parts){assert.equal(MAP[a.r][a.c],'.');assert.equal(MAP[a.r+a.dz][a.c+a.dx],'#');
   assert(!solidP(a.px,a.pz),'decorative detail must stay on the corridor side');
   const face=S/2-Math.abs(a.dx?(a.px-a.c*S):(a.pz-a.r*S));assert(face>.006,'not coplanar with wall');
  }
 }
 assert(types.size===6&&DETAIL45.packs.length<80&&parts>100);
 for(const kind of ['skirt','tray','vent','drain'])assert(DETAIL45.counts[kind]>0);
 console.log('PASS distinct ceiling materials and batched corridor details',ceiling.size,DETAIL45.packs.length,DETAIL45.counts);
}
// Independent close-up material maps and real hinged notebook geometry.
{
 const materials=new Set();for(const [kind,m] of Object.entries(VM53)){
  assert(m.userData.vm53===kind&&m.map.isTexture&&m.bumpMap.isTexture&&m.roughnessMap.isTexture);
  assert(m.map!==m.bumpMap&&m.bumpMap!==m.roughnessMap&&m.bumpMap.colorSpace==='');
  for(const map of [m.map,m.bumpMap,m.roughnessMap]){const pixels=map.image.getContext('2d').getImageData(0,0,map.image.width,map.image.height).data;let min=255,max=0;for(let i=0;i<pixels.length;i+=4){min=Math.min(min,pixels[i]);max=Math.max(max,pixels[i])}assert(max-min>8,[kind,min,max])}
  materials.add(m)
 }
 assert.equal(materials.size,5);assert(hand.getObjectByName('machined-flashlight')&&hand.getObjectByName('right-work-glove')&&hand.getObjectByName('right-work-sleeve'));
 assert(bookCover53.parent===bookVM&&bookBody53.parent===bookVM&&bookHand53.parent===bookVM);
 const prev={k:BKV.k,tgt:BKV.tgt,torchOn,visible:bookVM.visible,pos:hand.position.clone()};
 BKV.k=0;BKV.tgt=1;vmTick(.10);assert(bookVM.visible&&bookCover53.rotation.y===0);
 vmTick(.17);assert(bookCover53.rotation.y<-.4&&bookCover53.rotation.y>-2.95);vmTick(.20);assert(bookCover53.rotation.y<-2.9);
 BKV.tgt=0;vmTick(.45);assert(!bookVM.visible&&Math.abs(bookCover53.rotation.y)<.01);
 Object.assign(BKV,{k:prev.k,tgt:prev.tgt});torchOn=prev.torchOn;hand.position.copy(prev.pos);bookVM.visible=prev.visible;
 let meshes=0;hand.traverse(o=>{if(o.isMesh)meshes++});bookVM.traverse(o=>{if(o.isMesh)meshes++});assert(meshes<38,[meshes]);
 console.log('PASS five close-up materials, glove and lens rig, real cover hinge and bounded mesh budget',meshes)
}
// Actual catch entry point and retry on both device layouts with no AudioContext.
ev.cp=[17.5,45,0];P.x=17.5;P.z=45;regSet('lab',true);const nClue=clueN(),initialDeaths=shift13.deaths;
for(let i=0;i<3;i++){
 if(i===2)hidden={refuge:true,back:[17.5,45,false],desk:true};
 const expected=i===2?2:(shift13.channel+shift13.deaths)%2;
 EN.st='chase';EN.x=17.5;EN.z=44.12;EN.ry=Math.PI/2;ent.visible=true;ent.position.set(EN.x,0,EN.z);ent.rotation.set(.15,EN.ry,0);
 cam.position.set(17.5,1.6,45);yaw=Math.PI;pitch=0;
 catchPlayer(now());assert(caught);assert.equal(CT.take,expected);assert(CT.pose);
 const x0=EN.x,z0=EN.z,claw=operatorRig.claws.find(c=>c.j===1&&c.i===2);
 capturePose36(caughtT+.22,.016);assert(operatorRig.jaw.rotation.x<-.5);
 capturePose36(caughtT+.58,.016);
 assert(Math.abs(claw.o.rotation.x-claw.base)>.3&&Math.hypot(EN.x-x0,EN.z-z0)<=.2);
 ctCam(caughtT+.58,.016);cam.updateMatrixWorld(true);
 const face=CT.pose.headWorld.clone().project(cam);assert(Math.abs(face.x)<.8&&Math.abs(face.y)<.8,'actual head remains on screen');
 assert(CT.s===0&&torchOn);
 const death=shift13.deaths;catchPlayer(now());assert.equal(shift13.deaths,death);
 capturePose36(caughtT+1.16,.016);cam.position.set(P.x,1.6,P.z);ctCam(caughtT+1.16,.016);assert.equal(CT.s,1);assert(!torchOn);
 capturePose36(caughtT+1.71,.016);cam.position.set(P.x,1.6,P.z);ctCam(caughtT+1.71,.016);assert.equal(CT.s,2);assert(cam.position.y<.4);
 $('retry').onclick();assert(!caught&&torchOn);assert.equal(CT.s,0);
 assert.deepEqual([P.x,P.z],[17.5,45]);assert.equal(clueN(),nClue)
}
assert.equal(shift13.deaths,initialDeaths+3);
console.log('PASS actual 3 catch variants, single death count, camera sequence and retry');
console.log('PASS graphics settings, pause, timing, HUD, hidden tab and shader selection')
`
new Function(...Object.keys(context),js.replace('yaw=0;pitch=0;tick();intro();',run))(...Object.values(context))
