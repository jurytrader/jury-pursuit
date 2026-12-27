// Keeps a copy of the game on the phone so it opens without a connection. The page and questions always come fresh when there is one.
const CACHE='jury-pursuit',FILES=['./','questions.json','notes.json','choices.json','relays.js','mqtt.js','qrcode.js','wood.jpg','linen.png','board.webp','besley.woff2','shrikhand.woff2','press-start.woff2','jersey.woff2','jersey-ext.woff2','manifest.webmanifest','icons/icon-192.png','voice/turn.mp3','voice/next.mp3','voice/win.mp3','voice/champ.mp3','voice/time.mp3'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'no-cache'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 const page=e.request.mode==='navigate'&&/\/(index\.html)?$/.test(u.pathname),key=page?'./':u.origin+u.pathname;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE),old=await c.match(key);
  const net=fetch(page?self.registration.scope:u.href,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(key,r.clone());return r});
  net.catch(()=>{});
  if(!old)return net;
  // on a weak signal, do not keep people waiting: after four seconds use the copy
  try{const r=await Promise.race([net,new Promise((_,no)=>setTimeout(no,4000))]);return r&&r.ok?r:old}catch{return old}
 })());
});
