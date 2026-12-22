// node tools/v2build/test-display.cjs — 창/설치 앱 API 모의 검사
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(__dirname+'/'+p,'utf8')
const head=read('disp_head.js'),root=read('../../index.html')
for(const name of ['disp_head','disp','splash','labgate'])assert(root.includes(read(name+'.js')),name)
const noop=()=>{},scope='https://oliver0708.github.io/meltdown-project/'
async function display(){
 const events={},listen=(k,f)=>events[k]=f,storage=new Map()
 const localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
 const reg={addEventListener:listen,update:async()=>{}}
 let patch=0,reloaded=0,box,frame,confirm=false,periodic
 const sw={controller:{},register:async()=>reg,addEventListener:listen}
 const location=new URL(scope+'?a=1#r=abc');location.reload=()=>reloaded++
 const buttons=[{},{}]
 const document={head:{appendChild:noop},getElementById:()=>null,querySelectorAll:()=>[],write:noop,addEventListener:listen,
  documentElement:{requestFullscreen:async()=>{document.fullscreenElement=document.documentElement}},
  exitFullscreen:async()=>{document.fullscreenElement=null},
  createElement:()=>({addEventListener:noop,style:{},setAttribute:noop,contentWindow:{postMessage:noop},remove(){this.isConnected=false},querySelectorAll:()=>buttons.map(b=>Object.assign(b,{style:{}}))}),
  body:{style:{},appendChild(o){o.isConnected=true;if(o.id==='mdHostF')frame=o;else box=o}}}
 const h={document,location,URL,localStorage,innerWidth:1600,innerHeight:900,navigator:{serviceWorker:sw,onLine:true},
  addEventListener:listen,setInterval:f=>periodic=f,setTimeout:noop,matchMedia:()=>({matches:false}),confirm:()=>confirm,alert:noop}
 h.top=h.self=h.window=h;vm.runInNewContext(head,h)
 assert.equal(frame.style.width,'1600px');assert(frame.src.endsWith('?a=1&mdf=1#r=abc'))
 const child={parent:h,__mdFrame:true,localStorage,matchMedia:h.matchMedia,location,document,dispatchEvent:noop,Event,setTimeout:noop}
 child.window=child;vm.runInNewContext(read('disp.js'),child)
 for(const [res] of child.mdDisp.RES){
  child.mdDisp.set('win',res);await Promise.resolve()
  assert.equal(frame.style.width,res==='auto'?'1408px':res.split('x')[0]+'px')
  assert.notEqual(frame.style.outline,'none')
  child.mdDisp.set('full');await Promise.resolve();assert(document.fullscreenElement)
  child.mdDisp.set('borderless');await Promise.resolve();assert(!document.fullscreenElement)
  assert.equal(frame.style.outline,'none')
  assert.equal(frame.style.width,res==='auto'?'1600px':res.split('x')[0]+'px')
 }
 child.mdDisp.set('full');await Promise.resolve();await document.exitFullscreen();events.fullscreenchange()
 assert.equal(storage.get('mdv2-disp'),'borderless')
 document.documentElement.requestFullscreen=async()=>{throw Error('denied')}
 child.mdDisp.set('full');await new Promise(r=>setImmediate(r));assert.equal(storage.get('mdv2-disp'),'borderless')
 reg.waiting={postMessage:m=>{assert.equal(m.md,'apply-patch');patch++}}
 await events.load();assert(box.isConnected)
 buttons[1].onclick();assert(!box.isConnected);periodic();assert(box.isConnected)
 buttons[0].onclick();assert.equal(patch,0);confirm=true;buttons[0].onclick();assert.equal(patch,1)
 assert.equal(reloaded,0);events.controllerchange();assert.equal(reloaded,1)
 console.log('PASS 15 display combinations, Esc, denied request, defer, confirm and reload')
}
async function offline(){
 const events={},saved=new Map(),deleted=[]
 let skipped=false
 const c={addAll:async list=>list.forEach(req=>saved.set(req.url,req.url)),match:async k=>saved.get(k)}
 const self={registration:{scope},addEventListener:(k,f)=>events[k]=f,clients:{claim:noop},skipWaiting(){skipped=true}}
 const caches={open:async()=>c,keys:async()=>['md-1216-215937','other-app'],delete:k=>deleted.push(k)}
 vm.runInNewContext(read('../../sw.js'),{self,caches,URL,Request,location:new URL(scope)})
 let wait;const waitUntil=p=>wait=p
 events.install({waitUntil});await wait;assert(!skipped)
 for(const [p,dest] of [['?mdf=1',''],['lab/index.html?from=sensor','lab/index.html'],['lab/?perf=1','lab/index.html']]){
  events.fetch({request:new Request(scope+p),respondWith:waitUntil});assert.equal(await wait,scope+dest)
 }
 events.message({data:{md:'apply-patch'},waitUntil});assert(skipped)
 events.activate({waitUntil});await wait;assert.deepEqual(deleted,['md-1216-215937'])
 console.log('PASS offline page routes, activation and cache isolation')
}
display().then(offline).catch(e=>{console.error(e);process.exitCode=1})
