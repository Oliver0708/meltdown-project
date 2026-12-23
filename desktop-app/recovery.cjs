// Keep only the packaged runtime, never arbitrary files from a user-selected install folder.
const fs=require('node:fs/promises'),path=require('node:path')
const exe='Project Meltdown.exe'
const parts=[exe,'resources/app.asar','icudtl.dat','resources.pak','chrome_100_percent.pak','chrome_200_percent.pak','v8_context_snapshot.bin','ffmpeg.dll']
const extras=['LICENSE.electron.txt','LICENSES.chromium.html','d3dcompiler_47.dll','dxcompiler.dll','dxil.dll','electron_wer.dll','snapshot_blob.bin','version','vk_swiftshader.dll','vk_swiftshader_icd.json','vulkan-1.dll','resources/app-update.yml']
const previousFile=root=>path.join(root,'previous',exe)
async function snapshot(source,root,version){
 const pending=path.join(root,'pending'),previous=path.dirname(previousFile(root)),retired=path.join(root,'retired')
 await fs.mkdir(root,{recursive:true})
 await fs.rm(pending,{recursive:true,force:true})
 await fs.mkdir(path.join(pending,'resources'),{recursive:true})
 await fs.mkdir(path.join(pending,'locales'))
 async function copy(name,optional=false){
  const from=path.join(source,name),dest=path.join(pending,name)
  let meta
  try{meta=await fs.lstat(from)}catch(e){if(optional&&e.code==='ENOENT')return;throw e}
  if(!meta.isFile()||meta.size===0)throw Error('Invalid recovery source')
  await fs.copyFile(from,dest)
  if((await fs.stat(dest)).size!==meta.size)throw Error('Incomplete backup')
 }
 for(const name of parts)await copy(name)
 for(const name of extras)await copy(name,true)
 const locales=(await fs.readdir(path.join(source,'locales'))).filter(x=>/^[a-zA-Z0-9_-]+\.pak$/.test(x))
 if(!locales.length)throw Error('Missing locale files')
 for(const name of locales)await copy('locales/'+name)
 await fs.writeFile(path.join(pending,'recovery-version.txt'),version)
 await fs.rm(retired,{recursive:true,force:true})
 let moved=false
 try{await fs.rename(previous,retired);moved=true}catch(e){if(e.code!=='ENOENT')throw e}
 try{await fs.rename(pending,previous)}catch(e){if(moved)await fs.rename(retired,previous);throw e}
 await fs.rm(retired,{recursive:true,force:true}).catch(()=>{})
}
module.exports={snapshot,previousFile,parts}
