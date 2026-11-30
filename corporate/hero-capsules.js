/* First screen: glass capsules and seeds float over the rays (from the client's "Seed to patient" scene, three.js r170).
   Soft-box reflections in iridescent glass, slow drift and tumble, the objects part round the cursor. The ones nearest
   the camera keep out of the headline's band so it stays readable. Paused while the first screen is off screen; still
   with reduced motion. Settings as the scene's defaults: 8 capsules, 35 seeds, size 1, speed 0.5, roughness 0.16. */
import * as THREE from '../land/vendor/three-0.170.module.min.js';
const stage=document.querySelector('.hero-glow .stage');
if(stage){
  const CAPS=innerWidth<760?8:14, SEEDS=0, SPEED=.45, ROUGH=0, SIZE=innerWidth<760?1.25:1.7;
  let renderer; try{ renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'}); }catch(e){ renderer=null; }
  if(renderer){
    const box=document.createElement('div'); box.className='hero-caps'; box.setAttribute('aria-hidden','true'); stage.appendChild(box);
    const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(42,1,.1,100); camera.position.z=18;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
    /* the first screen's violet gradient is drawn inside the scene, so the liquid glass has a ground to refract */
    const bgc=document.createElement('canvas'); bgc.width=512; bgc.height=320; { const x=bgc.getContext('2d'), gr=x.createRadialGradient(512*.78,320*.08,0,512*.78,320*.08,512*1.05);
      gr.addColorStop(0,'#5A2BB0'); gr.addColorStop(.28,'#431291'); gr.addColorStop(.55,'#2A0D62'); gr.addColorStop(.82,'#14052E'); gr.addColorStop(1,'#14052E'); x.fillStyle=gr; x.fillRect(0,0,512,320);
      /* soft beams from the top right, as the rays: they are what the glass bends and splits into colour */
      x.globalCompositeOperation='lighter'; for(let i=0;i<7;i++){ const a=-2.35+i*.16+Math.random()*.06, w=6+Math.random()*16; x.save(); x.translate(480,0); x.rotate(a); const lg=x.createLinearGradient(0,0,560,0);
        lg.addColorStop(0,'rgba(230,221,246,.55)'); lg.addColorStop(.6,'rgba(203,185,238,.18)'); lg.addColorStop(1,'rgba(203,185,238,0)'); x.fillStyle=lg; x.filter='blur(3px)'; x.fillRect(0,-w/2,560,w); x.restore(); } }
    const bgTex=new THREE.CanvasTexture(bgc); bgTex.colorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.15;
    box.appendChild(renderer.domElement);
    /* a few capsules swim in front of the headline: they are drawn by a second, transparent canvas that lies above it */
    let fr=null; try{ fr=new THREE.WebGLRenderer({antialias:true,alpha:true}); }catch(e){ fr=null; }
    const fbox=document.createElement('div'); fbox.className='hero-caps hero-caps-front'; fbox.setAttribute('aria-hidden','true');
    if(fr){ fr.setPixelRatio(Math.min(devicePixelRatio,1.6)); fr.setClearColor(0x000000,0); fr.outputColorSpace=renderer.outputColorSpace; fbox.appendChild(fr.domElement); stage.appendChild(fbox); }
    /* procedural studio: luminous soft boxes reflected in the glass */
    const env=new THREE.Scene(); env.background=new THREE.Color(0x252039);
    const softbox=(c,x,y,z,w,h)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide})); m.position.set(x,y,z); m.lookAt(0,0,0); env.add(m); };
    softbox(0xffffff,-5,5,4,3,9); softbox(0xc0a5ff,5,2,2,2,8); softbox(0x9fffd2,1,-5,3,7,2); softbox(0x8c76db,0,3,-5,8,3);
    const pm=new THREE.PMREMGenerator(renderer); scene.environment=pm.fromScene(env,.05).texture; pm.dispose();
    scene.background=bgTex;
    scene.add(new THREE.HemisphereLight(0xe9e5ff,0x48325e,1.4)); { const k=new THREE.DirectionalLight(0xffffff,1.6); k.position.set(-4,6,10); scene.add(k); }
    /* the capsules as liquid glass: fully clear, thick, bending the violet behind them, with a colour split at the edges */
    /* the capsules as clear liquid glass, after FluidGlass (React Bits): ior 1.5, colour dispersion at the edges, a strong
       reflection, no frost, no tint; a faint lilac / mint / white cast only */
    /* the capsules as liquid glass, the same look as the header: the violet ground behind (the scene's own background
       texture, sampled at the pixel's place on screen) is bent towards the rim by the surface normal, split into colour at
       the edge, with a bright Fresnel rim and a soft highlight; the middle stays nearly clear */
    const glassU={uBg:{value:bgTex},uRes:{value:new THREE.Vector2(1,1)}};
    const mats=[new THREE.Color(0xd9c9f7),new THREE.Color(0xcbb9ee),new THREE.Color(0xe6ddf6)].map(tint=>new THREE.ShaderMaterial({
      uniforms:{uBg:glassU.uBg,uRes:glassU.uRes,uTint:{value:tint}},
      vertexShader:`varying vec3 vN; varying vec3 vV; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalize(normalMatrix*normal); vV=-mv.xyz; gl_Position=projectionMatrix*mv; }`,
      fragmentShader:`uniform sampler2D uBg; uniform vec2 uRes; uniform vec3 uTint; varying vec3 vN; varying vec3 vV;
        vec3 bg(vec2 uv){ return texture2D(uBg,clamp(uv,0.001,0.999)).rgb; }
        void main(){ vec3 n=normalize(vN), v=normalize(vV); float ndv=clamp(dot(n,v),0.0,1.0), edge=1.0-ndv;
          vec2 uv=gl_FragCoord.xy/uRes; float k=0.035+0.16*pow(edge,2.2); vec2 off=-n.xy*k;
          vec3 col=vec3(bg(uv+off*1.06).r,bg(uv+off).g,bg(uv+off*0.94).b);
          col=mix(col*1.15,uTint,0.18);
          float fr=pow(edge,2.0); col=mix(col,vec3(0.42,0.26,0.74),fr*0.85);
          vec3 l=normalize(vec3(-0.45,0.65,0.62)); vec3 h=normalize(l+v); col+=vec3(1.0)*pow(max(dot(n,h),0.0),90.0)*0.9+vec3(1.0)*pow(max(dot(n,h),0.0),18.0)*0.12;
          /* see-through: a light lilac veil in the middle, the mid-violet rim denser */
          float alpha=clamp(0.16+0.7*fr+0.5*pow(max(dot(n,h),0.0),40.0),0.0,0.92);
          gl_FragColor=vec4(col,alpha);
          #include <colorspace_fragment>
          }`,toneMapped:false,transparent:true,depthWrite:false}));
    /* the seeds: a seed coat drawn in code, grey-brown with dark marbling and fine speckles, and the same picture as bumps */
    const seedTex=(()=>{ const W=512, H=256, c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'), im=x.createImageData(W,H), d=im.data;
      const hsh=(i,j)=>{ const v=Math.sin(i*127.1+j*311.7)*43758.5453; return v-Math.floor(v); };
      const vn=(u,v)=>{ const i=Math.floor(u), j=Math.floor(v), f=u-i, g=v-j, a=hsh(i,j), b=hsh(i+1,j), cc=hsh(i,j+1), dd=hsh(i+1,j+1), sf=f*f*(3-2*f), sg=g*g*(3-2*g); return (a+(b-a)*sf)+((cc+(dd-cc)*sf)-(a+(b-a)*sf))*sg; };
      const fbm=(u,v)=>{ let s=0, a=.5; for(let k=0;k<5;k++){ s+=a*vn(u,v); u*=2.03; v*=2.03; a*=.5; } return s; };
      for(let j=0;j<H;j++) for(let i=0;i<W;i++){ const u=i/W*14, v=j/H*7, w=fbm(u+fbm(u*.5,v*.5)*3,v*1.6);
        const marble=Math.pow(Math.abs(Math.sin(w*9+u*.35)),.35), spk=hsh(i,j)>.985?.55:1, base=.42+.25*fbm(u*2,v*2);
        const k=(j*W+i)*4, m=base*(.45+.55*marble)*spk;
        d[k]=Math.round(255*Math.min(1,m*1.02+.06)); d[k+1]=Math.round(255*Math.min(1,m*.9+.05)); d[k+2]=Math.round(255*Math.min(1,m*.86+.07)); d[k+3]=255; }
      x.putImageData(im,0,0); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=4; return t; })();
    const seedMats=[0xf0e2cf,0xe4d8ec,0xdccbb4].map(color=>new THREE.MeshPhysicalMaterial({color,map:seedTex,bumpMap:seedTex,bumpScale:2.2,roughness:.55,metalness:0,clearcoat:.5,clearcoatRoughness:.35,sheen:.6,sheenColor:new THREE.Color(0xe6dcff),envMapIntensity:1.6}));
    const seam=new THREE.MeshBasicMaterial({color:0x6B45B8,transparent:true,opacity:.45,depthWrite:false});
    const capsuleGeo=new THREE.CapsuleGeometry(.23,.65,12,24), ringGeo=new THREE.TorusGeometry(.231,.009,8,48);
    /* a solid seed: an asymmetric tapered ellipsoid with a shallow crease along it */
    const seedGeo=(()=>{ const g=new THREE.SphereGeometry(1,48,32), p=g.attributes.position;
      for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i), taper=1-.22*y, crease=.055*Math.exp(-Math.pow(x/.15,2))*Math.max(0,z)*Math.max(0,1-y*y);
        p.setXYZ(i,x*.32*taper+.045*(1-y*y),y*.53,z*.23*taper-crease); } g.computeVertexNormals(); return g; })();
    const rnd=(a,b)=>a+Math.random()*(b-a);
    const make=(kind,i)=>{ const group=new THREE.Group(); group.add(new THREE.Mesh(kind==='caps'?capsuleGeo:seedGeo,kind==='caps'?mats[i%3]:seedMats[i%3]));
      if(kind==='caps'){ const r=new THREE.Mesh(ringGeo,seam); r.rotation.x=Math.PI/2; group.add(r); } scene.add(group);
      const z=rnd(-5,6); let y=rnd(-1,1);
      /* the nearer ones keep out of the headline's band (the upper middle of the screen) */
      const front=kind==='caps'&&i<(innerWidth<760?2:4);
      if(!front&&z>1&&y>-.05&&y<.55) y=Math.random()<.5?rnd(-1,-.12):rnd(.62,1);
      return {group,front,x:rnd(-1,1),y,z:front?rnd(3,6.5):z,phase:rnd(0,6.28),rx:rnd(0,6.28),ry:rnd(0,6.28),rz:rnd(0,6.28),s:rnd(.65,1.6),v:rnd(.3,1),ox:0,oy:0}; };
    const items=[...Array.from({length:CAPS},(_,i)=>make('caps',i)),...Array.from({length:SEEDS},(_,i)=>make('seed',i))];
    const pointer=new THREE.Vector2(99,99), proj=new THREE.Vector3(), reduced=matchMedia('(prefers-reduced-motion: reduce)');
    addEventListener('pointermove',e=>{ const r=box.getBoundingClientRect(); pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2); },{passive:true});
    document.documentElement.addEventListener('pointerleave',()=>pointer.set(99,99));
    const size=()=>{ const r=box.getBoundingClientRect(); if(!r.width||!r.height) return; camera.aspect=r.width/r.height; camera.updateProjectionMatrix(); renderer.setSize(r.width,r.height,false); if(fr) fr.setSize(r.width,r.height,false); const v=new THREE.Vector2(); renderer.getDrawingBufferSize(v); glassU.uRes.value.copy(v); };
    size(); new ResizeObserver(size).observe(box);
    let t=0, last=performance.now(), on=true, raf=0, intro=0;
    const frame=now=>{ raf=0; if(!on) return; const dt=Math.min(.05,(now-last)/1000); last=now; t+=dt*(reduced.matches?0:SPEED); intro=Math.min(1,intro+dt/1.8);
      const ie=1-Math.pow(1-intro,3);
      for(const p of items){ const g=p.group, h=Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*(18-p.z), w=h*camera.aspect;
        g.position.set(p.x*w*.93+.45*Math.sin(t*p.v+p.phase),p.y*h*.94+.42*Math.cos(t*p.v+p.phase)-(1-ie)*h*.25,p.z+.25*Math.sin(t+p.phase));
        let tx=0, ty=0; /* no reaction to the pointer on the first screen */ if(false){ proj.copy(g.position).project(camera); const dx=(proj.x-pointer.x)*camera.aspect, dy=proj.y-pointer.y, d=Math.hypot(dx,dy); if(d<.35&&d>.001){ const f=(.35-d)*h*2.2; tx=dx/d*f; ty=dy/d*f; } }
        const a=1-Math.exp(-dt*5); p.ox+=(tx-p.ox)*a; p.oy+=(ty-p.oy)*a; g.position.x+=p.ox; g.position.y+=p.oy;
        g.rotation.set(p.rx+t*p.v*.2,p.ry+t*p.v*.31,p.rz+t*p.v*.13); g.scale.setScalar(p.s*SIZE*(.6+.4*ie)); }
      if(fr){ for(const p of items) p.group.visible=!p.front; renderer.render(scene,camera);
        scene.background=null; for(const p of items) p.group.visible=p.front; fr.render(scene,camera); scene.background=bgTex; for(const p of items) p.group.visible=true; }
      else renderer.render(scene,camera); if(!reduced.matches||intro<1) raf=requestAnimationFrame(frame); };
    new IntersectionObserver(en=>{ on=en[0].isIntersecting; if(on&&!raf){ last=performance.now(); raf=requestAnimationFrame(frame); } }).observe(box);
    raf=requestAnimationFrame(frame);
    stage.classList.add('has-caps');
  }
}
