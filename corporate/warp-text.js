/* WarpText (React Bits), ported to plain JS and WebGL2 (the component's own fragment shader; ogl replaced by a few raw
   WebGL calls). The text is drawn into a texture and bent: a slow ambient drift, a lens that follows the pointer, a ring
   on click, a refracting intro. WarpText.mount(container, props) -> {destroy, rasterize}. Without WebGL2 it returns
   null and the page keeps its own text. */
(function(){
  var LENS_MODES={bulge:0,pinch:1,swirl:2}, INTRO_MS=1600, RIPPLE_LIFE=1.6, MAX_CLICKS=4;
  var VERT=`#version 300 es
in vec2 position;
in vec2 uv;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;
  var FRAG=`#version 300 es
precision highp float;

uniform sampler2D uTextTexture;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uPointerActive;
uniform float uTime;
uniform float uWarpStrength;
uniform float uWarpScale;
uniform float uSpeed;
uniform float uPointerInfluence;
uniform float uPointerStrength;
uniform float uRefraction;
uniform float uChromatic;
uniform float uRipple;
uniform float uMotion;
uniform float uLens;
uniform float uIntro;
uniform float uReveal;
uniform float uBackdrop;
uniform vec4 uClicks[4];

in vec2 vUv;
out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);

  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise(p);
    p *= 2.02;
    amplitude *= 0.5;
  }
  return value;
}

