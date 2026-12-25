// tilt, dice, sand timer and the verdict on two phones, with animations on
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),ws=require('ws'),aedes=require('aedes')(),assert=require('assert');
const s=http.createServer();new ws.Server({server:s}).on('connection',c=>aedes.handle(ws.createWebSocketStream(c)));s.listen(9301);
const T={html:'text/html',js:'text/javascript',json:'application/json',jpg:'image/jpeg',png:'image/png',woff2:'font/woff2'},O=process.env.SHOTS||'/tmp';
const site=http.createServer((q,r)=>{const f=q.url.split(/[?#]/)[0].replace(/^\/$/,'/index.html');try{let b=fs.readFileSync(__dirname+'/..'+f);if(f==='/index.html')b=String(b).replace("let seen='',","self.ev=s=>eval(s);let seen='',");r.setHeader('content-type',T[f.split('.').pop()]||'text/plain');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(8300);
const all=[];
(async()=>{
 const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}),errs=[],W=ms=>new Promise(r=>setTimeout(r,ms));
 const phone=async(w,h)=>{const p=await(await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.route('**/relays.js',r=>r.fulfill({contentType:'text/javascript',body:"const RELAYS=['ws://localhost:9301'];"}));
  p.setDefaultTimeout(9000);all.push(p);await p.goto('http://localhost:8300/');await p.waitForFunction(()=>!/Loading/.test(document.getElementById('msg').textContent));return p};
 const vis=(p,q)=>p.isVisible(q),txt=(p,q)=>p.textContent(q),G=p=>p.evaluate(()=>JSON.parse(localStorage['jury-pursuit-4']).g),shot=(p,n)=>p.screenshot({path:O+'/L'+n+'.png'});
 const a=await phone(390,844),k=await phone(360,640);await shot(a,'0home');
 await a.click('#start');await a.fill('#me2','Dad');await a.press('#me2','Tab');await W(1500);const code=await txt(a,'#gc');await shot(a,'0panel');await a.click('#done');
 await k.click('#joinBtn');await k.fill('#me1','Kai');await k.fill('#code',code);await k.click('#jf button');await W(1900);await shot(a,'1board');await shot(k,'1small');
 // two fingers: up lays the board back, down stands it up; one finger does nothing
 const c=await a.context().newCDPSession(a),tilt=()=>a.evaluate(()=>+getComputedStyle(document.getElementById('ring')).getPropertyValue('--t').replace('deg',''));
 const drag=async(n,dy)=>{await W(400);const r=await a.locator('#ring').boundingBox();const pt=y=>[...Array(n).keys()].map(i=>({x:120+i*110,y,id:i})),y=r.y+r.height/2;await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:pt(y)});for(let i=1;i<=6;i++)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:pt(y+dy*i/6)});await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await W(80)};
 const t0=await tilt();await drag(1,-60);assert.equal(await tilt(),t0);await drag(2,-90);const t1=await tilt();assert(t1>t0+20,`${t0} ${t1}`);await shot(a,'2low');await drag(2,300);assert.equal(await tilt(),0);await shot(a,'2flat');await drag(2,-150);const mid=await tilt();
 // pinch zooms about the fingers, one finger then moves the board, the button goes in on the piece and back out
 {await W(300);const z=()=>a.evaluate(()=>+getComputedStyle(document.getElementById('ring')).getPropertyValue('--z')),px=()=>a.evaluate(()=>parseFloat(getComputedStyle(document.getElementById('ring')).getPropertyValue('--px'))),b=await a.locator('#ring').boundingBox(),y=b.y+b.height/2,pts=(d,x=195)=>[{x:x-d,y,id:0},{x:x+d,y,id:1}],ev=(type,touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints});
  await ev('touchStart',pts(30));for(let i=1;i<=8;i++)await ev('touchMove',pts(30+i*6));await ev('touchEnd',[]);assert(Math.abs(await z()-2.6)<.1,'zoom '+await z());assert.equal(await tilt(),mid);await shot(a,'2zoom');
  const p0=await px();await ev('touchStart',[{x:200,y,id:0}]);for(let i=1;i<=5;i++)await ev('touchMove',[{x:200+i*12,y,id:0}]);await ev('touchEnd',[]);assert(Math.abs(await px()-p0-60)<2);
  await a.click('#zm');for(let i=0;i<5;i++){assert(await a.evaluate(()=>{const e=document.getElementById('act'),r=e.getBoundingClientRect();return [.1,.5,.9].every(f=>{const y=r.y+r.height/2;return y>innerHeight||e.contains(document.elementFromPoint(r.x+r.width*f,y))})}),'board over the button while zooming');await W(50)}await W(250);assert.equal(await z(),1);await a.click('#zm');await W(400);assert.equal(await z(),2.2);await shot(a,'2piece');const q=await a.evaluate(()=>{const p=document.getElementById('tk').lastChild.getBoundingClientRect(),r=document.getElementById('ring').getBoundingClientRect();return Math.hypot(p.x+p.width/2-r.x-r.width/2,p.y+p.height/2-r.y-r.height/2)});assert(q<40,'piece off centre '+q)}
 // sand timer on for everyone
 await a.click('#gameBtn');await a.click('#tm button:nth-child(2)');await W(300);assert.equal((await G(k)).tm,30);await a.click('#done');
 let asks=0,wrongs=0;
 for(let n=0;n<14&&wrongs<3;n++){
  const p=await vis(a,'#act')?a:k,o=p===a?k:a;await p.click('#act');
  if(n===0){for(const t of[150,350,500,600,900]){await W(t);await shot(p,'3dice'+t)}}
  await p.waitForFunction(()=>document.querySelectorAll('#tg g').length>0,null,{timeout:5000});if(n===0)await shot(p,'4choose');
  // tap every kind of place, tilted: aim at the middle of a glowing space as drawn
  const l=p.locator('#tg g'),i=n%await l.count(),box=await l.nth(i).boundingBox(),v=+await l.nth(i).getAttribute('data-v');await W(700);await p.mouse.click(box.x+box.width/2,box.y+box.height/2);await W(1500);
  let g=await G(p);assert.equal(Object.values(g.pos).includes(v)||v===0,true,'went where tapped '+v);if(g.land<0)continue;
  if(g.land===6)await o.click('#cats button');else await o.click('#act');await o.waitForSelector('#card:not([hidden])');await W(500);
  if(!asks++){assert(await vis(o,'#tmr')&&!await vis(p,'#tmr'));await shot(o,'5q');await o.click('#tmr');await W(1400);assert(await vis(p,'#tmr'));const f=x=>txt(x,'#tmr span');assert(/2[789] s/.test(await f(p)),await f(p));await shot(p,'5timer')}
  await o.click('#flip',{position:{x:200,y:50}});await o.waitForSelector('#right',{state:'visible'});await W(600);if(asks===1)await shot(o,'6back');
  assert.equal((await txt(p,'#ans')),'','answer hidden until marked');const A=await txt(o,'#ans'),ok=asks===2;if(!ok)wrongs++;await o.click(ok?'#right':'#wrong');
  for(const x of[a,k]){await x.waitForSelector('#res:not([hidden])');assert.equal(await txt(x,'#ra'),A);assert.equal(await txt(x,'#stamp'),ok?'Right!':'Wrong!')}
  assert.equal(await txt(a,'#jab'),await txt(k,'#jab'));assert(await vis(o,'#rundo')&&!await vis(p,'#rundo'));
  await W(1900);await shot(p,'7verdict'+asks+(ok?'ok':''));
  if(asks===1){await o.click('#rundo');await W(500);for(const x of[a,k])assert(!await vis(x,'#res'));assert(await vis(o,'#card'));await o.waitForSelector('#wrong',{state:'visible'});await o.click('#wrong');await W(400)}
  for(const x of[a,k]){await x.click('#rgo');assert(!await vis(x,'#res'))}await W(300);
 }

 // every heckle prop shows up on screen, and the longest question and answer still fit on a small phone
 for(const [w,n] of[[0,'tomato'],[1,'cap'],[2,'teeth']]){await k.evaluate(w=>self.ev(`(w=>{const big=C.flatMap(c=>[...D[c.id].values()]).filter(x=>!GRIM.test(x.slice(0,2).join(' '))).sort((a,b)=>(b[0]+b[1]).length-(a[0]+a[1]).length)[0],i=C.findIndex(c=>[...D[c.id].values()].includes(big)),j=[...D[C[i].id]].find(e=>e[1]===big)[0];S.g.fx={id:rid(),i,j,ok:false,who:'',k:w*45+JABS.reduce((m,x,i)=>x.length>JABS[m].length?i:m,0)};verdict()})(${w})`),w);await W(1950);
  const R=await k.evaluate(()=>{const q=e=>e.getBoundingClientRect(),c=q(document.getElementById('rc')),b=q(document.getElementById('rgo')),p=[...document.querySelectorAll('#prop svg')].map(q);return{c:c.top,b:b.bottom,p:p.map(r=>r.right>10&&r.left<350&&r.bottom>10&&r.top<630)}});await shot(k,'9'+n);assert(R.p.length&&R.p.every(Boolean),n+JSON.stringify(R));assert(R.c>=0&&R.b<=640,JSON.stringify(R));await k.click('#rgo')}
 // each sound renders, is loud enough to hear and does not clip
 const pk=await k.evaluate(()=>self.ev(`(async()=>{const o={},keep=ac;for(const n in SND){ac=new OfflineAudioContext(1,44100*3,44100);hiss=null;SND[n](.01,5);const d=(await ac.startRendering()).getChannelData(0);o[n]=+d.reduce((m,x)=>Math.max(m,Math.abs(x)),0).toFixed(2)}ac=keep;hiss=null;return o})()`));console.log(pk);assert(Object.values(pk).every(v=>v>.05&&v<1),'sound levels');
 assert(wrongs>=3);assert.equal(await tilt(),mid);await a.click('#gameRow button');await W(300);await a.screenshot({path:O+'/L8stats.png',fullPage:true});
 assert.deepEqual(errs,[]);console.log('LOOK PASS');await b.close();process.exit(0);
})().catch(async e=>{console.error('FAIL',e);let i=0;for(const p of all)await p.screenshot({path:O+'/fail'+i+++'.png'}).catch(()=>{});process.exit(1)});
