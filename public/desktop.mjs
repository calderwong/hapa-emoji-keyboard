const native=window.hapaDesktop;
if(native){
 const $=id=>document.getElementById(id),make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 document.body.classList.add('desktop');
 const css=make('link');css.rel='stylesheet';css.href='/desktop.css';document.head.append(css);
 const shell=document.querySelector('.app-shell');
 const bar=make('header','desktop-bar'),name=make('span','desktop-name','HAPA / EMOJI'),stay=make('button','stay-top','Stay on top'),menu=make('button','desktop-more','•••');
 stay.id='desktop-stay';stay.setAttribute('aria-label','Keep keyboard always on top');stay.setAttribute('aria-pressed','true');menu.setAttribute('aria-label','Keyboard menu');bar.append(name,stay,menu);shell.prepend(bar);
 function modal(id,title){const d=make('dialog','desktop-dialog');d.id=id;const h=make('div','modal-head'),t=make('h2',null,title),close=make('button',null,'✕');close.setAttribute('aria-label','Close '+title.toLowerCase());close.onclick=()=>d.close();h.append(t,close);d.append(h);document.body.append(d);return d;}
 function show(d){for(const other of document.querySelectorAll('dialog[open]'))if(other!==d)other.close();d.showModal();d.scrollTop=0;}
 const details=modal('desktop-details','Symbol details');details.append($('inspector'));
 const filter=modal('desktop-filters','Filter emoji');filter.append(document.querySelector('.filter-row'));
 const menuDialog=modal('desktop-menu','Keyboard menu');
 for(const [label,source] of [['＋  Emoji String','string-open'],['◇  Fill / Uncover','envelope-open'],['⌘  Keyboard guide','guide-open'],['◉  Unicode 18.0 & sources','provenance-open']]){const b=make('button','wide',label);b.onclick=()=>{menuDialog.close();$(source).click();};menuDialog.append(b);}
 const marks=make('button','wide','Hapa Marks · text symbols');marks.onclick=()=>{menuDialog.close();document.querySelector('[data-scope="hapa"]').click();$('search').value='hapa-mark';$('search').dispatchEvent(new Event('input'));};menuDialog.append(marks);
 const lab=make('a','desktop-lab','Hapa app integration contract →');lab.href='/docs/CONTRACT.md';menuDialog.append(lab,make('p','fine','A local desktop palette. Copy explicitly, then paste with ⌘V in any app. Close the window or press ⌘Q to quit.'));
 menu.onclick=()=>show(menuDialog);
 const filters=make('button','desktop-filter-button','Filters'),version=make('button','desktop-version','Unicode 18.0'),newString=make('button','desktop-filter-button','＋ String'),tools=make('div','desktop-tools');newString.onclick=()=>$('string-open').click();filters.setAttribute('aria-haspopup','dialog');filters.onclick=()=>show(filter);version.onclick=()=>$('provenance-open').click();const fill=make('button','desktop-filter-button','◇ Fill'),uncover=make('button','desktop-filter-button','Uncover');fill.onclick=()=>$('compose-open').click();uncover.onclick=()=>document.dispatchEvent(new Event('hapa:uncover'));tools.append(version,newString,fill,uncover,filters);document.querySelector('.library-head').append(tools);
 const dock=make('div','desktop-dock'),selection=make('button','desktop-selection'),symbol=make('span','emoji'),label=make('span','desktop-selection-label'),pin=make('button','desktop-pin','☆'),copy=make('button','primary desktop-copy','Copy ↵');
 selection.setAttribute('aria-label','Open selected emoji details');selection.append(symbol,label);selection.onclick=()=>show(details);pin.setAttribute('aria-label','Pin selected emoji');pin.onclick=()=>$('pin').click();copy.onclick=()=>$('copy').click();dock.append(selection,pin,copy);shell.append(dock,make('div','desktop-foot','5,779 Unicode forms · ⌘K search · ⌘V paste anywhere'));
 document.addEventListener('hapa:selection',event=>{symbol.textContent=event.detail.emoji;symbol.classList.toggle('is-string',event.detail.string);symbol.classList.toggle('is-mark',event.detail.mark);label.textContent=(event.detail.metadata?'◇ ':'')+event.detail.name;selection.title=event.detail.name+' · details';pin.textContent=event.detail.pinned?'★':'☆';pin.setAttribute('aria-pressed',String(event.detail.pinned));pin.setAttribute('aria-label',(event.detail.pinned?'Unpin':'Pin')+' selected emoji');});
 const labels={all:'All',hapa:'Hapa',strings:'Strings',pins:'Pinned',recents:'Recent'};for(const b of document.querySelectorAll('[data-scope]')){for(const n of b.childNodes)if(n.nodeType===3)n.textContent=' '+labels[b.dataset.scope]+' ';}
 const dirtySources=new Set();document.addEventListener('hapa:dirty',event=>{if(event.detail.dirty)dirtySources.add(event.detail.source);else dirtySources.delete(event.detail.source);native.setDirty?.(dirtySources.size>0);});
 $('search').placeholder='Find emoji, :loom:, a meaning…';
 function updateTop(value){stay.setAttribute('aria-pressed',String(value));stay.textContent=value?'● On top':'○ On top';}
 native.getState().then(s=>updateTop(s.alwaysOnTop));
 stay.onclick=async()=>{stay.disabled=true;try{const s=await native.setAlwaysOnTop(stay.getAttribute('aria-pressed')!=='true');updateTop(s.alwaysOnTop);}finally{stay.disabled=false;}};
 native.onFocus(()=>{if(!document.querySelector('dialog[open]')){$('search').focus();$('search').select();}});
 // Only bundled docs may be fetched. External references use a native confirmation
 // and a main-process exact allowlist. No payload or pointer becomes a link.
 document.addEventListener('click',async event=>{const a=event.target.closest('a');if(!a)return;const u=new URL(a.href);if(u.protocol==='hapa-emoji:'&&u.host==='app'&&(u.pathname.startsWith('/docs/')||u.pathname==='/LICENSE.txt')){event.preventDefault();const d=modal('desktop-document-'+Date.now(),'Reference document');const p=make('pre','desktop-document','Loading bundled document…');d.append(p);show(d);try{const r=await fetch(u.pathname);p.textContent=r.ok?await r.text():'Document unavailable.';}catch{p.textContent='Document unavailable.';}d.addEventListener('close',()=>d.remove(),{once:true});}else if(['https:','http:'].includes(u.protocol)){event.preventDefault();const result=await native.openExternal(u.href);if(result.error){const d=modal('desktop-link-error','Reference link');d.append(make('p',null,result.error));show(d);d.addEventListener('close',()=>d.remove(),{once:true});}}});
}
