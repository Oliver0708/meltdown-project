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
const h={BOOK:{},state:'play',ended:false,reading:null,caught:false,hidden:null,crouch:false,gfxStart:null,touch:false,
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
send('ControlLeft');send('KeyW');h.relKeys();assert(!key.KeyW&&!h.crouch)
for(const code of ['F5','KeyR'])assert.equal(shortcut({type:'keyDown',code,control:true}),'block')
for(const code of ['F11','Enter'])assert.equal(shortcut({type:'keyDown',code,alt:code==='Enter'}),'fullscreen')
console.log('PASS desktop scripts, Ctrl+WASD, dual Ctrl, toggle, focus, reload and fullscreen')
