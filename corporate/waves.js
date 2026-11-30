/* Gradient waves: a WebGL sea of soft waves seen from above at an angle, fading into fog at a violet horizon, in the
   manner of React Bits' GradientWaves. The crests catch a light from one side; the waves swell where the pointer is,
   a click sends a ring of swell; they rise from flat on load; a little grain; the camera drifts with the scroll.
   GradientWaves.mount(el, options) puts a canvas in el and returns {destroy}. Without WebGL it returns null (the page
   keeps whatever is underneath). Drawn only while el is on screen; still with reduced motion. */
(function(){
  var VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS=[
'precision highp float;',
'uniform vec2 uRes;uniform float uT,uAmp,uIntro,uTilt,uZoom,uH,uFog,uScale,uRatio,uSwell,uTurb,uRelief,uLight,uSheen,uBright,uGrain,uScroll;',
'uniform vec3 uHor,uWave,uCrest;uniform vec2 uMouse;uniform float uMouseK;uniform vec3 uClick;',
'float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
'float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}',
'float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*noise(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}',
/* the sea: long swells across, shorter waves on top, broken up by turbulence; plus the pointer's swell and the click ring */
'float sea(vec2 q){float t=uT;vec2 w=q*uScale*vec2(1.,uRatio);',
' float h=sin(w.x*.55+t*.9+fbm(w*.25+t*.05)*uTurb*.12)*.55;',
' h+=sin(w.x*.9-w.y*.6+t*1.3)*.28+sin(w.x*.3+w.y*1.1-t*.7)*.22;',
' h+=(fbm(w*.35+vec2(t*.12,-t*.08))-.5)*uTurb*.02;',
' h*=uSwell*.055;',
' float dm=length(q-uMouse);h+=uMouseK*1.4*exp(-dm*dm*.18);',
' if(uClick.z>0.){float r=uClick.z*9.;float dc=length(q-uClick.xy);h+=sin((dc-r)*2.2)*exp(-pow(dc-r,2.)*.6)*exp(-uClick.z*1.6)*1.6;}',
' return h*uAmp*uIntro;}',
'void main(){vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;',
' float tl=radians((90.-uTilt)*.45);vec3 ro=vec3(0.,uH,uScroll);',
' vec3 fw=normalize(vec3(0.,-sin(tl),cos(tl)));vec3 rt=vec3(1.,0.,0.);vec3 up=cross(fw,rt);',
' vec3 rd=normalize(fw*uZoom*1.6+uv.x*rt-uv.y*up);',
' vec3 col;',
' if(rd.y<-.002){float d=-ro.y/rd.y;vec3 P=ro+rd*d;',
'  /* a few steps to the waved surface, so the crests stand up against what lies behind */',
'  for(int i=0;i<5;i++){float hh=sea(P.xz);float dd=(P.y-hh)/max(-rd.y,.05);P+=rd*dd*.6;}',
'  vec2 e=vec2(.35,0.);float h0=sea(P.xz);vec3 n=normalize(vec3(sea(P.xz-e.xy)-sea(P.xz+e.xy),2.*e.x/max(uRelief,.05),sea(P.xz-e.yx)-sea(P.xz+e.yx)));',
'  float la=radians(uLight);vec3 L=normalize(vec3(cos(la),.55,sin(la)));',
'  float dif=pow(clamp(dot(n,L)*.55+.45,0.,1.),1.6);float crest=smoothstep(.2,1.,h0/(max(uAmp*uIntro,.01)*uSwell*.055+.001)*.5+.5);',
'  vec3 base=mix(uHor*.3,uWave*1.15,dif);',
'  base=mix(base,uCrest,clamp(pow(crest,2.5)*.6+pow(dif,6.)*.5,0.,1.));',
'  vec3 H=normalize(L-rd);base+=uCrest*pow(max(dot(n,H),0.),40.)*(.9+uSheen);',
'  float fog=1.-exp(-d/(uFog*2.2));col=mix(base,uHor,clamp(fog,0.,1.));',
' } else { float s=clamp(rd.y*6.,0.,1.);col=mix(uHor,uHor*.35,s); }',
' col*=uBright;',
' col+=(hash(gl_FragCoord.xy+fract(uT*7.)*91.)-.5)*uGrain*.18;',
' gl_FragColor=vec4(col,1.);}'].join('\n');
  function hex(c){ c=c.replace('#',''); return [parseInt(c.substr(0,2),16)/255,parseInt(c.substr(2,2),16)/255,parseInt(c.substr(4,2),16)/255]; }
  function mount(el,o){ o=o||{};
    var D={horizonColor:'#5227FF',waveColor:'#FF9FFC',crestColor:'#FFFFFF',speed:.4,amplitude:2.5,relief:1,lightAngle:120,mouseInteraction:true,swellOnClick:true,
      waveScale:.6,waveRatio:.9,swell:35,turbulence:20,tilt:64,zoom:1,height:5.5,fogDepth:15,sheen:0,brightness:1,opacity:1,grain:.2,quality:'medium',intro:true,parallaxStrength:.5,mouseStrength:.6,paused:false};
    for(var k in D) if(o[k]===undefined) o[k]=D[k];
    var c=document.createElement('canvas'); c.className='gwaves'; c.setAttribute('aria-hidden','true'); c.style.opacity=o.opacity;
    var gl=c.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'}); if(!gl) return null;
    function sh(t,s){ var x=gl.createShader(t); gl.shaderSource(x,s); gl.compileShader(x); if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(x); return x; }
    var pr=gl.createProgram(); try{ gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS)); gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS)); }catch(e){ console.warn('waves',e); return null; }
    gl.linkProgram(pr); gl.useProgram(pr);
    var b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    var ap=gl.getAttribLocation(pr,'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
    var U={}; ['uRes','uT','uAmp','uIntro','uTilt','uZoom','uH','uFog','uScale','uRatio','uSwell','uTurb','uRelief','uLight','uSheen','uBright','uGrain','uScroll','uHor','uWave','uCrest','uMouse','uMouseK','uClick'].forEach(function(n){ U[n]=gl.getUniformLocation(pr,n); });
    gl.uniform3fv(U.uHor,hex(o.horizonColor)); gl.uniform3fv(U.uWave,hex(o.waveColor)); gl.uniform3fv(U.uCrest,hex(o.crestColor));
    gl.uniform1f(U.uAmp,o.amplitude/2.5); gl.uniform1f(U.uTilt,o.tilt); gl.uniform1f(U.uZoom,o.zoom); gl.uniform1f(U.uH,o.height); gl.uniform1f(U.uFog,o.fogDepth);
    gl.uniform1f(U.uScale,o.waveScale); gl.uniform1f(U.uRatio,o.waveRatio); gl.uniform1f(U.uSwell,o.swell); gl.uniform1f(U.uTurb,o.turbulence); gl.uniform1f(U.uRelief,o.relief);
    gl.uniform1f(U.uLight,o.lightAngle); gl.uniform1f(U.uSheen,o.sheen); gl.uniform1f(U.uBright,o.brightness); gl.uniform1f(U.uGrain,o.grain);
    el.appendChild(c);
    var Q={low:.45,medium:.65,high:1}[o.quality]||.65, reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function size(){ var r=el.getBoundingClientRect(), dpr=Math.min(2,devicePixelRatio||1)*Q; c.width=Math.max(2,Math.round(r.width*dpr)); c.height=Math.max(2,Math.round(r.height*dpr)); gl.viewport(0,0,c.width,c.height); gl.uniform2f(U.uRes,c.width,c.height); }
    size(); var ro=('ResizeObserver' in window)?new ResizeObserver(size):null; if(ro) ro.observe(el); else addEventListener('resize',size);
    /* the pointer as a point on the sea (roughly: across = x, depth from the screen height) */
    var mx=0,my=8,mk=0,mkT=0,clk=[0,0,0],clkOn=false,t0=performance.now(),last=t0,T=0,on=true,raf=0,sy=0;
    if(o.mouseInteraction) el.addEventListener('pointermove',function(e){ var r=el.getBoundingClientRect(), u=(e.clientX-r.left)/r.width-.5, v=(e.clientY-r.top)/r.height;
      mx=u*(10+14*v); my=3+(1-v)*14; mkT=o.mouseStrength; });
    if(o.mouseInteraction) el.addEventListener('pointerleave',function(){ mkT=0; });
    if(o.swellOnClick) el.addEventListener('pointerdown',function(){ clk=[mx,my,.001]; clkOn=true; });
    addEventListener('scroll',function(){ sy=scrollY; },{passive:true});
    function frame(now){ raf=0; if(!on) return; var dt=Math.min(.05,(now-last)/1000); last=now; if(!o.paused&&!reduce) T+=dt*o.speed*2.5;
      mk+=(mkT-mk)*Math.min(1,dt*4); if(clkOn){ clk[2]+=dt*.6; if(clk[2]>2.5){ clkOn=false; clk[2]=0; } }
      var it=o.intro&&!reduce?Math.min(1,(now-t0)/2200):1; it=1-Math.pow(1-it,3);
      gl.uniform1f(U.uT,T); gl.uniform1f(U.uIntro,.08+.92*it); gl.uniform2f(U.uMouse,mx,my); gl.uniform1f(U.uMouseK,mk); gl.uniform3f(U.uClick,clk[0],clk[1],clk[2]);
      gl.uniform1f(U.uScroll,sy/innerHeight*3*o.parallaxStrength);
      gl.drawArrays(gl.TRIANGLES,0,3); if(!reduce||it<1) raf=requestAnimationFrame(frame); }
    var io=('IntersectionObserver' in window)?new IntersectionObserver(function(en){ on=en[0].isIntersecting; if(on&&!raf){ last=performance.now(); raf=requestAnimationFrame(frame); } }):null; if(io) io.observe(el);
    raf=requestAnimationFrame(frame); if(reduce) setTimeout(function(){ frame(performance.now()); },50);
    return {canvas:c,destroy:function(){ on=false; if(io) io.disconnect(); if(ro) ro.disconnect(); c.remove(); }};
  }
  window.GradientWaves={mount:mount};
  /* on this site: the background of the first screen, in the brand violets (the glow video stays only as the fallback) */
  var st=document.querySelector('.hero-glow .stage'); if(!st) return;
  var w=mount(st,{horizonColor:'#2A0D62',waveColor:'#7E52CC',crestColor:'#E6DDF6',speed:.4,amplitude:2.5,relief:1,lightAngle:120,waveScale:.6,waveRatio:.9,
    swell:35,turbulence:20,tilt:64,zoom:1,height:5.5,fogDepth:15,sheen:0,brightness:1,grain:.2,quality:innerWidth<760?'low':'medium',parallaxStrength:.5,mouseStrength:.6});
  if(w){ st.classList.add('has-waves'); var v=st.querySelector('.hv'); if(v){ v.pause(); v.removeAttribute('autoplay'); [].slice.call(v.querySelectorAll('source')).forEach(function(x){ x.remove(); }); v.removeAttribute('src'); v.load(); } }
})();
