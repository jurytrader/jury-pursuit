const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),ws=require('ws'),aedes=require('aedes')();
const {createWebSocketStream}=ws,assert=require('assert');
const mk=p=>{const s=http.createServer();new ws.Server({server:s}).on('connection',c=>aedes.handle(createWebSocketStream(c)));s.listen(p)};mk(9001);
const T={html:'text/html',js:'text/javascript',json:'application/json'};
const site=http.createServer((q,r)=>{const f=q.url.split(/[?#]/)[0].replace(/^\/$/,'/index.html');try{const b=require('./solo')(f,fs.readFileSync(__dirname+'/..'+f));r.setHeader('content-type',T[f.split('.').pop()]||'text/plain');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(8000);
(async()=>{
 const b=await chromium.launch(),errs=[];
 const phone=async(hash='',w=390,h=844)=>{const c=await b.newContext({viewport:{width:w,height:h}});const p=await c.newPage();await p.addInitScript(()=>{if(!localStorage['jury-pursuit-4'])localStorage['jury-pursuit-4']='{"mode":"board"}'});p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>setInterval(()=>{const r=document.getElementById('res');if(r&&!r.hidden)document.getElementById('rgo').click()},25));
  await p.route('**/relays.js',r=>r.fulfill({contentType:'text/javascript',body:"const RELAYS=['ws://localhost:9001','ws://localhost:9009'];"}));await p.route('**/fonts.g*/**',r=>r.abort());
  await p.goto('http://localhost:8000/'+hash);await p.waitForFunction(()=>!/Loading/.test(document.getElementById('msg').textContent));return p};
 const vis=(p,s)=>p.isVisible(s),txt=(p,s)=>p.textContent(s),shot=(p,n)=>p.screenshot({path:`/tmp/${n}.png`});
 const turn=async p=>{await p.click('#flip',{position:{x:300,y:60}});await p.waitForTimeout(480);if(await vis(p,'#reveal'))await p.click('#reveal')};
 const a=await phone();await shot(a,'1home');
 await a.click('#wheel g[data-i="4"]');assert(await vis(a,'#q'));await shot(a,'2q');await turn(a);await a.waitForTimeout(400);await shot(a,'3a');await a.click('#right');assert(await vis(a,'#home'));
 await a.click('#start');await a.fill('#me2','Dad');await a.press('#me2','Tab');await a.waitForFunction(()=>/1 phone/.test(document.getElementById('gameBtn').textContent));await a.waitForTimeout(2200);
 await a.screenshot({path:'/tmp/4setup.png',fullPage:true});const code=await txt(a,'#gc');await a.click('#done');await shot(a,'4in');
 const m=await phone('#'+code);const k=await phone('',360,640);await k.click('#joinBtn');await k.fill('#me1','Kai');await k.fill('#code',code.toLowerCase());await shot(k,'4join');await k.click('#jf button');
 await a.waitForFunction(()=>/3 phones/.test(document.getElementById('gameBtn').textContent));await a.waitForTimeout(2200);
 console.log('who:',await txt(a,'#who'),'|',await txt(k,'#count'));assert.match(await txt(k,'#count'),/^1 question/);
 await k.evaluate(()=>scrollTo(0,0));await k.click('#wheel g[data-i="2"]');
 for(const p of[a,m])await p.waitForSelector('#card:not([hidden])');
 const q=await txt(k,'#q');for(const p of[a,m]){assert.equal(await txt(p,'#q'),q);assert(!await vis(p,'#acts'));assert.equal(await txt(p,'#ans'),'')}await shot(a,'5watch');
 await turn(k);for(const p of[a,m]){await p.waitForSelector('#card')&&await p.waitForFunction(()=>document.getElementById('ans').textContent);assert.equal(await txt(p,'#ans'),await txt(k,'#ans'))}
 await k.click('#right');for(const p of[a,m])await p.waitForSelector('#home:not([hidden])');
 // take over, reload mid-question
 await a.evaluate(()=>scrollTo(0,0));await a.click('#wheel g[data-i="0"]');await m.waitForSelector('#card:not([hidden])');await m.click('#take');await a.waitForSelector('#acts',{state:'hidden'});assert(await vis(m,'#skip'));
 await k.reload();await k.waitForSelector('#card:not([hidden])');await turn(m);await k.waitForFunction(()=>document.getElementById('ans').textContent);assert(!await vis(k,'#acts'));await m.click('#wrong');await a.waitForSelector('#home:not([hidden])');
 // offline divergence: two phones draw apart, then both decks merge
 await k.waitForTimeout(2000);const n0=+(await txt(a,'#count')).split(' ')[0];
 await m.close();for(const [i,p] of [[1,a],[3,k],[5,a]]){await p.evaluate(()=>scrollTo(0,0));await p.click(`#wheel g[data-i="${i}"]`);await turn(p);await p.click('#right');await p.waitForTimeout(150)}
 await a.waitForTimeout(1500);for(const p of[a,k])assert.equal(+(await txt(p,'#count')).split(' ')[0],n0+3);
 // late joiner gets the whole state; simultaneous taps settle on one question
 const l=await phone('#'+code);await l.waitForTimeout(2500);assert.equal(+(await txt(l,'#count')).split(' ')[0],n0+3);
 for(const p of[a,k,l])await p.evaluate(()=>scrollTo(0,0));
 await Promise.all([a,k,l].map((p,i)=>p.evaluate(i=>document.querySelector(`#wheel g[data-i="${i}"]`).dispatchEvent(new MouseEvent('click',{bubbles:true})),i)));await a.waitForTimeout(2500);
 const qs=await Promise.all([a,k,l].map(p=>txt(p,'#q')));assert(new Set(qs).size===1,qs.join('|'));
 assert.equal((await Promise.all([a,k,l].map(p=>p.isVisible('#skip')))).filter(Boolean).length,1);
 // difficulty switch reaches every phone and changes the deck
 const Q=JSON.parse(fs.readFileSync(__dirname+'/../questions.json')),easy=new Set(Q.filter(x=>x[3]).map(x=>x[1]));
 const w0=(await a.isVisible('#skip'))?a:(await k.isVisible('#skip'))?k:l;await turn(w0);await w0.click('#right');for(const p of[a,k,l])await p.waitForSelector('#home:not([hidden])');
 await k.click('#lv [data-v=easier]');for(const p of[a,l]){await p.click('#vote [data-y="1"]')}for(const p of[a,l])await p.waitForSelector('#lv [data-v=easier][aria-pressed=true]');await shot(a,'8easy');
 for(const p of[a,l,k]){await p.evaluate(()=>scrollTo(0,0));await p.click('#wheel g[data-i="4"]');assert(easy.has(await txt(p,'#q')));await turn(p);await p.click('#right');await p.waitForTimeout(300)}
 await l.click('#lv [data-v=regular]');for(const p of[a,k])await p.click('#vote [data-y="1"]');await a.waitForSelector('#lv [data-v=regular][aria-pressed=true]');await a.waitForTimeout(300);await a.click('#wheel g[data-i="4"]');assert(!easy.has(await txt(a,'#q')));
 // reset for all
 await a.evaluate(()=>{});const w=(await a.isVisible('#skip'))?a:(await k.isVisible('#skip'))?k:l;await turn(w);await w.click('#right');await a.waitForSelector('#home:not([hidden])');
 await a.evaluate(()=>{document.getElementById('setup').open=true});await a.click('#reset');await a.evaluate(()=>{document.getElementById('setup').open=true});await a.click('#reset');await l.waitForTimeout(800);for(const p of[a,k,l])assert.match(await txt(p,'#count'),/^No/);
 for(const p of[a,k])assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 // skip and undo, seen from another phone
 const cnt=async p=>parseInt(await txt(p,'#count'))||0,c0=await cnt(k);
 await a.click('#wheel g[data-i="3"]');await a.waitForTimeout(400);const s1=await txt(a,'#q');await shot(a,'9card');await a.click('#skip');await k.waitForFunction(q=>document.getElementById('q').textContent!==q,s1);assert.equal(await cnt(a),c0);
 await a.click('#undo');await k.waitForFunction(q=>document.getElementById('q').textContent===q,s1);
 await a.click('#undo');await k.waitForSelector('#home:not([hidden])');assert.equal(await cnt(k),c0);
 await a.click('#wheel g[data-i="3"]');await turn(a);await a.waitForTimeout(400);await shot(a,'10marks');const s2=await txt(a,'#q');await a.click('#wrong');await k.waitForSelector('#home:not([hidden])');assert.match(await txt(k,'#msg'),/turn\.$/);
 await a.waitForTimeout(300);await a.evaluate(()=>scrollTo(0,0));await shot(a,'11undo');await a.click('#undoHome');await k.waitForSelector('#card:not([hidden])');assert.equal(await txt(k,'#q'),s2);assert(await vis(a,'#marks'));await a.click('#right');await k.waitForFunction(()=>/go(es)? again/i.test(document.getElementById('msg').textContent));assert.equal(await cnt(k),c0+1);
 // the card: follows the thumb, springs back, flips by drag, flick or tap; others may not turn it early
 const ang=p=>p.evaluate(()=>{const m=new DOMMatrix(getComputedStyle(document.getElementById('flip')).transform);return Math.round(Math.atan2(-m.m13,m.m11)*180/Math.PI)});
 const box=async p=>{const b=await p.locator('#deck').boundingBox();return{x:b.x,y:b.y+b.height/2,w:b.width}};
 await a.waitForTimeout(300);await a.evaluate(()=>scrollTo(0,0));await a.click('#wheel g[data-i="1"]');await k.waitForSelector('#card:not([hidden])');await a.waitForTimeout(400);const bx=await box(a),c1=await cnt(k);
 await a.mouse.move(bx.x+bx.w*.8,bx.y);await a.mouse.down();await a.mouse.move(bx.x+bx.w*.8-bx.w*.25,bx.y,{steps:5});assert(Math.abs(await ang(a)+45)<=2,'follows thumb '+await ang(a));await shot(a,'12drag');
 await a.waitForTimeout(150);await a.mouse.up();await a.waitForTimeout(600);assert.equal(Math.abs(await ang(a)),0);
 const kb=await box(k);await k.mouse.click(kb.x+20,kb.y);await k.mouse.move(kb.x+kb.w*.9,kb.y);await k.mouse.down();await k.mouse.move(kb.x+5,kb.y,{steps:4});assert(Math.abs(await ang(k))<=14);await k.mouse.up();assert.equal(await txt(k,'#ans'),'');
 await a.mouse.move(bx.x+bx.w*.9,bx.y);await a.mouse.down();await a.mouse.move(bx.x+bx.w*.2,bx.y,{steps:8});await a.waitForTimeout(150);await a.mouse.up();await a.waitForTimeout(700);
 // the look is private and free: nobody else's card moves, the answer is not even in their page, nothing is counted
 assert.equal(Math.abs(await ang(a)),180);assert.equal(Math.abs(await ang(k)),0);assert.equal(await txt(k,'#ans'),'');assert.equal(await cnt(k),c1);await shot(a,'13back');
 await a.click('#reveal');await k.waitForTimeout(700);for(const p of[a,k])assert.equal(Math.abs(await ang(p)),180);assert.equal(await cnt(k),c1+1);assert(!await vis(k,'#acts'));await shot(a,'14revealed');await k.screenshot({path:'/tmp/15kid.png'});
 await a.mouse.click(bx.x+20,bx.y);await a.waitForTimeout(600);assert.equal(Math.abs(await ang(a)),0);await a.mouse.click(bx.x+bx.w-20,bx.y);await a.waitForTimeout(600);assert.equal(Math.abs(await ang(a)),180);
 await a.click('#undo');await k.waitForTimeout(700);assert.equal(Math.abs(await ang(k)),0);assert.equal(await txt(k,'#ans'),'');
 // marking without revealing, then undo puts the questioner back on the answer side
 await a.click('#wrong');await k.waitForSelector('#home:not([hidden])');await a.click('#undoHome');await k.waitForSelector('#card:not([hidden])');await a.waitForTimeout(300);assert.equal(Math.abs(await ang(a)),180);assert.equal(await txt(k,'#ans'),'');await a.click('#right');await k.waitForSelector('#home:not([hidden])');
 // several skips, then one tap to the wheel on every phone; nothing counted; one undo brings the card back
 {const c=await cnt(k);await a.evaluate(()=>scrollTo(0,0));await a.click('#wheel g[data-i="2"]');await a.waitForTimeout(400);for(let i=0;i<4;i++){await a.click('#skip');await a.waitForTimeout(300)}
 const s=await txt(a,'#q');await k.waitForFunction(q=>document.getElementById('q').textContent===q,s);assert(!await vis(k,'#toWheel'));await a.screenshot({path:'/tmp/16wheel.png'});await a.click('#toWheel');for(const p of[a,k])await p.waitForSelector('#home:not([hidden])');assert.equal(await cnt(k),c);
 await a.click('#undoHome');await k.waitForSelector('#card:not([hidden])');assert.equal(await txt(a,'#q'),s);await a.click('#toWheel');for(const p of[a,k])await p.waitForSelector('#home:not([hidden])')}
 // look, then skip: still not counted
 const c2=await cnt(k);await a.evaluate(()=>scrollTo(0,0));await a.click('#wheel g[data-i="0"]');await a.waitForTimeout(400);await a.click('#flip',{position:{x:40,y:60}});await a.waitForTimeout(500);await a.click('#skip');await a.waitForTimeout(500);assert.equal(Math.abs(await ang(a)),0);assert.equal(await cnt(k),c2);
 // taking over turns the first questioner's card back
 await a.click('#flip',{position:{x:40,y:60}});await a.waitForTimeout(500);await k.click('#take');await a.waitForTimeout(700);assert.equal(Math.abs(await ang(a)),0);assert.equal(await txt(a,'#ans'),'');await k.click('#undo');await k.waitForTimeout(300);await k.click('#undo');await a.waitForSelector('#home:not([hidden])');
 // history: a phone that saw questions alone brings them into the game it joins, and a new game keeps them all
 const solo=await phone();for(let i=0;i<6;i++){await solo.click(`#wheel g[data-i="${i}"]`);await turn(solo);await solo.click('#right')}
 const nA=+((await txt(a,'#count')).match(/^\d+/)||[0])[0];
 await solo.click('#joinBtn');await solo.fill('#code',code);await solo.click('#jf button');await a.waitForFunction(n=>parseInt(document.getElementById('count').textContent)===n,nA+6,{timeout:8000});
 // ending: asks first, reaches every phone (even mid-question), history stays, an old link cannot revive it
 {const b=await phone(),c=await phone();await b.click('#start');await b.fill('#me2','Ann');await b.press('#me2','Tab');await b.waitForTimeout(1800);const g=await txt(b,'#gc');await b.click('#done');
 await c.click('#joinBtn');await c.fill('#me1','Cy');await c.fill('#code',g);await c.click('#jf button');await c.waitForTimeout(2200);await b.screenshot({path:'/tmp/17end.png'});
 await b.click('#wheel g[data-i="1"]');await c.waitForSelector('#card:not([hidden])');await turn(b);await b.click('#right');await c.waitForSelector('#home:not([hidden])');const used=await cnt(c);assert(used>=1);
 await c.click('#wheel g[data-i="2"]');await b.waitForSelector('#card:not([hidden])');await b.click('#take');await b.waitForTimeout(300);await b.click('#toWheel');await b.waitForSelector('#home:not([hidden])');
 await b.click('#end');assert(await vis(b,'#dlg'));await b.screenshot({path:'/tmp/19ask.png'});await b.click('#dNo');await b.waitForTimeout(1200);assert(await vis(b,'#gameBtn')&&await vis(c,'#gameBtn'));await b.click('#end');await b.click('#dYes');for(const p of[b,c]){await p.waitForSelector('#stats:not([hidden])');await p.click('#stX');await p.waitForSelector('#pick:not([hidden])');assert(!await vis(p,'#end'));assert(!await vis(p,'#undoHome'));assert(await cnt(p)>=used)}
 assert(/Ann ended/.test(await txt(c,'#msg')));await c.screenshot({path:'/tmp/18ended.png'});
 await c.click('#joinBtn');await c.fill('#code',g);await c.click('#jf button');await c.waitForFunction(()=>/ended/.test(document.getElementById('msg').textContent),null,{timeout:6000});if(await vis(c,'#stX'))await c.click('#stX');
 await b.click('#start');await b.waitForTimeout(1800);assert(await vis(b,'#live')&&!await vis(b,'#wheel'));assert(await cnt(b)>=used);await b.close();await c.close()}
 await a.click('#gameBtn');await a.click('#leave');await a.waitForTimeout(900);await a.click('#start');await a.waitForTimeout(2500);assert.equal(parseInt(await txt(a,'#count')),nA+6);
 // years: 70 draws a category each Christmas on phones with NO memory must not repeat for five years
 const seenQ=new Map();
 for(let y=2026;y<2031;y++){const c=await b.newContext();const p=await c.newPage();await p.clock.setFixedTime(new Date(y,11,25,20));await p.route('**/fonts.g*/**',r=>r.abort());await p.goto('http://localhost:8000/');await p.waitForFunction(()=>/real board/.test(document.getElementById('msg').textContent));
  const qs=await p.evaluate(()=>{const o=[],$=i=>document.getElementById(i);for(let i=0;i<6;i++)for(let k=0;k<70;k++){document.querySelector(`#wheel g[data-i="${i}"]`).dispatchEvent(new MouseEvent('click',{bubbles:true}));o.push($('q').textContent);$('wrong').click()}return o});
  let rep=0;for(const q of qs){if(seenQ.has(q))rep++;seenQ.set(q,y)}console.log(y,'asked',qs.length,'repeats',rep);assert.equal(rep,0);await c.close()}
 const v=await phone('',320,568);await shot(v,'6small');const d=await phone('',720,800);await shot(d,'7wide');
 console.log('errors',errs);console.log('ALL PASS');process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)});
