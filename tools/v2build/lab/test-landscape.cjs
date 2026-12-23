const assert=require('node:assert/strict'),vm=require('node:vm')
const src=require('node:fs').readFileSync(__dirname+'/lab_src.html','utf8')
let clock=0,open=false,id=0
const live=new Map(),stub=()=>{}
const box={touch:true,window:{setTimeout(fn,ms){live.set(++id,ms);return id},clearTimeout(i){live.delete(i)}},
 performance:{now:()=>clock},innerHeight:400,innerWidth:850,document:{hidden:false},
 $:()=>({showModal(){open=true},close(){open=false}}),AC:null,relKeys:stub,persist11:stub,resize:stub,
 backgroundAt:null,pausedMs:0,now:()=>clock,frameBudget:stub,wakeAudio:stub}
vm.runInNewContext(src.slice(src.indexOf('function landscapeTimers'),src.indexOf('let seed=7;'))+';this.delay=setTimeout;this.cancel=clearTimeout',box)
box.syncLandscape();box.delay(stub,500)
clock=125;box.innerHeight=900;box.syncLandscape();assert(open);assert.equal(live.size,0)
box.cancel(box.delay(stub,90));box.delay(stub,200)
clock=250;box.document.hidden=true;box.syncLandscape()
clock=350;box.innerHeight=400;box.syncLandscape();assert(!open);assert.equal(live.size,0)
clock=525;box.document.hidden=false;box.syncLandscape();box.syncLandscape()
assert.equal(box.pausedMs,400);assert.deepEqual([...live.values()],[375,200])
console.log('PASS landscape and visibility pause')
