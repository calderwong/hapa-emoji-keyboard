import {packager} from '@electron/packager';
import {flipFuses,FuseVersion,FuseV1Options,getCurrentFuseWire} from '@electron/fuses';
import {mkdir,cp,writeFile,readFile,mkdtemp,rm} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
if(process.platform!=='darwin'||process.arch!=='arm64')throw Error('This packaging recipe targets CJ’s arm64 Mac.');
const pkg=JSON.parse(await readFile(join(root,'package.json'),'utf8'));
const output=join(root,'release','v'+pkg.version);
await mkdir(join(root,'evidence'),{recursive:true});
const stage=await mkdtemp(join(root,'evidence','desktop-stage-'));
try{
 for(const folder of ['public','src','data','desktop','docs'])await cp(join(root,folder),join(stage,folder),{recursive:true,filter:p=>!p.includes('/reference-17')});
 for(const file of ['README.md','hapa-node.json'])await cp(join(root,file),join(stage,file));
 await writeFile(join(stage,'package.json'),JSON.stringify({name:pkg.name,productName:'Hapa Emoji Keyboard',version:pkg.version,type:'module',main:'desktop/main.mjs',description:'A small, always-available local Hapa emoji palette'},null,2));
 const [dir]=await packager({dir:stage,out:output,name:'Hapa Emoji Keyboard',platform:'darwin',arch:'arm64',electronVersion:pkg.devDependencies.electron,appBundleId:'local.hapa.emoji-keyboard',appCategoryType:'public.app-category.productivity',icon:join(root,'desktop/assets/HapaEmoji.icns'),asar:true,prune:false,overwrite:false,download:{cacheRoot:join(root,'evidence/electron-cache')},tmpdir:join(root,'evidence/package-tmp'),extendInfo:{NSHumanReadableCopyright:'Hapa prototype · Unicode data © Unicode, Inc.',LSMinimumSystemVersion:'12.0'}});
 const appPath=join(dir,'Hapa Emoji Keyboard.app');
 await flipFuses(appPath,{version:FuseVersion.V1,[FuseV1Options.RunAsNode]:false,[FuseV1Options.EnableNodeOptionsEnvironmentVariable]:false,[FuseV1Options.EnableNodeCliInspectArguments]:false,[FuseV1Options.OnlyLoadAppFromAsar]:true,[FuseV1Options.EnableEmbeddedAsarIntegrityValidation]:true,[FuseV1Options.GrantFileProtocolExtraPrivileges]:false});
 execFileSync('/usr/bin/codesign',['--force','--deep','--sign','-',appPath],{timeout:60000,stdio:'pipe',env:{PATH:'/usr/bin:/bin'},shell:false});
 execFileSync('/usr/bin/codesign',['--verify','--deep','--strict',appPath],{timeout:30000,stdio:'pipe',env:{PATH:'/usr/bin:/bin'},shell:false});
 const receipt={ok:true,appPath,architecture:'arm64',electron:pkg.devDependencies.electron,version:pkg.version,signing:'local ad-hoc signature only; no Developer ID; not notarized',fuses:await getCurrentFuseWire(appPath),builtAt:new Date().toISOString()};
 await writeFile(join(root,'evidence/desktop-build.json'),JSON.stringify(receipt,null,2));console.log(JSON.stringify(receipt,null,2));
}finally{await rm(stage,{recursive:true,force:true});}
