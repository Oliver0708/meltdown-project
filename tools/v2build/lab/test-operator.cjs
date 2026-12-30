// node tools/v2build/lab/test-operator.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
global.window={}
require('../../../mdgl.js')
const G=window.MDGL,T=G.THREE
const src=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8')
function part(a,b){
 const i=src.indexOf(a),j=src.indexOf(b,i+1)
 assert(i>=0&&j>i,a);return src.slice(i,j)+'\n'
}
function line(a){return part(a,'\n')}
const model=line('const RB=')+line('const add=(g,geo')+line('const lerp=(a,b,t)=>')+
 line('let seed=7;')+part('function mergeKids(g)','// 매달린 더미')+
 part('const E13={dots:','// 그것에게만')+part('const eSuit=M.suit.clone()', '// 머리: 헐렁한 후드')+
 part('const operatorRig=', 'function updateFakes()')
const motion='function pose(t,dt,moved,still,d,dx,dz,lo){'+part(' EN.ph+=moved*',' if(moved>0&&Math.floor(EN.ph/Math.PI)')+'}'
const setup=`
 const scene=new T.Scene(),M={plastic:new T.MeshStandardMaterial(),suit:new T.MeshStandardMaterial()};
 const DOORS=[],caught=false;
 function floorAt(x,z){return x<20?0:x>60?(Math.abs(z-51.25)<.13?.36:Math.abs(z-51.25)<.39?.18:0):(z-45)*.18}
`
const stub=`
 const metalTex=null,grimeTex=null,suitBump=null,suitRough=null,rubTex=null,rubBump=null,tapeTex=null;
 const ctex=()=>null,ftex=x=>x;
`
for(const fps of [15,30,60,120]){
 const {r,e,pose,ent,operatorRoar28,roarPose28}=vm.runInNewContext(setup+stub+model+motion+
  ';({r:operatorRig,e:EN,pose,ent,operatorRoar28,roarPose28})',{T,G,window,HQ:fps>30})
 assert.equal(r.boots.length,2);assert.equal(r.claws.length,15);assert.equal(r.links.length,9);assert(r.tag&&r.regulator)
 for(const b of r.boots)assert.equal(b.children.length,3)
 let t=0,high=0,min=Infinity
 const dt=1/fps
 for(const [mode,v] of [['patrol',1.1],['search',1.75],['chase',3.05],['stare',0]]){
  e.st=mode
  for(let i=0;i<fps*2;i++){
   t+=dt;pose(t,dt,v*dt,!v,8,0,8,true);ent.updateMatrixWorld(true)
   high=Math.max(high,r.snap)
   assert(Number.isFinite(r.tails.rotation.x))
   for(const {x,p,rest} of r.links){
    assert.equal(p.count,200)
    const off=p.count-8
    const point=new T.Vector3(p.getX(off),p.getY(off),p.getZ(off))
    const head=ent.children.find(c=>c.name==='head')
    point.applyMatrix4(head.matrix)
    assert(point.distanceTo(new T.Vector3(x,1.68,-.088))<.021)
    assert.equal(p.getX(0),rest[0])
   }
   let low=Infinity
   for(const b of r.boots){
    const point=new T.Vector3(0,-.138,0).applyMatrix4(b.matrixWorld)
    assert(Number.isFinite(point.y))
    low=Math.min(low,point.y);min=Math.min(min,point.y)
   }
   assert(low<.015,'both feet airborne '+low)
  }
 }
 assert(min>-.002,'sunken sole '+min)
 assert(r.stride<.001&&high>.4)
 assert(r.claws.every(q=>Number.isFinite(q.o.rotation.x)))
 for(const x of [40,72.5]){
  let buried=0,above=0
  e.st='patrol';e.ry=0;e.x=x;
  for(let i=0;i<fps*2;i++){
   e.z=(x===40?45:50.25)+i*dt;t+=dt;pose(t,dt,dt,false,8,0,8,true);ent.updateMatrixWorld(true)
   let lowest=10
   for(const b of r.boots){
    const p=new T.Vector3(0,-.138,0).applyMatrix4(b.matrixWorld);
    const h=p.y-(x===40?(p.z-45)*.18:(Math.abs(p.z-51.25)<.13?.36:Math.abs(p.z-51.25)<.39?.18:0))
    buried=Math.min(buried,h);lowest=Math.min(lowest,h)
   }
   above=Math.max(above,lowest)
  }
  assert(buried>-.002&&above<.03,'foot contact '+[fps,x,buried,above])
 }
 e.st='chase';e.x=e.z=0;e.rush=1.25;
 for(let i=0;i<fps/2;i++){t+=dt;pose(t,dt,0,false,8,0,8,true)}
 assert(r.wind>.95&&r.burst<.01);
 e.rush=.7;
 for(let i=0;i<fps/2;i++){t+=dt;pose(t,dt,3*dt,false,8,0,8,true);ent.updateMatrixWorld(true);assert(r.boots.some(b=>new T.Vector3(0,-.138,0).applyMatrix4(b.matrixWorld).y<.015))}
 assert(r.burst>.95&&r.wind<.03);
 e.rush=0;for(let i=0;i<fps;i++){t+=dt;pose(t,dt,0,false,8,0,8,true)}
 assert(r.burst<.01);assert(Number.isFinite(r.tag.rotation.x)&&Number.isFinite(r.regulator.rotation.x));
 const e0=roarPose28('spawn',.8),e1=roarPose28('see',.45);assert(e0.mouth>.7&&e1.mouth>.8);assert.equal(roarPose28('spawn',5.3).mouth,0);assert.equal(roarPose28('see',2.55).lean,0);
 assert(r.chest&&r.aperture&&r.shrouds.length===6&&r.shrouds.every(q=>q.o.parent));assert.equal(r.strands.length,12);
 let jaw=0,expansion=0,minClaw=Infinity,lowFeet=Infinity;
 e.st='patrol';assert(operatorRoar28('spawn',t));assert(!operatorRoar28('spawn',t+.1));
 for(let i=0;i<fps*6;i++){t+=dt;pose(t,dt,dt,false,8,0,8,true);ent.updateMatrixWorld(true);jaw=Math.min(jaw,r.jaw.rotation.x);expansion=Math.max(expansion,r.chest.scale.z);for(const q of r.claws){const p=new T.Vector3(0,q.j===2?-.115:-.105,0).applyMatrix4(q.o.matrixWorld);minClaw=Math.min(minClaw,p.y)}lowFeet=Math.min(lowFeet,...r.boots.map(b=>new T.Vector3(0,-.138,0).applyMatrix4(b.matrixWorld).y))}
 assert(jaw<-.55&&expansion>1.13&&lowFeet>-.002);
 assert(operatorRoar28('see',t));e.st='chase';
 for(let i=0;i<fps*3;i++){t+=dt;pose(t,dt,3*dt,false,8,0,8,true);ent.updateMatrixWorld(true);for(const q of r.claws){const p=new T.Vector3(0,q.j===2?-.115:-.105,0).applyMatrix4(q.o.matrixWorld);minClaw=Math.min(minClaw,p.y)}}
 assert(r.cry.mouth===0&&r.cry.lean===0);assert(minClaw>-.025,'claw penetration '+minClaw);
 // Attack must have anticipation, a unilateral reach, a follow-through
 // and a release; cannot remain in the reaching posture through a wall.
 let prime=0,second=0,coil=0,firstGrab=0,firstFollow=0;
 e.st='chase';e.x=e.z=0;e.ry=0;r.attackAt=null;r.grab=r.follow=0;
 for(let i=0;i<fps;i++){t+=dt;pose(t,dt,3*dt,false,2.2,.5,2.1,true);ent.updateMatrixWorld(true);
  prime=Math.max(prime,r.grab);second=Math.max(second,r.follow);coil=Math.max(coil,r.coil);
  if(!firstGrab&&r.grab>.45)firstGrab=t;if(!firstFollow&&r.follow>.45)firstFollow=t;
  assert(r.strands.every(q=>Number.isFinite(q.root.rotation.x)&&Number.isFinite(q.tip.rotation.z)));
 }
 assert(prime>.8&&second>.7&&coil>.45&&firstGrab<firstFollow,'staged attack '+[fps,prime,second,coil,firstGrab,firstFollow]);
 for(let i=0;i<fps/2;i++){t+=dt;pose(t,dt,dt,false,2.2,.5,2.1,false)}
 assert(r.grab<.01&&r.follow<.01,'reach crossed wall');
 for(let i=0;i<fps/2;i++){t+=dt;pose(t,dt,dt,false,1.15,0,1.15,true);ent.updateMatrixWorld(true)}
 assert(r.grab>.85&&r.follow>.3,'close attack');
 // Measure actual world-space planting during translation and a swept
 // corner, rather than just posing a stationary rig.
 r.feet31=null;r.footX=r.footZ=null;e.x=e.z=0;e.ry=0;e.ph=0;e.st='patrol';
 let previous=null,plantMax=0,plantN=0,corrections=0,rootMin=Infinity,rootMaxJump=0,prevY=null;
 for(let j=0;j<fps*7;j++){
  const elapsed=j/fps,v=elapsed<2.5?1.1:3.05;
  if(elapsed>=2.5)e.st='chase';
  e.ry=elapsed<4.5?0:Math.min(1.57,(elapsed-4.5)*1.57);
  e.x+=Math.sin(e.ry)*v*dt;e.z+=Math.cos(e.ry)*v*dt;t+=dt;
  pose(t,dt,v*dt,false,8,8*Math.sin(e.ry),8*Math.cos(e.ry),true);ent.updateMatrixWorld(true);
  corrections+=r.footSlides;rootMin=Math.min(rootMin,ent.position.y);if(prevY!==null)rootMaxJump=Math.max(rootMaxJump,Math.abs(ent.position.y-prevY));prevY=ent.position.y;
  const points=r.boots.map((b,i)=>({p:new T.Vector3(0,-.138,0).applyMatrix4(b.matrixWorld),air:r.feet31[i].air,pivot:r.feet31[i].pivot,correction:r.footSlides}));
  assert(points.every(q=>q.p.y>=-.003),'floor during real movement');
  assert(points.some(q=>q.p.y<.016),'planted contact during real movement');
  if(previous)for(let i=0;i<2;i++){const a=points[i],b=previous[i];if(!a.air&&!b.air&&!a.pivot&&!b.pivot&&!a.correction&&!b.correction){plantN++;plantMax=Math.max(plantMax,Math.hypot(a.p.x-b.p.x,a.p.z-b.p.z))}}
  previous=points;
 }
 assert(plantN>fps*3&&plantMax<.012,'world anchored stance '+[fps,plantN,plantMax]);
 assert(rootMin>-.47&&rootMaxJump<.28,'bounded body weight '+[fps,rootMin,rootMaxJump]);
 assert(corrections<fps*2,'excess corrective steps '+[fps,corrections]);
 console.log('PASS world-space foot contact through turns',fps,'samples',plantN,'stance drift',plantMax.toFixed(5),'pelvis min',rootMin.toFixed(3),'corrections',corrections);
 e.st='search';e.ry=0;e.heardAt31=t;e.hearHold31=t+.46;e.heardX31=e.x+4;e.heardZ31=e.z+3;
 assert(operatorRoar28('hear',t));assert(!operatorRoar28('hear',t+.1));
 let mouth=0;for(let i=0;i<fps*.4;i++){t+=dt;pose(t,dt,0,true,5,4,3,false);mouth=Math.max(mouth,r.cry.mouth)}
 assert(r.listen>.8&&r.stride<.02&&mouth>.5,'hearing posture');
 e.st='chase';assert(operatorRoar28('see',t));for(let i=0;i<fps;i++){t+=dt;pose(t,dt,3*dt,false,5,4,3,true)}
 assert(r.listen<.02,'visual detection interrupts listen');
 console.log('PASS asymmetric model pivots, planted feet, roar expansion and recovery',fps,'fps','claw clearance',minClaw.toFixed(3))

}
