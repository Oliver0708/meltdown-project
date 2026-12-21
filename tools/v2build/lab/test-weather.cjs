// node tools/v2build/lab/test-weather.cjs (requires @napi-rs/canvas)
const fs=require('node:fs'),assert=require('node:assert/strict')
const {createCanvas}=require('@napi-rs/canvas')
global.window={}
require('../../../mdgl.js')
const T=window.MDGL.THREE
const src=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8')
function cut(a,b){
 const i=src.indexOf(a),j=src.indexOf(b,i+1)
 assert(i>=0&&j>i,a);return src.slice(i,j)+'\n'
}
const line=a=>cut(a,'\n')
const common=line('const lerp=(a,b,t)=>')+line('let seed=7;')+cut('let seed2=987654321;', 'function layer(w,h,draw)')+
 cut('function ctex(w,h,draw,rep)','// 천장: 물이 샌')+
 'const M={'+line(' wall:new T.MeshStandardMaterial({map:wallTex')+
 line(' floor:new T.MeshStandardMaterial({map:floorTex')+line(' pipe:new T.MeshStandardMaterial({color:0x34392f')+'};\n'+
 line('const add=(g,geo')+cut('function mergeKids(g)','// 매달린 더미')
const assets=cut('const SURFACE=','// ───────── 벽, 바닥, 천장')+cut('function exposedWall(','const breaches=')
const levels=cut('const MAP=[','const solid=')+cut('const LV=2*H','// ───────── 렌더러')
const build=levels+common+'const before=[seed,seed2];'+assets+cut('const breaches=','// 응답이 없던 4번 센서')+
 'return {SURFACE,M,before,after:[seed,seed2],breaches}'
const document={createElement:()=>createCanvas(2,2)}
for(const HQ of [false,true]){
 const scene=new T.Scene()
 const {SURFACE:S,M,before,after,breaches}=new Function('document','T','HQ','ANI','scene',build)(document,T,HQ,4,scene)
 assert.deepEqual(before,after)
 assert.equal(scene.children.length,breaches.length)
 for(const g of scene.children){
  assert(g.userData.noCol&&g.children.length===3)
  for(const m of g.children){
   m.geometry.computeBoundingBox()
   const {min,max}=m.geometry.boundingBox
   assert(min.z+m.position.z>0&&max.z+m.position.z<.1&&min.x>=-1.25&&max.x<=1.25)
  }
 }
 const names=['top','maze','lab','e5','e6','e7','b2','b3']
 const walls=names.map(k=>S.wall(k+'_3_2'))
 assert.equal(new Set(walls).size,5)
 const shader={vertexShader:'#include <uv_vertex>'}
 walls[0].onBeforeCompile(shader)
 for(const v of ['instanceMatrix[3].xz','vMapUv=','vBumpMapUv=','vRoughnessMapUv=','uv.y)'])assert(shader.vertexShader.includes(v))
 assert.equal((shader.vertexShader.match(/vec3\(panelUV/g)||[]).length,3)
 for(const m of [...walls,S.pipe,...names.map(k=>S.floor(k,M.floor))]){
  assert.equal(m.bumpMap,m.roughnessMap)
  assert.equal(m.roughnessMap.colorSpace,'')
  assert(m.map.repeat.equals(m.roughnessMap.repeat))
  const c=m.roughnessMap.image,d=c.getContext('2d').getImageData(0,0,c.width,c.height).data
  let lo=255,hi=0
  for(let i=1;i<d.length;i+=4){lo=Math.min(lo,d[i]);hi=Math.max(hi,d[i])}
  assert(hi-lo>30)
 }
 assert(S.floor('e5',M.floor).roughness<S.floor('e6',M.floor).roughness)
 console.log('PASS',HQ?'desktop':'tablet',names.length,'zones',scene.children.length,'breaches')
}
