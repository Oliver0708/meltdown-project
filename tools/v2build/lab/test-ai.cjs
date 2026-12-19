// node tools/v2build/lab/test-ai.cjs
const assert=require('node:assert/strict'),fs=require('node:fs')
const src=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8')
function part(a,b){
 const i=src.indexOf(a),j=src.indexOf(b,i+1)
 assert(i>=0&&j>i,a);return src.slice(i,j)
}
const mind=part('function operatorWatch(', 'function updateEntity(')
const decide=part(" if(!caught&&EN.cool<=0&&(EN.st==='patrol'",' // 걷기: 멈췄다가')
const run=new Function('dt',mind+`
 const P={x:0,z:8},EN={x:0,z:0,head:0,ry:0,st:'patrol',lv:2,cool:0,ep:0,calm:0,path:[],glim:3,glimRoll:1,repath:0,lost:0}
 let caught=false,hidden=false,hideSeen=false,torchOn=true,torchLv=1,lk=1,pitch=0,lo=true,runNow=false,moving=false,crouch=false,t=10,shock=0,paths=0
 const RG={},eBreathP=null,free=()=>true,clearSeg=()=>lo,lowAt=()=>false,lowCover=()=>false,wadeAt=()=>false
 const squelch=()=>{},eHeardCue=squelch,eSeenCue=squelch,eScream=squelch,stinger=squelch,haptic=squelch
 function goTo(x,z){paths++;EN.path=[[x,z]]}
 function patrolNext(){EN.st='patrol'}
 function catchPlayer(){caught=true}
 function tick(){
  t+=dt;const dx=P.x-EN.x,dz=P.z-EN.z,d=Math.hypot(dx,dz)
  ${decide}
 }
 const advance=secs=>{for(let i=0;i<Math.round(secs/dt);i++)tick()}
 return {EN,P,tick,advance,inspect:()=>operatorInspect(t+=dt,dt),
 turn(){lk=0;torchLv=0},wall(){lo=false},hide(){hidden=true},run(){runNow=moving=true},
 caught:()=>caught,paths:()=>paths}
`)
for(const fps of [15,30,60,120]){
 const sim=()=>run(1/fps)
 let q=sim()
 q.advance(.55);assert(q.EN.watch&&!q.EN.path.length)
 q.turn();q.P.x=3;q.tick()
 assert(q.EN.watch.stepping);assert.deepEqual(q.EN.path,[[0,1.6]])
 q=sim();q.advance(1.8);assert.equal(q.EN.st,'chase')
 q.wall();q.P.x=5;q.advance(2.4)
 assert.equal(q.EN.st,'search');assert.deepEqual(q.EN.path,[[0,8]])
 q=sim();q.EN.st='search';q.P.z=.7;q.wall();q.tick();assert(!q.caught())
 q=sim();q.EN.st='chase';q.EN.last=[0,6];q.hide();q.turn();q.advance(2.5)
 assert.deepEqual(q.EN.path,[[0,6]]);assert(!q.caught())
 q=sim();q.turn();q.run();q.wall();q.advance(.3);assert.equal(q.paths(),0)
 q.P.z=5;q.advance(2);assert(q.paths()>=3&&q.paths()<=5)
 q=sim();q.turn();q.run();q.advance(.6)
 q.EN.path=[];q.EN.x=0;q.EN.z=8
 for(let i=0;i<fps;i++)q.inspect()
 assert.equal(q.EN.path.length,1);assert(q.EN.sweep.checked)
 q.EN.path=[];for(let i=0;i<3*fps;i++)q.inspect()
 assert.equal(q.EN.st,'patrol');assert(q.EN.checkUntil)
 console.log('PASS perception, pursuit, search, gaze',fps)
}
