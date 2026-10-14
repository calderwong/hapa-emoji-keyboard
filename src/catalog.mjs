export function activeMeanings(events){const superseded=new Set(events.flatMap(x=>x.supersedes||[]));return events.filter(x=>!superseded.has(x.id));}
export function makeIndex(catalog,events){
 const meanings=activeMeanings(events),items=catalog.entries.map(e=>({...e,meanings:meanings.filter(m=>m.emoji===e.emoji)}));
 for(const m of meanings)if(!items.some(e=>e.emoji===m.emoji))items.push({id:'hapa-'+m.entity,emoji:m.emoji,name:m.name,version:null,status:'hapa-composite',group:'Hapa',subgroup:'namespace',codepoints:[...m.emoji].map(c=>c.codePointAt(0).toString(16).toUpperCase()),meanings:[m]});
 for(const e of items)indexEntry(e);
 return items;
}
export function search(items,{q='',scope='all',group='',form='recommended',tone='all',pins=[],recents=[]}={}){
 const text=normalizeSearch(q).replace(/^:|:$/g,''),tokens=text.split(/\s+/).filter(Boolean);
 const toneHex={light:'1F3FB','medium-light':'1F3FC',medium:'1F3FD','medium-dark':'1F3FE',dark:'1F3FF'};
 let found=items.filter(e=>{
  if(scope==='hapa'&&!e.meanings.length&&!e.mark)return false;
  if(scope==='strings'&&!e.stringRecord)return false;
  if(scope==='pins'&&!pins.includes(e.id))return false;
  if(scope==='recents'&&!recents.includes(e.id))return false;
  if(group&&e.group!==group)return false;
  if(form==='recommended'&&!['fully-qualified','component','hapa-composite','user-string','hapa-mark'].includes(e.status))return false;
  if(form!=='recommended'&&form!=='all'&&e.status!==form)return false;
  if(tone==='none'&&e.codepoints.some(c=>Object.values(toneHex).includes(c)))return false;
  if(toneHex[tone]&&!e.codepoints.includes(toneHex[tone]))return false;
  return tokens.every(t=>e.searchText.includes(t));
 });
 const rank=e=>(e.emoji===q?1000:0)+(e.aliases?.includes(text)||e.meanings.some(m=>m.aliases.includes(text)||m.namespace===text)?500:0)+(e.meanings.length||e.mark?100:0)+(pins.includes(e.id)?40:0)+(recents.includes(e.id)?20:0)+(normalizeSearch(e.name)===text?10:0);
 return found.sort((a,b)=>scope==='recents'?recents.indexOf(a.id)-recents.indexOf(b.id):rank(b)-rank(a));
}
export function publicEntry(e){const {searchText,...data}=e;return data;}
import {normalizeSearch,indexEntry} from './details.mjs';
