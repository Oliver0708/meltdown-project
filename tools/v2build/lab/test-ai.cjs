// node tools/v2build/lab/test-ai.cjs
const assert=require('node:assert/strict'),fs=require('node:fs')
const src=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8')
function part(a,b){
 const i=src.indexOf(a),j=src.indexOf(b,i+1)
 assert(i>=0&&j>i,a);return src.slice(i,j)
}
const mind=part('function operatorWatch(', 'function updateEntity(')
const decide=part(" if(!caught&&EN.cool<=0&&(EN.st==='patrol'",' // 걷기: 멈췄다가')
const run=new Function('dt',mind+part('function hideExposed41(){','function enterHide(h){')+`
 const P={x:0,z:8},EN={x:0,z:0,head:0,ry:0,st:'patrol',lv:2,cool:0,ep:0,calm:0,path:[],glim:3,glimRoll:1,repath:0,lost:0}
 let HIDE41=null,caught=false,hidden=false,hideSeen=false,torchOn=true,torchLv=1,lk=1,pitch=0,lo=true,runNow=false,moving=false,crouch=false,t=10,shock=0,paths=0,hearCues=0
 let walls=1;const S=2.5,cellAt=(x,z)=>lo?'.':z>1.3&&z<3.8?'#':walls>1&&z>5.0&&z<7.5?'#':'.';
 const RG={},eBreathP=null,free=()=>true,clearSeg=()=>lo,lowAt=()=>false,lowCover=()=>false,wadeAt=()=>false
 const squelch=()=>{},eValveTick=squelch,eHeardCue=(foot,t,x,z)=>{if(foot){hearCues++;EN.heardAt31=t;EN.heardX31=x;EN.heardZ31=z}},eSeenCue=squelch,eScream=squelch,stinger=squelch,haptic=squelch
 function goTo(x,z){paths++;EN.path=[[x,z]]}
 function patrolNext(){EN.st='patrol'}
 function catchPlayer(){caught=true}
 function tick(){
  t+=dt;const dx=P.x-EN.x,dz=P.z-EN.z,d=Math.hypot(dx,dz)
  ${decide}
 }
 const advance=secs=>{for(let i=0;i<Math.round(secs/dt);i++)tick()}
 return {EN,P,tick,advance,inspect:()=>operatorInspect(t+=dt,dt),
 turn(){lk=0;torchLv=0},wall(n=1){lo=false;walls=n},hide(){hidden=true},transition(out,t,desk=false){hidden=true;HIDE41={out,t,h:{desk}}},run(){runNow=moving=true},walk(){moving=true;runNow=false},duck(){moving=true;runNow=false;crouch=true},
 caught:()=>caught,paths:()=>paths,hearCues:()=>hearCues}
`)
const sprint=new Function('EN','t','dt','hidden','runNow','d','lo','eCrack',
 'let spd=3;'+part('const RUN58=','\n')+';const BAIT46={rageRushAt:0};'+part(" if(EN.st!=='chase'||EN.lost>0||EN.alarmT>0"," EN.jT-=dt;")+part(' if(EN.rush>0){spd=', '\n')+';return spd')
for(const fps of [15,30,60,120]){
 let cue=0
 const a={st:'chase',lost:0,alarmT:10},step=i=>sprint(a,i/fps,1/fps,false,true,8,true,()=>cue++)
 for(let i=0;i<fps*2;i++)assert.equal(step(i),3)
 a.alarmT=0
 for(let i=0;i<fps*2;i++)step(i)
 assert.equal(cue,1);assert.equal(step(2*fps),0)
 for(let i=2*fps;i<fps*2.5;i++)step(i)
 assert.equal(step(3*fps),6.50);a.lost=.1;assert.equal(step(3*fps+1),3)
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
 q=sim();q.transition(false,.35);q.P.z=3;q.walk();q.advance(.2);assert.equal(q.EN.st,'chase','visible entry does not grant invulnerability');
 q=sim();q.transition(true,.55);q.P.z=3;q.walk();q.advance(.2);assert.equal(q.EN.st,'chase','open exit can be seen');
 q=sim();q.turn();q.run();q.wall();q.advance(.3);assert.equal(q.EN.st,'search');assert.equal(q.hearCues(),1);
 assert.deepEqual(q.EN.path,[[0,7.5]]);q.advance(2);assert.equal(q.paths(),1,'same acoustic cell does not repath each step');
 q.P.z=5;q.advance(1);assert.deepEqual(q.EN.path,[[0,5]]);assert.equal(q.hearCues(),1);
 q=sim();q.turn();q.run();q.wall(2);q.P.z=11;q.advance(.5);assert.equal(q.paths(),0,'several walls attenuate distant running');
 q=sim();q.turn();q.walk();q.wall();q.P.z=5;q.advance(.5);assert.equal(q.hearCues(),1,'ordinary walk heard through one wall');
 q=sim();q.turn();q.duck();q.wall();q.P.z=5;q.advance(.5);assert.equal(q.hearCues(),0,'crouching remains quiet');
 q=sim();q.turn();q.run();q.wall();q.hide();q.P.z=5;q.advance(.5);assert.equal(q.hearCues(),0,'hidden player not exposed by hearing')
 q=sim();q.turn();q.run();q.advance(.6)
 q.EN.path=[];q.EN.x=0;q.EN.z=8
 for(let i=0;i<fps;i++)q.inspect()
 assert.equal(q.EN.path.length,1);assert(q.EN.sweep.checked)
 q.EN.path=[];for(let i=0;i<5*fps;i++)q.inspect()
 assert.equal(q.EN.st,'patrol');assert(q.EN.checkUntil)
 q=sim();q.EN.st='chase';q.EN.last=[0,6];q.hide();q.turn();q.advance(2.5)
 q.EN.sweep.feint=true;q.EN.z=6;q.EN.path=[];q.P.x=20
 for(let i=0;i<fps&&!q.EN.path.length;i++)q.inspect()
 assert(q.EN.sweep.away);assert(Math.abs(q.EN.path[0][1]-1.8)<.01)
 ;[q.EN.x,q.EN.z]=q.EN.path[0];q.EN.path=[]
 for(let i=0;i<2*fps&&!q.EN.path.length;i++)q.inspect()
 assert.deepEqual(q.EN.path,[[0,6]]);assert(q.EN.sweep.returning&&!q.caught())
 q=sim();q.EN.st='search';q.EN.look=0;q.EN.sweep={dir:0,listen:2.5,goal:[0,0]}
 for(let i=0;i<2*fps;i++)q.inspect()
 assert(q.EN.sweep.hushed&&!q.EN.path.length)
 for(let i=0;i<fps&&!q.EN.path.length;i++)q.inspect()
 assert(Math.abs(q.EN.path[0][0]-2.35)<.01)
 console.log('PASS perception, pursuit, search, gaze',fps)
}
