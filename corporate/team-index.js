/* Leadership index (wide screens): every name of the team in one large list, grouped as on astrasana.ch, beside a portrait
   slot that stays in place while the list scrolls. Pointing at a name, focusing it, or scrolling it to the middle of the
   screen brings that person's portrait into the slot (it rises in through a clip and settles from a slight zoom), with the
   name and role under it. Built from the existing groups in the page, which stay as the phone layout and for no-JS. */
(function(){
  var groups=[].slice.call(document.querySelectorAll('.tm-g')); if(!groups.length) return;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var people=[];
  var sec=document.createElement('section'); sec.className='ti grid sec'; sec.setAttribute('aria-label','Our team');
  var list=document.createElement('div'); list.className='ti-list';
  groups.forEach(function(g){
    var h=g.querySelector('h2'), box=document.createElement('div'); box.className='ti-g';
    box.innerHTML='<h2 class="ti-gh"></h2><ol class="ti-ns"></ol>'; box.firstChild.textContent=h?h.textContent:''; var ol=box.lastChild;
    [].slice.call(g.querySelectorAll('.tm-p')).forEach(function(li){
      var img=li.querySelector('img'), ini=li.querySelector('.tm-ini'), n=li.querySelector('h4'), r=li.querySelector('p');
      var p={name:n?n.textContent:'',role:r?r.textContent:'',src:img?img.getAttribute('src'):'',ini:ini?ini.textContent:''};
      var it=document.createElement('li'); it.className='ti-n';
      it.innerHTML='<button type="button"><span class="ti-nm"></span><span class="ti-rl"></span></button>';
      it.querySelector('.ti-nm').textContent=p.name; it.querySelector('.ti-rl').textContent=p.role;
      p.el=it; p.i=people.length; people.push(p); ol.appendChild(it); });
    list.appendChild(box); });
  var slot=document.createElement('div'); slot.className='ti-slot';
  slot.innerHTML='<div class="ti-frame" aria-hidden="true"></div><div class="ti-cap" aria-live="polite"><p class="ti-cn"></p><p class="ti-cr"></p><p class="ti-ct"></p></div>';
  sec.appendChild(list); sec.appendChild(slot);
  groups[0].parentNode.insertBefore(sec,groups[0]);
  document.body.classList.add('has-ti');
  var frame=slot.querySelector('.ti-frame'), cn=slot.querySelector('.ti-cn'), cr=slot.querySelector('.ti-cr'), ct=slot.querySelector('.ti-ct');
  /* warm the portraits so a swap never shows an empty frame */
  people.forEach(function(p){ if(p.src){ var im=new Image(); im.decoding='async'; im.src=p.src; } });
  var cur=-1, layer=null;
  function show(i){ if(i===cur||!people[i]) return; var p=people[i], dir=i>cur?1:-1; cur=i;
    people.forEach(function(q){ q.el.classList.toggle('on',q===p); });
    var l=document.createElement('div'); l.className='ti-l';
    if(p.src){ var im=document.createElement('img'); im.src=p.src; im.alt=''; l.appendChild(im); } else { l.innerHTML='<span class="ti-ini"></span>'; l.firstChild.textContent=p.ini; }
    l.style.setProperty('--d',dir); frame.appendChild(l);
    var old=layer; layer=l;
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ l.classList.add('in'); }); });
    if(old){ old.classList.add('out'); setTimeout(function(){ if(old.parentNode) old.parentNode.removeChild(old); },reduce?50:900); }
    cn.textContent=p.name; cr.textContent=p.role; ct.textContent=String(i+1).padStart(2,'0')+' / '+String(people.length).padStart(2,'0'); }
  people.forEach(function(p){ var b=p.el.querySelector('button');
    b.addEventListener('pointerenter',function(){ show(p.i); }); b.addEventListener('focus',function(){ show(p.i); }); b.addEventListener('click',function(){ show(p.i); }); });
  /* while scrolling (no pointer over the list), the name nearest the middle of the screen leads */
  var over=false; list.addEventListener('pointerenter',function(){ over=true; }); list.addEventListener('pointerleave',function(){ over=false; });
  var tick=false; function spy(){ tick=false; if(over) return; var mid=innerHeight*.5, best=-1, bd=1e9;
    people.forEach(function(p){ var r=p.el.getBoundingClientRect(), d=Math.abs(r.top+r.height/2-mid); if(d<bd){ bd=d; best=p.i; } });
    if(best>=0) show(best); }
  addEventListener('scroll',function(){ if(!tick){ tick=true; requestAnimationFrame(spy); } },{passive:true});
  show(0);
})();
