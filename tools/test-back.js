// the back gesture: one layer at a time, out to the home screen with the game kept, and only then out of the app
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),ws=require('ws'),aedes=require('aedes')(),assert=require('assert');const {createWebSocketStream}=ws;
const hs=http.createServer();new ws.Server({server:hs}).on('connection',c=>aedes.handle(createWebSocketStream(c)));hs.listen(9741);
const T={html:'text/html',js:'text/javascript',json:'application/json',jpg:'image/jpeg',png:'image/png',webp:'image/webp',woff2:'font/woff2',mp3:'audio/mpeg'};
http.createServer((q,r)=>{const f=q.url.split(/[?#]/)[0].replace(/^\/$/,'/index.html');try{let b=fs.readFileSync(__dirname+'/..'+f);if(!/raw/.test(q.url))b=require('./solo')(f,b);if(f==='/index.html'){const n=String(b).replace("let seen='',","self.ev=s=>eval(s);let seen='',");assert(n.includes('self.ev='));b=n}r.setHeader('content-type',T[f.split('.').pop()]||'text/plain');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(8740);
const O=process.env.SHOTS||'/tmp',W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch(),errs=[];
 const phone=async h=>{const p=await(await b.newContext({viewport:{width:390,height:h},hasTouch:true,deviceScaleFactor:1.5})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.route('**/relays.js',r=>r.fulfill({contentType:'text/javascript',body:"const RELAYS=['ws://localhost:9741'];"}));await p.goto('http://localhost:8740/');await p.waitForFunction(()=>!/Loading/.test(document.getElementById('msg').textContent));return p};
 const a=await phone(844),k=await phone(700),ev=(p,s)=>p.evaluate(s=>self.ev(s),s),open=(p,s)=>p.locator(s).evaluate(e=>e.open),back=async p=>{await p.evaluate(()=>history.back());await W(650)},at=p=>ev(p,'[pos,layers().length].join()');
 const home=async p=>{assert(await p.isVisible('#start')&&await p.isHidden('#card'),'on the home screen');assert.equal(await ev(p,'S.code'),'');assert.equal(await ev(p,'pos'),0,'the next one leaves')};
 // on a real phone layout the page is never wider than the screen, so everything pinned to the screen is on it, and pop-ups are centred
 for(const [w,h]of[[412,822],[360,640],[320,568]]){const p=await(await b.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true})).newPage();await p.route('**/relays.js',r=>r.fulfill({contentType:'text/javascript',body:'const RELAYS=[];'}));await p.goto('http://localhost:8740/?raw');await W(700);
  const fits=async(what,sel)=>{const r=await p.evaluate(s=>{const e=s&&document.querySelector(s)?.getBoundingClientRect();return{iw:innerWidth,ih:innerHeight,sw:document.documentElement.scrollWidth,e:e&&[e.left,e.right,e.top,e.bottom]}},sel);const m=w+' '+what+' '+JSON.stringify(r);assert(r.iw===w&&r.sw<=w,m);if(sel){const [l,x,t,y]=r.e;assert(l>=0&&x<=w&&t>=0&&y<=h&&Math.abs(l-(w-x))<2&&Math.abs(t-(h-y))<2,m)}};
  await fits('home');await p.click('#start');await W(600);await fits('team box','#td');await p.screenshot({path:O+'/Y'+w+'.png'});await p.fill('#tU','Dad');await p.locator('#tL button').first().click();await W(300);await fits('team picked','#td');await p.click('#tX');await W(300);assert(!await open(p,'#td'));await fits('folded');await W(100);await ev(p,'openBoard()');for(const t of[300,900,1200,1500]){await W(t);await fits('opening '+t)}await ev(p,'closeCurtain();status();zoom(3)');await W(300);await fits('zoomed');await ev(p,"zoom(1);S.g.up=my();S.g.land=2;draw(2)");await W(400);await fits('card');await p.context().close()}
 // a question opened from the wheel, no game: back turns the card over, then puts the wheel back, and only the next one leaves
 {const wh=async()=>{const q=await a.locator('#wheel g[role]').nth(2).boundingBox();await a.touchscreen.tap(q.x+q.width/2,q.y+q.height/2);await a.waitForSelector('#card:not([hidden])');await W(500)},isHome=async m=>{assert(await a.isHidden('#card')&&await a.isVisible('#wheel'),m);await home(a)};
 for(const m of['first time','again']){await wh();assert.equal(await at(a),'1,1');await back(a);await isHome('back to the wheel, '+m)}
 await wh();await ev(a,'turnTo(180)');await a.evaluate(()=>document.body.click());await W(300);assert.equal(await at(a),'2,2');await back(a);assert(await a.isVisible('#card')&&!await ev(a,'onBack()'),'the card turns over first');await back(a);await isHome('then the wheel');
 await wh();await a.reload();await a.waitForFunction(()=>!/Loading/.test(document.getElementById('msg').textContent));await W(500);assert(await a.isVisible('#card'),'the question is still there after a reload');await back(a);await isHome('back after a reload');
 await wh();{const p=await a.context().newPage();await p.route('**/relays.js',r=>r.fulfill({contentType:'text/javascript',body:'const RELAYS=[];'}));await p.goto('http://localhost:8740/');await p.waitForSelector('#card:not([hidden])');await W(400);assert.equal(await at(p),'1,1','app opened again on a question');await back(p);assert(await p.isVisible('#wheel')&&await p.isHidden('#card'),'and back to the wheel');await p.close()}await a.reload();await a.waitForFunction(()=>!/Loading/.test(document.getElementById('msg').textContent));await W(500);await home(a);
 await wh();await ev(a,"mark('right')");await W(500);await back(a);await isHome('back from the verdict')}
 // nothing opened yet: straight out. An open form closes first
 assert.equal(await at(a),'0,0');await a.click('#joinBtn');await W(100);assert(!await a.isVisible('#wheel')&&!await a.isVisible('#start'),'the join form has the screen to itself');assert.equal(await at(a),'1,1');await back(a);assert(await a.isHidden('#jf'));await home(a);
 await a.click('#start');await a.fill('#me2','Dad');await a.press('#me2','Tab');await W(1200);const code=await a.textContent('#gc');await k.click('#joinBtn');await k.fill('#me1','Kai');await k.fill('#code',code);await k.click('#jf button');await W(2000);
 // in the waiting room: home, and Resume leads back to the same game and team
 const team=await ev(a,'my()');assert(await a.isVisible('#live'));await back(a);await home(a);assert.match(await a.textContent('#msg'),/stepped out.*Resume/);assert(!/#./.test(a.url()),a.url());
 assert.equal(await ev(k,'playing().length'),2,'the others keep the player');await a.click('#saved [data-c]');await W(2200);assert.equal(await ev(a,'S.code+my()'),code+team);
 // mid-game: dialogs, zoom, settings and the turned card each take one step, and nothing changes for the others
 await ev(k,"opSeen='x'");await ev(a,"(()=>{S.g.op={id:rid(),w:my(),l:playing(),rd:0};opSeen=S.g.op.id;S.g.up=my();S.g.pos[my()]=45;S.g.land=2;commit()})()");await W(600);await ev(k,'if(opening)closeCurtain();status()');
 await a.click('#zm');await W(500);await a.click('#addBtn');await W(200);const n=await ev(k,'S.g.n');await back(a);assert(!await open(a,'#inv'));assert(await ev(a,'Z>1'));await back(a);assert.equal(await ev(a,'Z'),1);
 await k.click('#act');await k.waitForSelector('#card:not([hidden])');await W(500);await k.click('#flip',{position:{x:200,y:60}});await W(500);assert(await ev(k,'onBack()'));await back(k);assert(!await ev(k,'onBack()'));assert(await k.isVisible('#card'));assert(await a.isVisible('#card'),'the question stays up for the others');
 await back(k);await home(k);assert(await a.isVisible('#card'));assert(await a.isVisible('#take'));assert.equal(await ev(a,'cur().i'),2);
 await k.click('#saved [data-c]');await W(2300);assert(await k.isVisible('#card'),'straight back to the question');await ev(k,"mark('right')");await W(900);assert(await a.isVisible('#res'));await back(a);assert(await a.isHidden('#res'));assert.equal(await ev(a,'S.code'),code);await k.click('#rgo');
 // stats, then out; a reload in between does not lose the way
 await W(8500);await a.click('#statsBtn');await W(200);await back(a);assert(await a.isHidden('#stats')&&await a.isVisible('#home'));await a.reload();await W(2500);assert.equal(await ev(a,'S.code'),code);await back(a);await home(a);
 // a reload that lands on an old step of a game this phone has left does not walk back into it; a fresh link to the same game does
 await a.evaluate(c=>history.replaceState({p:0},'','#'+c),code);await a.reload();await W(1500);await home(a);
 // leaving in the ordinary way leaves no dead steps behind
 await k.click('#gameBtn');await k.click('#leave');await W(1300);await home(k);
 // a link to a game, opened in the same window, still works
 await k.evaluate(c=>{location.hash=c},code);await W(2600);assert.equal(await ev(k,'S.code'),code);await back(k);await W(400);if(await ev(k,'S.code'))await back(k);await home(k);
 // and from the home screen it is out of the app
 await a.evaluate(()=>{history.back()}).catch(()=>{});await W(900);assert.equal(a.url(),'about:blank');
 assert.deepEqual(errs,[]);console.log('BACK PASS');process.exit()
})().catch(e=>{console.log('FAIL',e);process.exit(1)});
