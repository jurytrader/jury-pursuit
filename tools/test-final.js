// the end of a game: six pies, the middle, a category the others all agree on, a right answer, and the champion's send-off
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),ws=require('ws'),aedes=require('aedes')(),assert=require('assert');const {createWebSocketStream}=ws;
const hs=http.createServer();new ws.Server({server:hs}).on('connection',c=>aedes.handle(createWebSocketStream(c)));hs.listen(9721);
const T={html:'text/html',js:'text/javascript',json:'application/json',jpg:'image/jpeg',png:'image/png',webp:'image/webp',woff2:'font/woff2',mp3:'audio/mpeg'};
http.createServer((q,r)=>{const f=q.url.split(/[?#]/)[0].replace(/^\/$/,'/index.html');try{let b=require('./solo')(f,fs.readFileSync(__dirname+'/..'+f));if(f==='/index.html'){const n=String(b).replace("let seen='',","self.ev=s=>eval(s);let seen='',");assert(n.includes('self.ev='));b=n}r.setHeader('content-type',T[f.split('.').pop()]||'text/plain');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(8720);
const O=process.env.SHOTS||'/tmp',W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch(),errs=[];
 const phone=async h=>{const p=await(await b.newContext({viewport:{width:390,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1.5})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.route('**/relays.js',r=>r.fulfill({contentType:'text/javascript',body:"const RELAYS=['ws://localhost:9721'];"}));await p.goto('http://localhost:8720/');await p.waitForFunction(()=>!/Loading/.test(document.getElementById('msg').textContent));return p};
 const a=await phone(844),k=await phone(844),m=await phone(700),P=[a,k,m],ev=(p,s)=>p.evaluate(s=>self.ev(s),s),msg=p=>p.textContent('#msg');
 await a.click('#start');await a.fill('#me2','Dad');await a.press('#me2','Tab');await W(1200);const code=await a.textContent('#gc');for(const [p,n]of[[k,'Kai'],[m,'Mia']]){await p.click('#joinBtn');await p.fill('#me1',n);await p.fill('#code',code);await p.click('#jf button')}await W(2100);
 for(const p of P)await ev(p,"self.said=[];self.spoke=q=>self.said.push(q)");
 const middle=n=>ev(a,`(()=>{const p=my();S.g.op={id:rid(),w:p,l:playing(),rd:S.g.rd};opSeen=S.g.op.id;S.g.up=p;for(let c=0;c<${n};c++)S.g.res['0000000000a'+c]=[p,c,1,900,0,1,1,S.g.rd];pieSeen='';S.g.pos[p]=1;S.g.roll={n:1,id:rid()};S.g.land=-1;S.g.cur=null;S.g.log=[{did:'roll',cur:null,up:p,roll:null,land:-1,pos:1,r:''}];commit()})()`);
 for(const p of[k,m])await ev(p,"opSeen='x'");
 // with only five pies the middle is just a wild space: no vote, no win
 await middle(5);await W(400);await ev(a,'still=0;move(0)');await W(900);assert.equal(await ev(k,'finalPick()'),false);
 await middle(6);await W(500);await ev(a,'still=0;move(0)');await W(3600);
 assert(!await a.isVisible('#cats'));assert.match(await msg(a),/have to agree/);for(const p of[k,m])assert(await p.isVisible('#cats'));assert.match(await msg(k),/must agree/);
 await k.click('#cats button[data-i="2"]');await W(700);assert.match(await msg(k),/Waiting for Mia/);assert.match(await m.textContent('#cats button[data-i="2"]'),/Kai/);assert.match(await msg(a),/Kai, History/);
 await m.click('#cats button[data-i="4"]');await W(2200);for(const p of P)assert.equal(await ev(p,'!!cur()'),false,'no question until they agree');assert.match(await msg(m),/don.t agree/);await k.screenshot({path:O+'/G0.png'});
 await m.click('#cats button[data-i="2"]');await W(450);assert.match(await msg(a),/settled: History/);await W(1300);
 const q=await Promise.all(P.map(p=>ev(p,'cur()&&cur().i+cur().j+cur().pid')));assert(q[0]&&q.every(x=>x===q[0]),q.join());assert.equal(await ev(a,'cur().i'),2);assert.match(await a.textContent('#name'),/For the win: History/);
 const reader=await ev(k,'cur().pid===S.pid')?k:m;assert(!await ev(a,'cur().pid===S.pid'),'the player going for the win never reads it');
 // a miss is no win, and next time the vote starts from nothing
 const answer=async w=>{const r=await ev(k,'cur().pid===S.pid')?k:m;await r.click('#flip',{position:{x:300,y:60}});await W(500);await r.click('#'+w)};
 await answer('wrong');await W(4200);assert.equal(await ev(a,'winner()'),'');for(const p of P)await ev(p,'closeFx()');await middle(6);await W(500);await ev(a,'still=0;move(0)');await W(3400);assert.equal(await ev(k,'Object.keys(S.g.fv.v).length'),0);
 for(const p of[k,m])await p.click('#cats button[data-i="5"]');await a.waitForFunction(()=>!document.getElementById('card').hidden,null,{timeout:6000});await W(500);await ev(a,'said.length=0');await answer('right');
 await W(900);for(const p of P){assert(await p.isHidden('#glory'),'the last answer comes first');await p.click('#rgo')}
 for(const p of P)await p.waitForSelector('#glory:not([hidden])',{timeout:6000});await W(1500);await a.screenshot({path:O+'/G1.png'});await W(2700);await a.screenshot({path:O+'/G2.png'});await m.screenshot({path:O+'/G3.png'});await W(1500);await a.screenshot({path:O+'/G4.png'});
 assert.match(await a.textContent('#gT'),/You win/);assert.match(await k.textContent('#gT'),/Dad wins/);assert.deepEqual(await ev(a,'said'),['champ']);assert(!(await ev(k,'said')).includes('champ'));
 for(const p of P){const r=await p.evaluate(()=>{const f=s=>document.querySelector(s).getBoundingClientRect(),b=f('#glory button'),t=f('#glory p');return[t.bottom<=b.top,b.bottom<=innerHeight,f('#glory h2').bottom<=t.top+4]});assert.deepEqual(r,[true,true,true])}
 await W(800);await a.click('#glory button');assert(await a.isVisible('#stats'));assert.match(await a.textContent('#stT'),/Dad wins/);await a.screenshot({path:O+'/G5.png'});
 // an undo takes the celebration back everywhere
 await reader.evaluate(()=>0);const rd=await ev(k,"mineFx===S.g.fx.id")?k:m;await ev(rd,'undo()');await W(700);for(const p of[k,m])assert(await p.isHidden('#glory'));
 assert.deepEqual(errs,[]);console.log('FINAL PASS');process.exit()
})().catch(e=>{console.log('FAIL',e);process.exit(1)});
