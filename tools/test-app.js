// the installable app: offline start, saved state offline, update offer, install button
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),ws=require('ws'),aedes=require('aedes')(),assert=require('assert');
const s=http.createServer();new ws.Server({server:s}).on('connection',c=>aedes.handle(ws.createWebSocketStream(c)));s.listen(9501);
const T={html:'text/html',js:'text/javascript',json:'application/json',webmanifest:'application/manifest+json',jpg:'image/jpeg',png:'image/png',woff2:'font/woff2'},O=process.env.SHOTS||'/tmp';let bump=0;
http.createServer((q,r)=>{const f=q.url.split(/[?#]/)[0].replace(/^\/$/,'/index.html');try{let b=require('./solo')(f,fs.readFileSync(__dirname+'/..'+f));if(f==='/relays.js')b="const RELAYS=['ws://localhost:9501'];";if(bump&&f==='/index.html')b=String(b).replace(/const VERSION='\w+'/,"const VERSION='abcdef0123'");r.setHeader('content-type',T[f.split('.').pop()]||'text/plain');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(8500);
(async()=>{
 const b=await chromium.launch(),errs=[],W=ms=>new Promise(r=>setTimeout(r,ms));
 const phone=async()=>{const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36'});await c.addInitScript(()=>{self.SWTEST=1});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8500/');await p.waitForFunction(()=>!/Loading/.test(document.getElementById('msg').textContent));return p};
 const a=await phone(),k=await phone(),ready=p=>p.waitForFunction(()=>!/Loading/.test(document.getElementById('msg').textContent),null,{timeout:9000});
 const cdp=await a.context().newCDPSession(a),man=await cdp.send('Page.getAppManifest');assert.deepEqual(man.errors,[]);const M=JSON.parse(man.data);for(const i of[...M.icons,...M.screenshots]){const d=fs.readFileSync(__dirname+'/../'+i.src);assert.equal(d.readUInt32BE(16)+'x'+d.readUInt32BE(20),i.sizes,i.src)}
 const inst=await cdp.send('Page.getInstallabilityErrors').catch(()=>({installabilityErrors:[]}));console.log('installability:',inst.installabilityErrors.map(e=>e.errorId));
 // the button explains itself, or uses the browser's own prompt when there is one
 assert(await a.isVisible('#instBtn'));await a.screenshot({path:O+'/P1home.png'});await a.evaluate(()=>{self.asked=0});
 await k.click('#instBtn');assert.match(await k.textContent('#iL'),/Add to Home screen/);await k.screenshot({path:O+'/P2how.png'});await k.click('#iX');
 await k.evaluate(()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=()=>{self.asked=1};e.userChoice=Promise.resolve({});dispatchEvent(e)});await k.click('#instBtn');assert.equal(await k.evaluate(()=>self.asked),1);await k.evaluate(()=>dispatchEvent(new Event('appinstalled')));assert(!await k.isVisible('#instBtn'));
 // a game under way, then no connection at all: the app still opens with the game in place
 await a.click('#start');await a.fill('#me2','Dad');await a.press('#me2','Tab');await W(1500);const code=await a.textContent('#gc');await a.click('#done');await k.click('#joinBtn');await k.fill('#me1','Kai');await k.fill('#code',code);await k.click('#jf button');await W(1800);
 await a.waitForFunction(async()=>{const c=await caches.open('jury-pursuit');return (await c.keys()).length>=11&&navigator.serviceWorker.controller},null,{timeout:9000});
 await a.context().setOffline(true);await a.reload();await ready(a);assert(await a.isVisible('#ring')&&await a.isVisible('#act'));assert.equal(await a.locator('#ups button').count(),2);assert(await a.evaluate(()=>document.fonts.load('700 20px Besley').then(l=>l.length>0)));assert.match(await a.textContent('#msg'),/Not connected/);
 await a.context().setOffline(false);await a.reload();await ready(a);await W(1500);assert.match(await a.textContent('#gameBtn'),/2 phones/);
 // a new version is offered and taken, and the game is still there
 const back=()=>a.evaluate(()=>{const n=Date.now;self.ahead=(self.ahead||0)+90000;const d=self.ahead;Date.now=()=>n()+d;dispatchEvent(new Event('visibilitychange'));Date.now=n});await back();await W(900);assert(!await a.isVisible('#upd'),'nothing offered when nothing is new');bump=1;await back();await a.waitForSelector('#upd:not([hidden])');await a.screenshot({path:O+'/P3update.png'});await a.click('#upd');await W(500);await ready(a);assert.match(await a.content(),/VERSION='abcdef0123'/);assert.equal(await a.locator('#ups button').count(),2);
 assert.deepEqual(errs,[]);console.log('APP PASS');process.exit(0);
})().catch(e=>{console.error('FAIL',e);process.exit(1)});
