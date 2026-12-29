const {app, BaseWindow, WebContentsView, screen, ipcMain, Menu, dialog, protocol, shell, session} = require('electron')
const {readFile} = require('node:fs/promises')
const path = require('node:path')
const {shortcut} = require('./input.cjs')
const origin = 'meltdown://game'
const root = path.join(__dirname, 'web')
const types = {html:'text/html; charset=utf-8',js:'text/javascript',png:'image/png'}
const assets = new Set(['/shell.html','/index.html','/lab/index.html','/shift/index.html','/mdgl.js','/icons/favicon-64.png','/icons/apple-touch-icon.png','/icons/icon-512.png'])
protocol.registerSchemesAsPrivileged([{scheme:'meltdown',privileges:{standard:true,secure:true,supportFetchAPI:true}}])
app.setAppUserModelId('io.github.oliver0708.meltdown')
const {config,bounds}=require('./screen.cjs')
const {readFileSync,writeFileSync}=require('node:fs')
const settings=path.join(app.getPath('userData'),'display.json')
// Keep a bounded diagnostic trail outside the application bundle. Never store project data or paths.
const faultFile=path.join(app.getPath('userData'),'faults.json')
function recordFault(kind,reason,code){
 try{
  let rows=[]
  try{const saved=JSON.parse(readFileSync(faultFile,'utf8'));if(Array.isArray(saved))rows=saved.slice(-29)}catch{}
  rows.push({at:new Date().toISOString(),version:app.getVersion(),kind,
   reason:String(reason||'unknown').replace(/[^a-z0-9_-]/gi,'').slice(0,40),code:Number(code)||0})
  writeFileSync(faultFile,JSON.stringify(rows))
 }catch{}
}
process.on('uncaughtExceptionMonitor',err=>recordFault('main',err.name))
app.on('child-process-gone',(_,details)=>{if(details.reason!=='clean-exit')recordFault(details.type,details.reason,details.exitCode)})
let prefs=config()
try{prefs=config(JSON.parse(readFileSync(settings,'utf8')))}catch{}
const activeVsync=prefs.vsync
if(!activeVsync)app.commandLine.appendSwitch('disable-gpu-vsync')
const {installed,updates}=require('./updates.cjs')
let win,view,previous,asking=false,manager
const {snapshot,previousFile}=require('./recovery.cjs')
const recoveryRoot=path.join(app.getPath('userData'),'recovery')
const recoveryPath=previousFile(recoveryRoot)
const isRecovery=process.execPath.toLowerCase()===recoveryPath.toLowerCase()
function canRecover(){return !isRecovery&&require('node:fs').existsSync(recoveryPath)}
function updateState(){
 return {current:app.getVersion(),recoverable:canRecover(),isRecovery,...(manager?.status()||{phase:'manual'})}
}
async function confirmInstall(version){
 if(asking)return false
 asking=true
 try{
  send('pause')
  const {response}=await dialog.showMessageBox(win,{type:'question',buttons:['나중에','설치 후 다시 시작'],cancelId:0,defaultId:0,
   message:version+' 업데이트를 설치할까요?',detail:'현재 버전의 실행 파일을 백업한 뒤 앱을 다시 시작합니다. 음악과 지하실 진행을 먼저 저장하세요. 미서명 테스트판입니다.'})
  return response===1
 }finally{asking=false}
}
function display(){return screen.getAllDisplays().find(d=>d.id===prefs.monitor)||screen.getPrimaryDisplay()}
function state(){
 return {...prefs,monitor:display().id,activeVsync,displays:screen.getAllDisplays().map((d,i)=>({
  id:d.id,label:d.label||'Display '+(i+1),hz:d.displayFrequency,
  width:Math.round(d.bounds.width*d.scaleFactor),height:Math.round(d.bounds.height*d.scaleFactor)
 }))}
}
function send(event){if(view&&!view.webContents.isDestroyed())view.webContents.send('pc-event',event)}
function save(){writeFileSync(settings,JSON.stringify(prefs))}
function fit(){
 const {width,height}=win.getContentBounds()
 view.setBounds({x:0,y:0,width,height})
}
function rebuild(){
 const d=display(),old=win
 if(old&&old.isDestroyed())return
 if(old&&old.isResizable()&&!old.isFullScreen()&&!old.isMaximized())previous=old.getBounds()
 const normal=prefs.mode==='win',full=prefs.mode==='full'
 const target=bounds(prefs,d,previous&&screen.getDisplayMatching(previous).id===d.id?previous:null)
 const current=new BaseWindow({...target,frame:normal,show:false,resizable:normal||full,thickFrame:normal,fullscreenable:true,
  title:'PROJECT MELTDOWN',backgroundColor:'#020804',icon:path.join(root,'icons/icon-512.png')})
 if(normal)current.setMinimumSize(Math.min(800,d.workArea.width),Math.min(500,d.workArea.height))
 current.on('resize',()=>{if(win===current)fit()})
 current.on('moved',()=>{
  if(win!==current||!normal)return
  const id=screen.getDisplayMatching(current.getBounds()).id
  if(id!==prefs.monitor){prefs.monitor=id;save();send('displays')}
 })
 current.on('blur',()=>{if(win===current)send('pause')})
 current.on('close',e=>{
  if(win!==current||manager?.status().phase==='installing')return
  e.preventDefault()
  if(asking)return
  asking=true
  send('pause')
  dialog.showMessageBox(current,{type:'question',buttons:['계속하기','종료'],cancelId:0,defaultId:0,
   message:'프로젝트 멜트다운을 종료할까요?',detail:'저장하지 않은 작업은 사라집니다. 지하실은 마지막 체크포인트에서 이어집니다.'})
   .then(({response})=>{if(response===1){view.webContents.close();win.destroy()}})
   .finally(()=>{asking=false})
 })
 win=current
 if(old)old.contentView.removeChildView(view)
 current.contentView.addChildView(view)
 current.setBounds(target)
 if(full)current.setFullScreen(true)
 current.show()
 fit()
 view.webContents.focus()
 if(old)old.destroy()
}
function launch(){
 view=new WebContentsView({webPreferences:{preload:path.join(__dirname,'preload.cjs'),sandbox:true,nodeIntegration:false,contextIsolation:true,webSecurity:true}})
 view.setBackgroundColor('#020804')
 const wc=view.webContents
 function trusted(event){
  if(event.sender!==wc||event.senderFrame!==wc.mainFrame||event.senderFrame.url!==origin+'/shell.html')throw Error('Unexpected frame')
 }
 if(installed(app)&&!isRecovery){
  const {autoUpdater}=require('electron-updater')
  manager=updates(autoUpdater,()=>send('update'),confirmInstall,()=>snapshot(path.dirname(process.execPath),recoveryRoot,app.getVersion()))
  wc.once('did-finish-load',()=>setTimeout(()=>manager.run('check'),3500))
 }
 ipcMain.handle('pc-update',(e,action)=>{
  trusted(e)
  if(action==='recovery'&&canRecover())shell.showItemInFolder(recoveryPath)
  if(!asking&&['check','download','install'].includes(action))manager?.run(action)
  return updateState()
 })
 ipcMain.handle('pc-state',e=>{trusted(e);return state()})
 ipcMain.handle('pc-apply',(e,raw)=>{
  trusted(e)
  const next=config(raw,prefs)
  if(!screen.getAllDisplays().some(d=>d.id===next.monitor))next.monitor=screen.getPrimaryDisplay().id
  const changed=next.mode!==prefs.mode||next.monitor!==prefs.monitor||next.res!==prefs.res
  const before=prefs
  prefs=next
  try{if(changed)rebuild();save()}catch(err){prefs=before;rebuild();throw err}
  return state()
 })
 screen.on('display-removed',(_,d)=>{
  if(prefs.monitor===d.id){prefs.monitor=screen.getPrimaryDisplay().id;rebuild();save()}
  send('displays')
 })
 screen.on('display-added',()=>send('displays'))
 screen.on('display-metrics-changed',(_,d,changes)=>{
  if(display().id===d.id&&changes.some(x=>['bounds','scaleFactor'].includes(x))&&prefs.mode!=='win')rebuild()
  send('displays')
 })
 prefs.monitor=display().id
 rebuild()
 wc.setWindowOpenHandler(({url})=>{
  if (/^https:\/\/oliver0708\.github\.io\/meltdown-project\/(about|v1|wallpaper)\/$/.test(url)) shell.openExternal(url).catch(console.error)
  return {action:'deny'}
 })
 wc.on('will-navigate', e=>e.preventDefault())
 wc.on('will-attach-webview',e=>e.preventDefault())
 wc.on('before-input-event',(event,input)=>{
  const action=shortcut(input)
  if(!action)return
  event.preventDefault()
  if(action!=='block')send(action)
 })
 wc.on('unresponsive',()=>recordFault('renderer','unresponsive'))
 wc.on('render-process-gone',(_,info)=>{
  recordFault('renderer',info.reason,info.exitCode)
  if(win.isDestroyed())return
  const restart=dialog.showMessageBoxSync(win,{type:'error',message:'화면 실행이 중단되었습니다.',detail:info.reason,buttons:canRecover()?['다시 시작','종료','이전 버전 폴더 열기']:['다시 시작','종료'],cancelId:1})
  if(!restart)wc.reload()
  else {if(restart===2&&canRecover())shell.showItemInFolder(recoveryPath);win.destroy()}
 })
 wc.loadURL(origin+'/shell.html')
}
app.whenReady().then(()=>{
 Menu.setApplicationMenu(null)
 session.defaultSession.setPermissionRequestHandler((wc,permission,callback,details)=>{
  const editor=details?.requestingUrl?.split(/[?#]/)[0]===origin+'/index.html'
  callback(wc===view?.webContents&&(['pointerLock','fullscreen','clipboard-sanitized-write'].includes(permission)||(permission==='midi'&&editor)))
 })
 protocol.handle('meltdown',async request=>{
  const url=new URL(request.url),file=url.pathname==='/'?'/index.html':url.pathname
  if(url.host!=='game'||!assets.has(file))return new Response('',{status:404})
  const body=await readFile(path.join(root,file.slice(1)))
  return new Response(body,{headers:{'Content-Type':types[path.extname(file).slice(1)],'Content-Security-Policy':"default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'"}})
 })
 launch()
})
app.on('window-all-closed',()=>app.quit())
