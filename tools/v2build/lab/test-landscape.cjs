const assert=require('node:assert/strict'),vm=require('node:vm')
const src=require('node:fs').readFileSync(__dirname+'/lab_src.html','utf8')
function time(){
 let now=0,id=0;const timers=new Map()
 return {timers,now:()=>now,set(v){now=v},setTimeout(fn,ms){timers.set(++id,{fn,ms,at:now+ms});return id},clearTimeout(i){timers.delete(i)},advance(v){now=v;for(const [id,t] of [...timers])if(t.at<=now&&timers.delete(id))t.fn()}}
}
const stub=()=>{},gate=()=>({open:false,showModal(){this.open=true},close(){this.open=false},addEventListener:stub,contains:()=>true})
// Simulate the actual pre-WebGL gate, including stale early orientation dimensions.
{
 const clock=time(),nodes={turnGate:gate(),turnTitle:{},turnExit:{}},events={},docEvents={}
 const window={},box={window,document:{hidden:false,getElementById:id=>nodes[id],addEventListener:(k,f)=>docEvents[k]=f,removeEventListener:k=>delete docEvents[k]},
 navigator:{userAgent:'iPhone',maxTouchPoints:5},matchMedia:()=>({matches:true}),innerWidth:390,innerHeight:844,
 addEventListener:(k,f)=>events[k]=f,removeEventListener:k=>delete events[k],
 setTimeout:clock.setTimeout,clearTimeout:clock.clearTimeout,location:{}}
 window.parent=window
 const initial=src.split('<!-- Initial orientation hold:')[1].split('<script>')[1].split('</script>')[0]
 vm.runInNewContext(initial,box)
 let starts=0;window.__mdLabInitialGate(()=>starts++)
 assert(nodes.turnGate.open);assert.equal(starts,0);assert.equal(clock.timers.size,0)
 events.orientationchange();clock.advance(200);assert.equal(starts,0)
 box.innerWidth=844;box.innerHeight=390;events.resize();clock.advance(350)
 box.innerWidth=820;events.resize();clock.advance(600);assert.equal(starts,0)
 clock.advance(650);assert.equal(starts,1);assert.equal(Object.keys(events).length,0)
 window.__mdLabInitialGate(()=>starts++);assert.equal(starts,1)
}
// Active game: preserve pending timers, freeze play through rotation and hidden tab.
{
 const clock=time(),node=gate(),title={},live=clock.timers;let resized=0
 const box={touch:true,window:{setTimeout:clock.setTimeout,clearTimeout:clock.clearTimeout},navigator:{userAgent:'iPhone'},
 performance:{now:clock.now},innerHeight:400,innerWidth:850,document:{hidden:false},
 $:id=>id==='turnGate'?node:title,AC:null,relKeys:stub,persist11:stub,resize:()=>resized++,
 backgroundAt:null,pausedMs:0,now:clock.now,frameBudget:stub,wakeAudio:stub}
 vm.runInNewContext(src.slice(src.indexOf('function landscapeTimers'),src.indexOf('let seed=7;'))+';this.delay=setTimeout;this.cancel=clearTimeout',box)
 box.syncLandscape();box.delay(stub,500)
 clock.set(125);box.innerHeight=900;box.syncLandscape();assert(node.open);assert.equal(live.size,0)
 box.cancel(box.delay(stub,90));box.delay(stub,200)
 clock.set(250);box.document.hidden=true;box.syncLandscape()
 clock.set(350);box.innerHeight=400;box.settleLandscape();assert(node.open);assert.equal(resized,0)
 clock.set(525);box.document.hidden=false;box.syncLandscape();assert(node.open)
 clock.set(550);box.settleLandscape();clock.advance(849);assert(node.open);assert.equal(resized,0)
 clock.advance(850);assert(!node.open);assert.equal(resized,1);assert.equal(box.pausedMs,725)
 assert.deepEqual([...live.values()].map(t=>t.ms),[375,200])
 box.syncLandscape();assert.equal(resized,1);assert.equal(box.pausedMs,725)
}
console.log('PASS portrait cold start, stable rotation once, no premature resize, and resumed game clock/timers')
