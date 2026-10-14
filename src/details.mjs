export const TERMS_STORAGE='hapa-emoji-terms-v1';
export const normalizeSearch=s=>String(s).normalize('NFKC').toLowerCase().trim().replace(/\s+/gu,' ');
export function searchFields(e){return [
 ['Name',e.name],['Exact carrier',e.emoji],['Entry ID',e.id],['Group',e.group],['Subgroup',e.subgroup],['Form / type',e.status],['Emoji version',e.version||''],['Code points',e.codepoints.map(x=>'U+'+x).join(' ')],['Local aliases',(e.aliases||[]).join(', ')],['Source',e.sourceFile?`${e.sourceFile}:${e.sourceLine}`:e.stringRecord?.source||e.mark?.source||''],
 ...e.meanings.flatMap(m=>[['Hapa name',m.name],['Hapa namespace',m.namespace],['Hapa meaning',m.meaning],['Hapa aliases',m.aliases.join(', ')]]),
 ...(e.userTerms||[]).map(t=>['Your term',t.term])
 ].filter(([,v])=>v!==null&&v!==undefined&&String(v)!=='').map(([label,value])=>({label,value:String(value)}));}
export function indexEntry(e){e.searchFields=searchFields(e);e.searchText=normalizeSearch(e.searchFields.map(x=>x.value).join(' '));return e;}
export function matchingFields(e,q){const tokens=normalizeSearch(q).replace(/^:|:$/g,'').split(/\s+/).filter(Boolean);return searchFields(e).map(f=>({...f,matches:tokens.filter(t=>normalizeSearch(f.value).includes(t))}));}
export function parseTerms(raw){if(!raw)return [];const events=JSON.parse(raw);if(!Array.isArray(events)||events.some(e=>!e||typeof e.id!=='string'||typeof e.entryId!=='string'||typeof e.term!=='string'||!normalizeSearch(e.term)||e.normalized!==normalizeSearch(e.term)))throw Error('Custom term storage is damaged; existing data is preserved');return events;}
export function appendTerm(events,entryId,term){const normalized=normalizeSearch(term);if(!normalized||[...term].length>120)throw Error('Enter a term or phrase of 1–120 characters');if(events.some(e=>e.entryId===entryId&&e.normalized===normalized))return {added:false,events};return {added:true,events:[...events,{id:crypto.randomUUID(),entryId,term,normalized,createdAt:new Date().toISOString()}]};}
const noVS=e=>e.codepoints.filter(c=>!['FE0F','FE0E'].includes(c));
const noTone=e=>noVS(e).filter(c=>!['1F3FB','1F3FC','1F3FD','1F3FE','1F3FF'].includes(c));
function family(e){let cps=noTone(e),s=cps.join('-');s=s.replace(/-200D-27A1$/,'').replace(/-200D-264[02]$/,'');if(/^1F(468|469|9D1)-200D-/.test(s))s=s.replace(/^1F(468|469|9D1)/,'1F9D1');return s;}
export function variantsFor(entry,catalog){if(entry.mark||entry.stringRecord||entry.status==='hapa-composite')return [];const f=family(entry);return catalog.filter(e=>!e.mark&&!e.stringRecord&&e.status!=='hapa-composite'&&family(e)===f).map(e=>({entry:e,relation:noVS(e).join('-')===noVS(entry).join('-')?'Presentation / qualification':noTone(e).join('-')===noTone(entry).join('-')?'Skin tone':'Related gender / direction'}));}
export function markEntries(events){return events.map(m=>indexEntry({id:m.id,name:m.name,emoji:m.text,aliases:m.aliases,status:'hapa-mark',group:'Hapa Marks',subgroup:'text mark',codepoints:[...m.text].map(c=>c.codePointAt(0).toString(16).toUpperCase()),meanings:[],mark:m}));}
