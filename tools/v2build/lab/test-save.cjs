// Run the production world in the same renderer harness used by test-space.
const boot=require('fs').readFileSync(__dirname+'/test-space.cjs','utf8')
const setup=boot.slice(0,boot.indexOf('const test=')).replace('global.window={}', 'global.window={MDGL:global.window?.MDGL}')
const {strict:check}=require('node:assert')
const vm=require('node:vm')
const local=new Map()
const host={window:{},localStorage:{getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,v)},addEventListener(){},document:{addEventListener(){}},location:{pathname:'/lab/index.html'}}
vm.runInNewContext(require('fs').readFileSync(__dirname+'/../storage.js','utf8'),host)
const disk=host.window.mdStorage
const run=new Function('require','__dirname','disk','code',setup+`
 window.mdStorage=disk
 new Function('msAdvance','events','assert',...Object.keys(context),js.replace('yaw=0;pitch=0;tick();intro();',code))(n=>{ms+=n},events,assert,...Object.values(context))`)
run(require,__dirname,disk,`
 yaw=0;pitch=0;buildNav();zoneInit();eastTick(1,.016);bTick(1,.016);r13Tick(1,.016);
 state='play';scene.updateMatrixWorld(true);active11=true;
 regSet('maze',true);P.z=100;PIECES[2].read=true;
 assert(persist11());assert.equal(disk.read().data.read.length,1);
 const saved=disk.read().data;
 const legacy={...saved,complete:true};delete legacy.ledger;delete legacy.second
 assert.equal(disk.validate(legacy).ledger,16)
 shift13=shiftState13(legacy,false);shift13.heard=5
 assert(persist11());const again=shiftState13(disk.read().data,true)
 assert(again.second&&again.ledger===16&&again.heard===5&&again.channel===shift13.channel)

 for(const [zone,[x,z]] of Object.entries(entries11)){
   console.log(zone,x,z,free(x,z),lowAt(x,z))
   assert.equal(REGOF(x,z),zone)
 }
 const data={...saved,zone:'b3',door:true,east:true,water:true,relay:true,dev:true,stairs:true,key:true,lift:true,seen:true,lockers:[2,9],awake:true,level:2,read:clueAll().map(i=>i.id)};
 restore11(data);
 assert(BX.key&&BX.elev&&BX.dev&&bLock.done&&!BX.lk[8].key.visible&&BX.sd===1);
 assert(EAST.E6.solved&&!OB.includes(EAST.d6OB)&&!OB.includes(EAST.dOB)&&!OB.includes(DOB));
 assert.equal(clueN(),40);assert.equal(RG.cur,'b3');assert(eDist()>6);
 assert(persist11());assert.equal(disk.read().data.archive.length,40);
 for(const o of clueAll())o.read=false;
 assert(persist11());assert.equal(disk.read().data.archive.length,40);assert.equal(disk.read().data.read.length,0)
`)
const prev=disk.read()
check.throws(()=>disk.write(prev.data,0))
local.set(prev.slot,'{')
check(disk.read().damaged);check.equal(disk.read().data.read.length,40)
for(let i=0;i<35;i++)disk.record('script',Error('private'),i)
check.equal(disk.logs().length,30);check(!JSON.stringify(disk.logs()).includes('private'))
console.log('PASS world restore, archive, stale writer, damaged save fallback, private logs')
if(process.argv.includes('--zones')){
 for(const z of ['top','maze','lab','e5','e6','b2','b3','e7']){
  run(require,__dirname,disk,`
   yaw=0;pitch=0;buildNav();zoneInit();eastTick(1,.016);bTick(1,.016);r13Tick(1,.016);
   scene.updateMatrixWorld(true);
   const zone='${z}',i=Object.keys(entries11).indexOf(zone);
   const save={...disk.read().data,zone,door:i>=2,east:i>=3,water:i>=4,relay:i>=5,stairs:i>=6,
    dev:i>=6,key:i===7,lift:i===7,done:i===7,awake:i>=3,lockers:[],read:['N1']};
   restore11(save);state='play';active11=true;
   for(let j=0;j<4;j++){msAdvance(30);tick()}
   assert.equal(RG.cur,zone);assert.equal(clueN(),1);assert(persist11());
   assert.equal(disk.read().data.zone,zone);
   assert(!OB.some(o=>P.x>o[0]-.32&&P.x<o[2]+.32&&P.z>o[1]-.32&&P.z<o[3]+.32));
   assert(!lowAt(P.x,P.z));assert(!caught);
   if(zone==='e7')assert(!OB.includes(EAST.d7OB));
   console.log('PASS resume',zone)
  `)
 }
}

run(require,__dirname,disk,`
 yaw=0;pitch=0;buildNav();zoneInit();state='play';active11=true;regSet('top',true);
 target=FIELD3.find(o=>o.zone==='top');interact();closeRead();assert(persist11());
 const d=disk.read().data;assert(d.archive.includes(target.id));assert(!d.read.some(k=>k.startsWith('FD')))
`)
run(require,__dirname,disk,`
 yaw=0;pitch=0;buildNav();zoneInit();state='play';
 const field=FIELD3.find(o=>o.zone==='top');assert(field.read);assert(bookFound().includes(field));assert(!clueAll().includes(field));
 console.log('PASS optional observation persists across restart without changing required progress');
`)
