const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),ws=require('ws'),aedes=require('aedes')();
const {createWebSocketStream}=ws,assert=require('assert');
const mk=p=>{const s=http.createServer();new ws.Server({server:s}).on('connection',c=>aedes.handle(createWebSocketStream(c)));s.listen(p)};mk(9201);
const T={html:'text/html',js:'text/javascript',json:'application/json'};
const site=http.createServer((q,r)=>{const f=q.url.split(/[?#]/)[0].replace(/^\/$/,'/index.html');try{const b=require('./solo')(f,fs.readFileSync(__dirname+'/..'+f));r.setHeader('content-type',T[f.split('.').pop()]||'text/plain');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(8200);
(async()=>{
 const b=await chromium.launch(),errs=[],W=ms=>new Promise(r=>setTimeout(r,ms));
 const phone=async(w=390,h=844)=>{const p=await(await b.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>setInterval(()=>{const r=document.getElementById('res');if(r&&!r.hidden)document.getElementById('rgo').click()},25));
  await p.route('**/relays.js',r=>r.fulfill({contentType:'text/javascript',body:"const RELAYS=['ws://localhost:9201'];"}));await p.route('**/fonts.g*/**',r=>r.abort());
  await p.goto('http://localhost:8200/');await p.waitForFunction(()=>!/Loading/.test(document.getElementById('msg').textContent));return p};
 const vis=(p,s)=>p.isVisible(s),txt=(p,s)=>p.textContent(s),g=p=>p.evaluate(()=>JSON.parse(localStorage['jury-pursuit-4']).g),up=p=>txt(p,'#ups [aria-pressed=true]');
 const a=await phone(),k=await phone(360,640);
 await a.click('#start');await a.fill('#me2','Dad');await a.press('#me2','Tab');await W(1700);const code=await txt(a,'#gc');await a.click('#done');
 await k.click('#joinBtn');await k.fill('#me1','Kai');await k.fill('#code',code);await k.click('#jf button');await W(1900);
 assert(await vis(a,'#board')&&!await vis(a,'#wheel'));assert(await vis(a,'#act')&&!await vis(k,'#act'),'only the player on turn rolls');await a.screenshot({path:'/tmp/d1start.png'});
 const P={a,k},names=await a.$$eval('#ups button',l=>l.map(e=>e.dataset.k)),by=x=>x===names[0]?a:k,other=p=>p===a?k:a;
 // plain rules, written out separately from the game, to check it against
 const nb=v=>v===0?[1,6,11,16,21,26]:v<=30?[v%5===1?0:v-1,v%5===0?31+(v/5-1)*7:v+1]:[v===31?72:v-1,v===72?31:v+1,...((v-31)%7===0?[(v-31)/7*5+5]:[])];
 const dest=(v,n,from=-1)=>n?[...new Set(nb(v).filter(x=>x!==from).flatMap(x=>dest(x,n-1,v)))]:[v];
 const srt=l=>[...l].sort((x,y)=>x-y).join();
 // a full game is long, so both start with four pies already won
 await a.evaluate(N=>{const S=JSON.parse(localStorage['jury-pursuit-4']);N.forEach((n,i)=>[0,1,2,3].forEach(c=>S.g.res['00000000000'.slice(0,10)+i+c]=[n,(c+i)%6,1,900,0,1,1,0]));localStorage['jury-pursuit-4']=JSON.stringify(S)},names);await a.reload();await k.waitForFunction(()=>/4 of 6/.test(document.querySelectorAll('#ups button')[1]?.getAttribute('aria-label')),null,{timeout:8000});await W(1500);
 let moves=0,ra=0,turns=0,won=false,shots=0;const pie={[names[0]]:new Set([0,1,2,3]),[names[1]]:new Set([1,2,3,4])},rolls=[];const t0=Date.now();
 while(!won&&turns<260&&Date.now()-t0<110000){turns++;
  let s=await g(a);const who=s.up||names[0],p=by(who),o=other(p),from=s.pos[who]||0;
  await p.waitForSelector('#act:not([hidden])');await p.click('#act');await p.waitForFunction(()=>document.querySelectorAll('#tg g').length>0,null,{timeout:4000});
  s=await g(p);rolls.push(s.roll.n);const D=await p.$$eval('#tg>g',l=>l.map(e=>+e.dataset.v));assert.equal(srt(D),srt(dest(from,s.roll.n)));
  if(turns===1){await a.screenshot({path:'/tmp/d2choose.png'});await k.waitForFunction(()=>/choosing/.test(document.getElementById('msg').textContent));await k.click('#board',{position:{x:180,y:120}});await W(100);assert((await g(k)).roll,'others cannot move your piece')}
  // play well: head for a missing pie, or the middle once full
  const need=v=>pie[who].size===6?v===0:v>30&&(v-31)%7===0&&!pie[who].has((v-31)/7);
  const dist=v=>{let f=[v],seen=new Set(f),d=0;while(!f.some(need)){f=f.flatMap(nb).filter(x=>!seen.has(x)&&seen.add(x));d++}return d};
  const near=v=>[1,2,3,4,5,6].filter(n=>dest(v,n).some(need)).length,sc=new Map(D.map(v=>[v,need(v)?99:near(v)+(s.roll&&v>30&&((v-31)%7===2||(v-31)%7===5)?1:0)-dist(v)/20]));
  const v=D.sort((x,y)=>sc.get(y)-sc.get(x))[0];await W(250);
  const box=await p.locator(`#tg g[data-v="${v}"]`).boundingBox();await p.mouse.click(box.x+box.width/2,box.y+box.height/2);moves++;await o.waitForFunction(([w,v])=>JSON.parse(localStorage['jury-pursuit-4']).g.pos[w]===v,[who,v],{timeout:4000});
  s=await g(p);assert.equal(s.pos[who],v);if(s.land<0){ra++;assert.equal(s.up||who,who);continue}
  assert(!await vis(p,'#act'),'the answerer does not open the question');
  if(shots++===3)await o.screenshot({path:'/tmp/d3ask.png'});
  const fin=v===0&&pie[who].size===6;
  if(s.land===6){if(fin)await o.screenshot({path:'/tmp/d4final.png'});await o.click('#cats button:nth-child(3)')}else await o.click('#act');
  await o.waitForSelector('#card:not([hidden])');if(fin)assert.match(await txt(o,'#name'),/For the win/);
  await o.click('#flip',{position:{x:200,y:50}});await o.waitForSelector('#right',{state:'visible'});const c=(await g(o)).cur.i,ok=Math.random()<.96||fin;await W(60);await o.click(ok?'#right':'#wrong');
  if(ok&&v>30&&(v-31)%7===0)pie[who].add(c);
  if(ok&&turns%25===0&&!fin){// undo gives the pie back, marking again restores it
   await o.waitForSelector('#undoHome:not([hidden])');await o.click('#undoHome');await o.waitForSelector('#card:not([hidden])');await W(80);await o.click('#right')}
  if(fin){won=true;for(const q of[a,k]){await q.waitForSelector('#stats:not([hidden])');assert.match(await txt(q,'#stT'),/wins the game/)}await a.screenshot({path:'/tmp/d5won.png',fullPage:true});break}
  await p.waitForSelector('#home:not([hidden])');await o.waitForFunction(u=>JSON.parse(localStorage['jury-pursuit-4']).g.up===u,ok?who:names[names.indexOf(who)?0:1],{timeout:4000});await p.waitForFunction(u=>JSON.parse(localStorage['jury-pursuit-4']).g.up===u,ok?who:names[names.indexOf(who)?0:1],{timeout:4000});
  if(turns%10===0||shots===12){for(const q of[a,k]){const l=await q.$$eval('#ups button',(l,N)=>N.map(n=>l.find(e=>e.dataset.k===n).getAttribute('aria-label')),names);names.forEach((n,i)=>assert(l[i].endsWith(`${pie[n].size} of 6 pies`),l[i]+' expected '+pie[n].size))}await k.screenshot({path:'/tmp/d6mid.png'})}
 }
 console.log({turns,moves,ra,won,secs:(Date.now()-t0)/1000|0,pies:Object.values(pie).map(s=>s.size)});assert(won,'nobody won in time');
 // undo a win, win again, then play again with the same people
 await a.click('#stX');await a.click('#undoHome');await k.waitForSelector('#card:not([hidden])');await W(200);await a.click('#right');await k.waitForSelector('#stats:not([hidden])');await k.click('#again');await a.waitForSelector('#home:not([hidden])');
 await a.waitForFunction(()=>[...document.querySelectorAll('#ups button')].every(e=>/ 0 of 6/.test(e.getAttribute('aria-label'))));let s=await g(a);assert.deepEqual(s.pos,{});
 // switching to a real board and back
 await a.click('#md [data-v=board]');await k.waitForSelector('#wheel:not([hidden])');assert(!await vis(k,'#board'));await a.click('#md [data-v=dice]');await k.waitForSelector('#board',{state:'visible'});
 for(const q of[a,k])assert(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no sideways scroll');
 console.log('errors',errs);assert(!errs.length);console.log('DICE PASS');process.exit()
})().catch(e=>{console.error(e);process.exit(1)});
