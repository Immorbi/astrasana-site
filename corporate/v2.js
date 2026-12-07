/* V2 motion: the scroll language of the reference site (polpharmabiologics.com), on our own layout.
   One easing for everything ("osmo": quick start, long soft landing), headlines that rise line by line from a mask,
   statements whose words fill with colour as they are read, photographs that settle from a slight zoom,
   rules that draw themselves, the product band that opens to the full width, cards that arrive in turn
   and a plain footer. Lenis smooth scrolling is on (html[data-lenis]).
   Built on corporate/motion.js. With reduced motion, or if GSAP is missing, nothing here runs and the page
   behaves like V1 (its CSS reveals stay in place). */
(function(){
  var M=window.Motion; if(!M||M.reduce) return;
  var g=M.gsap, ST=M.ScrollTrigger, Split=M.SplitText;
  M.CustomEase.create('osmo','0.625, 0.05, 0, 1');
  g.defaults({ease:'osmo',duration:.6});
  var $=function(s,r){ return [].slice.call((r||document).querySelectorAll(s)); };
  /* elements driven here leave the CSS reveal, so the two never animate the same thing */
  function own(el){ el.classList.remove('up'); el.style.opacity=''; el.style.transform=''; }
  document.documentElement.classList.add('gs');
  /* word pairs bound with a no-break space (short words, numbers) stay together once SplitText owns the text */
  function keep(el){ var tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT), nodes=[]; while(tw.nextNode()) if(tw.currentNode.nodeValue.indexOf(' ')>-1) nodes.push(tw.currentNode);
    nodes.forEach(function(n){ var frag=document.createDocumentFragment(); n.nodeValue.split(/( +)/).forEach(function(t){ if(!t) return;
      if(t.indexOf(' ')>-1){ var s=document.createElement('span'); s.style.whiteSpace='nowrap'; s.textContent=t; frag.appendChild(s); } else frag.appendChild(document.createTextNode(t)); });
      n.parentNode.replaceChild(frag,n); }); return el; }

  /* 0. preloader (first visit only, decided in the page head): the two halves of the signifier meet,
        the captions close in, a purple disc grows over the screen and the page opens behind it */
  var root=document.documentElement, loader=document.querySelector('.loader'), pre=root.classList.contains('pre')&&loader;
  var intro=g.timeline({paused:true});
  function start(){ intro.play(0); }
  if(pre){
    try{ sessionStorage.setItem('as-pre','1'); }catch(e){}
    var cl=loader.querySelector('.cap.l'), cr=loader.querySelector('.cap.r'), ha=loader.querySelector('.half.a'), hb=loader.querySelector('.half.b'), cov=loader.querySelector('.cover');
    var cover=Math.ceil(Math.hypot(innerWidth,innerHeight)/40)+2;
    var lt=g.timeline({delay:.25,defaults:{ease:'expo.out',duration:1}});
    lt.from(ha,{xPercent:-140,autoAlpha:0},0).from(hb,{xPercent:140,autoAlpha:0},0)
      .to(cl,{top:'50%',yPercent:-50,y:-90},.1).to(cr,{bottom:'50%',yPercent:50,y:90},.1)
      .to(cov,{scale:cover,duration:.9,ease:'power3.in'},1.05)
      .add(function(){ start(); },1.75)
      .to(loader,{autoAlpha:0,duration:.6,ease:'power2.out',onComplete:function(){ root.classList.remove('pre'); loader.remove(); ST.refresh(); }},1.8);
  }

  /* 1. hero: the title rises line by line, the panel opens from the left; after the preloader if there is one */
  var h1=document.getElementById('t-hero');
  if(h1){ own(h1);
    Split.create(keep(h1),{type:'lines',mask:'lines',autoSplit:true,onSplit:function(s){ var tw=g.from(s.lines,{yPercent:110,stagger:.15,duration:1.25,ease:'expo.out',paused:true}); intro.add(tw.play(),.15);
      return tw; }}); }
  /* the panel spans the screen width; on load it opens to the grid width, then the scroll takes it to the edges */
  var panel=document.querySelector('.hero > .chm:not(.revealed)'); /* moved into the hero stage below (1c) */
  var bl=function(){ return panel?Math.max(0,(innerWidth-panel.parentNode.getBoundingClientRect().width)/2):0; };
  var gridClip=function(){ return 'inset(0px '+bl()+'px 0px '+bl()+'px round 10px)'; };
  if(panel){ panel.classList.add('bleed');
    g.set(panel,{clipPath:'inset(0px '+(innerWidth-bl())+'px 0px '+bl()+'px round 10px)'});
    intro.to(panel,{clipPath:gridClip,duration:1.3,ease:'expo.out'},.55); }
  $('.hero .meta,.hero .intro').forEach(function(el,i){ own(el); g.set(el,{autoAlpha:0,y:16}); intro.to(el,{autoAlpha:1,y:0,duration:.9,ease:'expo.out'},.5+i*.1); });
  intro.eventCallback('onComplete',function(){ if(!panel) return;
    g.fromTo(panel,{clipPath:gridClip},{clipPath:'inset(0px 0px 0px 0px round 0px)',ease:'none',immediateRender:false,
      scrollTrigger:{trigger:panel,start:'top 70%',end:'top 8%',scrub:true,invalidateOnRefresh:true}}); });
  if(!pre) start();

  /* 1c. the hero stage is pinned while the scroll plays the video. Then, as on the reference, a flat signifier shape rises
         from the bottom as a window onto the next block (the map of Switzerland) and grows until that block fills the screen;
         the page continues from there. The window is a CSS mask in the signifier's shape over the map panel. */
  var stage=document.querySelector('.hero .stage'), hv=stage&&stage.querySelector('.hv'), chm=document.querySelector('.hero .chm');
  if(stage&&hv&&chm){
    var sw=stage.querySelector('.sweep'); if(sw) sw.remove();
    var logoEl=document.querySelector('.hd .logo'), lgW=logoEl&&logoEl.querySelector('.l-white');
    var rv=document.createElement('div'); rv.className='reveal'; chm.classList.add('revealed'); rv.appendChild(chm); stage.appendChild(rv);
    var isV=hv.tagName==='VIDEO', vt={t:0}, want=0, seeking=false;
    function seek(){ if(!isV) return; var d=hv.duration; if(!d||!isFinite(d)) return; want=Math.min(d-.04,vt.t*d); if(!seeking&&Math.abs(hv.currentTime-want)>.02){ seeking=true; hv.currentTime=want; }}
    if(isV){ hv.pause(); hv.muted=true;
      var prime=function(){ var pr=hv.play(); if(pr&&pr.then) pr.then(function(){ hv.pause(); hv.currentTime=0; }).catch(function(){}); else hv.pause(); };
      if(hv.readyState>=1) prime(); else hv.addEventListener('loadedmetadata',prime,{once:true});
      var unposter=function(){ hv.removeAttribute('poster'); }; if(hv.readyState>=2) unposter(); else hv.addEventListener('loadeddata',unposter,{once:true});
      hv.addEventListener('seeked',function(){ seeking=false; if(Math.abs(hv.currentTime-want)>.02){ seeking=true; hv.currentTime=want; } }); }
    /* the window: size S, and the point (AX,AY) of the shape (inside its right stroke) placed at screen point P */
    var AR=53.6/60.1, AX=.727, AY=.616, m={a:0,b:0};
    function place(){ var W=stage.clientWidth, H=stage.clientHeight, S0=Math.min(W*.46,H*.62,640), S1=Math.hypot(W,H)*5.2;
      var ra=m.a, rb=m.b, S, px, py;
      /* a: rises from below the screen to just under the headline */
      var yA=H+S0*AY*AR*1.05, yB=H*.62+AY*S0*AR; /* its top settles at about 62% of the screen, under the headline */
      if(rb<=0){ S=S0; px=W/2; py=yA+(yB-yA)*ra; }
      /* b: grows around the screen centre until it covers the screen */
      else { S=S0*Math.exp(Math.log(S1/S0)*rb); px=W/2; py=yB+(H/2-yB)*Math.min(1,rb*1.4); }
      rv.style.setProperty('--rs',S.toFixed(1)+'px'); rv.style.setProperty('--rx',(px-AX*S).toFixed(1)+'px'); rv.style.setProperty('--ry',(py-AY*S*AR).toFixed(1)+'px');
      rv.classList.toggle('open',rb>=.999); rv.classList.toggle('on',ra>0||rb>0);
      /* the header turns white once the dark map fills the screen */
      rv.classList.toggle('cover',rb>=.999); if(window.__hdTone) window.__hdTone();
      /* while the window grows, the white logo shows only inside it: the same signifier mask, placed relative to the logo */
      if(lgW){ var part=(ra>0||rb>0)&&rb<.999, st=lgW.style;
        if(part){ var lr=logoEl.getBoundingClientRect(), sr=stage.getBoundingClientRect(), mi=getComputedStyle(rv).webkitMaskImage||getComputedStyle(rv).maskImage;
          st.opacity='1'; st.webkitMaskImage=st.maskImage=mi; st.webkitMaskRepeat=st.maskRepeat='no-repeat';
          st.webkitMaskSize=st.maskSize=S.toFixed(1)+'px auto';
          st.webkitMaskPosition=st.maskPosition=(sr.left+px-AX*S-lr.left).toFixed(1)+'px '+(sr.top+py-AY*S*AR-lr.top).toFixed(1)+'px'; }
        else if(st.opacity){ st.opacity=''; st.webkitMaskImage=st.maskImage=''; } }
      /* the header is dark over the video and light once the white map has taken most of the screen */
      
      /* the map builds up as the window opens */
      if(window.__mapProgress) window.__mapProgress(Math.min(1,ra*.25+rb*1.05)); }
    place(); addEventListener('resize',place);
    var words=$('.hero .stage h1,.hero .stage .meta,.hero .stage .intro');
    var mlk={k:0}; if(window.__mapLabels) window.__mapLabels(0);
    var mtx=document.querySelector('.hero .mapt'); if(mtx) g.set(mtx,{autoAlpha:0,y:24});
    var tl=g.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:stage,start:'top top',end:'+=200%',pin:true,scrub:true,anticipatePin:0,invalidateOnRefresh:true}});
    tl.to(vt,{t:1,duration:.56,onUpdate:seek},0)
      .to(m,{a:1,duration:.2,ease:'power2.out',onUpdate:place},.5)
      .to(words,{autoAlpha:0,yPercent:-8,duration:.12,ease:'power1.in'},.7)
      .to(m,{b:1,duration:.28,ease:'power2.in',onUpdate:place},.72)
      /* once the map fills the screen, the town dots, lines and plates come in softly, stay a while, then leave before the hand-over */
      /* the caption waits until the map fills the screen, then rises in softly with the town labels */
      .to(mtx,{autoAlpha:1,y:0,duration:.14,ease:'power2.out'},1.02)
      .to(mlk,{k:1,duration:.16,ease:'power1.out',onUpdate:function(){ if(window.__mapLabels) window.__mapLabels(mlk.k); }},1.04)
      /* before the hand-over the labels go back the way they came (plates, then lines, then dots) and the caption fades;
         the labels are driven only through __mapLabels, never tweened directly, so scrolling back restores them */
      .to(mlk,{k:0,duration:.1,ease:'power1.in',onUpdate:function(){ if(window.__mapLabels) window.__mapLabels(mlk.k); }},1.34)
      .to(mtx,{autoAlpha:0,duration:.1,ease:'power1.in'},1.34)
      .to({},{duration:.04});
  }

  /* 1d. hero without the map panel: the stage is pinned while the scroll plays the filling video (a drop falls into the vial,
         the camera pulls back, the liquid sways); the headline leaves near the end */
  /* 1e. hero on the conveyor: the video loops on its own (bottles moving along the line) and the headline stands behind the
         glass; the scroll does not drive it */
  else if(stage&&hv&&hv.tagName==='VIDEO'&&hv.loop){ var sw2=stage.querySelector('.sweep'); if(sw2) sw2.remove(); hv.muted=true; var pl=hv.play(); if(pl&&pl.catch) pl.catch(function(){}); }
  else if(stage&&hv&&(hv.tagName==='VIDEO'||hv.__fseq)){
    var sw1=stage.querySelector('.sweep'); if(sw1) sw1.remove();
    var vt1={t:0}, want1=0, seek1=false;
    function seekV(){ var d=hv.duration; if(!d||!isFinite(d)) return; want1=Math.min(d-.04,vt1.t*d); if(!seek1&&Math.abs(hv.currentTime-want1)>.02){ seek1=true; hv.currentTime=want1; } }
    hv.pause(); hv.muted=true;
    var prime1=function(){ var pr=hv.play(); if(pr&&pr.then) pr.then(function(){ hv.pause(); hv.currentTime=0; }).catch(function(){}); else hv.pause(); };
    if(hv.readyState>=1) prime1(); else hv.addEventListener('loadedmetadata',prime1,{once:true});
    /* the camera moves in on the dropper bottle once the machine has left (4.6–6.6 s) and follows it as it falls; the transform
       is set from the frame actually shown, so zoom and picture stay in step, and is clamped so the film always covers the screen.
       Bottle centre per second of the bottle film, as fractions of the frame (measured from the footage). */
    var BZ=[[4.6,.795,.535],[5,.815,.525],[5.5,.84,.52],[6,.845,.505],[6.5,.865,.51],[7,.88,.55],[7.5,.885,.63],[8,.895,.745],[8.5,.905,.835],[9,.945,.9],[9.3,.945,.96]];
    var zoomOn=/hero-bottle/.test(hv.currentSrc||(hv.querySelector('source')||{}).src||'');
    var hvOP=null;
    function zoomV(){ if(!zoomOn) return; var t=hv.currentTime||0, W=stage.clientWidth, H=stage.clientHeight, vw=hv.videoWidth||1920, vh=hv.videoHeight||1080;
      { hvOP=getComputedStyle(hv).objectPosition.split(' ').map(function(v){ v=parseFloat(v)/100; return isNaN(v)?.5:v; }); }
      /* the element is given the film's full covering size, so the parts cropped at the sides can be brought into view */
      var sc=Math.max(W/vw,H/vh), Wr=vw*sc, Hr=vh*sc, ox=(W-Wr)*hvOP[0], oy=(H-Hr)*hvOP[1];
      var set=function(p,v){ hv.style.setProperty(p,v,'important'); };
      set('inset','auto'); set('left','0'); set('top','0'); set('width',Wr.toFixed(1)+'px'); set('height',Hr.toFixed(1)+'px'); set('object-fit','fill'); set('transform-origin','0 0');
      var k=Math.max(0,Math.min(1,(t-4.6)/2)); k=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2; /* ease in-out */
      var i=0; while(i<BZ.length-1&&BZ[i+1][0]<t) i++; var a=BZ[i], b=BZ[Math.min(i+1,BZ.length-1)], f=b[0]>a[0]?Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))):0;
      var cx=a[1]+(b[1]-a[1])*f, cy=a[2]+(b[2]-a[2])*f, bx=ox+cx*Wr, by=oy+cy*Hr; /* bottle on screen before the move */
      var wide=W>980, S=1+(wide?.6:.25)*k, gx=wide?Math.max(W*.66,Math.min(bx,W*.8)):W*.62, gy=H*(wide?.56:.32); /* where it should sit */
      var px=bx+(gx-bx)*k, py=by+(gy-by)*k, x=px-S*cx*Wr, y=py-S*cy*Hr; /* element offset that puts the bottle there */
      x=Math.min(0,Math.max(W-S*Wr,x)); y=Math.min(0,Math.max(H-S*Hr,y));
      set('transform','translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) scale('+S.toFixed(4)+')'); }
    if(zoomOn){ if(hv.readyState>=1) zoomV(); else hv.addEventListener('loadedmetadata',zoomV,{once:true}); }
    hv.addEventListener('seeked',function(){ seek1=false; zoomV(); if(Math.abs(hv.currentTime-want1)>.02){ seek1=true; hv.currentTime=want1; } });
    addEventListener('resize',zoomV);
    var words1=document.getElementById('t-hero'), alts=$('.hero .stage .hero-alt');
    /* the alternate headlines sit in the headline's own grid cell, hidden until their turn */
    var altPos=function(){ var cs=getComputedStyle(words1); alts.forEach(function(a){ a.style.gridColumn=cs.gridColumn; a.style.gridRow=cs.gridRow; a.style.alignSelf=cs.alignSelf; a.style.marginTop=cs.marginTop; }); };
    altPos(); addEventListener('resize',altPos);
    /* phones: a shorter pin (the film over 70% of a screen instead of 120%); the last 100% stays for the next block */
    var hE=(innerWidth<=760)?170:220;
    var htl=g.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:stage,start:'top top',end:'+='+hE+'%',pin:true,scrub:true,anticipatePin:0,invalidateOnRefresh:true}}) /* 10 s film over the first 120%; for the last 100% the film holds while the next block slides over it */
      .to(vt1,{t:1,duration:.85,onUpdate:seekV},0)
      .to('.hero .scroll-hint',{autoAlpha:0,duration:.06},0)
      .to('.hero .h-shade',{autoAlpha:0,duration:.36,ease:'sine.inOut'},.08); /* phones: the shade under the headline clears as the film starts */
    /* the headline gives way twice: each line leaves upwards into a blur, the next comes up out of one */
    var outT=function(el,at){ htl.to(el,{autoAlpha:0,yPercent:-8,filter:'blur(8px)',duration:.07,ease:'power1.in'},at); };
    var inT=function(el,at){ htl.fromTo(el,{autoAlpha:0,yPercent:8,filter:'blur(8px)'},{autoAlpha:1,yPercent:0,filter:'blur(0px)',duration:.07,ease:'power2.out'},at); };
    outT(words1,.24);
    if(alts[0]){ inT(alts[0],.31); outT(alts[0],.5); }
    if(alts[1]){ inT(alts[1],.57); outT(alts[1],.82); }
    htl
      .to({},{duration:100/(hE-100)},1); }

  /* 2. section headlines: lines rise from a mask when the headline reaches 80% of the screen */
  $('main h2').forEach(function(h){ if(h.closest('.hero')||h.closest('.sg')||h.closest('.cu')||h.closest('.pa-stage')||h.closest('.bl')||h.closest('.drop')||h.closest('.phx')||(h.closest('.ph-sec')&&innerWidth>980)||(h.closest('.fig')&&innerWidth>980)) return; own(h);
    Split.create(keep(h),{type:'lines',mask:'lines',autoSplit:true,onSplit:function(s){
      return g.from(s.lines,{yPercent:110,duration:.8,stagger:.1,ease:'expo.out',scrollTrigger:{trigger:h,start:'top 80%',once:true}}); }}); });

  /* 3. statements: words fill with colour as they are read (scrubbed to the scroll) */
  function highlight(el,muted,active){ own(el);
    var s=Split.create(keep(el),{type:'words'}), w=s.words; /* words only: a line mask measured before the fonts settle broke the rag */ if(!w.length) return;
    g.set(w,{color:muted});
    ST.create({trigger:el,start:'top 85%',end:'top 35%',scrub:true,onUpdate:function(self){ var head=self.progress*w.length;
      w.forEach(function(word,i){ g.set(word,{color:g.utils.interpolate(muted,active,g.utils.clamp(0,1,head-i))}); }); }}); }
  if(innerWidth<=980) $('.ph-sec .lede').forEach(function(el){ highlight(el,'rgba(35,31,32,.18)','#231f20'); });
  $('.co .ttl .lede').forEach(function(el){ highlight(el,'rgba(26,6,58,.2)','#1A063A'); });
  $('.x3d-sec .txt').forEach(function(el){ highlight(el,'rgba(243,238,235,.18)','rgba(243,238,235,.86)'); });
  /* homepage: the pharmacy block is rounded only while it slides over the film; square once it reaches the top */
  var phxR=document.querySelector('.hero-drop ~ .phx, .hero-drop + .phx')||(document.querySelector('.hero-drop')&&document.querySelector('.phx'));
  if(phxR) ST.create({trigger:phxR,start:'top 1px',end:'max',onToggle:function(self){ phxR.classList.toggle('phx-flat',self.isActive); }});
  /* inner pages: head and section photographs open from below and settle from a slight zoom */
  $('.lp-himg,.lp-simg').forEach(function(f){ var im=f.querySelector('img'); own(f);
    var tl=g.timeline({scrollTrigger:{trigger:f,start:'top 88%',once:true}});
    tl.fromTo(f,{clipPath:'inset(100% 0% 0% 0% round 24px)'},{clipPath:'inset(0% 0% 0% 0% round 24px)',duration:1.3,ease:'expo.out',clearProps:'clipPath'},0);
    if(im) tl.fromTo(im,{scale:1.18},{scale:1,duration:1.7,ease:'expo.out'},0); });
  /* Pharma quote: the mark drops in, the words fill with violet as they are read, the photo opens from below, the name follows */
  $('.lp-quote').forEach(function(q){ var bq=q.querySelector('blockquote'), mk=q.querySelector('.lp-qmark'), ph=q.querySelector('.lp-qimg'), nm=$('.lp-qname,.lp-qrole',q);
    own(q.querySelector('.lp-qbody')); if(ph) own(ph);
    if(bq) highlight(bq,'rgba(67,18,145,.16)','#431291');
    var tl=g.timeline({scrollTrigger:{trigger:q,start:'top 75%',once:true}});
    if(ph) tl.fromTo(ph,{clipPath:'inset(100% 0% 0% 0% round 24px)'},{clipPath:'inset(0% 0% 0% 0% round 24px)',duration:1.3,ease:'expo.out'},0).fromTo(ph.querySelector('img'),{scale:1.25},{scale:1,duration:1.6,ease:'expo.out'},0);
    if(mk) tl.fromTo(mk,{autoAlpha:0,scale:.4,rotate:-14,transformOrigin:'0% 100%'},{autoAlpha:1,scale:1,rotate:0,duration:1,ease:'back.out(1.8)'},.15);
    if(nm.length) g.fromTo(nm,{autoAlpha:0,x:-20},{autoAlpha:1,x:0,duration:.8,stagger:.08,ease:'expo.out',scrollTrigger:{trigger:nm[0],start:'top 92%',once:true}}); });

  /* 4. photographs settle from a slight zoom as they come in */
  $('.co .ph img,.img-sec .ph img,.tg .ph img').forEach(function(img){
    g.fromTo(img,{scale:1.3},{scale:1,duration:1.4,ease:'power3.out',scrollTrigger:{trigger:img.parentNode,start:'top 85%',once:true}}); });

  /* 5. the product band opens from the grid to the full width of the screen while it crosses the screen */
  var band=document.querySelector('.pr .band');
  if(band){ var inset=function(){ return Math.max(0,(innerWidth-band.parentNode.getBoundingClientRect().width)/2)+'px'; };
    band.classList.add('bleed');
    g.fromTo(band,{clipPath:function(){ return 'inset(0px '+inset()+' 0px '+inset()+' round 10px)'; }},
      {clipPath:'inset(0px 0px 0px 0px round 0px)',ease:'none',scrollTrigger:{trigger:band,start:'top 85%',end:'center 45%',scrub:true,invalidateOnRefresh:true}});
    var bimg=band.querySelector('img'); if(bimg) g.fromTo(bimg,{yPercent:-6,scale:1.12},{yPercent:6,scale:1.12,ease:'none',scrollTrigger:{trigger:band,start:'top bottom',end:'bottom top',scrub:true}}); }

  /* 6. rules draw themselves from the left */
  $('.fig dl>div,.steps li,.pr .list li,.nw li a').forEach(function(row){
    var cs=getComputedStyle(row), col=cs.borderTopColor, w=cs.borderTopWidth; if(parseFloat(w)===0) return;
    var ln=document.createElement('span'); ln.className='ln'; ln.setAttribute('aria-hidden','true'); ln.style.background=col; ln.style.height=w; ln.style.top='-'+w;
    row.classList.add('has-ln'); row.appendChild(ln);
    g.fromTo(ln,{scaleX:0},{scaleX:1,duration:1.1,ease:'power3.out',scrollTrigger:{trigger:row,start:'top 90%',once:true}}); });

  /* 7. cards and rows arrive one after another */
  [['#chain ol','li'],['.pr .list','li'],['.nw ol','li'],['.steps','li']].forEach(function(p){ var box=document.querySelector(p[0]); if(!box) return; if(p[0]==='.pr .list'&&innerWidth>980) return; own(box);
    g.from($(p[1],box).map(function(li){ own(li); return li; }),{autoAlpha:0,y:32,duration:.9,stagger:.08,ease:'expo.out',scrollTrigger:{trigger:box,start:'top 85%',once:true}}); });

  /* 8. footer: stays in the normal flow */
  var ft=document.querySelector('.ft .grid');
  /* no footer reveal: the footer simply follows the page (the block above must not slide over it) */

  /* 9. the value chain: large cards wider than the screen; the section is pinned and the scroll moves the row sideways,
        each card filling with its gradient as it is reached */
  var chain=document.getElementById('chain'), crow=chain&&chain.querySelector('ol');
  if(chain&&crow&&window.__chainSet){ window.__chainScrub=true; window.__chainSet(0); chain.classList.add('hscroll');
    var dist=function(){ var l=crow.getBoundingClientRect().left-g.getProperty(crow,'x'); return Math.max(0,crow.scrollWidth-(innerWidth-2*l)); };
    g.to(crow,{x:function(){ return -dist(); },ease:'none',scrollTrigger:{trigger:chain,start:'top top',end:function(){ return '+='+(dist()+innerHeight*.35); },pin:true,scrub:true,invalidateOnRefresh:true,
      onUpdate:function(self){ window.__chainSet(Math.min(1,self.progress*1.12+.12)); }}}); }

  /* 10. the header turns dark over the dark About Us band */
  var hd=document.getElementById('hd');
  /* the header is dark exactly while a dark band is under it */
  /* the hero video is light: over the hero the header turns dark only once the dark map panel has opened over it */
  var darkEls=$('.ct,.cu,.ph-sec,.img-sec,.x3d-dark,.pa-stage,.hero-glow'), hst=document.querySelector('.hero .stage'), hrv=document.querySelector('.hero .reveal');
  /* average lightness (0..1) of the greenhouse frames under the header band, or null while they are not shown there */
  var grCv=document.querySelector('.gr-v2'), grTiny=document.createElement('canvas'); grTiny.width=24; grTiny.height=4; var grTx=grTiny.getContext('2d',{willReadFrequently:true});
  /* read from the frame's own picture (already decoded, in memory), never back from the canvas: a canvas readback made the
     browser wait for the graphics card on every frame, which stuttered the scroll. One value per frame, kept */
  var grLumC={};
  function grLum(){ if(!grCv||!grCv.__img) return null;
    try{ var r=grCv.getBoundingClientRect(); if(!(r.top<=6&&r.bottom>=64)||+getComputedStyle(grCv).opacity<.5) return null;
      var key=grCv.__shown+':'+Math.round(r.top/24); if(key in grLumC) return grLumC[key];
      var im=grCv.__img, iw=im.naturalWidth, ih=im.naturalHeight, s=Math.max(r.width/iw,r.height/ih), ox=(r.width-iw*s)/2, oy=(r.height-ih*s)/2;
      grTx.drawImage(im,(0-ox)/s,((6-r.top)-oy)/s,innerWidth/s,58/s,0,0,24,4); var d=grTx.getImageData(0,0,24,4).data, t=0;
      for(var k=0;k<d.length;k+=4) t+=.2126*d[k]+.7152*d[k+1]+.0722*d[k+2]; return (grLumC[key]=t/(d.length/4)/255); }catch(e){ return null; } }
  function hdTone(){ /* the open phone menu is a white panel: the header stays light while it is open */
    if(hd.classList.contains('open')){ clearTimeout(hdT); hdT=0; if(hd.classList.contains('dark')) hd.classList.remove('dark'); return; }
 var on=darkEls.some(function(e){ /* the pharmacies block is dark only once it became the full-screen map (made further down) */ if(e.classList.contains('ph-sec')&&(!e.classList.contains('ph-zoom')||(e.classList.contains('with-win')&&!e.classList.contains('win-open')))) return false; var r=e.getBoundingClientRect(); if(!(r.top<=64&&r.bottom>64)) return false; /* the glass ground lightens downwards: dark only over its upper part */ if(e.classList.contains('pa-stage')&&(64-r.top)/r.height>.55) return false;
      /* the pinned About Us band counts only while the Pharmacies block has not yet slid over the header */
      if(e.classList.contains('x3d-sec')){ var ps=document.querySelector('.ph-sec'); if(ps&&ps.getBoundingClientRect().top<=72) return false; } return true; });
    if(!on){ var bd=document.querySelector('.bl.hd-dark'); if(bd){ var bq=bd.getBoundingClientRect(); on=bq.top<=64&&bq.bottom>64; } }
    /* the plain colour transition: dark once the header is over its deeper half */
    if(!on){ var bp=document.querySelector('.bl.bl-plain'); if(bp){ var bpq=bp.getBoundingClientRect(); on=bpq.top<=64&&bpq.bottom>64&&(64-bpq.top)/bpq.height>.3; } }
    /* the greenhouse: where its picture is what lies under the header, the header follows how light that picture
       actually is there (with a margin, so it does not switch back and forth on a mid-tone); elsewhere the scene's own flag */
    if(!on){ var grs=document.querySelector('section.gr'); if(grs){ var gq=grs.getBoundingClientRect(); if(gq.top<=64&&gq.bottom>64){
      var lum=grLum(); if(lum!=null) on=hd.classList.contains('dark')?lum<.6:lum<.46; else on=grs.classList.contains('hd-dark'); } } }
    if(!on){ var fz=document.querySelector('.fig.zoom.on.hd-dark'); if(fz){ var zr=fz.getBoundingClientRect(); on=zr.top<=64&&zr.bottom>64; } }
    if(!on&&hst&&hrv&&hrv.classList.contains('cover')){ var r=hst.getBoundingClientRect(); on=r.top<=64&&r.bottom>64; }
    /* homepage: the violet machine film is dark ground, until the white pharmacy block has slid up under the header */
    if(!on){ var hds=document.querySelector('.hero-drop .stage'), hpx=document.querySelector('.hero-drop ~ .phx, .phx'); if(hds){ var hq=hds.getBoundingClientRect(); on=hq.top<=64&&hq.bottom>64&&!(hpx&&hpx.getBoundingClientRect().top<=64); } }
    /* the white-to-violet run after the giant line: dark once the header is over its deeper part */
    if(!on){ var bg=document.querySelector('.bl-gr'); if(bg){ var br=bg.getBoundingClientRect(); on=br.top+br.height*.55<=64&&br.bottom>64; } }
    /* the colour changes only once the new state has held for a moment, so the logo does not flick between dark and white
       when a phone's toolbar or momentum scroll moves the page a few pixels back and forth over a boundary */
    if(on===hd.classList.contains('dark')){ clearTimeout(hdT); hdT=0; return; }
    if(!hdT) hdT=setTimeout(function(){ hdT=0; hdTone.now=true; hdTone(); hdTone.now=false; },120);
    if(hdTone.now||!hd.classList.contains('ready')) hd.classList.toggle('dark',on); }
  var hdT=0; setTimeout(function(){ hd.classList.add('ready'); },0);
  /* opening or closing the menu sets the tone at once (closing goes back to the ground under the header) */
  var hdOpen=hd.classList.contains('open'); new MutationObserver(function(){ var o=hd.classList.contains('open'); if(o!==hdOpen){ hdOpen=o; hdTone.now=true; hdTone(); hdTone.now=false; } }).observe(hd,{attributes:true,attributeFilter:['class']});
  window.__hdTone=hdTone;   addEventListener('scroll',hdTone,{passive:true}); addEventListener('resize',hdTone); hdTone();

  /* 12. the bracket corners around the Companies statement open from the middle */
  $('.co .brk').forEach(function(b){ g.fromTo(b,{clipPath:'inset(50% 0% 50% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:1.1,ease:'power3.out',scrollTrigger:{trigger:b,start:'top 80%',once:true}}); });

  /* 13. photographs drift at their own pace while the page scrolls */
  [['.img-sec .ph',60,-60],['.tg .p1',70,-70],['.tg .p2',-20,110],].forEach(function(p){ $(p[0]).forEach(function(el){
    g.fromTo(el,{y:p[1]},{y:p[2],ease:'none',scrollTrigger:{trigger:el,start:'top bottom',end:'bottom top',scrub:true}}); }); });

  /* 15. How we work: the step at the middle of the screen lights its number and sets the counter and bar on the right */
  var hwBig=document.querySelector('.hw-big'), hwName=document.querySelector('.hw-name'), hwBars=$('.hw-bar i'), hwSteps=$('.hw-step');
  function hwSet(i){ if(!hwBig||!hwSteps[i]) return; hwBig.textContent=('0'+(i+1)).slice(-2); hwName.textContent=hwSteps[i].querySelector('h3').textContent.replace(/^\d+/,'');
    hwBars.forEach(function(b,k){ b.classList.toggle('on',k<=i); }); }
  hwSteps.forEach(function(st,i){
    ST.create({trigger:st,start:'top 55%',end:'bottom 55%',toggleClass:{targets:st,className:'on'},onToggle:function(self){ if(self.isActive) hwSet(i); }});
    g.from($('.hw-sub li',st),{autoAlpha:0,y:14,duration:.7,stagger:.06,ease:'expo.out',scrollTrigger:{trigger:st,start:'top 75%',once:true}}); });
  hwSet(0);

  /* 16. a thin progress line along the top of the page */
  var sp=document.querySelector('.sprog'); if(sp) g.to(sp,{scaleX:1,ease:'none',scrollTrigger:{trigger:document.documentElement,start:'top top',end:'bottom bottom',scrub:.3}});
  /* 17. figures map. On desktop the camera pulls back from Switzerland to Europe: the section is pinned, the map card starts
         full-screen with only Switzerland in view (as the hero map leaves it), the view zooms out while the rest of the
         continent fades in around it and the card settles into its place; then the group's other countries drop onto the map
         (dot, leader line, plate) and the figures appear. On phones the map simply builds up when it arrives. */
  var pm=document.querySelector('.pmap'); if(pm){
    var prl=pm.querySelector('.pm-relief')||{}, land=$('.pm-land path',pm).sort(function(a,b){ return a.getAttribute('data-x')-b.getAttribute('data-x'); });
    var q=function(sel){ return pm.querySelector(sel); };
    /* the group's countries land one after another: dot pops, the leader line draws, the plate slides in */
    function drops(tl,list,t0){ list.forEach(function(c,i){ var at=t0+i*.26, hl=q('.hl[data-c="'+c+'"]'), dt=q('.dot[data-c="'+c+'"]'), ln=q('.ln[data-c="'+c+'"]'), lb=q('.lbl[data-c="'+c+'"]');
      if(hl&&c!=='ch') tl.from(hl,{y:-34,scale:1.3,autoAlpha:0,transformOrigin:'50% 50%',duration:.9,ease:'back.out(1.5)'},at);
      if(dt){ tl.from(dt,{autoAlpha:0,duration:.2},at+.45).from(dt.querySelector('.core'),{scale:0,transformOrigin:'50% 50%',duration:.5,ease:'back.out(3)'},at+.45); }
      if(ln){ var L=ln.getTotalLength(); ln.style.strokeDasharray=L; tl.fromTo(ln,{strokeDashoffset:L,autoAlpha:0},{strokeDashoffset:0,autoAlpha:1,duration:.45,ease:'power2.out'},at+.55); }
      if(lb) tl.from(lb,{autoAlpha:0,x:c==='uk'||c==='ch'?10:-10,duration:.6,ease:'expo.out'},at+.7); }); }
    var fig=pm.closest('.fig'), card=pm.closest('.pm'), zoom=fig&&card&&innerWidth>980;
    if(zoom){
      own(fig); $('.up',fig).forEach(own); fig.classList.add('zoom','hd-dark'); pm.setAttribute('preserveAspectRatio','xMidYMid slice');
      /* Switzerland as the hero map draws it (detailed), laid over the figures map in its place: the camera pulls back from
         this very shape, and only once the whole of Europe is in view does it give way to the map's own outline */
      var heroCn=document.querySelector('.hero .chmap .cn'), chHl=q('.hl[data-c="ch"]'), chd=null;
      if(heroCn&&chHl){ chd=document.createElementNS('http://www.w3.org/2000/svg','path'); chd.setAttribute('class','chd'); chd.setAttribute('d',heroCn.getAttribute('d')); chHl.parentNode.insertBefore(chd,chHl.nextSibling); }
      function fitChd(){ if(!chd) return; var hb=heroCn.getBBox(), fb=chHl.getBBox(), sx=fb.width/hb.width, sy=sx; /* one scale for both axes: the same shape as on the hero map */
        chd.setAttribute('transform','translate('+fb.x+' '+fb.y+') scale('+sx+' '+sy+') translate('+(-hb.x)+' '+(-hb.y)+')'); }
      /* where Switzerland sits on screen when the hero map fills it (its build-up scale undone) */
      function heroCH(){ var st=document.querySelector('.hero .stage'); if(!heroCn||!st) return null;
        var a=heroCn.getBoundingClientRect(), b=st.getBoundingClientRect(), m=/scale\(([\d.]+)/.exec(heroCn.style.transform||''), sc=m?+m[1]:1, w=a.width/sc, h=a.height/sc;
        return {cx:a.left-b.left-(w-a.width)*.5+w/2, cy:a.top-b.top-(h-a.height)*.6+h/2, w:w}; }
      var VW=1000, AR=.62, V0={x:0,y:0,w:VW}, V1={x:0,y:0,w:VW}, v={t:0};
      /* the end view fits on any screen: the group's part of the map (UK to Czechia, Japan's inset) sits whole in the left
         part of the screen, below the header, whatever the screen's proportions */
      var RC={x:30,y:150,w:620,h:452};
      function endView(){ var W=innerWidth, H=innerHeight, aw=W*.6, top=80, ah=H-top-24, sc=Math.min(aw/RC.w,ah/RC.h);
        V1.w=W/sc; V1.h=H/sc; V1.x=RC.x+RC.w/2-(W*.31)/sc; V1.y=RC.y+RC.h/2-(top+ah/2)/sc; }
      /* the start view: Switzerland on screen exactly where and as large as the hero map leaves it (viewBox with "slice") */
      function measure(){ fitChd(); var R=heroCH(), fb=chHl.getBBox(), vw=innerWidth, vh=innerHeight;
        if(!R){ R={cx:vw*.62,cy:vh*.52,w:vw*.4}; }
        var s=R.w/fb.width, cx=fb.x+fb.width/2, cy=fb.y+fb.height/2;
        /* viewBox with the screen's own proportions, so one map unit is the same size across and down */
        V0.w=vw/s; V0.h=vh/s; V0.x=cx-R.cx/s; V0.y=cy-R.cy/s; endView(); vb(); match(); }
      /* fine match against the real outlines: both Switzerlands measured on screen (the hero's unscaled), then the start view
         is nudged so the two lie on top of each other exactly; run again when the figures take over */
      function match(){ if(!chd||!heroCn||v.t>.001) return; var hs=document.querySelector('.hero .stage'); if(!hs) return;
        var m=/scale\(([\d.]+)/.exec(heroCn.style.transform||''), sc=m?+m[1]:1; if(Math.abs(sc-1)>.002) return;
        var a=heroCn.getBoundingClientRect(), ab=hs.getBoundingClientRect(), b=chd.getBoundingClientRect(), bb=fig.getBoundingClientRect();
        if(!b.width||!a.width) return; var k=b.width/a.width, unit=V0.w/innerWidth;
        V0.w*=k; V0.h*=k; V0.x+=( (b.left-bb.left) - (a.left-ab.left)*k )*unit*0+((b.left-bb.left)-(a.left-ab.left))*unit; V0.y+=((b.top-bb.top)-(a.top-ab.top))*unit;
        vb(); }
      function vb(){ var t=v.t, w=Math.exp(Math.log(V0.w)+(Math.log(V1.w)-Math.log(V0.w))*t), k=(w-V0.w)/(V1.w-V0.w||1), h=w*(V0.h/V0.w);
        pm.setAttribute('viewBox',(V0.x+(V1.x-V0.x)*k).toFixed(2)+' '+(V0.y+(V1.y-V0.y)*k).toFixed(2)+' '+w.toFixed(2)+' '+h.toFixed(2));
        var x=Math.max(0,Math.min(1,(t-.6)/.2)); if(chd) chd.style.opacity=1-x; chHl.style.opacity=chd?x:1; /* a page without the hero map starts from the map's own Switzerland */
        fig.style.setProperty('--zk',Math.max(0,Math.min(1,(t-.55)/.4)).toFixed(3)); }
      ST.addEventListener('refresh',measure);
      var others=['uk','be','cz','jp'], jpBox=[q('.jp .box'),q('.jp .jt')].filter(Boolean);
      /* the title word by word, then each figure row: all scrubbed, so the map stands still while the text builds up */
      var h2=fig.querySelector('h2'); h2.innerHTML=h2.innerHTML.split(/([ \t\n\r]+)/).map(function(t){ return !t||/^[ \t\n\r]+$/.test(t)?t:'<span class="fw">'+t+'</span>'; }).join(''); /* words joined by a no-break space stay one piece, so a short word never ends a line and no line starts with a space */
      var hw=$('.fw',h2), rows=$('dl>div',fig);
      g.set(land,{opacity:0}); g.set(prl,{opacity:0}); measure();
      var zt=g.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:fig,start:'top top',end:'+=300%',pin:true,scrub:.6,anticipatePin:0,invalidateOnRefresh:true,
        onEnter:function(){ fig.classList.add('on'); match(); }, onLeaveBack:function(){ fig.classList.remove('on'); }}});
      /* 0 to 1: the camera pulls back from Switzerland to Europe */
      zt.to(v,{t:1,duration:1,ease:'power2.inOut',onUpdate:vb},0)
        .to(land,{opacity:1,duration:.35,stagger:{amount:.35,from:'center'}},.25)
        .to(prl,{opacity:1,duration:.6,ease:'sine.inOut'},.25);
      /* 1 to 2.6: the group's countries land one after another, with dot, line and plate; Japan's inset comes in */
      zt.fromTo(jpBox,{autoAlpha:0},{autoAlpha:1,duration:.3},1.6);
      drops(zt,['ch'].concat(others),1.05);
      /* 2.6 to 3.8: the title word by word, then the figures one row at a time */
      zt.fromTo(hw,{autoAlpha:0,yPercent:40},{autoAlpha:1,yPercent:0,duration:.25,stagger:.12,ease:'power2.out'},2.6)
        .fromTo(rows,{autoAlpha:0,y:30},{autoAlpha:1,y:0,duration:.3,stagger:.28,ease:'power2.out'},3.0)
        .to({},{duration:.4});
    } else {
      var tl=g.timeline({scrollTrigger:{trigger:pm,start:'top 72%',once:true}});
      tl.from(prl,{autoAlpha:0,duration:1,ease:'power1.out'},0).from(land,{autoAlpha:0,duration:.5,stagger:{amount:.8},ease:'power1.out'},0)
        .from(q('.jp .box'),{autoAlpha:0,y:16,duration:.6,ease:'expo.out'},.5).from(q('.jp .jt'),{autoAlpha:0,duration:.4},.7);
      ['ch','uk','be','cz','jp'].forEach(function(c,i){ var hl=q('.hl[data-c="'+c+'"]'); if(hl&&c==='ch') tl.from(hl,{y:-34,scale:1.3,autoAlpha:0,transformOrigin:'50% 50%',duration:.9,ease:'back.out(1.5)'},.7); });
      drops(tl,['ch','uk','be','cz','jp'],.7); }
  }
  /* 18. team cards rise one after another; partner dots on the pharmacy map are already staggered in CSS */
  var tml=document.querySelector('.tm-list'); if(tml){ own(tml); g.from($('li',tml),{y:40,autoAlpha:0,duration:.9,stagger:.1,ease:'expo.out',scrollTrigger:{trigger:tml,start:'top 80%',once:true}}); }

  /* 19. statement: the signifier grows from a small mark into a wide arc on the left, as on the reference; then the title
         rises and the words of the line fill in, all scrubbed while the section is pinned */
  var sg=document.querySelector('.sg'); if(sg){ var mk=sg.querySelector('.sg-mark'), big=sg.querySelector('.sg-big'), lede=sg.querySelector('.sg-lede');
    var ws=[]; lede.innerHTML=lede.innerHTML.split(/(\s+)/).map(function(t){ return /^\s+$/.test(t)||!t?t:'<span class="w">'+t+'</span>'; }).join(''); ws=$('.w',lede);
    g.set(mk,{xPercent:-50,yPercent:-50,transformOrigin:'50% 50%'});
    var st=g.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:sg,start:'top top',end:'+=220%',pin:true,scrub:.6,anticipatePin:0}});
    st.fromTo(mk,{scale:.22,x:0},{scale:4.4,x:function(){ return -innerWidth*.52; },ease:'power2.inOut',duration:1},0)
      .fromTo(lede,{autoAlpha:0},{autoAlpha:1,duration:.05},.85)
      .fromTo(big,{autoAlpha:0,y:60},{autoAlpha:1,y:0,ease:'power3.out',duration:.3},.72)
      .fromTo(ws,{opacity:.12},{opacity:1,stagger:.035,duration:.12},.9)
      .to({},{duration:.25}); } ST.sort(); ST.refresh();

  /* 28. grow: pinned. The flight over the greenhouse is scrubbed; then the plant's strip slides up over the video (lilac above
         the ground line, deep violet below) and the view travels down the plant to its roots; three captions take turns */
  var gr=document.querySelector('.gr'); if(gr){ var gv=gr.querySelector('.gr-v'), gvl=gr.querySelector('.gr-veil'), gb=gr.querySelector('.gr-bg'), gs=gr.querySelector('.gr-strip'), gc=$('.gr-cap',gr), gw=0, gsk=false;
    gv.pause(); gw=-1; function gg(){ var d=gv.duration; if(!d||!isFinite(d)) return; if(gw<0) gw=d-.05; if(!gsk&&Math.abs(gv.currentTime-gw)>.04){ gsk=true; gv.currentTime=gw; } }
    /* the descent starts on the last frame of the plant video (the tips), the same picture as in the window before */
    gv.addEventListener('loadedmetadata',gg); if(gv.readyState>=1) gg();
    gv.addEventListener('seeked',function(){ gsk=false; gg(); }); var gun=function(){ gv.removeAttribute('poster'); }; if(gv.readyState>=2) gun(); else gv.addEventListener('loadeddata',gun,{once:true});
    /* the roots light up: a violet copy of the roots is revealed from the stem downward and glows, while sparks rise from
       points along the roots (only while the roots are on screen) */
    var rgl=gr.querySelector('.gr-glow'), sc=gr.querySelector('.gr-spark'), glo={v:0,s:0}, orb=gr.querySelector('.gr-orb'), RP=[[0.4573, 0.796], [0.5637, 0.8865], [0.3148, 0.89], [0.6357, 0.8875], [0.5127, 0.869], [0.4903, 0.8755], [0.4858, 0.9035], [0.4738, 0.86], [0.5442, 0.8555], [0.4858, 0.884], [0.4543, 0.8435], [0.6657, 0.9105], [0.6747, 0.821], [0.4813, 0.903], [0.5532, 0.852], [0.5502, 0.837], [0.4828, 0.8035], [0.5142, 0.8645], [0.4603, 0.861], [0.4903, 0.933], [0.5292, 0.923], [0.5382, 0.789], [0.5307, 0.8175], [0.7046, 0.8465], [0.5592, 0.8135], [0.5097, 0.8355], [0.5367, 0.8355], [0.6567, 0.882], [0.5007, 0.8195], [0.5037, 0.77], [0.4153, 0.824], [0.2564, 0.8595], [0.4708, 0.829], [0.5367, 0.841], [0.5367, 0.8805], [0.4453, 0.8295], [0.4948, 0.934], [0.5157, 0.774], [0.5157, 0.801], [0.5067, 0.8565], [0.5187, 0.774], [0.5037, 0.8705], [0.6087, 0.818], [0.4603, 0.8215], [0.4768, 0.8535], [0.5307, 0.794], [0.5967, 0.812], [0.4648, 0.8985], [0.4993, 0.887], [0.5217, 0.783], [0.5277, 0.8665], [0.6657, 0.8555], [0.5187, 0.819], [0.5247, 0.838], [0.4798, 0.7985], [0.3838, 0.826], [0.5277, 0.91], [0.3658, 0.924], [0.5397, 0.824], [0.4078, 0.9245], [0.5292, 0.801], [0.5007, 0.9395], [0.5952, 0.827], [0.2909, 0.806], [0.4918, 0.9145], [0.5082, 0.877], [0.4588, 0.893], [0.4918, 0.7965], [0.5412, 0.829], [0.4993, 0.984], [0.5082, 0.8435], [0.4918, 0.8335], [0.3883, 0.9145], [0.6477, 0.879], [0.5337, 0.8145], [0.4558, 0.8395], [0.4408, 0.8365], [0.4048, 0.8155], [0.3718, 0.8375], [0.4948, 0.782], [0.5697, 0.8105], [0.4318, 0.818], [0.5892, 0.8635], [0.4738, 0.8575], [0.3373, 0.8455], [0.5187, 0.9385], [0.6597, 0.837], [0.7541, 0.8535], [0.3283, 0.804], [0.5697, 0.8115], [0.5562, 0.9285], [0.4798, 0.824], [0.3538, 0.9355], [0.4843, 0.795], [0.3823, 0.8825], [0.4348, 0.8955], [0.5112, 0.9155], [0.3808, 0.8295], [0.6882, 0.8855], [0.6312, 0.887], [0.4978, 0.8275], [0.5922, 0.828], [0.5037, 0.87], [0.4618, 0.8135], [0.5037, 0.875], [0.4558, 0.8995], [0.4948, 0.8745], [0.6207, 0.821], [0.4363, 0.812], [0.5232, 0.874], [0.4888, 0.9165], [0.5277, 0.795], [0.5247, 0.8735], [0.5682, 0.8185], [0.4888, 0.792], [0.4663, 0.8275], [0.4963, 0.931], [0.3118, 0.909], [0.5052, 0.918], [0.4093, 0.907], [0.5037, 0.7795], [0.4588, 0.8885], [0.5007, 0.883], [0.5307, 0.873], [0.4873, 0.8515], [0.5277, 0.844], [0.4903, 0.85], [0.7811, 0.916], [0.4558, 0.799], [0.4828, 0.8115], [0.3478, 0.8265], [0.4993, 0.82], [0.4933, 0.809], [0.3883, 0.8795], [0.3823, 0.829], [0.4933, 0.841], [0.5862, 0.8615], [0.4963, 0.961], [0.3583, 0.8425], [0.5172, 0.908], [0.5862, 0.809], [0.4993, 0.9325], [0.5067, 0.8105], [0.5127, 0.8195], [0.4843, 0.886], [0.3343, 0.8835], [0.5547, 0.8075], [0.4948, 0.9375], [0.4993, 0.8365], [0.5622, 0.826], [0.6177, 0.873], [0.4843, 0.869], [0.5127, 0.8105], [0.4288, 0.819], [0.4408, 0.8005], [0.5697, 0.858], [0.5247, 0.8835], [0.4873, 0.9425], [0.4993, 0.861], [0.4168, 0.826], [0.4918, 0.792], [0.4063, 0.816], [0.5082, 0.86], [0.5337, 0.856], [0.5292, 0.901], [0.5652, 0.8895], [0.4423, 0.81], [0.3508, 0.9485], [0.3568, 0.931], [0.3118, 0.849], [0.3343, 0.8805], [0.5082, 0.89], [0.5292, 0.7995], [0.3658, 0.803], [0.3988, 0.909], [0.3988, 0.821], [0.3163, 0.8965], [0.4933, 0.7755], [0.5007, 0.8785], [0.5652, 0.8475], [0.5262, 0.8155], [0.6612, 0.8865], [0.5082, 0.764], [0.5532, 0.8825], [0.4783, 0.852], [0.6372, 0.891], [0.5187, 0.9065], [0.4513, 0.8035], [0.5067, 0.9335], [0.5877, 0.824], [0.5037, 0.94], [0.3868, 0.842], [0.6327, 0.838], [0.5247, 0.95], [0.6987, 0.832], [0.3673, 0.8415], [0.5547, 0.885], [0.4048, 0.8735], [0.5052, 0.8075], [0.4918, 0.883], [0.4303, 0.902], [0.5517, 0.8785], [0.5082, 0.85], [0.6072, 0.924], [0.3658, 0.8385], [0.3988, 0.8125], [0.5832, 0.821], [0.4798, 0.7875], [0.3838, 0.828], [0.4078, 0.837], [0.7661, 0.9025], [0.4543, 0.8255], [0.5127, 0.847], [0.4723, 0.816], [0.3043, 0.84], [0.4318, 0.8875], [0.5262, 0.8175], [0.5157, 0.772], [0.5832, 0.8985], [0.4873, 0.8165], [0.5787, 0.817], [0.4768, 0.9135], [0.4993, 0.8425], [0.4963, 0.9045], [0.4138, 0.8205], [0.5412, 0.805], [0.4378, 0.8145], [0.5967, 0.809], [0.5502, 0.818], [0.6372, 0.878], [0.5262, 0.8475], [0.4138, 0.8265], [0.5022, 0.8955], [0.2519, 0.8605], [0.5412, 0.8875], [0.4318, 0.901], [0.5007, 0.953], [0.4903, 0.9285], [0.4783, 0.814], [0.4588, 0.805], [0.6432, 0.8455], [0.3643, 0.926], [0.5907, 0.8305], [0.5187, 0.8265], [0.4138, 0.8245], [0.4393, 0.8035], [0.4933, 0.888], [0.4948, 0.8945], [0.5637, 0.8125], [0.4273, 0.8115], [0.3778, 0.817], [0.4438, 0.8805], [0.5037, 0.8005], [0.5157, 0.819], [0.5202, 0.796], [0.4153, 0.9045], [0.7121, 0.8705], [0.4738, 0.863], [0.5082, 0.793], [0.4993, 0.8565], [0.4948, 0.778], [0.4888, 0.869], [0.5877, 0.803], [0.4978, 0.871], [0.3178, 0.8305], [0.4738, 0.9155], [0.4063, 0.817], [0.6117, 0.8295], [0.5652, 0.8085], [0.6087, 0.826], [0.4873, 0.8445], [0.4558, 0.828], [0.4963, 0.9035], [0.5457, 0.8795], [0.6387, 0.8925], [0.6342, 0.816], [0.4603, 0.8225], [0.5202, 0.9065], [0.5772, 0.8945], [0.4813, 0.8015], [0.5367, 0.887], [0.5442, 0.885], [0.4873, 0.9035], [0.4978, 0.8565], [0.6312, 0.827], [0.4978, 0.979], [0.5637, 0.828], [0.4348, 0.8185], [0.5427, 0.8465], [0.6522, 0.881], [0.4078, 0.8175], [0.2534, 0.861], [0.4993, 0.936], [0.5307, 0.835], [0.5097, 0.862], [0.2819, 0.897], [0.5052, 0.8645], [0.5037, 0.7715], [0.5577, 0.816], [0.4798, 0.8765], [0.5082, 0.867], [0.5472, 0.8815], [0.4903, 0.803], [0.3613, 0.8365], [0.6627, 0.828], [0.5262, 0.8655], [0.6267, 0.877], [0.5907, 0.8115], [0.4828, 0.776], [0.5172, 0.8705], [0.3688, 0.831], [0.4648, 0.8215], [0.4438, 0.89], [0.5157, 0.777], [0.4588, 0.891], [0.3553, 0.842], [0.3043, 0.85], [0.5007, 0.916], [0.4408, 0.8325], [0.5067, 0.861], [0.6237, 0.8115], [0.4888, 0.765], [0.5637, 0.8565], [0.4903, 0.8325], [0.5517, 0.8355], [0.6807, 0.8205], [0.5037, 0.891], [0.5412, 0.84], [0.3823, 0.8155], [0.6177, 0.882], [0.5622, 0.833], [0.3823, 0.822], [0.5067, 0.803], [0.2804, 0.8535], [0.4588, 0.84], [0.6852, 0.8205], [0.6087, 0.843], [0.4393, 0.836], [0.6567, 0.9025], [0.5307, 0.879], [0.6222, 0.8155], [0.5142, 0.8495], [0.5082, 0.784], [0.5757, 0.8255], [0.5247, 0.8095], [0.5037, 0.793], [0.4678, 0.791], [0.5022, 0.9365], [0.4588, 0.8655], [0.4288, 0.8705], [0.3658, 0.8435], [0.6192, 0.832], [0.3793, 0.824], [0.5142, 0.767], [0.4888, 0.8015], [0.3823, 0.9165], [0.6162, 0.831], [0.4843, 0.801], [0.5202, 0.789], [0.5322, 0.83], [0.3838, 0.815], [0.4678, 0.797], [0.4918, 0.866], [0.5022, 0.937], [0.4663, 0.889], [0.6027, 0.851], [0.5727, 0.851], [0.5847, 0.8735], [0.4843, 0.8195], [0.6447, 0.836], [0.4978, 0.77], [0.7331, 0.885], [0.4828, 0.9385], [0.5427, 0.9715], [0.4963, 0.894], [0.6417, 0.895], [0.5217, 0.805], [0.3613, 0.84], [0.3583, 0.833], [0.4948, 0.796], [0.5112, 0.836], [0.4633, 0.7895], [0.4483, 0.848], [0.4648, 0.801], [0.6072, 0.874], [0.4993, 0.9075], [0.7136, 0.8485], [0.5007, 0.882], [0.5367, 0.8425], [0.4693, 0.855], [0.4858, 0.8745], [0.3688, 0.8435], [0.4963, 0.843], [0.5442, 0.802], [0.5157, 0.832], [0.5352, 0.853], [0.4273, 0.9], [0.4603, 0.803], [0.4873, 0.7995], [0.3778, 0.8325], [0.4408, 0.807], [0.5247, 0.8295], [0.5382, 0.881], [0.4483, 0.804], [0.5367, 0.8455], [0.4348, 0.8165], [0.5442, 0.892], [0.4108, 0.8155], [0.5817, 0.851], [0.3088, 0.862], [0.5322, 0.954], [0.4183, 0.8005], [0.2819, 0.8975], [0.4693, 0.821], [0.5202, 0.91], [0.4828, 0.908], [0.7271, 0.85], [0.5817, 0.8345], [0.6327, 0.8355], [0.3103, 0.917]], sp=[], sraf=0, sctx=sc&&sc.getContext('2d');
    function glow(){ var v=glo.v; if(orb){ orb.style.opacity=(glo.s*glo.s*(3-2*glo.s)).toFixed(3); } if(rgl){ rgl.parentNode.style.setProperty('--gl',(75+27*v).toFixed(2)+'%'); rgl.style.opacity=v>0?1:0; gr.classList.toggle('roots-lit',v>0); } if(glo.s>.05&&!sraf) sraf=requestAnimationFrame(spark); }
    function spark(){ sraf=0; if(!sctx) return; var r=sc.getBoundingClientRect(), dpr=Math.min(2,devicePixelRatio||1);
      if(sc.width!==Math.round(r.width*dpr)){ sc.width=Math.round(r.width*dpr); sc.height=Math.round(r.height*dpr); }
      var vis=r.bottom>0&&r.top<innerHeight&&glo.s>.05; sctx.clearRect(0,0,sc.width,sc.height); if(!vis&&!sp.length) return;
      if(vis&&Math.random()<.35) for(var n=0;n<1;n++){ var q=RP[(Math.random()*RP.length)|0]; if(q[1]<.77||Math.random()>glo.s) continue;
        sp.push({x:q[0]*sc.width,y:q[1]*sc.height,vx:(Math.random()-.5)*.12*dpr,vy:-(.08+Math.random()*.22)*dpr,l:0,L:170+Math.random()*160,s:(.7+Math.random()*1.3)*dpr,ph:Math.random()*6.28}); }
      for(var m=sp.length-1;m>=0;m--){ var o=sp[m]; o.l++; o.x+=o.vx+Math.sin(o.ph+o.l*.035)*.12*dpr; o.y+=o.vy; if(o.l>o.L){ sp.splice(m,1); continue; }
        var u=o.l/o.L, f=Math.pow(Math.sin(Math.PI*u),2), gg=sctx.createRadialGradient(o.x,o.y,0,o.x,o.y,o.s*4);
        gg.addColorStop(0,'rgba(255,255,255,'+(.95*f)+')'); gg.addColorStop(.35,'rgba(203,185,238,'+(.6*f)+')'); gg.addColorStop(1,'rgba(126,82,204,0)');
        sctx.fillStyle=gg; sctx.beginPath(); sctx.arc(o.x,o.y,o.s*4,0,6.283); sctx.fill(); }
      sraf=requestAnimationFrame(spark); }
    /* the plant video behind the bushes, played from the pots up to the tips: scrubbed by seeking, like the flight */
    var gv2=gr.querySelector('.gr-v2'), gw2=0, gsk2=false, gvt2={t:0}; var grHdT=0;
    function gg2(){ if(!gv2) return; var d=gv2.duration; if(!d||!isFinite(d)) return; if(!gsk2&&Math.abs(gv2.currentTime-gw2)>.03){ gsk2=true; gv2.currentTime=gw2; } }
    if(gv2){ gv2.pause(); gv2.addEventListener('seeked',function(){ gsk2=false; gg2(); }); gv2.addEventListener('loadedmetadata',gg2); }
    /* the greenhouse film follows the scroll softly, frame by frame (every frame of the file is a keyframe) */
    var gwant=0, gcur=0, graf=0; function gstep(){ graf=0; var d=gv2&&gv2.duration, dd=gwant-gcur; gcur=Math.abs(dd)<.0003?gwant:gcur+dd*.14; if(d&&isFinite(d)){ gw2=Math.min(d-.05,gcur*d); gg2(); } if(gcur!==gwant) graf=requestAnimationFrame(gstep); }
    /* the plant and the bushes are big pictures: fetch and decode them while the browser is idle after load, so the first
       time they come into view does not cost a long frame (a jerk in the middle of the scene) */
    (function(){ var imgs=[].slice.call(gr.querySelectorAll('.gr-strip img,.gr-bg img')); function warm(){ imgs.forEach(function(im){ im.loading='eager'; if(im.decode) im.decode().catch(function(){}); }); }
      var idle=window.requestIdleCallback||function(f){ return setTimeout(f,800); }; function later(){ idle(warm,{timeout:4000}); } if(document.readyState==='complete') later(); else addEventListener('load',later,{once:true}); })();
    var gvt={t:0}; g.set(gc.slice(1),{autoAlpha:0,y:18,filter:'blur(8px)'}); var gbe={e:0}, gbk={k:0}, gbi=$('img',gb); function gbf(){ var k=gbk.k, H=innerHeight;
      gb.style.filter='brightness('+(1.05-.6*k).toFixed(3)+') contrast(.96)'; /* colour graded in the pictures themselves */
      /* each bush has its own depth: nearer ones are softer and travel faster (parallax) */
      gbi.forEach(function(im,i){ var d=+im.dataset.d||.8; var bl=Math.round(((4+6*d)+(10+8*d)*k)/1.5)*1.5; if(im.__bl!==bl){ im.__bl=bl; im.style.filter='blur('+bl+'px)'; } /* a new blur only in 1.5px steps: re-blurring 22 large pictures on every frame stuttered the scroll */ var st=(i%7)*.07, q=Math.max(0,Math.min(1,(gbe.e-st)/(1-.42))), en=1-Math.pow(1-q,3); im.style.translate='0 '+(H*1.25*(1-en)-H*1.05*k*d+H*.58).toFixed(1)+'px'; /* +58% of the screen: the bushes sit lower, under the plant's tip */ }); var e=Math.max(0,Math.min(1,k));
      /* the violet veil deepens as the roots come into view */
      if(gvl){ var dv=Math.max(0,Math.min(1,(k-.22)/.38)); gvl.style.opacity=(dv*dv*(3-2*dv)).toFixed(3); gvl.style.transform='none'; } if(k>0) gv.style.filter='blur('+(7+15*k).toFixed(1)+'px) brightness('+(1-.6*k).toFixed(3)+')'; if(gv2){ var fq=Math.round(k*16)/16, fv='blur('+(6*fq).toFixed(2)+'px) brightness('+(1.1-.62*fq).toFixed(3)+') contrast(1.03) saturate(1.06)'; if(gv2.__f!==fv){ gv2.__f=fv; gv2.style.filter=fv; } } /* in 16 steps, written only when it changes */ } gbf();
    /* after the giant line, whose window ends on this video's first frame, the block lies over the end of that scene (pulled
       up by one screen) and shows only once pinned, so the picture and the video are never seen twice */
    var overBl=false; /* the block now follows the giant line in the normal flow */ if(overBl) gr.classList.add('over-bl');
    /* the scene is built from the roots up and played backwards by the scroll (see below): it opens on the greenhouse
       picture and travels down the plant to its roots */
    var gt=g.timeline({defaults:{ease:'none'},paused:true});
    /* the scene: after the giant line the page goes down into the deep violet; the plant comes in from above until its roots
       are on screen, then the scroll rises along it to the tip while the greenhouse video behind runs from the pots up to
       the tips; at the end the plant and the bushes give way to the video's opening picture of the greenhouse */
    var gsH=function(){ return gs.offsetHeight; };
    gt.fromTo(gs,{y:function(){ return -gsH()+innerHeight*.18; },autoAlpha:1},{y:function(){ return -(gsH()-innerHeight); },autoAlpha:1,duration:.55,ease:'sine.out'},0)
      /* the video and the bushes come in behind as the climb begins; the dark ground lightens on the way up */
      .fromTo(gv2,{autoAlpha:0},{autoAlpha:1,duration:.4,ease:'sine.inOut'},.9)
      /* a blurred deep-violet shade on the left under the captions on the video, so they read over the bright greenhouse */
      .fromTo(gr.querySelector('.gr-read'),{autoAlpha:0},{autoAlpha:1,duration:.4,ease:'sine.inOut'},.6)
      .fromTo(gb,{autoAlpha:0},{autoAlpha:1,duration:.75,ease:'sine.inOut'},.62)
      .fromTo(gbe,{e:0},{e:1,duration:.4,ease:'none',immediateRender:false,onUpdate:gbf},.8)
      .fromTo(gvt2,{t:0},{t:1,duration:2.0,ease:'sine.inOut',immediateRender:false,onUpdate:function(){ gwant=gvt2.t; if(!graf) graf=requestAnimationFrame(gstep); }},.95)
      /* the view keeps rising without a stop: the plant passes its tip and leaves at the bottom as the video ends */
      .to(gs,{y:function(){ return innerHeight*1.1; },duration:2.1,ease:'none'},.85)
      .fromTo(gbk,{k:1},{k:0,duration:1.0,ease:'sine.inOut',immediateRender:false,onUpdate:gbf},.85)
      /* the last stretch: the plant and the bushes step aside and leave the greenhouse picture */
      /* the blurred bushes are not on the opening greenhouse picture: they rise in from below only once the top of the plant
         reaches the middle of the screen (read backwards: they sink out of view before it) */
      /* and they travel with the way down like the plant, a little slower (they are further away): explicit from/to values,
         so re-measuring the scene never freezes them */
      .fromTo(gb,{y:function(){ return innerHeight*.95-.6*(innerHeight*.1+gsH())*(1.6/2.1); }},{y:function(){ return innerHeight*.95; },duration:1.6,ease:'none',immediateRender:false},.85)
      .fromTo(gb,{autoAlpha:1},{autoAlpha:0,duration:.05,ease:'none',immediateRender:false},2.45)
      .to({},{duration:.1}); /* a short beat before the bush video starts (it was .5: on the way down the gradient stood still for about 0.6 of a screen) */
    /* top to bottom: the scroll plays the timeline from its end to its start, with the same soft follow as a 1.2 s scrub */
    gt.progress(1);
    /* coming in: the greenhouse overlaps the end of the giant line and opens out of the same deep violet, a tall gradient
       that thins away as the block reaches the top (no hard edge, no empty violet screen) */
    var grIn=document.createElement('div'); grIn.className='gr-in'; grIn.setAttribute('aria-hidden','true'); gr.appendChild(grIn);
    g.fromTo(grIn,{opacity:.85},{opacity:0,ease:'none',scrollTrigger:{trigger:gr,start:'top bottom',end:'top 45%',scrub:true,invalidateOnRefresh:true}}); /* the greenhouse shows through earlier: the veil clears by the time the block is half way up */
    ST.create({trigger:gr,start:'top top',end:(innerWidth<=760)?'+=260%':'+=371%', /* phones: shorter */pin:true,anticipatePin:0,invalidateOnRefresh:true, /* 420% less the shortened opening beat: the bush video keeps its pace */
      onToggle:function(self){ if(overBl) gr.classList.toggle('live',self.isActive||self.progress>=1); },
      onUpdate:function(self){ g.to(gt,{progress:1-self.progress,duration:1.2,ease:'power3.out',overwrite:true}); },
      onRefresh:function(self){ gt.invalidate(); gt.progress(1-self.progress); }});
    /* the root glow follows the timeline's own clock (a tween at the very end was not rendered reliably while scrubbing) */
    gt.eventCallback('onUpdate',function(){ var t=gt.time(); /* the captions follow the scene's clock directly (so they read right in both directions): the labs line by the
      greenhouse picture, GACP halfway, Swiss Precision by the roots */ (function(){ var sm=function(x){ x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x); };
      var A=[1-sm((t-.45)/.3), sm((t-.65)/.35)*(1-sm((t-1.75)/.35)), sm((t-2.25)/.4)];
      gc.forEach(function(c,i){ var a=A[i]; c.style.opacity=a.toFixed(3); c.style.visibility=a>.005?'visible':'hidden'; c.style.transform='translate3d(0,'+((1-a)*14).toFixed(1)+'px,0)'; c.style.filter=a<.999?'blur('+((1-a)*8).toFixed(1)+'px)':''; }); })(); /* from the climb past the buds on, the plant softens a little into the blurred greenhouse, so it does not stand out hard against it */ var sk=Math.max(0,Math.min(1,(t-1.6)/.6)); sk=sk*sk*(3-2*sk); var bk=Math.max(0,Math.min(1,(t-2.5)/.4)); bk=bk*bk*(3-2*bk); /* soft only on the greenhouse picture; the blur clears quickly once the way down starts */ var sq=Math.round(sk*12)/12, bq=Math.round(bk*12)/12, gsf=sq>0?'blur('+(.6*sq+7*bq).toFixed(2)+'px) brightness('+(1-.14*sq).toFixed(3)+') contrast('+(1-.12*sq).toFixed(3)+') saturate('+(1-.15*sq).toFixed(3)+')':'blur(0px)'; if(gs.__f!==gsf){ gs.__f=gsf; gs.style.filter=gsf; } /* in steps, written only when it changes */ /* the filter layer is kept, so switching the blur on does not cost a long frame */ var dk=t<2.95; if(dk!==gr.classList.contains('hd-dark')) gr.classList.toggle('hd-dark',dk); if(window.__hdTone&&!grHdT){ grHdT=setTimeout(function(){ grHdT=0; window.__hdTone(); },100); } /* the header follows the picture under it, at most ten times a second */ var e=function(x){ x=Math.max(0,Math.min(1,x)); return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2; }; var gfd=gr.querySelector('.gr-fade'); if(gfd) gfd.style.opacity=(e(t/.6)*(1-e((t-1.1)/1.2))).toFixed(3);
      /* first the sparks and a soft light at the root, then the violet fills the roots */
      /* no root glow: the scene now rises from the roots to the tip */ if(glo.v||glo.s){ glo.v=0; glo.s=0; glow(); } }); /* paint the captions for the opening state at once (the labs line is there as the greenhouse comes up, not popping in at the pin) */ gt.eventCallback('onUpdate')(); }

  /* 29. grow, pointer: the layers shift with the cursor by their depth (video least, blurred bushes by their own depth, the
         plant most, the other way), eased; the plant brightens a little while the cursor is over it (alpha-tested) */
  var grp=document.querySelector('.gr'); if(grp&&matchMedia('(hover:hover) and (pointer:fine)').matches){
    $('.gr-bg img',grp).forEach(function(im){ im.style.setProperty('--dd',im.dataset.d||'.8'); });
    var gpm={x:0,y:0}, gpc={x:0,y:0}, praf=0, plant=grp.querySelector('.gr-strip>img:first-child'), pcv=document.createElement('canvas'), pctx=null, lit=false;
    function prep(){ try{ pcv.width=plant.naturalWidth; pcv.height=plant.naturalHeight; pctx=pcv.getContext('2d',{willReadFrequently:true}); pctx.drawImage(plant,0,0); pctx.getImageData(0,0,1,1); }catch(e){ pctx=null; } }
    if(plant){ if(plant.complete) prep(); else plant.addEventListener('load',prep,{once:true}); }
    function over(x,y){ if(!plant) return false; var r=plant.getBoundingClientRect(); if(x<r.left||x>r.right||y<r.top||y>r.bottom) return false;
      if(!pctx) return Math.abs(x-(r.left+r.width/2))<r.width*.3;
      var a=0; try{ a=pctx.getImageData(((x-r.left)/r.width*pcv.width)|0,((y-r.top)/r.height*pcv.height)|0,1,1).data[3]; }catch(e){ return true; } return a>40; }
    function ptick(){ gpc.x+=(gpm.x-gpc.x)*.08; gpc.y+=(gpm.y-gpc.y)*.08; grp.style.setProperty('--px',gpc.x.toFixed(2)+'px'); grp.style.setProperty('--py',gpc.y.toFixed(2)+'px');
      praf=(Math.abs(gpm.x-gpc.x)+Math.abs(gpm.y-gpc.y)>.05)?requestAnimationFrame(ptick):0; }
    grp.addEventListener('pointermove',function(e){ var r=grp.getBoundingClientRect(); gpm.x=((e.clientX-r.left)/r.width-.5)*2*14; gpm.y=((e.clientY-r.top)/r.height-.5)*2*10; if(!praf) praf=requestAnimationFrame(ptick);
      var o=over(e.clientX,e.clientY); if(o!==lit){ lit=o; grp.classList.toggle('plant-lit',o); } });
    grp.addEventListener('pointerleave',function(){ gpm.x=0; gpm.y=0; if(!praf) praf=requestAnimationFrame(ptick); lit=false; grp.classList.remove('plant-lit'); }); }

  /* 26. how we work: pinned; the bubbles turn in a round frame (the video is scrubbed) while the four steps change in turn,
         with dots below the frame; after the reference's rotating object beside stepped text */
  var ob=document.querySelector('.ob'); if(ob){ var ov=ob.querySelector('.ob-v'), osteps=$('.ob-steps>li',ob), odots=$('.ob-dots i',ob), ow=0, os=false, ocur=0;
    ov.pause(); function og(){ var d=ov.duration; if(!d||!isFinite(d)) return; if(!os&&Math.abs(ov.currentTime-ow)>.03){ os=true; ov.currentTime=ow; } }
    ov.addEventListener('seeked',function(){ os=false; og(); }); var oun=function(){ ov.removeAttribute('poster'); }; if(ov.readyState>=2) oun(); else ov.addEventListener('loadeddata',oun,{once:true});
    function ostep(i){ if(i===ocur) return; ocur=i; osteps.forEach(function(li,k){ li.classList.toggle('on',k===i); li.classList.toggle('past',k<i); }); odots.forEach(function(d,k){ d.classList.toggle('on',k===i); }); }
    var ofr=ob.querySelector('.ob-fig');
    ST.create({trigger:ob,start:'top top',end:'+='+(osteps.length*70)+'%',pin:true,scrub:true,anticipatePin:0,
      onUpdate:function(self){ var p=self.progress, d=ov.duration; if(d&&isFinite(d)){ ow=Math.min(d-.05,p*d); og(); }
        ofr.style.setProperty('--rot',(p*90-45).toFixed(1)+'deg'); ostep(Math.min(osteps.length-1,Math.floor(p*osteps.length))); }}); }

  /* 20. cultivation: the scene stands still while the scroll moves through it. The dropper bottle, centred and close, is
         scrubbed and the view travels down it from the dropper's bulb to the base of the bottle; the first text rises
         through the left side and leaves, then the second rises through the right side */
  var cu=document.querySelector('.cu'); if(cu){ var cv=cu.querySelector('.cu-v'), ca=cu.querySelector('.cu-a'), cb=cu.querySelector('.cu-b');
    cv.pause(); var cw=0, cs=false;
    function go(){ var d=cv.duration; if(!d||!isFinite(d)) return; if(!cs&&Math.abs(cv.currentTime-cw)>.03){ cs=true; cv.currentTime=cw; } }
    cv.addEventListener('seeked',function(){ cs=false; go(); });
    var cun=function(){ cv.removeAttribute('poster'); }; if(cv.readyState>=2) cun(); else cv.addEventListener('loadeddata',cun,{once:true});
    var ct=g.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:cu,start:'top top',end:'+=320%',pin:true,scrub:.5,anticipatePin:0,
      onUpdate:function(self){ var p=self.progress, d=cv.duration; if(d&&isFinite(d)){ cw=Math.min(d-.05,p*d); go(); }
        cv.style.objectPosition='50% '+(14+72*p).toFixed(2)+'%'; cu.style.setProperty('--side',p.toFixed(3)); }}});
    ct.fromTo(ca,{yPercent:60,autoAlpha:0},{yPercent:0,autoAlpha:1,duration:.18},0)
      .to(ca,{yPercent:-60,autoAlpha:0,duration:.2},.34)
      .fromTo(cb,{yPercent:60,autoAlpha:0},{yPercent:0,autoAlpha:1,duration:.2},.5)
      .to({},{duration:.3},.7); }

  /* 21. Companies, light: two large outlines of the signifier drift at their own speeds behind the statement, the title a
         little slower than the page and the corner brackets a little faster (parallax depth) */
  var co=document.querySelector('.co'); if(co){ var pr={trigger:co,start:'top bottom',end:'bottom top',scrub:true};
    g.fromTo(co.querySelector('.co-m1'),{yPercent:-18,rotate:-4},{yPercent:22,rotate:4,ease:'none',scrollTrigger:pr});
    g.fromTo(co.querySelector('.co-m2'),{yPercent:30,rotate:6},{yPercent:-30,rotate:-6,ease:'none',scrollTrigger:pr});
    g.fromTo(co.querySelector('.ttl h2'),{y:60},{y:-60,ease:'none',scrollTrigger:pr});
    g.fromTo(co.querySelector('.ttl .lede'),{y:30},{y:-30,ease:'none',scrollTrigger:pr});
    g.fromTo(co.querySelector('.brk'),{scale:.94},{scale:1.06,ease:'none',scrollTrigger:pr}); }

  /* 22. About Us stays pinned when its end is reached and the Pharmacies block slides up over it, while the band beneath
         sinks back (slight scale-down and darkening); the globe drifts slower than the page (parallax) */
  var ax=document.querySelector('.x3d-sec'), px=document.querySelector('.ph-sec');
  if(ax&&px&&(ax.compareDocumentPosition(px)&4)){ var axi=ax.querySelector('.grid'); /* only when Pharmacies comes after About Us */
    ST.create({trigger:ax,start:'bottom bottom',end:function(){ return '+='+innerHeight; },pin:true,pinSpacing:false});
    g.to(axi,{scale:.92,opacity:.35,ease:'none',transformOrigin:'50% 100%',scrollTrigger:{trigger:px,start:'top bottom',end:'top top',scrub:true}});
    var gl=ax.querySelector('.pv'); if(gl) g.fromTo(gl,{y:90},{y:-90,ease:'none',scrollTrigger:{trigger:ax,start:'top bottom',end:'bottom top',scrub:true}}); }

  /* 23. hero picture: the dark version shows through a soft circle that follows the cursor (eased); the headline has a white
         twin inside the same circle, so it stays legible on the dark */
  var hp=document.querySelector('.hero .hpic'); if(hp){ var st2=hp.closest('.stage'), h1=st2.querySelector('h1'), tw=null;
    if(h1){ tw=h1.cloneNode(true); tw.removeAttribute('id'); tw.className='h1w'; tw.setAttribute('aria-hidden','true'); st2.appendChild(tw); }
    function fitTw(){ if(!tw) return; var a=h1.getBoundingClientRect(), b=st2.getBoundingClientRect(), cs=getComputedStyle(h1);
      tw.style.cssText='left:'+(a.left-b.left)+'px;top:'+(a.top-b.top)+'px;width:'+(a.width+2)+'px;max-width:none;font-size:'+cs.fontSize+';line-height:'+cs.lineHeight;
      /* correct for whatever box the twin is placed against: measure it and shift by the difference */
      var t2=tw.getBoundingClientRect(), dx=a.left-t2.left, dy=a.top-t2.top; tw.style.left=(a.left-b.left+dx)+'px'; tw.style.top=(a.top-b.top+dy)+'px';
      tw.style.setProperty('--ox',(a.left-b.left)+'px'); tw.style.setProperty('--oy',(a.top-b.top)+'px'); }
    var tgt={x:0,y:0,r:0}, cur={x:0,y:0,r:0}, R=Math.max(150,Math.min(innerWidth,innerHeight)*.27), raf=0;
    function tick(){ cur.x+=(tgt.x-cur.x)*.07; cur.y+=(tgt.y-cur.y)*.07; cur.r+=(tgt.r-cur.r)*.06;
      st2.style.setProperty('--mx',cur.x.toFixed(1)+'px'); st2.style.setProperty('--my',cur.y.toFixed(1)+'px'); st2.style.setProperty('--mr',cur.r.toFixed(1)+'px');
      raf=(Math.abs(tgt.x-cur.x)+Math.abs(tgt.y-cur.y)+Math.abs(tgt.r-cur.r)>.5)?requestAnimationFrame(tick):0; }
    function kick(){ if(!raf) raf=requestAnimationFrame(tick); }
    /* the lens belongs to the resting first screen: once the scroll starts the stage (headline fading, window opening) it closes
       quickly and the white twin is hidden, so nothing is left doubled over the moving headline */
    var still=function(){ return scrollY<24; };
    st2.addEventListener('pointermove',function(e){ if(!still()) return; var b=st2.getBoundingClientRect(); tgt.x=e.clientX-b.left; tgt.y=e.clientY-b.top; if(cur.r<1){ cur.x=tgt.x; cur.y=tgt.y; } tgt.r=R; kick(); });
    addEventListener('scroll',function(){ var on=still(); if(tw) tw.style.display=on?'':'none'; if(!on&&tgt.r){ tgt.r=0; cur.r=Math.min(cur.r,R*.4); kick(); } },{passive:true});
    st2.addEventListener('pointerleave',function(){ tgt.r=0; kick(); });
    fitTw(); addEventListener('resize',function(){ R=Math.max(150,Math.min(innerWidth,innerHeight)*.27); fitTw(); }); if(document.fonts) document.fonts.ready.then(fitTw); ST.addEventListener('refresh',fitTw); }

  /* 30. pharmacies, after the Europe map: a full-screen dark map that stands still while the scroll moves through it. The
         camera starts close on Kloten (Bogen Pharma) and pulls back to the whole of Switzerland while delivery lines run out
         from Kloten and the partner pharmacies light up, nearest first; then the title rises word by word, the line and the link */
  var phs=document.querySelector('.ph-sec'), phm=phs&&phs.querySelector('.phmap');
  if(phs&&phm&&innerWidth>980){ own(phs); $('.up',phs).forEach(own); phs.classList.add('ph-zoom');
    /* the block lies over the end of the hero (pulled up by one screen, shown only once it is pinned) and starts with the
       hero's last frame; then the Astrasana signifier rises from below as a window onto the map behind it and grows until
       the map fills the screen, as the first screen once did */
    var hv0=document.querySelector('.hero .stage .hv'), win=null, und=null;
    if(hv0){ phs.classList.add('with-win');
      und=document.createElement('div'); und.className='ph-under'; und.setAttribute('aria-hidden','true');
      var uim=document.createElement('img'); uim.src='corporate/img/hero-vial-2-last.webp'; uim.alt=''; und.appendChild(uim); phs.insertBefore(und,phs.firstChild);
      var uSync=function(){ var cs=getComputedStyle(hv0); uim.style.objectPosition=cs.objectPosition; uim.style.mixBlendMode=cs.mixBlendMode; };
      uSync(); addEventListener('resize',uSync);
      win=document.createElement('div'); win.className='ph-win'; var phBox=phm.closest('.ph'); phs.insertBefore(win,phBox); win.appendChild(phBox); }
    /* a soft radial light under the country instead of an outline around it */
    (function(){ var NS='http://www.w3.org/2000/svg', df=phm.querySelector('defs')||phm.insertBefore(document.createElementNS(NS,'defs'),phm.firstChild);
      var rg=document.createElementNS(NS,'radialGradient'); rg.id='ph-glow';
      [['0','#C9B2F2','.8'],['.5','#9A6FE0','.38'],['1','#6A3CC0','0']].forEach(function(a){ var st=document.createElementNS(NS,'stop'); st.setAttribute('offset',a[0]); st.setAttribute('stop-color',a[1]); st.setAttribute('stop-opacity',a[2]); rg.appendChild(st); });
      df.appendChild(rg); var el=document.createElementNS(NS,'ellipse'); el.setAttribute('class','ph-glow'); el.setAttribute('cx','357'); el.setAttribute('cy','236'); el.setAttribute('rx','560'); el.setAttribute('ry','400'); el.setAttribute('fill','url(#ph-glow)');
      phm.insertBefore(el,df.nextSibling); })();
    var phNS='http://www.w3.org/2000/svg', phq=phm.querySelector('.pin.hq'), phh=/translate\(([\d.]+)[ ,]+([\d.]+)/.exec(phq.getAttribute('transform')), KX=+phh[1], KY=+phh[2];
    var phd=$('.d',phm).map(function(c){ var x=+c.getAttribute('cx'), y=+c.getAttribute('cy'); return {el:c,x:x,y:y,r:Math.hypot(x-KX,y-KY)}; }).sort(function(a,b){ return a.r-b.r; });
    var phR=document.createElementNS(phNS,'g'); phR.setAttribute('class','rts'); phm.insertBefore(phR,phd[0].el);
    phd.forEach(function(d){ var l=document.createElementNS(phNS,'path'), mx=(KX+d.x)/2, my=(KY+d.y)/2-d.r*.18;
      l.setAttribute('d','M'+KX+' '+KY+'Q'+mx.toFixed(1)+' '+my.toFixed(1)+' '+d.x+' '+d.y); phR.appendChild(l); d.l=l; d.L=l.getTotalLength(); l.style.strokeDasharray=d.L; l.style.strokeDashoffset=d.L; });
    var phMax=phd[phd.length-1].r, phV1={x:-8,y:-8,w:731,h:474}, ph={t:0,d:0};
    function phView(){ var W=phs.clientWidth, H=phs.clientHeight, ar=W/H, t=ph.t;
      /* end: the whole country on the left, ending a clear gap before the title (measured, so it never runs under it) */
      var tx=phs.querySelector(':scope > h2'), av=tx?Math.min(.66,(tx.offsetLeft-48)/W):.66, s0=.03;
      var ew=731/Math.max(.3,av-s0), eh=ew/ar; if(eh<474/0.8){ eh=474/0.8; ew=eh*ar; } var ex=-8-ew*s0, ey=-8-(eh-474)/2;
      var sw=520, sh=sw/ar, sx=KX-sw/2, sy=KY-sh/2;
      var w=Math.exp(Math.log(sw)+(Math.log(ew)-Math.log(sw))*t), k=(w-sw)/(ew-sw||1);
      phm.setAttribute('viewBox',(sx+(ex-sx)*k).toFixed(2)+' '+(sy+(ey-sy)*k).toFixed(2)+' '+w.toFixed(2)+' '+(w/ar).toFixed(2)); }
    function phGrow(){ var r=ph.d*phMax*1.02; phd.forEach(function(d){ var q=Math.max(0,Math.min(1,(r-d.r)/40)), e=q<.5?2*q*q:1-Math.pow(-2*q+2,2)/2;
      d.l.style.strokeDashoffset=(d.L*(1-Math.min(1,r/(d.r||1)))).toFixed(1); d.el.style.opacity=e.toFixed(3); d.el.style.transform='scale('+(.4+.6*e).toFixed(3)+')'; }); }
    phm.setAttribute('preserveAspectRatio','xMidYMid meet'); phView(); phGrow(); ST.addEventListener('refresh',phView);
    var phT=phs.querySelector(':scope > h2'); phT.innerHTML=phT.innerHTML.split(/([ \t\n\r]+)/).map(function(t){ return !t||/^[ \t\n\r]+$/.test(t)?t:'<span class="fw">'+t+'</span>'; }).join(''); /* words joined by a no-break space stay one piece, so a short word never ends a line and no line starts with a space */
    var phw=$('.fw',phT), phL=[phs.querySelector(':scope > .lede'),phs.querySelector(':scope > .tlink')].filter(Boolean), phP=[phq,phm.querySelector('.lbl')].filter(Boolean);
    var O=win?.85:0;
    var pht=g.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:phs,start:'top top',end:win?'+=340%':'+=260%',pin:true,scrub:1,anticipatePin:0,invalidateOnRefresh:true,onToggle:function(self){ if(win) phs.classList.toggle('live',self.isActive||self.progress>=1); }}});
    if(win){
      /* the window: size S, and the point (AX,AY) of the signifier placed at screen point P (as the hero once had it) */
      var AR=53.6/60.1, AX=.727, AY=.616, wm={a:0,b:0};
      var wPlace=function(){ var W=phs.clientWidth, H=phs.clientHeight, S0=Math.min(W*.4,H*.56,600), S1=Math.hypot(W,H)*5.2, S, px=W/2, py;
        var yA=H+S0*AY*AR*1.05, yB=H*.58+AY*S0*AR*.5;
        if(wm.b<=0){ S=S0; py=yA+(yB-yA)*wm.a; } else { S=S0*Math.exp(Math.log(S1/S0)*wm.b); py=yB+(H/2-yB)*Math.min(1,wm.b*1.4); }
        win.style.setProperty('--rs',S.toFixed(1)+'px'); win.style.setProperty('--rx',(px-AX*S).toFixed(1)+'px'); win.style.setProperty('--ry',(py-AY*S*AR).toFixed(1)+'px');
        win.classList.toggle('on',wm.a>0||wm.b>0); win.classList.toggle('open',wm.b>=.999); phs.classList.toggle('win-open',wm.b>=.999); if(window.__hdTone) window.__hdTone(); };
      wPlace(); addEventListener('resize',wPlace);
      pht.to(wm,{a:1,duration:.3,ease:'power2.out',onUpdate:wPlace},.05)
        .to(wm,{b:1,duration:.4,ease:'power2.in',onUpdate:wPlace},.35); }
    pht.fromTo(phP,{autoAlpha:0,scale:.6,transformOrigin:'50% 100%'},{autoAlpha:1,scale:1,duration:.25,ease:'back.out(2)'},O)
      .to(ph,{t:1,duration:1.4,ease:'sine.inOut',onUpdate:phView},O+.15)
      .to(ph,{d:1,duration:1.4,ease:'sine.in',onUpdate:phGrow},O+.3)
      .fromTo(phw,{autoAlpha:0,yPercent:40},{autoAlpha:1,yPercent:0,duration:.25,stagger:.1,ease:'power2.out'},O+1.5)
      .fromTo(phL,{autoAlpha:0,y:24},{autoAlpha:1,y:0,duration:.3,stagger:.15,ease:'power2.out'},O+2.0)
      .to({},{duration:.4}); }

  /* the pins were made out of page order (the blocks were reordered): measure them again top to bottom */
  ST.sort(function(a,b){ var x=a.pin||a.trigger, y=b.pin||b.trigger; if(!x||!y||x===y) return 0; return x.compareDocumentPosition(y)&4?-1:1; }); ST.refresh();

  /* 24. products: the six categories as a stack of large cards. The list is pinned and each card in turn slides up over the
         one before, which sinks back (smaller, darker); the count on the side follows. Desktop only; phones keep the grid */
  var pl=document.querySelector('.pr .list'); if(pl&&innerWidth>980){ own(pl); var cards=$('li',pl), n=cards.length;
    pl.classList.add('stack');
    cards.forEach(function(li,i){ own(li); li.style.zIndex=i+1; });
    g.set(cards.slice(1),{y:function(){ return innerHeight; }});
    var prs=pl.closest('.pr'); prs.classList.add('stacked');
    var pt=g.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:prs,start:'top top',end:'+='+(n-1)*55+'%',pin:true,scrub:.5,anticipatePin:0}});
    cards.forEach(function(li,i){ if(!i) return; var at=i-1;
      pt.to(li,{y:0,duration:1,ease:'power2.out'},at);
      for(var j=0;j<i;j++) pt.to(cards[j],{scale:1-.05*(i-j),yPercent:-3.2*(i-j),duration:1,ease:'power2.out'},at); }); }

  /* 25. partners: the logo tiles come together like the two halves of the signifier above them: the tiles left of the
         middle slide in from the left, those on the right from the right, turned a little, and settle into the wall as it
         scrolls into view; the middle column rises from below */
  var lw=document.querySelector('.pa .logos:not([aria-hidden])'); if(lw&&!lw.closest('.pa-stage')){ own(lw); var lc=$('li',lw); lc.forEach(own);
    var side=function(li){ var W=lw.clientWidth, c=li.offsetLeft+li.offsetWidth/2-W/2; return Math.abs(c)<li.offsetWidth*.5?0:(c<0?-1:1); };
    var far=function(li){ return Math.abs(li.offsetLeft+li.offsetWidth/2-lw.clientWidth/2)/(lw.clientWidth/2); };
    g.timeline({scrollTrigger:{trigger:lw,start:'top 95%',end:'top 30%',scrub:1,invalidateOnRefresh:true}})
      .fromTo(lc,{x:function(i,li){ var sd=side(li); return sd*innerWidth*(.28+.22*far(li)); },y:function(i,li){ return side(li)?0:90; },
          rotation:function(i,li){ return side(li)*7; },autoAlpha:0},
        {x:0,y:0,rotation:0,autoAlpha:1,duration:1,ease:'power2.inOut',stagger:{each:.04,from:'center'}},0); }

  /* layout settles after fonts and images; measure again */
  addEventListener('load',function(){ ST.refresh(); });
})();
