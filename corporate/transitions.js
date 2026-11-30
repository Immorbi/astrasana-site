/* Ways from one block of the first page to the next.
   1. Into the pharmacies: the pharmacy shows first through a small Astrasana mark on the white, which grows from a point
      inside its stroke until the picture fills the screen (the "through the logo" way).
   2. Out of a full-screen picture (the pharmacy, the greenhouse): as it leaves, the picture draws in to a card with round
      corners, the way the next block takes over.
   Without GSAP or with reduced motion nothing of this runs. */
(function(){
  var M=window.Motion; if(!M||M.reduce||!M.gsap||!M.ScrollTrigger) return;
  var ST=M.ScrollTrigger;
  var MASK="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0.3 60.1 53.6'%3E%3Cpath fill='%23000' d='M24.6246547049,2.1654466524v-.0102515271l16.3843455194,50.4340472776c.2497806841.7688711653.9662579015,1.2894485424,1.7746843107,1.2894485424h17.3125688052L43.1202615712,1.6452826763c-.2498490198-.7687601428-.9662715382-1.2892305486-1.7746134769-1.2892305486h-17.3040489905l-.0027007632.0026443825c-6.2525772078.0734692772-13.1423197992,3.2953572995-17.7525169439,8.2942581783C2.9375492265,12.2845581466-.8431285209,18.616584689.1662197467,28.153922023c1.7248194265,16.2948022491,14.9531765135,25.7247689223,36.4587445338,25.7247689223l-4.698554306-14.6432103724c-.2223658052-.6930108824-1.0902448008-.9207560476-1.6142431129-.4156457594-4.6424278077,4.4750870252-15.5774840556,9.5284805268-21.8686933143,3.7097181651-3.6747453012-3.8165580921-5.9181211377-8.7095265246-6.5370570835-14.5601584425-.941004754-8.8863653662,2.5620274691-14.7639075427,5.666531578-18.1306798853,4.4320768621-4.8071118935,11.1297412028-7.7979949109,17.0517066631-7.6732679984Z'/%3E%3C/svg%3E\")";
  /* ---- 1. into the pharmacy, through the Astrasana mark, with ScrollExpand's feel (React Bits): the pharmacy shows
     through a small mark on the deep violet that grows from a point inside its stroke until the picture fills the
     screen; the mark follows the scroll softly (the component's smoothing, 0.1), and the film inside eases back from a
     zoom (1.35 to 1) as it opens ---- */
  var phx=document.querySelector('.phx'), ps=phx&&phx.querySelector('.phx-stage'), pv=ps&&ps.querySelector('.phx-v');
  if(ps){ var AR=53.6/60.1, AX=.727, AY=.616, ZM=1.35, pc=0, pt=0, praf=0;
    phx.classList.add('phx-rev');
    var set=function(q){ var W=ps.clientWidth, H=ps.clientHeight, z=q*q*(3-2*q);
      if(pv) pv.style.transform=q>=1?'':'scale('+(ZM+(1-ZM)*z).toFixed(4)+')';
      if(q>=1){ ps.style.webkitMaskImage=ps.style.maskImage='none'; phx.classList.remove('phx-rev'); return; }
      phx.classList.add('phx-rev');
      var S0=Math.min(H*.42/AR,W*.42), S1=Math.hypot(W,H)*6, e=q*q*(3-2*q), S=S0*Math.exp(Math.log(S1/S0)*Math.pow(e,1.35)),
          m=Math.min(1,q*1.6), mm=m*m*(3-2*m),
          x=(W-S)/2+((W/2-AX*S)-(W-S)/2)*mm, y=(H-S*AR)/2+((H/2-AY*S*AR)-(H-S*AR)/2)*mm;
      ps.style.webkitMaskImage=ps.style.maskImage=MASK;
      ps.style.webkitMaskSize=ps.style.maskSize=S.toFixed(1)+'px '+(S*AR).toFixed(1)+'px';
      ps.style.webkitMaskPosition=ps.style.maskPosition=x.toFixed(1)+'px '+y.toFixed(1)+'px'; };
    var ptick=function(){ pc+=(pt-pc)*(1-Math.exp(-1/(60*.1))); if(Math.abs(pt-pc)<.0004) pc=pt; set(pc); praf=pc!==pt?requestAnimationFrame(ptick):0; };
    set(0);
    ST.create({trigger:phx,start:'top 85%',end:function(){ return '+='+Math.round(innerHeight*2); },invalidateOnRefresh:true,
      onUpdate:function(s){ pt=s.progress; if(!praf) praf=requestAnimationFrame(ptick); }, onRefresh:function(s){ pt=pc=s.progress; set(pc); }});
  }
  /* ---- 2. a full-screen picture draws in to a card as it leaves ---- */
  function card(out,next,bg){ if(!out||!next) return; var sp=out.parentNode&&out.parentNode.classList.contains('pin-spacer')?out.parentNode:null;
    if(sp&&bg) sp.style.background=bg;
    ST.create({trigger:next,start:'top bottom',end:'top 15%',scrub:true,invalidateOnRefresh:true,onUpdate:function(s){ var k=s.progress, e=1-Math.pow(1-k,2);
      out.style.clipPath=k>0?'inset(0 '+(e*4).toFixed(2)+'vw '+(e*10).toFixed(2)+'vh '+(e*4).toFixed(2)+'vw round '+(18+22*Math.min(1,k*3)).toFixed(1)+'px)':'';
      out.style.filter=k>0?'brightness('+(1-.25*e).toFixed(3)+')':''; }});
  }
  /* ---- 3. the roots come out of the deep violet: a fade over the top edge of the plant scene while it comes up ---- */
  var gr=document.querySelector('.gr');
  if(gr){ var tf=document.createElement('i'); tf.className='gr-topfade'; tf.setAttribute('aria-hidden','true'); gr.appendChild(tf);
    /* full while the scene comes up, so no root tip shows cut; it clears over the first stretch of the pinned scene */
    tf.style.opacity=1;
    ST.create({trigger:gr,start:'top top',end:function(){ return '+='+Math.round(innerHeight*.9); },scrub:true,invalidateOnRefresh:true,onUpdate:function(s){ var k=s.progress; tf.style.opacity=(1-k*k*(3-2*k)).toFixed(3); }}); }

  /* ---- 4. the giant line: the Astrasana mark in outline behind it, drawn by the scroll, growing and turning a little ---- */
  var bl=document.querySelector('.bl'), bst=bl&&bl.querySelector('.bl-stage');
  if(bst){ var NS='http://www.w3.org/2000/svg', svg=document.createElementNS(NS,'svg'); svg.setAttribute('class','bl-mark'); svg.setAttribute('viewBox','0 0.3 60.1 53.6'); svg.setAttribute('aria-hidden','true');
    ["M24.6246547049,2.1654466524v-.0102515271l16.3843455194,50.4340472776c.2497806841.7688711653.9662579015,1.2894485424,1.7746843107,1.2894485424h17.3125688052L43.1202615712,1.6452826763c-.2498490198-.7687601428-.9662715382-1.2892305486-1.7746134769-1.2892305486h-17.3040489905l-.0027007632.0026443825c-6.2525772078.0734692772-13.1423197992,3.2953572995-17.7525169439,8.2942581783C2.9375492265,12.2845581466-.8431285209,18.616584689.1662197467,28.153922023c1.7248194265,16.2948022491,14.9531765135,25.7247689223,36.4587445338,25.7247689223l-4.698554306-14.6432103724c-.2223658052-.6930108824-1.0902448008-.9207560476-1.6142431129-.4156457594-4.6424278077,4.4750870252-15.5774840556,9.5284805268-21.8686933143,3.7097181651-3.6747453012-3.8165580921-5.9181211377-8.7095265246-6.5370570835-14.5601584425-.941004754-8.8863653662,2.5620274691-14.7639075427,5.666531578-18.1306798853,4.4320768621-4.8071118935,11.1297412028-7.7979949109,17.0517066631-7.6732679984Z"].forEach(function(d){ var p=document.createElementNS(NS,'path'); p.setAttribute('d',d); p.setAttribute('pathLength','1'); svg.appendChild(p); });
    bst.insertBefore(svg,bst.firstChild); var paths=[].slice.call(svg.querySelectorAll('path'));
    var markAt=function(k){ var draw=Math.max(0,Math.min(1,(k-.04)/.56)), e=draw*draw*(3-2*draw);
      paths.forEach(function(p){ p.style.strokeDashoffset=(1-e).toFixed(4); });
      svg.style.transform='translate(-50%,-50%) scale('+(.82+.38*k).toFixed(4)+') rotate('+(-6+12*k).toFixed(2)+'deg)';
      svg.style.opacity=(Math.min(1,k/.04)*(1-Math.max(0,(k-.9)/.1))).toFixed(3); };
    markAt(0);
    /* drawn from nothing while the block is pinned: the stroke starts as the line comes in and closes about halfway */
    ST.create({trigger:bl,start:'top top',end:function(){ return '+='+Math.round(innerHeight*2.6); },scrub:.4,invalidateOnRefresh:true,onUpdate:function(s){ markAt(s.progress); }}); }

  /* ---- 5. ScrollExpand (React Bits), for some blocks: the block comes in as a small round-cornered card in the middle and
     opens to the full screen as it scrolls up, its content easing back from a zoom; the same formulas as the component
     (clip inset from startWidth x startHeight %, radius to 0, media zoom to 1), with its smoothing ---- */
  function expandIn(el,inner,o){ if(!el) return; o=o||{}; var sw=o.startWidth||42, sh=o.startHeight||58, sr=o.startRadius!=null?o.startRadius:24, zoom=o.mediaZoom||1.12;
    var cur=0, tgt=0, raf=0, sm=function(a,b,x){ var t=Math.max(0,Math.min(1,(x-a)/(b-a||1e-6))); return t*t*(3-2*t); };
    function apply(p){ var e=sm(0,1,p), w=sw+(100-sw)*e, h=sh+(100-sh)*e, ix=Math.max(0,(100-w)/2), iy=Math.max(0,(100-h)/2), r=sr*(1-Math.pow(e,4));
      el.style.clipPath=e>=1?'':'inset('+iy.toFixed(2)+'% '+ix.toFixed(2)+'% '+iy.toFixed(2)+'% '+ix.toFixed(2)+'% round '+r.toFixed(1)+'px)';
      if(inner){ inner.style.transform=e>=1?'':'scale('+(zoom+(1-zoom)*e).toFixed(4)+')'; inner.style.transformOrigin='50% 30%'; } }
    function tick(){ var k=1-Math.exp(-1/(60*.1)); cur+=(tgt-cur)*k; if(Math.abs(tgt-cur)<.0004) cur=tgt; apply(cur); raf=cur!==tgt?requestAnimationFrame(tick):0; }
    apply(0);
    ST.create({trigger:el,start:'top bottom',end:function(){ return '+='+Math.round(innerHeight*(o.distance||.9)); },invalidateOnRefresh:true,
      onUpdate:function(s){ tgt=s.progress; if(!raf) raf=requestAnimationFrame(tick); },onRefresh:function(s){ tgt=cur=s.progress; apply(cur); }}); }
  /* the globe opens About Us on a click (a drag still turns it: only a click with almost no movement counts) */
  var gl0=document.querySelector('#about .globe'); if(gl0){ var dx0=0,dy0=0; gl0.addEventListener('pointerdown',function(e){ dx0=e.clientX; dy0=e.clientY; },true);
    gl0.addEventListener('click',function(e){ if(Math.hypot(e.clientX-dx0,e.clientY-dy0)<6){ var a=document.querySelector('#about a.btn3d'); location.href=a?a.getAttribute('href'):'about-us/'; } }); }
  /* wait for the page's own pins, so the trigger positions count them */
  function go(){ card(phx,document.querySelector('.bl'),'#fff');
    card(document.querySelector('.gr'),document.querySelector('#about'),'#100423');
    /* the Four Countries block opens from a card: its content is framed and the frame opens over the block's own deeper
       ground, so no white of the page shows round the card */
    var ab=document.querySelector('#about');
    if(ab&&!ab.querySelector('.se-frame')){ var fr=document.createElement('div'); fr.className='se-frame'; while(ab.firstChild) fr.appendChild(ab.firstChild); ab.appendChild(fr); ab.classList.add('has-se');
      expandIn(fr,fr.querySelector('.grid'),{startWidth:52,startHeight:46,startRadius:28,mediaZoom:1.1,distance:.95}); }
    ST.refresh(); }
  if(document.readyState==='complete') setTimeout(go,60); else addEventListener('load',function(){ setTimeout(go,60); });
})();
