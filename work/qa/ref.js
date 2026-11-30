const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});
const url=process.argv[2],tag=process.argv[3];
try{await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});}catch(e){console.log('goto',e.message)}
await p.waitForTimeout(5000);
const H=await p.evaluate(()=>document.documentElement.scrollHeight);console.log(tag,'H',H);
let i=0;for(let y=0;y<Math.min(H,16000);y+=450){await p.mouse.wheel(0,450);await p.waitForTimeout(700);if(i%2==0)await p.screenshot({path:'ref/'+tag+String(i).padStart(3,'0')+'.png'});i++;}
const libs=await p.evaluate(()=>({gsap:!!window.gsap,st:!!window.ScrollTrigger,lenis:!!(window.lenis||window.Lenis),scripts:[...document.scripts].map(s=>s.src).filter(Boolean).map(s=>s.split('/').pop()).slice(0,40)}));console.log(JSON.stringify(libs));
await b.close();})();
