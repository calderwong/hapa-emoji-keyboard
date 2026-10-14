// Node 22+, no npm packages, network, database, Mac APIs or clipboard access.
import {readFile,stat} from 'node:fs/promises';
import {inspect,LIMITS} from './envelope.mjs';
try{
 const input=process.argv[2];let bytes;
 if(input==='--stdin'){const chunks=[];let size=0;for await(const c of process.stdin){size+=c.length;if(size>LIMITS.inputBytes)throw Error('Input exceeds 65536 bytes');chunks.push(c);}bytes=Buffer.concat(chunks);}
 else{if(!input)throw Error('Usage: node decoder.mjs FILE | --stdin');if((await stat(input)).size>LIMITS.inputBytes)throw Error('Input exceeds 65536 bytes');bytes=await readFile(input);}
 const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes),result=await inspect(text);
 console.log(JSON.stringify(result,null,2));if(result.state!=='valid')process.exitCode=2;
}catch(e){console.error(JSON.stringify({ok:false,error:e.message}));process.exitCode=1;}
