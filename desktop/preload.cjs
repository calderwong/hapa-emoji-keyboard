const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('hapaDesktop',Object.freeze({
 memory:(action,request)=>ipcRenderer.invoke('palette:memory',action,request),
 getState:()=>ipcRenderer.invoke('palette:state'),
 setAlwaysOnTop:value=>ipcRenderer.invoke('palette:always-on-top',value),
 setDirty:value=>ipcRenderer.invoke('palette:dirty',value),
 copyText:text=>ipcRenderer.invoke('palette:copy',text),
 openExternal:url=>ipcRenderer.invoke('palette:external',url),
 onFocus:callback=>{if(typeof callback==='function')ipcRenderer.on('palette:focus',()=>callback());}
}));
