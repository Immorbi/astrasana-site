const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader']});const p=await b.newPage({viewport:{width:1440,height:900}});
await p.goto('http://127.0.0.1:8798/index.html',{waitUntil:'load'});await p.waitForTimeout(2500);
const ys=process.argv[3].split(',').map(Number);
for(const y of ys){ // approach gradually like a user
 const cur=await p.evaluate(()=>scrollY);const n=8;for(let k=1;k<=n;k++){await p.evaluate(v=>scrollTo(0,v),cur+(y-cur)*k/n);await p.waitForTimeout(60);}
 await p.waitForTimeout(1200);await p.screenshot({path:'qa/'+process.argv[2]+y+'.png'});}
await b.close();})();
