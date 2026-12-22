const {contextBridge,ipcRenderer}=require('electron')
if(process.isMainFrame)contextBridge.exposeInMainWorld('pc',{
 update:action=>ipcRenderer.invoke('pc-update',action),
 state:()=>ipcRenderer.invoke('pc-state'),
 apply:p=>ipcRenderer.invoke('pc-apply',p),
 listen:fn=>ipcRenderer.on('pc-event',(_,event)=>fn(event))
})
