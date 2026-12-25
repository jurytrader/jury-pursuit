// leaderboard, agreeing on the level, renaming, saving and resuming, on three phones
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),ws=require('ws'),aedes=require('aedes')(),assert=require('assert');
const s=http.createServer();new ws.Server({server:s}).on('connection',c=>aedes.handle(ws.createWebSocketStream(c)));s.listen(9401);
const T={html:'text/html',js:'text/javascript',json:'application/json',jpg:'image/jpeg',png:'image/png',woff2:'font/woff2'},O=process.env.SHOTS||'/tmp';
const site=http.createServer((q,r)=>{const f=q.url.split(/[?#]/)[0].replace(/^\/$/,'/index.html');try{let b=require('./solo')(f,fs.readFileSync(__dirname+'/..'+f));if(f==='/index.html')b=String(b).replace("let seen='',","self.ev=s=>eval(s);let seen='',");r.setHeader('content-type',T[f.split('.').pop()]||'text/plain');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(8400);
const all=[];
(async()=>{
 const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}),errs=[],W=ms=>new Promise(r=>setTimeout(r,ms));
 const phone=async(w,h)=>{const p=await(await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.route('**/relays.js',r=>r.fulfill({contentType:'text/javascript',body:"const RELAYS=['ws://localhost:9401'];"}));
  p.setDefaultTimeout(9000);all.push(p);await p.goto('http://localhost:8400/');await p.waitForFunction(()=>!/Loading/.test(document.getElementById('msg').textContent));return p};
 const vis=(p,q)=>p.isVisible(q),txt=(p,q)=>p.textContent(q),G=p=>p.evaluate(()=>JSON.parse(localStorage['jury-pursuit-4']).g),shot=(p,n)=>p.screenshot({path:O+'/L'+n+'.png'});
 const a=await phone(390,844),k=await phone(360,640),m=await phone(390,780),ups=p=>p.$$eval('#ups button',l=>l.map(e=>e.getAttribute('aria-label'))),lv=p=>p.getAttribute('#lv [data-v=easier]','aria-pressed'),until=(p,f,x)=>p.waitForFunction(f,x,{timeout:6000});
 await a.click('#start');await a.fill('#me2','David');await a.press('#me2','Tab');await W(1500);const code=await txt(a,'#gc');await a.click('#done');
 for(const [p,n] of[[k,'Kai'],[m,'Mum']]){await p.click('#joinBtn');await p.fill('#me1',n);await p.fill('#code',code);await p.click('#jf button');await W(1700)}
 await a.click('#lv [data-v=easier]');await until(k,()=>document.querySelector('#lv [data-v=easier]').ariaPressed==='true');await a.click('#lv [data-v=regular]');await until(k,()=>document.querySelector('#lv [data-v=regular]').ariaPressed==='true');assert(!await vis(k,'#vote'),'before the first roll nobody is asked');
 // results: Kai 3 pies, Mum 1, David 0
 const ids=await a.$$eval('#ups button',l=>l.map(e=>e.dataset.k));await a.evaluate(N=>{const S=JSON.parse(localStorage['jury-pursuit-4']);let x=0;const add=(i,c)=>S.g.res['00000000000'+(x++).toString(16)]=[N[i],c,1,9000,0,1,1,0];[0,3,4].forEach(c=>add(1,c));add(2,5);S.g.pos={[N[0]]:33,[N[1]]:59,[N[2]]:12};localStorage['jury-pursuit-4']=JSON.stringify(S)},ids);await a.reload();
 await until(k,()=>/3 of 6/.test(document.querySelector('#ups button').ariaLabel));await W(1700);
 for(const p of[a,k,m]){const u=await ups(p);assert.match(u[0],/^1st place, Kai.*3 of 6 pies$/);assert.match(u[1],/^2nd place, Mum/);assert.match(u[2],/^3rd place, David, playing now, 0 of 6 pies$/)}
 await shot(a,'a1board');await a.click('#zm');await W(400);await shot(a,'a2zoom');await a.click('#zm');
 // a vote: one refusal keeps the level
 await a.click('#lv [data-v=easier]');for(const p of[k,m])await p.waitForSelector('#vote [data-y="1"]');await shot(k,'b1ask');await shot(a,'b2wait');assert.match(await txt(a,'#vote'),/Waiting for Kai and Mum/);
 await k.click('#vote [data-y="1"]');await W(500);for(const p of[a,k,m])assert.equal(await lv(p),'false');assert.match(await txt(a,'#vote'),/Waiting for Mum/);
 await m.click('#vote [data-y="0"]');await until(a,()=>/Mum said no/.test(document.getElementById('vote').textContent));for(const p of[a,k,m])assert.equal(await lv(p),'false');await W(600);
 // again, both agreeing at the same moment as David rolls: the roll and both votes survive
 await k.click('#lv [data-v=easier]');for(const p of[a,m])await p.waitForSelector('#vote [data-y="1"]');await Promise.all([m.click('#vote [data-y="1"]'),a.evaluate(()=>document.getElementById('act').click())]);await a.click('#vote [data-y="1"]');
 for(const p of[a,k,m]){await until(p,()=>document.querySelector('#lv [data-v=easier]').ariaPressed==='true');await until(p,()=>/Everyone agreed/.test(document.getElementById('vote').textContent))}
 await W(2600);for(const p of[a,k,m]){const g=await G(p);assert(g.roll,'roll kept');assert.equal(g.lv,'easier')}
 // withdrawn by the one who asked
 await m.click('#lv [data-v=regular]');await k.waitForSelector('#vote [data-y="1"]');await m.click('#vote [data-y="x"]');await until(k,()=>/withdrew/.test(document.getElementById('vote').textContent));assert.equal(await lv(k),'true');
 // new names, also in the middle of someone's move
 await k.click('#nameBtn');await shot(k,'c1name');await k.fill('#pN','Screw You Buddy!');await k.click('#pf button');await until(a,()=>/1st place, Screw You Buddy!/.test(document.querySelector('#ups button').ariaLabel));
 await a.click('#ups button:nth-child(2)');assert(!await vis(a,'#pf'),'cannot rename someone holding their own phone');await a.click('#pX');
 // tie for first
 await a.evaluate(N=>{const S=JSON.parse(localStorage['jury-pursuit-4']);S.g.res['0000000000a1']=[N[2],1,1,9000,0,1,1,0];S.g.res['0000000000a2']=[N[2],2,1,9000,0,1,1,0];localStorage['jury-pursuit-4']=JSON.stringify(S)},ids);await a.reload();await until(m,()=>document.querySelectorAll('#ups .lead').length===2);await W(1500);await shot(a,'a3tie');
 // save on one phone stops all three, each lists it, and it comes back as it was
 const before=await G(a);await m.click('#saveBtn');await shot(m,'d1ask');await m.click('#dYes');for(const p of[a,k,m]){await p.waitForSelector('#saved li');assert(!await vis(p,'#ring'))}assert.match(await txt(a,'#msg'),/Mum saved the game/);await W(400);await shot(a,'d2saved');
 await a.reload();await W(800);await a.click('#saved [data-c]');await W(1900);assert(await vis(a,'#ring'),'the saver’s signal does not stop a resumed game');
 await k.click('#joinBtn').catch(()=>{});await k.fill('#code',code);await k.click('#jf button');await W(1900);// by code works as well
 for(const p of[a,k]){const g=await G(p);assert.deepEqual(g.pos,before.pos);assert.deepEqual(g.res,before.res);assert.deepEqual(g.roll,before.roll);assert.equal(g.lv,'easier');assert.match((await ups(p)).join(),/Screw You Buddy!/)}
 assert(await vis(m,'#saved li'));await m.click('#saved [data-c]');await until(m,()=>/3 phones/.test(document.getElementById('gameBtn').textContent));for(const p of[a,k,m])assert.equal(await p.locator('#ups button').count(),3);
 // leaving keeps a copy; a pending vote stops waiting for whoever left
 await a.click('#lv [data-v=regular]');await k.waitForSelector('#vote [data-y="1"]');await k.click('#vote [data-y="1"]');await m.click('#gameBtn');await m.click('#vote [data-y="0"]').catch(()=>{});await W(5600);
 await a.click('#lv [data-v=regular]');await k.waitForSelector('#vote [data-y="1"]');await k.click('#vote [data-y="1"]');await m.evaluate(()=>document.getElementById('leave').click());await m.waitForSelector('#saved li');await until(a,()=>document.querySelector('#lv [data-v=regular]').ariaPressed==='true');
 await m.click('#saved [data-c]');await until(a,()=>document.querySelectorAll('#ups button').length===3);await W(1700);
 // ending is final: no saved copy left
 await k.click('#end');await shot(k,'e1end');await k.click('#dYes');for(const p of[a,k,m]){await p.waitForSelector('#stats:not([hidden])');await p.click('#stX');assert(!await vis(p,'#saved'))}
 for(const p of[a,k])assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.deepEqual(errs,[]);console.log('SAVE PASS');await b.close();process.exit(0);
})().catch(async e=>{console.error('FAIL',e);let i=0;for(const p of all)await p.screenshot({path:O+'/fail'+i+++'.png'}).catch(()=>{});process.exit(1)});
