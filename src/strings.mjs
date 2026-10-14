import {compose,byteLength,LIMITS} from './envelope.mjs';
export const STRING_SCHEMA='hapa.emoji.string/v1';
export const STRING_STORAGE='hapa-emoji-strings-v1';
const uuid=()=>crypto.randomUUID();
export function componentsFrom(text,idFactory=uuid){
 if(typeof text!=='string'||new TextDecoder().decode(new TextEncoder().encode(text))!==text)throw Error('Invalid Unicode scalar text');
 if(byteLength(text)>LIMITS.carrierBytes)throw Error('String exceeds 1,024 UTF-8 bytes; nothing added');
 return [...new Intl.Segmenter('en',{granularity:'grapheme'}).segment(text)].map(x=>({id:idFactory(),text:x.segment}));
}
export const carrierOf=components=>components.map(x=>x.text).join('');
export function moveComponent(components,id,delta){const next=components.map(x=>({...x})),i=next.findIndex(x=>x.id===id),j=i+delta;if(i<0||j<0||j>=next.length)return next;[next[i],next[j]]=[next[j],next[i]];return next;}
export function aliasesFrom(text){return [...new Set(text.split(',').map(x=>x.trim().replace(/^:|:$/g,'').toLowerCase()).filter(Boolean))];}
export function validateString(draft){
 if(typeof draft.name!=='string'||!draft.name.trim()||[...draft.name].length>80)throw Error('Use a name of 1–80 characters');
 if(!Array.isArray(draft.aliases)||draft.aliases.length>12||draft.aliases.some(x=>typeof x!=='string'||!x.trim()||[...x].length>60))throw Error('Use up to 12 aliases, each 1–60 characters');
 if(!Array.isArray(draft.components)||!draft.components.length||draft.components.some(x=>!x||typeof x.id!=='string'||!x.id||typeof x.text!=='string'||!x.text)||new Set(draft.components.map(x=>x.id)).size!==draft.components.length)throw Error('Add components with distinct stable IDs');
 const carrier=carrierOf(draft.components);componentsFrom(carrier);if(carrier.includes('\u2063'))throw Error('A framed payload cannot be a component. Inspect it first and copy its emoji-only carrier.');
 if(draft.metadata!==null&&draft.metadata!==undefined){if(!['note','json','pointer'].includes(draft.metadata.kind)||typeof draft.metadata.content!=='string'||!draft.metadata.content.trim())throw Error('Metadata needs a type and nonempty content');if(byteLength(draft.metadata.content)>LIMITS.contentBytes)throw Error('Metadata exceeds 2,048 UTF-8 bytes');if(draft.metadata.kind==='json'){try{JSON.parse(draft.metadata.content);}catch{throw Error('Metadata is not valid JSON');}}}
 return carrier;
}
export async function prepareString(draft){const carrier=validateString(draft);return {carrier,envelope:draft.metadata?await compose(carrier,draft.metadata.content,draft.metadata.kind):null};}
export function latestStrings(history){const heads=new Map();for(const r of history)heads.set(r.recordId,r);return [...heads.values()];}
export function parseHistory(raw){if(!raw)return [];const h=JSON.parse(raw);if(!Array.isArray(h))throw Error('Stored string history is not an array');const heads=new Map(),ids=new Set();for(const r of h){validateString(r);if(r.schema!==STRING_SCHEMA||typeof r.recordId!=='string'||!r.recordId.startsWith('string-')||typeof r.id!=='string'||ids.has(r.id)||r.revision!==(heads.get(r.recordId)?.revision||0)+1||r.supersedes!==(heads.get(r.recordId)?.id||null))throw Error('Stored string revision chain is damaged; original storage is preserved');ids.add(r.id);heads.set(r.recordId,r);}return h;}
export function appendRevision(history,draft,{idFactory=uuid,now=new Date().toISOString()}={}){
 validateString(draft);const previous=latestStrings(history).find(r=>r.recordId===draft.recordId);
 if((previous?.id||null)!==(draft.baseRevision||null))throw Error('This string changed in another view. Reopen the latest revision before saving.');
 const record={schema:STRING_SCHEMA,recordId:previous?.recordId||'string-'+idFactory(),id:idFactory(),revision:(previous?.revision||0)+1,supersedes:previous?.id||null,createdAt:now,name:draft.name.trim(),aliases:[...draft.aliases],components:draft.components.map(x=>({...x})),metadata:draft.metadata?{...draft.metadata}:null,origin:'local-user'};
 return {record,history:[...history,record]};
}
const examples=[['example-campfires','Campfires','🔥🪑🪑🪑',['campfires','fire-3chairs']],['example-cairns-campfire','Cairn’s Campfire + 3 chairs','🪨🔥🪑🪑🪑',['cairns-campfire','cairn-3chairs']]];
export const STRING_EXAMPLES=examples.map(([recordId,name,carrier,aliases])=>({recordId,id:recordId,revision:0,name,aliases,components:componentsFrom(carrier,(()=>{let n=0;return()=>recordId+'-'+(++n);})()),metadata:null,origin:'user-suggested-example',source:'CJ request Sentinel_c8bd90acb2f88191b7f019e08582bd2a · 2026-10-04. A composition suggestion, not Cairn bootstrap provenance.'}));
export function stringEntries(history){return [...STRING_EXAMPLES,...latestStrings(history)].map(r=>{const emoji=carrierOf(r.components),codepoints=[...emoji].map(c=>c.codePointAt(0).toString(16).toUpperCase());return {id:r.recordId,name:r.name,emoji,aliases:r.aliases,status:'user-string',group:'Emoji strings',subgroup:r.origin,meanings:[],codepoints,stringRecord:r,searchText:[r.name,...r.aliases,emoji,...codepoints.map(x=>'U+'+x)].join(' ').toLowerCase()};});}
