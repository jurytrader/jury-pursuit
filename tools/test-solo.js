// solo: one tap to a board, no relay, kept on leaving, whole games to the win, best score
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),assert=require('assert');
const T={html:'text/html',js:'text/javascript',json:'application/json',jpg:'image/jpeg',png:'image/png',webp:'image/webp',woff2:'font/woff2',mp3:'audio/mpeg'};
http.createServer((q,r)=>{const f=q.url.split(/[?#]/)[0].replace(/^\/$/,'/index.html');try{let b=fs.readFileSync(__dirname+'/..'+f);if(f==='/index.html'){const n=String(b).replace("let seen='',","self.ev=s=>eval(s);let seen='',");assert(n.length>b.length-9999&&n.includes('self.ev='));b=n}r.setHeader('content-type',T[f.split('.').pop()]||'application/octet-stream');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(8770);
const O=process.env.SHOTS||'/tmp',W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch(),errs=[];
 const phone=async(name,o={})=>{const c=await b.newContext({viewport:{width:390,height:780},hasTouch:true,isMobile:true,deviceScaleFactor:1.5,...o}),p=await c.newPage();p.sockets=0;p.on('websocket',()=>p.sockets++);p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(9000);
  await p.route('**/relays.js',r=>r.fulfill({contentType:'text/javascript',body:"const RELAYS=['ws://localhost:9799'];"}));if(name)await p.addInitScript(n=>{localStorage['jury-pursuit-4']??=JSON.stringify({name:n,g:undefined})},name);
  await p.goto('http://localhost:8770/');await p.waitForFunction(()=>!/Loading/.test(document.getElementById('msg').textContent));p.ev=s=>p.evaluate(s=>self.ev(s),s);p.txt=s=>p.textContent(s);p.ready=()=>p.waitForFunction(()=>!/Loading/.test(document.getElementById('msg').textContent));return p};
 // plays with the buttons on the page; good: chance of a right answer. Returns questions asked. stop(p) can end it early
 const play=async(p,good,stop)=>{let n=0;for(let t=0;t<2500;t++){if(stop&&await stop())return n;
  const s=await p.ev("({w:winner(),card:!$('card').hidden,res:!$('res').hidden,roll:S.g.roll?.n||0,land:S.g.land,act:!$('act').hidden&&!$('act').disabled?$('act').textContent:'',cats:!$('cats').hidden,full:full(my()),busy:Date.now()<still})");
  if(s.w)return n;if(s.busy)await p.ev('still=0;status()');
  if(s.res){await p.ev('closeFx()');continue}
  if(s.card){assert(await p.isHidden('#reveal'));await p.ev("turnTo(180,false)");await p.evaluate(r=>document.getElementById(r?'right':'wrong').click(),Math.random()<good);n++;continue}
  // heads for the nearest pie still needed, then for the middle
  if(s.roll){await p.ev("(()=>{const need=v=>full(my())?v===0:isHQ(v)&&!pies(my()).has(SP[v].c),D=new Map,q=[...NB.keys()].filter(need);q.forEach(v=>D.set(v,0));for(const v of q)for(const w of NB[v])if(!D.has(w)){D.set(w,D.get(v)+1);q.push(w)}const g=[...$('tg').querySelectorAll('g[data-v]')].sort((x,y)=>D.get(+x.dataset.v)-D.get(+y.dataset.v))[0];if(g){const b=g.getBoundingClientRect();g.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:b.x+b.width/2,clientY:b.y+b.height/2}))}})()")}
  else if(s.act)await p.evaluate(()=>document.getElementById('act').click());
  else if(s.cats){assert(!s.full,'the game, not the player, picks the last category');await p.evaluate(()=>document.querySelector('#cats button').click())}
  await W(5)}throw Error('no win in 2500 steps: '+await p.txt('#msg'))};

 // one tap from the front page, nameless, and offline
 const a=await phone();await a.screenshot({path:O+'/S1.png'});assert.equal(await a.txt('#soloBtn'),'Play solo');await a.context().setOffline(true);await a.click('#soloBtn');await a.waitForFunction(()=>/Roll the dice/.test(document.getElementById('act').textContent)&&!document.getElementById('act').hidden,null,{timeout:1500});
 for(const s of['#gameBtn','#addBtn','#teamBtn2','#live','#td','#fold'])assert(!await a.locator(s).count()||await a.isHidden(s),s+' has no place in solo');
 assert.match(await a.txt('#msg'),/^Collect six pies/);assert(!/connect/i.test(await a.innerText('body')));assert.equal(new URL(a.url()).hash,'');await W(600);await a.screenshot({path:O+'/S2.png'});
 await a.click('#act');await a.waitForFunction(()=>document.querySelector('#tg g[data-v]')&&self.ev('Date.now()>=still'));{const q=await a.locator('#tg g[data-v]').first().boundingBox();await a.touchscreen.tap(q.x+q.width/2,q.y+q.height/2)}await W(300);assert.notEqual(await a.ev('at(my())'),0,'moved');await a.context().setOffline(false);
 await a.ev("S.g.roll=null;S.g.land=2;S.g.pos={[my()]:45};commit()");await a.waitForFunction(()=>/Show the/.test(document.getElementById('act').textContent)&&!document.getElementById('act').disabled);await a.click('#act');await a.waitForSelector('#card:not([hidden])');assert.match(await a.txt('#wait'),/mark yourself/);await W(500);await a.click('#flip',{position:{x:150,y:40}});await W(700);await a.screenshot({path:O+'/S3.png'});assert(await a.isHidden('#reveal')&&await a.isHidden('#addBtn2'));await a.click('#right');await a.waitForSelector('#res:not([hidden])');assert(!/\bYou\b,|\{n\}/.test(await a.txt('#jab')));await a.ev('closeFx()');await W(6500);
 assert.match(await a.txt('#ups'),/You1 pie, 1 of 1 right/);assert(!/1st/.test(await a.txt('#ups')));
 // reload, then back to the front page, and on from exactly there
 const st=()=>a.ev("JSON.stringify([S.g.pos,S.g.res,S.g.up,S.g.pl])"),was=await st();await a.reload();await a.ready();await W(300);assert.equal(await st(),was);
 await a.goBack();await a.waitForSelector('#soloBtn');await W(500);assert.equal(await a.txt('#soloBtn'),'Continue solo, 1 pie');assert.match(await a.txt('#msg'),/saved.*Continue solo/);assert(await a.isHidden('#saved'),'not among the group games');await a.screenshot({path:O+'/S4.png'});
 await a.click('#soloBtn');await W(300);assert.equal(await st(),was);assert(await a.isEnabled('#act'));
 await a.click('#nameBtn');await a.fill('#pN','Mia');await a.press('#pN','Enter');await W(200);if(await a.evaluate(()=>document.getElementById('pd').open))await a.click('#pX');assert.match(await a.txt('#ups'),/Mia/);
 await a.click('#saveBtn');await a.waitForSelector('#soloBtn');await W(400);
 // a group game in between touches nothing
 await a.click('#start');await W(500);assert(await a.isVisible('#live'));await a.ev("quit('')");await W(300);assert.equal(await a.txt('#soloBtn'),'Continue solo, 1 pie');await a.click('#soloBtn');const sk=a.sockets;await W(800);assert.equal(a.sockets,sk,'solo opens no connection');
 // end it: gone, with stats
 await a.click('#end');assert.match(await a.txt('#dP'),/Save and leave/);await a.click('#dYes');await a.waitForSelector('#stats:not([hidden])');assert.match(await a.txt('#stT'),/100% right/);await a.click('#stX');assert.equal(await a.txt('#soloBtn'),'Play solo');

 // the board is drawn whole wherever the page is scrolled to, on a long page and at any tilt
 for(const skin of['classic','arcade']){const p=await phone('Kai',{viewport:{width:360,height:640},deviceScaleFactor:1});await p.click('#soloBtn');await p.ev(`S.skin='${skin}';dress();board();status();$('setup').open=true;$('opts').open=true`);await p.addStyleTag({content:'#top{background:#0f0!important}#board{opacity:0}#gleam{opacity:0}body::after{display:none}'});
  for(const tilt of[0,30,58]){await p.ev(`lean(${tilt})`);await W(200);const max=await p.evaluate(()=>{const b=document.getElementById('top').getBoundingClientRect();return Math.min(document.documentElement.scrollHeight-innerHeight,b.bottom+scrollY-30)});
   for(let y=0;y<=max;y+=max/7){await p.evaluate(y=>scrollTo(0,y),y);await W(150);const q=await p.evaluate(()=>{const b=document.getElementById('top').getBoundingClientRect();return[b.left+b.width*.3,b.bottom-(b.height>200?9:6)]});if(q[1]<3||q[1]>636)continue;
    const s=(await p.screenshot()).toString('base64'),c=await p.evaluate(async([s,x,y])=>{const i=new Image;i.src='data:image/png;base64,'+s;await i.decode();const c=document.createElement('canvas');c.width=360;c.height=640;const g=c.getContext('2d');g.drawImage(i,0,0);return[...g.getImageData(x,y,1,1).data].slice(0,3)},[s,...q]);
    assert(c[1]>120&&c[1]>c[0]*1.5&&c[1]>c[2]*1.5,`${skin} board cut off at tilt ${tilt}, scrolled ${y|0}: ${c}`)}}await p.context().close()}

 // back from a question: the board, then home with the game kept
 {const p=await phone('Noa');await p.click('#soloBtn');await W(500);await p.ev('S.g.land=2;draw(2)');await W(400);await p.evaluate(()=>document.body.click());await W(200);
  await p.evaluate(()=>history.back());await W(700);assert(await p.isHidden('#card')&&await p.isVisible('#ring')&&await p.ev('S.code')==='SOLO','back to the board');
  await p.evaluate(()=>history.back());await W(900);assert(await p.isVisible('#soloBtn')&&/Continue solo/.test(await p.textContent('#soloBtn')),'then home');await p.context().close()}

 // whole games, quick dice and no motion
 const g=await phone('Dad',{reducedMotion:'reduce'});await g.ev("S.g.ds=2;save()");await g.click('#soloBtn');const n=await play(g,.8);await W(200);await g.ev('closeFx()');await g.waitForSelector('#stats:not([hidden])');
 assert.equal(await g.ev('qs(S.g)'),n);assert.match(await g.txt('#stT'),new RegExp(`You won in ${n} questions!`));await g.screenshot({path:O+'/S5.png'});await g.click('#again');await W(300);assert.equal(await g.ev("S.best.regular"),n);assert.match(await g.txt('#msg'),new RegExp(`best win took ${n} questions`));assert.equal(await g.ev('pies(my()).size'),0);assert(await g.isHidden('#ring.shut'));
 const m=await play(g,1);await g.ev("quit('')");assert.equal(await g.ev('S.best.regular'),Math.min(n,m));await g.ev("$('stats').hidden=true;$('home').hidden=false;status()");assert.equal(await g.txt('#soloBtn'),'Play solo');assert.equal(g.sockets,0);
 // the last question, with the full show
 const w=await phone('Zoe');await w.click('#soloBtn');await w.ev("(()=>{for(let c=0;c<6;c++)S.g.res[rid()]=[my(),c,1,900,0,1,1,0];S.g.pos={[my()]:0};S.g.land=6;S.g.log=[{did:'move'}];commit()})()");await W(400);assert.match(await w.txt('#msg'),/The game picks/);assert(await w.isHidden('#cats'));assert.equal(await w.txt('#act'),'Draw the final question');await w.screenshot({path:O+'/S6.png'});
 await w.click('#act');await w.waitForSelector('#card:not([hidden])');assert.match(await w.txt('#name'),/For the win/);await w.ev("mark('right')");await W(300);await w.ev('closeFx()');await w.waitForSelector('#glory:not([hidden])');assert.match(await w.txt('#glory'),/You win!.*7 of 7/s);await W(3500);await w.screenshot({path:O+'/S7.png'});
 assert.deepEqual(errs,[]);console.log('SOLO PASS, games of',n,'and',m);process.exit()
})().catch(e=>{console.log('FAIL',e);process.exit(1)});
