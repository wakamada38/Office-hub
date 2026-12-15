const V="office-hub-v12",F=["./","index.html","manifest.json","sheets.html","docs.html","slides.html","sync.js","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!=="share-inbox").map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);
if(r.method==="POST"&&u.pathname.endsWith("/share-target")){e.respondWith((async()=>{try{const fd=await r.formData(),fs=fd.getAll("files").filter(f=>f&&f.name),c=await caches.open("share-inbox");for(let i=0;i<fs.length;i++)await c.put(new URL("shared/"+i,self.registration.scope).href,new Response(fs[i],{headers:{"x-name":fs[i].name,"content-type":fs[i].type||"application/octet-stream"}}));return Response.redirect(new URL("./?shared="+fs.length,self.registration.scope).href,303)}catch(x){return Response.redirect(self.registration.scope,303)}})());return}
if(r.method!=="GET")return;
e.respondWith(caches.match(r).then(c=>c||fetch(r).then(n=>{if(n.ok&&u.origin===location.origin){const k=n.clone();caches.open(V).then(x=>x.put(r,k))}return n}).catch(()=>caches.match("index.html"))))});
