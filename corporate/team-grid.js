/* Team grid with department filters (in the manner of a "portrait grid with filters and a current focus"): one grid of
   every portrait, a row of department pills above it, and the person under the pointer in focus while the others
   step back. A filter change lets the leaving portraits fade out and the staying ones glide to their new places (FLIP).
   Built from the groups in the page, which stay as they are without JS. */
(function(){
  var groups=[].slice.call(document.querySelectorAll('.tm-g')); if(!groups.length) return;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sec=document.createElement('section'); sec.className='tg grid sec'; sec.setAttribute('aria-label','Our team');
  var bar=document.createElement('div'); bar.className='tg-f'; bar.setAttribute('role','group'); bar.setAttribute('aria-label','Filter by department');
  var ul=document.createElement('ul'); ul.className='tg-ps';
  var cards=[], deps=[];
  groups.forEach(function(g,gi){ var h=g.querySelector('h2'), name=h?h.textContent.trim():'Team'; deps.push(name);
    [].slice.call(g.querySelectorAll('.tm-p')).forEach(function(li){
      var c=li.cloneNode(true); c.className='tg-p'; c.dataset.dep=gi; c.removeAttribute('style');
      var tag=document.createElement('span'); tag.className='tg-d'; tag.textContent=name; c.appendChild(tag);
      c.tabIndex=0; ul.appendChild(c); cards.push(c); }); });
  function pill(label,val,count){ var b=document.createElement('button'); b.type='button'; b.className='tg-b'; b.dataset.v=val;
    b.innerHTML='<i class="tg-fl" aria-hidden="true"></i><span class="tg-l"><span class="tg-a"></span><span class="tg-c" aria-hidden="true"></span></span><em></em>';
    b.querySelector('.tg-a').textContent=label; b.querySelector('.tg-c').textContent=label; b.lastChild.textContent=count; b.setAttribute('aria-pressed','false'); bar.appendChild(b); return b; }
  var pills=[pill('All','all',cards.length)];
  deps.forEach(function(d,i){ pills.push(pill(d,String(i),cards.filter(function(c){ return c.dataset.dep===String(i); }).length)); });
  var live=document.createElement('p'); live.className='vh'; live.setAttribute('aria-live','polite');
  sec.appendChild(bar); sec.appendChild(ul); sec.appendChild(live);
  groups[0].parentNode.insertBefore(sec,groups[0]); document.body.classList.add('has-tg');
  /* the filter row is a liquid-glass capsule like the header, with the menu's pills inside */
  var wrap=document.createElement('div'); wrap.className='tg-fw'; bar.parentNode.insertBefore(wrap,bar); wrap.appendChild(bar);
  function glass(){ if(window.LiquidGlass) LiquidGlass.attach(bar,{bezel:13,depth:34,split:.55,blur:6,tint:'rgba(255,255,255,.66)'}); }
  if(window.LiquidGlass) glass(); else addEventListener('load',glass);
  var cur='all';
  function apply(v){ if(v===cur&&v!=='init') return; if(v==='init') v='all';
    var first=new Map(); cards.forEach(function(c){ if(!c.hidden) first.set(c,c.getBoundingClientRect()); });
    cur=v; pills.forEach(function(b){ var on=b.dataset.v===v; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on?'true':'false'); });
    var shown=0;
    cards.forEach(function(c){ var keep=v==='all'||c.dataset.dep===v; if(keep) shown++;
      if(!keep&&!c.hidden){ c.hidden=true; } else if(keep&&c.hidden){ c.hidden=false; c.classList.add('tg-new'); } });
    live.textContent=shown+' people'+(v==='all'?'':' in '+deps[+v]);
    if(reduce) { cards.forEach(function(c){ c.classList.remove('tg-new'); }); return; }
    cards.forEach(function(c){ if(c.hidden) return; var a=first.get(c), b=c.getBoundingClientRect();
      if(c.classList.contains('tg-new')||!a){ c.animate([{opacity:0,transform:'translateY(18px) scale(.96)',filter:'blur(6px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:620,delay:120+Math.random()*120,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}); c.classList.remove('tg-new'); return; }
      var dx=a.left-b.left, dy=a.top-b.top; if(Math.abs(dx)+Math.abs(dy)<1) return;
      c.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],{duration:700,easing:'cubic-bezier(.22,1,.36,1)'}); }); }
  pills.forEach(function(b){ b.addEventListener('click',function(){ apply(b.dataset.v); }); });
  /* focus: the card under the pointer (or keyboard focus) stays bright, the others step back */
  function focus(c){ ul.classList.toggle('has-f',!!c); cards.forEach(function(x){ x.classList.toggle('f',x===c); }); }
  cards.forEach(function(c){ c.addEventListener('pointerenter',function(){ if(matchMedia('(hover:hover)').matches) focus(c); }); c.addEventListener('focus',function(){ focus(c); }); c.addEventListener('blur',function(){ focus(null); }); });
  ul.addEventListener('pointerleave',function(){ focus(null); });
  apply('init');
})();
