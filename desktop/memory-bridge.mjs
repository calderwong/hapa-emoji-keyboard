import {spawn} from 'node:child_process';
export const MEMORY_CONTRACT='hapa.emoji-memory/v1';
export const OWNER='/Users/calderwong/Documents/Codex/2026-05-25/can-you-grab-my-1-amazon/hapa_second_brain';
export const MEMORY_CONFIG=Object.freeze({executable:'/usr/bin/python3',script:OWNER+'/emoji_memory.py',db:OWNER+'/hapa_second_brain.db',timeoutMs:15000});
export const REQUEST_LIMIT=4*1024*1024,RESPONSE_LIMIT=16*1024*1024;
const actions=new Set(['resolve','read','list','status','register','append']);
const allowed={resolve:['namespace','text'],read:['identityId','afterRevision','limit'],list:['namespace','afterId','limit'],status:[],register:['namespace','text','operationId','definition','sources','actor'],append:['identityId','operationId','expectedRevision','expectedDigest','body','kind','sources','actor','supersedes']};
export function memoryRequest(action,request){
 if(!actions.has(action)||!request||Object.getPrototypeOf(request)!==Object.prototype)throw Error('Invalid memory request');
 if(Object.keys(request).some(key=>!allowed[action].includes(key)))throw Error('Unsupported memory request field');
 if(request.namespace&&!['unicode:emoji','user:emoji-string','hapa:mark'].includes(request.namespace))throw Error('Unsupported namespace');
 if(request.identityId&&!/^emoji:[a-f0-9]{64}$/.test(request.identityId))throw Error('Invalid identity');
 if(action==='register'&&request.namespace==='unicode:emoji')throw Error('Unicode registration requires the verified owner importer');
 if(action==='append'&&!['note','definition','custom-terms'].includes(request.kind))throw Error('Unsupported event kind');
 const input=JSON.stringify(request);if(Buffer.byteLength(input)>REQUEST_LIMIT)throw Error('Memory request exceeds 4 MiB');return input;
}
export function memoryLaunch(action,config=MEMORY_CONFIG){return {executable:config.executable,args:['-E','-s','-B',config.script,action,'--db',config.db,'--request','-',...(['register','append'].includes(action)?['--apply']:[])],options:{shell:false,windowsHide:true,stdio:['pipe','pipe','pipe'],env:{PATH:'/usr/bin:/bin',LANG:'en_US.UTF-8',HAPA_EMOJI_MEMORY_ROLE:'fixed-cli-worker'}}};}
// Config injection exists for the file-based temporary-DB harness only. Production
// main uses the immutable defaults; no renderer argument controls paths or limits.
export function createMemoryBridge(config=MEMORY_CONFIG){
 let active=null,closing=false;
 const fail=(error,details={})=>({ok:false,contract:MEMORY_CONTRACT,error,details});
 async function call(action,request){
  let input;try{input=memoryRequest(action,request);}catch(e){return fail('bridge_validation',{message:e.message});}
  if(closing)return fail('bridge_closed');if(active)return fail('bridge_busy');
  return new Promise(resolve=>{
   const launch=memoryLaunch(action,config);let child,bytes=0,errorBytes=0,out=[],transportError=null,timer,forceTimer;
   const stop=reason=>{transportError ||= reason;if(child&&!child.killed)child.kill('SIGTERM');forceTimer ||= setTimeout(()=>child?.kill('SIGKILL'),500);};
   try{child=spawn(launch.executable,launch.args,launch.options);active=child;}catch(e){resolve(fail('storage_unavailable'));return;}
   const finish=(code)=>{clearTimeout(timer);clearTimeout(forceTimer);active=null;if(transportError){resolve(fail(transportError));return;}if(code===2&&!bytes){resolve(fail('storage_unavailable'));return;}try{const parsed=JSON.parse(Buffer.concat(out).toString('utf8'));if(parsed.contract!==MEMORY_CONTRACT||typeof parsed.ok!=='boolean'||(code!==0&&parsed.ok))throw Error();resolve(parsed);}catch{resolve(fail('bridge_invalid_response'));}};
   child.once('error',()=>{transportError='storage_unavailable';});child.once('close',finish);
   child.stdout.on('data',chunk=>{bytes+=chunk.length;if(bytes>RESPONSE_LIMIT)stop('output_transport_limit');else out.push(chunk);});
   child.stderr.on('data',chunk=>{errorBytes+=chunk.length;if(errorBytes>65536)stop('bridge_stderr_limit');});
   child.stdin.on('error',()=>{});child.stdin.end(input);timer=setTimeout(()=>stop('bridge_timeout'),config.timeoutMs);
  });
 }
 async function close(){closing=true;if(!active)return;const child=active;await new Promise(resolve=>{const force=setTimeout(()=>child.kill('SIGKILL'),500);child.once('close',()=>{clearTimeout(force);resolve();});child.kill('SIGTERM');});}
 return {call,close,busy:()=>!!active};
}
