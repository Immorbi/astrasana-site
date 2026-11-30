/* The vial and the hand (homepage): the section is pinned; with the scroll the vial glides down, upright, into the palm and
   its shadow gathers under it. Without GSAP or with reduced motion the vial simply stands in the hand. */
(function(){
  var sec=document.querySelector('.drop'); if(!sec) return;
  /* on wide screens the scene is played inside the pinned pharmacies block (corporate/v2.js) */
  if(sec.classList.contains('in-ph')) return;
  var M=window.Motion; if(!M||M.reduce||!M.gsap||!M.ScrollTrigger) return;
  var g=M.gsap, vial=sec.querySelector('.drop-vial'), hand=sec.querySelector('.drop-hand'), shadow=sec.querySelector('.drop-shadow'), txt=sec.querySelector('.drop-txt'), refl=sec.querySelector('.drop-refl');
  var nar=function(){ return innerWidth<760; }, stage=sec.querySelector('.drop-stage');
  /* the vial starts below the text on a phone and below the fixed header otherwise, never above the section's edge */
  var room=function(){
    var top=nar()&&txt?txt.offsetTop+txt.offsetHeight+28:84;
    return Math.max(0,stage.offsetTop+vial.offsetTop-top);
  };
  var hi=function(){ return -Math.min(innerHeight*.42,room()); };
  g.set(vial,{y:hi}); g.set(shadow,{scale:.3,opacity:0});
  var tl=g.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:sec,start:'top top',end:'+=230%',pin:true,scrub:.8,anticipatePin:1,invalidateOnRefresh:true}});
  if(txt) tl.fromTo(txt,{autoAlpha:0,y:30},{autoAlpha:1,y:0,duration:.2,ease:'power2.out'},0);
  /* the title: the glass word gets its sheen across while the vial falls; the other words come up from pale lilac to ink */
  var dg=sec.querySelector('.dg'), dw=[].slice.call(sec.querySelectorAll('.dw')), lede=sec.querySelector('.drop-l');
  if(dg) tl.fromTo(dg,{'--sx':'-40%'},{'--sx':'140%',duration:.8,ease:'sine.inOut'},0);
  if(dw.length) tl.fromTo(dw,{color:'#DCD2EE'},{color:'#1A063A',duration:.22,stagger:.14,ease:'power1.out'},.18);
  if(lede) tl.fromTo(lede,{autoAlpha:0,y:12},{autoAlpha:1,y:0,duration:.2,ease:'power2.out'},.5);
  /* the vial simply glides down into the palm, upright, and its shadow gathers under it */
  tl.fromTo([vial,refl].filter(Boolean),{y:hi},{y:0,duration:.85,ease:'sine.inOut',immediateRender:true},0)
    .to(shadow,{scale:1,opacity:.9,duration:.85,ease:'sine.in'},0)
    /* the skin shows through the glass only as the vial nears the palm */
    .fromTo(refl,{opacity:0},{opacity:1,duration:.3,ease:'sine.in'},.6)
    .to({},{duration:.15})
    /* then the next block (the globe) slides up over the scene, which settles back a little and dims under it */
    .to([stage,txt].filter(Boolean),{scale:.93,autoAlpha:.45,duration:.77,ease:'power1.in',transformOrigin:'50% 30%'},1);
  /* this pin was made after the ones further down the page: measure them again in page order */
  M.ScrollTrigger.sort(function(a,b){ var x=a.pin||a.trigger, y=b.pin||b.trigger; if(!x||!y||x===y) return 0; return x.compareDocumentPosition(y)&4?-1:1; }); M.ScrollTrigger.refresh();
})();
