import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,extname} from 'node:path';
import {makeIndex,search,publicEntry} from './src/catalog.mjs';
import {markEntries,indexEntry} from './src/details.mjs';
import {stringEntries} from './src/strings.mjs';
const ROOT=fileURLToPath(new URL('.',import.meta.url));
export const catalog=JSON.parse(await readFile(new URL('./data/catalog.json',import.meta.url),'utf8'));
export const meanings=JSON.parse(await readFile(new URL('./data/hapa-events.json',import.meta.url),'utf8'));
export const marks=JSON.parse(await readFile(new URL('./data/hapa-marks.json',import.meta.url),'utf8'));
export const items=[...makeIndex(catalog,meanings.events),...markEntries(marks.events),...stringEntries([])].map(indexEntry);
export const capabilities={ok:true,contract:'hapa.emoji.keyboard/v1',stage:'prototype',unicodeVersion:catalog.unicodeVersion,readOnly:true,features:['search','complete-catalog','meaning-provenance','deep-link','local-cli','explicit-copy','envelope-compose-inspect-strip','reference-strings','hapa-marks'],routes:{health:'/health',catalog:'/api/catalog',search:'/api/search?q=loom&form=all',meanings:'/api/meanings',marks:'/api/marks',docs:'/docs/CONTRACT.md',apiDocs:'/docs/API.md',cliDocs:'/docs/CLI.md',parityDocs:'/docs/FEATURE_PARITY.md',deepLink:'/?q=:loom:',integration:'/integration.html'},owner:'hapa-emoji-keyboard',privateOwnerAccess:false,clipboard:'Explicit browser action only',mutationEndpoints:[],surfaces:{http:{stage:'read-only reference',privateMemory:false,sessions:'not implemented; general first-party UI session parity gap'},cli:{commands:['help','health','capabilities','search','compose','inspect','strip'],clipboard:false},desktop:{version:'0.3.3',features:['saved-strings','hapa-marks','exact-entry-custom-terms','real-variants','fill-uncover','explicit-copy-text-ledger','durable-outbox','fixed-owner-memory-bridge'],transport:'hapa-emoji custom protocol; no listening port'}},auth:{capabilities:'documented public shipped-reference-only exception; exact loopback Host/Origin',browserSession:'not implemented; no bearer/session equivalence claimed'}};
export function createServer(){return http.createServer(async(req,res)=>{
 const authority=`127.0.0.1:${req.socket.localPort}`;
 const headers={'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cache-Control':'no-store'};
 const send=(status,body,type='application/json; charset=utf-8')=>{res.writeHead(status,{...headers,'Content-Type':type});res.end(typeof body==='string'||Buffer.isBuffer(body)?body:JSON.stringify(body));};
 if(req.headers.host!==authority)return send(403,{ok:false,error:'Loopback authority required'});
 if(req.headers.origin&&req.headers.origin!==`http://${authority}`)return send(403,{ok:false,error:'Cross-origin request denied'});
 if(req.headers['sec-fetch-site']==='cross-site')return send(403,{ok:false,error:'Cross-site request denied'});
 if(!['GET','HEAD'].includes(req.method))return send(405,{ok:false,error:'Read-only reference service'});
 try{
  const url=new URL(req.url,`http://${authority}`),p=url.pathname;
  if(p==='/health')return send(200,{ok:true,service:'hapa-emoji-keyboard',stage:'prototype',unicodeVersion:catalog.unicodeVersion,total:catalog.total});
  if(p==='/capabilities')return send(200,capabilities);
  if(p==='/api/catalog')return send(200,catalog);
  if(p==='/api/meanings')return send(200,meanings);
  if(p==='/api/marks')return send(200,await readFile(new URL('./data/hapa-marks.json',import.meta.url)));
  if(p==='/api/search'){
   const args=Object.fromEntries(url.searchParams);
   if(args.form&&!['recommended','all','fully-qualified','component','minimally-qualified','unqualified','text-presentation','emoji-presentation'].includes(args.form))return send(400,{ok:false,error:'Unknown form'});
   const results=search(items,args).map(publicEntry);return send(200,{ok:true,contract:capabilities.contract,unicodeVersion:catalog.unicodeVersion,total:results.length,returned:results.length,truncated:false,results});
  }
  let target;
  if(p.startsWith('/src/')&&['/src/catalog.mjs','/src/envelope.mjs','/src/strings.mjs','/src/details.mjs','/src/memory.mjs','/src/copy-ledger.mjs'].includes(p))target=resolve(ROOT,'.'+p);
  else if(p.startsWith('/docs/')&&['/docs/CONTRACT.md','/docs/PROVENANCE.md','/docs/VERIFICATION.md','/docs/MEMORY.md','/docs/API.md','/docs/CLI.md','/docs/FEATURE_PARITY.md','/docs/HAPA_CONNECTIVITY.md','/docs/PUBLICATION_BOUNDARY.md'].includes(p))target=resolve(ROOT,'.'+p);
  else if(p==='/LICENSE.txt')target=resolve(ROOT,'data/unicode/LICENSE.txt');
  else {const relative=p==='/'?'index.html':decodeURIComponent(p.slice(1));target=resolve(ROOT,'public',relative);if(!target.startsWith(resolve(ROOT,'public')+'/'))return send(404,{ok:false,error:'Not found'});}
  const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.md':'text/plain; charset=utf-8','.txt':'text/plain; charset=utf-8','.svg':'image/svg+xml'};
  const body=await readFile(target);send(200,req.method==='HEAD'?'':body,types[extname(target)]||'application/octet-stream');
 }catch(e){send(e.code==='ENOENT'?404:400,{ok:false,error:e.code==='ENOENT'?'Not found':'Invalid request'});}
});}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const port=Number(process.env.HAPA_EMOJI_PORT||8796);if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Invalid port');
 const server=createServer();server.requestTimeout=10000;server.headersTimeout=10000;
 server.on('error',e=>{console.error(JSON.stringify({ok:false,error:e.message}));process.exitCode=1;});
 server.listen(port,'127.0.0.1',()=>console.log(JSON.stringify({ok:true,url:`http://127.0.0.1:${port}`,pid:process.pid})));
 for(const signal of ['SIGTERM','SIGINT'])process.on(signal,()=>server.close(()=>process.exit(0)));
}
