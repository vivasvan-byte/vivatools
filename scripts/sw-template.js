/* Generated static-only cache. Never cache uploaded documents or arbitrary requests. */
const ASSETS=__ASSETS__;
const VERSION='__VERSION__';
const PREFIX='vivatools-static-';
const CACHE=PREFIX+VERSION;
const allowed=new Map(ASSETS.map(asset=>[asset.url,asset]));
async function verified(asset){const response=await fetch(asset.url,{cache:'reload'});if(!response.ok||response.redirected)throw new Error('Asset unavailable');const bytes=await response.clone().arrayBuffer();const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');if(hash!==asset.hash)throw new Error('Asset version mismatch');return response}
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);let cursor=0;try{const results=await Promise.allSettled(Array.from({length:4},async()=>{while(cursor<ASSETS.length){const asset=ASSETS[cursor++];await cache.put(asset.url,await verified(asset))}}));if(results.some(r=>r.status==='rejected'))throw new Error('Incomplete offline cache')}catch(error){await caches.delete(CACHE);throw error}})()));
// No skipWaiting: an update cannot interrupt documents open in existing tabs.
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);await self.clients.claim()})()));
async function staticResponse(asset){const cache=await caches.open(CACHE);const cached=await cache.match(asset.url);if(cached)return cached;const response=await verified(asset);await cache.put(asset.url,response.clone());return response}
self.addEventListener('fetch',event=>{const request=event.request,url=new URL(request.url);if(request.method!=='GET'||url.origin!==self.location.origin)return;if(request.mode==='navigate'){event.respondWith(staticResponse(allowed.get('/index.html')));return}if(!url.search&&allowed.has(url.pathname))event.respondWith(staticResponse(allowed.get(url.pathname)))});
self.addEventListener('message',event=>{if(event.data?.type!=='STATUS'||!event.ports[0])return;event.waitUntil((async()=>{const cache=await caches.open(CACHE),keys=new Set((await cache.keys()).map(r=>new URL(r.url).pathname));event.ports[0].postMessage({version:VERSION,ready:ASSETS.every(a=>keys.has(a.url)),count:ASSETS.length,bytes:ASSETS.reduce((n,a)=>n+a.bytes,0)})})())});

self.addEventListener('message',event=>{if(event.data?.type!=='REPAIR')return;event.waitUntil((async()=>{try{for(const asset of ASSETS)await staticResponse(asset)}finally{event.source?.postMessage({type:'OFFLINE_STATUS'})}})())});
