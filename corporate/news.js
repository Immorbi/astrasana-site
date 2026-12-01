/* Newsroom (news.html): the cards come up one after another as they scroll into view, the featured picture drifts a
   little with the scroll, and the region filter rearranges the grid smoothly (GSAP Flip). Without GSAP or with reduced
   motion everything is simply shown and the filter switches at once. */
(function(){
  var M=window.Motion, g=M&&M.gsap, ST=M&&M.ScrollTrigger, Flip=window.Flip, reduce=!g||M.reduce;
  var list=document.querySelector('.nr-list'), cards=[].slice.call(document.querySelectorAll('.nr-c')), btns=[].slice.call(document.querySelectorAll('.nr-filter button'));
  if(!list) return;
  if(!reduce&&ST){
    g.set(cards,{autoAlpha:0,y:40});
    ST.batch(cards,{start:'top 92%',once:true,onEnter:function(b){ g.to(b,{autoAlpha:1,y:0,duration:.8,ease:'power3.out',stagger:.09,overwrite:true}); }});
    var fi=document.querySelector('.nr-feat .nr-img img');
    if(fi) g.fromTo(fi,{yPercent:-4},{yPercent:4,ease:'none',scrollTrigger:{trigger:'.nr-feat',start:'top bottom',end:'bottom top',scrub:true}});
  }
  btns.forEach(function(b){ b.addEventListener('click',function(){
    var f=b.dataset.f; btns.forEach(function(x){ x.setAttribute('aria-pressed',x===b?'true':'false'); });
    var state=(!reduce&&Flip)?Flip.getState(cards):null;
    cards.forEach(function(c){ c.hidden=!(f==='all'||c.dataset.region===f); if(!c.hidden&&!reduce) g.set(c,{autoAlpha:1,y:0}); });
    if(state) Flip.from(state,{duration:.6,ease:'power3.inOut',absolute:true,scale:true,
      onEnter:function(els){ return g.fromTo(els,{autoAlpha:0,scale:.94},{autoAlpha:1,scale:1,duration:.5,ease:'power2.out'}); },
      onLeave:function(els){ return g.to(els,{autoAlpha:0,scale:.94,duration:.35,ease:'power2.in'}); },
      onComplete:function(){ if(ST) ST.refresh(); }});
    else if(ST) ST.refresh(); }); });
})();
