/* Newsroom (news.html): the cards come up one after another as they scroll into view, the featured picture drifts a
   little with the scroll, and the region filter rearranges the grid smoothly (GSAP Flip). Without GSAP or with reduced
   motion everything is simply shown and the filter switches at once. */
(function(){
  var M=window.Motion, g=M&&M.gsap, ST=M&&M.ScrollTrigger, Flip=window.Flip, reduce=!g||M.reduce;
  var list=document.querySelector('.nr-list'), cards=[].slice.call(document.querySelectorAll('.nr-c')), btns=[].slice.call(document.querySelectorAll('.nr-filter button'));
  if(!list) return;
  /* the first six articles; the button brings in the rest (per filter) */
  var LIM=6, open=false, more=document.querySelector('.nr-load'), moreB=more&&more.querySelector('button'), filt='all';
  function show(){ var n=0; cards.forEach(function(c){ var m=filt==='all'||c.dataset.region===filt; if(m) n++; c.hidden=!m||(!open&&n>LIM); }); if(more) more.hidden=open||n<=LIM; }
  show();
  if(moreB) moreB.addEventListener('click',function(){ var was=cards.filter(function(c){ return c.hidden; }); open=true; show();
    var now=was.filter(function(c){ return !c.hidden; });
    if(!reduce&&now.length) g.fromTo(now,{autoAlpha:0,y:40,filter:'blur(8px)'},{autoAlpha:1,y:0,filter:'blur(0px)',duration:.8,ease:'power3.out',stagger:.07,clearProps:'filter'});
    if(ST) ST.refresh(); if(now[0]){ var a=now[0].querySelector('a'); if(a) a.focus({preventScroll:true}); } });
  if(!reduce&&ST){
    g.set(cards,{autoAlpha:0,y:40});
    ST.batch(cards,{start:'top 92%',once:true,onEnter:function(b){ g.to(b,{autoAlpha:1,y:0,duration:.8,ease:'power3.out',stagger:.09,overwrite:true}); }});
    var fi=document.querySelector('.nr-feat .nr-img img');
    if(fi) g.fromTo(fi,{yPercent:-4},{yPercent:4,ease:'none',scrollTrigger:{trigger:'.nr-feat',start:'top bottom',end:'bottom top',scrub:true}});
  }
  btns.forEach(function(b){ b.addEventListener('click',function(){
    var f=b.dataset.f; btns.forEach(function(x){ x.setAttribute('aria-pressed',x===b?'true':'false'); });
    var state=(!reduce&&Flip)?Flip.getState(cards):null;
    filt=f; show(); cards.forEach(function(c){ if(!c.hidden&&!reduce) g.set(c,{autoAlpha:1,y:0}); });
    if(state) Flip.from(state,{duration:.6,ease:'power3.inOut',absolute:true,scale:true,
      onEnter:function(els){ return g.fromTo(els,{autoAlpha:0,scale:.94},{autoAlpha:1,scale:1,duration:.5,ease:'power2.out'}); },
      onLeave:function(els){ return g.to(els,{autoAlpha:0,scale:.94,duration:.35,ease:'power2.in'}); },
      onComplete:function(){ if(ST) ST.refresh(); }});
    else if(ST) ST.refresh(); }); });
})();
/* article pages: the section list lights the section being read and scrolls to one when clicked */
(function(){
  var toc=document.querySelector('.ar-toc'); if(!toc||!('IntersectionObserver' in window)) return;
  var links=[].slice.call(toc.querySelectorAll('a')), hs=links.map(function(a){ return document.getElementById(a.getAttribute('href').slice(1)); });
  function set(i){ links.forEach(function(a,k){ a.classList.toggle('on',k===i); }); }
  function pick(){ var y=innerHeight*.35, cur=0; hs.forEach(function(h,k){ if(h&&h.getBoundingClientRect().top<y) cur=k; }); set(cur); }
  addEventListener('scroll',pick,{passive:true}); pick();
  links.forEach(function(a,k){ a.addEventListener('click',function(e){ var h=hs[k]; if(!h) return; e.preventDefault();
    var y=h.getBoundingClientRect().top+scrollY-120; if(window.Motion&&Motion.lenis) Motion.lenis.scrollTo(y,{duration:1.1}); else scrollTo({top:y,behavior:'smooth'}); }); });
})();
