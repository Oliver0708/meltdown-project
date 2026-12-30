// Node CPU benchmark. Requires @napi-rs/canvas. No GPU, audio or browser timing.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {createCanvas}=require('@napi-rs/canvas')
global.window={}
require('../../../mdgl.js')
const G=window.MDGL,T=G.THREE
const noop=()=>{},touch=process.argv.includes('--touch')
let ms=0
class Renderer{
 shadowMap={};capabilities={};debug={}
 getSize(v){return v.set(1024,768)}
 getPixelRatio(){return this.pr}
 setPixelRatio(v){this.pr=v}
 setSize(){}setClearColor(){}compile(){}render(){}setRenderTarget(){}
}
T.WebGLRenderer=Renderer
G.EffectComposer=class{addPass(){}setSize(){}setPixelRatio(){}render(){}}
function elem(tag){
 const o=tag==='canvas'?createCanvas(4,4):{style:{}}
 return Object.assign(o,{style:{},classList:{add:noop,remove:noop,toggle:noop},addEventListener:noop,appendChild:noop,append:noop,setAttribute:noop,querySelector:()=>elem('div'),querySelectorAll:()=>[],children:[],dataset:{}})
}
const nodes={},document={body:elem('div'),createElement:elem,addEventListener:noop,getElementById:id=>nodes[id]??=elem('canvas'),querySelectorAll:()=>[]}
const context={document,window,innerWidth:1024,innerHeight:768,matchMedia:()=>({matches:touch}),addEventListener:noop,devicePixelRatio:2,navigator:{userAgent:'node'},requestAnimationFrame:noop,setTimeout:noop,location:{search:''},performance:{now:()=>ms}}
Object.assign(window,context)
const html=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8')
const js=html.split('<script src="../mdgl.js"></script>')[1].split('<script>')[1].split('</script>')[0]
const expose=`yaw=0;pitch=0;buildNav();zoneInit();state='play';return {warmNext,renderZone,staged,comp,ent,frameBudget,OC,P,RG,ZN,EN,LP,FC,cam,scene,zoneTick,optTick,tick,REGOF,free,MAP,S,floorAt,bWarp,R,bloom,regSet,loadTick,resize,torch};`
const api=new Function(...Object.keys(context),js.replace('yaw=0;pitch=0;tick();intro();',expose).replace('else labStart();','else return labStart();'))(...Object.values(context))
const {frameBudget,OC,P,RG,ZN,EN,LP,FC,cam,scene,zoneTick,optTick,tick,REGOF,free,MAP,S,floorAt,bWarp,R,bloom,regSet,loadTick,resize,torch}=api
console.log('boot',touch,RG.cur,FC.L.length,LP.src.length)
for(const [i,k] of ['top','maze','lab','e5','e6','e7','b2','b3'].entries()){
 const spots=[]
 MAP.forEach((row,r)=>Array.from(row).forEach((v,c)=>{
  const x=c*S,z=r*S
  if((v===','||v==='.')&&REGOF(x,z)===k&&(v===','||free(x,z)))spots.push([x,z])
 }))
 assert(spots.length,k)
 const mid=spots[spots.length>>1]
 P.x=mid[0];P.z=mid[1];cam.position.set(P.x,floorAt(P.x,P.z)+1.6,P.z)
 ms+=20;zoneTick(.02);optTick(.02)
 assert.equal(RG.cur,k);assert(ZN.g[k].visible)
 ms+=20;tick()
 // 동일한 경로에서 가림, 구역 전환 검사, 광원 선택을 잰다. 렌더 시간 제외.
 const samples=[]
 let hash=0
 for(let n=0;n<220;n++){
  const [x,z]=spots[Math.floor(n/11)%spots.length]
  P.x=x+.08*Math.sin(n);P.z=z+.08*Math.cos(n)
  cam.position.set(P.x,floorAt(P.x,P.z)+1.6,P.z)
  ms+=16.67
  const start=performance.now()
  zoneTick(1/60);optTick(1/60)
  const elapsed=performance.now()-start
  if(n>=20)samples.push(elapsed)
  assert.equal(RG.cur,k);assert(ZN.g[k].visible)
  assert(LP.n<=8&&LP.P.every(q=>Number.isFinite(q.l.intensity)))
  assert(OC.v[Math.round(z/S)*OC.C+Math.round(x/S)])
  for(const flag of OC.v)hash=(Math.imul(hash,31)+flag)|0
 }
 samples.sort((a,b)=>a-b)
 console.log(k,'median',samples[99].toFixed(3),'p95',samples[189].toFixed(3),'ms',hash)
}
// 전환 중 렌더에만 가시성 변경을 적용한다. 전체 장면 컴파일과 대량 업로드를 감시한다.
const {warmNext,renderZone,staged,comp,ent}=api
let compiles=0,full=0,uploads=0
R.initTexture=()=>uploads++
R.compile=()=>full++
R.compileAsync=async o=>{if(o===ent||o===api.scene||!o.children.length||o.children.length>5)full++;compiles++}
for(const k of ['maze','lab','e5','e6','b2','b3','e7','top']){
 staged.delete(k);regSet(k,false);RG.want=k;RG.load=2;RG.t0=ms/1000
 // Slow frames cannot uncover only the first batch of objects.
 ms+=1600;loadTick(ms/1000);assert.equal(RG.load,2);
 const roots=ZN.g[k].children,original=roots.map(o=>o.visible),counts=[]
 comp.render=()=>counts.push(roots.filter(o=>o.visible).length)
 for(let j=0;j<34;j++){
  const before=uploads;ms+=16;warmNext();renderZone(ms/1000)
  assert(uploads-before<=1)
  assert.deepEqual(roots.map(o=>o.visible),original)
 }
 assert(counts[0]<counts.at(-1),k);assert(staged.has(k))
 assert.equal(counts.at(-1),original.filter(Boolean).length)
 RG.load=0
}
assert.equal(full,0);assert(compiles>0&&uploads>0);comp.render=noop
console.log('PASS staged draws, actor warmup and texture budget',compiles,uploads)
// 왕복 이동 및 구역 로딩 중 중복 요청 방지
const count=()=>{let n=0;scene.traverse(()=>n++);return n}
const initial=count()
for(let pass=0;pass<3;pass++){
 for(const [x,z,k] of [[82.6,83.75,'e6'],[111.2,55,'b2'],[111.2,90,'b3'],[110.6,76.25,'b2']]){
  bWarp(x,z,0,k);bWarp(40,125,0,'top')
  assert.equal(RG.load,1)
  for(const delta of [240,780,425]){ms+=delta;zoneTick(.02);optTick(.02)}
  assert.equal(RG.cur,k);assert.equal(RG.load,0)
  assert.equal(cam.position.x,x);assert.equal(cam.position.z,z)
  assert(Number.isFinite(cam.position.y))
  assert.equal(LP.P.length,8);assert.equal(count(),initial)
 }
}
console.log('PASS 12 transfers',initial,'scene nodes')
// 경계선 80cm 이내는 전환하지 않고 진입 후 한 번만 로드
P.x=17.5;P.z=48;cam.position.set(P.x,1.6,P.z);zoneTick(.02)
assert.equal(RG.cur,'lab')
staged.delete('maze');
for(const z of [49,48.6,49.1,48.4,49.3]){P.z=z;zoneTick(.02);assert.equal(RG.load,0)}
P.z=50;zoneTick(.02);assert.equal(RG.load,1)
ms+=240;zoneTick(.02);assert.equal(RG.load,2);
for(let i=0;i<30;i++){ms+=16;renderZone(ms/1000)}
assert(staged.has('maze'));ms+=780;zoneTick(.02);ms+=425;zoneTick(.02);
assert.equal(RG.cur,'maze');assert.equal(RG.load,0);
P.z=47.7;zoneTick(.02);assert.equal(RG.cur,'lab');assert.equal(RG.load,0);
P.z=50;zoneTick(.02);assert.equal(RG.cur,'maze');assert.equal(RG.load,0);
console.log('PASS cold boundary is staged, warm connected return is seamless');
const slots=[];for(const k of ['top','maze','lab','e5','e6','b2','b3','e7']){regSet(k,true);slots.push(LP.n)}
assert.equal(new Set(slots).size,1,'constant light shader count per preset');
regSet('maze',true);P.x=17.5;P.z=50;cam.position.set(P.x,1.6,P.z);optTick(.02);
let sweep0=OC.sweeps51;for(let i=0;i<60;i++){cam.position.x=P.x+.035*Math.sin(i);cam.position.z=P.z+.035*Math.cos(i);optTick(.02)}
assert(OC.sweeps51-sweep0<4,'sub-pixel motion should not repeat 720 static visibility rays');
console.log('PASS stable shader count and no redundant 720-ray sweeps',slots[0],OC.sweeps51-sweep0);
function slow(){for(let i=0;i<40;i++)frameBudget(.05)}
frameBudget(1)
slow();document.hidden=true;slow();document.hidden=false
slow();frameBudget(1);slow()
for(let i=0;i<121;i++)frameBudget(1/60)
slow();assert(R.getPixelRatio()>1&&R.shadowMap.enabled)
slow();assert.equal(R.getPixelRatio(),1);assert(R.shadowMap.enabled)
slow();slow()
if(touch){
 assert.equal(R.getPixelRatio(),.85);assert(R.shadowMap.enabled)
 slow();slow();assert(!bloom.enabled&&R.shadowMap.enabled)
 for(let i=0;i<3200;i++)frameBudget(1/60)
 assert(bloom.enabled&&R.getPixelRatio()===1.15)
}else assert(R.shadowMap.enabled&&!bloom.enabled)
console.log('PASS boundary hysteresis and quality levels')

