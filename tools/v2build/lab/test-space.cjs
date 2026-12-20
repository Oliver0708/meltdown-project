// CPU 공간 회귀 검사. @napi-rs/canvas 필요. 진행 조건은 개별로 해제하고 조준 위치를 검사한다.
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
const test=`yaw=0;pitch=0;buildNav();zoneInit();eastTick(1,.016);bTick(1,.016);r13Tick(1,.016);
state='play';scene.updateMatrixWorld(true);
const list=[...items,...PIECES,...NOTES,lockItem,consoleItem,...EAST.items,...WING.hides,...BX.acts,bLock];
for(const g of Object.values(ZN.g))g.visible=true;
assert(sightBins.size);
const missed=[];
for(const it of list){
 const {x,y,z}=it.pos,off=it.off;
 it.off=null;
 let n=0;
 for(let k=0;k<40;k++)for(const r of [.48,.78,1.12,1.5,1.96,2.35]){
  const u=x+Math.sin(k*Math.PI/20)*r,v=z+Math.cos(k*Math.PI/20)*r;
  if([-.32,.32].some(dx=>[-.32,.32].some(dz=>solidP(u+dx,v+dz)))||OB.some(o=>u>o[0]-.32&&u<o[2]+.32&&v>o[1]-.32&&v<o[3]+.32))continue;
  for(const h of [1.6,.98]){
   cam.position.set(u,floorAt(u,v)+h,v);
   yaw=Math.atan2(u-x,v-z);pitch=Math.atan2(y-cam.position.y,r);
   if(findTarget()===it)n++
  }
 }
 it.off=off;
 if(!n)missed.push(it.id||it.name);
 if(it.id==='B'||it.id==='E')console.log(it.id,n)
}
console.log('targets',list.length,'missed',missed);
assert.equal(R13.pB.position.y,.788);
assert.equal(R13.pE.position.y,.795);
assert.equal(BX.cctvM.position.y,.933);
assert.equal(BX.sheet.position.y,.973);
assert(!BX.acts.find(a=>a.id==='Q3').ol.sources.has(BX.sDoor));
cam.position.set(4.6,1.6,16.4);
assert(!inSight({pos:new T.Vector3(4.6,.78,16.4)}));
assert(inSight(items.find(it=>it.id==='B')));
cam.position.set(82.5,1,58.4);
assert(!inSight({pos:new T.Vector3(82.5,1,59.2)}));
EAST.E5.drain=5;
eastTick(5,.016);
assert(OB.includes(EAST.dOB)&&EAST.sluices[0].visible);
r13Drop(82.5,1.354,61,.6,1.5,EAST.wd);
const ripple=R13.rings.find(r=>r.surface===EAST.wd);
for(const elapsed of [.5,11,12,12.5,16,22]){
 eastTick(5+elapsed,.016);r13Tick(5+elapsed,.016);
 assert.equal(OB.includes(EAST.dOB),elapsed<12.5);
 assert.equal(EAST.sluices[0].visible,elapsed<12.5);
 if(elapsed>=12)assert.equal(EAST.wd.position.y,EAST.w5.position.y);
 assert.equal(ripple.m.position.y,EAST.wd.position.y+.004);
 assert.equal(wadeAt(82.5,61),EAST.wd.position.y>=.12)
}
assert(inSight({pos:new T.Vector3(82.5,1,59.2)}));
RG.cur='b3';RG.load=0;P.x=133;P.z=87.55;
for(const L of BX.lk)L.open=.001;
for(let i=0;i<40;i++)tickLockers(.04);
assert(BX.lk[8].open<1&&!BX.key);
P.z=89.5;
for(let i=0;i<11;i++)tickLockers(.04);
for(const L of BX.lk){
 assert.equal(L.open,1);
 assert(lockerBlocked(L.hinge+.96*Math.cos(1.75),86.83+.96*Math.sin(1.75)))
}
assert(!lockerBlocked(P.x,P.z));
assert(!BX.key&&BX.lk[8].key.visible);
for(let i=0;i<31;i++)tickLockers(.04);
assert(BX.key&&!BX.lk[8].key.visible);
assert.deepEqual(missed,[]);
console.log('PASS spatial checks');`
new Function('assert',...Object.keys(context),js.replace('yaw=0;pitch=0;tick();intro();',test))(assert,...Object.values(context))
