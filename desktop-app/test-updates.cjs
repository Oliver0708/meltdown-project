const {EventEmitter}=require('node:events')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {createHash}=require('node:crypto')
const {updates,installed}=require('./updates.cjs')
async function test(){
 const app={isPackaged:true}
 assert(installed(app,'win32',{}))
 assert(!installed(app,'win32',{PORTABLE_EXECUTABLE_FILE:'portable.exe'}))
 assert(!installed({isPackaged:false},'win32',{}))
 const api=new EventEmitter()
 const setup={url:'Project-Meltdown-Setup.exe',sha512:createHash('sha512').update(readFileSync(__filename)).digest('base64')}
 let newer=false,agree=false,downloads=0,starts=0
 api.checkForUpdates=async()=>({isUpdateAvailable:newer,updateInfo:{version:'3.0.0-alpha.8',files:[setup]}})
 api.downloadUpdate=async()=>{downloads++;api.emit('download-progress',{percent:45});return [__filename]}
 api.quitAndInstall=(silent,reopen)=>{assert(silent&&reopen);starts++}
 const history=[]
 const u=updates(api,()=>history.push(u.status()),async()=>agree)
 assert(!api.autoDownload&&!api.autoInstallOnAppQuit&&!api.allowDowngrade&&api.allowPrerelease)
 await u.run('check');assert.equal(u.status().phase,'current')
 newer=true;await u.run('check');assert.equal(u.status().phase,'available')
 await u.run('install');assert.equal(downloads+starts,0)
 await Promise.all([u.run('download'),u.run('download')])
 assert.equal(downloads,1);assert(history.some(x=>x.percent===45))
 await u.run('install');assert.equal(starts,0);assert.equal(u.status().phase,'ready')
 agree=true;await u.run('install');assert.equal(starts,1)
 const log=console.error
 try{
  console.error=()=>{}
  api.emit('error',new Error('offline'));assert.equal(u.status().phase,'error')
  setup.sha512='bad';await u.run('check');await u.run('download')
  assert.equal(u.status().phase,'error');await u.run('install');assert.equal(starts,1)
 }finally{console.error=log}
 console.log('PASS update availability, opt-in, progress, cancellation, restart, offline and checksum rejection')
}
test().catch(e=>{console.error(e);process.exitCode=1})
