export const COPY_LEDGER_STORAGE='hapa-emoji-copy-ledger-v1';
const CONTRACT='hapa.emoji-memory/v1';
const canonical=value=>JSON.stringify(value,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
export function copyJobs(events){const jobs=new Map();for(const event of events){if(!event||typeof event.copyEventId!=='string')throw Error('Copy ledger journal is damaged; original data preserved');if(event.type==='queued'){if(jobs.has(event.copyEventId))throw Error('Duplicate copy event');jobs.set(event.copyEventId,{...event.job,copyEventId:event.copyEventId,status:'pending',attempts:0,registrationSucceeded:false});continue;}const job=jobs.get(event.copyEventId);if(!job)throw Error('Orphan ledger event');if(event.type==='plan'){job.plan=event.plan;job.attempts++;job.status='pending';job.error=null;}else if(event.type==='receipt'){job.plan=null;job.error=null;if(event.action==='register'){job.registrationSucceeded=true;job.identityId=event.receipt.identityId;}else{job.status='recorded';job.receipt=event.receipt;}}else if(event.type==='error'){job.error=event.error;job.status=event.error==='revision_conflict'?'conflict':'pending';}else if(event.type==='reconcile'){if(job.error!=='revision_conflict')throw Error('Unsafe copy retry journal');job.plan=null;job.error=null;job.status='pending';}else throw Error('Unknown ledger journal event');}return [...jobs.values()];}
export function createCopyLedger({storage,bridge,actor,onChange=()=>{},uuid=()=>crypto.randomUUID(),now=()=>new Date().toISOString()}){
 let busy=false;
 function events(){const raw=storage.getItem(COPY_LEDGER_STORAGE),list=raw?JSON.parse(raw):[];if(!Array.isArray(list))throw Error('Copy ledger journal is damaged; original data preserved');copyJobs(list);return list;}
 const jobs=()=>copyJobs(events());
 function record(copyEventId,type,extra={}){const next=[...events(),{id:uuid(),copyEventId,type,at:now(),...extra}];storage.setItem(COPY_LEDGER_STORAGE,JSON.stringify(next));onChange();}
 function enqueue(job){const id='copy:'+uuid();record(id,'queued',{job:structuredClone({...job,actor,sources:[{owner:'hapa-emoji-keyboard',id,revision:'1',kind:'explicit-user-copy'},job.source].filter(Boolean)})});return id;}
 async function call(action,request){if(!bridge)throw Object.assign(Error('Desktop memory bridge unavailable'),{code:'storage_unavailable'});const r=await bridge(action,request);if(!r?.ok)throw Object.assign(Error(r?.error||'invalid_response'),{code:r?.error||'invalid_response'});if(r.contract!==CONTRACT)throw Object.assign(Error('Invalid contract'),{code:'invalid_response'});return r;}
 async function dispatch(id,plan){const r=await call(plan.action,plan.request);if(!r.applied||r.event?.operationId!==plan.request.operationId||r.event?.identityId!==r.identityId||canonical(r.event?.body)!==canonical(plan.action==='register'?plan.request.definition:plan.request.body)||(plan.action==='append'&&r.identityId!==plan.request.identityId))throw Object.assign(Error('Write receipt mismatch; exact request retained'),{code:'receipt_mismatch'});record(id,'receipt',{action:plan.action,receipt:{identityId:r.identityId,head:r.head,event:r.event,idempotent:r.idempotent,applied:r.applied}});return r;}
 function newPlan(job,action,request){const plan={action,request:{...request,operationId:job.copyEventId+':'+action+':'+(job.attempts+1),actor:job.actor,sources:job.sources}};record(job.copyEventId,'plan',{plan});return plan;}
 async function run(id,{reconcile=false}={}){
  if(busy)return {ok:false,error:'outbox_busy'};busy=true;try{
   let job=jobs().find(j=>j.copyEventId===id);if(!job)throw Error('Unknown copy');if(job.status==='recorded')return {ok:true,alreadyRecorded:true};
   if(job.status==='conflict'){if(!reconcile)return {ok:false,error:'revision_conflict'};record(id,'reconcile');job=jobs().find(j=>j.copyEventId===id);}
   // Pending request is retried unchanged before any head refresh. Successful
   // register retries can continue; successful append retries finish the copy.
   if(job.plan){const action=job.plan.action;await dispatch(id,job.plan);if(action==='append')return {ok:true};job=jobs().find(j=>j.copyEventId===id);}
   const resolved=await call('resolve',job.key);
   if(!resolved.registered){if(job.key.namespace==='unicode:emoji')throw Object.assign(Error('Unicode owner import required'),{code:'identity_not_registered'});const plan=newPlan(job,'register',{...job.key,definition:job.definition});await dispatch(id,plan);job=jobs().find(j=>j.copyEventId===id);}
   const read=await call('read',{identityId:resolved.identityId,afterRevision:0,limit:1});
   const body={eventType:'hapa.emoji.copy/v1',copyEventId:id,carrier:{...job.key,identityId:resolved.identityId},addedText:job.addedText,copiedText:job.copiedText,copyFormat:job.copyFormat,copiedAt:job.copiedAt,clipboardResult:'write-call-succeeded',payloadKind:job.payloadKind,codec:'hapa.emoji.envelope/v1',...(job.localCompositionId?{localCompositionId:job.localCompositionId,localRevisionId:job.localRevisionId}:{} )};
   const plan=newPlan(job,'append',{identityId:resolved.identityId,expectedRevision:read.head.revision,expectedDigest:read.head.digest,kind:'note',body,supersedes:[]});await dispatch(id,plan);return {ok:true};
  }catch(error){try{record(id,'error',{error:error.code||'client_error',message:error.message});}catch{ return {ok:false,error:'outbox_storage_failed'};}return {ok:false,error:error.code||'client_error'};}finally{busy=false;onChange();}
 }
 return {enqueue,run,jobs,isBusy:()=>busy};
}
