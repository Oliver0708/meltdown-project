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
const test=`yaw=0;pitch=0;buildNav();state='play';
const clock=()=>cpu.now();
function oldRaster(){
 const out=new Uint8Array(GW*GH),er=.3;
 for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=GOX+(i+.5)*GR,z=GOZ+(j+.5)*GR;out[j*GW+i]=(solid(x-er,z-er)||solid(x+er,z-er)||solid(x-er,z+er)||solid(x+er,z+er)||OB.some(o=>x>o[0]-er&&x<o[2]+er&&z>o[1]-er&&z<o[3]+er)||lowAt(x-er,z-er)||lowAt(x+er,z-er)||lowAt(x-er,z+er)||lowAt(x+er,z+er))?1:0}
 return out
}
let t0=clock();const ref=oldRaster(),slowGrid=clock()-t0;
t0=clock();const fast=rasterNav55();NAV=fast;navComponents55();const fastGrid=clock()-t0;
assert(Buffer.compare(Buffer.from(ref),Buffer.from(fast))===0,'bit-for-bit navigation grid');
console.log('NAV raster + components ms',slowGrid.toFixed(2),'->',fastGrid.toFixed(2),'cells',fast.length);
const prev=new Int32Array(GW*GH),queue=new Int32Array(GW*GH);
function oldRoute(ax,az,bx,bz){
 let s=gj(az)*GW+gi(ax),e=gj(bz)*GW+gi(bx);if(NAV[s])s=nearFree(s);if(NAV[e])e=nearFree(e);if(s<0||e<0)return [];
 prev.fill(-2);prev[s]=-1;let h=0,n=0;queue[n++]=s;
 while(h<n){const c=queue[h++];if(c===e)break;const ci=c%GW,cj=(c/GW)|0;for(let k=0;k<8;k++){
  const i=ci+DI[k],j=cj+DJ[k];if(i<0||j<0||i>=GW||j>=GH)continue;const d=j*GW+i;
  if(prev[d]!==-2||NAV[d]||k>3&&(NAV[cj*GW+i]||NAV[j*GW+ci]))continue;prev[d]=c;queue[n++]=d
 }}
 if(prev[e]===-2)return [];const cells=[];for(let c=e;c!==-1;c=prev[c])cells.push(c);cells.reverse();return smoothPath(ax,az,bx,bz,cells)
}
const targets=WAY.map(([r,c])=>[c*S,r*S]).filter(q=>free(...q));
const cases=[];
for(let i=0;i<50;i++){const a=targets[(i*11)%targets.length],b=targets[(i*23+5)%targets.length];cases.push([...a,...b])}
for(let i=0;i<25;i++)cases.push([125,122.7+i*.24,125.15,135-i*.18]);
let oldMS=0,newMS=0;
for(const q of cases){
 t0=clock();const old=oldRoute(...q);oldMS+=clock()-t0;t0=clock();const actual=fpath(...q);newMS+=clock()-t0;
 assert.deepEqual(actual,old,'same smoothed route '+q);
}
console.log('Route CPU ms',oldMS.toFixed(2),'->',newMS.toFixed(2),'cases',cases.length,'direct',NAV55.direct,'separate',NAV55.disconnected);
// Same point collision, including expanded and shrunken rectangles, before
// and after a moving obstacle is removed and another added at same length.
const pts=[];for(let i=0;i<40000;i++)pts.push([((i*137)%14500)/100,((i*269)%14500)/100,[0,.25,.32,-.012][i%4]]);
for(const o of OB){pts.push([o[0],o[1],.32],[o[2]+.32,o[3]+.32,.32])}
const oldHit=(x,z,r)=>OB.some(o=>x>o[0]-r&&x<o[2]+r&&z>o[1]-r&&z<o[3]+r);
t0=clock();const expected=pts.map(q=>oldHit(...q)),obOld=clock()-t0;
t0=clock();const actual=pts.map(q=>obHit55(...q)),obNew=clock()-t0;assert.deepEqual(actual,expected);
const A=[300,300,301,301],B=[310,310,311,311];obSet(A,true);assert(obHit55(300.5,300.5,.32));obSet(A,false);obSet(B,true);assert(!obHit55(300.5,300.5,.32)&&obHit55(310.5,310.5,.32));obSet(B,false);
console.log('Collision query CPU ms',obOld.toFixed(2),'->',obNew.toFixed(2),'queries',pts.length);
// Opposite-zone routes and actual locker mutations remain correct.
for(const L of BX.lk.slice(0,3)){L.open=1;refreshLockerNav();for(const q of [[122.1,89,125.1,88],[131.2,88.4,139.5,89.1]])assert.deepEqual(fpath(...q),oldRoute(...q));L.open=0;refreshLockerNav()}
zoneInit();eastTick(1,.016);bTick(1,.016);r13Tick(1,.016);
function oldTarget(){if(HIDE41||BAIT46.pull||BAIT46.fall)return null;if(hidden)return hidden;const f=new T.Vector3(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));let best=null,bd=9;
 for(const it of [...items,...PIECES,...NOTES,...(LOCK.unlocked?[]:[lockItem]),consoleItem,...EAST.items,...(WING.hides||[]),...BX.acts,...(bLock&&!bLock.done?[bLock]:[]),...FIELD3]){
  if(it.console&&ended)continue;if(it.off&&it.off())continue;const d=it.pos.clone().sub(cam.position);const dist=d.length();const control=it.lock||it.console||it.lever||it.valve!==undefined||(it.use&&!it.note&&!it.hide);
  if(dist>(it.range||(control?(touch?2.45:2.28):2.6)))continue;d.normalize();const dot=d.dot(f),score=1-dot+.006*dist,aim=control?(dist<1.2?.89:touch?.924:.952):.82;
  if(dot>=(it.aim||aim)&&score<bd&&inSight(it)){bd=score;best=it}
 }return best}
const samples=[];
for(const it of [...items,...PIECES,...NOTES,...EAST.items,...BX.acts,...FIELD3])samples.push(it.pos.clone());
let nHit=0,nn=0;oldMS=0;newMS=0;
for(const p of samples){for(let i=0;i<8;i++){
 const yaw0=i*Math.PI/4,dx=Math.sin(yaw0)*1.1,dz=Math.cos(yaw0)*1.1;
 P.x=p.x+dx;P.z=p.z+dz;if(solidP(P.x,P.z))continue;
 cam.position.set(P.x,floorAt(P.x,P.z)+1.6,P.z);yaw=yaw0;pitch=Math.atan2(p.y-cam.position.y,1.1);regSet(REGOF(P.x,P.z),true);
 t0=clock();const old=oldTarget();oldMS+=clock()-t0;t0=clock();const nxt=findTarget();newMS+=clock()-t0;assert.equal(nxt,old,'same target');if(nxt)nHit++;nn++;
}}
assert(nHit>50);
console.log('Target queries CPU ms',oldMS.toFixed(2),'->',newMS.toFixed(2),'queries',nn,'hits',nHit);
regSet('lab',true);P.x=31.7;P.z=14.62;updateStatic55();const n=staticTex.version;
regSet('b3',true);P.x=125;P.z=128;for(let i=0;i<30;i++){frames=i;updateStatic55()}assert.equal(staticTex.version,n);
regSet('lab',true);P.x=31.7;P.z=14.62;updateStatic55();assert(staticTex.version>n);
console.log('PASS exact navigation, dynamic blockers, route/target equivalence, hidden monitor texture skips');
`
new Function('cpu','assert',...Object.keys(context),js.replace('yaw=0;pitch=0;tick();intro();',test))(require('node:perf_hooks').performance,assert,...Object.values(context))
