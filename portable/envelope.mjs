// Custom Hapa transport, not a Unicode emoji extension. No execution or I/O.
export const LIMITS=Object.freeze({contentBytes:2048,carrierBytes:1024,inputBytes:65536,frameAscii:8192});
const SEP='\u2063',END=String.fromCodePoint(0xE007F),TAG=/[\u{E0020}-\u{E007E}]/u;
const enc=new TextEncoder();
export const byteLength=s=>enc.encode(s).length;
export const codepoints=s=>[...s].map(c=>'U+'+c.codePointAt(0).toString(16).toUpperCase().padStart(4,'0')).join(' ');
export const auditText=s=>[...s].map(c=>/[\p{Default_Ignorable_Code_Point}\p{Bidi_Control}]/u.test(c)?`\\u{${c.codePointAt(0).toString(16).toUpperCase()}}`:c).join('');
function utf8Valid(s){return new TextDecoder().decode(enc.encode(s))===s;}
async function digest(s){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s)))].map(x=>x.toString(16).padStart(2,'0')).join('');}
function b64(s){return btoa(String.fromCharCode(...enc.encode(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function unb64(s){if(!/^[A-Za-z0-9_-]+$/.test(s))throw Error('Invalid base64url');const bytes=Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);if(b64(text)!==s)throw Error('Non-canonical base64url');return text;}
function validate(payload){
 if(!payload||Object.getPrototypeOf(payload)!==Object.prototype||payload.v!==1||!['note','pointer','json'].includes(payload.kind)||typeof payload.carrier!=='string'||typeof payload.content!=='string'||Object.keys(payload).sort().join(',')!=='carrier,content,kind,v')throw Error('Unsupported envelope schema/version');
 if(!payload.carrier||!payload.content.trim())throw Error('Carrier and content are required');
 if(!utf8Valid(payload.carrier)||!utf8Valid(payload.content))throw Error('Invalid Unicode scalar text');
 if(payload.kind==='json'){try{JSON.parse(payload.content);}catch{throw Error('Content must be valid JSON; it is never executed');}}
 if(byteLength(payload.content)>LIMITS.contentBytes)throw Error(`Content exceeds ${LIMITS.contentBytes} UTF-8 bytes; use a pointer or sidecar reference`);
 if(byteLength(payload.carrier)>LIMITS.carrierBytes)throw Error(`Carrier exceeds ${LIMITS.carrierBytes} UTF-8 bytes`);
 if(payload.carrier.includes(SEP)||/\u2063[\u{E0020}-\u{E007F}]/u.test(payload.content))throw Error('Nested inline envelopes are unsupported');
}
export async function compose(carrier,content,kind='note'){
 const payload={v:1,carrier,kind,content};validate(payload);
 const encoded=b64(JSON.stringify(payload)),hash=await digest(encoded),ascii=`hapa1.${encoded}.${hash}`;
 if(ascii.length>LIMITS.frameAscii)throw Error('Frame budget exceeded');
 const frame=SEP+[...ascii].map(c=>String.fromCodePoint(0xE0000+c.charCodeAt(0))).join('')+END;
 return {payload,sidecar:JSON.stringify({format:'hapa.emoji.envelope/v1',payload,sha256:hash},null,2),inline:carrier+frame,carrier,frame,bytes:byteLength(carrier+frame),codepointCount:[...(carrier+frame)].length,integrity:'SHA-256 · sender unverified'};
}
function unknowns(text,known){
 let rest=text;
 // Longest sequences first: preserve legitimate ZWJ, VS and subdivision flags.
 for(const sequence of known)rest=rest.split(sequence).join('');
 return [...rest].filter(c=>/\p{Default_Ignorable_Code_Point}/u.test(c));
}
export async function inspect(text,knownSequences=[]){
 const common={bytes:byteLength(text),codepointCount:[...text].length};
 if(common.bytes>LIMITS.inputBytes)return {...common,state:'oversize',message:`Input exceeds ${LIMITS.inputBytes} UTF-8 bytes. Nothing parsed or stripped.`,recoverable:false};
 const known=[...knownSequences].sort((a,b)=>b.length-a.length);
 let payload,carrier,format,stripText,hash;
 try{
  if(text.trimStart().startsWith('{')){
   let outer;try{outer=JSON.parse(text);}catch{outer=null;}
   if(outer?.format?.startsWith('hapa.emoji.envelope/')){
    if(outer.format!=='hapa.emoji.envelope/v1'||Object.keys(outer).sort().join(',')!=='format,payload,sha256')throw Error('Unsupported sidecar format/version');
    payload=outer.payload;validate(payload);hash=outer.sha256;
    if(typeof hash!=='string'||!/^[a-f0-9]{64}$/.test(hash)||await digest(b64(JSON.stringify(payload)))!==hash)throw Error('Sidecar integrity mismatch');
    carrier=payload.carrier;stripText=carrier;format='sidecar';
   }else if(text.includes('hapa.emoji.envelope/'))throw Error('Malformed sidecar JSON');
  }
  if(!payload){
   const start=text.indexOf(SEP);
   if(start!==-1&&TAG.test(text.slice(start+1,start+3))){
    const tail=text.slice(start+1),end=tail.indexOf(END);
    if(end===-1)throw Error('Truncated tag frame (missing terminator)');
    const tagText=tail.slice(0,end);
    if([...tagText].length>LIMITS.frameAscii)throw Error('Tag frame exceeds parser budget');
    if(![...tagText].every(c=>TAG.test(c)))throw Error('Invalid tag frame code points');
    const ascii=[...tagText].map(c=>String.fromCharCode(c.codePointAt(0)-0xE0000)).join('');
    if(!ascii.startsWith('hapa'))return {...common,state:'unknown',message:'Unknown invisible tag sequence. Preserved; no Hapa frame recognized.',recoverable:false};
    if(!ascii.startsWith('hapa1.'))throw Error('Unsupported Hapa inline version');
    const parts=ascii.split('.');if(parts.length!==3||!/^[a-f0-9]{64}$/.test(parts[2]))throw Error('Malformed Hapa frame');
    const body=unb64(parts[1]);payload=JSON.parse(body);validate(payload);
    if(await digest(parts[1])!==parts[2])throw Error('Integrity mismatch: payload changed');
    carrier=text.slice(0,start);
    if(payload.carrier!==carrier)throw Error('Carrier mismatch: text changed before frame');
    if(tail.slice(end+END.length))throw Error('Trailing text or multiple envelopes unsupported');
    format='inline';stripText=carrier;
   }
  }
  if(payload){const suspicious=unknowns(carrier,known);return {...common,state:'valid',message:`Supported ${format} envelope · integrity matched; sender unverified`,payload,carrier,format,stripText,recoverable:true,warning:suspicious.length?'Carrier also contains unrecognized invisible characters; they are preserved.':null};}
  const suspicious=unknowns(text,known);
  return {...common,state:suspicious.length?'unknown':'none',message:suspicious.length?'Unrecognized invisible characters present. Inspect code points; nothing removed.':'No supported envelope detected. This is not proof that no concealed data exists.',unknownCodepoints:codepoints(suspicious.join('')),recoverable:false};
 }catch(error){return {...common,state:'malformed',message:error.message,recoverable:false};}
}
export async function strip(text,knownSequences=[]){const result=await inspect(text,knownSequences);if(result.state!=='valid')throw Error('Only a recognized, integrity-matched Hapa envelope can be stripped');return result.stripText;}
