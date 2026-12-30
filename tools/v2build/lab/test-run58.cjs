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
function pose58(t,dt,moved,still,d,dx,dz,lo){${poseBody}}
for(const fps of [15,30,60,120]){
 let v=RUN58.walk,d=0,dt=1/fps,p=0;
 for(let i=0;i<fps*6;i++){v=playerSpeed58(v,true,false,true,dt);d+=v*dt}
 assert(v>5.19&&d>29&&d<32);
 for(let i=0;i<fps*6;i++)p+=pursuitSpeed58(true,0,i*dt*16)*dt;
 assert(p>d,'straight pursuit closes distance');assert(pursuitSpeed58(false,1,1)<RUN58.player);assert(RUN58.burst>RUN58.enemy&&RUN58.charge>RUN58.player);
 let c=v;for(let i=0;i<fps;i++)c=playerSpeed58(c,false,true,true,dt);assert(c<1.06);
 console.log('PASS 6-second sprint, pressure and escape speed',fps,d.toFixed(2),p.toFixed(2))
}
const flat=[...Array(ROWS)].flatMap((_,r)=>[...Array(COLS)].flatMap((_,c)=>MAP[r][c]==='.'&&free(c*S,r*S)?[[c*S,r*S]]:[]));
let course=null;outer:for(const [x,z] of flat)for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
 const a=[x+dx*12,z+dz*12];if(free(...a)&&clearSeg(x,z,...a)&&floorAt(x,z)===0&&floorAt(...a)===0){course={x,z,dx,dz,ry:Math.atan2(dx,dz)};break outer}
}
assert(course,'flat straight corridor');const {x,z,dx,dz,ry}=course;P.x=x+dx*12;P.z=z+dz*12;regSet(REGOF(x,z),true);
let t=20;
for(const fps of [15,30,60,120]){
 const dt=1/fps;Object.assign(EN,{x,z,st:'chase',ry,ph:0,stB:0,stepPh:0,ep:0,epS:0,stum:0,rush:0,ht:0,twT:9999,twX:0,twY:0,twZ:0,hy:0,hx:0,hz:0,roarKind:'none',roarAt:-999,lastAp:null,head:0,rxS:null,duckK:0});
 Object.assign(operatorRig,{feet31:null,footX:x,footZ:z,footAt:t,wasMoving:false,mode:'off',speed:0,stride:0,run:0,sprint:0,drive:0,accel:0,grab:0,follow:0,bank:0,pelvisDrop:0,tuck:0});
 ent.position.set(x,0,z);ent.visible=true;let buried=0,maxLift=0,supported=0,corrections=0,n=0,wide=0;
 for(let j=0;j<fps*1.8;j++){const speed=5.48;EN.x+=dx*speed*dt;EN.z+=dz*speed*dt;t+=dt;pose58(t,dt,speed*dt,false,3.8,dx*3.8,dz*3.8,true);ent.updateMatrixWorld(true);
 if(j<fps*.35)continue;n++;
 const feet=operatorRig.boots.map(b=>new T.Vector3(0,-.138,0).applyMatrix4(b.matrixWorld));const h=feet.map(p=>p.y-floorAt(p.x,p.z));buried=Math.min(buried,...h);maxLift=Math.max(maxLift,Math.min(...h));if(Math.min(...h)<.025)supported++;corrections+=operatorRig.footSlides;wide=Math.max(wide,...eArms.map(q=>Math.abs(q[0].rotation.z)));
 }
 assert(buried>-.012,'feet tunnel '+[fps,buried]);assert(maxLift<.205,'flight too high '+[fps,maxLift]);assert(supported/n>.48&&supported/n<.89,'run must alternate real contact and flight '+[fps,supported,n]);if(fps>=60)assert(maxLift>.055,'no real sprint flight '+[fps,maxLift]);assert(wide<.25,'arm spread '+wide);assert(corrections<n*2.5,'too much sliding '+[fps,corrections,n]);
 console.log('PASS high speed rig',fps,'ground',buried.toFixed(3),'flight',maxLift.toFixed(3),'contacts',supported+'/'+n,'corrections',corrections,'arm spread',wide.toFixed(3));
}
regSet('maze',true);staged.delete('lab');P.x=17.5;P.z=52;cam.position.set(P.x,1.64,P.z);cam.rotation.set(0,0,0);
LOCK.open=0;LOCK.unlocked=true;RG.load=0;assert(gateBegin58(true));assert(LOCK.pending58&&RG.load===4);
const pos=cam.position.clone(),vis=Object.values(ZN.g).map(o=>o.visible),mask=GATE58.layerRoots.map(o=>[o,o.layers.mask]);
msAdvance(220);for(let i=0;i<28;i++){msAdvance(17);gateRender58(now());doorTick(now(),.017);assert.equal(LOCK.open,0);assert(cam.position.equals(pos));assert.deepEqual(Object.values(ZN.g).map(g=>g.visible),vis);for(const [o,m] of mask)assert.equal(o.layers.mask,m)}
assert(GATE58.ready);msAdvance(400);loadTick(now());assert(!LOCK.pending58&&RG.load===3&&staged.has('lab'));assert.equal(P.z,52);assert.equal(P.x,17.5);
msAdvance(400);loadTick(now());assert.equal(RG.load,0);
const sky=scene.getObjectByName('continuousNight58'),ground=scene.getObjectByName('cityGround58');
assert(sky&&ground&&sky.material.side===T.BackSide&&sky.userData.noCol&&ground.userData.noCol);assert.equal(WX.sky.length,1);assert(Math.abs(ground.position.y-(LV-4.04))<.001);
console.log('PASS cold keypad gate warms actual scene before shutter moves; camera, mesh layers, position, visibility restored; continuous sky and grounded city');
// Outside ground used to extend through the interior at y=2.36. Check
// every triangle's XZ footprint against every playable cell, plus stair
// endpoints and both region choices after repeated portal updates.
const geo=ground.geometry,pp=geo.attributes.position,ii=geo.index;
function inside59(x,z,a,b,c){
 const cross=(p,q,r,s)=>(q.x-p.x)*(s-p.z)-(q.z-p.z)*(r-p.x);
 const d1=cross(a,b,x,z),d2=cross(b,c,x,z),d3=cross(c,a,x,z);
 return (d1>=-1e-7&&d2>=-1e-7&&d3>=-1e-7)||(d1<=1e-7&&d2<=1e-7&&d3<=1e-7)
}
for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
 const ch=MAP[r][c];if(!['.',',','S'].includes(ch))continue;
 for(let j=0;j<ii.count;j+=3){
  const ps=[0,1,2].map(k=>{const i=ii.getX(j+k);return{x:pp.getX(i),z:pp.getZ(i)}});
  assert(!inside59(c*S,r*S,...ps),'outside ground enters facility '+[r,c])
 }
}
let stairSamples=0;
for(const region of ['maze','top'])for(let z=STZ0-2.5;z<=STZ1+2.5;z+=.125){
 P.x=41.25;P.z=z;cam.position.set(P.x,floorAt(P.x,P.z)+EYE,P.z);regSet(region,true);RG.load=0;
 for(let i=0;i<3;i++){msAdvance(250);portalTick(now());assert(ZN.g.maze.visible&&ZN.g.top.visible,'missing stair sector '+[region,z]);optTick(.016)}
 stairSamples++
}
P.x=41.25;P.z=STZ0-10;regSet('maze',true);msAdvance(700);portalTick(now());assert(!stairBridge59());
console.log('PASS excluded city ground from all playable cells, both stair regions at',stairSamples,'positions');

`;
new Function('msAdvance','events','assert',...Object.keys(context),js.replace('yaw=0;pitch=0;tick();intro();',test))(n=>{ms+=n},events,assert,...Object.values(context))
