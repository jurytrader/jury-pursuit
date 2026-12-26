// multiple choice, and the card that opens by itself once a piece has landed
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),ws=require('ws'),aedes=require('aedes')(),assert=require('assert');const {createWebSocketStream}=ws;
const hs=http.createServer();new ws.Server({server:hs}).on('connection',c=>aedes.handle(createWebSocketStream(c)));hs.listen(9781);
http.createServer((q,r)=>{const f=q.url.split(/[?#]/)[0].replace(/^\/$/,'/index.html');try{let b=require('./solo')(f,fs.readFileSync(__dirname+'/..'+f));if(f==='/index.html')b=String(b).replace('mc:0,mx:0','mc:1,mx:0').replace("let seen='',","self.ev=s=>eval(s);let seen='',");r.setHeader('content-type',{html:'text/html',js:'text/javascript',json:'application/json',webp:'image/webp',woff2:'font/woff2'}[f.split('.').pop()]||'application/octet-stream');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(8780);
const O=process.env.SHOTS||'/tmp',W=ms=>new Promise(r=>setTimeout(r,ms)),all=[];
(async()=>{const b=await chromium.launch(),errs=[];
 const phone=async(relay=true)=>{const p=await(await b.newContext({viewport:{width:390,height:780},isMobile:true,hasTouch:true})).newPage();p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(9000);await p.route('**/relays.js',r=>r.fulfill({contentType:'text/javascript',body:relay?"const RELAYS=['ws://localhost:9781'];":'const RELAYS=[];'}));await p.goto('http://localhost:8780/');await p.waitForFunction(()=>self.ev&&!/Loading/.test(document.getElementById('msg').textContent)&&self.ev('Object.keys(MC).length>4000'));p.ev=s=>p.evaluate(s=>self.ev(s),s);p.ops=()=>p.$$eval('#mc .op',l=>l.map(e=>e.tagName+':'+e.lastChild.textContent));all.push(p);return p};
 const open=p=>p.waitForSelector('#card:not([hidden])'),shut=p=>p.waitForSelector('#card',{state:'hidden'}),tapOp=async(p,right)=>{await W(550);const i=await p.ev(`choices(cur()).findIndex(o=>${right?'o.i===0':'o.i===2'})`);await p.locator('#mc .op').nth(i).tap()};
 // land a piece for real: a roll of n, then the space asked for
 const go=async(p,from,n,want)=>{await p.ev(`(()=>{S.g.pos[upNow()]=${from};S.g.land=-1;S.g.cur=null;S.g.roll={n:${n},id:rid()};rolled=S.g.roll.id;seenPos[upNow()]=${from};still=0;commit()})()`);await W(250);const v=await p.ev(`[...reach(${from},${n}).keys()].find(v=>${want})`);assert(v>=0,'a space to land on');await p.ev(`still=0;move(${v})`);return v};

 // on the wheel, no game: on by default, off and on again, even with a question open
 const w=await phone(false);await w.tap('#wheel g[data-i="2"]');await open(w);await W(200);assert.equal((await w.ops()).length,4,'the open question gets its choices');assert.equal(new Set(await w.ops()).size,4);assert.equal(await w.ev('mayFlip()'),false,'no peeking while picking');
 await w.ev("$('ma').firstChild.click()");await W(200);assert(await w.isHidden('#mc'));assert.equal(await w.ev('mayFlip()'),true,'classic again');await w.ev("$('ma').lastChild.click()");
 const before=await w.ops();await w.reload();await open(w);await w.waitForSelector('#mc:not([hidden])');assert.deepEqual(await w.ops(),before,'same order after a reload');await w.screenshot({path:O+'/H1.png'});
 await tapOp(w,false);await w.waitForSelector('#res:not([hidden])');assert.equal(await w.textContent('#stamp'),'Wrong!');assert.match(await w.textContent('#rs'),/^You said \S/);await w.screenshot({path:O+'/H2.png'});
 await w.click('#rundo');await open(w);assert.deepEqual(await w.ops(),before,'undo brings the same choices back');assert.equal(await w.ev('onBack()'),false);await tapOp(w,true);await w.waitForSelector('#res:not([hidden])');assert.equal(await w.textContent('#stamp'),'Right!');assert(await w.isHidden('#rs'));await w.click('#rgo');assert.match(await w.textContent('#oS'),/multiple choice/i);
 // every question has four different choices, one of them right
 assert.equal(await w.ev(`(()=>{let bad=0;for(const c of C)for(const [j,x] of D[c.id]){const L=choices({i:C.indexOf(c),j,at:7});if(!L||L.length!==4||new Set(L.map(o=>o.t)).size!==4||L.some(o=>!o.t||o.t.length>60))bad++}return bad})()`),0);
 {const n=await w.ev(`(()=>{const n=[0,0,0,0];for(const c of C)for(const [j] of D[c.id])n[choices({i:C.indexOf(c),j,at:Date.now()}).findIndex(o=>o.i===0)]++;return n})()`),t=n.reduce((a,x)=>a+x,0);assert(n.every(x=>x>t*.21&&x<t*.29),'the right one sits anywhere: '+n)}

 // solo: the card opens by itself, once; Board leaves the button instead; roll again and the middle do not open one
 {const p=await phone(false);await p.click('#soloBtn');await W(400);assert.equal(await p.ev('S.g.mc'),1);await p.ev("$('ma').firstChild.click()");await go(p,0,3,'SP[v].c>=0');assert(await p.isHidden('#act'),'no button while the card is on its way');await open(p);assert.equal(await p.ev('S.g.cur.i'),await p.ev('SP[at(my())].c'));assert(await p.isHidden('#mc'),'classic here');
  await p.click('#toWheel');await shut(p);await W(1800);assert(await p.isHidden('#card'),'not dealt again');assert.match(await p.textContent('#act'),/^Show the/);await p.click('#act');await open(p);await p.click('#undo');await shut(p);await W(1500);assert(await p.isHidden('#card'));
  await p.ev('undo()');await W(200);
  await go(p,31,2,'SP[v].c<0');await W(3000);assert(await p.isHidden('#card'),'roll again');assert.match(await p.textContent('#act'),/Roll/);
  await go(p,3,3,'v===0');await W(3200);assert(await p.isHidden('#card')&&await p.isVisible('#cats'),'the middle asks for a category');await p.click('#cats button');await open(p);await p.ev("mark('wrong')");await W(200);await p.ev('closeFx()');
  // a pie space: the announcement first, then the card
  const t0=Date.now();await go(p,3,2,'isHQ(v)').catch(()=>go(p,4,2,'isHQ(v)'));await p.waitForSelector('#big:not([hidden])');assert(await p.isHidden('#card'));await open(p);const dt=Date.now()-t0;assert(dt>2900&&dt<6500,'pie card after '+dt);assert.match(await p.textContent('#name'),/For the pie/);
  await p.context().close()}

 // a group: one phone that is not answering deals it, both see the same choices, and only the answering player can tap
 const a=await phone(),k=await phone();await a.click('#start');await a.fill('#me2','Dad');await a.press('#me2','Tab');await W(1500);const code=await a.textContent('#gc');
 await k.click('#joinBtn');await k.fill('#me1','Kai');await k.fill('#code',code);await k.click('#jf button');await W(1900);await a.ev("(()=>{S.g.op={id:rid(),w:my(),l:playing(),rd:0};opSeen=S.g.op.id;S.g.up=my();closeCurtain();commit()})()");await W(500);await k.ev('if(opening)closeCurtain();status()');
 await a.ev("$('ma').firstChild.click()");await W(400);assert.equal(await k.ev('S.g.mc'),0);await a.ev("$('ma').lastChild.click()");await W(400);assert.equal(await k.ev('S.g.mc'),1,'the switch reaches the other phone');
 await go(a,0,3,'SP[v].c>=0');await Promise.all([open(a),open(k)]);await W(500);assert.equal(await a.ev('S.g.cur.pid'),await k.ev('S.pid'),'the other player holds the answer');assert.equal(await a.ev('S.g.log.filter(l=>l.did==="draw").length'),1,'dealt once');
 {const x=await a.ops(),y=await k.ops();assert(x.every(t=>/^BUTTON/.test(t))&&y.every(t=>/^SPAN/.test(t)),x+' '+y);assert.deepEqual(x.map(t=>t.replace(/^\w+:/,'')),y.map(t=>t.replace(/^\w+:/,'')),'same order')}
 assert.equal(await a.textContent('#ans'),'');assert.equal(await a.ev('mayFlip()'),false);assert.equal(await k.ev('mayFlip()'),true);assert.match(await k.textContent('#wait'),/Dad is choosing/);await a.screenshot({path:O+'/H3.png'});await k.screenshot({path:O+'/H4.png'});
 await k.locator('#mc .op').first().tap();await W(400);assert(await a.isVisible('#card')&&await k.isVisible('#card'),'the reader cannot answer for them');await k.ev('turnTo(0)');
 await tapOp(a,false);for(const p of[a,k]){await p.waitForSelector('#res:not([hidden])');assert.equal(await p.textContent('#stamp'),'Wrong!')}assert.match(await a.textContent('#rs'),/^You said/);assert.match(await k.textContent('#rs'),/^Dad said/);await k.screenshot({path:O+'/H5.png'});for(const p of[a,k])await p.ev('closeFx()');await W(300);
 assert.equal(await a.ev('upNow()===my()'),false,'the turn moves on');
 // now Kai answers and Dad deals
 await go(k,0,4,'SP[v].c>=0');await Promise.all([open(a),open(k)]);await W(400);assert.equal(await k.ev('S.g.cur.pid'),await a.ev('S.pid'));await tapOp(k,true);await W(500);assert.equal(await a.ev('upNow()===my()'),false,'right goes again');for(const p of[a,k])await p.ev('closeFx()');
 // someone without a phone: whoever holds the question taps for them
 await a.ev("(()=>{const i=rid();enlist(i,'Gran');seat(i,4);S.g.up=TID(4);S.g.land=-1;S.g.roll=null;commit()})()");await W(500);await go(a,0,3,'SP[v].c>=0');await Promise.all([open(a),open(k)]);await W(400);
 {const [h,o]=await a.ev('S.g.cur.pid===S.pid')?[a,k]:[k,a];assert((await h.ops()).every(t=>/^BUTTON/.test(t))&&(await o.ops()).every(t=>/^SPAN/.test(t)));assert.match(await h.textContent('#wait'),/Tap the answer Gran gives/);await tapOp(h,true);await W(500);for(const p of[a,k])await p.ev('closeFx()')}
 // back to classic for everyone in the middle of the game; if the phone due to deal does nothing, the button is still there to fall back on
 await k.ev("$('ma').firstChild.click()");await W(400);assert.equal(await a.ev('S.g.mc'),0);
 await a.ev('S.g.up=my();commit()');await W(300);await k.ev('autoDeal=()=>{}');await go(a,0,3,'SP[v].c>=0');await k.waitForFunction(()=>!document.getElementById('act').hidden,null,{timeout:9500});assert.match(await k.textContent('#act'),/^Ask Dad/);await k.click('#act');await open(a);assert(await a.isHidden('#mc'));
 assert.deepEqual(errs,[]);console.log('CHOICE PASS');process.exit()
})().catch(async e=>{console.log('FAIL',String(e.stack||e).slice(0,900));for(const [i,p]of all.entries())await p.screenshot({path:O+'/HX'+i+'.png'}).catch(()=>{});process.exit(1)});
