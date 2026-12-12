// PROJECT MELTDOWN 오프라인용 서비스 워커
const V='md-1212-191941',CORE=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png','./mdgl.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(/\.zip$/i.test(u.pathname))return;
 // 같은 사이트: 인터넷이 되면 항상 새 버전, 안 되면 저장해 둔 것
 if(u.origin===location.origin){e.respondWith((async()=>{const c=await caches.open(V);try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),5000);const res=await fetch(r,{signal:ctl.signal});clearTimeout(t);if(res.ok)c.put(r,res.clone());return res}
   catch(err){return (await c.match(r,{ignoreSearch:r.mode==='navigate'}))||(r.mode==='navigate'?await c.match('./index.html'):Response.error())}})());return}
 // 글꼴 등 외부 파일: 저장해 둔 것을 먼저 쓰고 뒤에서 새로 받아 둠
 if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith((async()=>{const c=await caches.open(V+'-ext'),hit=await c.match(r);const net=fetch(r).then(res=>{c.put(r,res.clone());return res}).catch(()=>hit);return hit||net})())}});
