// notes: a line of context under each answer. Only those allowed to see the answer get it, then everyone with the verdict
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),ws=require('ws'),aedes=require('aedes')(),assert=require('assert');const {createWebSocketStream}=ws;
const hs=http.createServer();new ws.Server({server:hs}).on('connection',c=>aedes.handle(createWebSocketStream(c)));hs.listen(9761);
const T={html:'text/html',js:'text/javascript',json:'application/json',jpg:'image/jpeg',png:'image/png',webp:'image/webp',woff2:'font/woff2',mp3:'audio/mpeg'};
http.createServer((q,r)=>{const f=q.url.split(/[?#]/)[0].replace(/^\/$/,'/index.html');try{let b=require('./solo')(f,fs.readFileSync(__dirname+'/..'+f));if(f==='/index.html'){const n=String(b).replace("let seen='',","self.ev=s=>eval(s);let seen='',");assert(n.includes('self.ev='));b=n}r.setHeader('content-type',T[f.split('.').pop()]||'text/plain');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(8760);
const O=process.env.SHOTS||'/tmp',W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch(),errs=[];
 const phone=async h=>{const p=await(await b.newContext({viewport:{width:390,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1.5})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.route('**/relays.js',r=>r.fulfill({contentType:'text/javascript',body:"const RELAYS=['ws://localhost:9761'];"}));await p.goto('http://localhost:8760/');await p.waitForFunction(()=>!/Loading/.test(document.getElementById('msg').textContent));return p};
 const Q=JSON.parse(fs.readFileSync(__dirname+'/../questions.json')),NN=JSON.parse(fs.readFileSync(__dirname+'/../notes.json'));assert.equal(Object.keys(NN).length,Q.length);for(const [i,n] of Object.entries(NN))assert(n.length>=30&&n.length<=150&&!/[—–\t]/.test(n),i+' '+n);assert.equal(new Set(Object.values(NN)).size,Q.length,'every note is its own');
 const a=await phone(844),k=await phone(700),ev=(p,s)=>p.evaluate(s=>self.ev(s),s),html=p=>p.evaluate(()=>document.body.innerHTML);
 for(const p of[a,k]){await p.waitForFunction(()=>Object.keys(self.ev('N')).length>4000);assert.equal(await ev(p,"C.every(c=>[...D[c.id].keys()].every(j=>N[j]))"),true)}
 await a.click('#start');await a.fill('#me2','Dad');await a.press('#me2','Tab');await W(1200);const code=await a.textContent('#gc');await k.click('#joinBtn');await k.fill('#me1','Kai');await k.fill('#code',code);await k.click('#jf button');await W(1900);
 const ask=async()=>{await ev(a,"(()=>{S.g.op??={id:rid(),w:my(),l:playing(),rd:0};opSeen=S.g.op.id;S.g.up=my();S.g.pos[my()]=45;S.g.land=2;S.g.roll=null;commit()})()");await W(500);await ev(k,'if(opening)closeCurtain();status()');await k.click('#act');for(const p of[a,k])await p.waitForSelector('#card:not([hidden])');await W(400);return ev(k,'N[cur().j]')};
 let n=await ask();assert.equal(await k.textContent('#why'),n);assert(!(await html(a)).includes(await k.innerHTML('#why')),'the answering team must not have it');assert.equal(await a.isHidden('#why'),true);
 await k.click('#flip',{position:{x:150,y:40}});await W(700);await k.screenshot({path:O+'/N1.png'});assert.match(await k.getAttribute('#flip','aria-label'),/^Answer: /);assert((await k.getAttribute('#flip','aria-label')).includes(n));
 await k.click('#reveal');await W(1200);assert.equal(await a.textContent('#why'),n);await a.screenshot({path:O+'/N2.png'});
 await k.click('#wrong');for(const p of[a,k]){await p.waitForSelector('#res:not([hidden])');assert.equal(await p.textContent('#rw'),n)}await W(1500);await a.screenshot({path:O+'/N3.png'});await W(6500);assert(await a.isVisible('#res'),'time to read it');for(const p of[a,k])await ev(p,'closeFx()');await W(400);
 // the notes did not load: the game is as it was
 for(const p of[a,k])await ev(p,'N={}');await ask();assert.equal(await k.isHidden('#why'),true);assert((await k.textContent('#ans')).length>0);await ev(k,"mark('right')");await a.waitForSelector('#res:not([hidden])');assert.equal(await a.isHidden('#rw'),true);
 assert.deepEqual(errs,[]);console.log('NOTES PASS');process.exit()
})().catch(e=>{console.log('FAIL',e);process.exit(1)});
