const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const {shortcut}=require('./input.cjs')
const page=fs.readFileSync(__dirname+'/web/lab/index.html','utf8')
const main=fs.readFileSync(__dirname+'/web/index.html','utf8')
for(const html of [page,main]){
 for(const [,body] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(body)
 assert(!html.includes('href="https://fonts.'))
}
assert(main.includes('window.mdDesktop=true'))
assert(fs.readFileSync(__dirname+'/main.cjs','utf8').includes('Menu.setApplicationMenu(null)'))
const handlers={},key={}
const h={BOOK:{},BAIT46:{pull:null,fall:null},state:'play',ended:false,reading:null,caught:false,hidden:null,crouch:false,gfxStart:null,touch:false,
 key,addEventListener:(k,f)=>handlers[k]=f,setCrouch:v=>h.crouch=v,drag:false}
const start=page.indexOf('let holdCtrl=false')
const a=page.indexOf("addEventListener('keydown'",start)
const b=page.indexOf("function wakeAudio",a)
assert(start>0&&a>start&&b>a)
vm.runInNewContext(page.slice(start,page.indexOf('const P=',start))+page.slice(a,b),h)
function send(code,down=true,ctrlKey=true){
 const type=down?'keyDown':'keyUp'
 assert.equal(shortcut({type,code,control:ctrlKey}),undefined)
 handlers[type.toLowerCase()]({code,ctrlKey,preventDefault(){}})
}
for(const code of ['KeyW','KeyA','KeyS','KeyD']){
 send('ControlLeft');send(code);assert(h.crouch&&key[code])
 send('ControlRight');send('ControlLeft',false);assert(h.crouch)
 send('ControlRight',false);assert(!h.crouch);send(code,false)
}
send('KeyC',true,false);send('ControlLeft');send('ControlLeft',false);assert(h.crouch)
send('KeyC',true,false);assert(!h.crouch)
h.BAIT46.pull={};send('KeyC',true,false);assert(!h.crouch);send('KeyC',false,false);h.BAIT46.pull=null;
send('ControlLeft');send('KeyW');h.relKeys();assert(!key.KeyW&&!h.crouch)
for(const code of ['F5','KeyR'])assert.equal(shortcut({type:'keyDown',code,control:true}),'block')
for(const code of ['F11','Enter'])assert.equal(shortcut({type:'keyDown',code,alt:code==='Enter'}),'fullscreen')
console.log('PASS desktop scripts, Ctrl+WASD, dual Ctrl, toggle, focus, reload and fullscreen')
const {bounds,config}=require('./screen.cjs')
const d={bounds:{x:-1920,y:0,width:1920,height:1080},workArea:{x:-1920,y:0,width:1920,height:1040},scaleFactor:1.5}
assert.deepEqual(bounds({mode:'borderless'},d),d.bounds)
assert.deepEqual(bounds(config({res:'1920x1080'}),d),{x:-1600,y:160,width:1280,height:720})
assert.equal(config({mode:'oops'}).mode,'win')
assert.equal(config({vsync:false}).vsync,false)
assert.equal(shortcut({type:'keyDown',code:'F10'}),'settings')
const host=fs.readFileSync(__dirname+'/web/shell.html','utf8')
new vm.Script(host.split('<script>')[1].split('</script>')[0])
h.localStorage={getItem:()=>JSON.stringify({KeyW:'KeyI',ControlLeft:'KeyV'})}
h.pcLoadKeys()
send('KeyW',true,false);assert(!key.KeyW)
send('KeyI',true,false);assert(key.KeyW)
send('KeyV',true,false);assert(h.crouch)
h.relKeys();assert(!h.crouch&&!key.KeyW)
const pause=page.slice(page.indexOf('window.pcPause='),page.indexOf("document.addEventListener('visibilitychange',()=>{if(document.hidden)top"))
let stamp=100
const p={window:{},document:{},performance:{now:()=>stamp},relKeys:h.relKeys,pausedMs:0,backgroundAt:null,now:()=>0,frameBudget(){},wakeAudio(){},reading:true}
vm.runInNewContext(pause,p)
p.window.pcPause(true);stamp+=120;p.window.pcPause(true);stamp+=20
p.window.pcPause(false);p.window.pcPause(false)
assert.equal(p.pausedMs,140)
assert.equal(p.backgroundAt,null)
console.log('PASS PC settings, display bounds, remapping and pause timing')
const listeners=page.slice(page.indexOf('window.pcPause='),page.indexOf('let drag=false;',page.indexOf('window.pcPause=')))
const events=[]
vm.runInNewContext(listeners,{window:{},document:{addEventListener(){}},addEventListener:k=>events.push(k),wakeAudio(){}})
assert.deepEqual(events,['pointerdown','keydown','touchend'])
