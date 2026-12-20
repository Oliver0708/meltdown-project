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
const events={}
const context={document,window,innerWidth:1024,innerHeight:768,matchMedia:()=>({matches:touch}),addEventListener:(k,fn)=>events[k]=fn,devicePixelRatio:2,navigator:{userAgent:'node'},requestAnimationFrame:noop,setTimeout:noop,location:{search:''},performance:{now:()=>ms}}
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
 if(it===BX.pickup)continue; // 문을 연 뒤 실제 획득 조건에서 별도 검사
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
assert.deepEqual(missed,[]);
function travel(id,expected){
 const act=BX.acts.find(a=>a.id===id);
 assert(!act.off?.());act.fn();loadTick(now()+.3);loadTick(now()+1.2);loadTick(now()+1.8);
 assert.equal(RG.cur,expected);
 assert.deepEqual(ev.cp,[P.x,P.z,yaw]);
 assert.equal(REGOF(ev.cp[0],ev.cp[1]),expected)
}
ev.e5=ev.e5b=ev.e6=1;EAST.E6.solved=1;msAdvance(30000);
function walkUnder(zone,x,z,end){
 regSet(zone,true);yaw=0;pitch=0;P.x=x;P.z=z;cam.position.set(x,1.6,z);
 if(touch){
  joy.id=1;joy.cx=joy.cy=0;
  const drag=()=>events.touchmove({changedTouches:[{identifier:1,clientX:0,clientY:55}]});
  drag();assert(joy.run);$('cb').onclick();drag();assert(!joy.run)
 }else{setCrouch(true);key.KeyS=true}
 for(let i=0;i<600&&P.z<end;i++){msAdvance(20);tick()}
 assert(P.z>=end&&crouch,'pass low tunnel '+zone+' '+P.z);
 relKeys();setCrouch(false)
}
walkUnder('e5',82.5,58.2,68.3);
for(let j=0;j<12&&RG.load;j++){msAdvance(300);zoneTick(.02)}
assert(!RG.load);assert(!OB.includes(EAST.d6OB));
travel('Q1','b2');bLock.done=true;BX.sd=1;
travel('Q3','b3');travel('Q4','b2');travel('Q2','e6');travel('Q1','b2');
walkUnder('b2',112.5,58.4,61);
torchOn=false;bTray(BX.tr[1]);assert.equal(BX.sheet.position.y,.991);
bTray(BX.tr[1]);assert(BX.sheet.position.equals(BX.sheetHome));
torchOn=true;bTray(BX.tr[1]);assert(BX.sheet.position.equals(BX.sheetHome));
torchOn=false;for(const n of [1,2,0])bTray(BX.tr[n]);
assert(BX.dev&&!BX.sheet.visible&&BX.cctvM.visible);
travel('Q3','b3');P.x=133;P.z=87.55;
assert(BX.pickup.off());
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
for(const L of BX.lk){
 assert(!free(L.hinge-.16,87.76));
 assert(crossesLocker(L.hinge-.6,87.76,L.hinge+.45,87.76))
}
const path8=fpath(131.5,87.6,133,87.6);
assert(path8.length>1&&path8.some(p=>p[1]>88.4));
let prev8=[131.5,87.6];
for(const point of path8){
 assert(!crossesLocker(...prev8,...point));
 prev8=point
}
P.z=94.6;cam.position.set(P.x,1.6,P.z);yaw=0;pitch=0;
for(let i=0;i<60;i++)tickLockers(.04);
BX.pickup.fn(BX.pickup);assert(!BX.key);
P.z=88.12;cam.position.set(P.x,1.6,P.z);yaw=Math.PI;
BX.pickup.fn(BX.pickup);assert(!BX.key);
yaw=0;pitch=-.1;target=findTarget();
assert.equal(target?.id,'LK9');interact();
assert(BX.key&&!BX.lk[8].key.visible);
P.x=140;P.z=113;BX.elT=now()-4.51;bTick(now(),.02);bElev();
assert(BX.elev&&BX.eo<.02&&!RG.warp);
for(let i=0;i<41;i++)bTick(now(),.04);
bElev();assert(BX.eo<1&&!RG.warp);
bTick(now(),.04);assert.equal(BX.eo,1);travel('E1','e6');
assert(BX.done);
eastTick(now(),.02);assert(OB.includes(EAST.d7OB));
for(let i=0;i<55;i++)eastTick(now(),.02);
assert(!OB.includes(EAST.d7OB));
console.log('PASS',list.length,'targets, crouch, checkpoint, darkroom, route, manual pickup, elevator');`
new Function('msAdvance','events','assert',...Object.keys(context),js.replace('yaw=0;pitch=0;tick();intro();',test))(n=>{ms+=n},events,assert,...Object.values(context))
