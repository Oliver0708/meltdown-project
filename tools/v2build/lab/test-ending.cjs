// Run the same ending, ledger and trace code as the shipped lab without waiting through the typewriter.
const assert=require('node:assert/strict')
const source=require('node:fs').readFileSync(__dirname+'/../../../lab/index.html','utf8')
const part=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)+1))
const code=part('async function endPick(', "['p0','p1','p2','p3'].forEach")
const engine=part('const carbon13=', 'function snapshot11(')
async function verify(k){
 const nodes={},lines=[],title={},echo=[],cues=[]
 const $=id=>nodes[id]??={style:{setProperty(){}},querySelector:()=>title}
 const pick=new Function('$','type','echo','assert','k','cues',`
 let blackT,redT,sirenG,ev={},window={parent:{postMessage:m=>echo.push(m.k)}}
 const cineBegin56=()=>{},cineCue56=name=>cues.push(name),cineStage56=()=>{},cineSound56=()=>{};
 const wait=async()=>{},now=()=>1,boom=()=>{},siren=boom,thud=boom,setTimeout=f=>f(),requestAnimationFrame=f=>f()
 const docs=['N1','N3','N5'].map(id=>({id,read:true})),clueAll=()=>docs
 ${engine}
 ${code}
 return async()=>{
  assert(!release13())
  await endPick(3);assert(!endPick.busy)
  const old={complete:true,channel:1,heard:7}
  const same=shiftState13(old,true);assert(!same.second);assert.equal(same.channel,1);assert.equal(same.heard,7)
  if(k===3){
   shift13=shiftState13(old,false)
   assert(shift13.second&&shift13.channel!==1&&!shift13.heard)
   for(const doc of docs){doc.read=false;await endPick(3);assert(!endPick.busy);doc.read=true}
   assert(release13())
  }
  await Promise.all([endPick(k),endPick((k+1)%3)])
  assert.equal(shift13.ledger,(k===3?16:0)|(1<<k))
 }`)($,async(_,line)=>lines.push(line),echo,assert,k,cues)
 await pick()
 assert.equal(title.textContent,['PROJECT MELTDOWN','CORE-13 정지','WAIT UNTIL SOMEONE COMES','동시 퇴실'][k])
 assert.deepEqual(cues,[['wide','core','wide','city'],['core','city'],['watcher','collapse','cards','empty'],['cards','collapse','exit']][k]);
 assert.deepEqual(echo,[k]);assert($('coda13').textContent)
 assert($('receipt').textContent.includes('0'+(k+1)))
 assert.equal($('end').style.opacity,1)
}
new Function('assert',`
 const Math=Object.create(globalThis.Math);Math.random=()=>.1
 const EN={st:'patrol',x:0,z:0,ry:0},P={x:0,z:8},eCrack=()=>{}
 let moving=false,caught=false,hidden=false,reading=false,torchOn=false,runNow=false
 ${engine}
 const speed=(t,d=8,lo=true,lk=1)=>pace13(t,.016,d,lo,lk,3)
 assert.equal(speed(10),0);moving=true;assert.equal(speed(11),1.1);assert.equal(speed(14),3)
 EN.st='chase';shift13.channel=1;assert.equal(speed(32),0);assert.equal(speed(33),3)
 assert.equal(speed(34,8,true,-1),2.55);assert.equal(speed(35,4),3)
 for(const key of ['alarmT','keyGrace']){EN[key]=1;shift13.feint=100;assert.equal(speed(40),3);EN[key]=0}
 hidden=true;assert.equal(speed(50),3);hidden=false;assert.equal(speed(60,8,false),3)
`)(assert)
Promise.all([0,1,2,3].map(verify)).then(()=>console.log('PASS four endings, double input, legacy shift, clue gating, patrol and chase'))
