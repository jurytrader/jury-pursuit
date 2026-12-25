// Draws the board's shapes as height masks; relief.py turns them into the lighting laid over the printed colours. usage: node tools/relief.js && python3 tools/relief.py
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),N=1420,OUT=process.env.TMP||'/tmp';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:N,height:N}});
 await p.route('http://board.test/**',r=>{const f=path.join(__dirname,'..',new URL(r.request().url()).pathname.replace(/^\/$/,'/index.html'));fs.existsSync(f)?r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':undefined}):r.abort()});
 await p.goto('http://board.test/');const bg=await p.evaluate(()=>document.getElementById('bg').innerHTML);
 for(const m of['tiles','foil','icons']){
  await p.setContent(`<body style="margin:0;background:#000"><svg width="${N}" height="${N}" viewBox="-284 -284 568 568"><g id="bg">${bg}</g></svg>`);
  await p.evaluate(m=>{const g=document.getElementById('bg');g.querySelectorAll('image').forEach(e=>e.remove());g.querySelectorAll('*').forEach(e=>{if(e.closest('defs'))return;e.style.color='#fff';if(e.closest('.bgi'))e.style.strokeOpacity=e.style.fillOpacity=.3;const s=e.getAttribute('stroke')||'',foil=/foil/.test(s)||/foil/.test(e.closest('[stroke]')?.getAttribute('stroke')||'');
    const tile=e.closest('[data-s]'),icon=e.closest('g[transform]')&&!foil&&!tile&&!/foil/.test(e.closest('g[transform]').getAttribute('stroke')||'');
    if(m==='tiles'){if(tile){e.style.fill=tile.dataset.s==='0'?'#fff':'#fff';e.style.stroke='#000'}else if(!e.children.length)e.style.display='none'}
    else if(m==='foil'){if(!e.children.length){if(foil){e.style.stroke='#fff';e.style.fill='none'}else e.style.display='none'}e.style.opacity=1;e.setAttribute('opacity',1)}
    else if(!e.children.length){if(icon){if((e.closest('g[fill="none"]')))e.style.stroke='#fff';else e.style.fill='#fff'}else e.style.display='none'}})},m);
  await p.screenshot({path:`${OUT}/relief-${m}.png`})}
 process.exit()})()
