/* The globe from the 3D story (story.html), on its own for the About Us block of the website:
   the same land dots from the land mask, the ocean dots, the linked constellation shell and the company markers.
   It turns slowly and can be dragged. three.js and the land mask load only when the block comes near the screen. */
(function(){ [].forEach.call(document.querySelectorAll('[data-globe]'),function(box){ initGlobe(box); });
function initGlobe(box){
  var BASE=box.getAttribute('data-globe'), LIGHT=box.getAttribute('data-theme')==='light', FLIGHTS=box.hasAttribute('data-flights'), reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* the dotted globe in three palettes: deep violet (default), black, white */
  var PAL={violet:{bg:0x14052E,sea:0x17121f,land:0xb9b0ff,landO:.6,ocean:0x6d64a8,oceanO:.12,net:0x8f86ec,netO:.3,star:0xe9e5ff,arc:0xd9d2ff,arcO:.85,hq:0xffffff,co:0xa49cf0,bloom:1},
    black:{bg:0x000000,sea:0x0b0b0e,land:0xffffff,landO:.72,ocean:0x55525e,oceanO:.16,net:0x9d8be6,netO:.34,star:0xffffff,arc:0xb79cff,arcO:.95,hq:0xffffff,co:0xb79cff,bloom:1},
    white:{bg:0xffffff,sea:0xf4f0fb,land:0x431291,landO:.75,ocean:0xb9aee0,oceanO:.35,net:0x7E52CC,netO:.3,star:0x431291,arc:0x431291,arcO:.8,hq:0x431291,co:0x7E52CC,bloom:0}}[box.getAttribute('data-palette')||'violet']||null;
  if(LIGHT) PAL=null;
  function gl(){ try{ var c=document.createElement('canvas'); return !!(window.WebGLRenderingContext&&(c.getContext('webgl')||c.getContext('experimental-webgl'))); }catch(e){ return false; } }
  if(!gl()||!('IntersectionObserver' in window)) return;
  function load(src){ return new Promise(function(ok,no){ var s=document.createElement('script'); s.src=src; s.async=false; /* fetched in parallel, run in order */ s.onload=ok; s.onerror=no; document.head.appendChild(s); }); }
  /* the globe is built ahead of time, while the browser is idle after the page has loaded, instead of on the way to it:
     building it (and compiling its shaders) during the scroll cost a long frame, a visible jerk before the partners block */
  var begun=false; function go(){ if(begun) return; begun=true; io.disconnect();
    (window.THREE?Promise.resolve():load(BASE+'three.min.js')).then(function(){ return window.LANDMASK?null:load(BASE+'landmask.js'); })
      .then(function(){ /* the story's glow: three.js post-processing, loaded in order; without it the globe simply has no glow */
        var FX=BASE+'fx/', list=['CopyShader.js','LuminosityHighPassShader.js','EffectComposer.js','RenderPass.js','ShaderPass.js','UnrealBloomPass.js']; /* three.js r128 examples, MIT */
        if(window.THREE.UnrealBloomPass) return null;
        return Promise.all(list.map(function(f){ return load(FX+f); })).catch(function(){}); })
      .then(start).catch(function(){}); }
  var io=new IntersectionObserver(function(es){ if(es[0].isIntersecting) go(); },{rootMargin:'1400px 0px'});
  io.observe(box);
  var idle=window.requestIdleCallback||function(f){ return setTimeout(f,600); };
  function later(){ idle(go,{timeout:5000}); } if(document.readyState==='complete') later(); else addEventListener('load',later,{once:true});

  function start(){
    var T=window.THREE, GR=70;
    var canvas=document.createElement('canvas'); canvas.className='globe-cv'; canvas.setAttribute('aria-hidden','true'); box.appendChild(canvas);
    var tagsEl=document.createElement('div'); tagsEl.className='globe-tags'; tagsEl.setAttribute('aria-hidden','true'); box.appendChild(tagsEl);
    var ren=new T.WebGLRenderer({canvas:canvas,antialias:true,alpha:LIGHT}); var PR=Math.min(2,devicePixelRatio||1); ren.setPixelRatio(PR); ren.setClearColor(LIGHT?0xF6F2FD:PAL.bg,LIGHT?0:1); /* opaque in the section's colour, so the glow can be added */
    var scene=new T.Scene(), cam=new T.PerspectiveCamera(30,1,1,4000), composer=null;
    /* bloom adds light, which only reads on a dark ground: the light theme draws without it */
    if(!LIGHT&&PAL.bloom&&T.EffectComposer&&T.UnrealBloomPass&&T.RenderPass){ try{ composer=new T.EffectComposer(ren); composer.addPass(new T.RenderPass(scene,cam)); composer.addPass(new T.UnrealBloomPass(new T.Vector2(256,256),.95,.6,.5)); }catch(e){ composer=null; } }
    var globe=new T.Group(), gTilt=new T.Group(), gSpin=new T.Group(); scene.add(globe); globe.add(gTilt); gTilt.add(gSpin);
    var LAT0=(FLIGHTS?42:38)*Math.PI/180, LON0=-8.2*Math.PI/180; /* the first view is close on Europe with Switzerland in the middle; Japan comes round when the globe is turned */
    function gv(lat,lon,r){ var la=lat*Math.PI/180, lo=lon*Math.PI/180; return new T.Vector3(r*Math.cos(la)*Math.sin(lo), r*Math.sin(la), r*Math.cos(la)*Math.cos(lo)); }

    /* land and ocean dots, the ocean sphere and the constellation shell: as in the story */
    var M=window.LANDMASK, bits=null; if(M){ var b=atob(M.b64); bits=new Uint8Array(b.length); for(var i=0;i<b.length;i++) bits[i]=b.charCodeAt(i); }
    function land(lat,lon){ if(!bits) return true; var x=Math.floor((lon+180)/360*M.w)%M.w, y=Math.min(M.h-1,Math.floor((90-lat)/180*M.h)), idx=y*M.w+x; return (bits[idx>>3]>>(7-(idx&7)))&1; }
    var n=14000, lp=[], fp=[], ga=Math.PI*(3-Math.sqrt(5));
    for(var k=0;k<n;k++){ var y=1-(k/(n-1))*2, rad=Math.sqrt(1-y*y), th=ga*k, x=Math.cos(th)*rad, z=Math.sin(th)*rad, lat=Math.asin(y)*180/Math.PI, lon=Math.atan2(x,z)*180/Math.PI;
      if(lat<-62) continue; (land(lat,lon)?lp:fp).push(x*GR,y*GR,z*GR); }
    function pts(a,col,size,op){ var g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(a,3)); return new T.Points(g,new T.PointsMaterial({color:col,size:size,transparent:true,opacity:op,depthWrite:false})); }
    gSpin.add(new T.Mesh(new T.SphereGeometry(GR*.985,48,48),new T.MeshBasicMaterial({color:LIGHT?0xffffff:PAL.sea,transparent:true,opacity:LIGHT?1:.96})));
    /* the real Earth: NASA Blue Marble Next Generation (NASA Earth Observatory, public domain), lit softly from the front with a violet edge of
       atmosphere; turned so its longitudes meet gv(). The land dots now lie lightly over it */
    (function(){ if(!LIGHT) return; /* the dark globe keeps the original look: dots of light, no photograph */ var em=new T.ShaderMaterial({uniforms:{map:{value:null}},
        vertexShader:'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
        /* photographic: the satellite colours (a touch less saturated, shadows leaning violet), daylight from the upper left with a soft
           dusk edge, sunlight glinting on the sea, and a thin blue-violet atmosphere at the limb */
        fragmentShader:'uniform sampler2D map; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vec3 c=texture2D(map,vUv).rgb; float l=dot(c,vec3(.299,.587,.114));'+
          'c=mix(vec3(l),c,.88); c=mix(c*vec3(.9,.86,1.1),c,smoothstep(.05,.45,l)); c=pow(c,vec3(.92));'+
          'vec3 n=normalize(vN), v=normalize(vV), L=normalize(vec3(-.55,.42,.72)); float d=dot(n,L); float day=smoothstep(-.18,.55,d);'+
          'float sea=smoothstep(.02,.1,c.b-c.r)*(1.-smoothstep(.18,.32,l)); float sp=pow(max(0.,dot(reflect(-L,n),v)),70.)*sea*.28;'+
          'vec3 col=c*(.16+1.02*day)+vec3(1.,.97,.92)*sp*day; float fr=pow(1.-max(0.,dot(n,v)),3.);'+
          'col=mix(col,vec3(.62,.7,1.)*(.35+.75*max(day,.15)),fr*.75); gl_FragColor=vec4(clamp(col,0.,1.),1.); }'});
      var earth=new T.Mesh(new T.SphereGeometry(GR*.992,128,96),em); earth.rotation.y=-Math.PI/2; earth.visible=false; gSpin.add(earth);
      /* a thin halo of air around the limb, brighter on the lit side */
      var air=new T.Mesh(new T.SphereGeometry(GR*1.045,96,64),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.BackSide,
        vertexShader:'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
        fragmentShader:'varying vec3 vN; varying vec3 vV; void main(){ float r=dot(normalize(vN),normalize(vV)); float a=pow(clamp(r+.3,0.,1.)/1.3,4.)*smoothstep(-.02,.22,r); float lit=.55+.45*max(0.,dot(-normalize(vN),normalize(vec3(-.55,.42,.72)))); gl_FragColor=vec4(vec3(.55,.62,1.),a*.55*lit); }'}));
      globe.add(air);
      var big=Math.min(screen.width,screen.height)*(devicePixelRatio||1)>900;
      new T.TextureLoader().load(BASE+'../story/'+(big?'earth-bluemarble.webp':'earth-bluemarble-2048.webp'),function(t){ t.anisotropy=ren.capabilities.getMaxAnisotropy(); em.uniforms.map.value=t; earth.visible=true; }); })();
    /* on a phone the globe is about half as wide, so the dots are drawn larger and brighter, or the continents fade to nothing */
    var SM=box.clientWidth<620;
    if(!LIGHT){ gSpin.add(pts(lp,PAL.land,SM?2.1:1.25,SM?Math.min(1,PAL.landO*1.45):PAL.landO)); gSpin.add(pts(fp.filter(function(_,i){ return (Math.floor(i/3)%4)===0; }),PAL.ocean,SM?1.3:.9,PAL.oceanO)); }
    var seed=7; function rnd(){ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; }
    var shell=[], SR=GR*1.18; for(var j=0;j<64;j++){ var uu=rnd()*2-1, tt=rnd()*Math.PI*2, qq=Math.sqrt(1-uu*uu); shell.push(new T.Vector3(qq*Math.cos(tt)*SR,uu*SR,qq*Math.sin(tt)*SR)); }
    var ls=[]; shell.forEach(function(a,ai){ shell.map(function(b,bi){ return [a.distanceTo(b),bi]; }).filter(function(d){ return d[1]!==ai; }).sort(function(p,q){ return p[0]-q[0]; }).slice(0,3)
      .forEach(function(d){ if(d[1]>ai){ var b=shell[d[1]]; ls.push(a.x,a.y,a.z,b.x,b.y,b.z); } }); });
    var lg=new T.BufferGeometry(); lg.setAttribute('position',new T.Float32BufferAttribute(ls,3));
    gSpin.add(new T.LineSegments(lg,new T.LineBasicMaterial({color:LIGHT?0x7E52CC:PAL.net,transparent:true,opacity:LIGHT?.35:PAL.netO,depthWrite:false})));
    var sp=[]; shell.forEach(function(v){ sp.push(v.x,v.y,v.z); }); gSpin.add(pts(sp,LIGHT?0x431291:PAL.star,2.6,.9));

    /* the company markers and their tags, with the story's offsets so the European tags do not overlap */
    var tags=[['Switzerland <b>HQ</b>',46.8,8.2,1,0,60],['<b>Czech Republic</b>',49.8,15.5,0,112,0],['<b>United Kingdom</b>',53.5,-2,0,-104,-24],['<b>Belgium</b>',50.6,4.6,0,-24,-56],['<b>Japan</b>',36.2,138.3,0,0,-30]].filter(function(a){ return !FLIGHTS||a[0].indexOf('Belgium')<0; }).map(function(a){
      var m=new T.Mesh(new T.SphereGeometry(a[3]?1.9:1.5,20,14),new T.MeshBasicMaterial({color:a[3]?(LIGHT?0x431291:PAL.hq):(LIGHT?0x7E52CC:PAL.co)})); m.position.copy(gv(a[1],a[2],GR*1.01)); gSpin.add(m);
      var el=document.createElement('span'); el.className='gtag'+(a[3]?' hq':''); el.innerHTML=a[0]; tagsEl.appendChild(el); return {m:m,el:el,dx:a[4],dy:a[5],hq:!!a[3]}; });

    /* flights: from Switzerland an arc rises to each country of the group and a small plane flies along it, again and again */
    var flights=[];
    if(FLIGHTS){ var A=gv(46.8,8.2,1).normalize();
      /* four planes: one each to the Czech Republic and the United Kingdom, two on the long route to Japan */
      [[49.8,15.5,0],[53.5,-2,.25],[36.2,138.3,.5,1],[36.2,138.3,0,0]].forEach(function(f){ var B=gv(f[0],f[1],1).normalize(), ang=A.angleTo(B), h=.06+.22*ang/Math.PI, pts=[], N=96;
        for(var i=0;i<=N;i++){ var t=i/N, p=new T.Vector3().copy(A).multiplyScalar(Math.sin((1-t)*ang)/Math.sin(ang)).add(new T.Vector3().copy(B).multiplyScalar(Math.sin(t*ang)/Math.sin(ang))).normalize();
          pts.push(p.multiplyScalar(GR*(1.012+h*Math.sin(Math.PI*t)))); }
        if(f[3]!==0){ var lg=new T.BufferGeometry().setFromPoints(pts), ln=new T.Line(lg,new T.LineBasicMaterial({color:LIGHT?0x7E52CC:PAL.arc,transparent:true,opacity:LIGHT?.7:PAL.arcO,depthWrite:false})); gSpin.add(ln); }
        var el=document.createElement('span'); el.className='gplane'; el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>'; tagsEl.appendChild(el);
        flights.push({pts:pts,el:el,o:f[2],sp:.11+.05*(1-ang/Math.PI)}); }); }
    var fa=new T.Vector3(), fb=new T.Vector3(), fw=new T.Vector3(), fT=0;
    function flyFrame(dt){ if(!flights.length) return; fT+=dt; flights.forEach(function(F){ var u=(fT*F.sp+F.o)%1, e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2, n=F.pts.length-1, i=Math.min(n-1,Math.floor(e*n)), r=e*n-i;
      fa.copy(F.pts[i]).lerp(F.pts[i+1],r); fb.copy(F.pts[Math.min(n,i+2)]); gSpin.localToWorld(fa); gSpin.localToWorld(fb);
      fw.copy(fa); var face=fw.clone().normalize().dot(cam.position.clone().sub(fw).normalize()); fa.project(cam); fb.project(cam);
      var x=(fa.x*.5+.5)*W, y=(-fa.y*.5+.5)*H, x2=(fb.x*.5+.5)*W, y2=(-fb.y*.5+.5)*H, rot=Math.atan2(y2-y,x2-x)*180/Math.PI+90;
      var op=Math.min(1,u/.06,(1-u)/.06)*Math.max(0,Math.min(1,(face+.05)*6));
      F.el.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%) rotate('+rot.toFixed(1)+'deg)'; F.el.style.opacity=op.toFixed(3); }); }

    /* size: the shell fits the frame */
    var W=1,H=1; function size(){ W=canvas.clientWidth; H=canvas.clientHeight; if(!W||!H) return; ren.setSize(W,H,false); if(composer){ composer.setPixelRatio(PR); composer.setSize(W,H); } cam.aspect=W/H;
      var fit=GR*(FLIGHTS?.9:1.2), v=fit/Math.tan(cam.fov*Math.PI/360), h=v/Math.min(1,cam.aspect); cam.position.set(0,0,Math.max(v,h)); cam.lookAt(0,0,0); cam.updateProjectionMatrix(); }
    size(); if('ResizeObserver' in window) new ResizeObserver(size).observe(box); else addEventListener('resize',size);

    /* drag to turn, with inertia; a slow idle spin when left alone */
    var yaw=0, yawV=0, pitch=0, dragging=false, lastX=0, lastY=0, idle=0, base=0, moved=false;
    /* a visible hint that the globe turns: a pill under it, gone after the first turn */
    var hint=document.createElement('span'); hint.className='globe-hint'; hint.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 12h8M5 9l-3 3 3 3M19 9l3 3-3 3"/></svg>Drag to rotate'; box.appendChild(hint);
    canvas.addEventListener('pointerdown',function(e){ dragging=true; lastX=e.clientX; lastY=e.clientY; yawV=0; box.classList.add('drag'); try{ canvas.setPointerCapture(e.pointerId); }catch(_){} });
    canvas.addEventListener('pointermove',function(e){ if(!dragging) return; var dx=e.clientX-lastX, dy=e.clientY-lastY; lastX=e.clientX; lastY=e.clientY; yawV=dx*.006; yaw+=yawV; if(!moved&&Math.abs(dx)+Math.abs(dy)>2){ moved=true; box.classList.add('turned'); } pitch=Math.max(-.6,Math.min(.6,pitch+dy*.004)); idle=0; });
    function endDrag(){ if(dragging) base=yaw-Math.sin((performance.now()/1000)*.18)*.32; dragging=false; box.classList.remove('drag'); } /* the sway goes on round where the globe was left */ canvas.addEventListener('pointerup',endDrag); canvas.addEventListener('pointercancel',endDrag);

    var on=false, raf=0, last=0, tmp=new T.Vector3(), cpos=new T.Vector3();
    function frame(t){ raf=0; if(!on) return; var dt=Math.min(.05,last?(t-last)/1000:0); last=t;
      if(!dragging){ yaw+=yawV; yawV*=.94; idle+=dt; if(!reduce){ if(FLIGHTS){ var sw=Math.sin((t/1000)*.18)*.32; yaw+=(base+sw-yaw)*Math.min(1,dt*.8)*Math.min(1,idle/1.5); } else yaw+=dt*.12*Math.min(1,idle/1.5); } } /* flights: a slow sway around Europe and Asia instead of a full turn */
      gSpin.rotation.y=LON0+yaw; gTilt.rotation.x=LAT0+pitch; scene.updateMatrixWorld(true);
      cpos.copy(cam.position); var k=Math.min(1,Math.min(W,H)/440), few=W<560;
      tags.forEach(function(g){ g.m.getWorldPosition(tmp); var nrm=tmp.clone().normalize(), face=nrm.dot(cpos.clone().sub(tmp).normalize());
        tmp.project(cam); var x=(tmp.x*.5+.5)*W+g.dx*k, y=(-tmp.y*.5+.5)*H-10+g.dy*k;
        g.el.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-100%)'; g.el.style.opacity=few&&!g.hq?0:Math.max(0,Math.min(1,(face-.2)*5)); });
      if(!reduce) flyFrame(dt); else if(!fT) flyFrame(.001);
      if(composer) composer.render(); else ren.render(scene,cam); raf=requestAnimationFrame(frame); }
    function run(v){ on=v&&!document.hidden; if(on&&!raf){ last=0; raf=requestAnimationFrame(frame); } }
    new IntersectionObserver(function(es){ run(es[0].isIntersecting); }).observe(box);
    document.addEventListener('visibilitychange',function(){ run(!document.hidden); });
    box.classList.add('live');
    /* one render now, off screen, so the shaders are compiled before the globe first comes into view */
    try{ if(ren.compile) ren.compile(scene,cam); if(composer) composer.render(); else ren.render(scene,cam); }catch(e){}
  }
}
})();
