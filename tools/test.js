const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),ws=require('ws'),aedes=require('aedes')();
const {createWebSocketStream}=ws,assert=require('assert');
const mk=p=>{const s=http.createServer();new ws.Server({server:s}).on('connection',c=>aedes.handle(createWebSocketStream(c)));s.listen(p)};mk(9001);
const T={html:'text/html',js:'text/javascript',json:'application/json'};
const site=http.createServer((q,r)=>{const f=q.url.split(/[?#]/)[0].replace(/^\/$/,'/index.html');try{const b=fs.readFileSync(__dirname+'/..'+f);r.setHeader('content-type',T[f.split('.').pop()]||'text/plain');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(8000);
(async()=>{
 const b=await chromium.launch(),errs=[];
 const phone=async(hash='',w=390,h=844)=>{const c=await b.newContext({viewport:{width:w,height:h}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.route('**/relays.js',r=>r.fulfill({contentType:'text/javascript',body:"const RELAYS=['ws://localhost:9001','ws://localhost:9009'];"}));await p.route('**/fonts.g*/**',r=>r.abort());
  await p.goto('http://localhost:8000/'+hash);await p.waitForFunction(()=>!/Loading/.test(document.getElementById('msg').textContent));return p};
 const vis=(p,s)=>p.isVisible(s),txt=(p,s)=>p.textContent(s),shot=(p,n)=>p.screenshot({path:`/tmp/${n}.png`});
 const a=await phone();await shot(a,'1home');
 await a.click('#wheel g[data-i="4"]');assert(await vis(a,'#q'));await shot(a,'2q');await a.click('#show');await a.waitForTimeout(400);await shot(a,'3a');await a.click('#back');assert(await vis(a,'#home'));
 await a.click('#sum');await a.fill('#me1','Dad');await a.click('#start');await a.waitForFunction(()=>/1 phone/.test(document.getElementById('sum').textContent));await a.waitForTimeout(2200);
 await a.screenshot({path:'/tmp/4setup.png',fullPage:true});const code=await txt(a,'#gc');
 const m=await phone('#'+code);const k=await phone('',360,640);await k.click('#sum');await k.fill('#me1','Kai');await k.fill('#code',code.toLowerCase());await k.click('#jf button');
 await a.waitForFunction(()=>/3 phones/.test(document.getElementById('sum').textContent));await a.waitForTimeout(2200);
 console.log('who:',await txt(a,'#who'),'|',await txt(k,'#count'));assert.match(await txt(k,'#count'),/^1 question/);
 await k.evaluate(()=>scrollTo(0,0));await k.click('#wheel g[data-i="2"]');
 for(const p of[a,m])await p.waitForSelector('#card:not([hidden])');
 const q=await txt(k,'#q');for(const p of[a,m]){assert.equal(await txt(p,'#q'),q);assert(!await vis(p,'#show'));assert.equal(await txt(p,'#ans'),'')}await shot(a,'5watch');
 await k.click('#show');for(const p of[a,m]){await p.waitForSelector('#ans:not([hidden])');assert.equal(await txt(p,'#ans'),await txt(k,'#ans'))}
 await m.click('#back');for(const p of[a,k])await p.waitForSelector('#home:not([hidden])');
 // take over, reload mid-question
 await a.evaluate(()=>scrollTo(0,0));await a.click('#wheel g[data-i="0"]');await m.waitForSelector('#card:not([hidden])');await m.click('#swap');await a.waitForSelector('#show',{state:'hidden'});assert(await vis(m,'#show'));
 await k.reload();await k.waitForSelector('#card:not([hidden])');await m.click('#show');await k.waitForSelector('#ans:not([hidden])');await k.click('#back');await a.waitForSelector('#home:not([hidden])');
 // offline divergence: two phones draw apart, then both decks merge
 await k.waitForTimeout(2000);const n0=+(await txt(a,'#count')).split(' ')[0];
 await m.close();for(const [i,p] of [[1,a],[3,k],[5,a]]){await p.evaluate(()=>scrollTo(0,0));await p.click(`#wheel g[data-i="${i}"]`);await p.click('#show');await p.click('#back');await p.waitForTimeout(150)}
 await a.waitForTimeout(1500);for(const p of[a,k])assert.equal(+(await txt(p,'#count')).split(' ')[0],n0+3);
 // late joiner gets the whole state; simultaneous taps settle on one question
 const l=await phone('#'+code);await l.waitForTimeout(2500);assert.equal(+(await txt(l,'#count')).split(' ')[0],n0+3);
 for(const p of[a,k,l])await p.evaluate(()=>scrollTo(0,0));
 await Promise.all([a,k,l].map((p,i)=>p.evaluate(i=>document.querySelector(`#wheel g[data-i="${i}"]`).dispatchEvent(new MouseEvent('click',{bubbles:true})),i)));await a.waitForTimeout(2500);
 const qs=await Promise.all([a,k,l].map(p=>txt(p,'#q')));assert(new Set(qs).size===1,qs.join('|'));
 assert.equal((await Promise.all([a,k,l].map(p=>p.isVisible('#show')))).filter(Boolean).length,1);
 // reset for all
 await a.evaluate(()=>{});const w=(await a.isVisible('#show'))?a:(await k.isVisible('#show'))?k:l;await w.click('#show');await w.click('#back');await a.waitForSelector('#home:not([hidden])');
 await a.click('#reset');await a.click('#reset');await l.waitForTimeout(800);for(const p of[a,k,l])assert.match(await txt(p,'#count'),/^No/);
 for(const p of[a,k])assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const v=await phone('',320,568);await shot(v,'6small');const d=await phone('',720,800);await shot(d,'7wide');
 console.log('errors',errs);console.log('ALL PASS');process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)});
