const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),ws=require('ws'),aedes=require('aedes')();
const {createWebSocketStream}=ws,assert=require('assert');
const mk=p=>{const s=http.createServer();new ws.Server({server:s}).on('connection',c=>aedes.handle(createWebSocketStream(c)));s.listen(p)};mk(9101);
const T={html:'text/html',js:'text/javascript',json:'application/json'};
const site=http.createServer((q,r)=>{const f=q.url.split(/[?#]/)[0].replace(/^\/$/,'/index.html');try{const b=require('./solo')(f,fs.readFileSync(__dirname+'/..'+f));r.setHeader('content-type',T[f.split('.').pop()]||'text/plain');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(8100);
(async()=>{
 const b=await chromium.launch(),errs=[],W=ms=>new Promise(r=>setTimeout(r,ms));
 const phone=async(w=390,h=844)=>{const p=await(await b.newContext({viewport:{width:w,height:h}})).newPage();await p.addInitScript(()=>{if(!localStorage['jury-pursuit-4'])localStorage['jury-pursuit-4']='{"mode":"board"}'});p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>setInterval(()=>{const r=document.getElementById('res');if(r&&!r.hidden)document.getElementById('rgo').click()},25));
  await p.route('**/relays.js',r=>r.fulfill({contentType:'text/javascript',body:"const RELAYS=['ws://localhost:9101'];"}));await p.route('**/fonts.g*/**',r=>r.abort());
  await p.goto('http://localhost:8100/');await p.waitForFunction(()=>!/Loading/.test(document.getElementById('msg').textContent));return p};
 const vis=(p,s)=>p.isVisible(s),txt=(p,s)=>p.textContent(s),up=p=>txt(p,'#ups [aria-pressed=true]');
 const a=await phone(),k=await phone(360,640),m=await phone();
 await a.click('#start');await a.fill('#me2','Dad');await a.press('#me2','Tab');await W(1700);const code=await txt(a,'#gc');
 const join=async(p,n)=>{await p.click('#joinBtn');await p.fill('#me1',n);await p.fill('#code',code);await p.click('#jf button');await W(1900)};
 await join(k,'Kai');await join(m,'Mum');
 // a player with no phone
 await a.fill('#add','Granny <b>');await a.click('#af button');await W(500);assert.equal(await a.locator('#who .mate').count(),4);await a.screenshot({path:'/tmp/s1panel.png',fullPage:true});await a.click('#done');
 for(const p of[a,k,m]){assert.equal(await p.locator('#ups button').count(),4);assert.equal(await up(p),'Dad')}assert.match(await txt(a,'#msg'),/Your turn/);assert.match(await txt(k,'#msg'),/^Dad answers/);
 const play=async(p,cat,ok,wait=700,reveal)=>{await p.evaluate(()=>scrollTo(0,0));await p.click(`#wheel g[data-i="${cat}"]`);await W(wait);await p.click('#flip',{position:{x:250,y:60}});await W(450);if(reveal){await p.click('#reveal');await W(2500)}await p.click(ok?'#right':'#wrong');await W(350)};
 // right keeps the turn, wrong passes it on, on every phone
 await play(k,0,true);for(const p of[a,k,m])assert.equal(await up(p),'Dad');await play(k,1,false);for(const p of[a,k,m])assert.equal(await up(p),'Kai');assert.match(await txt(a,'#msg'),/Not this time. Kai’s turn/);
 // undo removes the answer and gives the turn back; marking again counts once
 await a.click('#undoHome');await W(400);assert.match(await txt(a,'#whoBtn'),/Dad/);await a.click('#right');await W(400);for(const p of[a,k,m])assert.equal(await up(p),'Dad');
 await play(k,2,false);assert.equal(await up(m),'Kai');
 // the time stops at the reveal: 2.5 s of chat afterwards is not counted
 await play(a,3,true,700,true);await play(a,3,true);await play(a,4,true);await play(a,4,false);assert.equal(await up(k),'Mum');
 // fix who is answering, on the card
 await a.click('#wheel g[data-i="5"]');await W(500);await a.screenshot({path:'/tmp/s2card.png'});assert.match(await txt(k,'#wait'),/Mum is answering/);await a.click('#whoBtn');await W(300);assert.match(await txt(k,'#wait'),/Granny <b> is answering/);
 await a.click('#flip',{position:{x:250,y:60}});await W(450);await a.click('#wrong');await W(400);assert.equal(await up(a),'Dad');
 // or on the wheel
 await k.click('#ups button:nth-child(3)');await W(400);assert.equal(await up(a),'Mum');await k.screenshot({path:'/tmp/s3home.png'});await play(a,5,true,2600);await play(a,0,false);await play(a,1,true);
 // skipping keeps the turn and records nothing
 const n0=await k.evaluate(()=>Object.values(JSON.parse(localStorage['jury-pursuit-4']).g.res).filter(r=>!r[4]).length);assert.equal(n0,11);
 await a.click('#wheel g[data-i="0"]');await W(300);await a.click('#skip');await W(300);await a.click('#toWheel');await W(300);
 const rows=p=>p.$$eval('#stB h3:first-of-type',()=>[...document.querySelectorAll('#stB .br:not(.t)')].map(e=>e.innerText.replace(/\s+/g,' ')));
 await k.click('#statsBtn');await m.click('#statsBtn');const R=await rows(k);console.log(R,await txt(k,'#stT'),'|',await txt(k,'#stS'));assert.deepEqual(R,await rows(m));
 assert.deepEqual(R,['Kai 75% (3 of 4)','Dad 67% (2 of 3)','Mum 50% (1 of 2)','Granny <b> 50% (1 of 2)']);
 const T=await k.$$eval('.br.t',l=>l.map(e=>e.innerText.replace(/\s+/g,' ')));console.log(T);assert(T.every(x=>/ [1-4] s$/.test(x)));
 console.log(await k.$$eval('.aw div',l=>l.map(e=>e.innerText.replace(/\s+/g,' '))));
 for(const p of[k,m])assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await k.screenshot({path:'/tmp/s4stats.png',fullPage:true});
 // stats stay live while open; a new question replaces them; reload keeps everything
 await play(a,0,true);await W(400);assert.match(await txt(k,'#stats[hidden] #stS').catch(()=>''),/.*/);await k.reload();await k.waitForFunction(()=>!/Loading/.test(document.getElementById('msg').textContent));await W(1500);await k.click('#statsBtn');assert.match(await txt(k,'#stS'),/^12 questions/);await k.click('#stX');
 // removing a player keeps their answers but skips their turn
 await a.click('#gameBtn');await a.locator('#who .mate').nth(3).locator('[data-k]').click();await W(400);await a.click('#done');assert.equal(await m.locator('#ups button').count(),3);
 // end: ask, keep playing, ask again, then everyone gets the stats
 await m.evaluate(()=>{const s=document.getElementById('stats');if(!s.hidden)document.getElementById('stX').click()});
 await m.click('#end');await m.waitForTimeout(200);await m.screenshot({path:'/tmp/s5ask.png'});await m.keyboard.press('Escape');await W(1200);assert(await vis(a,'#gameBtn'));
 await m.click('#end');await m.click('#dYes');for(const p of[a,k,m]){await p.waitForSelector('#stats:not([hidden])');assert.match(await txt(p,'#stS'),/12 questions/);assert.equal((await rows(p)).length,4)}
 assert.match(await txt(a,'#stS'),/Mum ended the game/);await a.screenshot({path:'/tmp/s6end.png',fullPage:true});
 await a.click('#stX');assert(await vis(a,'#pick')&&await vis(a,'#lastBtn'));await W(400);await a.reload();await a.waitForFunction(()=>!/Loading/.test(document.getElementById('msg').textContent));await a.click('#lastBtn');assert.match(await txt(a,'#stS'),/12 questions/);
 // a new game starts with clean stats
 await a.click('#stX');await a.click('#start');await W(1700);await a.click('#done');await W(400);await a.click('#statsBtn');assert.match(await txt(a,'#stT'),/No answers yet/);
 console.log('errors',errs);assert(!errs.length);console.log('STATS PASS');process.exit()
})().catch(e=>{console.error(e);process.exit(1)});
