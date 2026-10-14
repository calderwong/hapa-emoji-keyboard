import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import http from 'node:http';
import {catalog,items,meanings,createServer} from '../server.mjs';import {search,activeMeanings} from '../src/catalog.mjs';import {compose,inspect,strip,codepoints,auditText,LIMITS,byteLength} from '../src/envelope.mjs';
const known=items.map(x=>x.emoji),root=new URL('../',import.meta.url);
test('all official test rows are represented exactly once with every status',async()=>{
 const raw=await readFile(new URL('data/unicode/emoji-test.txt',root),'utf8');
 const rows=raw.split('\n').filter(l=>l.trim()&&!l.startsWith('#'));assert.equal(rows.length,5244);assert.equal(catalog.total,5779);assert.equal(new Set(catalog.entries.map(e=>e.id)).size,5779);
 for(const line of rows){const [hex,statusComment]=line.split(';'),id=hex.trim().split(/\s+/).join('-'),e=catalog.entries.find(e=>e.id===id);assert.ok(e,id);assert.equal(e.status,statusComment.trim().split(/\s+/)[0]);assert.equal(e.emoji,String.fromCodePoint(...id.split('-').map(x=>parseInt(x,16))));}
 assert.deepEqual(catalog.counts,{'fully-qualified':3963,'unqualified':243,'minimally-qualified':1029,'component':9});
});
test('every standardized text and emoji presentation sequence is accessible',async()=>{
 const raw=await readFile(new URL('data/unicode/emoji-variation-sequences.txt',root),'utf8');let count=0;
 for(const line of raw.split('\n'))if(line.trim()&&!line.startsWith('#')){const id=line.split(';')[0].trim().split(/\s+/).join('-');assert.ok(catalog.entries.some(e=>e.id===id),id);count++;}assert.equal(count,742);
});
test('RGI set independently equals official sequence files including ranges',async()=>{
 const expected=new Set();
 for(const file of ['emoji-sequences.txt','emoji-zwj-sequences.txt']){const raw=await readFile(new URL('data/unicode/'+file,root),'utf8');for(const line of raw.split('\n')){if(!line.trim()||line.startsWith('#'))continue;const hex=line.split(';')[0].trim();if(hex.includes('..')){const [a,b]=hex.split('..').map(x=>parseInt(x,16));for(let p=a;p<=b;p++)expected.add(p.toString(16).toUpperCase().padStart(4,'0'));}else expected.add(hex.split(/\s+/).join('-'));}}
 const actual=new Set(catalog.entries.filter(e=>['fully-qualified','component'].includes(e.status)).map(e=>e.id));assert.equal(actual.size,3972);assert.deepEqual(actual,expected);
});
test('all upstream hashes match vendored bytes',async()=>{for(const s of catalog.sources){const b=await readFile(new URL('data/unicode/'+s.file,root));assert.equal(b.length,s.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),s.sha256);}});
test('Hapa exact aliases, supersession, Blue sequence, collisions and no result caps',()=>{
 assert.equal(search(items,{q:':loom:'})[0].emoji,'🧵');assert.equal(search(items,{q:':blue:'})[0].emoji,'🤷🏻‍♂️');assert.equal(codepoints(search(items,{q:':blue:'})[0].emoji),'U+1F937 U+1F3FB U+200D U+2642 U+FE0F');
 assert.equal(activeMeanings(meanings.events).length,5);assert.ok(!activeMeanings(meanings.events).some(e=>e.id==='loom-user-20261004'));assert.equal(search(items,{form:'all'}).length,5783);assert.equal(search(items,{scope:'hapa'}).length,6);assert.equal(search(items,{q:'U+1F9F5'})[0].emoji,'🧵');
 assert.ok(search(items,{q:':red:'})[0].meanings[0].collision.includes('🪨🔥'));
 const pinned=[catalog.entries.at(-1).id];assert.equal(search(items,{scope:'pins',pins:pinned,form:'all'}).length,1);
});
test('all canonical emoji forms have no false envelope detection',async()=>{for(const e of catalog.entries){const r=await inspect(e.emoji,[e.emoji]);assert.equal(r.state,'none',e.id);}});
test('inline and sidecar roundtrip exact complex carriers and hostile inert contents',async()=>{
 const carriers=['🧵','🤷🏻‍♂️','👨‍👩‍👧‍👦','1️⃣','🇨🇦','🏴\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}','e\u0301 𠮷 ♥︎'];
 for(const carrier of carriers){const content='<img src=x onerror="steal()">\nمرحبا\u202E hidden\u200B 🧵';const made=await compose(carrier,content);for(const text of [made.inline,made.sidecar]){const r=await inspect(text,known);assert.equal(r.state,'valid');assert.equal(r.payload.content,content);assert.equal(await strip(text,known),carrier);}assert.equal(await inspect(made.inline.normalize('NFD'),known).then(r=>r.state),'valid');}
 assert.ok(auditText('\u202E\u200B').includes('\\u{202E}'));
});
test('truncation, altered carrier, multiple frames, altered digest and unknown version fail closed',async()=>{
 const a=await compose('🧵','a'),b=await compose('🔥','b');
 for(const text of [a.inline.slice(0,-2),'🔥'+a.inline.slice(2),a.inline+b.inline,a.inline+'suffix']){assert.equal((await inspect(text,known)).state,'malformed');await assert.rejects(strip(text,known));}
 const side=JSON.parse(a.sidecar);side.payload.content='forged';assert.equal((await inspect(JSON.stringify(side),known)).state,'malformed');side.format='hapa.emoji.envelope/v2';assert.equal((await inspect(JSON.stringify(side),known)).state,'malformed');
 const newer=a.inline.replace(String.fromCodePoint(0xE0031),String.fromCodePoint(0xE0032));assert.equal((await inspect(newer,known)).state,'malformed');
});
function frame(ascii,carrier='🧵'){return carrier+'\u2063'+[...ascii].map(c=>String.fromCodePoint(0xE0000+c.charCodeAt(0))).join('')+String.fromCodePoint(0xE007F);}
test('malformed UTF8, JSON, base64 and schemas rejected even with attacker digest',async()=>{
 for(const body of ['/w','ew','!!!!',Buffer.from('{"v":2}').toString('base64url'),Buffer.from('{"v":1,"carrier":"🧵","content":5,"kind":"note"}').toString('base64url')]){const digest=createHash('sha256').update(body).digest('hex');assert.equal((await inspect(frame('hapa1.'+body+'.'+digest),known)).state,'malformed');}
 const replaced=await compose('🧵','Attacker can recompute the digest');assert.equal((await inspect(replaced.inline,known)).state,'valid');assert.match((await inspect(replaced.inline,known)).message,/sender unverified/);
});
test('unknown invisible data and standard subdivision flags stay intact',async()=>{
 assert.equal((await inspect('hello\u200Bworld',known)).state,'unknown');assert.equal((await inspect(frame('foreign.frame'),known)).state,'unknown');assert.equal((await inspect('🧵\u2063',known)).state,'unknown');
 await assert.rejects(strip('hello\u200Bworld',known));const e=await compose('🧵\u200B','note');const r=await inspect(e.inline,known);assert.equal(r.state,'valid');assert.ok(r.warning);assert.equal(await strip(e.inline,known),'🧵\u200B');
});
test('normalization and sanitization losses are represented honestly',async()=>{
 const a=await compose('é','context');assert.equal((await inspect(a.inline.normalize('NFD'),known)).state,'malformed');
 const b=await compose('🧵','context');for(const form of ['NFC','NFD','NFKC','NFKD'])assert.equal((await inspect(b.inline.normalize(form),known)).state,'valid');
 const stripped=b.inline.replace(/\p{Default_Ignorable_Code_Point}/gu,'');assert.equal(stripped,'🧵');assert.equal((await inspect(stripped,known)).state,'none');assert.match((await inspect(stripped,known)).message,/not proof/);
});
test('explicit byte budgets never truncate and nested envelopes rejected',async()=>{
 await assert.rejects(compose('🧵','é'.repeat(1025)),/exceeds/);const a=await compose('🧵','a'.repeat(LIMITS.contentBytes));assert.equal((await inspect(a.inline,known)).payload.content.length,2048);
 await assert.rejects(compose('a'.repeat(1025),'note'),/exceeds/);await assert.rejects(compose('🧵','\ud800'),/Invalid Unicode/);await assert.rejects(compose(a.inline,'nested'),/exceeds|Nested/);assert.equal((await inspect('x'.repeat(65537),known)).state,'oversize');assert.equal(byteLength('🧵'),4);
});
test('read-only API returns complete results, rejects cross-origin and closes cleanly',async()=>{
 const server=createServer();await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=`http://127.0.0.1:${server.address().port}`;
 try{const health=await(await fetch(base+'/health')).json();assert.equal(health.total,5779);const all=await(await fetch(base+'/api/search?form=all')).json();assert.equal(all.total,5783);assert.equal(all.results.length,all.total);assert.equal(all.truncated,false);assert.equal((await fetch(base+'/api/search?form=invalid')).status,400);assert.equal((await fetch(base+'/api/catalog',{headers:{Origin:'https://example.com'}})).status,403);const badHost=await new Promise((resolve,reject)=>http.get(base+'/health',{headers:{Host:'evil.test'}},r=>{r.resume();r.on('end',()=>resolve(r.statusCode));}).on('error',reject));assert.equal(badHost,403);assert.equal((await fetch(base+'/health',{method:'POST'})).status,405);assert.equal((await fetch(base+'/.git/config')).status,404);assert.equal((await fetch(base+'/')).status,200);assert.equal((await fetch(base+'/src/envelope.mjs')).status,200);for(const doc of ['API','CLI','FEATURE_PARITY','HAPA_CONNECTIVITY','PUBLICATION_BOUNDARY'])assert.equal((await fetch(base+'/docs/'+doc+'.md')).status,200);assert.equal((await fetch(base+'/evidence/v031-live-memory.json')).status,404);}finally{await new Promise(resolve=>server.close(resolve));}assert.equal(server.listening,false);
});
