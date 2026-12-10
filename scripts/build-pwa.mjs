import {readdir,readFile,writeFile} from 'node:fs/promises';
import {Script} from 'node:vm';
import {createHash} from 'node:crypto';
const hash=b=>createHash('sha256').update(b).digest('hex');
async function walk(dir){const result=[];for(const entry of await readdir(dir,{withFileTypes:true})){const path=`${dir}/${entry.name}`;if(entry.isDirectory())result.push(...await walk(path));else result.push(path)}return result}
const assets=[];for(const path of (await walk('dist')).sort()){if(['dist/sw.js','dist/_headers','dist/_redirects'].includes(path))continue;const data=await readFile(path);assets.push({url:path==='dist/index.html'?'/':`/${path.slice(5)}`,hash:hash(data),bytes:data.length})}
const template=await readFile('scripts/sw-template.js','utf8');
const version=hash(JSON.stringify(assets)+template).slice(0,20);
const script=template.replace('__ASSETS__',JSON.stringify(assets)).replace('__VERSION__',version);
new Script(script); // Fail the build on malformed service-worker JavaScript.
await writeFile('dist/sw.js',script);
console.log(`PWA ${version}: ${assets.length} static assets, ${(assets.reduce((n,a)=>n+a.bytes,0)/1048576).toFixed(2)} MiB. No user data cached.`);
