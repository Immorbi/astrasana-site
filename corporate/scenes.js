/* Two scroll scenes on the homepage.
   1. The giant line: "Cultivated to the Highest Standards." runs through the screen in one line while the greenhouse shows
      through the Astrasana signifier, sliding in from the left edge; inside it the line is white. The signifier grows over the screen with the
      first frame of the greenhouse video, so the next block continues from the same picture.
   2. Partners: the two halves of the Astrasana signifier come together into one mark while the three phrases of the title
      appear one after another; the ground runs from the deep violet of the globe block into the white of the logo wall.
   Without GSAP or with reduced motion the scenes stand still in their final state. */
(function(){
  var M=window.Motion, ok=M&&!M.reduce&&M.gsap&&M.ScrollTrigger, g=ok&&M.gsap;
  if(!ok) document.documentElement.classList.add('no-motion');

  /* ---------- 1. the giant line ---------- */
  var bl=document.querySelector('.bl');
  if(bl&&ok){
    var st=bl.querySelector('.bl-stage'), lines=[].slice.call(bl.querySelectorAll('.bl-line')), disc=bl.querySelector('.bl-disc'), p={x:0,c:0};
    /* the window is the Astrasana signifier (a CSS mask): size S, its point (AX,AY) placed at screen point (px,py) */
    var AR=53.6/60.1, AX=.727, AY=.616;
    function draw(){ var W=st.clientWidth, H=st.clientHeight, L=lines[0].scrollWidth;
      /* the line enters from the right and leaves to the left */
      var x=W-(W+L)*p.x; lines.forEach(function(l){ l.style.transform='translate3d('+x.toFixed(1)+'px,-50%,0)'; });
      /* the signifier: first it slides in from the left edge, then it grows around the middle until it covers the screen */
      var S0=Math.min(H*.9,W*.62), S1=Math.hypot(W,H)*5.2, S, px, py=H*.5+AY*S0*AR-S0*AR*.5;
      if(p.c<.5){ var a=p.c/.5, e=a*a*(3-2*a); S=S0; px=-S0*(1-AX)+(S0*.62)*e; }
      else { var q=(p.c-.5)/.5; S=S0*Math.exp(Math.log(S1/S0)*q*q); px=S0*.62-S0*(1-AX)+(W*.5-(S0*.62-S0*(1-AX)))*Math.min(1,q*1.3); py=py+(H*.5-py)*Math.min(1,q*1.3); }
      disc.style.setProperty('--rs',S.toFixed(1)+'px'); disc.style.setProperty('--rx',(px-AX*S).toFixed(1)+'px'); disc.style.setProperty('--ry',(py-AY*S*AR).toFixed(1)+'px');
      disc.classList.toggle('on',p.c>0); disc.classList.toggle('open',p.c>=.999); }
    draw(); addEventListener('resize',draw);
    g.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:bl,start:'top top',end:'+=260%',pin:true,scrub:1,anticipatePin:1,invalidateOnRefresh:true}})
      .to(p,{x:1,duration:1,ease:'none',onUpdate:draw},0)
      .to(p,{c:.5,duration:.35,ease:'power1.out',onUpdate:draw},.1)
      .to(p,{c:1,duration:.4,ease:'power2.in',onUpdate:draw},.68)
      .to({},{duration:.06});
  }

  /* ---------- 2. partners: the two halves of the signifier come together while the title appears phrase by phrase ---------- */
  var pa=document.querySelector('.pa-stage');
  if(pa&&ok){
    var parts=[].slice.call(pa.querySelectorAll('.pa-t span')), ha=pa.querySelector('.pm-a'), hb=pa.querySelector('.pm-b');
    g.set(parts,{autoAlpha:0,y:24});
    g.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:pa,start:'top top',end:'+=200%',pin:true,scrub:1,anticipatePin:1,invalidateOnRefresh:true}})
      .fromTo(ha,{x:function(){ return -innerWidth*.42; },rotation:-10,autoAlpha:0},{x:0,rotation:0,autoAlpha:1,duration:.85,ease:'power2.inOut'},0)
      .fromTo(hb,{x:function(){ return innerWidth*.42; },rotation:10,autoAlpha:0},{x:0,rotation:0,autoAlpha:1,duration:.85,ease:'power2.inOut'},0)
      .to(parts[0],{autoAlpha:1,y:0,duration:.18,ease:'power2.out'},.02)
      .to(parts[1],{autoAlpha:1,y:0,duration:.18,ease:'power2.out'},.34)
      .to(parts[2],{autoAlpha:1,y:0,duration:.18,ease:'power2.out'},.66)
      .to({},{duration:.25});
  }

  if(ok){ var ST=M.ScrollTrigger; ST.sort(function(a,b){ var x=a.pin||a.trigger, y=b.pin||b.trigger; if(!x||!y||x===y) return 0; return x.compareDocumentPosition(y)&4?-1:1; }); ST.refresh(); }
})();
