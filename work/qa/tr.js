const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader']});const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8798/index.html',{waitUntil:'load'});await p.waitForTimeout(3000);
const pins=await p.evaluate(()=>Motion.ScrollTrigger.getAll().filter(t=>t.pin).map(t=>[(t.pin.className||'').toString().slice(0,12),Math.round(t.start),Math.round(t.end)]));console.log(JSON.stringify(pins));
const P=Object.fromEntries(pins.map(x=>[x[0].split(' ')[0],x]));
const ys=[200,450,700,950,1300, P.phx[2]+300,P.phx[2]+600, P.gr[2]+300,P.gr[2]+600,P.gr[2]+850, P['pa-stage'][1]-500];
let i=0;for(const y of ys){const cur=await p.evaluate(()=>scrollY);for(let k=1;k<=6;k++){await p.evaluate(v=>scrollTo(0,v),cur+(y-cur)*k/6);await p.waitForTimeout(50);}
 await p.waitForTimeout(1100);await p.screenshot({path:'qa/tr'+String(i++).padStart(2,'0')+'.png'});}
await p.mouse.move(900,500);await p.waitForTimeout(300);await p.mouse.move(950,520);await p.waitForTimeout(700);await p.screenshot({path:'qa/tr99.png'});
console.log(errs);await b.close();})();
