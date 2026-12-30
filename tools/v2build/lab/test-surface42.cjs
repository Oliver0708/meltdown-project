// World-space opaque box face audit. Requires @napi-rs/canvas. No GPU.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {createCanvas}=require('@napi-rs/canvas')
global.window={}
require('../../../mdgl.js')
const G=window.MDGL,T=G.THREE
const noop=()=>{},touch=process.argv.includes('--touch')
let ms=0
class Renderer{
 info={reset:noop,render:{calls:15,triangles:42},memory:{textures:21}};shadowMap={};capabilities={};debug={}
 getSize(v){return v.set(1024,768)}
 getPixelRatio(){return this.pr}
 setPixelRatio(v){this.pr=v}
 setSize(){this.sizes=(this.sizes||0)+1}setClearColor(){}compile(){}render(){}setRenderTarget(){}
}
T.WebGLRenderer=Renderer
G.EffectComposer=class{addPass(){}setSize(){}setPixelRatio(){}render(){}}
function elem(tag){
 const o=tag==='canvas'?createCanvas(4,4):{style:{}}
 return Object.assign(o,{style:{},classList:{add:noop,remove:noop,toggle:noop},addEventListener:noop,appendChild:noop,append:noop,setAttribute:noop,querySelector:()=>elem('div'),querySelectorAll:()=>[],children:[],dataset:{}})
}
const events={},nodes={},document={body:elem('div'),createElement:elem,addEventListener(k,f){const prev=events[k];events[k]=(...args)=>{prev?.(...args);f(...args)}},getElementById:id=>nodes[id]??=elem('canvas'),querySelectorAll:()=>[]}
const context={document,window,innerWidth:1024,innerHeight:768,matchMedia:()=>({matches:touch}),addEventListener:noop,devicePixelRatio:2,navigator:{userAgent:'node'},requestAnimationFrame:noop,setTimeout:noop,location:{search:'?perf=1'},events,assert,advance:n=>ms+=n,performance:{now:()=>ms}}
Object.assign(window,context)
const html=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8')
const js=html.split('<script src="../mdgl.js"></script>')[1].split('<script>')[1].split('</script>')[0]
// Stable seeded geometry; inspect same-direction faces of actual opaque meshes.
let randomState=42
Math.random=()=>((randomState=Math.imul(randomState,1664525)+1013904223>>>0)/4294967296)
const run=`yaw=0;pitch=0;buildNav();zoneInit();state='play';resize();scene.updateMatrixWorld(true);
const by=new Map(),names=new Map(Object.entries(M).map(([k,m])=>[m,k])), f=n=>+n.toFixed(4);
function mat(m){return names.get(m)||'other:'+m.color?.getHexString?.()+':'+m.id}
let n=0;
scene.traverse(o=>{
 if(!o.isMesh||o.geometry.type!=='BoxGeometry'||o.isInstancedMesh||Array.isArray(o.material)||o.material.transparent||o.material.polygonOffset)return;
 const m=o.matrixWorld.elements;
 for(let k=0;k<3;k++){let nn=0;for(let j=0;j<3;j++)if(Math.abs(m[k*4+j])>1e-5)nn++;if(nn!==1)return}
 o.geometry.computeBoundingBox();const bb=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld),mn=bb.min.toArray(),mx=bb.max.toArray();const ctr=mn.map((v,i)=>(v+mx[i])/2);
 if(ctr[1]<.15||ctr[1]>3.5)return;
 n++;for(let a=0;a<3;a++)for(const sign of [-1,1]){
  const key=a+':'+sign+':'+Math.round((sign<0?mn[a]:mx[a])*1e5),u=(a+1)%3,v=(a+2)%3;
  if(!by.has(key))by.set(key,[]);
  by.get(key).push({o,mn,mx,a,u,v,ctr,mat:mat(o.material)})
 }
});
const groups=new Map();
for(const ar of by.values())for(let i=0;i<ar.length;i++)for(let j=i+1;j<ar.length;j++){
 const a=ar[i],b=ar[j],u=a.u,v=a.v;
 // include same material seams
 const x=Math.min(a.mx[u],b.mx[u])-Math.max(a.mn[u],b.mn[u]),y=Math.min(a.mx[v],b.mx[v])-Math.max(a.mn[v],b.mn[v]);
 if(x<.003||y<.003||x*y<.002)continue;
 const p=[a.mat,b.mat].sort().join('/'),q=groups.get(p)||{n:0,area:0,samples:[]};q.n++;q.area+=x*y;
 if(q.samples.length<120)q.samples.push({area:f(x*y),axis:a.a,a:a.ctr.map(f),b:b.ctr.map(f),as:a.mx.map((v,i)=>f(v-a.mn[i])),bs:b.mx.map((v,i)=>f(v-b.mn[i]))});
 groups.set(p,q);
}
assert(n>750,'actual geometry should be loaded');
assert.equal(groups.size,0,JSON.stringify([...groups],null,1));
const clue=NOTES.find(o=>o.title==='침상 배치표');assert(clue&&clue.pos.x===116.6&&clue.pos.z===61.72);
console.log('PASS opaque axis-aligned box faces without coplanar overlap (> .002 square metres)',n,'and unchanged folded-bed clue');
`;
new Function(...Object.keys(context),js.replace('yaw=0;pitch=0;tick();intro();',run))(...Object.values(context))
