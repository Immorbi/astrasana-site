/* First screen: glass capsules and seeds float over the rays (from the client's "Seed to patient" scene, three.js r170).
   Soft-box reflections in iridescent glass, slow drift and tumble, the objects part round the cursor. The ones nearest
   the camera keep out of the headline's band so it stays readable. Paused while the first screen is off screen; still
   with reduced motion. Settings as the scene's defaults: 8 capsules, 35 seeds, size 1, speed 0.5, roughness 0.16. */
import * as THREE from '../land/vendor/three-0.170.module.min.js';
const stage=document.querySelector('.hero-glow .stage');
if(stage){
  const CAPS=innerWidth<760?5:8, SEEDS=innerWidth<760?18:35, SPEED=.5, ROUGH=.16, SIZE=innerWidth<760?.85:1;
  let renderer; try{ renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'}); }catch(e){ renderer=null; }
  if(renderer){
    const box=document.createElement('div'); box.className='hero-caps'; box.setAttribute('aria-hidden','true'); stage.appendChild(box);
    const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(42,1,.1,100); camera.position.z=18;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.6)); renderer.setClearColor(0x000000,0); renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.15;
    box.appendChild(renderer.domElement);
    /* procedural studio: luminous soft boxes reflected in the glass */
    const env=new THREE.Scene(); env.background=new THREE.Color(0x252039);
    const softbox=(c,x,y,z,w,h)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide})); m.position.set(x,y,z); m.lookAt(0,0,0); env.add(m); };
    softbox(0xffffff,-5,5,4,3,9); softbox(0xc0a5ff,5,2,2,2,8); softbox(0x9fffd2,1,-5,3,7,2); softbox(0x8c76db,0,3,-5,8,3);
    const pm=new THREE.PMREMGenerator(renderer); scene.environment=pm.fromScene(env,.05).texture; pm.dispose();
    scene.add(new THREE.HemisphereLight(0xe9e5ff,0x48325e,1.4));
    const mats=[0xb9a5fa,0xa4deb5,0xdad2f7].map(color=>new THREE.MeshPhysicalMaterial({color,metalness:0,roughness:ROUGH,transmission:.92,thickness:.45,ior:1.46,clearcoat:1,clearcoatRoughness:.09,iridescence:.22,iridescenceIOR:1.35,envMapIntensity:1.5}));
    const seam=new THREE.MeshPhysicalMaterial({color:0xc6dfd8,metalness:.35,roughness:.2,transparent:true,opacity:.65});
    const capsuleGeo=new THREE.CapsuleGeometry(.23,.65,12,24), ringGeo=new THREE.TorusGeometry(.231,.009,8,48);
    /* a solid seed: an asymmetric tapered ellipsoid with a shallow crease along it */
    const seedGeo=(()=>{ const g=new THREE.SphereGeometry(1,48,32), p=g.attributes.position;
      for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i), taper=1-.22*y, crease=.055*Math.exp(-Math.pow(x/.15,2))*Math.max(0,z)*Math.max(0,1-y*y);
        p.setXYZ(i,x*.32*taper+.045*(1-y*y),y*.53,z*.23*taper-crease); } g.computeVertexNormals(); return g; })();
    const rnd=(a,b)=>a+Math.random()*(b-a);
    const make=(kind,i)=>{ const group=new THREE.Group(); group.add(new THREE.Mesh(kind==='caps'?capsuleGeo:seedGeo,mats[i%3]));
      if(kind==='caps'){ const r=new THREE.Mesh(ringGeo,seam); r.rotation.x=Math.PI/2; group.add(r); } scene.add(group);
      const z=rnd(-5,6); let y=rnd(-1,1);
      /* the nearer ones keep out of the headline's band (the upper middle of the screen) */
      if(z>1&&y>-.05&&y<.55) y=Math.random()<.5?rnd(-1,-.12):rnd(.62,1);
      return {group,x:rnd(-1,1),y,z,phase:rnd(0,6.28),rx:rnd(0,6.28),ry:rnd(0,6.28),rz:rnd(0,6.28),s:rnd(.65,1.6),v:rnd(.3,1),ox:0,oy:0}; };
    const items=[...Array.from({length:CAPS},(_,i)=>make('caps',i)),...Array.from({length:SEEDS},(_,i)=>make('seed',i))];
    const pointer=new THREE.Vector2(99,99), proj=new THREE.Vector3(), reduced=matchMedia('(prefers-reduced-motion: reduce)');
    addEventListener('pointermove',e=>{ const r=box.getBoundingClientRect(); pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2); },{passive:true});
    document.documentElement.addEventListener('pointerleave',()=>pointer.set(99,99));
    const size=()=>{ const r=box.getBoundingClientRect(); if(!r.width||!r.height) return; camera.aspect=r.width/r.height; camera.updateProjectionMatrix(); renderer.setSize(r.width,r.height,false); };
    size(); new ResizeObserver(size).observe(box);
    let t=0, last=performance.now(), on=true, raf=0, intro=0;
    const frame=now=>{ raf=0; if(!on) return; const dt=Math.min(.05,(now-last)/1000); last=now; t+=dt*(reduced.matches?0:SPEED); intro=Math.min(1,intro+dt/1.8);
      const ie=1-Math.pow(1-intro,3);
      for(const p of items){ const g=p.group, h=Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*(18-p.z), w=h*camera.aspect;
        g.position.set(p.x*w*.93+.45*Math.sin(t*p.v+p.phase),p.y*h*.94+.42*Math.cos(t*p.v+p.phase)-(1-ie)*h*.25,p.z+.25*Math.sin(t+p.phase));
        let tx=0, ty=0; if(!reduced.matches){ proj.copy(g.position).project(camera); const dx=(proj.x-pointer.x)*camera.aspect, dy=proj.y-pointer.y, d=Math.hypot(dx,dy); if(d<.35&&d>.001){ const f=(.35-d)*h*2.2; tx=dx/d*f; ty=dy/d*f; } }
        const a=1-Math.exp(-dt*5); p.ox+=(tx-p.ox)*a; p.oy+=(ty-p.oy)*a; g.position.x+=p.ox; g.position.y+=p.oy;
        g.rotation.set(p.rx+t*p.v*.2,p.ry+t*p.v*.31,p.rz+t*p.v*.13); g.scale.setScalar(p.s*SIZE*(.6+.4*ie)); }
      renderer.render(scene,camera); if(!reduced.matches||intro<1) raf=requestAnimationFrame(frame); };
    new IntersectionObserver(en=>{ on=en[0].isIntersecting; if(on&&!raf){ last=performance.now(); raf=requestAnimationFrame(frame); } }).observe(box);
    raf=requestAnimationFrame(frame);
    stage.classList.add('has-caps');
  }
}
