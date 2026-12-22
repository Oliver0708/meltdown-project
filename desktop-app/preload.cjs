const {contextBridge,ipcRenderer}=require('electron')
if(process.isMainFrame)contextBridge.exposeInMainWorld('pc',{
 state:()=>ipcRenderer.invoke('pc-state'),
 apply:p=>ipcRenderer.invoke('pc-apply',p),
 listen:fn=>ipcRenderer.on('pc-event',(_,event)=>fn(event))
})
