/* Inside a partner pharmacy, in 3D: the client's Blender model with its lighting baked in Blender (Cycles: every surface's colour
   with the scene's own lights, shadows and bounced light, stored in one texture), so the browser draws it like the render. The block is pinned and the scroll moves the camera along one path: the whole shop, up to the
   counter, then a turn to the consultation corner; the block's title, its three points and the link come up along the way.
   three.js and the model load only when the block comes near the screen; a frame is drawn only when the camera moves. */
(function(){
  var box=document.querySelector('.phx'); if(!box) return;
  var BASE=box.getAttribute('data-vendor'), MODEL=box.getAttribute('data-model'), LMAP=box.getAttribute('data-lightmap'), LMS=+box.getAttribute('data-lm-scale')||1;
  var stage=box.querySelector('.phx-stage'), rv=[].slice.call(box.querySelectorAll('.phx-r'));
  var M=window.Motion, ok=M&&!M.reduce&&M.gsap&&M.ScrollTrigger;
  /* the camera path (glTF axes: y up, the open front of the shop towards +z), the points it looks at, horizontal field of view */
  var KP=[[0,3.3,11.5],[.34,1.62,3.7],[.15,1.6,1.1],[.7,1.6,.5]], KT=[[0,1.2,-.6],[.25,1.42,-3],[-.7,1.5,-3.3],[3.5,1.05,-1.7]], HF=[48.5,78.6,78.6,78.6];
  var p={t:0}, draw=null;
  /* the text comes up with the scroll, one piece after another (each at its own point of the walk), and stays */
  /* first the empty glass pane comes up whole with the scroll (fades in, sharpens, settles), then the text comes out of a
     blur, one piece after another, and stays */
  var card=box.querySelector('.phx-card');
  function showCaps(t){
    if(card){ var c=Math.max(0,Math.min(1,t/.1)), ce=c*c*(3-2*c); card.style.opacity=ce.toFixed(3);
      card.style.transform='translate3d(0,'+((1-ce)*24).toFixed(1)+'px,0) scale('+(.96+.04*ce).toFixed(4)+')'; card.style.filter=ce<1?'blur('+((1-ce)*10).toFixed(1)+'px)':''; }
    rv.forEach(function(el){ var a=Math.max(0,Math.min(1,(t-(+el.getAttribute('data-at')||0))/.07)), e=a*a*(3-2*a);
      el.style.opacity=e.toFixed(3); el.style.transform='translate3d(0,'+((1-e)*10).toFixed(1)+'px,0)'; el.style.filter=e<1?'blur('+((1-e)*12).toFixed(1)+'px)':''; }); }
  if(ok){
    showCaps(0);
    /* drawn from the tween itself, so the camera keeps moving while the scrub eases out after the scroll stops */
    M.gsap.to(p,{t:1,ease:'none',onUpdate:function(){ showCaps(p.t); if(draw) draw(); },
      scrollTrigger:{trigger:box,start:'top top',end:'+=380%',pin:true,scrub:1,anticipatePin:1,invalidateOnRefresh:true}});
    /* this pin is made after the page script's pins further down: put them back in page order */
    M.ScrollTrigger.sort(); M.ScrollTrigger.refresh();
  } else { box.classList.add('phx-still'); p.t=.5; }

  function gl(){ try{ var c=document.createElement('canvas'); return !!(window.WebGLRenderingContext&&(c.getContext('webgl')||c.getContext('experimental-webgl'))); }catch(e){ return false; } }
  function load(src){ return new Promise(function(res,rej){ var s=document.createElement('script'); s.src=src; s.async=false; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
  if(!gl()||!('IntersectionObserver' in window)) return;
  var io=new IntersectionObserver(function(es){ if(!es[0].isIntersecting) return; io.disconnect();
    (window.THREE?Promise.resolve():load(BASE+'three.min.js')).then(function(){ return Promise.all([window.THREE.GLTFLoader?0:load(BASE+'GLTFLoader.js')]); }).then(start).catch(function(){}); },{rootMargin:'1600px 0px'});
  io.observe(box);

  function start(){
    var T=window.THREE, canvas=document.createElement('canvas'); canvas.className='phx-cv'; canvas.setAttribute('aria-hidden','true'); stage.insertBefore(canvas,stage.firstChild);
    var ren=new T.WebGLRenderer({canvas:canvas,antialias:true,alpha:true}); ren.setPixelRatio(Math.min(innerWidth<760?1.5:2,devicePixelRatio||1));
    ren.outputEncoding=T.sRGBEncoding; ren.toneMapping=T.ACESFilmicToneMapping; ren.toneMappingExposure=+box.getAttribute('data-exposure')||.9; ren.setClearColor(0xffffff,0);
    var scene=new T.Scene(), cam=new T.PerspectiveCamera(50,1,.05,200), HFOV=0;
    var curP=new T.CatmullRomCurve3(KP.map(function(v){ return new T.Vector3(v[0],v[1],v[2]); }),false,'centripetal'),
        curT=new T.CatmullRomCurve3(KT.map(function(v){ return new T.Vector3(v[0],v[1],v[2]); }),false,'centripetal'), tmp=new T.Vector3();
    var W=0,H=0; function size(){ var w=stage.clientWidth, h=stage.clientHeight; if(w===W&&h===H) return; W=w; H=h; ren.setSize(w,h,false); cam.aspect=w/h; }
    var raf=0; draw=function(){ if(!raf) raf=requestAnimationFrame(frame); };
    function frame(){ raf=0; size(); var e=Math.max(0,Math.min(1,p.t)), s=e*e*(3-2*e)*.25+e*.75;
      curP.getPoint(s,cam.position); curT.getPoint(s,tmp);
      var f=s*(HF.length-1), i=Math.min(HF.length-2,Math.floor(f)), u=f-i, hf=HF[i]+(HF[i+1]-HF[i])*u;
      /* the field of view is set across the screen as in Blender; on tall screens it is capped so the view does not stretch */
      cam.fov=Math.min(88,2*Math.atan(Math.tan(hf*Math.PI/360)/cam.aspect)*180/Math.PI); cam.updateProjectionMatrix(); cam.lookAt(tmp); ren.render(scene,cam); }
    addEventListener('resize',draw);
    var lm=new T.TextureLoader().load(LMAP,function(){ draw(); }); lm.flipY=false; lm.encoding=T.sRGBEncoding; lm.anisotropy=4;
    new T.GLTFLoader().load(MODEL,function(gltf){
      gltf.scene.traverse(function(o){ if(!o.isMesh) return; var g=o.geometry, m=o.material;
                var n=(m.name||'').toLowerCase(), b;
        if(m.emissive&&m.emissive.getHex()&&/led|light/.test(n)){ b=new T.MeshBasicMaterial({color:m.emissive.clone().multiplyScalar(Math.min(4,(m.emissiveIntensity||1)))}); }
        else if(/glaz|glass/.test(n)||m.transmission>0){ b=new T.MeshBasicMaterial({color:0xe9eef6,transparent:true,opacity:.22,depthWrite:false}); }
        else b=new T.MeshBasicMaterial({map:lm,color:new T.Color(LMS,LMS,LMS),side:m.side});
        o.material=b; });
      scene.add(gltf.scene); box.classList.add('phx-ready'); draw(); },undefined,function(){});
    draw();
  }
})();
