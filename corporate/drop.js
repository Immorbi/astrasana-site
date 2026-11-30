/* The vial and the hand (homepage): the section is pinned; with the scroll the vial floats down turning about its own axis
   (a flat picture, so the turn is drawn as its width closing and opening), straightens, drops into the palm, lands with a
   small bounce while the hand gives a little, and its shadow on the palm grows as it comes. Without GSAP or with reduced
   motion the vial simply stands in the hand. */
(function(){
  var sec=document.querySelector('.drop'); if(!sec) return;
  var M=window.Motion; if(!M||M.reduce||!M.gsap||!M.ScrollTrigger) return;
  var g=M.gsap, vial=sec.querySelector('.drop-vial'), hand=sec.querySelector('.drop-hand'), shadow=sec.querySelector('.drop-shadow'), txt=sec.querySelector('.drop-txt');
  var turn={a:0};
  function flip(){ var c=Math.cos(turn.a); g.set(vial,{scaleX:(Math.abs(c)*.86+.14)*(c<0?-1:1)}); }
  var nar=function(){ return innerWidth<760; }, stage=sec.querySelector('.drop-stage');
  /* how high the vial starts: never above the section's top edge (it would be cut off there) nor under the fixed header */
  var room=function(){ return Math.max(0,stage.offsetTop+vial.offsetTop-(nar()?84:110)); };
  var hi=function(){ return -Math.min(innerHeight*(nar()?.22:.4),room()); };
  g.set(vial,{y:hi,rotation:-24}); g.set(shadow,{scale:.25,opacity:0}); flip();
  var tl=g.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:sec,start:'top top',end:'+=170%',pin:true,scrub:.6,anticipatePin:1,invalidateOnRefresh:true}});
  if(txt) tl.fromTo(txt,{autoAlpha:0,y:30},{autoAlpha:1,y:0,duration:.18,ease:'power2.out'},0);
  tl/* floating and turning, still well above the hand */
    .to(turn,{a:Math.PI*4,duration:.62,ease:'sine.inOut',onUpdate:flip},0)
    .to(vial,{y:function(){ return hi()*.5; },rotation:10,duration:.62,ease:'sine.inOut'},0)
    /* the last half turn settles it upright, then it drops */
    .to(turn,{a:Math.PI*5,duration:.16,ease:'power2.out',onUpdate:flip},.62)
    .to(vial,{rotation:0,duration:.16,ease:'power2.out'},.62)
    .to(vial,{y:0,duration:.14,ease:'power3.in'},.7)
    .to(shadow,{scale:1,opacity:.9,duration:.3,ease:'power2.in'},.54)
    /* landing: the vial gives a small bounce and the hand dips with it */
    .to(vial,{y:-14,scaleY:.97,duration:.05,ease:'power2.out'},.84)
    .to(vial,{y:0,scaleY:1,duration:.05,ease:'power2.in'},.89)
    .to(hand,{y:7,duration:.05,ease:'power2.out'},.84)
    .to(hand,{y:0,duration:.08,ease:'power2.inOut'},.89)
    .to({},{duration:.1});
  /* this pin was made after the ones further down the page: measure them again in page order */
  M.ScrollTrigger.sort(function(a,b){ var x=a.pin||a.trigger, y=b.pin||b.trigger; if(!x||!y||x===y) return 0; return x.compareDocumentPosition(y)&4?-1:1; }); M.ScrollTrigger.refresh();
})();
