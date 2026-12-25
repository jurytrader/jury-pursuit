// a pie won: the same scene on every phone, the pie only shows once the piece is back, and nothing is left behind
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),ws=require('ws'),aedes=require('aedes')(),assert=require('assert');const {createWebSocketStream}=ws;
const hs=http.createServer();new ws.Server({server:hs}).on('connection',c=>aedes.handle(createWebSocketStream(c)));hs.listen(9711);
const T={html:'text/html',js:'text/javascript',json:'application/json',jpg:'image/jpeg',png:'image/png',webp:'image/webp',woff2:'font/woff2',mp3:'audio/mpeg'};
http.createServer((q,r)=>{const f=q.url.split(/[?#]/)[0].replace(/^\/$/,'/index.html');try{let b=require('./solo')(f,fs.readFileSync(__dirname+'/..'+f));if(f==='/index.html'){const n=String(b).replace("let seen='',","self.ev=s=>eval(s);let seen='',");assert(n.includes('self.ev='));b=n}r.setHeader('content-type',T[f.split('.').pop()]||'text/plain');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(8710);
const O=process.env.SHOTS||'/tmp',W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch(),errs=[];
 const phone=async h=>{const p=await(await b.newContext({viewport:{width:390,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1.5})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.route('**/relays.js',r=>r.fulfill({contentType:'text/javascript',body:"const RELAYS=['ws://localhost:9711'];"}));await p.goto('http://localhost:8710/');await p.waitForFunction(()=>!/Loading/.test(document.getElementById('msg').textContent));return p};
 const a=await phone(844),k=await phone(844),ev=(p,s)=>p.evaluate(s=>self.ev(s),s);
 await a.click('#start');await a.fill('#me2','Dad');await a.press('#me2','Tab');await W(1200);const code=await a.textContent('#gc');await k.click('#joinBtn');await k.fill('#me1','Kai');await k.fill('#code',code);await k.click('#jf button');await W(1900);await a.click('#gameBtn');
 const land=async(v,c)=>{await ev(a,`(()=>{const p=my();S.g.up=p;S.g.op??={id:rid(),w:p,l:playing(),rd:0};opSeen=S.g.op.id;S.g.pos[p]=${v};S.g.pth=[];S.g.land=${c};S.g.roll=null;S.g.cur=null;S.g.log=[{did:'move',cur:null,up:p,roll:null,land:-1,pos:0,r:''}];commit()})()`);await W(700);await k.click('#act');await k.waitForSelector('#card:not([hidden])');await k.click('#flip',{position:{x:300,y:60}});await W(500);await k.click('#right')};
 await ev(k,"opSeen='x'");await land(45,2);await W(400);assert.equal(await ev(k,'veiled(veil.k).size'),0,'not given away yet');
 await k.waitForFunction(()=>!document.getElementById('crown').hidden,null,{timeout:5000});const at0=Date.now();let i=0;for(const t of[650,1100,1900,2850,3700,5350]){await W(Math.max(0,t-(Date.now()-at0)));await k.screenshot({path:O+'/W'+i+++'.png'});if(i===3)assert(await ev(k,'!!veil&&busy()'))}
 assert(!await a.isHidden('#crown')||await ev(a,'!veil'),'the other phone sees it as well');
 for(const p of[a,k]){await p.waitForFunction(()=>document.getElementById('crown').hidden,null,{timeout:6000});assert.equal(await ev(p,"document.getElementById('pit').innerHTML+(scene||veil?'x':'')"),'');assert.equal(await ev(p,'pies(upNow()).size'),1);assert.match(await p.textContent('#ups'),/1 pie/)}
 await W(300);assert(await a.isEnabled('#act')&&await a.isVisible('#act'));assert.equal(await ev(a,"getComputedStyle([...document.querySelectorAll('#tk>g')].at(-1)).opacity"),'1');await a.screenshot({path:O+'/W6.png'});
 // the same pie again earns no second scene; undoing mid-scene clears it away
 await land(45,2);await W(3400);assert(await k.isHidden('#crown'));await land(38,1);await k.waitForFunction(()=>!document.getElementById('crown').hidden,null,{timeout:5000});await W(800);await k.click('#undoHome');await W(500);assert(await k.isHidden('#crown'));assert.equal(await ev(k,'scene||veil'),null);
 assert.deepEqual(errs,[]);console.log('PIE PASS');process.exit()
})().catch(e=>{console.log('FAIL',e);process.exit(1)});
