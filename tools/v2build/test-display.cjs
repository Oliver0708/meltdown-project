// node tools/v2build/test-display.cjs — 창/설치 앱 API 모의 검사
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(__dirname+'/'+p,'utf8')
const head=read('disp_head.js'),root=read('../../index.html')
for(const name of ['disp_head','disp','splash','labgate','wp'])assert(root.includes(read(name+'.js')),name)
const noop=()=>{},scope='https://oliver0708.github.io/meltdown-project/'
async function display(){
 const events={},listen=(k,f)=>events[k]=f,storage=new Map()
 const localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
 const reg={addEventListener:listen,update:async()=>{}}
 let nav,patch=0,reloaded=0,box,frame,confirm=false,periodic
 const sw={controller:{},register:async()=>reg,addEventListener:listen}
 const location=new URL(scope+'?a=1#r=abc');location.reload=()=>reloaded++
 const buttons=[{},{}]
 const document={head:{appendChild:noop},getElementById:()=>null,querySelectorAll:()=>[],write:noop,addEventListener:listen,
  documentElement:{requestFullscreen:async options=>{nav=options.navigationUI;document.fullscreenElement=document.documentElement}},
  exitFullscreen:async()=>{document.fullscreenElement=null},
  createElement:()=>({addEventListener:noop,style:{},setAttribute:noop,contentWindow:{postMessage:noop},remove(){this.isConnected=false},querySelectorAll:()=>buttons.map(b=>Object.assign(b,{style:{}}))}),
  body:{style:{},appendChild(o){o.isConnected=true;if(o.id==='mdHostF')frame=o;else box=o}}}
 const h={document,location,URL,localStorage,innerWidth:1600,innerHeight:900,navigator:{serviceWorker:sw,onLine:true},
  addEventListener:listen,setInterval:f=>periodic=f,setTimeout:noop,matchMedia:()=>({matches:false}),confirm:()=>confirm,alert:noop}
 h.top=h.self=h.window=h;vm.runInNewContext(head,h)
 assert.equal(frame.style.width,'1600px');assert(frame.src.endsWith('?a=1&mdf=1#r=abc'))
 const child={parent:h,__mdFrame:true,localStorage,matchMedia:h.matchMedia,location,document,dispatchEvent:noop,Event,setTimeout:noop}
 child.window=child;vm.runInNewContext(read('disp.js'),child)
 for(const [w,height] of [[1600,900],[2048,1015],[1280,800]]){
  h.innerWidth=w;h.innerHeight=height
  for(const [res] of child.mdDisp.RES){
   for(const mode of ['win','borderless','full']){
    child.mdDisp.set(mode,res);await Promise.resolve()
    const width=parseInt(frame.style.width),rh=parseInt(frame.style.height)
    assert.equal(width,res==='auto'?w:+res.split('x')[0])
    const [sx,sy=sx]=frame.style.transform.match(/scale\(([^)]+)\)/)[1].split(',').map(Number)
    assert.equal(!!document.fullscreenElement,mode!=='win')
    if(mode==='borderless')assert.equal(nav,'hide')
    if(mode==='full'){assert.equal(sx,sy);assert(width*sx<=w+.01&&rh*sy<=height+.01)}
    else{assert(Math.abs(width*sx-w)<.01);assert(Math.abs(rh*sy-height)<.01)}
   }
   await document.exitFullscreen();events.fullscreenchange()
   assert.equal(storage.get('mdv2-disp16'),'win')
  }
 }
 document.documentElement.requestFullscreen=async()=>{throw Error('denied')}
 child.mdDisp.set('full');await new Promise(r=>setImmediate(r));assert.equal(storage.get('mdv2-disp16'),'win')
 reg.waiting={postMessage:m=>{assert.equal(m.md,'apply-patch');patch++}}
 await events.load();assert(box.isConnected)
 buttons[1].onclick();assert(!box.isConnected);periodic();assert(box.isConnected)
 buttons[0].onclick();assert.equal(patch,0);confirm=true;buttons[0].onclick();assert.equal(patch,1)
 assert.equal(reloaded,0);events.controllerchange();assert.equal(reloaded,1)
 console.log('PASS 45 display combinations, Esc, denied request, defer, confirm and reload')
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
async function install(){
 const block=root.slice(root.indexOf('// 앱 설치 요청은'),root.indexOf('// ── 배경화면 추가 기능'))
 assert(block.includes('event.prompt()')&&!/DL\.save|Blob|\.download|InternetShortcut/.test(block))
 const host={navigator:{userAgent:'Windows'},addEventListener:(k,f)=>ev[k]=f,location:new URL(scope)}
 const ev={},button={addEventListener:host.addEventListener},note={setAttribute:noop}
 const w={__mdFrame:true,MD_LANG:'ko'}
 vm.runInNewContext(block,{window:w,parent:host,location:host.location,navigator:host.navigator,$v:k=>k==='vInstall'?button:note})
 await ev.click();assert(note.textContent.includes('Edge'))
 assert.equal(button.textContent,'설치 방법')
 host.navigator.userAgent='Edg/140';await ev.click();assert(note.textContent.includes('기타 도구'))
 host.navigator.userAgent='Chrome/140';await ev.click();assert(note.textContent.includes('전송'))
 host.navigator.install=async()=>{throw {name:'AbortError'}}
 await ev.click();assert(note.textContent.includes('취소'));assert(!button.disabled)
 host.navigator.install=async()=>{}
 await ev.click();assert(note.textContent.includes('열었어요'))
 delete host.navigator.install
 let n=0
 host.__mdDIP={prompt:async()=>{n++;return {outcome:'dismissed'}}}
 ev.beforeinstallprompt();assert.equal(button.textContent,'설치')
 await ev.click();assert(note.textContent.includes('취소'))
 await ev.click();assert.equal(n,1)
 host.__mdDIP={prompt:async()=>{throw Error('unsupported')}}
 await ev.click();assert(note.textContent.includes('Chrome'))
 host.__mdDIP={prompt:async()=>{n++},userChoice:Promise.resolve({outcome:'accepted'})}
 await ev.click();ev.appinstalled();assert(button.disabled);assert.equal(n,2)
 console.log('PASS installation unavailable, cancelled, denied, accepted and installed')
}
display().then(install).then(offline).catch(e=>{console.error(e);process.exitCode=1})
