const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--autoplay-policy=no-user-gesture-required']});
const mode=process.argv[2]||'d';
const ctx=mode==='m'?await b.newContext({...devices['iPhone 13']}):await b.newContext({viewport:{width:1440,height:900}});
const p=await ctx.newPage();const errs=[],bad=[];
p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.type()+' '+m.text())});
p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url())});p.on('requestfailed',r=>bad.push('FAIL '+r.url()+' '+(r.failure()||{}).errorText));
await p.goto('http://127.0.0.1:8798/index.html',{waitUntil:'load'});await p.waitForTimeout(3000);
const H=await p.evaluate(()=>document.documentElement.scrollHeight), vh=await p.evaluate(()=>innerHeight);
console.log('height',H,'vh',vh);
const pins=await p.evaluate(()=>Motion.ScrollTrigger.getAll().filter(t=>t.pin).map(t=>[(t.pin.className||'').toString().slice(0,30),Math.round(t.start),Math.round(t.end)]));console.log('pins',JSON.stringify(pins));
// smooth scroll incrementally, measure long frames
let i=0;const step=Math.round(vh*0.5);
for(let y=0;y<=H;y+=step){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(350);
 if((y/step)%(mode==='m'?4:3)===0){await p.waitForTimeout(500);await p.screenshot({path:'qa/'+mode+String(i++).padStart(3,'0')+'.png'});}}
// check blank images/videos
const media=await p.evaluate(()=>[...document.querySelectorAll('img,video')].map(e=>({s:(e.currentSrc||e.src||'').split('/').pop(),ok:e.tagName==='IMG'?e.naturalWidth>0:e.readyState,loading:e.loading||''})).filter(m=>!m.ok));
console.log('media not ready',JSON.stringify(media));
console.log('errors',JSON.stringify([...new Set(errs)].slice(0,30),null,1));console.log('bad',JSON.stringify([...new Set(bad)],null,1));
await b.close();})();
