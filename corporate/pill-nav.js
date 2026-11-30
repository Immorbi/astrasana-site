/* Pill navigation for the glass header (wide screens), in the manner of a "pill nav":
   - hover fill: a pill of colour rises from below the label and the label rolls up to a second copy of itself;
   - bounce and stretch: the hovered pill widens a little and settles with a spring;
   - indicator: a dot under the item of the current page, and on the home page under the block that is on screen;
   - intro: on load the logo comes in, then the items slide out from it one by one.
   Phones keep the menu button. With reduced motion only the fill and the dot stay, without movement. */
(function(){
  var nav=document.querySelector('.hd nav#menu'); if(!nav) return;
  var wide=matchMedia('(min-width:981px)'), reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var links=[].slice.call(nav.querySelectorAll('a'));
  /* each label gets a rolling copy and a fill under it (the Contact pill keeps its own solid look) */
  links.forEach(function(a){ if(a.querySelector('.pn-l')) return;
    var t=null; for(var i=0;i<a.childNodes.length;i++){ var n=a.childNodes[i]; if(n.nodeType===3&&n.nodeValue.trim()){ t=n; break; } }
    if(!t) return; var txt=t.nodeValue.trim();
    var l=document.createElement('span'); l.className='pn-l'; l.innerHTML='<span class="pn-a"></span><span class="pn-b" aria-hidden="true"></span>';
    l.firstChild.textContent=txt; l.lastChild.textContent=txt; a.replaceChild(l,t);
    var f=document.createElement('i'); f.className='pn-f'; f.setAttribute('aria-hidden','true'); a.insertBefore(f,a.firstChild);
    a.classList.add('pn'); });
  /* the dot */
  var dot=document.createElement('i'); dot.className='pn-dot'; dot.setAttribute('aria-hidden','true'); nav.appendChild(dot);
  var cur=null;
  function place(a){ cur=a; if(!a||!wide.matches){ dot.style.opacity=0; return; }
    var r=a.getBoundingClientRect(), nr=nav.getBoundingClientRect();
    dot.style.opacity=1; dot.style.transform='translate3d('+(r.left-nr.left+r.width/2-2.5).toFixed(1)+'px,0,0)'; }
  var page=nav.querySelector('a[aria-current="page"]');
  /* on the home page the dot follows the block on screen: the links to #about, #partners, #news (and Pharmacies) */
  var spy=links.map(function(a){ var h=a.getAttribute('href')||''; var id=h.charAt(0)==='#'?h.slice(1):(/pharmacies\.html$/.test(h)?'pharmacies':''); var s=id&&document.getElementById(id); return s?{a:a,s:s}:null; }).filter(Boolean);
  /* only the current page is marked; on the home page no dot follows the blocks */
  function spyUpdate(){ if(page){ place(page); return; } place(null); return; var best=null, y=innerHeight*.45;
    spy.forEach(function(o){ var r=o.s.getBoundingClientRect(); if(r.top<=y&&r.bottom>y) best=o.a; });
    if(best!==cur) place(best); }
  addEventListener('scroll',spyUpdate,{passive:true}); addEventListener('resize',function(){ place(cur); spyUpdate(); });
  /* bounce and stretch on hover: a spring on the pill's width (GSAP's elastic ease when there, a CSS overshoot otherwise) */
  var g=window.gsap||(window.Motion&&Motion.gsap);
  links.forEach(function(a){ if(a.classList.contains('contact')) return;
    a.addEventListener('pointerenter',function(){ if(!wide.matches||reduce) return;
      if(g){ g.killTweensOf(a); g.fromTo(a,{scaleX:1.12,scaleY:.92},{scaleX:1,scaleY:1,duration:.9,ease:'elastic.out(1.3,0.32)'}); } });
  });
  /* intro: the logo, then the items from left to right */
  function intro(){ if(reduce||!wide.matches||!g) return; var logo=document.querySelector('.hd .logo');
    var tl=g.timeline({defaults:{ease:'power3.out'}});
    if(logo) tl.from(logo,{scale:.6,autoAlpha:0,duration:.6},0);
    tl.from(links,{x:-18,autoAlpha:0,duration:.55,stagger:.05,clearProps:'transform,opacity,visibility'},.15)
      .add(function(){ place(cur); spyUpdate(); }); }
  function start(){ spyUpdate(); intro(); setTimeout(spyUpdate,900); }
  if(document.readyState==='complete') start(); else addEventListener('load',start);
})();