// node --expose-gc test-zones.cjs --soak
// Repeat an hour of zone/light/visibility simulation without GPU or sound.
if(process.argv.includes('--soak')){
 assert(global.gc)
 const sample=()=>{
  const geo=new Set(),materials=new Set(),textures=new Set()
  scene.traverse(o=>{
   if(o.geometry)geo.add(o.geometry)
   for(const m of [].concat(o.material||[]))if(!materials.has(m)){
    materials.add(m)
    for(const t of Object.values(m))if(t?.isTexture)textures.add(t.source)
   }
  })
  return [count(),geo.size,materials.size,textures.size]
 }
 const route=Object.keys(ZN.g).map(k=>{
  const spots=[]
  MAP.forEach((row,r)=>Array.from(row).forEach((v,c)=>{
   const x=c*S,z=r*S
   if((v===','||v==='.')&&REGOF(x,z)===k&&(v===','||free(x,z)))spots.push([x,z])
  }))
  return [k,spots]
 })
 const resources=sample(),heap=[]
 for(let pass=0;pass<10;pass++){
  for(const [k,spots] of route){
   regSet(k,true)
   for(let i=0;i<2700;i++){
    const [x,z]=spots[Math.floor(i/30)%spots.length]
    P.x=x;P.z=z;cam.position.set(x,floorAt(x,z)+1.6,z)
    ms+=1000/60;zoneTick(1/60);optTick(1/60)
   }
  }
  assert.deepEqual(sample(),resources)
  global.gc();heap.push(process.memoryUsage().heapUsed)
 }
 console.log('SOAK nodes, geometries, materials, textures',resources,'heap MiB',heap.map(n=>(n/1048576).toFixed(2)))
 assert(heap.at(-1)-heap[1]<4*1048576)
}
