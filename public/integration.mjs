import {inspect,codepoints} from '/src/envelope.mjs';
const catalog=await (await fetch('/api/catalog')).json();let revision=0;
document.getElementById('demo-draft').addEventListener('input',async event=>{const r=++revision,text=event.target.value,result=await inspect(text,catalog.entries.map(x=>x.emoji));if(r!==revision)return;document.getElementById('draft-state').textContent=`${result.state} · ${result.message}`;document.getElementById('draft-points').textContent=result.state==='oversize'?'Over audit budget':codepoints(text);});
