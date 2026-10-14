import test from 'node:test';
import assert from 'node:assert/strict';
import {resources,resourceFor,navigationAllowed,appURL,externalURLs,clipboardText,preferences} from '../desktop/policy.mjs';
import {readFile} from 'node:fs/promises';
test('desktop resource allowlist denies filesystem, credentials and foreign authorities',async()=>{
 for(const [path,file] of resources){assert.equal(resourceFor('hapa-emoji://app'+path),file);await readFile(new URL('../'+file,import.meta.url));}
 for(const url of ['file:///etc/passwd','hapa-emoji://evil/','hapa-emoji://app:80/','hapa-emoji://user@app/','hapa-emoji://app/.git/config','hapa-emoji://app/%2e%2e/package.json','hapa-emoji://app/desktop/main.mjs','hapa-emoji://app/%2Fetc%2Fpasswd','https://example.com'])assert.equal(resourceFor(url),null,url);
 assert.equal(appURL('not a URL'),false);
});
test('only application pages can navigate; references are exact allowlisted destinations',()=>{
 assert.ok(navigationAllowed('hapa-emoji://app/?q=:loom:'));assert.ok(navigationAllowed('hapa-emoji://app/integration.html'));
 for(const url of ['hapa-emoji://app/api/catalog','hapa-emoji://app/docs/CONTRACT.md','javascript:alert(1)','https://example.com'])assert.equal(navigationAllowed(url),false);
 assert.ok(externalURLs.has('http://127.0.0.1:8795/writers-room/'));assert.equal(externalURLs.has('http://127.0.0.1:8795/writers-room/?payload=private'),false);assert.equal(externalURLs.has('https://www.unicode.org.evil.test/'),false);
});
test('desktop clipboard preserves exact sequences and fails on byte limits',()=>{
 assert.equal(clipboardText('🤷🏻‍♂️'),'🤷🏻‍♂️');assert.equal(clipboardText('é'.repeat(32768)).length,32768);assert.throws(()=>clipboardText('é'.repeat(32769)));assert.throws(()=>clipboardText({text:'x'}));
});
test('first launch is compact and on top; stored geometry is bounded',()=>{
 assert.deepEqual(preferences(),{alwaysOnTop:true,bounds:{width:400,height:560}});
 assert.deepEqual(preferences({alwaysOnTop:false,bounds:{x:10,y:20,width:400,height:560}}),{alwaysOnTop:false,bounds:{x:10,y:20,width:400,height:560}});
 assert.deepEqual(preferences({bounds:{width:99999,height:1}}).bounds,{width:1400,height:440});
});
