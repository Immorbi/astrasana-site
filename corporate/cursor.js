/* A cursor for the first page: a light violet disc follows the pointer and names the block it is over ("Pharmacies",
   "Cultivation" ...); a click on the block (not on its own links) opens that part of the site. It shrinks away over
   links, buttons and the menu, and is off on touch screens and with reduced motion. */
(function(){
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var MAP=[['.phx','Pharmacies','pharmacies.html'],['.bl','Cultivation','cultivation.html'],
    ['.gr','Cultivation','cultivation.html'],['#about','About us','about-us/'],['#partners','Partners','partners.html'],['#news','News','news.html']];
  var el=document.createElement('div'); el.className='ccur'; el.setAttribute('aria-hidden','true'); el.innerHTML='<span></span>'; document.body.appendChild(el);
  var lab=el.firstChild, x=-200, y=-200, cx=x, cy=y, on=false, cur=null, raf=0;
  function find(t){ if(!t||!t.closest) return null; if(t.closest('a,button,input,select,textarea,label,.nav,header,nav,[data-nocur],.globe')) return 'skip'; /* the globe is dragged, not clicked through */
    for(var i=0;i<MAP.length;i++){ var s=t.closest(MAP[i][0]); if(s) return MAP[i]; } return null; }
  function tick(){ raf=0; cx+=(x-cx)*.2; cy+=(y-cy)*.2; el.style.transform='translate3d('+cx.toFixed(1)+'px,'+cy.toFixed(1)+'px,0)';
    if(Math.abs(x-cx)>.3||Math.abs(y-cy)>.3) raf=requestAnimationFrame(tick); }
  addEventListener('pointermove',function(e){ x=e.clientX; y=e.clientY; if(!on){ cx=x; cy=y; }
    var f=find(e.target); cur=(f&&f!=='skip')?f:null; var show=!!cur; if(show&&lab.textContent!==cur[1]) lab.textContent=cur[1];
    if(show!==on){ on=show; el.classList.toggle('on',on); document.documentElement.classList.toggle('ccur-on',on); }
    if(!raf) raf=requestAnimationFrame(tick); },{passive:true});
  document.addEventListener('mouseleave',function(){ on=false; el.classList.remove('on'); document.documentElement.classList.remove('ccur-on'); });
  document.addEventListener('click',function(e){ var f=find(e.target); if(!f||f==='skip'||!f[2]) return;
    if(f[2].charAt(0)==='#'){ var t=document.querySelector(f[2]); if(t){ e.preventDefault(); var ly=t._landY&&t._landY(); if(window.Motion&&Motion.lenis) Motion.lenis.scrollTo(ly!=null?ly:t); else t.scrollIntoView({behavior:'smooth'}); } }
    else location.href=f[2]; });
})();
