import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url);
const raw=await readFile(new URL('data/unicode/emoji-test.txt',root),'utf8');
const version=raw.match(/^# Version: (.+)$/m)[1];
const entries=[];let group='',subgroup='';
for(const [index,line] of raw.split('\n').entries()){
  if(line.startsWith('# group: '))group=line.slice(9);
  if(line.startsWith('# subgroup: '))subgroup=line.slice(12);
  if(!line.trim()||line.startsWith('#'))continue;
  const m=line.match(/^([0-9A-F ]+)\s*;\s*([\w-]+)\s*#\s*(\S+)\s+E([\d.]+)\s+(.+)$/u);
  if(!m)throw Error(`Unparsed Unicode line ${index+1}`);
  const cps=m[1].trim().split(/\s+/);const emoji=String.fromCodePoint(...cps.map(x=>parseInt(x,16)));
  if(emoji!==m[3])throw Error(`Glyph mismatch line ${index+1}`);
  entries.push({id:cps.join('-'),emoji,name:m[5],version:m[4],status:m[2],group,subgroup,codepoints:cps,sourceLine:index+1});
}
const counts={};for(const e of entries)counts[e.status]=(counts[e.status]||0)+1;
for(const [status,count] of Object.entries(counts)){
 const expected=raw.match(new RegExp(`# ${status} : (\\d+)`));
 if(!expected||Number(expected[1])!==count)throw Error(`Count mismatch ${status}`);
}
const variants=await readFile(new URL('data/unicode/emoji-variation-sequences.txt',root),'utf8');
let variationRows=0,variationAdded=0;
for(const [index,line] of variants.split('\n').entries()){
 if(!line.trim()||line.startsWith('#'))continue;
 const m=line.match(/^([0-9A-F ]+)\s*;\s*(text style|emoji style);\s*#\s*\(([^)]+)\)\s*(.+)$/);
 if(!m)throw Error(`Unparsed variation line ${index+1}`);
 variationRows++;
 const cps=m[1].trim().split(/\s+/),id=cps.join('-');
 if(entries.some(x=>x.id===id))continue;
 const base=entries.find(x=>x.codepoints[0]===cps[0]&&x.codepoints.length<=2);
 entries.push({id,emoji:String.fromCodePoint(...cps.map(x=>parseInt(x,16))),name:(base?.name||m[4].toLowerCase())+` (${m[2]})`,version:null,status:m[2]==='text style'?'text-presentation':'emoji-presentation',group:base?.group||'Symbols',subgroup:base?.subgroup||'presentation',codepoints:cps,sourceLine:index+1,sourceFile:'emoji-variation-sequences.txt'});variationAdded++;
}
const sources=[];
for(const file of ['emoji-test.txt','emoji-variation-sequences.txt','emoji-sequences.txt','emoji-zwj-sequences.txt','LICENSE.txt']){
 const data=await readFile(new URL(`data/unicode/${file}`,root));
 sources.push({file,url:file==='LICENSE.txt'?'https://www.unicode.org/license.txt':`https://www.unicode.org/Public/18.0.0/${file==='emoji-variation-sequences.txt'?'ucd/emoji':'emoji'}/${file}`,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')});
}
const catalog={contract:'hapa.emoji.catalog/v1',unicodeVersion:version,releaseStatus:'released',releaseDate:'2026-09-16',releaseSource:'https://blog.unicode.org/2026/09/announcing-unicode-standard-version-180.html',retrieved:'2026-10-04',counts,emojiTestEntries:Object.values(counts).reduce((a,b)=>a+b,0),variationRows,variationAdded,total:entries.length,groups:[...new Set(entries.map(x=>x.group))],sources,entries};
await writeFile(new URL('data/catalog.json',root),JSON.stringify(catalog));
console.log(JSON.stringify({ok:true,version,counts,variationRows,variationAdded,total:entries.length}));
