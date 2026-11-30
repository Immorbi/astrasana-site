const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({deviceScaleFactor:2,viewport:{width:+process.argv[2]||1440,height:900}});
await p.goto('http://127.0.0.1:8798/index.html',{waitUntil:'load'});await p.waitForTimeout(1500);
console.log(JSON.stringify(await p.evaluate(()=>{const n=document.querySelector('header nav, .nav, header');const hdr=document.querySelector('header');
const els=[...hdr.querySelectorAll('a,button')].filter(e=>e.offsetParent).map(e=>{const r=e.getBoundingClientRect();return [e.textContent.trim().slice(0,12),Math.round(r.left),Math.round(r.right)]});
const r=hdr.getBoundingClientRect();const cs=getComputedStyle(hdr);return {hdr:[Math.round(r.left),Math.round(r.right),hdr.className],els}})));
await p.screenshot({path:'qa/nav'+(process.argv[2]||1440)+'.png',clip:{x:0,y:0,width:+process.argv[2]||1440,height:90}});await b.close();})();
