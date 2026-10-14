import {app,BrowserWindow,Menu,protocol,session,ipcMain,clipboard,dialog,shell,screen} from 'electron';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join,dirname,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {ENTRY,appURL,resourceFor,navigationAllowed,externalURLs,clipboardText,preferences} from './policy.mjs';
import {createMemoryBridge} from './memory-bridge.mjs';
const memoryBridge=createMemoryBridge();
const ROOT=fileURLToPath(new URL('../',import.meta.url));
app.setName('Hapa Emoji Keyboard');
protocol.registerSchemesAsPrivileged([{scheme:'hapa-emoji',privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true}}]);
app.enableSandbox();
let win,prefs=preferences(),saveTimer,saveChain=Promise.resolve(),quitting=false,externalBusy=false;
let draftDirty=false,discardApproved=false,quitPrompt=false;
async function confirmDraftQuit(){if(quitPrompt)return;quitPrompt=true;try{const result=await dialog.showMessageBox(win,{type:'question',title:'Unsaved Emoji String',message:'Keep editing your unsaved changes?',detail:'Save the string or search term before quitting. Previously saved revisions are retained.',buttons:['Keep editing','Quit without saving'],defaultId:0,cancelId:0});if(result.response===1){discardApproved=true;app.quit();}}finally{quitPrompt=false;}}
const prefPath=join(app.getPath('userData'),'palette-preferences.json');
function queueSave(){const bytes=JSON.stringify(prefs,null,2);saveChain=saveChain.then(async()=>{await mkdir(dirname(prefPath),{recursive:true});await writeFile(prefPath,bytes,{mode:0o600});}).catch(()=>{if(win&&!win.isDestroyed())win.webContents.send('palette:save-error');});return saveChain;}
function remember(){if(win&&!win.isDestroyed())prefs.bounds=win.getBounds();clearTimeout(saveTimer);saveTimer=setTimeout(queueSave,250);}
function focusPalette(){if(!app.isReady()){app.once('ready',focusPalette);return;}if(!win||win.isDestroyed())createWindow();if(win.isMinimized())win.restore();win.show();win.focus();if(new URL(win.webContents.getURL()||ENTRY).pathname==='/integration.html')win.loadURL(ENTRY);else win.webContents.send('palette:focus');}
function verify(event){if(!win||event.sender!==win.webContents||event.senderFrame!==win.webContents.mainFrame||!navigationAllowed(event.senderFrame.url))throw Error('Unauthorized IPC sender');}
async function openExternal(url){if(typeof url!=='string'||!externalURLs.has(url))return {ok:false,error:'This destination is not an approved reference link.'};if(externalBusy)return {ok:false,error:'A link prompt is already open.'};externalBusy=true;try{const {response}=await dialog.showMessageBox(win,{type:'question',title:'Open reference in your browser?',message:'Open this reference in your browser?',detail:url,buttons:['Cancel','Open browser'],defaultId:0,cancelId:0,noLink:true});if(response!==1)return {ok:false,cancelled:true};await shell.openExternal(url,{activate:true});return {ok:true};}finally{externalBusy=false;}}
function createWindow(){
 const b={...prefs.bounds};const visible=screen.getAllDisplays().some(d=>b.x!==undefined&&b.y!==undefined&&b.x<d.workArea.x+d.workArea.width&&b.x+b.width>d.workArea.x&&b.y<d.workArea.y+d.workArea.height&&b.y+b.height>d.workArea.y);if(!visible){delete b.x;delete b.y;}
 win=new BrowserWindow({...b,minWidth:360,minHeight:440,title:'Hapa Emoji Keyboard',show:false,backgroundColor:'#070c16',titleBarStyle:'hiddenInset',trafficLightPosition:{x:13,y:17},alwaysOnTop:prefs.alwaysOnTop,resizable:true,fullscreenable:false,webPreferences:{preload:join(ROOT,'desktop/preload.cjs'),contextIsolation:true,nodeIntegration:false,nodeIntegrationInWorker:false,sandbox:true,webSecurity:true,webviewTag:false,allowRunningInsecureContent:false,devTools:!app.isPackaged,spellcheck:false,partition:'persist:hapa-emoji-desktop'}});
 win.setAlwaysOnTop(prefs.alwaysOnTop,'floating');
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
 win.webContents.on('will-navigate',(event,url)=>{if(!navigationAllowed(url))event.preventDefault();});
 win.webContents.on('will-redirect',event=>event.preventDefault());
 win.webContents.on('will-attach-webview',event=>event.preventDefault());
 win.on('resize',remember);win.on('move',remember);
 win.on('close',event=>{if(draftDirty&&!discardApproved){event.preventDefault();confirmDraftQuit();}});
 win.once('ready-to-show',()=>win.show());
 win.on('closed',()=>{win=null;});
 win.loadURL(ENTRY).catch(()=>dialog.showErrorBox('Hapa Emoji Keyboard','The bundled keyboard could not be opened. Rebuild the app from its source folder.'));
}
if(!app.requestSingleInstanceLock()){app.quit();}else{
 app.on('second-instance',focusPalette);
 app.whenReady().then(async()=>{
 try{prefs=preferences(JSON.parse(await readFile(prefPath,'utf8')));}catch{}
 const ses=session.fromPartition('persist:hapa-emoji-desktop');
 ses.setPermissionRequestHandler((_wc,_permission,callback)=>callback(false));
 ses.setPermissionCheckHandler(()=>false);
 ses.on('will-download',event=>event.preventDefault());
 ses.webRequest.onBeforeRequest((details,callback)=>callback({cancel:!appURL(details.url)&&!details.url.startsWith('data:')}));
 const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.md':'text/plain; charset=utf-8','.txt':'text/plain; charset=utf-8'};
 await ses.protocol.handle('hapa-emoji',async request=>{const relative=resourceFor(request.url);if(!relative||!['GET','HEAD'].includes(request.method))return new Response('Not found',{status:404});try{return new Response(request.method==='HEAD'?null:await readFile(join(ROOT,relative)),{headers:{'Content-Type':types[extname(relative)]||'application/octet-stream','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'",'X-Content-Type-Options':'nosniff'}});}catch{return new Response('Not found',{status:404});}});
 ipcMain.handle('palette:memory',(event,action,request)=>{verify(event);if(['register','append'].includes(action)&&!win.isFocused())throw Error('Focus the keyboard to save memory');return memoryBridge.call(action,request);});
 ipcMain.handle('palette:state',event=>{verify(event);return {alwaysOnTop:win.isAlwaysOnTop(),version:app.getVersion(),desktop:true};});
 ipcMain.handle('palette:dirty',(event,value)=>{verify(event);if(typeof value!=='boolean')throw Error('Boolean required');draftDirty=value;return {ok:true};});
 ipcMain.handle('palette:always-on-top',(event,value)=>{verify(event);if(typeof value!=='boolean')throw Error('Boolean required');prefs.alwaysOnTop=value;win.setAlwaysOnTop(value,'floating');queueSave();return {alwaysOnTop:win.isAlwaysOnTop()};});
 ipcMain.handle('palette:copy',(event,text)=>{verify(event);if(!win.isFocused())throw Error('Focus the keyboard before copying');clipboard.writeText(clipboardText(text));return {ok:true};});
 ipcMain.handle('palette:external',(event,url)=>{verify(event);return openExternal(url);});
 Menu.setApplicationMenu(Menu.buildFromTemplate([
  {label:app.name,submenu:[{role:'about'},{type:'separator'},{role:'hide'},{role:'hideOthers'},{role:'unhide'},{type:'separator'},{role:'quit'}]},
  {label:'Edit',submenu:[{role:'undo'},{role:'redo'},{type:'separator'},{role:'cut'},{role:'copy'},{role:'paste'},{role:'selectAll'}]},
  {label:'Window',submenu:[{label:'Show keyboard / Search',accelerator:'CmdOrCtrl+K',click:focusPalette},{role:'minimize'},{role:'close'}]}
 ]));
 createWindow();
 app.on('activate',focusPalette);
 app.on('window-all-closed',()=>app.quit());
 app.on('before-quit',event=>{if(draftDirty&&!discardApproved){event.preventDefault();confirmDraftQuit();return;}if(quitting)return;event.preventDefault();quitting=true;clearTimeout(saveTimer);if(win&&!win.isDestroyed())prefs.bounds=win.getBounds();Promise.all([memoryBridge.close(),Promise.race([queueSave(),new Promise(resolve=>setTimeout(resolve,1000))])]).finally(()=>app.quit());});
 }).catch(error=>{dialog.showErrorBox('Hapa Emoji Keyboard startup',String(error.message));app.quit();});
}
