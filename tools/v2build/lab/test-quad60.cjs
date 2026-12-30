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
const poseBody=js.slice(js.indexOf(' EN.ph+=moved*'),js.indexOf(' if(moved>0&&Math.floor(EN.ph/Math.PI)'));
const test=`yaw=0;pitch=0;buildNav();zoneInit();state='play';scene.updateMatrixWorld(true);
function pose60(t,dt,moved,still,d,dx,dz,lo){${poseBody}}
let course=null;outer:for(let r=10;r<40;r++)for(let c=2;c<COLS-2;c++){const x=c*S,z=r*S;for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){if(free(x,z)&&free(x+dx*12,z+dz*12)&&clearSeg(x,z,x+dx*12,z+dz*12)&&floorAt(x,z)===0){course={x,z,dx,dz,ry:Math.atan2(dx,dz)};break outer}}}
assert(course);const {x,z,dx,dz,ry}=course;P.x=x+dx*12;P.z=z+dz*12;regSet(REGOF(x,z),true);let t=20;
for(const fps of [15,30,60,120]){
 const dt=1/fps;quadReset60();Object.assign(EN,{x,z,st:'chase',ry,ph:0,stB:0,stepPh:0,ep:0,epS:0,stum:0,rush:0,ht:0,twT:9999,twX:0,twY:0,twZ:0,hy:0,hx:0,hz:0,roarKind:'none',roarAt:-999,lastAp:null,head:0,rxS:null,duckK:0});
 Object.assign(operatorRig,{feet31:null,footX:x,footZ:z,footAt:t,wasMoving:false,mode:'off',speed:0,stride:0,run:0,sprint:0,drive:0,accel:0,grab:0,follow:0,bank:0,pelvisDrop:0,tuck:0});
 ent.position.set(x,0,z);ent.visible=true;let n=0,min=1,maxStance=0,maxHandStance=0,feetGround=[0,0,0,0],span=0,flight=0,lean=0,diffs=[],actualTipDrift=0,prev=null,transitionMin=Infinity,releaseMin=Infinity,compute=[],handSplit=[0,0],footSplit=[0,0],handRearSplit=[0,0],strikes=[],rollMin=Infinity,rollMax=-Infinity,pairedStrikes=0,elbowMin=[Infinity,Infinity],elbowMax=[-Infinity,-Infinity];
 for(let j=0;j<fps*1.8;j++){const speed=5.48;EN.x+=dx*speed*dt;EN.z+=dz*speed*dt;t+=dt;const ts=globalThis.performance.now();pose60(t,dt,speed*dt,false,8,dx*8,dz*8,true);ent.updateMatrixWorld(true);compute.push(globalThis.performance.now()-ts);if(j<fps*.40||operatorRig.quad60<.98){transitionMin=Math.min(transitionMin,quadHandMin60(0),quadHandMin60(1),...operatorRig.boots.map(b=>{const p=new T.Vector3(0,-.138,0).applyMatrix4(b.matrixWorld);return p.y-floorAt(p.x,p.z)}));continue}n++;
  const q=operatorRig.quadFeet60,feet=operatorRig.boots.map(b=>new T.Vector3(0,-.138,0).applyMatrix4(b.matrixWorld)),tips=[quadTip60(0,new T.Vector3()),quadTip60(1,new T.Vector3())],h=feet.map(p=>p.y-floorAt(p.x,p.z)).concat([quadHandMin60(0),quadHandMin60(1)]);
  min=Math.min(min,...h);span=Math.max(span,...tips.map(p=>Math.abs((p.x-EN.x)*dz-(p.z-EN.z)*dx)));lean=Math.max(lean,ent.rotation.x);
  for(let i=0;i<4;i++)if(!q[i].air){feetGround[i]++;if(i<2)maxStance=Math.max(maxStance,h[i]);else maxHandStance=Math.max(maxHandStance,h[i]);}
  if(q.every(v=>v.air))flight++;
  // The real elbow joints must stay outside the chest / midline, even
  // while the wrist is reaching ahead or recovering under the body.
  for(let i=0;i<2;i++){
   const el=eArms[i][1],ep=new T.Vector3().setFromMatrixPosition(el.matrixWorld).applyMatrix4(Q60.inv),out=(i?1:-1)*ep.x;
   elbowMin[i]=Math.min(elbowMin[i],out);elbowMax[i]=Math.max(elbowMax[i],out);
  }
  // Test the rendered joints, not just the internal phase clock.
  if(h[2]-h[3]>.15)handSplit[0]++;if(h[3]-h[2]>.15)handSplit[1]++;
  if(h[0]-h[1]>.12)footSplit[0]++;if(h[1]-h[0]>.12)footSplit[1]++;
  if(h[2]>.18&&h[3]<.04&&h[1]>.12&&h[0]<.07)handRearSplit[0]++;
  if(h[3]>.18&&h[2]<.04&&h[0]>.12&&h[1]<.07)handRearSplit[1]++;
  const hit=q.map((v,i)=>v.touch?i:-1).filter(i=>i>=0);strikes.push(...hit);
  if(hit.includes(0)&&hit.includes(1)||hit.includes(2)&&hit.includes(3))pairedStrikes++;
  rollMin=Math.min(rollMin,ent.rotation.z);rollMax=Math.max(rollMax,ent.rotation.z);
  if(prev)for(let i=0;i<2;i++){if(!q[i+2].air&&!prev.air[i])actualTipDrift=Math.max(actualTipDrift,tips[i].distanceTo(prev.tips[i]))}
  prev={air:q.slice(2).map(v=>v.air),tips};diffs.push(h.map(v=>v.toFixed(2)));
 }
 console.log('QUAD',fps,{n,min,maxStance,maxHandStance,feetGround,span,flight,lean,actualTipDrift,weight:operatorRig.quad60,transitionMin,medianCpu:compute.sort((a,b)=>a-b)[compute.length>>1],handSplit,footSplit,handRearSplit,pairedStrikes,elbowMin,elbowMax,strikes,rollSpan:rollMax-rollMin,samples:diffs.slice(0,5)});
 assert(n>fps*.8);assert(lean>1.0);assert(feetGround.every(n=>n>0));assert(min>-.009&&maxStance<.07&&maxHandStance<.035);assert(actualTipDrift<.035&&span<.78);assert(transitionMin>-.012);
 assert(handSplit.every(v=>v>=n*.20)&&footSplit.every(v=>v>=n*.16),'actual left/right lift did not alternate');
 assert(handRearSplit.every(v=>v>=n*.08),'diagonal contacts not visible on actual joints');
 assert(pairedStrikes===0&&rollMax-rollMin>.16,'paired strike or no weight shift');
 assert(elbowMin.every(v=>v>.16)&&elbowMax.every(v=>v<1.08),'elbow collapsed into torso or splayed too wide');
 const foreHits=strikes.filter(i=>i>=2);assert(foreHits.length>=4&&foreHits.every((v,i)=>i===0||v!==foreHits[i-1]),'forelimbs must land in alternation');
 // At close range, the same actor rises without changing capture radius.
 for(let j=0;j<fps*.6;j++){t+=dt;pose60(t,dt,0,false,2.0,dx*2,dz*2,true);ent.updateMatrixWorld(true);releaseMin=Math.min(releaseMin,quadHandMin60(0),quadHandMin60(1),...operatorRig.boots.map(b=>{const p=new T.Vector3(0,-.138,0).applyMatrix4(b.matrixWorld);return p.y-floorAt(p.x,p.z)}))}console.log('release min',fps,releaseMin);
 assert(operatorRig.quad60<.015&&releaseMin>-.012);
}
console.log('PASS alternating heavy quadruped contacts, weight shift and switches');
`;
new Function('msAdvance','events','assert',...Object.keys(context),js.replace('yaw=0;pitch=0;tick();intro();',test))(n=>{ms+=n},events,assert,...Object.values(context))
