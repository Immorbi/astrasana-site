/* Liquid glass for any element: LiquidGlass.attach(el, options).
   A layer is put under the element's content. It refracts what lies behind like a thick glass slab with rounded edges:
   - In Chromium, the backdrop is displaced by an SVG filter whose map is drawn for the element's exact size and corner
     radius. Near the rim the picture bends inward (strongest at the edge, none in the clear middle), with a slight split
     of red and blue at the rim.
   - Elsewhere (Safari, Firefox: no SVG filters in backdrop-filter), the frosted blur and saturation stay.
   - Everywhere: a bright rim, a soft top sheen and a specular highlight that follows the pointer across the glass.
   The map is redrawn when the element changes size.
   options: radius (px, default: the element's own), bezel (rim width in px, 16), depth (how far the rim bends, px, 22),
            blur (px, 2.5), tint (CSS colour under the glass), split (colour split at the rim, 0..1, .35) */
(function(){
  var SVGNS='http://www.w3.org/2000/svg', n=0, defs=null;
  var REFRACT=(function(){ try{ return /Chrome\//.test(navigator.userAgent)&&CSS.supports('backdrop-filter','url(#x)'); }catch(e){ return false; } })();
  function svgDefs(){ if(defs) return defs; var s=document.createElementNS(SVGNS,'svg'); s.setAttribute('width','0'); s.setAttribute('height','0'); s.setAttribute('aria-hidden','true');
    s.style.cssText='position:absolute;width:0;height:0;overflow:hidden'; defs=document.createElementNS(SVGNS,'defs'); s.appendChild(defs); document.body.appendChild(s); return defs; }
  /* the displacement map: red = sideways shift, green = up/down shift, 128 = none. Inside the rim band the shift points
     to the centre and grows towards the edge on a convex (circular) profile, like light through a rounded glass edge */
  function drawMap(w,h,r,bez){ var c=document.createElement('canvas'); c.width=w; c.height=h; var x=c.getContext('2d'), im=x.createImageData(w,h), d=im.data;
    r=Math.min(r,w/2,h/2);
    for(var j=0;j<h;j++) for(var i=0;i<w;i++){
      /* signed distance to the rounded rectangle (negative inside) and the outward normal */
      var px=i+.5-w/2, py=j+.5-h/2, qx=Math.abs(px)-(w/2-r), qy=Math.abs(py)-(h/2-r), ox=Math.max(qx,0), oy=Math.max(qy,0),
          len=Math.hypot(ox,oy), sd=len+Math.min(Math.max(qx,qy),0)-r, nx, ny;
      if(len>0){ nx=ox/len*Math.sign(px); ny=oy/len*Math.sign(py); } else if(qx>qy){ nx=Math.sign(px); ny=0; } else { nx=0; ny=Math.sign(py); }
      var t=Math.max(0,Math.min(1,1+sd/bez)), m=1-Math.sqrt(Math.max(0,1-t*t)); /* 0 in the middle, 1 at the very edge */
      var k=(j*w+i)*4; d[k]=Math.round(128-127*m*nx); d[k+1]=Math.round(128-127*m*ny); d[k+2]=128; d[k+3]=255; }
    x.putImageData(im,0,0); return c.toDataURL(); }
  function makeFilter(id,w,h,url,depth,split){ var f=document.getElementById(id);
    if(!f){ f=document.createElementNS(SVGNS,'filter'); f.id=id; svgDefs().appendChild(f); }
    f.setAttribute('x','0'); f.setAttribute('y','0'); f.setAttribute('width',w); f.setAttribute('height',h);
    f.setAttribute('filterUnits','userSpaceOnUse'); f.setAttribute('primitiveUnits','userSpaceOnUse'); f.setAttribute('color-interpolation-filters','sRGB');
    var a=depth*(1+split*.5), b=depth, c=depth*(1-split*.5);
    f.innerHTML='<feImage href="'+url+'" x="0" y="0" width="'+w+'" height="'+h+'" preserveAspectRatio="none" result="m"/>'+
      /* three passes at slightly different strengths, one per colour, put back together: a faint colour split at the rim */
      '<feDisplacementMap in="SourceGraphic" in2="m" scale="'+a+'" xChannelSelector="R" yChannelSelector="G" result="dr"/>'+
      '<feDisplacementMap in="SourceGraphic" in2="m" scale="'+b+'" xChannelSelector="R" yChannelSelector="G" result="dg"/>'+
      '<feDisplacementMap in="SourceGraphic" in2="m" scale="'+c+'" xChannelSelector="R" yChannelSelector="G" result="db"/>'+
      '<feColorMatrix in="dr" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/>'+
      '<feColorMatrix in="dg" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g"/>'+
      '<feColorMatrix in="db" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b"/>'+
      '<feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b" mode="screen"/>'; }
  function attach(el,o){ if(!el||el.__lg) return; o=o||{}; var id='lgx'+(++n);
    var cs=getComputedStyle(el); if(cs.position==='static') el.style.position='relative'; if(!el.style.isolation) el.style.isolation='isolate';
    var L=document.createElement('span'); L.className='lgx'+(REFRACT?' lgx-refract':' lgx-frost'); L.setAttribute('aria-hidden','true');
    L.innerHTML='<span class="lgx-r"></span><span class="lgx-s"></span>'; el.insertBefore(L,el.firstChild);
    var blur=o.blur!=null?o.blur:2.5, bez=o.bezel||16, depth=o.depth||22, split=o.split!=null?o.split:.35;
    if(o.tint) L.style.setProperty('--lgx-tint',o.tint);
    var last='';
    function build(){ var r=el.getBoundingClientRect(), w=Math.round(r.width), h=Math.round(r.height); if(!w||!h) return;
      var rad=o.radius!=null?o.radius:Math.min(h/2,parseFloat(getComputedStyle(el).borderTopLeftRadius)||0);
      L.style.borderRadius=rad+'px';
      if(!REFRACT){ L.style.setProperty('--lgx-bf','blur('+(blur+12)+'px) saturate(2) brightness(1.06) contrast(1.04)'); return; } /* Safari, Firefox: no refraction, a clear frosted body; the rim, sheen and highlight come from CSS */
      var key=w+'x'+h+'r'+rad; if(key===last) return; last=key;
      makeFilter(id,w,h,drawMap(w,h,rad,Math.min(bez,h/2)),depth,split);
      L.style.setProperty('--lgx-bf','url(#'+id+') blur('+blur+'px) saturate(1.7) brightness(1.03)'); }
    build(); if('ResizeObserver' in window) new ResizeObserver(build).observe(el); else addEventListener('resize',build);
    /* the specular highlight follows the pointer over the glass, and rests at the top left */
    var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
    if(fine) addEventListener('pointermove',function(e){ var r=el.getBoundingClientRect(); if(!r.width) return;
      var mx=Math.max(-.2,Math.min(1.2,(e.clientX-r.left)/r.width)), my=Math.max(-.6,Math.min(1.6,(e.clientY-r.top)/r.height));
      L.style.setProperty('--lgx-mx',(mx*100).toFixed(1)+'%'); L.style.setProperty('--lgx-my',(my*100).toFixed(1)+'%'); },{passive:true});
    el.__lg=L; el.classList.add('lgx-on'); return L; }
  window.LiquidGlass={attach:attach,refracts:REFRACT};
  /* on this site: the header capsule, which holds the logo and the menu (button) on every screen width */
  function site(){ var g=document.querySelector('.hd > .grid'), mb=document.querySelector('.hd .menu-btn');
    if(!g) return;
    /* wide screens a deep rim; phones a shallower one, since the capsule there is only about 52px tall */
    if(matchMedia('(min-width:981px)').matches) attach(g,{bezel:22,depth:56,split:.75,blur:2.5});
    else attach(g,{bezel:16,depth:26,split:.6,blur:2}); }
  /* the Contact and Register forms: a large, gentle slab of glass over the violet ground */
  function forms(){ if(document.body.classList.contains('sub')) return; [].forEach.call(document.querySelectorAll('.ct form'),function(f){ attach(f,{radius:28,bezel:28,depth:30,split:.5,blur:6,tint:'rgba(255,255,255,.07)'}); }); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){ site(); forms(); }); else { site(); forms(); }
})();
