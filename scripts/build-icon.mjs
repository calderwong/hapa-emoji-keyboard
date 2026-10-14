import {deflateSync} from 'node:zlib';
import {mkdir,writeFile} from 'node:fs/promises';
const size=1024,rows=Buffer.alloc((size*4+1)*size);
const shapes=[{x:104,y:104,w:816,h:816,r:180,color:[15,31,49]},{x:148,y:148,w:728,h:728,r:142,color:[8,17,30]},
 {x:242,y:241,w:91,h:390,r:20,color:[0,243,255]},{x:575,y:241,w:91,h:390,r:20,color:[0,243,255]},{x:315,y:386,w:285,h:89,r:14,color:[0,243,255]},
 {x:240,y:709,w:108,h:72,r:18,color:[77,172,254]},{x:378,y:709,w:108,h:72,r:18,color:[157,116,255]},{x:516,y:709,w:108,h:72,r:18,color:[246,201,109]},{x:654,y:709,w:108,h:72,r:18,color:[57,220,104]},
 {x:716,y:235,w:16,h:102,r:8,color:[246,201,109]},{x:673,y:278,w:102,h:16,r:8,color:[246,201,109]}];
for(let y=0;y<size;y++)for(let x=0;x<size;x++){let c=[0,0,0,0];for(const s of shapes){const dx=Math.max(s.x+s.r-x,0,x-(s.x+s.w-s.r)),dy=Math.max(s.y+s.r-y,0,y-(s.y+s.h-s.r));if(x>=s.x&&x<=s.x+s.w&&y>=s.y&&y<=s.y+s.h&&dx*dx+dy*dy<=s.r*s.r)c=[...s.color,255];}const i=y*(size*4+1)+1+x*4;rows.set(c,i);}
function crc(bytes){let c=0xffffffff;for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
function chunk(type,data){const t=Buffer.from(type),out=Buffer.alloc(12+data.length);out.writeUInt32BE(data.length);t.copy(out,4);data.copy(out,8);out.writeUInt32BE(crc(Buffer.concat([t,data])),out.length-4);return out;}
const header=Buffer.alloc(13);header.writeUInt32BE(size);header.writeUInt32BE(size,4);header[8]=8;header[9]=6;
const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(rows)),chunk('IEND',Buffer.alloc(0))]);
const icns=Buffer.alloc(16+png.length);icns.write('icns');icns.writeUInt32BE(icns.length,4);icns.write('ic10',8);icns.writeUInt32BE(png.length+8,12);png.copy(icns,16);
const folder=new URL('../desktop/assets/',import.meta.url);await mkdir(folder,{recursive:true});await writeFile(new URL('HapaEmoji.png',folder),png);await writeFile(new URL('HapaEmoji.icns',folder),icns);
