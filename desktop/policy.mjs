export const ORIGIN='hapa-emoji://app';
export const ENTRY=ORIGIN+'/';
export const CLIPBOARD_LIMIT=65536;
export const resources=new Map([
 ['/', 'public/index.html'],['/index.html','public/index.html'],
 ...['app.mjs','style.css','desktop.mjs','desktop.css','integration.html','integration.mjs','integration.css','string-tools.mjs','detail-tools.mjs','memory-tools.mjs','copy-ledger.mjs','strings.css'].map(f=>['/'+f,'public/'+f]),
 ...['hapa-neon.css','hapa-card.css','hapa-transitions.css'].map(f=>['/vendor/'+f,'public/vendor/'+f]),
 ...['catalog.mjs','envelope.mjs','strings.mjs','details.mjs','memory.mjs','copy-ledger.mjs'].map(f=>['/src/'+f,'src/'+f]),
 ...['CONTRACT.md','PROVENANCE.md','VERIFICATION.md','DESKTOP.md','MEMORY.md','API.md','CLI.md','FEATURE_PARITY.md','HAPA_CONNECTIVITY.md','PUBLICATION_BOUNDARY.md'].map(f=>['/docs/'+f,'docs/'+f]),
 ['/api/catalog','data/catalog.json'],['/api/meanings','data/hapa-events.json'],['/api/marks','data/hapa-marks.json'],['/LICENSE.txt','data/unicode/LICENSE.txt']
]);
export const externalURLs=new Set([
 'https://blog.unicode.org/2026/09/announcing-unicode-standard-version-180.html',
 ...['emoji-test.txt','emoji-sequences.txt','emoji-zwj-sequences.txt'].map(f=>'https://www.unicode.org/Public/18.0.0/emoji/'+f),
 'https://www.unicode.org/Public/18.0.0/ucd/emoji/emoji-variation-sequences.txt',
 'https://www.unicode.org/license.txt',
 'http://127.0.0.1:8795/writers-room/'
]);
export function appURL(value){try{const u=new URL(value);return u.protocol==='hapa-emoji:'&&u.host==='app'&&!u.username&&!u.password;}catch{return false;}}
export function resourceFor(value){if(!appURL(value))return null;return resources.get(new URL(value).pathname)||null;}
export function navigationAllowed(value){return appURL(value)&&['/','/index.html','/integration.html'].includes(new URL(value).pathname);}
export function clipboardText(value){if(typeof value!=='string'||Buffer.byteLength(value,'utf8')>CLIPBOARD_LIMIT)throw Error('Clipboard text exceeds 65,536 bytes');return value;}
export function preferences(value={}){return {alwaysOnTop:typeof value.alwaysOnTop==='boolean'?value.alwaysOnTop:true,bounds:value.bounds&&Number.isInteger(value.bounds.width)&&Number.isInteger(value.bounds.height)?{width:Math.max(360,Math.min(1400,value.bounds.width)),height:Math.max(440,Math.min(1400,value.bounds.height)),...(Number.isInteger(value.bounds.x)&&Number.isInteger(value.bounds.y)?{x:value.bounds.x,y:value.bounds.y}:{})}:{width:400,height:560}};}
