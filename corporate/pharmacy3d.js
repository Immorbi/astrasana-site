/* Inside a partner pharmacy: either a video played by the scroll (when the block holds .phx-v) or, in 3D, the client's Blender model with its lighting baked in Blender (Cycles: every surface's colour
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
  var p={t:0}, q={t:0}, draw=null;
  /* video mode: when the block holds a video (.phx-v), the scroll plays it frame by frame instead of the 3D walk */
  var VID=box.querySelector('.phx-v');
  if(VID){ VID.pause(); var vw=0, vbusy=false;
    var vseek=function(){ var d=VID.duration; if(!d||!isFinite(d)||vbusy) return; var t=Math.min(d-.04,vw*d); if(Math.abs(VID.currentTime-t)<.015) return; vbusy=true; VID.currentTime=t; };
    VID.addEventListener('seeked',function(){ vbusy=false; vseek(); }); VID.addEventListener('loadedmetadata',vseek);
    /* the scroll sets where the film should be; the film follows it softly, frame by frame, so fast scrolling never makes
       it jump (every frame of the file is a keyframe, so each small seek is quick) */
    var want=0, vraf=0, vstep=function(){ vraf=0; var dd=want-vw; vw=Math.abs(dd)<.0003?want:vw+dd*.14; vseek(); if(vw!==want) vraf=requestAnimationFrame(vstep); };
    draw=function(){ want=Math.max(0,Math.min(1,p.t)); if(!vraf) vraf=requestAnimationFrame(vstep);
      /* parallax: the interior drifts slowly upward against the card while the walk plays (the film is drawn 6% larger, see v2.css) */
      VID.style.translate='0 '+((.5-want)*5).toFixed(2)+'%'; }; }
  /* the text comes up with the scroll, one piece after another (each at its own point of the walk), and stays */
  /* first the empty glass pane comes up whole with the scroll (fades in, sharpens, settles), then the text comes out of a
     blur, one piece after another, and stays */
  var card=box.querySelector('.phx-card');
  function showCaps(t){
    if(card){ var c=Math.max(0,Math.min(1,t/.1)), ce=c*c*(3-2*c); card.style.opacity=ce.toFixed(3);
      card.style.transform='translate3d(0,'+((1-ce)*24).toFixed(1)+'px,0) scale('+(.96+.04*ce).toFixed(4)+')'; var cf=ce<1?'blur('+Math.round((1-ce)*10)+'px)':''; if(card.__f!==cf){ card.__f=cf; card.style.filter=cf; } }
    rv.forEach(function(el){ var a=Math.max(0,Math.min(1,(t-(+el.getAttribute('data-at')||0))/.07)), e=a*a*(3-2*a);
      var eo=e.toFixed(2); if(el.__o!==eo){ el.__o=eo; el.style.opacity=eo; el.style.transform='translate3d(0,'+((1-e)*10).toFixed(1)+'px,0)'; var ef=e<1?'blur('+Math.round((1-e)*12)+'px)':''; if(el.__f!==ef){ el.__f=ef; el.style.filter=ef; } } /* styles written only when they change, blur in whole pixels: rewriting them on every frame stuttered the scroll */
      /* a figure in the line counts up once the line has come out of the blur */
      if(e>.6&&window.CountUp){ var n=el.querySelector('[data-count]'); if(n&&!n.__cu){ n.__cu=1; CountUp.play(n); } } }); }
  if(ok){
    showCaps(0);
    /* drawn from the tween itself, so the camera keeps moving while the scrub eases out after the scroll stops */
    M.gsap.to(p,{t:1,ease:'none',onUpdate:function(){ showCaps(p.t); if(draw) draw(); },
      scrollTrigger:{trigger:box,start:'top top',end:(innerWidth<=760)?'+=125%':'+=180%',pin:true,scrub:1,anticipatePin:0,invalidateOnRefresh:true}});
    /* this pin is made after the page script's pins further down: put them back in page order */
    M.ScrollTrigger.sort(); M.ScrollTrigger.refresh();
  } else { box.classList.add('phx-still'); p.t=q.t=.5; }

  if(VID) return;
  function gl(){ try{ var c=document.createElement('canvas'); return !!(window.WebGLRenderingContext&&(c.getContext('webgl')||c.getContext('experimental-webgl'))); }catch(e){ return false; } }
  function load(src){ return new Promise(function(res,rej){ var s=document.createElement('script'); s.src=src; s.async=false; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
  if(!gl()||!('IntersectionObserver' in window)) return;
  var io=new IntersectionObserver(function(es){ if(!es[0].isIntersecting) return; io.disconnect();
    (window.THREE?Promise.resolve():load(BASE+'three.min.js')).then(function(){ var T=window.THREE, FX=BASE+'fx/';
      /* the colour grade is drawn in a second pass (EffectComposer, as for the globe); without it the room is drawn directly */
      return Promise.all([T.GLTFLoader?0:load(BASE+'GLTFLoader.js')].concat(T.EffectComposer?[]:['CopyShader.js','EffectComposer.js','RenderPass.js','ShaderPass.js'].map(function(f){ return load(FX+f).catch(function(){}); }))); }).then(start).catch(function(){}); },{rootMargin:'1600px 0px'});
  io.observe(box);

  function start(){
    var T=window.THREE, canvas=document.createElement('canvas'); canvas.className='phx-cv'; canvas.setAttribute('aria-hidden','true'); stage.insertBefore(canvas,stage.firstChild);
    var ren=new T.WebGLRenderer({canvas:canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
    /* the canvas is drawn at up to 1.5x (2x looks the same once the picture is graded, at twice the cost) and steps down
       while the walk moves if frames come too slowly */
    var PRS=[1.5,1.25,1], pri=0, maxPR=Math.min(innerWidth<760?1.5:1.5,devicePixelRatio||1); PRS=PRS.filter(function(v){ return v<=maxPR; }); if(!PRS.length) PRS=[maxPR];
    ren.setPixelRatio(PRS[0]); ren.outputEncoding=T.sRGBEncoding; ren.toneMapping=T.ACESFilmicToneMapping; ren.toneMappingExposure=+box.getAttribute('data-exposure')||.9;
    var scene=new T.Scene(), cam=new T.PerspectiveCamera(50,1,.05,200), HFOV=0; scene.background=new T.Color(0xEEECF3);
    /* the grade: the room is drawn into a linear high-range buffer, then one pass does the filmic curve, a little more colour (violets most), deeper shadows tinted violet, warmer
       highlights, a soft vignette and a fine dither so the light walls never band */
    var cmp=null, grade=null;
    if(T.EffectComposer&&T.RenderPass&&T.ShaderPass){ try{
      var wgl2=ren.capabilities.isWebGL2, rtT=wgl2||ren.extensions.has('OES_texture_half_float')?T.HalfFloatType:T.UnsignedByteType,
          rtO={minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,type:rtT}, rt=wgl2&&T.WebGLMultisampleRenderTarget?new T.WebGLMultisampleRenderTarget(4,4,rtO):new T.WebGLRenderTarget(4,4,rtO);
      if(rt.samples!==undefined) rt.samples=4;
      cmp=new T.EffectComposer(ren,rt); cmp.addPass(new T.RenderPass(scene,cam));
      grade=new T.ShaderPass({uniforms:{tDiffuse:{value:null},uExp:{value:ren.toneMappingExposure*.8},uSat:{value:1.22},uVio:{value:.18},uCon:{value:.3},uVig:{value:.28},
          uLo:{value:new T.Vector3(.93,.9,1.04)},uHi:{value:new T.Vector3(1.025,1.0,.975)}},
        vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader:[
          'uniform sampler2D tDiffuse; uniform float uExp,uSat,uVio,uCon,uVig; uniform vec3 uLo,uHi; varying vec2 vUv;',
          'vec3 aces(vec3 c){ c*=uExp/.6; mat3 i=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777); mat3 o=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);',
          '  c=i*c; vec3 a=c*(c+.0245786)-.000090537; vec3 b=c*(.983729*c+.4329510)+.238081; c=o*(a/b); return clamp(c,0.,1.); }',
          'vec3 toS(vec3 c){ return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(vec3(.0031308),c)); }',
          'float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }',
          'void main(){ vec3 c=aces(texture2D(tDiffuse,vUv).rgb);',
          '  float l=dot(c,vec3(.2126,.7152,.0722));',
          /* more colour, and a little more again where the colour is violet (blue above green) */
          '  float v=clamp((c.b-c.g)*4.,0.,1.); c=max(vec3(0.),mix(vec3(l),c,uSat+uVio*v));',
          '  c*=mix(uLo,vec3(1.),smoothstep(.02,.5,l)); c=mix(c,c*uHi,smoothstep(.55,1.,l));',
          '  c=toS(c); c=mix(c,c*c*(3.-2.*c),uCon);',
          '  vec2 d=vUv-.5; d.x*=1.25; c*=1.-uVig*smoothstep(.12,.72,dot(d,d)*2.);',
          '  c+=(h(gl_FragCoord.xy)-.5)/255.; gl_FragColor=vec4(c,1.); }'].join('\n')});
      cmp.addPass(grade);
      /* the composer does the curve and the colour conversion itself */
      ren.toneMapping=T.NoToneMapping; ren.outputEncoding=T.LinearEncoding;
    }catch(err){ cmp=null; ren.toneMapping=T.ACESFilmicToneMapping; ren.outputEncoding=T.sRGBEncoding; } }
    var curP=new T.CatmullRomCurve3(KP.map(function(v){ return new T.Vector3(v[0],v[1],v[2]); }),false,'centripetal'),
        curT=new T.CatmullRomCurve3(KT.map(function(v){ return new T.Vector3(v[0],v[1],v[2]); }),false,'centripetal'), tmp=new T.Vector3();
    var W=0,H=0,PR=0; function size(){ var w=stage.clientWidth, h=stage.clientHeight, pr=PRS[pri]; if(w===W&&h===H&&pr===PR) return; W=w; H=h; PR=pr;
      ren.setPixelRatio(pr); ren.setSize(w,h,false); if(cmp){ cmp.setPixelRatio(pr); cmp.setSize(w,h); } cam.aspect=w/h; }
    /* the camera follows the scroll with a little inertia, so it glides on instead of stepping with each wheel tick */
    var raf=0, last=0, slow=0, fast=0; draw=function(){ if(!raf) raf=requestAnimationFrame(frame); };
    function frame(now){ raf=0; var dt=last?Math.min(.1,(now-last)/1000):1/60; last=now;
      var gap=p.t-q.t; q.t=Math.abs(gap)<1e-4?p.t:q.t+gap*(1-Math.exp(-dt*9));
      /* resolution steps down after a run of slow frames while moving, and back up after a long run of quick ones */
      if(dt>.026){ slow++; fast=0; if(slow>12&&pri<PRS.length-1){ pri++; slow=0; } } else { slow=0; if(dt<.018&&++fast>240&&pri>0){ pri--; fast=0; } }
      size(); var e=Math.max(0,Math.min(1,q.t)), s=e*e*(3-2*e)*.25+e*.75;
      curP.getPoint(s,cam.position); curT.getPoint(s,tmp);
      var f=s*(HF.length-1), i=Math.min(HF.length-2,Math.floor(f)), u=f-i, hf=HF[i]+(HF[i+1]-HF[i])*u;
      /* the field of view is set across the screen as in Blender; on tall screens it is capped so the view does not stretch */
      cam.fov=Math.min(88,2*Math.atan(Math.tan(hf*Math.PI/360)/cam.aspect)*180/Math.PI); cam.updateProjectionMatrix(); cam.lookAt(tmp);
      if(cmp) cmp.render(); else ren.render(scene,cam);
      if(q.t!==p.t) draw(); else last=0; }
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
