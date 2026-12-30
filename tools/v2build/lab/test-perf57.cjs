// CPU 공간 회귀 검사. @napi-rs/canvas 필요. 진행 조건은 개별로 해제하고 조준 위치를 검사한다.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {createCanvas}=require('@napi-rs/canvas')
global.window={}
const seedArg=process.argv.find(x=>x.startsWith('--seed='))
if(seedArg)window.mdStorage={read:()=>({data:{layoutSeed:Number(seedArg.slice(7)),time:1,archive:[]}})}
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
const events={}
const context={document,window,removeEventListener:(k,fn)=>{if(events[k]===fn)delete events[k]},innerWidth:1024,innerHeight:768,matchMedia:()=>({matches:touch}),addEventListener:(k,fn)=>events[k]=fn,devicePixelRatio:2,navigator:{userAgent:'node'},requestAnimationFrame:noop,setTimeout:noop,location:{search:''},performance:{now:()=>ms}}
Object.assign(window,context)
const html=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8')
const js=html.split('<script src="../mdgl.js"></script>')[1].split('<script>')[1].split('</script>')[0]
const test=`yaw=0;pitch=0;buildNav();zoneInit();state='play';
const clock=globalThis.performance, stats=a=>{a.sort((x,y)=>x-y);return [a[Math.floor(a.length*.5)],a[Math.floor(a.length*.95)]].map(x=>x.toFixed(3))};
for(const k of Object.keys(ZN.g)){
 regSet(k,true);const es=entries11[k];P.x=es[0];P.z=es[1];cam.position.set(P.x,floorAt(P.x,P.z)+1.6,P.z);
 const measure=fn=>{for(let i=0;i<10;i++)fn();let x=[];for(let i=0;i<100;i++){let t=clock.now();fn();x.push(clock.now()-t)}return stats(x)};
 const base=measure(()=>scene.updateMatrixWorld());
 rendering57=true;const pruned=measure(()=>scene.updateMatrixWorld());rendering57=false;
 console.log(k,'matrix median/p95 ms',base,'→',pruned);
}
regSet('lab',true);const hiddenRoot=ZN.g.b3,visibleRoot=ZN.g.lab;
const leaf=hiddenRoot.children[0],px=leaf.position.x;
scene.updateMatrixWorld(true);const old=leaf.matrixWorld.elements[12];
leaf.position.x+=.137;rendering57=true;scene.updateMatrixWorld();rendering57=false;
assert.equal(leaf.matrixWorld.elements[12],old);
regSet('b3',true);rendering57=true;scene.updateMatrixWorld();rendering57=false;
assert(Math.abs(leaf.matrixWorld.elements[12]-old-.137)<1e-5);
leaf.position.x=px;scene.updateMatrixWorld(true);assert(Math.abs(leaf.matrixWorld.elements[12]-old)<1e-5);
regSet('lab',true);const batches=zoneBatchesFor57('lab'),refs=batches.flatMap(b=>b.children);
assert(batches.length>0&&batches.every(b=>b.children.length<=5));
assert(refs.every(o=>o.parent!==null&&o.parent!==batches.find(b=>b.children.includes(o))));
assert(refs.some(o=>o.isInstancedMesh));assert(G.labLightOpt57(true));assert(!G.labLightOpt57(false));assert(G.labLightOpt57(true));
R.compileAsync=()=>Promise.resolve();RG.want='lab';RG.fast51=false;RG.t0=now();assert(warmCompile57('lab'));
assert(compileKeyCheck());
function compileKeyCheck(){return zonePrograms57.get(zoneCompileKey57('lab'))===1}
coldBoot57();assert.equal(RG.load,2);assert(!staged.has('lab'));assert.equal(RG.progress51,0);
// Fake nonblocking GPU queries: the real code must not call QUERY_RESULT until available.
let avail=false,queries=0,reads=0,deletes=0;const ext={GPU_DISJOINT_EXT:7,TIME_ELAPSED_EXT:8};
const gl={RENDERER:9,QUERY_RESULT_AVAILABLE:10,QUERY_RESULT:11,getExtension:k=>k==='EXT_disjoint_timer_query_webgl2'?ext:null,getParameter:k=>k===7?false:'test renderer',createQuery:()=>({id:++queries}),beginQuery(){},endQuery(){},deleteQuery(){deletes++},getQueryParameter:(q,k)=>k===10?avail:(reads++,8e6)};
R.info={autoReset:true,render:{calls:15,triangles:300},memory:{textures:1,geometries:2},programs:[]};R.getContext=()=>gl;
setPerf55(true);gpuPerfStart57();gpuPerfStop57();gpuPerfStart57();gpuPerfStop57();assert.equal(reads,0);avail=true;gpuPerfStart57();gpuPerfStop57();assert.equal(reads,2);
assert(perfGpu57.every(x=>x===8));for(let i=0;i<48;i++)samplePerf(1/60,performance.now(),2);
assert(perfHUD.textContent.includes('p95 16.7 ms')&&perfHUD.textContent.includes('GPU 8.0 ms')&&perfHUD.textContent.includes('test renderer'));
setPerf55(false);assert.equal(deletes,queries);
console.log('PASS hidden scene transforms, visible re-entry, real warmup variants, cold boot, async GPU diagnostics');
`;
new Function('msAdvance','events','assert',...Object.keys(context),js.replace('yaw=0;pitch=0;tick();intro();',test))(n=>{ms+=n},events,assert,...Object.values(context))
