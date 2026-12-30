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
const test=`yaw=0;pitch=0;buildNav();zoneInit();state='play';regSet('e7',true);auto=true;ended=true;P.x=83.75;P.z=110.25;cam.position.set(P.x,2.4,P.z);
for(const [name,shot] of Object.entries(SHOTS56)){
 for(const [x,y,z] of [shot.a,shot.b]){
  assert(!solidP(x,z),name+' blocked '+[x,y,z]);assert.equal(REGOF(x,z),shot.region,name);assert(y>floorAt(x,z),name+' under floor');
 }
}
const prev=cam.position.clone(),before=Object.values(ZN.g).map(g=>g.visible),px=P.x,pz=P.z;
for(const k of [0,1,3,2]){
 cineBegin56(k);cineCue56(k===0?'core':k===1?'city':k===3?'exit':'empty',2);
 if(k===0){cineStage56('surge');cineCore56(now()+.7);assert(CINE56.sparks.o.visible);assert.equal(CINE56.sparks.n,touch?18:32)}
 if(k===1){cineStage56('cool');cineCore56(now()+.5)}
 assert(cineRender56(now()+1));assert(cam.position.equals(prev));assert.equal(P.x,px);assert.equal(P.z,pz);assert.equal(RG.cur,'e7');assert.deepEqual(Object.values(ZN.g).map(g=>g.visible),before);
 cineStop56();assert(!CINE56.active);
}
assert(CINE56.cards.children.length===2);assert(CINE56.feet.children.length>0);
console.log('PASS 10 camera shots, branch render, state restoration and cinematic props',touch?'touch':'PC');`;
new Function('msAdvance','events','assert',...Object.keys(context),js.replace('yaw=0;pitch=0;tick();intro();',test))(n=>{ms+=n},events,assert,...Object.values(context))
