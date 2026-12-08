/* Inner pages: a section marked .hx turns its cards into a horizontal track. On wide screens the section stays in
   place and the cards travel sideways while the page is scrolled. Phones, tablets and reduced motion keep the plain grid.
   (The slide-over between pages is CSS only: @view-transition in v2.css.) */
(function(){
  var M=window.Motion; if(!M||M.reduce||!document.body.classList.contains('sub')) return;
  var g=M.gsap;
  function init(){ g.matchMedia().add('(min-width:981px)',function(){
    var hx=[].slice.call(document.querySelectorAll('main section.hx')); if(!hx.length) return;
    document.documentElement.classList.add('stk');
    hx.forEach(function(s){
      var track=s.querySelector('.lp-grid'); if(!track) return;
      var dist=function(){ return Math.max(0,track.scrollWidth-s.clientWidth+parseFloat(getComputedStyle(s).paddingLeft)); };
      g.to(track,{x:function(){ return -dist(); },ease:'none',scrollTrigger:{trigger:s,start:'center center',end:function(){ return '+='+dist(); },pin:true,scrub:.6,invalidateOnRefresh:true,anticipatePin:1}});
    });
    M.ScrollTrigger.refresh();
    return function(){ document.documentElement.classList.remove('stk'); };
  }); }
  if(document.readyState==='complete') init(); else addEventListener('load',init);
})();
