// Generate the desktop variant without changing the Pages build.
const fs=require('node:fs'),path=require('node:path')
process.chdir(__dirname)
function replace(text,from,to){
 if(text.split(from).length!==2)throw Error('Game integration point changed: '+from)
 return text.replace(from,()=>to)
}
function page(name){
 return fs.readFileSync('../'+name,'utf8').replace(/<link [^>]*href="https:\/\/fonts\.[^>]+>/g,'')
}
fs.mkdirSync('web/lab',{recursive:true})
fs.mkdirSync('web/icons',{recursive:true})
for(const file of ['mdgl.js','icons/icon-512.png','icons/favicon-64.png','icons/apple-touch-icon.png'])fs.copyFileSync('../'+file,'web/'+file)
let main=page('index.html')
main=replace(main,'<link rel="manifest" href="manifest.webmanifest">','<script>window.mdDesktop=true</script>')
main=replace(main,'window.mdFirstGesture=()=>',`window.toggleDesktopScreen=()=>{
   const target=fsEl()?'win':'full';
   f.contentWindow.mdDisp?.set(target)
  };
  window.mdFirstGesture=()=>`)
main=main.replaceAll('href="about/"','href="https://oliver0708.github.io/meltdown-project/about/"')
fs.writeFileSync('web/index.html',main)
let lab=page('lab/index.html')
lab=replace(lab,'C 앉기 / 일어서기','Ctrl 누르는 동안 앉기 · C 앉기 전환')
lab=replace(lab,"if(!touch)addEventListener('beforeunload',guardLabExit);",'')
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
fs.writeFileSync('web/lab/index.html',lab)
