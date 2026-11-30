const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const m of ['d','m']){const ctx=m==='m'?await b.newContext({...devices['iPhone 13']}):await b.newContext({viewport:{width:1440,height:900}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400)errs.push(r.status()+r.url())});
await p.goto('http://127.0.0.1:8798/index.html',{waitUntil:'load'});await p.waitForTimeout(3500);await p.screenshot({path:'qa/hv'+m+'0.png'});
await p.waitForTimeout(1500);await p.screenshot({path:'qa/hv'+m+'1.png'});console.log(m,errs);}
await b.close();})();
