// Generate the desktop variant without changing the Pages build.
const fs=require('node:fs'),path=require('node:path')
process.chdir(__dirname)
function replace(text,from,to){
 if(text.split(from).length!==2)throw Error('Game integration point changed: '+from)
 return text.replace(from,()=>to)
}
function page(name){
 return fs.readFileSync('../'+name,'utf8').replace(/\r\n?/g,'\n').replace(/<link [^>]*href="https:\/\/fonts\.[^>]+>/g,'')
}
fs.mkdirSync('web/lab',{recursive:true})
fs.mkdirSync('web/shift',{recursive:true})
fs.writeFileSync('web/shift/index.html',page('shift/index.html'))
fs.mkdirSync('web/icons',{recursive:true})
for(const file of ['mdgl.js','icons/icon-512.png','icons/favicon-64.png','icons/apple-touch-icon.png'])fs.copyFileSync('../'+file,'web/'+file)
let main=page('index.html')
main=replace(main,'<link rel="manifest" href="manifest.webmanifest">','<script>window.mdDesktop=true</script>')
main=main.replaceAll('href="about/"','href="https://oliver0708.github.io/meltdown-project/about/"')
fs.copyFileSync("shell.html","web/shell.html")
main=replace(main,"sync(mode){current=mode;","sync(mode){resolution=LSg('res')||'auto';current=mode;")
main=main.replaceAll("(Esc로 복귀)","· F10 PC 설정 · F11 전체화면 전환").replaceAll("Esc returns to windowed.","F10 PC settings · F11 fullscreen.")
fs.writeFileSync('web/index.html',main)
let lab=page('lab/index.html')
lab=replace(lab,'C 앉기 / 일어서기','Ctrl 누르는 동안 앉기 · C 앉기 전환')
lab=replace(lab,"if(!touch)addEventListener('beforeunload',guardLabExit);",'')
lab=replace(lab,'const mobileLab=!window.mdDesktop','const mobileLab=false')
lab=replace(lab,'let ctrlHintTimer;',`let holdCtrl=false
function releaseCtrl(){
 if(!holdCtrl)return
 holdCtrl=false
 if(!hidden&&!caught)setCrouch(false)
}
let ctrlHintTimer;`)
lab=replace(lab,"if((e.code==='ControlLeft'||e.code==='ControlRight')&&!e.repeat)ctrlHint();",`if((e.code==='ControlLeft'||e.code==='ControlRight')&&!e.repeat&&!reading&&!hidden&&!crouch){
  holdCtrl=true;setCrouch(true)
 }`)
lab=replace(lab,"['KeyS','KeyD','KeyF','KeyA','KeyE','KeyC']","['KeyW','KeyS','KeyD','KeyF','KeyA','KeyE','KeyC']")
lab=replace(lab,'key[e.code]=false}',"key[e.code]=false;if(!key.ControlLeft&&!key.ControlRight)releaseCtrl()}")
lab=replace(lab,'function relKeys(){','function relKeys(){releaseCtrl();')
lab=replace(lab,'if(crouch&&(key.ShiftLeft||key.ShiftRight))','if(crouch&&!holdCtrl&&(key.ShiftLeft||key.ShiftRight))')
lab=replace(lab,'h.back=[P.x,P.z,crouch]','h.back=[P.x,P.z,crouch&&!holdCtrl]')
lab=replace(lab,'[0,30,60,120]','[0,30,60,90,120,144,165,240]')
lab=replace(lab,'<option value="120">120 FPS</option>',[90,120,144,165,240].map(n=>`<option value="${n}">${n} FPS</option>`).join(''))
lab=replace(lab,'const HQ=!touch,displayPR=', 'const HQ=!touch;let displayPR=')
const a=lab.indexOf("addEventListener('keydown',e=>{\n if(gfxStart!==null)")
const b=lab.indexOf('function relKeys()',a)
if(a<0||b<a)throw Error('Missing lab input')
const input=lab.slice(a,b).replaceAll('e.code','code').replaceAll('e=>{','e=>{const code=pcCode(e.code);if(!code)return;')
 .replace('!e.ctrlKey&&!e.metaKey','!key.ControlLeft&&!key.ControlRight&&!e.metaKey')
lab=lab.slice(0,a)+input+lab.slice(b)
lab=replace(lab,'let holdCtrl=false',`let holdCtrl=false,pcKeys={}
function pcLoadKeys(){
 try{pcKeys=JSON.parse(localStorage.getItem('pc.keys.4'))||{}}catch{}
}
pcLoadKeys()
function pcCode(code){
 const left=code.replace(/^(Shift|Control)Right$/,'$1Left')
 for(const action in pcKeys)if(pcKeys[action]===left)return action===left?code:action
 return pcKeys[left]?'':code
}`)
const i=lab.indexOf("document.addEventListener('visibilitychange',syncLandscape);")
const j=lab.indexOf("['pointerdown','keydown','touchend']",i)
if(i<0||j<i)throw Error('Missing lab focus')
lab=lab.slice(0,i)+`
window.pcRefresh=()=>{
 pcLoadKeys()
 gfx=graphicsPrefs(JSON.parse(localStorage.getItem(gfxKey)||'{}'))
 $('gfxFPS').value=String(gfx.fps)
 displayPR=localStorage.getItem('mdv2-res')==='auto'?Math.min(top.devicePixelRatio||1,1.75):1
 maxPR=displayPR*gfx.scale;pixelRatio(maxPR)
 lastPeriod=nextDraw=0
}
window.pcPause=on=>{
 if(on){
  if(backgroundAt===null)backgroundAt=performance.now()
  relKeys();document.exitPointerLock?.()
 }else if(backgroundAt!==null){
  pausedMs+=performance.now()-backgroundAt;backgroundAt=null
  lastT=now();lastPeriod=nextDraw=0;frameBudget(1);wakeAudio()
  if(!reading&&gfxStart===null)relock()
 }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)top.pcLostFocus()});
`+lab.slice(j)
lab=replace(lab,'if(turnBlocked||document.hidden){scareFinish3();scareWatchClear3();lastT=t;', 'if(backgroundAt!==null||document.hidden){scareFinish3();scareWatchClear3();lastT=t;')
lab=replace(lab,'Ctrl 누르는 동안 앉기 · C 앉기 전환','F10 PC 설정 · 조작 키 변경')
lab=replace(lab,"(touch?'':'E · ')","(touch?'':pcName('KeyE')+' · ')")
lab=replace(lab,'function pcLoadKeys(){',`function pcName(action){return (pcKeys[action]||action).replace(/^Key|Left$/g,'')}
function pcLoadKeys(){`)
lab=replace(lab,"||{}}catch{}\n}\npcLoadKeys()",`||{}}catch{}
 if(typeof document!=='undefined'){
  const hint=document.getElementById('help')
  if(hint)hint.textContent=['KeyW','KeyA','KeyS','KeyD'].map(pcName).join('/')+' 이동 · '+pcName('KeyE')+' 상호작용 · '+pcName('KeyF')+' 손전등 · '+pcName('KeyJ')+' 수첩 · '+pcName('ShiftLeft')+' 달리기 · '+pcName('ControlLeft')+' 앉기 유지 · '+pcName('KeyC')+' 앉기 전환 · F10 PC 설정'
 }
}
pcLoadKeys()`)
lab=replace(lab,'let pausedMs=0,backgroundAt=null;',`let pausedMs=0,backgroundAt=null;
queueMicrotask(()=>top.pcLabReady?.())`)
fs.writeFileSync('web/lab/index.html',lab)
fs.copyFileSync('../lab/operator27.js','web/lab/operator27.js')
fs.copyFileSync('../lab/threat33.js','web/lab/threat33.js')
fs.copyFileSync('../lab/locker37.js','web/lab/locker37.js')
fs.cpSync('../lab/photos53','web/lab/photos53',{recursive:true})
fs.copyFileSync('../lab/LOCKER37-CREDITS.md','web/lab/LOCKER37-CREDITS.md')
fs.copyFileSync('../lab/THREAT33-CREDITS.md','web/lab/THREAT33-CREDITS.md')
