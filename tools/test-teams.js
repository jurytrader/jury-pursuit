// teams: everyone must pick a colour, on starting, scanning or coming late; a team shares one turn, one piece and the back of the card
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),ws=require('ws'),aedes=require('aedes')(),assert=require('assert');const {createWebSocketStream}=ws;
const hs=http.createServer();new ws.Server({server:hs}).on('connection',c=>aedes.handle(createWebSocketStream(c)));hs.listen(9731);
const T={html:'text/html',js:'text/javascript',json:'application/json',jpg:'image/jpeg',png:'image/png',webp:'image/webp',woff2:'font/woff2',mp3:'audio/mpeg'};
http.createServer((q,r)=>{const f=q.url.split(/[?#]/)[0].replace(/^\/$/,'/index.html');try{let b=fs.readFileSync(__dirname+'/..'+f);if(f==='/index.html'){const n=String(b).replace("let seen='',","self.ev=s=>eval(s);let seen='',");assert(n.includes('self.ev='));b=n}r.setHeader('content-type',T[f.split('.').pop()]||'text/plain');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(8730);
const O=process.env.SHOTS||'/tmp',W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch(),errs=[];
 const phone=async h=>{const p=await(await b.newContext({viewport:{width:390,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1.5})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.route('**/relays.js',r=>r.fulfill({contentType:'text/javascript',body:"const RELAYS=['ws://localhost:9731'];"}));await p.goto('http://localhost:8730/');await p.waitForFunction(()=>!/Loading/.test(document.getElementById('msg').textContent));return p};
 const a=await phone(844),k=await phone(844),m=await phone(568),z=await phone(700),ev=(p,s)=>p.evaluate(s=>self.ev(s),s),msg=p=>p.textContent('#msg'),open=(p,s)=>p.locator(s).evaluate(e=>e.open),pick=(p,i)=>p.click(`#tL button[data-i="${i}"]`);
 await m.setViewportSize({width:320,height:568});
 // the host has to pick before anything else, and Escape does not get out of it
 await a.click('#start');await W(300);assert(await open(a,'#td'));assert(!await a.isVisible('#tX'));await a.keyboard.press('Escape');await W(700);assert(!await open(a,'#td')&&await a.isVisible('#start'),'without a team there is only the way home');await a.click('#start');await W(300);assert(await open(a,'#td'));
 assert.deepEqual(await a.$$eval('#tL b',l=>l.map(e=>e.textContent)),['Blue team','Pink team','Yellow team','Brown team','Green team','Orange team']);await a.screenshot({path:O+'/T0.png'});
 await a.fill('#tU','Dad');await pick(a,0);await W(200);assert(await a.isVisible('#tX'));await a.click('#tX');await W(900);const code=await a.textContent('#gc');assert.match(await a.textContent('#who'),/Blue team.*Dad \(you\)/);
 // a scan goes straight to picking; two colours, then a third player onto the first team
 const scan=async(p,n,i)=>{await p.goto('http://localhost:8730/#'+code);await p.reload();await p.waitForFunction(()=>document.getElementById('td').open,null,{timeout:9000});await W(500);if(n)await p.fill('#tU',n);const was=await p.textContent('#tL');await pick(p,i);await W(250);return was};
 assert.match(await scan(k,'Kai',1),/Blue team\s*Dad/);await k.fill('#tN','We are the most awesome team in the world team');await k.screenshot({path:O+'/T1.png'});await k.click('#tX');
 await scan(m,'Mia',0);await m.screenshot({path:O+'/T2.png'});assert(await m.evaluate(()=>{const r=document.getElementById('td').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}));await m.click('#tX');await W(900);
 for(const p of[a,k,m]){assert.match(await msg(p),/3 players are in, on 2 teams/);assert.match(await p.textContent('#ups'),/most awesome team/);assert.match(await p.textContent('#ups'),/Blue team.*Dad, Mia/);assert.equal(await p.locator('#tk>g').count(),2)}
 await a.screenshot({path:O+'/T3.png'});
 // opening the board keeps it on the screen on every phone, from wherever they had scrolled to, through to the first turn
 {const seen=p=>p.evaluate(()=>{const r=document.getElementById('ring').getBoundingClientRect(),c=document.getElementById('act');return{top:Math.round(r.top),bottom:Math.round(r.bottom),act:c.hidden?0:Math.round(c.getBoundingClientRect().bottom),h:innerHeight}});
  await k.evaluate(()=>scrollTo(0,9999));await m.evaluate(()=>scrollTo(0,0));await a.click('#done');
  for(const w of[1300,2000,3000,5200]){await W(w);for(const p of[a,k,m]){const r=await seen(p);assert(r.top>=0&&r.bottom<=r.h&&r.act<=r.h,'board in view '+w+' '+JSON.stringify(r))}}
  assert(await ev(a,'!opening&&opened()'));await a.screenshot({path:O+'/TE.png'});await m.screenshot({path:O+'/TF.png'})}
 // both phones of the team on turn can roll and choose; the other team cannot
 await ev(a,"(()=>{S.g.op={id:rid(),w:TID(0),l:playing(),rd:0};opSeen=S.g.op.id;S.g.up=TID(0);commit()})()");for(const p of[k,m])await ev(p,'closeCurtain()');await W(300);for(const p of[k,m])await ev(p,'closeCurtain();status()');await W(300);
 for(const p of[a,m]){assert(await p.isVisible('#act'));assert.match(await msg(p),/You go first|Your turn/)}assert(!await k.isVisible('#act'));
 await m.click('#act');await W(700);assert.equal(await ev(a,'!!S.g.roll'),true);for(const p of[a,k,m])await ev(p,'still=0;status()');
 await ev(a,"(()=>{S.g.pos[my()]=44;S.g.roll={n:1,id:S.g.roll.id};commit()})()");await W(500);for(const p of[a,k,m])await ev(p,'still=0;status()');assert(await ev(m,"!document.getElementById('tg').classList.contains('no')"));await ev(m,'move(45)');await W(4200);
 for(const p of[a,k,m])await ev(p,'still=0;status()');assert(!await a.isVisible('#act')&&!await m.isVisible('#act'),'a teammate does not read to their own team');assert(await k.isVisible('#act'));
 await k.click('#act');await W(700);for(const p of[a,m]){assert.match(await p.textContent('#wait'),/Kai has the answer. Your team is answering!/);assert.equal(await p.textContent('#ans'),'');assert.equal(await ev(p,'mayFlip()'),false)}
 await m.screenshot({path:O+'/T8.png'});{const r=await m.evaluate(()=>['#addBtn2','#deck'].map(s=>{const b=document.querySelector(s).getBoundingClientRect();return[b.top,b.bottom,b.height]}));assert(r[0][1]<=568&&r[1][2]>200&&r[1][1]<=r[0][0],'card and buttons fit a small phone '+r)}
 // anyone can bring up the code in the middle of a question, and a scan then still has to pick
 await m.click('#addBtn2');assert.equal(await m.textContent('#vC'),code);assert(await m.locator('#vQ svg').count());await m.screenshot({path:O+'/T4.png'});await m.click('#vX');
 assert.match(await scan(z,'Zoe',1),/most awesome team in the world team\s*Kai/);await z.screenshot({path:O+'/T5.png'});await z.click('#tX');await W(900);
 // Zoe reads along with Kai: the back of the card is theirs too, and both marking at once is still one answer
 assert.equal(await ev(z,'mayFlip()'),true);assert.notEqual(await z.textContent('#ans'),'');assert(await z.isVisible('#acts'));await W(300);await z.screenshot({path:O+'/T6.png'});
 await Promise.all([ev(z,"mark('right')"),ev(k,"mark('right')")]);await W(1500);for(const p of[a,k,m,z]){assert.equal(await ev(p,'live(S.g).length'),1);assert.equal(await ev(p,'pies(TID(0)).size'),1);assert.equal(await ev(p,'upNow()'),'c01000000000')}
 for(const p of[a,k,m])await p.waitForFunction(()=>/pie!/.test(document.getElementById('crown').textContent),null,{timeout:6000});assert.match(await m.textContent('#crown'),/You win the History pie/);assert.match(await k.textContent('#crown'),/Blue team wins/);await W(8000);
 // undo and mark again: one answer still counts
 await k.click('#undoHome');await W(500);await ev(k,"mark('wrong')");await W(900);for(const p of[a,z]){assert.equal(await ev(p,'live(S.g).length'),1);assert.equal(await ev(p,'upNow()'),'c01000000001')}for(const p of[a,k,m,z])await ev(p,'closeFx()');
 // the turn can be handed over, to a team; then a player changes sides and the pies stay with the colour
 await a.locator('#ups button[data-k="c01000000000"]').click();await a.click('#pTurn');await W(600);assert.equal(await ev(k,'S.g.up'),'c01000000000');
 await m.click('#teamBtn2');await pick(m,4);await m.click('#tX');await W(600);assert.equal(await a.locator('#ups button').count(),3);assert.equal(await ev(a,'members(TID(0)).length'),1);
 // the last one on a team cannot leave in the middle of its turn, but can between turns, and the turn moves on
 await ev(a,'S.g.roll={n:2,id:rid()};commit()');await W(300);await a.click('#teamBtn2');assert.match(await a.textContent('#tP'),/Finish this turn/);assert(await a.isDisabled('#tL button[data-i="4"]'));await a.click('#tX');await ev(a,'S.g.roll=null;commit()');await W(200);await a.click('#teamBtn2');await pick(a,4);await a.click('#tX');await W(700);for(const p of[a,k]){assert.equal(await ev(p,'playing().length'),2);assert.equal(await ev(p,'upNow()'),'c01000000001')}
 // the celebrations hold the longest name on the smallest phone
 await ev(m,"(()=>{const t=TID(1);for(let c=0;c<5;c++)S.g.res['0000000000a'+c]=[t,c,1,900,0,1,1,0];S.g.pos[t]=45;S.g.res.bbbbbbbbbbbb=[t,2,1,900,0,2,1,0];delete S.g.res['0000000000a2'];S.g.log=[{did:'right',cur:null,up:t,roll:null,land:2,pos:45,r:'bbbbbbbbbbbb'}];pieSeen='';pieWatch();crown()})()");await W(3800);await m.screenshot({path:O+'/T9.png'});await W(2800);
 await ev(m,"S.g.res.cccccccccccc=[TID(1),2,1,900,0,3,2,0];glory()");await W(6200);await m.screenshot({path:O+'/TA.png'});{const r=await m.evaluate(()=>['#glory h2','#glory p','#glory button'].map(s=>{const b=document.querySelector(s).getBoundingClientRect();return[b.top,b.bottom]}));assert(r[0][1]<=r[1][0]+4&&r[1][1]<=r[2][0]&&r[2][1]<=568,'the ending fits '+r)}await ev(m,"unglory();for(const k of Object.keys(S.g.res))if(/^(0{10}a|b{12}|c{12})/.test(k))delete S.g.res[k];status()");
 // someone without a phone gets a team as well, and a reload changes nothing
 await a.click('#gameBtn');await a.fill('#add','Granny');await a.click('#af button');assert(await open(a,'#td'));assert.match(await a.textContent('#tT'),/A team for Granny/);await pick(a,5);await a.click('#tX');await W(500);assert.match(await k.textContent('#ups'),/Orange team.*Granny/);
 await a.screenshot({path:O+'/T7.png',fullPage:true});await z.reload();await W(2600);assert(!await open(z,'#td'));assert.equal(await ev(z,'my()'),'c01000000001');
 // a game from before there were teams carries on as it was
 assert.equal(await ev(z,"(()=>{const g=clean({...fresh(),pl:{aaaaaaaaaaaa:['Al',1,1,0],bbbbbbbbbbbb:['Bo',2,1,0]},pos:{aaaaaaaaaaaa:3,bbbbbbbbbbbb:9}});return playing(g).map(k=>who(k,g)).join()})()"),'Al,Bo');
 // six teams with scores
 await ev(a,"(()=>{[[2,'Aunt Josephine',3],[3,'Theo',1]].forEach(([i,n,c])=>{const k=rid();enlist(k,n);seat(k,i);for(let q=0;q<c;q++)S.g.res[rid()]=[TID(i),q,1,900,0,q+1,1,S.g.rd]});commit()})()");await W(700);for(const p of[a,m]){await ev(p,"still=0;document.getElementById('live').hidden=true;scrollTo(0,0);status()");await p.waitForTimeout(400)}await a.screenshot({path:O+'/TB.png'});await m.screenshot({path:O+'/TC.png'});
 // the sand timer: runs by itself, only the asking side can pause it, counts down the last ten, and time running out marks nothing
 {await ev(a,"S.g.tm=30;S.g.roll=null;S.g.land=2;S.g.up=TID(1);S.g.cur=null;commit()");await W(400);await ev(a,'draw(2)');await W(1200);const f=p=>p.textContent('#tmr span'),live0=await ev(a,'live(S.g).length');
  assert.match(await f(a),/^Pause, 2[89] s$/);assert.match(await f(k),/^2[89] s$/);assert(await k.isDisabled('#tmr'));await m.click('#tmr');await W(500);const at=await f(a);assert.match(at,/^Resume, 2\d s$/);assert.match(await f(k),/^Paused, 2\d s$/);await W(2300);assert.equal(await f(a),at,'a pause holds');
  await a.click('#tmr');await W(500);for(const p of[a,k,m])assert.match(await f(p),/2\d s$/);assert.equal(await k.textContent('#cd'),'');
  await a.click('#tmr');await W(300);await ev(a,"S.g.cur.el=19400;commit()");await W(300);await a.click('#tmr');await W(1600);for(const p of[a,k,m])assert.match(await p.textContent('#cd'),/^(9|10)$/);await k.screenshot({path:O+'/TG.png'});await m.screenshot({path:O+'/TH.png'});
  for(const p of[a,k])await ev(p,"self.said=[];self.spoke=x=>self.said.push(x)");for(const p of[a,k,m])await p.waitForSelector('#tup:not([hidden])',{timeout:12000});await W(900);await k.screenshot({path:O+'/TI.png'});assert.match(await k.textContent('#tup'),/Time.s Up!Give your final answer/);assert.match(await a.textContent('#tup'),/then mark the card/);assert.deepEqual(await ev(k,'self.said'),['time']);
  assert.equal(await ev(a,'live(S.g).length'),live0,'nothing is marked');assert(await ev(a,'!!cur()'));await a.click('#tup button');assert(await a.isHidden('#tup')&&await k.isVisible('#tup'));await W(5600);assert(await k.isHidden('#tup'));assert.equal(await f(k),'Time’s up!');
  await ev(a,"mark('right')");await W(700);assert.equal(await ev(k,'live(S.g).length'),live0+1);for(const p of[a,k,m,z])await ev(p,'closeFx()');await ev(a,'undo()');await W(600);assert(await k.isHidden('#tup'),'undo does not shout again');await ev(a,"mark('wrong')");await W(500);for(const p of[a,k,m,z])await ev(p,'closeFx()');await ev(a,'S.g.tm=0;commit()');await W(300)}
 // the dice speed is set once for every phone, and each step really is quicker
 {const T=[];for(const v of['normal','fast','instant']){if(v!=='normal'){await a.locator('#ds button',{hasText:new RegExp(v,'i')}).click();await W(500)}assert.equal(await ev(z,'S.g.ds'),['normal','fast','instant'].indexOf(v));await ev(a,"S.g.land=-1;S.g.cur=null;S.g.roll=null;commit()");await W(300);await ev(z,'still=0');const wait=z.evaluate(()=>new Promise(y=>{let on=0;const i=setInterval(()=>{const d=!document.getElementById('die').hidden,t=performance.now();if(d&&!on)on=t;if(on&&!d){clearInterval(i);y(t-on)}},10)}));await ev(a,"S.g.roll={n:5,id:rid()};commit()");T.push(await wait);await W(250);assert.match(await msg(z),/rolled a 5/)}
 console.log('dice, ms:',T.map(Math.round).join());assert(T[0]>2000&&T[1]>500&&T[1]<T[0]*.6&&T[2]>250&&T[2]<700);await a.screenshot({path:O+'/TD.png',fullPage:true})}
 for(const p of[a,k,m,z])assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no sideways scroll');
 assert.deepEqual(errs,[]);console.log('TEAMS PASS');process.exit()
})().catch(e=>{console.log('FAIL',e);process.exit(1)});
