/* The vial and the hand (homepage): the section is pinned; with the scroll the vial comes smoothly down into the palm
   and its shadow on the palm grows as it comes. Without GSAP or with reduced
   motion the vial simply stands in the hand. */
(function(){
  var sec=document.querySelector('.drop'); if(!sec) return;
  var M=window.Motion; if(!M||M.reduce||!M.gsap||!M.ScrollTrigger) return;
  var g=M.gsap, vial=sec.querySelector('.drop-vial'), hand=sec.querySelector('.drop-hand'), shadow=sec.querySelector('.drop-shadow'), txt=sec.querySelector('.drop-txt');
  var nar=function(){ return innerWidth<760; }, hi=function(){ return -(innerHeight*(nar()?.24:.42)); };
  g.set(vial,{y:hi}); var sway={k:0}; g.set(shadow,{scale:.3,opacity:0});
  /* the vial comes down into the palm, slowing as it arrives */
  var tl=g.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:sec,start:'top top',end:'+=150%',pin:true,scrub:.8,anticipatePin:1,invalidateOnRefresh:true}});
  tl.fromTo(txt,{autoAlpha:0,y:30},{autoAlpha:1,y:0,duration:.2,ease:'power2.out'},0)
    .to(vial,{y:0,duration:.85,ease:'power2.inOut'},0)
    /* a gentle sway from side to side on the way down, dying out as it reaches the palm */
    .to(sway,{k:1,duration:.85,ease:'none',onUpdate:function(){ var k=sway.k; g.set(vial,{rotation:Math.sin(k*Math.PI*4)*5*(1-k)*(1-k)}); }},0)
    .to(shadow,{scale:1,opacity:.9,duration:.85,ease:'power2.in'},0)
    .to({},{duration:.15});
  /* this pin was made after the ones further down the page: measure them again in page order */
  M.ScrollTrigger.sort(function(a,b){ var x=a.pin||a.trigger, y=b.pin||b.trigger; if(!x||!y||x===y) return 0; return x.compareDocumentPosition(y)&4?-1:1; }); M.ScrollTrigger.refresh();
})();
