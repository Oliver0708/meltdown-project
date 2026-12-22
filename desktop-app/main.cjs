const {app, BrowserWindow, Menu, dialog, protocol, shell, session} = require('electron')
const {readFile} = require('node:fs/promises')
const path = require('node:path')
const {shortcut} = require('./input.cjs')
const origin = 'meltdown://game'
const root = path.join(__dirname, 'web')
const types = {html:'text/html; charset=utf-8',js:'text/javascript',png:'image/png'}
const assets = new Set(['/index.html','/lab/index.html','/mdgl.js','/icons/favicon-64.png','/icons/apple-touch-icon.png','/icons/icon-512.png'])
protocol.registerSchemesAsPrivileged([{scheme:'meltdown',privileges:{standard:true,secure:true,supportFetchAPI:true}}])
app.setAppUserModelId('io.github.oliver0708.meltdown')
let win
function launch(){
 win = new BrowserWindow({
  width:1366,height:820,minWidth:800,minHeight:500,backgroundColor:'#020804',
  icon:path.join(root,'icons/icon-512.png'),show:false,
  webPreferences:{sandbox:true,nodeIntegration:false,contextIsolation:true,webSecurity:true}
 })
 const wc=win.webContents
 win.once('ready-to-show',()=>win.show())
 wc.setWindowOpenHandler(({url})=>{
  if (/^https:\/\/oliver0708\.github\.io\/meltdown-project\/(about|v1|wallpaper)\/$/.test(url)) shell.openExternal(url).catch(console.error)
  return {action:'deny'}
 })
 wc.on('will-navigate', (e,url)=>{if(!url.startsWith(origin+'/'))e.preventDefault()})
 wc.on('will-attach-webview',e=>e.preventDefault())
 wc.on('before-input-event',(event,input)=>{
  const action=shortcut(input)
  if(!action)return
  event.preventDefault()
  if(action==='fullscreen')wc.executeJavaScript('window.toggleDesktopScreen?.()',true).catch(console.error)
 })
 let approved=false,asking=false
 win.on('close',e=>{
  if(approved)return
  e.preventDefault()
  if(asking)return
  asking=true
  dialog.showMessageBox(win,{type:'question',buttons:['계속하기','종료'],cancelId:0,defaultId:0,
   message:'프로젝트 멜트다운을 종료할까요?',detail:'저장하지 않은 작업과 진행 중인 게임은 사라집니다.'})
   .then(({response})=>{if(response===1){approved=true;win.close()}})
   .finally(()=>{asking=false})
 })
 wc.on('render-process-gone',(_,info)=>{
  if(approved||win.isDestroyed())return
  const restart=dialog.showMessageBoxSync(win,{type:'error',message:'화면 실행이 중단되었습니다.',detail:info.reason,buttons:['다시 시작','종료']})
  if(!restart)wc.reload()
  else {approved=true;win.close()}
 })
 win.loadURL(origin+'/index.html')
}
app.whenReady().then(()=>{
 Menu.setApplicationMenu(null)
 session.defaultSession.setPermissionRequestHandler((wc,permission,callback)=>callback(wc===win?.webContents&&['pointerLock','fullscreen','clipboard-sanitized-write'].includes(permission)))
 protocol.handle('meltdown',async request=>{
  const url=new URL(request.url),file=url.pathname==='/'?'/index.html':url.pathname
  if(url.host!=='game'||!assets.has(file))return new Response('',{status:404})
  const body=await readFile(path.join(root,file.slice(1)))
  return new Response(body,{headers:{'Content-Type':types[path.extname(file).slice(1)],'Content-Security-Policy':"default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'"}})
 })
 launch()
})
app.on('window-all-closed',()=>app.quit())
