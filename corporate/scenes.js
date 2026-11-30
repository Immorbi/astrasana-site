/* Two scroll scenes on the homepage.
   1. The giant line: "Cultivated to the Highest Standards." runs through the screen in one line while a half circle of the
      greenhouse grows from the left edge; inside the circle the line is white. The circle ends up covering the screen with the
      first frame of the greenhouse video, so the next block continues from the same picture.
   2. Partners: two glass spheres (a WebGL shader) come together and merge into one while the three phrases of the title
      appear one after another; the ground runs from the deep violet of the globe block into the white of the logo wall.
   Without GSAP, with reduced motion or without WebGL the scenes stand still in their final state. */
(function(){
  var M=window.Motion, ok=M&&!M.reduce&&M.gsap&&M.ScrollTrigger, g=ok&&M.gsap;
  if(!ok) document.documentElement.classList.add('no-motion');

  /* ---------- 1. the giant line ---------- */
  var bl=document.querySelector('.bl');
  if(bl&&ok){
    var st=bl.querySelector('.bl-stage'), lines=[].slice.call(bl.querySelectorAll('.bl-line')), disc=bl.querySelector('.bl-disc'), p={x:0,c:0};
    function draw(){ var W=st.clientWidth, H=st.clientHeight, L=lines[0].scrollWidth;
      /* the line enters from the right and leaves to the left */
      var x=W-(W+L)*p.x; lines.forEach(function(l){ l.style.transform='translate3d('+x.toFixed(1)+'px,-50%,0)'; });
      /* the circle: from nothing to a half circle on the left edge, then out until it covers the screen */
      var r0=Math.min(H*.42,W*.36), r1=Math.hypot(W,H)*1.02, r;
      if(p.c<.5){ var a=p.c/.5; r=r0*(a*a*(3-2*a)); } else { var b=(p.c-.5)/.5; r=r0+(r1-r0)*b*b; }
      var cx=p.c<.5?0:W*.5*((p.c-.5)/.5);
      disc.style.clipPath='circle('+r.toFixed(1)+'px at '+cx.toFixed(1)+'px 50%)'; }
    draw(); addEventListener('resize',draw);
    g.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:bl,start:'top top',end:'+=260%',pin:true,scrub:1,anticipatePin:1,invalidateOnRefresh:true}})
      .to(p,{x:1,duration:1,ease:'none',onUpdate:draw},0)
      .to(p,{c:.5,duration:.35,ease:'power1.out',onUpdate:draw},.1)
      .to(p,{c:1,duration:.4,ease:'power2.in',onUpdate:draw},.68)
      .to({},{duration:.06});
  }

  /* ---------- 2. glass spheres ---------- */
  var pa=document.querySelector('.pa-stage'), cv=pa&&pa.querySelector('.pa-gl');
  if(pa&&cv){
    var gl=cv.getContext('webgl',{antialias:false,premultipliedAlpha:false,alpha:true});
    var parts=[].slice.call(pa.querySelectorAll('.pa-t span')), S={m:ok?0:1};
    if(gl){
      var VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
      var FS=[
'precision highp float;',
'uniform vec2 R;uniform float T,Mg,P;',
'vec3 hex(float r,float g,float b){return vec3(r,g,b)/255.;}',
/* the ground: deep violet at the top, lilac, then white at the bottom (screen y from 0 at the bottom to 1 at the top) */
'vec3 ground(vec2 uv){float y=clamp(uv.y,0.,1.);',
'  vec3 c=mix(hex(255.,255.,255.),hex(220.,206.,245.),smoothstep(0.,.14,y));',
'  c=mix(c,hex(122.,85.,196.),smoothstep(.14,.36,y));c=mix(c,hex(43.,14.,98.),smoothstep(.36,.68,y));c=mix(c,hex(20.,5.,46.),smoothstep(.68,1.,y));',
'  c+=hex(150.,110.,230.)*.22*exp(-pow(length((uv-vec2(.5,.42))*vec2(R.x/R.y,1.)),2.)*5.);',
'  return c;}',
'float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}',
'vec2 C1,C2;float R1,R2;',
'float sdf(vec2 p){return smin(length(p-C1)-R1,length(p-C2)-R2,.2);}',
'void main(){',
'  float s=min(R.x,R.y);vec2 uv=gl_FragCoord.xy/R;vec2 p=(gl_FragCoord.xy-.5*R)/s;',
'  float port=step(R.x,R.y);vec2 dir=mix(vec2(1.,0.),vec2(0.,1.),port);',
'  vec2 mid=mix(vec2(0.,-.19),vec2(0.,-.1*R.y/R.x),port);',
'  float m=Mg, sep=mix(mix(.58,.46,port),0.,m*m*(3.-2.*m));',
'  vec2 w=vec2(sin(T*.5),cos(T*.43))*.012;',
'  C1=mid-dir*sep+w;C2=mid+dir*sep-w;',
'  float rr=mix(.19,.22,port);R1=rr;R2=rr*mix(1.,.98,m);',
/* volume carried over: once merged the one sphere is a little larger */
'  float big=smoothstep(.75,1.,m);R1=mix(R1,rr*1.26,big);R2=mix(R2,rr*1.26,big);',
'  float d=sdf(p),e=.002;vec2 gr=normalize(vec2(sdf(p+vec2(e,0.))-sdf(p-vec2(e,0.)),sdf(p+vec2(0.,e))-sdf(p-vec2(0.,e)))+1e-6);',
'  vec3 bg=ground(uv);',
/* a soft shade on the ground around the glass */
'  float sh=exp(-max(d,0.)*9.);vec3 col=bg*(1.-.18*sh);',
'  float rad=mix(rr,rr*1.26,big);float h=clamp(-d/rad,0.,1.);float edge=1.-h;',
'  vec3 n=normalize(vec3(gr*sqrt(edge)*1.1,sqrt(max(1.-edge*edge,0.))+.08));',
/* glass: the ground seen through a lens (turned over), a cool lilac tint, a bright rim with a little colour in it, one highlight */
'  vec2 ruv=uv-n.xy*vec2(s/R.x,s/R.y)*.55;vec3 inside=ground(vec2(ruv.x,1.-ruv.y*.9+.05));',
'  inside=mix(inside,inside*vec3(.86,.84,1.)+vec3(.02,.01,.05),.6);',
'  float fr=pow(1.-n.z,2.6);float ang=atan(gr.y,gr.x);',
'  vec3 iri=.5+.5*cos(vec3(0.,2.1,4.2)+ang*1.+T*.2);',
'  vec3 glass=inside+fr*(.75*vec3(1.)+.35*iri*vec3(.8,.7,1.));',
'  vec3 L=normalize(vec3(-.45,.6,.75));float sp=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),60.);glass+=sp*.9;',
'  glass+=pow(max(dot(n,normalize(vec3(.5,-.7,.6))),0.),12.)*.12*vec3(.8,.9,1.);',
'  float px=1.6/s;float a=smoothstep(px,-px,d);',
'  col=mix(col,glass,a);',
'  gl_FragColor=vec4(col,1.);}'].join('\n');
      function sh(t,src){ var o=gl.createShader(t); gl.shaderSource(o,src); gl.compileShader(o); if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){ console.warn(gl.getShaderInfoLog(o)); return null; } return o; }
      var vs=sh(gl.VERTEX_SHADER,VS), fs=sh(gl.FRAGMENT_SHADER,FS), pr=vs&&fs&&gl.createProgram();
      if(pr){ gl.attachShader(pr,vs); gl.attachShader(pr,fs); gl.linkProgram(pr); if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) pr=null; }
      if(!pr) gl=null;
    }
    if(gl){
      gl.useProgram(pr); var b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      var al=gl.getAttribLocation(pr,'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
      var uR=gl.getUniformLocation(pr,'R'), uT=gl.getUniformLocation(pr,'T'), uM=gl.getUniformLocation(pr,'Mg');
      var vis=false, raf=0, t0=performance.now();
      function size(){ var dpr=Math.min(1.5,devicePixelRatio||1), w=Math.round(cv.clientWidth*dpr), h=Math.round(cv.clientHeight*dpr); if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; } gl.viewport(0,0,cv.width,cv.height); }
      function frame(){ raf=0; size(); gl.uniform2f(uR,cv.width,cv.height); gl.uniform1f(uT,ok?(performance.now()-t0)/1000:0); gl.uniform1f(uM,S.m); gl.drawArrays(gl.TRIANGLES,0,3); if(vis&&ok) raf=requestAnimationFrame(frame); }
      new IntersectionObserver(function(es){ vis=es[0].isIntersecting; if(vis&&!raf) raf=requestAnimationFrame(frame); }).observe(pa);
      addEventListener('resize',function(){ if(!raf) frame(); }); frame();
    } else { pa.classList.add('no-gl'); }
    if(ok){
      g.set(parts,{autoAlpha:0,y:24});
      g.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:pa,start:'top top',end:'+=220%',pin:true,scrub:1,anticipatePin:1,invalidateOnRefresh:true}})
        .to(S,{m:1,duration:1,ease:'sine.inOut'},0)
        .to(parts[0],{autoAlpha:1,y:0,duration:.18,ease:'power2.out'},.02)
        .to(parts[1],{autoAlpha:1,y:0,duration:.18,ease:'power2.out'},.36)
        .to(parts[2],{autoAlpha:1,y:0,duration:.18,ease:'power2.out'},.7)
        .to({},{duration:.2});
    }
  }

  if(ok){ var ST=M.ScrollTrigger; ST.sort(function(a,b){ var x=a.pin||a.trigger, y=b.pin||b.trigger; if(!x||!y||x===y) return 0; return x.compareDocumentPosition(y)&4?-1:1; }); ST.refresh(); }
})();
