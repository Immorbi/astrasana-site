/* Two scroll scenes on the homepage.
   1. The giant line: "Cultivated to the Highest Standards." runs through the screen in one line while the greenhouse shows
      through the Astrasana signifier, sliding in from the left edge; inside it the line is white. The signifier grows over the screen with the
      first frame of the greenhouse video, so the next block continues from the same picture.
   2. Partners: the partner table comes together from both sides while the three phrases of the title appear one after
      another; the ground runs from the deep violet of the globe block into the white of the logo wall.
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
      /* the sheen on the glass letters runs the other way, so it sweeps across the words as they pass */
      lines[0].style.setProperty('--sx',(-20+140*(1-p.x)).toFixed(1)+'%');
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

  /* ---------- 2. partners: the partner table comes together from both sides while the title appears phrase by phrase ---------- */
  var pa=document.querySelector('.pa-stage');
  if(pa&&ok){
    var parts=[].slice.call(pa.querySelectorAll('.pa-t span')), wall=pa.querySelector('.logos'), lc=wall?[].slice.call(wall.querySelectorAll('li')):[];
    /* which side of the middle a tile sits on, and how far out */
    var side=function(li){ var W=wall.clientWidth, c=li.offsetLeft+li.offsetWidth/2-W/2; return Math.abs(c)<li.offsetWidth*.5?0:(c<0?-1:1); };
    var far=function(li){ return Math.abs(li.offsetLeft+li.offsetWidth/2-wall.clientWidth/2)/(wall.clientWidth/2); };
    g.set(parts,{autoAlpha:0,y:24});
    var tl=g.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:pa,start:'top top',end:'+=220%',pin:true,scrub:1,anticipatePin:1,invalidateOnRefresh:true}});
    if(lc.length) tl.fromTo(lc,{x:function(i,li){ return side(li)*innerWidth*(.3+.25*far(li)); },y:function(i,li){ return side(li)?0:innerHeight*.35; },
        rotation:function(i,li){ return side(li)*8; },autoAlpha:0},
      {x:0,y:0,rotation:0,autoAlpha:1,duration:.7,ease:'power2.inOut',stagger:{each:.012,from:'center'}},0);
    tl.to(parts[0],{autoAlpha:1,y:0,duration:.18,ease:'power2.out'},.02)
      .to(parts[1],{autoAlpha:1,y:0,duration:.18,ease:'power2.out'},.34)
      .to(parts[2],{autoAlpha:1,y:0,duration:.18,ease:'power2.out'},.66)
      .to({},{duration:.25});
  }

  if(ok){ var ST=M.ScrollTrigger; ST.sort(function(a,b){ var x=a.pin||a.trigger, y=b.pin||b.trigger; if(!x||!y||x===y) return 0; return x.compareDocumentPosition(y)&4?-1:1; }); ST.refresh(); }
})();
