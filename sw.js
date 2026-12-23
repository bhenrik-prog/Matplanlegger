const C='matplan-v10';
const FILES=['./','index.html','app.css?v=10','app.js?v=10','config.js?v=10','vendor/supabase-2.119.2.js','manifest.webmanifest','icon-192.png','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// Nett først for appens egne filer (nye versjoner kommer med en gang), cache når du er frakoblet.
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./'))))});

// Push-varsel når den andre endrer handlelisten. Et varsel som ikke er lest ennå slås sammen med det nye.
const list=(a,n=6)=>a.length<=n?a.join(', '):a.slice(0,n).join(', ')+` og ${a.length-n} til`;
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(_){d={body:e.data?e.data.text():''}}
  e.waitUntil((async()=>{
    if(d.kind!=='list')return self.registration.showNotification(d.title||'Matplanlegger',{body:d.body||'',icon:'icon-192.png',tag:'matplan-test',data:{}});
    let prev=null;try{prev=(await self.registration.getNotifications({tag:'handleliste'}))[0]?.data||null}catch(_){}
    const a=new Set(prev?.added||[]),r=new Set(prev?.removed||[]);let done=(prev?.done||0)+(d.done||0);
    for(const x of d.added||[]){if(r.has(x))r.delete(x);else a.add(x)}
    for(const x of d.removed||[]){if(a.has(x))a.delete(x);else r.add(x)}
    const who=d.who||'Noen',lines=[];
    if(a.size)lines.push('Lagt til: '+list([...a]));
    if(r.size)lines.push('Fjernet: '+list([...r]));
    if(done)lines.push(`Har handlet ${done} ${done===1?'vare':'varer'}`);
    const title=!a.size&&!r.size&&done?`${who} har handlet`:`${who} har endret handlelisten`;
    return self.registration.showNotification(title,{body:lines.join('\n')||'Åpne appen for å se listen.',icon:'icon-192.png',tag:'handleliste',renotify:true,data:{added:[...a],removed:[...r],done}});
  })())});
self.addEventListener('notificationclick',e=>{e.notification.close();
  e.waitUntil((async()=>{const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const c of cs){c.postMessage({tab:'liste'});if('focus' in c)return c.focus()}
    return self.clients.openWindow(self.registration.scope+'#handle')})())});
