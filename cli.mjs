import {readFile} from 'node:fs/promises';
import {catalog,items,capabilities} from './server.mjs';
import {search,publicEntry} from './src/catalog.mjs';
import {compose,inspect,strip} from './src/envelope.mjs';
try{
 const [cmd,...args]=process.argv.slice(2);let result;
 if(['help','--help','-h'].includes(cmd))result={ok:true,contract:'hapa.emoji.keyboard/v1',commands:['search QUERY','health','capabilities','compose JSON_FILE','inspect UTF8_FILE','strip UTF8_FILE'],clipboard:'never accessed',memory:'desktop fixed owner bridge; no CLI write route',docs:['docs/CLI.md','docs/API.md','docs/FEATURE_PARITY.md']};
 else if(cmd==='search')result={ok:true,total:search(items,{q:args.join(' '),form:'all'}).length,results:search(items,{q:args.join(' '),form:'all'}).map(publicEntry),truncated:false};
 else if(cmd==='health')result={ok:true,unicodeVersion:catalog.unicodeVersion,total:catalog.total};
 else if(cmd==='capabilities')result=capabilities;
 else if(cmd==='inspect'||cmd==='strip'){if(!args[0])throw Error('Supply a UTF-8 file path');const text=await readFile(args[0],'utf8');result=cmd==='inspect'?await inspect(text,items.map(x=>x.emoji)):{ok:true,carrier:await strip(text,items.map(x=>x.emoji))};}
 else if(cmd==='compose'){if(!args[0])throw Error('Supply JSON file with carrier, content, kind');const p=JSON.parse(await readFile(args[0],'utf8'));result={ok:true,...await compose(p.carrier,p.content,p.kind)};}
 else throw Error('Usage: node cli.mjs search QUERY | health | capabilities | inspect FILE | strip FILE | compose JSON_FILE');
 console.log(JSON.stringify(result,null,2));
}catch(e){console.error(JSON.stringify({ok:false,error:e.message}));process.exitCode=1;}
