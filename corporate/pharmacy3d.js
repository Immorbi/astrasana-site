/* The pharmacy from inside: the client's 3D model of a partner pharmacy (corporate/pharmacy.glb). The section is pinned and the
   scroll walks the camera along one path: from the street up to the shop window, through it into the aisle, a turn to the
   consultation corner and on to the counter with the dispensary behind it. Three short lines from the pharmacies block
   come up along the way. three.js and the model load only when the block comes near the screen; the frame is drawn only
   when the camera moves. Without WebGL or with reduced motion the block shows its text over a still view. */
(function(){
  var box=document.querySelector('[data-pharmacy]'); if(!box) return;
  var BASE=box.getAttribute('data-pharmacy'), MODEL=box.getAttribute('data-model'), stage=box.querySelector('.phx-stage'), caps=[].slice.call(box.querySelectorAll('.phx-cap'));
  var M=window.Motion, ok=M&&!M.reduce&&M.gsap&&M.ScrollTrigger;
  function gl(){ try{ var c=document.createElement('canvas'); return !!(window.WebGLRenderingContext&&(c.getContext('webgl')||c.getContext('experimental-webgl'))); }catch(e){ return false; } }
  function load(src){ return new Promise(function(res,rej){ var s=document.createElement('script'); s.src=src; s.async=false; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }

  /* the walk: camera positions and the points it looks at (metres; the shop window faces +z, the dispensary is at -z) */
  var KP=[[0,2.7,11.5],[0,1.75,4.6],[0,1.62,2.1],[.5,1.6,.9],[-.2,1.6,.7],[-.4,1.62,.9]];
  var KT=[[0,1.35,0],[0,1.45,-1],[.6,1.3,-2],[3.4,1.05,-1.8],[-.6,1.35,-3.1],[-.9,1.5,-3.2]];
  var FOV=[30,40,48,50,50,48];
  /* where along the walk each line is shown (from, to) */
  var CAP=[[.0,.3],[.42,.64],[.76,1.01]];

  var p={t:0}, draw=null;
  function showCaps(t){ caps.forEach(function(c,i){ var r=CAP[i]; if(!r) return; var a=Math.max(0,Math.min(1,(t-r[0])/.06))*Math.max(0,Math.min(1,(r[1]-t)/.06)); c.style.opacity=a.toFixed(3); c.style.transform='translate3d(0,'+((1-a)*14).toFixed(1)+'px,0)'; c.style.visibility=a>0?'visible':'hidden'; }); }
  showCaps(0);

  if(ok){
    var g=M.gsap;
    g.to(p,{t:1,ease:'none',scrollTrigger:{trigger:box,start:'top top',end:'+=420%',pin:true,scrub:1,anticipatePin:1,invalidateOnRefresh:true,
      onUpdate:function(){ showCaps(p.t); if(draw) draw(); }}});
    /* this pin sits above pins made earlier by the page script: put them back in page order */
    M.ScrollTrigger.sort(); M.ScrollTrigger.refresh();
  } else { box.classList.add('phx-still'); caps.forEach(function(c){ c.style.opacity=1; c.style.transform='none'; c.style.visibility='visible'; }); }

  if(!gl()||!('IntersectionObserver' in window)) return;
  var io=new IntersectionObserver(function(es){ if(!es[0].isIntersecting) return; io.disconnect();
    (window.THREE?Promise.resolve():load(BASE+'three.min.js'))
      .then(function(){ return Promise.all([window.THREE.GLTFLoader?0:load(BASE+'GLTFLoader.js'),window.THREE.BufferGeometryUtils?0:load(BASE+'BufferGeometryUtils.js'),window.THREE.RoomEnvironment?0:load(BASE+'RoomEnvironment.js')]); })
      .then(start).catch(function(){}); },{rootMargin:'1600px 0px'});
  io.observe(box);

  function start(){
    var T=window.THREE, canvas=document.createElement('canvas'); canvas.className='phx-cv'; canvas.setAttribute('aria-hidden','true'); stage.insertBefore(canvas,stage.firstChild);
    var ren=new T.WebGLRenderer({canvas:canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
    ren.setPixelRatio(Math.min(innerWidth<760?1.5:2,devicePixelRatio||1)); ren.outputEncoding=T.sRGBEncoding; ren.toneMapping=T.ACESFilmicToneMapping; ren.toneMappingExposure=1.05; ren.physicallyCorrectLights=true; ren.setClearColor(0xffffff,0);
    var scene=new T.Scene(), pm=new T.PMREMGenerator(ren); scene.environment=pm.fromScene(new T.RoomEnvironment(),.04).texture;
    scene.add(new T.HemisphereLight(0xffffff,0xe4dcf4,1.1)); var sun=new T.DirectionalLight(0xfff8f0,2.2); sun.position.set(4,9,8); scene.add(sun);
    var cam=new T.PerspectiveCamera(40,1,.05,200);
    var curP=new T.CatmullRomCurve3(KP.map(function(v){ return new T.Vector3(v[0],v[1],v[2]); }),false,'centripetal'),
        curT=new T.CatmullRomCurve3(KT.map(function(v){ return new T.Vector3(v[0],v[1],v[2]); }),false,'centripetal'), tmp=new T.Vector3();
    var W=0,H=0; function size(){ var w=stage.clientWidth, h=stage.clientHeight; if(w===W&&h===H) return; W=w; H=h; ren.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); }
    var raf=0; draw=function(){ if(!raf) raf=requestAnimationFrame(frame); };
    function frame(){ raf=0; size(); var t=p.t, e=t<0?0:t>1?1:t;
      curP.getPoint(e,cam.position); curT.getPoint(e,tmp);
      var f=e*(FOV.length-1), i=Math.min(FOV.length-2,Math.floor(f)), u=f-i; cam.fov=FOV[i]+(FOV[i+1]-FOV[i])*u*u*(3-2*u);
      /* phones are narrow: widen the view so the shelves still fit */
      if(cam.aspect<1) cam.fov=Math.min(75,cam.fov*1.35);
      cam.updateProjectionMatrix(); cam.lookAt(tmp); ren.render(scene,cam); }
    addEventListener('resize',draw);

    new T.GLTFLoader().load(MODEL,function(gltf){
      var root=gltf.scene; root.updateMatrixWorld(true);
      /* 2,000 small parts drawn one by one would cost a draw call each: the static parts are merged by material */
      var groups={}, keep=[];
      root.traverse(function(o){ if(!o.isMesh) return; var m=o.material, gm=o.geometry;
        if(Array.isArray(m)||(m.transmission&&m.transmission>0)){ keep.push(o); return; }
        var key=m.uuid+'|'+Object.keys(gm.attributes).sort().join(',')+'|'+(gm.index?1:0)+'|'+gm.morphAttributes.position;
        (groups[key]=groups[key]||{m:m,list:[]}).list.push(gm.clone().applyMatrix4(o.matrixWorld)); });
      var out=new T.Group();
      Object.keys(groups).forEach(function(k){ var gr=groups[k], merged=null; try{ merged=T.BufferGeometryUtils.mergeBufferGeometries(gr.list,false); }catch(e){}
        if(merged){ out.add(new T.Mesh(merged,gr.m)); } else { gr.list.forEach(function(gm){ out.add(new T.Mesh(gm,gr.m)); }); } });
      keep.forEach(function(o){ var c=o.clone(); c.matrixAutoUpdate=false; c.matrix.copy(o.matrixWorld); out.add(c); });
      out.traverse(function(o){ if(o.material&&o.material.transmission) { o.material.transparent=true; o.material.opacity=Math.min(o.material.opacity,.35); o.material.depthWrite=false; } });
      scene.add(out); box.classList.add('phx-ready'); draw(); },undefined,function(){});
    draw();
  }
})();
