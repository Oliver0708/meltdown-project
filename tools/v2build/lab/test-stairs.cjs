// node tools/v2build/lab/test-stairs.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const file=__dirname+'/../../../lab/index.html'
const src=fs.readFileSync(file,'utf8')
for(const m of src.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi))new vm.Script(m[1])
global.window={}
require('../../../mdgl.js')
const T=window.MDGL.THREE
function cut(s,a,b){
 const i=s.indexOf(a),j=s.indexOf(b,i+1)
 assert(i>=0&&j>i,a)
 return s.slice(i,j)
}
const map=cut(src,'const MAP=[','const solid=')+cut(src,'const LV=2*H','const solidP=')
const scene=new T.Scene(),M={}
for(const key of ['dark','metal','pipe'])M[key]=new T.MeshStandardMaterial()
const P={x:41.25,z:115},clicks=[]
const ctx={T,scene,M,P,document:{hidden:false},state:'play',RG:{load:0},reading:false,hidden:false,auto:false,caught:false,
 clamp:(x,a,b)=>Math.min(b,Math.max(x,a)),AC:{currentTime:0,state:'running'},panner:()=>({}),sbPlay:(s,t,g)=>clicks.push(g),setTimeout:()=>{},
 ctex:(w,h,fn)=>{fn({fillText(){},fillRect(){}},w,h);return new T.CanvasTexture({})}}
const code=map+cut(src,'function mergeKids(g)','// 매달린 더미')+cut(src,'const stairSensor=','// 지하 미로: 배관')+';stairSensor'
const tick=vm.runInNewContext(code,ctx)
const root=scene.children[0],pan=root.children.find(x=>x.isGroup)
assert(root.userData.noCol)
let meshes=0
root.traverse(m=>{if(m.isMesh){meshes++;m.geometry.computeBoundingSphere();assert(Number.isFinite(m.geometry.boundingSphere.radius))}})
assert(meshes<=12)
for(let i=0;i<70;i++)tick(1/60)
P.z=108.6;ctx.reading=true;tick(.04);assert.equal(clicks.length,0)
ctx.reading=false
for(let i=0;i<100;i++)tick(.02)
assert.equal(clicks.length,2);assert(pan.rotation.y>2.4)
P.z=114;tick(.02);P.z=108;tick(.02);assert.equal(clicks.length,2)
console.log('PASS sensor, meshes',meshes)
function setup(s){
 return vm.runInNewContext(map+cut(s,'const OC={on:false','const _fv=')+
 cut(s,' OC.C=COLS;',' OC.rg={};')+
 'OC.on=true;OC.rg={};OC.F=[];({OC,occTick,MAP,cam})',{T,cam:{position:new T.Vector3()}})
}
const a=setup(src)
function run(q,x,z){q.cam.position.set(x,0,z);q.occTick();return q.OC.v}
run(a,41,110)
const mark=a.OC.st.slice()
a.OC.st.fill(0);run(a,41,110);assert(!a.OC.st.some(Boolean))
a.OC.st.set(mark);run(a,42,111);assert(a.OC.st.some(Boolean))
console.log('PASS visibility cache')
M.tube=new T.MeshBasicMaterial()
const spawn=vm.runInNewContext(cut(src,'function mergeKids(g)','// 매달린 더미')+
 'const VL=[];'+cut(src,'const labLuminaire=','let vlT=')+';vtube',ctx)
const base=scene.children.length
const live=spawn(1,3,2,0,2),dead=spawn(1,3,5,0,0,{dead:true})
const lights=scene.children.slice(base)
assert.equal(lights.length,4)
assert.notEqual(live.m,dead.m)
for(let i=0;i<2;i++){
 assert.equal(lights[i].geometry,lights[i+2].geometry)
 assert(lights[i].userData.noCol)
 lights[i].geometry.computeBoundingBox()
 assert(lights[i].geometry.boundingBox.max.y<.001)
}
console.log('PASS shared fixtures')