vec4 sampleText(vec2 uv) {
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    return vec4(0.0);
  }
  return texture(uTextTexture, uv);
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float time = uTime * uSpeed;
  float scale = max(uWarpScale, 0.001);

  vec2 drift = vec2(time * 0.055, -time * 0.045);
  float n1 = fbm(uv * scale * 3.1 + drift);
  float n2 = fbm((uv + 19.17) * scale * 3.4 - drift.yx);
  vec2 ambient = (vec2(n1, n2) - 0.5) * (uWarpStrength * 0.045 * uMotion + uIntro * 0.18);

  vec2 pointerDelta = uv - uPointer;
  vec2 aspectDelta = vec2(pointerDelta.x * aspect, pointerDelta.y);
  float dist = length(aspectDelta);
  float radius = max(uPointerInfluence, 0.001);
  float t = clamp(dist / radius, 0.0, 1.0);
  float lens = smoothstep(radius, 0.0, dist) * uPointerActive;
  float bulge = t * (1.0 - t) * (1.0 - t) * 6.75 * uPointerActive;
  vec2 dir = dist > 0.0001 ? vec2(aspectDelta.x / aspect, aspectDelta.y) / dist : vec2(0.0);

  float rippleWave = sin(dist * 28.0 - time * 4.2) * 0.5 + 0.5;
  float rippleRing = (rippleWave - 0.5) * uRipple;
  vec2 pointerWarp = dir * rippleRing * bulge * uPointerStrength * 0.016;

  if (uLens > 1.5) {
    float twist = (1.0 - t) * (1.0 - t) * uPointerActive * uPointerStrength * 2.4;
    float s = sin(twist);
    float c = cos(twist);
    vec2 turned = vec2(aspectDelta.x * c - aspectDelta.y * s, aspectDelta.x * s + aspectDelta.y * c);
    pointerWarp += vec2(turned.x / aspect, turned.y) - pointerDelta;
  } else {
    float side = uLens > 0.5 ? -1.0 : 1.0;
    pointerWarp -= dir * side * bulge * uPointerStrength * 0.045;
  }

  vec2 shock = vec2(0.0);
  float shockLight = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 click = uClicks[i];
    if (click.w <= 0.0) continue;
    vec2 clickDelta = uv - click.xy;
    vec2 clickAspect = vec2(clickDelta.x * aspect, clickDelta.y);
    float clickDist = length(clickAspect);
    float age = click.z;
    float offset = (clickDist - age * 0.9) / (0.06 + age * 0.06);
    float fade = 1.0 - smoothstep(0.0, 1.6, age);
    float energy = exp(-offset * offset) * fade * smoothstep(0.0, 0.08, age) * click.w;
    vec2 clickDir = clickDist > 0.0001 ? vec2(clickAspect.x / aspect, clickAspect.y) / clickDist : vec2(0.0);
    shock -= clickDir * offset * energy * 0.09;
    shockLight += energy;
  }

  vec2 bend = pointerWarp + shock;
  vec2 rest = uv + ambient;
  vec2 splitDir = ambient + bend;
  float splitLen = length(splitDir);
  splitDir = splitLen > 0.00001 ? splitDir / splitLen : vec2(0.7071, 0.7071);
  vec2 split = splitDir * uRefraction * 0.16 * (0.35 + lens * 1.65 + uIntro * 3.0);
  float dispersion = uChromatic * 0.5;

  vec3 ink = vec3(0.0);
  vec3 cover = vec3(0.0);
  vec3 weight = vec3(0.0);
  for (int i = 0; i < 7; i++) {
    float k = 1.0 - float(i) / 3.0;
    vec4 tap = sampleText(rest + bend * (1.0 + dispersion * k) + split * k);
    vec3 band = vec3(max(k, 0.0), 1.0 - abs(k), max(-k, 0.0));
    ink += tap.rgb * band;
    cover += tap.a * band;
    weight += band;
  }
  ink /= weight;
  cover /= weight;
  float a = max(max(cover.r, cover.g), cover.b);
  vec3 color = ink + (a - cover) * uBackdrop;
  color = min(color + (lens + shockLight * 0.5) * cover.g * 0.055, vec3(a));
  fragColor = vec4(color, a) * uReveal;
}
`;
  function fv(v){ return typeof v==='number'?v+'px':v; }
  function smooth(v){ return v*v*(3-2*v); }
  function lum(color){ var c=document.createElement('canvas'); c.width=c.height=1; var x=c.getContext('2d',{willReadFrequently:true}); if(!x) return 1; x.fillStyle=color; x.fillRect(0,0,1,1); var d=x.getImageData(0,0,1,1).data; return (.2126*d[0]+.7152*d[1]+.0722*d[2])/255; }
  function measure(ctx,line,ls){ var ch=Array.from(line); return ch.reduce(function(w,c){ return w+ctx.measureText(c).width; },0)+Math.max(0,ch.length-1)*ls; }
  function drawLine(ctx,line,x,y,ls){ var ch=Array.from(line), cur=x-measure(ctx,line,ls)/2; ch.forEach(function(c,i){ ctx.fillText(c,cur,y); cur+=ctx.measureText(c).width+(i===ch.length-1?0:ls); }); }
  function buildText(container,width,height,dpr,p){
    var canvas=document.createElement('canvas'); canvas.width=Math.max(1,Math.floor(width*dpr)); canvas.height=Math.max(1,Math.floor(height*dpr));
    var ctx=canvas.getContext('2d'); if(!ctx) return {canvas:canvas,ink:p.color};
    var probe=document.createElement('span'); probe.textContent=p.text;
    Object.assign(probe.style,{position:'absolute',visibility:'hidden',pointerEvents:'none',whiteSpace:'pre',inset:'0 auto auto 0',color:p.color,fontFamily:p.fontFamily,fontSize:fv(p.fontSize),fontWeight:String(p.fontWeight),letterSpacing:fv(p.letterSpacing),lineHeight:typeof p.lineHeight==='number'?String(p.lineHeight):p.lineHeight});
    container.appendChild(probe); var cs=getComputedStyle(probe);
    var fs=parseFloat(cs.fontSize)||96, ink=cs.color||p.color, ff=cs.fontFamily||'sans-serif', fw=cs.fontWeight||String(p.fontWeight), ls=cs.letterSpacing==='normal'?0:parseFloat(cs.letterSpacing)||0, lh=parseFloat(cs.lineHeight);
    if(!isFinite(lh)) lh=fs*(typeof p.lineHeight==='number'?p.lineHeight:.92); probe.remove();
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,width,height); ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillStyle=ink; ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality='high';
    var lines=String(p.text||'').split('\n'); function font(){ ctx.font=fw+' '+fs+'px '+ff; } font();
    var widest=Math.max.apply(null,lines.map(function(l){ return measure(ctx,l,ls); }).concat([1])), block=Math.max(lh*lines.length,1), fit=Math.min(1,width*(p.fitWidth||.86)/widest,height*(p.fitHeight||.78)/block);
    if(fit<1){ fs*=fit; ls*=fit; lh*=fit; font(); }
    var y0=height/2-lh*(lines.length-1)/2; lines.forEach(function(l,i){ drawLine(ctx,l,width/2,y0+i*lh,ls); });
    return {canvas:canvas,ink:ink}; }
  function mount(container,props){ props=props||{};
    var D={text:'Bend the moment',color:'currentColor',warpStrength:.08,warpScale:1.7,speed:.55,pointerInfluence:.42,pointerStrength:.38,refraction:.018,chromatic:0,ripple:true,clickRipple:true,idleDrift:.2,lens:'bulge',intro:true,
      fontSize:'clamp(3rem, 10vw, 9rem)',fontWeight:800,fontFamily:'inherit',letterSpacing:'-0.06em',lineHeight:.9};
    var P={}; for(var k in D) P[k]=props[k]===undefined?D[k]:props[k]; P.fitWidth=props.fitWidth; P.fitHeight=props.fitHeight;
    var wrap=document.createElement('div'); wrap.className='warp-text'+(props.className?' '+props.className:''); wrap.setAttribute('aria-hidden','true'); container.appendChild(wrap);
    var canvas=document.createElement('canvas'); canvas.setAttribute('aria-hidden','true'); wrap.appendChild(canvas);
    var gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true}); if(!gl){ wrap.remove(); return null; }
    function sh(t,s){ var x=gl.createShader(t); gl.shaderSource(x,s); gl.compileShader(x); if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)){ console.warn('WarpText',gl.getShaderInfoLog(x)); return null; } return x; }
    var vs=sh(gl.VERTEX_SHADER,VERT), fs=sh(gl.FRAGMENT_SHADER,FRAG); if(!vs||!fs){ wrap.remove(); return null; }
    var pr=gl.createProgram(); gl.attachShader(pr,vs); gl.attachShader(pr,fs); gl.linkProgram(pr); if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){ wrap.remove(); return null; } gl.useProgram(pr);
    /* the one big triangle with its uv, as ogl's Triangle */
    var vao=gl.createVertexArray(); gl.bindVertexArray(vao);
    function attr(name,data){ var b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW); var l=gl.getAttribLocation(pr,name); if(l<0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0); }
    attr('position',[-1,-1,3,-1,-1,3]); attr('uv',[0,0,2,0,0,2]);
    var U={}; ['uTextTexture','uResolution','uPointer','uPointerActive','uTime','uWarpStrength','uWarpScale','uSpeed','uPointerInfluence','uPointerStrength','uRefraction','uChromatic','uRipple','uMotion','uLens','uIntro','uReveal','uBackdrop','uClicks'].forEach(function(n){ U[n]=gl.getUniformLocation(pr,n)||gl.getUniformLocation(pr,n+'[0]'); });
    var tex=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,tex); [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(function(p){ gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR); });
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    gl.uniform1i(U.uTextTexture,0);
    function sync(){ gl.useProgram(pr); gl.uniform1f(U.uWarpStrength,P.warpStrength); gl.uniform1f(U.uWarpScale,P.warpScale); gl.uniform1f(U.uSpeed,P.speed); gl.uniform1f(U.uPointerInfluence,P.pointerInfluence);
      gl.uniform1f(U.uPointerStrength,P.pointerStrength); gl.uniform1f(U.uRefraction,P.refraction); gl.uniform1f(U.uChromatic,P.chromatic); gl.uniform1f(U.uRipple,P.ripple?1:0); gl.uniform1f(U.uLens,LENS_MODES[P.lens]||0); }
    sync(); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0,0,0,0);
    var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches, disposed=false, lost=false, raf=0, visible=true, pageVisible=!document.hidden, version=0, ready=false,
      introP=P.intro&&!reduce?0:1, lastFrame=0, frame=0, lastInk='', reveal=0, intro=0, backdrop=0, ptr={x:.5,y:.5,tx:.5,ty:.5,active:0,target:0}, clicks=[], slot=0, t0=performance.now();
    for(var i=0;i<MAX_CLICKS;i++) clicks.push([.5,.5,0,0]);
    function draw(){ if(disposed||lost) return; gl.viewport(0,0,canvas.width,canvas.height); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(pr); gl.bindVertexArray(vao);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.uniform2f(U.uResolution,canvas.width,canvas.height); gl.uniform2f(U.uPointer,ptr.x,ptr.y); gl.uniform1f(U.uPointerActive,reduce?ptr.active*.35:ptr.active);
      gl.uniform1f(U.uTime,reduce?0:(performance.now()-t0)/1000); gl.uniform1f(U.uMotion,reduce?0:1); gl.uniform1f(U.uIntro,intro); gl.uniform1f(U.uReveal,reveal); gl.uniform1f(U.uBackdrop,backdrop);
      var flat=[]; clicks.forEach(function(c){ flat.push(c[0],c[1],c[2],c[3]); }); gl.uniform4fv(U.uClicks,flat);
      gl.drawArrays(gl.TRIANGLES,0,3); }
    function rasterize(){ var v=++version; (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){ if(disposed||lost||v!==version) return;
      var r=wrap.getBoundingClientRect(); if(r.width<=0||r.height<=0) return; var dpr=Math.min(devicePixelRatio||1,2); lastInk=getComputedStyle(wrap).color;
      var ras=buildText(wrap,r.width,r.height,dpr,P); gl.bindTexture(gl.TEXTURE_2D,tex); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,ras.canvas);
      backdrop=lum(ras.ink)<.5?1:0; ready=true; draw(); }); }
    function resize(){ if(disposed||lost) return; var r=wrap.getBoundingClientRect(); if(r.width<=0||r.height<=0) return; var dpr=Math.min(devicePixelRatio||1,2);
      canvas.width=Math.round(r.width*dpr); canvas.height=Math.round(r.height*dpr); draw(); rasterize(); }
    function loop(now){ raf=0; if(disposed||lost) return; var el=(now-t0)/1000, dt=lastFrame?Math.min(now-lastFrame,50):16; lastFrame=now; frame++;
      if(ready&&introP<1) introP=Math.min(1,introP+dt/INTRO_MS); var settle=1-introP;
      if(ready&&frame%15===0&&getComputedStyle(wrap).color!==lastInk) rasterize();
      var drift=Math.min(Math.max(P.idleDrift,0),1), eng=ptr.target>0, ix=.5+Math.sin(el*.33)*(.08+drift*.2), iy=.5+Math.cos(el*.27)*(.06+drift*.2), f=1-Math.exp(-dt/(eng?130:470));
      ptr.x+=((eng?ptr.tx:ix)-ptr.x)*f; ptr.y+=((eng?ptr.ty:iy)-ptr.y)*f; ptr.active+=((eng?1:drift)-ptr.active)*(1-Math.exp(-dt/270));
      clicks.forEach(function(c){ if(c[3]<=0) return; c[2]+=dt/1000; if(c[2]>RIPPLE_LIFE) c[3]=0; });
      intro=settle*settle*settle; reveal=ready?smooth(Math.min(1,introP/.45)):0; draw(); if(visible&&pageVisible) raf=requestAnimationFrame(loop); }
    /* the pointer is read on the window, so the text bends even where other layers (the header, the fluid) are on top */
    function onMove(e){ if(e.pointerType==='touch') return; var r=canvas.getBoundingClientRect(); if(r.width<=0) return;
      var x=(e.clientX-r.left)/r.width, y=1-(e.clientY-r.top)/r.height; if(x<-.1||x>1.1||y<-.1||y>1.1){ ptr.target=0; return; } ptr.tx=x; ptr.ty=y; ptr.target=1; }
    function onDown(e){ if(!P.clickRipple) return; var r=canvas.getBoundingClientRect(); var x=(e.clientX-r.left)/r.width, y=1-(e.clientY-r.top)/r.height; if(x<0||x>1||y<0||y>1) return;
      var c=clicks[slot]; slot=(slot+1)%clicks.length; c[0]=x; c[1]=y; c[2]=0; c[3]=reduce?.35:1; }
    function onLeave(){ ptr.target=0; }
    addEventListener('pointermove',onMove,{passive:true}); addEventListener('pointerdown',onDown,{passive:true}); document.documentElement.addEventListener('pointerleave',onLeave);
    canvas.addEventListener('webglcontextlost',function(e){ e.preventDefault(); lost=true; if(raf) cancelAnimationFrame(raf); raf=0; container.classList.remove('has-warp'); });
    function onVis(){ pageVisible=!document.hidden; if(pageVisible&&visible&&!raf) raf=requestAnimationFrame(loop); } document.addEventListener('visibilitychange',onVis);
    var ro=new ResizeObserver(resize); ro.observe(wrap);
    var io=new IntersectionObserver(function(en){ visible=en[0].isIntersecting; if(visible&&pageVisible&&!raf) raf=requestAnimationFrame(loop); },{threshold:0}); io.observe(wrap);
    resize(); raf=requestAnimationFrame(loop);
    return {element:wrap,rasterize:rasterize,set:function(o){ for(var k in o) P[k]=o[k]; sync(); rasterize(); },destroy:function(){ disposed=true; if(raf) cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      removeEventListener('pointermove',onMove); removeEventListener('pointerdown',onDown); document.documentElement.removeEventListener('pointerleave',onLeave); document.removeEventListener('visibilitychange',onVis); wrap.remove(); }};
  }
  window.WarpText={mount:mount};
  /* on this site: the headline of the first screen. The real <h1> stays for readers and search, only its paint is hidden
     while the warped copy (same font, size and lines) is drawn over it. */
  var h1=document.querySelector('.hero-glow .stage h1'); if(!h1) return;
  function lines(){ return innerWidth<760?'Swiss medical\ncannabis.\nFrom seed\nto patient.':'Swiss medical cannabis.\nFrom seed to patient.'; }
  function opts(){ var cs=getComputedStyle(h1); return {text:lines(),color:'#ffffff',fontFamily:cs.fontFamily,fontWeight:cs.fontWeight,fontSize:cs.fontSize,letterSpacing:cs.letterSpacing==='normal'?'0px':cs.letterSpacing,lineHeight:parseFloat(cs.lineHeight)/parseFloat(cs.fontSize)||.98}; }
  function start(){ var o=opts(); o.className='hero-warp'; o.fitWidth=.98; o.fitHeight=.98; o.warpStrength=.08; o.pointerInfluence=.3; o.pointerStrength=.38; o.refraction=.018; o.chromatic=.35; o.idleDrift=.2;
    var w=mount(h1.parentNode,o); if(!w) return; h1.parentNode.classList.add('has-warp');
    var place=function(){ var s=h1.parentNode.getBoundingClientRect(), r=h1.getBoundingClientRect(), padY=r.height*.35;
      w.element.style.top=(r.top-s.top-padY)+'px'; w.element.style.height=(r.height+2*padY)+'px'; var lt=lines(); w.set(Object.assign(opts(),{text:lt})); };
    place(); var last=innerWidth; addEventListener('resize',function(){ if(Math.abs(innerWidth-last)>40||true){ last=innerWidth; place(); } }); }
  (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(start);
})();
