/* Serves the unlocked book from this iPad, so that it opens without internet. */
const FILES='book-files',META='book-meta',root=new URL('./',self.location.href).href,at=n=>root+'__'+n;
const read=async n=>{const r=await(await caches.open(META)).match(at(n));return r?r.json():null};
/* a downloaded update takes over when the app opens, never while a page is being coloured */
const promote=async()=>{const n=await read('next');if(!n)return;const m=await caches.open(META);await m.put(at('current'),new Response(JSON.stringify(n)));await m.delete(at('next'));
  const keep=new Set(Object.values(n.list).map(at)),box=await caches.open(FILES);for(const q of await box.keys())if(!keep.has(q.url))await box.delete(q)};
const serve=async(e,path)=>{
  if(e.request.mode==='navigate')await promote();
  const c=await read('current'),name=c?.list[path];
  if(name){const r=await(await caches.open(FILES)).match(at(name));if(r)return r}
  return fetch(e.request)};
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);u.search=u.hash='';if(e.request.method!=='GET'||!u.href.startsWith(root))return;const p=u.href.slice(root.length);
  if(p==='version.json'||p==='sw.js'||p.startsWith('data/'))return;e.respondWith(serve(e,p||'index.html'))});
