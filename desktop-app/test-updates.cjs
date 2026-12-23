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
 const fs=require('node:fs'),path=require('node:path')
 const {parts,previousFile,snapshot}=require('./recovery.cjs')
 const dir=fs.mkdtempSync(path.resolve('test-recovery-')),root=path.join(dir,'backup')
 try{
  for(const name of [...parts,'locales/en-US.pak','private.txt']){
   const f=path.join(dir,name);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,'old')
  }
  await snapshot(dir,root,'12')
  assert(!fs.existsSync(path.join(root,'previous','private.txt')))
  fs.unlinkSync(path.join(dir,'resources/app.asar'))
  await assert.rejects(snapshot(dir,root,'13'))
  assert.equal(fs.readFileSync(previousFile(root),'utf8'),'old')
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
 const setup={url:'Project-Meltdown-Setup.exe',sha512:createHash('sha512').update(readFileSync(__filename)).digest('base64')}
 let newer=false,agree=false,downloads=0,starts=0
 api.checkForUpdates=async()=>({isUpdateAvailable:newer,updateInfo:{version:'3.0.0-alpha.8',files:[setup],releaseNotes:'<b>테스트</b>'}})
 api.downloadUpdate=async()=>{downloads++;api.emit('download-progress',{percent:45});return [__filename]}
 api.quitAndInstall=(silent,reopen)=>{assert(silent&&reopen);starts++}
 const history=[]
 const u=updates(api,()=>history.push(u.status()),async()=>agree)
 assert(!api.autoDownload&&!api.autoInstallOnAppQuit&&!api.allowDowngrade&&api.allowPrerelease)
 await u.run('check');assert.equal(u.status().phase,'current')
 newer=true;await u.run('check');assert.equal(u.status().phase,'available');assert.equal(u.status().notes,'테스트')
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
