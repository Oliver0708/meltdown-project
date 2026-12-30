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
const test=`yaw=0;pitch=0;buildNav();zoneInit();eastTick(1,.016);bTick(1,.016);r13Tick(1,.016);
state='play';scene.updateMatrixWorld(true);
if(layoutSeed3){
 assert.equal(layout3.opened.length,6);
 for(const [r,c] of layout3.opened){assert(!solid(c*S,r*S),'open '+[r,c]);assert(free(c*S,r*S),'nav open '+[r,c])}
 for(const [r,c] of layout3.sealed){assert(solid(c*S,r*S));assert(!free(c*S,r*S))}
 for(let j=1;j<MAZE_T3.length;j++){const [r,c]=MAZE_T3[j-1],[a,b]=MAZE_T3[j];assert(fpath(c*S,r*S,b*S,a*S).length,'trail '+[r,c,a,b])}
 assert.equal(snapshot11('playing').layoutSeed,layoutSeed3);console.log('PASS actual seeded geometry, collision, enemy navigation and checkpoint',layoutSeed3,layout3.opened,layout3.sealed)
}
// The new effects must not change collision, survive a blackout or create a second renderer.
{
 const prevG=gfx,prevTorch=torchOn,prevLv=torchLv,prevZone=RG.cur;
 assert.equal(EAST.rings.length,3);
 for(const ring of EAST.rings)assert.equal(ring.children[0].count,13)
 assert.equal(EAST.coreShell.emissiveMap.repeat.x,13);
 assert.equal(Object.keys(air14.profiles).length,8);
 gfx=graphicsPrefs(quality.high);torchOn=true;torchLv=1;
 for(const zone of Object.keys(air14.profiles)){
  RG.cur=zone;air14.update(1,10);
  assert(Math.abs(scene.fog.density-air14.profiles[zone][2])<.000001);
  assert(ceiling14.color.distanceTo?ceiling14.color.distanceTo(air14.profiles[zone][0])<.01:Math.abs(ceiling14.color.r-air14.profiles[zone][0].r)<.001);
 }
 const noForeground=()=>assert(!cam.children.some(o=>o.isPoints||o.isSprite));
 noForeground();
 torchOn=false;air14.update(1,.02);noForeground();
 torchOn=true;gfx=graphicsPrefs(quality.low);air14.update(1,.02);noForeground();
 gfx=graphicsPrefs(quality.high);RG.cur=prevZone;
 const [x,y,z]=R13.pud.find(q=>Math.hypot(q[0]-P.x,q[2]-P.z)<11)||R13.pud[0]
 const pos=[P.x,P.z];P.x=x;P.z=z;
 drop14.start(x,y,z,.3,1);drop14.tick(.3);
 assert(drop14.m.visible&&drop14.m.position.y>y);
 drop14.tick(.38);assert(!drop14.m.visible);
 assert(R13.rings.some(r=>r.u===0&&r.m.position.y===y))
 P.x=pos[0];P.z=pos[1];gfx=prevG;torchOn=prevTorch;torchLv=prevLv
 console.log('PASS core sectors, zone fog, torch cut-off and drop contact')
}

assert.equal(FIELD3.length,10);
// The two new mouths belong to the entrance wing only, and create a
// physically navigable loop north of the original B2. All anchors use the
// actual quarter-metre collision grid, not a schematic cell layout.
{
 const start=[44*S,20*S],finish=[46*S,20*S],a=gj(start[1])*GW+gi(start[0]),end=gj(finish[1])*GW+gi(finish[0]);
 assert(free(...start)&&free(...finish));assert.equal(MAP[20][45],'#','original group-photo wall stays closed');
 const queue=[a],seen=new Set(queue);let j=0;
 while(j<queue.length&&!seen.has(end)){
  const k=queue[j++],x=k%GW,z=Math.floor(k/GW);
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const i=x+dx,l=z+dz,n=l*GW+i;if(seen.has(n)||NAV[n])continue;
   const [wx,wz]=cellXZ(n);if(wx<108.8||wx>133.9||wz<33.8||wz>50.18)continue;
   seen.add(n);queue.push(n)
  }
 }
 assert(seen.has(end)&&seen.size>180,'real annex loop without going through the old room');
 for(const [r,c] of ANNEX47.way){assert(free(c*S,r*S),'patrol anchor free');const path=fpath(111.2,55,c*S,r*S);assert(path.length,'enemy can navigate annex')}
 const obs=FIELD3.find(o=>o.id==='FD9');assert(obs&&obs.zone==='b2'&&obs.pos.z<50&&obs.pos.x>108.75);
 assert.equal(clueAll().length,40);
 console.log('PASS new optional annex with two independent entrances',seen.size,'real nav cells, old photo wall, free patrol and 40 main records');
}

// Actual geometry and navigation of the industrial pressure hall: low
// vestibules, tall roof, two exits on the same side of the lift hazard.
{
 const a=[112.5,115],b=[125,115],hub=[125,127.5];assert(HALL52.height===14.4&&cellFC(47,45)[1]===H&&cellFC(51,50)[1]===HALL52.height);
 assert(REGOF(...hub)==='b3'&&floorAt(...hub)===0&&free(...hub));
 assert(free(...a)&&free(...b)&&fpath(...a,...hub).length&&fpath(...b,...hub).length);
 const start=gj(a[1])*GW+gi(a[0]),finish=gj(b[1])*GW+gi(b[0]),q=[start],seen=new Set(q);
 for(let j=0;j<q.length&&!seen.has(finish);j++){
  const k=q[j],gx=k%GW,gz=Math.floor(k/GW);
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const n=(gz+dz)*GW+gx+dx;if(seen.has(n)||NAV[n])continue;
   const [x,z]=cellXZ(n);if(!hall52Region(x,z)||z<114.1)continue;seen.add(n);q.push(n)
  }
 }
 assert(seen.has(finish)&&seen.size>1000,'large real floor loop independent of the original corridor');
 for(const [r,c] of HALL52.way){assert(free(c*S,r*S),[r,c]);assert(fpath(...a,c*S,r*S).length)}
 assert(!free(118,129.6)&&!free(133,130.1),'real bulky machine footprints cannot be walked through');
 // CPU triangle coverage for horizontal surfaces at this exact x/z. The
 // bundled graphics library has no Raycaster; scan actual vertex buffers.
 scene.updateMatrixWorld(true);regSet('b3',true);const hits=[],v=[new T.Vector3(),new T.Vector3(),new T.Vector3()];
 ZN.g.b3.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||!o.geometry)return;
  const g=o.geometry,attr=g.attributes.position,ix=g.index,count=ix?ix.count:attr.count;
  for(let i=0;i<count;i+=3){
   for(let k=0;k<3;k++){const j=ix?ix.getX(i+k):i+k;v[k].fromBufferAttribute(attr,j).applyMatrix4(o.matrixWorld)}
   const [a,b,c]=v;if(Math.max(Math.abs(a.y-b.y),Math.abs(a.y-c.y))>.001||a.y<2.75||a.y>15)continue;
   const qx=125,qz=126.5,cross=(p,q)=>(q.x-p.x)*(qz-p.z)-(q.z-p.z)*(qx-p.x);
   const u=cross(a,b),w=cross(b,c),h=cross(c,a);
   if((u>=-1e-5&&w>=-1e-5&&h>=-1e-5||u<=1e-5&&w<=1e-5&&h<=1e-5)&&Math.abs((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x))>.0001)hits.push(a.y)
  }
 });
 hits.sort((a,b)=>a-b);assert(hits.length&&hits[0]>9&&hits.some(y=>Math.abs(y-HALL52.height)<.01),hits.slice(0,4));
 assert(HALL52.batches.length<16&&HALL52.batches.some(q=>q.im.count>20));
 const obs=FIELD3.find(o=>o.id==='FD10');assert(obs&&obs.zone==='b3'&&hall52Region(obs.pos.x,obs.pos.z));
 assert(clueAll().length===40);
 console.log('PASS real 14.4m hall roof, machine collision, two exit loop, optional story',hits[0].toFixed(2),seen.size,HALL52.batches.length)
}
const list=[...items,...PIECES,...NOTES,lockItem,consoleItem,...EAST.items,...WING.hides,...BX.acts,bLock,...FIELD3];
for(const g of Object.values(ZN.g))g.visible=true;
assert(sightBins.size);
const savedPlayer=[P.x,P.z,yaw,pitch];
const missed=[];
for(const it of list){
 if(it===BX.pickup)continue; // 문을 연 뒤 실제 획득 조건에서 별도 검사
 const {x,y,z}=it.pos,off=it.off;
 if(!it.hide)it.off=null;
 let n=0;
 for(let k=0;k<40;k++)for(const r of [.48,.78,1.12,1.5,1.96,2.35]){
  const u=x+Math.sin(k*Math.PI/20)*r,v=z+Math.cos(k*Math.PI/20)*r;
  if([-.32,.32].some(dx=>[-.32,.32].some(dz=>solidP(u+dx,v+dz)))||OB.some(o=>u>o[0]-.32&&u<o[2]+.32&&v>o[1]-.32&&v<o[3]+.32))continue;
  for(const h of [1.6,.98]){
   P.x=u;P.z=v;cam.position.set(u,floorAt(u,v)+h,v);
   yaw=Math.atan2(u-x,v-z);pitch=Math.atan2(y-cam.position.y,r);
   if(findTarget()===it)n++
  }
 }
 it.off=off;
 if(!n)missed.push(it.id||it.name);
 if(it.id==='B'||it.id==='E')console.log(it.id,n)
}
[P.x,P.z,yaw,pitch]=savedPlayer;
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
 assert(!act.off?.());act.fn();loadTick(now()+.3);
 for(let i=0;i<27;i++){const t=now()+.3+i/30;renderZone(t);loadTick(t)}
 loadTick(now()+1.8);assert.equal(RG.load,0);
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
assert.equal(target?.id,'LK9');
yaw=Math.PI;useFocused();assert(!BX.key);
yaw=0;useFocused();
assert(BX.key&&!BX.lk[8].key.visible);
P.x=140;P.z=113;BX.elT=now()-4.51;bTick(now(),.02);bElev();
assert(BX.elev&&BX.eo<.02&&!RG.warp);
for(let i=0;i<41;i++)bTick(now(),.04);
bElev();assert(BX.eo<1&&!RG.warp);
bTick(now(),.04);assert.equal(BX.eo,1);travel('E1','e6');
assert(BX.done);
{const saveEnding=runEnding;let calls=0;runEnding=()=>{calls++};const console=EAST.items.find(o=>o.core);assert(console);assert(clueN()<clueAll().length);target=console;interactNow();assert.equal(calls,1);BX.done=0;target=console;interactNow();assert.equal(calls,1);assert(reading===CORE_NO);closeRead();BX.done=1;runEnding=saveEnding}
eastTick(now(),.02);assert(OB.includes(EAST.d7OB));
for(let i=0;i<55;i++)eastTick(now(),.02);
assert(!OB.includes(EAST.d7OB));
// Finale uses the live new rig and actual raised core platform, independent
// of the attack/hanging/slumping frame present before the console.
{
 const oldEnd=ended,oldAuto=auto;ended=true;auto=true;regSet('e7',true);
 let maxGap=0,minKnee=Infinity,minClaw=Infinity,initial=null,final=null;
 for(const heading of [0,Math.PI*.55,Math.PI,-Math.PI*.62]){
  eLegs[0][0].rotation.set(-1.2,.4,.7);eLegs[1][1].rotation.set(1.4,0,.4);
  ent.rotation.set(-.6,heading,.4);eArms[1][0].rotation.set(-1.4,.5,.5);eHead.rotation.set(-1,1,.8);
  const t=now()+1;endPoseStart50(78.2,109.6,heading,t);
  assert(ent.visible&&EN.st==='off'&&Math.abs(ent.rotation.x-.055)<.01);
  const check=()=>{ent.updateMatrixWorld(true);for(let i=0;i<2;i++){
   const b=operatorRig.boots[i],pt=b.localToWorld(new T.Vector3(0,-.131,.05)),f=ev.endPose50.feet[i],g=floorAt(pt.x,pt.z);
   maxGap=Math.max(maxGap,Math.abs(pt.y-g));assert(Math.abs(pt.y-g)<.13,[heading,i,pt.y,g]);
   const knee=eLegs[i][1].getWorldPosition(new T.Vector3());minKnee=Math.min(minKnee,knee.y-g);assert(knee.y>g+.04);
   assert(Math.hypot(pt.x-f.x,pt.z-f.z)<.16)
  }for(const c of operatorRig.claws){const point=c.o.localToWorld(new T.Vector3(0,c.j===2?-.115:-.105,0));minClaw=Math.min(minClaw,point.y-floorAt(point.x,point.z));assert(point.y-floorAt(point.x,point.z)>-.02)}};
  check();initial=ent.position.y;ev.slumpT=t+.3;
  for(let i=1;i<=24;i++){endPoseTick50(t+.3+i*.08);check()}
  final=ent.position.y;assert(initial-final>.35&&ent.rotation.x>.34&&eHead.rotation.x>.55);
 }
 console.log('PASS four ending headings, planted boots and controlled forward collapse',maxGap.toFixed(3),minKnee.toFixed(3),minClaw.toFixed(3));
 delete ev.endPose50;ev.slumpT=0;ended=oldEnd;auto=oldAuto;ent.visible=false;EN.st='off'
}
// 실제 문 앞에서만 들어가고 나오며 같은 좌표와 자세로 돌아간다.
const areas=new Set();
EN.st='off';torchOn=false;RG.load=0;
for(const h of WING.hides){
 const dx=h.dx||0,dz=h.dz??1;
 P.x=h.x+dx*1.4;P.z=h.z+dz*1.4;
 const area=REGOF(h.x,h.z);areas.add(area);regSet(area,true);
 if(h.refuge){
  assert(!OB.some(o=>P.x>o[0]-.32&&P.x<o[2]+.32&&P.z>o[1]-.32&&P.z<o[3]+.32),'blocked '+[P.x,P.z]);
  assert(free(P.x,P.z),'nav '+[P.x,P.z])
 }
 cam.position.set(P.x,floorAt(P.x,P.z)+1.6,P.z);
 yaw=Math.atan2(dx,dz);pitch=Math.atan2(h.pos.y-cam.position.y,1.4-(h.refuge ? .49 : .35));
 target=findTarget();assert(target===h,'target '+[h.x,h.z,target?.name]);
 const start=[P.x,P.z];const wasCrouch=crouch;eyeH=EYE-(crouch?.62:0);interact();assert(hidden===h&&!hideSeen&&HIDE41);
 assert.deepEqual([P.x,P.z],start);assert(findTarget()===null);
 msAdvance(40);tick();assert(HIDE41&&HIDE41.t>0&&HIDE41.t<.2);assert(findTarget()===null);
 const initial=HIDE41.dur;let minEye=eyeH,maxDoor=0;
 for(let i=0;i<Math.ceil(initial*60)+2;i++){
  if(!HIDE41)break;const prior=HIDE41.t;
  hideTick41(1/60);
  if(HIDE41){minEye=Math.min(minEye,HIDE41.eye);maxDoor=Math.max(maxDoor,HIDE41.open);
   assert(HIDE41.t>prior&&findTarget()===null);
   const d=(P.x-h.x)*dx+(P.z-h.z)*dz;
   if(h.desk&&d<.44)assert(HIDE41.eye<.72,'duck before crossing apron');
   target=h;interact();assert(hidden===h&&HIDE41&&!HIDE41.out,'repeat input ignored')
  }
 }
 assert(!HIDE41&&hidden===h);assert.deepEqual([P.x,P.z],[h.x,h.z]);
 msAdvance(20);tick();assert(findTarget()===h);assert.equal(grain.uniforms.uGain.value,0);
 if(h.desk)assert(eyeH<.7&&minEye<.62);
 if(h.door)assert(!h.door.visible&&maxDoor>.95&&LOCKER37.inside);
 target=findTarget();interact();assert(HIDE41?.out&&hidden===h);
 msAdvance(40);tick();assert(HIDE41?.out&&HIDE41.t>0);
 let exitDoor=0;for(let i=0;i<100&&HIDE41;i++){hideTick41(1/60);if(HIDE41)exitDoor=Math.max(exitDoor,HIDE41.open)}
 assert(!HIDE41&&!hidden);assert.deepEqual([P.x,P.z],start);assert.equal(crouch,wasCrouch);
 if(h.door)assert(h.door.visible&&exitDoor>.95&&!LOCKER37.inside&&Math.abs(h.door.rotation.y-(h.dr??0))<1e-6)

}
assert.equal(areas.size,7);
const spot=WING.hides.find(h=>h.desk);
P.x=spot.x;P.z=spot.z+1.4;EN.x=P.x;EN.z=P.z+1;EN.st='chase';
enterHide(spot);assert(hidden===spot&&hideSeen);hideTick41(.3);leaveHide(true);assert(!HIDE41&&!hidden&&!LOCKER37.inside);EN.st='off';
// Both real crawl passages, both entry directions. Test the proper updateEntity
// path (not a separate cinematic demo), root safety, one hit, dust, search.
for(let j=0;j<LOW43.length;j++)for(const dir of [1,-1]){
 const q=LOW43[j],x=(q.a+q.b)/2,edge=dir>0?q.n:q.s;
 const player={x,z:edge+dir*.68,crouch:true,hidden:null};
 let en=null,plan=null;
 for(const dist of [3.3,2.8,2.3,1.8,1.4])for(const side of [0,.4,-.4]){
  const a={x:x+side,z:edge-dir*dist,ry:dir>0?0:Math.PI,st:'chase',lv:2,lvMin:2,cool:0,keyGrace:0};
  const b=crawlPlan43(player,a,los(a.x,a.z,player.x,player.z),free,clearSeg,crossesLocker);
  if(b&&!en){en=a;plan=b}
 }
 assert(plan,'real entry accessible '+j+':'+dir);
 assert.equal(crawlPlan43({...player,crouch:false},en,true,free,clearSeg,crossesLocker),null);
 assert.equal(crawlPlan43(player,en,false,free,clearSeg,crossesLocker),null);
 assert.equal(crawlPlan43(player,{...en,st:'patrol'},true,free,clearSeg,crossesLocker),null);
 P.x=player.x;P.z=player.z;crouch=true;crouchK=1;eyeH=EYE-.62;cam.position.set(P.x,eyeH,P.z);yaw=dir>0?0:Math.PI;pitch=0;
 regSet(j===0?'e5':'b2',true);RG.load=0;operatorRig.feet31=null;
 Object.assign(EN,en,{path:[],lost:0,ep:0,stum:0,voiceT:99999,stumNext:99999,repath:0,alarmT:0});ent.visible=true;ent.position.set(EN.x,0,EN.z);
 CRAWL43.after=-Infinity;CRAWL43.used=null;crawlClear43(true);const base=CRAWL43.serial;let didHit=false;let maxDust=0,leanMax=-Infinity,leanMin=Infinity;
 for(let frame=0;frame<150;frame++){
  msAdvance(1000/60);const a=[EN.x,EN.z];updateEntity(now(),1/60);crawlDustTick43(1/60);
  assert(!caught&&!lowAt(EN.x,EN.z),'root must remain outside low passage');
  if(CRAWL43.event?.phase==='hit'){
   didHit=true;assert(Math.hypot(EN.x-plan.x,EN.z-plan.z)<.09);assert.equal(CRAWL43.serial,base+1);
   maxDust=Math.max(maxDust,CRAWL43.dust.filter(p=>p.o.visible).length);
   leanMax=Math.max(leanMax,ent.rotation.x);leanMin=Math.min(leanMin,ent.rotation.x);
   ent.updateMatrixWorld(true);const head=eHead.getWorldPosition(new T.Vector3());assert(dir*(head.z-plan.bar)<.19,'head should not penetrate the beam deeply')
  }
  assert(Math.hypot(EN.x-a[0],EN.z-a[1])<.11,'no teleport or clipping');
  if(didHit&&!CRAWL43.event)break
 }
 assert(didHit&&maxDust>3&&!CRAWL43.event&&EN.st==='search');assert(leanMax-leanMin>.19,'impact and recoil use the real actor rig');
 assert.equal(CRAWL43.serial,base+1);assert(CRAWL43.dust.length<16);
 // Repeated entry to same passage cannot repeatedly trigger a slam.
 EN.st='chase';crawlTry43(now(),true);assert(!CRAWL43.event);
 console.log('PASS real low entrance charge, impact, dust and recovery',j,dir,maxDust)
}
// A real wall on a navigable corridor. No scripted collision without an
// actual blocked forward ray, recent lost sight and high pursue speed.
let wallCase=null;
outer44:for(let r=2;r<ROWS-2;r++)for(let c=2;c<COLS-2;c++){
 if(MAP[r][c]!=='#')continue;
 for(const [dc,dr] of [[1,0],[-1,0],[0,1],[0,-1]]){
  if(MAP[r-dr][c-dc]!=='.'||MAP[r+dr][c+dc]!=='.')continue;
  const a={x:c*S-dc*2.62,z:r*S-dr*2.62,ry:Math.atan2(dc,dr),st:'chase',lv:2,lvMin:2,cool:0,keyGrace:0};
  const p={x:(c+dc)*S,z:(r+dr)*S,hidden:null};
  if(los(a.x,a.z,p.x,p.z))continue;
  const q=wallPlan44(p,a,cellAt,free,clearSeg,crossesLocker,lowAt);
  if(q){wallCase={a,p,q};break outer44}
 }
}
assert(wallCase,'real corridor wall');
{
 const {a,p,q}=wallCase;assert.equal(q.material,'concrete');
 assert.equal(wallPlan44(p,{...a,st:'patrol'},cellAt,free,clearSeg,crossesLocker,lowAt),null);
 assert.equal(wallPlan44(p,a,()=>'.',free,clearSeg,crossesLocker,lowAt),null);
 P.x=p.x;P.z=p.z;crouch=false;cam.position.set(P.x,EYE,P.z);RG.load=0;regSet(REGOF(P.x,P.z),true);operatorRig.feet31=null;
 Object.assign(EN,a,{path:[],lost:0,ep:0,stum:0,voiceT:99999,stumNext:99999,repath:0,alarmT:0});ent.visible=true;ent.position.set(a.x,0,a.z);
 crawlClear43(true);CRAWL43.after=-Infinity;CRAWL43.lastSight=-Infinity;operatorRig.speed=3.05;
 crawlTry43(now(),false);assert(!CRAWL43.event,'no stale visual contact');
 CRAWL43.lastSight=now();const base=CRAWL43.serial;let got=false;
 for(let i=0;i<120;i++){
  msAdvance(1000/60);updateEntity(now(),1/60);assert(free(EN.x,EN.z)&&!solidP(EN.x,EN.z));
  if(CRAWL43.event?.phase==='hit'){got=true;assert.equal(CRAWL43.event.material,'concrete');assert(Math.hypot(EN.x-q.x,EN.z-q.z)<.085)}
  if(got&&!CRAWL43.event)break
 }
 assert(got&&!caught&&CRAWL43.serial===base+1&&EN.st==='search');
 console.log('PASS actual concrete wall momentum collision and search recovery')
}
// Measure the actual pursuit rig while 13 is running, before reach distance:
 // arms remain close in the actor's frame, not in a symmetric lateral spread.
let runCase=null;
outerRun44:for(let r=2;r<ROWS-2;r++)for(let c=2;c<COLS-2;c++){
 if(MAP[r][c]!=='.')continue;const x=c*S,z=r*S;
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const tx=x+dx*6,tz=z+dz*6;if(free(x,z)&&free(tx,tz)&&clearSeg(x,z,tx,tz)&&los(x,z,tx,tz)&&!lowAt(tx,tz)){
   runCase={x,z,tx,tz,ry:Math.atan2(dx,dz)};break outerRun44
  }
 }
}
assert(runCase);
{
 const {x,z,tx,tz,ry}=runCase;P.x=tx;P.z=tz;crouch=false;torchOn=true;torchLv=1;RG.load=0;regSet(REGOF(x,z),true);cam.position.set(tx,EYE,tz);yaw=ry+Math.PI;
 crawlClear43(true);CRAWL43.after=now()+20;operatorRig.feet31=null;
 Object.assign(operatorRig,{speed:0,stride:0,grab:0,follow:0,coil:0,clench:0,bank:0,drive:0,cry:roarPose28('none',9)});
 Object.assign(EN,{x,z,ry,st:'chase',lv:2,lvMin:2,path:[[tx,tz]],lost:0,ep:0,stum:0,cool:0,voiceT:99999,stumNext:99999,repath:.3,alarmT:0,keyGrace:0,roarKind:'none',roarAt:-999});ent.position.set(x,0,z);ent.visible=true;
 let handMax=0,frontMin=Infinity,frontMax=-Infinity,n=0,quadN=0,uprightN=0,ground=0;
 quadReset60();
 for(let i=0;i<40;i++){msAdvance(1000/60);updateEntity(now(),1/60);if(i<7)continue;
  assert(!caught&&EN.st==='chase'&&operatorRig.speed>1.5&&!CRAWL43.event);
  ent.updateMatrixWorld(true);
  for(let j=0;j<2;j++){const p=quadTip60(j,new T.Vector3()),dx=p.x-EN.x,dz=p.z-EN.z,side=dx*Math.cos(EN.ry)-dz*Math.sin(EN.ry),along=dx*Math.sin(EN.ry)+dz*Math.cos(EN.ry);handMax=Math.max(handMax,Math.abs(side));if(j){frontMin=Math.min(frontMin,along);frontMax=Math.max(frontMax,along)}}
  if(operatorRig.quad60>.85){quadN++;assert(ent.rotation.x>.85);ground=Math.max(ground,operatorRig.quadGround60)}
  if(operatorRig.quad60<.15)uprightN++;
  n++
 }
 assert(n>10&&handMax<.85,[handMax,quadN,uprightN]);assert(quadN>2&&uprightN>2&&ground>0,'actual chase folds then rises at reach distance');assert(frontMax-frontMin>.06,'right arm fore-aft motion');
 console.log('PASS compact actual quadruped pursuit and rise to grab',handMax.toFixed(3),quadN,uprightN,(frontMax-frontMin).toFixed(3))
}
// Repeated teasing at one physically reachable low mouth, not ordinary
// passage traversal. Four actual entries are checked without using an
// invented geometry or granting pursuit access through the barrier.
for(let i=0;i<LOW43.length;i++)for(const dir of [1,-1]){
 const q=LOW43[i],edge=dir>0?q.n:q.s,x=(q.a+q.b)/2;
 const p={x,z:edge+dir*.34,crouch:true,hidden:null},before={x,z:edge-dir*.55};
 const e={x,z:edge-dir*.75,st:'chase',lv:2,cool:0,keyGrace:0};
 const counts=new Map();
 assert(baitNear46(p,e,q,dir,edge,true),'near actual entry');
 const pull=baitPullPlan46(p,e,q,dir,edge);assert(pull,'actual pull path');
 const origX=EN.x,origZ=EN.z;EN.x=e.x;EN.z=e.z;const toss=baitThrowPlan46({...pull,dir});EN.x=origX;EN.z=origZ;
 assert(toss.length>1.4&&!lowAt(toss.x,toss.z)&&free(toss.x,toss.z),[i,dir,toss]);
 console.log('PASS clear throw route at entrance',i,dir,toss.length.toFixed(2));
 assert.equal(baitObserve46(0,p,{...e,st:'patrol'},before,true,counts),null);
 assert.equal(baitObserve46(0,p,e,before,false,counts),null);
 assert.equal(baitObserve46(0,{...p,crouch:false},e,before,true,counts),null);
 assert.equal(baitObserve46(0,p,e,before,true,counts).count,1);
 assert.equal(baitObserve46(.1,p,e,before,true,counts),null,'micro spam not counted');
 assert.equal(baitObserve46(1.5,p,e,before,true,counts).count,2);
 assert.equal(baitObserve46(3,p,e,before,true,counts).count,3);
 assert.equal(baitObserve46(42,p,e,before,true,counts).count,1,'old entries expire');
 assert(!baitNear46({...p,z:edge+dir*1.15},e,q,dir,edge,true));
}
{
 const q=LOW43[1],dir=1,edge=q.n,x=(q.a+q.b)/2;
 P.x=x;P.z=edge-.55;crouch=true;eyeH=EYE-.62;cam.position.set(P.x,eyeH,P.z);RG.load=0;regSet('b2',true);
 Object.assign(EN,{x,z:edge-.75,ry:0,st:'chase',lv:2,lvMin:2,cool:0,keyGrace:0,path:[],ep:0,stum:0,lost:0,alarmT:0,voiceT:99999,stumNext:99999});
 ent.visible=true;ent.position.set(EN.x,0,EN.z);crawlClear43(true);CRAWL43.after=now()+90;baitReset46(true);
 const entry=()=>{P.z=edge-.55;msAdvance(1000);baitTick46(now(),.016,true);P.z=edge+.34;msAdvance(150);baitTick46(now(),.016,true)};
 entry();assert(!BAIT46.warn&&!BAIT46.pull);entry();assert(!BAIT46.warn&&!BAIT46.pull);
 entry();assert(BAIT46.warn&&!BAIT46.pull);baitPose46();
 P.z=edge+1.13;baitTick46(now(),.1,true);assert(!BAIT46.warn&&!BAIT46.pull&&!caught,'retreat deeper cancels telegraph');
 msAdvance(3400);entry();assert(BAIT46.warn);
 const serial=BAIT46.serial;
 for(let j=0;j<12&&!BAIT46.pull;j++){msAdvance(50);baitTick46(now(),.05,true);baitPose46()}
 assert(BAIT46.pull&&BAIT46.serial===serial+1&&!caught);
 const p0=P.z;let delta=0;
 for(let j=0;j<20&&!BAIT46.fall;j++){msAdvance(50);const prior=P.z;baitPlayerTick46(now(),.05);baitPose46();delta+=Math.abs(P.z-prior);assert(!solidP(P.x,P.z))}
 assert(!caught&&BAIT46.mercyUsed&&BAIT46.fall&&!lowAt(P.x,P.z)&&P.z<p0-.7&&delta>.7&&!lowAt(EN.x,EN.z));
 const f0={x:P.x,z:P.z};let roared=false,landed=false,hi=0,lo=Infinity,bank=0,airDist=0,travel=0;
 for(let j=0;j<30&&BAIT46.fall;j++){msAdvance(50);const before={x:P.x,z:P.z};baitPlayerTick46(now(),.05);travel+=Math.hypot(P.x-before.x,P.z-before.z);
  const f=BAIT46.fall;if(f){if(f.roared)roared=true;if(f.landed)landed=true;hi=Math.max(hi,f.h);lo=Math.min(lo,f.h);bank=Math.max(bank,Math.abs(f.roll));if(f.age<=.36)airDist=Math.hypot(P.x-f0.x,P.z-f0.z)}
  assert(!solidP(P.x,P.z)&&!lowAt(P.x,P.z))
 }
 assert(landed&&hi>1.15&&lo<.39&&bank>.6&&travel>1.4&&airDist>travel*.65,[hi,lo,bank,travel,airDist]);
 console.log('PASS airborne throw, ground impact, skid and stagger',hi.toFixed(2),lo.toFixed(2),travel.toFixed(2));
 assert(roared&&!caught&&!BAIT46.fall&&EN.keyGrace>1&&EN.st==='chase'&&BAIT46.rageRushAt>now(),'one real chance and rage pursuit');
 // A second deliberate repeat in this life is fatal. No repeated mercy,
 // and an actual retry starts the next attempt with one chance again.
 msAdvance(6000);EN.keyGrace=0;EN.x=x;EN.z=edge-.75;P.x=x;crouch=true;eyeH=EYE-.62;
 entry();entry();entry();assert(BAIT46.warn);
 for(let j=0;j<12&&!BAIT46.pull;j++){msAdvance(50);baitTick46(now(),.05,true);baitPose46()}
 assert(BAIT46.pull);
 for(let j=0;j<20&&!caught;j++){msAdvance(50);baitPlayerTick46(now(),.05)}
 assert(caught&&!BAIT46.pull&&!BAIT46.fall&&!lowAt(P.x,P.z));
 $('retry').onclick();assert(!caught&&!BAIT46.pull&&!BAIT46.warn&&!BAIT46.mercyUsed&&BAIT46.counts.size===0);
 console.log('PASS repeated entry, deliberate retreat, one throw/rage escape, second capture and reset',delta.toFixed(2))
}
// Regression for the player's screenshots: 13 at the awkward side of a
// low entrance, no exact boundary crossing. It must align with a real
// standing anchor, wait, then leave to search rather than remain jammed.
for(let j=0;j<LOW43.length;j++)for(const dir of [1,-1]){
 const q=LOW43[j],edge=dir>0?q.n:q.s,mid=(q.a+q.b)/2;
 let a=null;
 for(const d of [.48,.65,.85,1.1])for(const side of [-.69,.69,0])if(free(mid+side,edge-dir*d)&&!a)a={x:mid+side,z:edge-dir*d};
 assert(a);
 P.x=mid;P.z=edge+dir*1.12;crouch=true;eyeH=EYE-.62;torchOn=false;torchLv=0;cam.position.set(P.x,eyeH,P.z);RG.load=0;regSet(j?'b2':'e5',true);
 Object.assign(EN,a,{ry:dir>0?0:Math.PI,st:'chase',lv:2,lvMin:2,cool:0,keyGrace:0,path:[],lost:0,ep:0,stum:0,voiceT:99999,stumNext:99999,repath:0,alarmT:0});
 ent.position.set(a.x,0,a.z);ent.visible=true;operatorRig.feet31=null;operatorRig.grab=0;operatorRig.follow=0;
 crawlClear43(true);baitReset46(true);mouthReset48(true);CRAWL43.after=now()+90;
 let held=false,departed=false,peakReach=0;
 for(let k=0;k<240;k++){
  msAdvance(1000/60);updateEntity(now(),1/60);assert(!caught&&!lowAt(EN.x,EN.z)&&free(EN.x,EN.z));
  if(MOUTH48.active?.holding){held=true;assert(Math.hypot(EN.x-MOUTH48.active.x,EN.z-MOUTH48.active.z)<.12);peakReach=Math.max(peakReach,operatorRig.grab)}
  if(MOUTH48.after>now()&&!MOUTH48.active){departed=true;break}
 }
 assert(held&&departed&&peakReach<.25&&!BAIT46.pull,'legitimate deep retreat: no phantom grab, no corner camping');
 console.log('PASS mouth alignment and deep retreat reroute',j,dir)
}
// Stationary teasing from the edge still counts, without pixel-perfect E/W
// alignment or an exact repeated crossing. Real actor aligns and pulls.
{
 const q=LOW43[1],edge=q.n,mid=(q.a+q.b)/2,side=-.72;
 P.x=mid+side;P.z=edge+.36;crouch=true;eyeH=EYE-.62;cam.position.set(P.x,eyeH,P.z);RG.load=0;regSet('b2',true);
 const a=[mid+.63,edge-.56];assert(free(...a));
 Object.assign(EN,{x:a[0],z:a[1],ry:0,st:'chase',lv:2,lvMin:2,cool:0,keyGrace:0,path:[],lost:0,ep:0,stum:0,voiceT:99999,stumNext:99999,repath:0,alarmT:0});
 ent.position.set(a[0],0,a[1]);ent.visible=true;operatorRig.feet31=null;operatorRig.grab=0;operatorRig.follow=0;
 crawlClear43(true);baitReset46(true);BAIT46.mercyUsed=false;mouthReset48(true);CRAWL43.after=now()+90;
 const before=now();let pulled=false;
 for(let k=0;k<360;k++){msAdvance(1000/60);updateEntity(now(),1/60);assert(!caught&&!lowAt(EN.x,EN.z));
  if(BAIT46.pull){pulled=true;assert(now()-before>2.3);break}
 }
 assert(pulled,'no pixel-perfect repeated crossings required for sustained deliberate baiting');
 assert(BAIT46.pull&&Math.hypot(BAIT46.pull.x-EN.x,BAIT46.pull.z-EN.z)<1.23);
 for(let i=0;i<20&&!BAIT46.fall;i++){msAdvance(50);baitPlayerTick46(now(),.05)}
 assert(BAIT46.fall&&!caught);baitReset46(true);mouthReset48(true);
 console.log('PASS lateral corner alignment, deliberate visible dwell, physically reachable pull')
}
{
 const r=runCase,dx=Math.sin(r.ry),dz=Math.cos(r.ry);P.x=r.x+dx*1.07;P.z=r.z+dz*1.07;crouch=false;eyeH=EYE;torchOn=true;torchLv=1;RG.load=0;regSet(REGOF(P.x,P.z),true);cam.position.set(P.x,EYE,P.z);yaw=r.ry+Math.PI;
 Object.assign(EN,{x:r.x,z:r.z,ry:r.ry,st:'chase',lv:2,lvMin:2,cool:0,keyGrace:0,path:[],ep:0,lost:0,alarmT:0});ent.position.set(r.x,0,r.z);
 assert(reachClear48(EN.x,EN.z,P.x,P.z));crawlClear43(true);mouthReset48(true);baitReset46(true);updateEntity(now(),1/60);
 assert(caught,'actual open-floor 1.07m attack range must capture instead of passing through camera');$('retry').onclick();assert(!caught);
 console.log('PASS ordinary visible contact captures at true physical reach')
}
crawlClear43(true);EN.st='off';crouch=false;crouchK=0;P.x=82.5;P.z=71;RG.load=0;
const exitButton=$('labx'),messages=[];
exitButton.blur=()=>{};window.parent={postMessage:m=>messages.push(m.md)};
window.confirm=msg=>{assert(msg.includes('체크포인트'));msAdvance(6000);return false};
const t0=now(),checkpoint=ev.cp;exitButton.onclick({stopPropagation:()=>{}});
assert.equal(messages.length,0);assert.equal(ev.cp,checkpoint);assert(Math.abs(now()-t0)<1e-5);
window.confirm=()=>true;exitButton.onclick({stopPropagation:()=>{}});
assert.deepEqual(messages,['lab-exit']);
console.log('PASS exit and hiding',areas.size,WING.hides.length);
console.log('PASS',list.length,'targets, crouch, checkpoint, darkroom, route, manual pickup, elevator');`
new Function('msAdvance','events','assert',...Object.keys(context),js.replace('yaw=0;pitch=0;tick();intro();',test))(n=>{ms+=n},events,assert,...Object.values(context))
