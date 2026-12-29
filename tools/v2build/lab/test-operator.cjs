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
 const {r,e,pose,ent}=vm.runInNewContext(setup+stub+model+motion+
  ';({r:operatorRig,e:EN,pose,ent})',{T,G,window,HQ:fps>30})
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
 console.log('PASS asymmetric model pivots, foot contact, brace, rush and recovery',fps,'fps')
}
