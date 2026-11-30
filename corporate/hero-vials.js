/* First screen: a few of the client's violet droppers (rendered in Blender from their model, one full turn in a sprite
   sheet) float in the free white around the conveyor and turn slowly, each at its own pace, size and depth. They bob a
   little and leave faster than the page when scrolling, so they read as nearer than the conveyor. Only drawn while the
   first screen is in view; with reduced motion they stand still. */
(function(){
  var stage=document.querySelector('.hero-conv .stage'); if(!stage) return;
  var SRC='corporate/img/hero-vial-sprite.webp?v=hv1', COLS=9, N=45, FW=280, FH=420;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* x, bottom (parts of the screen), height (part of the screen height), turn speed (turns a second, negative = the other
     way), start frame, depth (more = nearer: bigger parallax, softer), only on wide screens */
  var V=[
    {x:.035,b:-.06,h:.36,s:.12,f:0, d:1, wide:0},
    {x:.80, b:.01, h:.29,s:-.09,f:17,d:.8,wide:0},
    {x:.33, b:-.10,h:.19,s:.15,f:31,d:.45,wide:1},
    {x:.60, b:-.13,h:.23,s:-.11,f:9,d:.6,wide:1}
  ];
  var box=document.createElement('div'); box.className='hvials'; box.setAttribute('aria-hidden','true'); stage.appendChild(box);
  var cv=V.map(function(v){ var c=document.createElement('canvas'); c.className='hvial'+(v.wide?' hvial-w':''); box.appendChild(c); return {v:v,c:c,x:c.getContext('2d')}; });
  var img=new Image(), ready=false, on=true, raf=0, t0=performance.now(), sy=0;
  img.decoding='async'; img.onload=function(){ ready=true; size(); draw(); if(!reduce) loop(); }; img.src=SRC;
  function size(){ var H=stage.clientHeight||innerHeight, W=stage.clientWidth||innerWidth, dpr=Math.min(2,devicePixelRatio||1);
    cv.forEach(function(o){ var v=o.v, h=Math.max(110,H*v.h*(W<760?.75:1)), w=h*FW/FH;
      o.c.style.width=w+'px'; o.c.style.height=h+'px'; o.c.style.left=(W*v.x-(W<760&&v.x>.5?w*.35:0))+'px'; o.c.style.bottom=(H*v.b)+'px';
      o.c.width=Math.round(w*dpr); o.c.height=Math.round(h*dpr); }); }
  function draw(){ if(!ready) return; var t=(performance.now()-t0)/1000;
    cv.forEach(function(o,i){ var v=o.v, c=o.c, ph=reduce?v.f:v.f+t*v.s*N, a=((Math.floor(ph)%N)+N)%N, b=(a+1)%N, k=ph-Math.floor(ph);
      /* between two frames of the turn the next one is blended in, so the slow turn stays smooth */
      o.x.clearRect(0,0,c.width,c.height); o.x.globalAlpha=1; o.x.drawImage(img,(a%COLS)*FW,Math.floor(a/COLS)*FH,FW,FH,0,0,c.width,c.height);
      if(k>.02){ o.x.globalAlpha=k; o.x.drawImage(img,(b%COLS)*FW,Math.floor(b/COLS)*FH,FW,FH,0,0,c.width,c.height); o.x.globalAlpha=1; }
      var bob=reduce?0:Math.sin(t*.9+i*1.7)*6*v.d;
      c.style.transform='translate3d(0,'+(bob-sy*.35*v.d).toFixed(1)+'px,0)'; }); }
  function loop(){ raf=0; if(!on) return; draw(); raf=requestAnimationFrame(loop); }
  if('IntersectionObserver' in window) new IntersectionObserver(function(e){ on=e[0].isIntersecting; if(on&&!raf&&ready&&!reduce) loop(); }).observe(stage);
  addEventListener('scroll',function(){ sy=Math.min(innerHeight*1.5,scrollY); if(reduce) draw(); },{passive:true});
  addEventListener('resize',function(){ size(); draw(); });
})();
