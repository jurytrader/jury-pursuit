// a new game: folded board on every phone, one shared random starter, and the right phone speaks
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),ws=require('ws'),aedes=require('aedes')(),assert=require('assert');const {createWebSocketStream}=ws;
const hs=http.createServer();new ws.Server({server:hs}).on('connection',c=>aedes.handle(createWebSocketStream(c)));hs.listen(9701);
const T={html:'text/html',js:'text/javascript',json:'application/json',jpg:'image/jpeg',png:'image/png',webp:'image/webp',woff2:'font/woff2',mp3:'audio/mpeg'};
http.createServer((q,r)=>{const f=q.url.split(/[?#]/)[0].replace(/^\/$/,'/index.html');try{const b=require('./solo')(f,fs.readFileSync(__dirname+'/..'+f));r.setHeader('content-type',T[f.split('.').pop()]||'text/plain');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(8700);
const O=process.env.SHOTS||'/tmp',W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}),errs=[];
 const phone=async(w,h,calm)=>{const p=await(await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,reducedMotion:calm?'reduce':'no-preference'})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>{self.said=[];self.spoke=k=>self.said.push(k);const a=AudioBufferSourceNode.prototype.start;self.clips=0;AudioBufferSourceNode.prototype.start=function(...x){if(this.buffer?.duration>.6)self.clips++;return a.apply(this,x)}});
  await p.route('**/relays.js',r=>r.fulfill({contentType:'text/javascript',body:"const RELAYS=['ws://localhost:9701'];"}));await p.goto('http://localhost:8700/');await p.waitForFunction(()=>!/Loading/.test(document.getElementById('msg').textContent));return p};
 const a=await phone(390,844),k=await phone(360,740),m=await phone(390,844,true),P=[a,k,m],N=['Dad','Kai','Mia'],g=p=>p.evaluate(()=>JSON.parse(localStorage['jury-pursuit-4']).g),vis=(p,s)=>p.isVisible(s),said=()=>Promise.all(P.map(p=>p.evaluate(()=>self.said)));
 await a.click('#start');await a.fill('#me2','Dad');await a.press('#me2','Tab');await W(1300);const code=await a.textContent('#gc');
 for(const p of[k,m]){await p.click('#joinBtn');await p.fill('#me1',N[P.indexOf(p)]);await p.fill('#code',code);await p.click('#jf button')}await W(2300);
 for(const p of P){assert(!await vis(p,'#ring')&&!await vis(p,'#act')&&!await vis(p,'#gameRow')&&!await vis(p,'#setup'),'the waiting room has the screen to itself');assert.equal(await p.textContent('#done'),'Open the board');assert.equal(await p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&/Open the board/.test(b.textContent)).length),1);assert.match(await p.textContent('#lvS'),/^3 players are in/)}await k.screenshot({path:O+'/O0.png'});
 await k.reload();await k.waitForFunction(()=>!/Loading/.test(document.getElementById('msg').textContent));await k.click('#done');const kept=await k.evaluate(()=>self.ev?self.ev('want'):null);await k.waitForSelector('#fold',{state:'visible',timeout:5000});console.log('early tap kept:',kept);await W(300);for(const [i,t]of[[1,650],[2,500],[3,800],[4,600],[5,1500],[6,1500],[7,2400],[8,1900]]){await W(t);await k.screenshot({path:O+'/O'+i+'.png'});if(i===5)assert(!await vis(k,'#act'),'no rolling yet')}
 await a.waitForFunction(()=>document.getElementById('orbit').hidden&&!document.getElementById('fold'),null,{timeout:12000});await k.waitForFunction(()=>document.getElementById('orbit').hidden,null,{timeout:12000});await W(700);
 const G=await Promise.all(P.map(g)),w=G[0].op.w;for(const x of G)assert.equal(x.op.w,w);assert.equal(G[0].op.l.length,3);const of=t=>Object.values(G[0].pl).find(p=>p[4]===t)[0],name=of(w),me=P[N.indexOf(name)];
 assert.deepEqual(await said(),N.map(n=>n===name?['turn']:[]),'only the starter hears it');assert(await vis(me,'#act'));for(const p of P)if(p!==me)assert(!await vis(p,'#act'));await me.screenshot({path:O+'/O9.png'});
 console.log(name,'starts; recorded clips played:',await me.evaluate(()=>self.clips));assert.equal(await me.evaluate(()=>self.clips),1);
 // the turn passes: only the next player's phone speaks, once
 await me.evaluate(()=>{});const L=G[0].op.l,nk=L[(L.indexOf(w)+1)%3],nx=P[N.indexOf(of(nk))];await me.click('#ups button:not([aria-pressed=true])');await me.click('#pX');
 await a.click(`#ups button[data-k="${nk}"]`);await a.click('#pTurn');await W(1200);
 {const s=await said();assert.deepEqual(s[P.indexOf(nx)],['turn']);assert.equal(s.flat().length,2,JSON.stringify(s))}
 // someone who arrives before the first roll can be drawn in; the first roll closes that for good
 const j=await phone(390,700);await j.click('#joinBtn');await j.fill('#me1','Zoe');await j.fill('#code',code);await j.click('#jf button');await W(2500);assert(!await vis(j,'#orbit'),'no replay for a late arrival');assert(await vis(a,'#repick'));
 await a.click('#repick');await W(400);await j.waitForFunction(()=>!document.getElementById('orbit').hidden,null,{timeout:9000});await j.click('#ring',{position:{x:20,y:20}});assert(!await vis(j,'#orbit'),'a tap skips it');assert.equal((await g(a)).op.l.length,4);assert(!await vis(a,'#repick'));
 // fair: every player gets picked about equally often
 const F=await a.evaluate(()=>{if(!self.ev)return null;return self.ev('(()=>{const n={};for(let i=0;i<4000;i++){const w=chooser().w;n[w]=(n[w]||0)+1}return Object.values(n)})()')});if(F){console.log('picks in 4000:',F.join());assert(F.length===4&&F.every(v=>v>850&&v<1150))}
 assert.deepEqual(errs,[]);console.log('OPEN PASS');process.exit()
})().catch(e=>{console.log('FAIL',e);process.exit(1)});
