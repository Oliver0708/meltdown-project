// 패치를 내려받은 뒤 사용자가 적용을 누르거나 모든 창을 닫을 때 교체한다.
const V='md-lab-a29dee57a6c5cd94',CORE=['./','./index.html','./lab/index.html','./lab/operator27.js','./lab/threat33.js','./lab/locker37.js','./lab/photos53/group.jpg','./lab/photos53/id.jpg','./lab/photos53/city.jpg','./lab/photos53/cctv.jpg','./lab/photos53/key.jpg','./lab/photos53/seize.jpg','./shift/index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png','./mdgl.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'}))))));
self.addEventListener('message',e=>{if(e.data?.md==='apply-patch')e.waitUntil(self.skipWaiting())});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim();
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>/^md-(?:\d{4}-\d{6}|lab-[a-f0-9]+)(?:-ext)?$/.test(k)&&k!==V&&k!==V+'-ext').map(k=>caches.delete(k)))
})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||/\.zip$/i.test(u.pathname)||r.headers.has('range'))return;
 const local=u.href.startsWith(self.registration.scope);
 if(!local&&!/^(fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname))return;
 e.respondWith((async()=>{
  const c=await caches.open(local?V:V+'-ext');
  const base=new URL(u.pathname,location.origin);
  if(base.pathname.endsWith('/lab/'))base.pathname+='index.html';
  const core=local&&CORE.some(path=>new URL(path,self.registration.scope).href===base.href);
  const key=core?base.href:r;
  const hit=await c.match(key);
  if(hit&&(core||!local))return hit;
  try{
   const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),8000);
   let res;try{res=await fetch(r,{signal:ctl.signal})}finally{clearTimeout(timer)}
   if(res.ok&&res.status===200)try{await c.put(key,res.clone())}catch{}
   return res
  }catch{return hit||Response.error()}
 })())
});
