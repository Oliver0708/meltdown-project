const {createHash}=require('node:crypto')
const {createReadStream}=require('node:fs')
const name='Project-Meltdown-Setup.exe'
async function verify(file,expected){
 const hash=createHash('sha512')
 for await(const block of createReadStream(file))hash.update(block)
 if(hash.digest('base64')!==expected)throw Error('Installer checksum mismatch')
}
function installed(app,platform=process.platform,env=process.env){
 return platform==='win32'&&app.isPackaged&&!env.PORTABLE_EXECUTABLE_FILE&&!env.PORTABLE_EXECUTABLE_DIR
}
function updates(updater,notify,confirm,backup=async()=>{}){
 let notes='',size=0
 let status={phase:'idle'},expected,file
 function set(phase,data={}){
  status={phase,...data}
  if(data.version)Object.assign(status,{notes,size})
  notify()
 }
 function fail(err){
  console.error('Windows update:',err.message)
  set('error',{stage:status.phase})
 }
 updater.autoDownload=false
 updater.autoInstallOnAppQuit=false
 updater.allowPrerelease=true
 updater.allowDowngrade=false
 updater.disableDifferentialDownload=true
 updater.on('error',fail)
 updater.on('download-progress',p=>{
  const percent=Math.max(0,Math.min(100,Math.floor(Number(p.percent)||0)))
  if(status.phase==='loading'&&percent!==status.percent)set('loading',{version:status.version,percent})
 })
 async function run(action){
  try{
   if(action==='check'&&['idle','current','error'].includes(status.phase)){
    set('checking')
    const result=await updater.checkForUpdates()
    if(!result)throw Error('Update feed unavailable')
    if(!result.isUpdateAvailable)return set('current')
    const {version,files}=result.updateInfo
    const setup=files?.find(f=>f.url===name)
    if(!setup||!setup.sha512||files.length!==1)throw Error('Unexpected installer metadata')
    expected=setup.sha512
    size=Number(setup.size)||0
    notes=String(result.updateInfo.releaseNotes||'').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim().slice(0,700)
    set('available',{version})
   }else if(action==='download'&&status.phase==='available'){
    const {version}=status
    set('loading',{version,percent:0})
    ;[file]=await updater.downloadUpdate()
    await verify(file,expected)
    set('ready',{version})
   }else if(action==='install'&&status.phase==='ready'){
    const {version}=status
    set('confirming',{version})
    if(!await confirm(version))return set('ready',{version})
    await verify(file,expected)
    set('backup',{version})
    await backup()
    await verify(file,expected)
    set('installing',{version})
    updater.quitAndInstall(true,true)
   }
  }catch(err){fail(err)}
 }
 return {run,status:()=>status}
}
module.exports={installed,updates}
