/* Pill navigation for the glass header (wide screens), in the manner of a "pill nav":
   - hover fill: a pill of colour rises from below the label and the label rolls up to a second copy of itself;
   - bounce and stretch: the hovered pill widens a little and settles with a spring;
   - indicator: a dot under the item of the current page, and on the home page under the block that is on screen;
   - intro: on load the logo comes in, then the items slide out from it one by one.
   Phones keep the menu button. With reduced motion only the fill and the dot stay, without movement. */
(function(){
  var nav=document.querySelector('.hd nav#menu'); if(!nav) return;
  var wide=matchMedia('(min-width:981px)'), reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var links=[].slice.call(nav.querySelectorAll('a')).filter(function(a){ return !a.closest('.hd-lang'); });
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
  (function(){ var f=location.pathname.split('/').pop()||'index.html', key=/^news(-.*)?\.html$/.test(f)?'news.html':f;
    links.forEach(function(a){ if(!page&&a.getAttribute('href')===key&&key!=='index.html'){ a.setAttribute('aria-current','page'); page=a; } }); })();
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
      if(g){ /* the spring runs on CSS variables read by the separate 'scale' property, so it never fights the intro's slide (which uses transform) and no item is left faded or shifted */ var sp=a.__sp||(a.__sp={x:1,y:1}); g.killTweensOf(sp); g.fromTo(sp,{x:1.12,y:.92},{x:1,y:1,duration:.9,ease:'elastic.out(1.3,0.32)',onUpdate:function(){ a.style.setProperty('--pnx',sp.x.toFixed(4)); a.style.setProperty('--pny',sp.y.toFixed(4)); }}); } });
  });
  /* intro: the logo, then the items from left to right */
  function intro(){ var pt=false; try{ pt=sessionStorage.getItem('pt-nav')==='1'; sessionStorage.removeItem('pt-nav'); }catch(x){}
    if(pt||reduce||!wide.matches||!g) return; /* arriving by the menu's page slide: the header is already on screen, so no intro */ var logo=document.querySelector('.hd .logo');
    var tl=g.timeline({defaults:{ease:'power3.out'}});
    if(logo) tl.from(logo,{scale:.6,autoAlpha:0,duration:.6},0);
    tl.from(links,{x:-18,autoAlpha:0,duration:.55,stagger:.05,clearProps:'transform,opacity,visibility'},.15)
      .add(function(){ g.set(links,{clearProps:'opacity,visibility,x'}); place(cur); spyUpdate(); }); }
  /* dropdowns as on the current site: About Us (the group's pages) and Medical Cannabis (patients, pharmacies, doctors,
     cultivation, research, newsroom), each in a glass panel opened on hover or focus; every item carries an arrow in a
     small glass circle (a slanted one for the pages that are still on astrasana.ch). On phones the items are listed in
     the open menu under their heading. */
  var LIVE='https://www.astrasana.ch/en/';
  var DD={about:[['About Us','./#about','3d'],['Team & Career','team.html']],
          med:[['Patients','medical-cannabis.html'],['Pharmacies','pharmacies.html'],['Doctors','doctors.html'],['Cultivation','cultivation.html'],['Research','research.html']]};
  var file=location.pathname.split('/').pop()||'index.html', isNews=/^news(-.*)?\.html$/.test(file);
  var ARR='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>', EXT='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11l6-6M6 5h5v5"/></svg>';
  function item(it,cls){ var ext=/^https?:/.test(it[1]), here=!ext&&(it[1]===file||(it[1]==='news.html'&&isNews));
    return '<a class="'+cls+'" href="'+it[1]+'"'+(ext?' target="_blank" rel="noopener"':'')+(here?' aria-current="page"':'')+'><span>'+it[0].replace('&','&amp;')+(ext?'<span class="vh"> (astrasana.ch, opens in a new tab)</span>':'')+(it[2]?'<span class="pn-3d" aria-hidden="true">3D</span><span class="vh"> (with a 3D story)</span>':'')+'</span></a>'; }
  var panels=[];
  [].slice.call(nav.querySelectorAll('a.dd-t')).forEach(function(t){ var key=t.getAttribute('data-dd'), list=DD[key]; if(!list) return;
    var dd=document.createElement('div'); dd.className='pn-dd'; dd.id='pn-dd-'+key; dd.setAttribute('role','menu');
    dd.innerHTML=list.map(function(it){ return item(it,''); }).join(''); document.body.appendChild(dd);
    /* phones: the same items under the heading in the open menu */
    var sub=document.createElement('div'); sub.className='pn-sub'; sub.innerHTML=list.map(function(it){ return item(it,'pn-s'); }).join(''); t.insertAdjacentElement('afterend',sub);
    var chev=document.createElement('i'); chev.className='pn-chev'; chev.setAttribute('aria-hidden','true'); t.appendChild(chev);
    t.setAttribute('aria-haspopup','true'); t.setAttribute('aria-expanded','false'); t.setAttribute('aria-controls',dd.id);
    if(!page&&list.some(function(it){ return it[1]===file||(it[1]==='news.html'&&isNews); })) page=t;
    var shut=0;
    function pos(){ var r=t.getBoundingClientRect(), hb=nav.getBoundingClientRect(); dd.style.left=Math.round(r.left+r.width/2)+'px'; dd.style.minWidth=t.offsetWidth+'px'; dd.style.width='max-content'; dd.style.top=Math.round(Math.max(r.bottom,hb.bottom)+10)+'px'; }
    function hide(){ dd.classList.remove('on'); t.classList.remove('dd-on'); t.setAttribute('aria-expanded','false'); }
    function open(){ if(!wide.matches) return; clearTimeout(shut); panels.forEach(function(o){ if(o.dd!==dd) o.hide(); }); pos(); dd.classList.add('on'); t.classList.add('dd-on'); t.setAttribute('aria-expanded','true'); }
    function close(){ shut=setTimeout(hide,170); }
    [t,dd].forEach(function(el){ el.addEventListener('pointerenter',open); el.addEventListener('pointerleave',close); el.addEventListener('focusin',open); el.addEventListener('focusout',close); });
    panels.push({dd:dd,t:t,pos:pos,hide:hide}); });
  addEventListener('keydown',function(e){ if(e.key!=='Escape') return; panels.forEach(function(o){ if(o.dd.classList.contains('on')){ o.hide(); o.t.focus(); } }); });
  addEventListener('scroll',function(){ panels.forEach(function(o){ if(o.dd.classList.contains('on')) o.pos(); }); },{passive:true});
  addEventListener('resize',function(){ panels.forEach(function(o){ if(o.dd.classList.contains('on')) o.pos(); }); });
  function start(){ spyUpdate(); intro(); setTimeout(spyUpdate,900); }
  if(document.readyState==='complete') start(); else addEventListener('load',start);
})();
