/* LiquidEther (React Bits), ported to plain JS: a WebGL2 fluid simulation that the cursor stirs; calm liquid takes the
   first colour, the fastest currents the last. The shaders and the behaviour are the component's own; only the React
   wrapper is replaced by LiquidEther.mount(container, props) -> {destroy}. Needs WebGL2 with float colour buffers,
   otherwise mount returns null and the block keeps its plain ground. */
(function(){
  var PIXEL_BUDGET=2.4e6, MAX_CELLS=140000, PRESSURE_STEPS=32, PALETTE_SIZE=256;
  var VERTEX='#version 300 es\nconst vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));\nout vec2 vUv;\nvoid main() {\n  vUv = corners[gl_VertexID] * 0.5 + 0.5;\n  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);\n}';
  var HEADER='#version 300 es\nprecision highp float;\nprecision highp sampler2D;\nin vec2 vUv;\nout vec4 fragColor;\nuniform vec2 uTexel;\n';
  var SPLAT=HEADER+'uniform sampler2D uVelocity;\nuniform vec2 uSize;\nuniform vec4 uSegment;\nuniform vec2 uForce;\nuniform float uRadius;\nfloat segment(vec2 p, vec2 a, vec2 b) {\n  vec2 ab = b - a;\n  float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0);\n  return length(p - a - ab * t);\n}\nvoid main() {\n  float d = segment(vUv * uSize, uSegment.xy, uSegment.zw) / uRadius;\n  vec2 velocity = texture(uVelocity, vUv).xy + uForce * exp(-d * d * 6.0);\n  fragColor = vec4(velocity, 0.0, 1.0);\n}';
  var SMOOTH=HEADER+'uniform sampler2D uVelocity;\nuniform float uAmount;\nvoid main() {\n  vec2 center = texture(uVelocity, vUv).xy;\n  vec2 around =\n    texture(uVelocity, vUv - vec2(uTexel.x, 0.0)).xy +\n    texture(uVelocity, vUv + vec2(uTexel.x, 0.0)).xy +\n    texture(uVelocity, vUv - vec2(0.0, uTexel.y)).xy +\n    texture(uVelocity, vUv + vec2(0.0, uTexel.y)).xy;\n  fragColor = vec4(mix(center, around * 0.25, uAmount), 0.0, 1.0);\n}';
  var DIVERGENCE=HEADER+'uniform sampler2D uVelocity;\nuniform float uWalls;\nvoid main() {\n  vec2 center = texture(uVelocity, vUv).xy;\n  float left = texture(uVelocity, vUv - vec2(uTexel.x, 0.0)).x;\n  float right = texture(uVelocity, vUv + vec2(uTexel.x, 0.0)).x;\n  float down = texture(uVelocity, vUv - vec2(0.0, uTexel.y)).y;\n  float up = texture(uVelocity, vUv + vec2(0.0, uTexel.y)).y;\n  float edge = uWalls > 0.5 ? -1.0 : 0.0;\n  if (vUv.x - uTexel.x < 0.0) left = edge * center.x;\n  if (vUv.x + uTexel.x > 1.0) right = edge * center.x;\n  if (vUv.y - uTexel.y < 0.0) down = edge * center.y;\n  if (vUv.y + uTexel.y > 1.0) up = edge * center.y;\n  fragColor = vec4(0.5 * (right - left + up - down), 0.0, 0.0, 1.0);\n}';
  var EDGE='\nuniform float uWalls;\nfloat pressureAt(sampler2D field, vec2 uv) {\n  vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));\n  return texture(field, uv).x * mix(inside.x * inside.y, 1.0, uWalls);\n}\n';
  var PRESSURE=HEADER+'uniform sampler2D uPressure;\nuniform sampler2D uDivergence;\n'+EDGE+'void main() {\n  vec2 reach = uTexel * 2.0;\n  float sum =\n    pressureAt(uPressure, vUv - vec2(reach.x, 0.0)) +\n    pressureAt(uPressure, vUv + vec2(reach.x, 0.0)) +\n    pressureAt(uPressure, vUv - vec2(0.0, reach.y)) +\n    pressureAt(uPressure, vUv + vec2(0.0, reach.y));\n  fragColor = vec4(sum * 0.25 - texture(uDivergence, vUv).x, 0.0, 0.0, 1.0);\n}';
  var PROJECT=HEADER+'uniform sampler2D uPressure;\nuniform sampler2D uVelocity;\n'+EDGE+'void main() {\n  float left = pressureAt(uPressure, vUv - vec2(uTexel.x, 0.0));\n  float right = pressureAt(uPressure, vUv + vec2(uTexel.x, 0.0));\n  float down = pressureAt(uPressure, vUv - vec2(0.0, uTexel.y));\n  float up = pressureAt(uPressure, vUv + vec2(0.0, uTexel.y));\n  vec2 velocity = texture(uVelocity, vUv).xy - 0.5 * vec2(right - left, up - down);\n  fragColor = vec4(velocity, 0.0, 1.0);\n}';
  var ADVECT=HEADER+'uniform sampler2D uVelocity;\nuniform vec2 uStep;\nuniform float uKeep;\nuniform float uWalls;\nvec2 at(vec2 uv) {\n  vec2 outside = max(-uv, uv - 1.0) / uTexel;\n  float open = clamp(1.0 - max(outside.x, outside.y) / 1.5, 0.0, 1.0);\n  return texture(uVelocity, uv).xy * mix(open, 1.0, uWalls);\n}\nvoid main() {\n  vec2 start = vUv - at(vUv) * uStep;\n  vec2 back = start + at(start) * uStep;\n  vec2 corrected = vUv - (back - vUv) * 0.5;\n  vec2 origin = corrected - at(corrected) * uStep;\n  vec2 a = at(origin + vec2(-0.5, -0.5) * uTexel);\n  vec2 b = at(origin + vec2(0.5, -0.5) * uTexel);\n  vec2 c = at(origin + vec2(-0.5, 0.5) * uTexel);\n  vec2 d = at(origin + vec2(0.5, 0.5) * uTexel);\n  vec2 velocity = clamp(at(origin), min(min(a, b), min(c, d)), max(max(a, b), max(c, d)));\n  fragColor = vec4(velocity * uKeep, 0.0, 1.0);\n}';
  var DISPLAY=HEADER+'uniform sampler2D uVelocity;\nuniform sampler2D uPalette;\nuniform vec2 uSimSize;\nuniform float uSpeedScale;\nuniform float uLight;\nuniform vec4 uBackground;\nvec2 velocityAt(vec2 uv) {\n  vec2 st = uv * uSimSize - 0.5;\n  vec2 i = floor(st);\n  vec2 f = st - i;\n  vec2 f2 = f * f;\n  vec2 f3 = f2 * f;\n  vec2 w0 = (-f3 + 3.0 * f2 - 3.0 * f + 1.0) / 6.0;\n  vec2 w1 = (3.0 * f3 - 6.0 * f2 + 4.0) / 6.0;\n  vec2 w2 = (-3.0 * f3 + 3.0 * f2 + 3.0 * f + 1.0) / 6.0;\n  vec2 w3 = f3 / 6.0;\n  vec2 g0 = w0 + w1;\n  vec2 g1 = w2 + w3;\n  vec2 h0 = (i - 0.5 + w1 / g0) / uSimSize;\n  vec2 h1 = (i + 1.5 + w3 / g1) / uSimSize;\n  vec2 a = texture(uVelocity, vec2(h0.x, h0.y)).xy;\n  vec2 b = texture(uVelocity, vec2(h1.x, h0.y)).xy;\n  vec2 c = texture(uVelocity, vec2(h0.x, h1.y)).xy;\n  vec2 d = texture(uVelocity, vec2(h1.x, h1.y)).xy;\n  return g0.y * (g0.x * a + g1.x * b) + g1.y * (g0.x * c + g1.x * d);\n}\nvoid main() {\n  float speed = length(velocityAt(vUv)) * uSpeedScale;\n  float level = speed < 0.75 ? speed : 0.75 + 0.25 * tanh((speed - 0.75) * 4.0);\n  vec3 ink = texture(uPalette, vec2(level, 0.5)).rgb;\n  float alpha = level;\n  if (uLight > 0.5) {\n    float hollow = smoothstep(0.7, 1.6, speed);\n    alpha = smoothstep(0.08, 0.5, level) * mix(0.85, 0.1, hollow);\n  } else {\n    float hot = 1.0 - exp(-max(speed - 0.75, 0.0) * 1.2);\n    ink = mix(ink, min(ink * 1.8 + 0.06, vec3(1.0)), hot);\n  }\n  vec3 color = ink * alpha + uBackground.rgb * uBackground.a * (1.0 - alpha);\n  float coverage = alpha + uBackground.a * (1.0 - alpha);\n  float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));\n  color += (grain - 0.5) / 255.0 * step(0.002, coverage);\n  fragColor = vec4(clamp(color, vec3(0.0), vec3(coverage)), coverage);\n}';

  function clamp(v,a,b){ return Math.min(b,Math.max(a,v)); }
  function keepFor(p,dt){ return Math.pow(.5,dt/(.35+p*p*12)); }
  function parseColor(value){ var text=String(value||'').trim(), hex=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text);
    if(hex){ var full=hex[1].length===3?hex[1].replace(/./g,function(d){ return d+d; }):hex[1]; return [0,2,4].map(function(i){ return parseInt(full.slice(i,i+2),16)/255; }); }
    var rgb=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(text);
    if(rgb) return [rgb[1],rgb[2],rgb[3]].map(function(c){ return clamp(parseFloat(c)/255,0,1); }); return null; }
  function toLinear(c){ return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4); }
  function buildPalette(colors){ var stops=[]; colors.forEach(function(c){ var p=parseColor(c); if(p) stops.push(p); }); if(!stops.length) stops.push([1,1,1]);
    var values=stops.map(function(c){ return c.map(toLinear); }), data=new Uint8Array(PALETTE_SIZE*4);
    for(var i=0;i<PALETTE_SIZE;i++){ var t=clamp(i/(PALETTE_SIZE-1)*values.length-.5,0,values.length-1), from=Math.min(Math.floor(t),Math.max(values.length-2,0)), to=Math.min(from+1,values.length-1), k=t-from, e=k*k*(3-2*k);
      for(var ch=0;ch<3;ch++){ var v=values[from][ch]+(values[to][ch]-values[from][ch])*e; data[i*4+ch]=Math.round(clamp(v,0,1)*255); } data[i*4+3]=255; }
    return data; }
  function compile(gl,type,src){ var s=gl.createShader(type); if(!s) return null; gl.shaderSource(s,src); gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){ console.error(gl.getShaderInfoLog(s)); gl.deleteShader(s); return null; } return s; }
  function link(gl,fs){ var v=compile(gl,gl.VERTEX_SHADER,VERTEX), f=compile(gl,gl.FRAGMENT_SHADER,fs), p=v&&f?gl.createProgram():null;
    if(!v||!f||!p){ if(v) gl.deleteShader(v); if(f) gl.deleteShader(f); return null; }
    gl.attachShader(p,v); gl.attachShader(p,f); gl.linkProgram(p); gl.deleteShader(v); gl.deleteShader(f);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)){ console.error(gl.getProgramInfoLog(p)); gl.deleteProgram(p); return null; }
    var u={}, n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS); for(var i=0;i<n;i++){ var info=gl.getActiveUniform(p,i); if(info) u[info.name]=gl.getUniformLocation(p,info.name); }
    return {program:p,uniforms:u}; }

  function mount(container,props){ props=props||{};
    function d(k,v){ return props[k]===undefined?v:props[k]; }
    var colors=d('colors',['#5227FF','#FF9FFC','#B497CF']); colors=Array.isArray(colors)?colors:[colors];
    var bgc=d('backgroundColor','transparent'), bg=bgc==='transparent'?null:parseColor(bgc);
    var s={colors:colors,paletteKey:colors.join(','),intensity:Math.max(0,d('intensity',1)),force:Math.max(0,d('mouseForce',20)),radius:clamp(d('cursorSize',100),4,600),
      persistence:clamp(d('persistence',.75),0,1),viscosity:clamp(d('viscosity',0),0,1),resolution:clamp(d('resolution',.5),.05,1),walls:d('bounceEdges',false),clickBurst:d('clickBurst',true),
      autoDemo:d('autoDemo',true),autoSpeed:Math.max(0,d('autoSpeed',.5)),autoIntensity:Math.max(0,d('autoIntensity',2.2)),autoResumeDelay:Math.max(0,d('autoResumeDelay',1000)),
      intro:d('intro',true),light:d('lightMode',false),background:bg?bg.concat([1]):[0,0,0,0],maxRatio:clamp(d('maxDevicePixelRatio',2),.5,3)};
    var wrap=document.createElement('div'); wrap.className='liquid-ether'+(props.className?' '+props.className:''); wrap.setAttribute('aria-hidden','true');
    var canvas=document.createElement('canvas'); canvas.className='liquid-ether__canvas'; wrap.appendChild(canvas); container.appendChild(wrap);
    var gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});
    if(!gl||(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))){ wrap.remove(); return null; }
    var programs={splat:link(gl,SPLAT),smooth:link(gl,SMOOTH),divergence:link(gl,DIVERGENCE),pressure:link(gl,PRESSURE),project:link(gl,PROJECT),advect:link(gl,ADVECT),display:link(gl,DISPLAY)};
    for(var key in programs) if(!programs[key]){ wrap.remove(); return null; }
    var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches, vao=gl.createVertexArray(), size={width:1,height:1}, grid={width:0,height:0}, targets={},
      pointer={x:0,y:0,fromX:0,fromY:0,dx:0,dy:0,inside:false,ready:false,moved:false,last:0}, auto={phase:Math.random()*100,x:0,y:0,ready:false,ramp:0},
      opening={active:s.intro&&!reduced,time:0}, splats=[], puffs=[], energy=1, lastInput=-Infinity, raf=0, last=0, visible=true, pageVisible=document.visibilityState!=='hidden', lost=false, paletteKey='';
    var paletteTexture=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,paletteTexture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    function updatePalette(){ if(s.paletteKey===paletteKey) return; paletteKey=s.paletteKey; gl.bindTexture(gl.TEXTURE_2D,paletteTexture);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,PALETTE_SIZE,1,0,gl.RGBA,gl.UNSIGNED_BYTE,buildPalette(s.colors)); }
    function makeTarget(w,h,ch){ var t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t);
      gl.texImage2D(gl.TEXTURE_2D,0,ch===2?gl.RG16F:gl.R16F,w,h,0,ch===2?gl.RG:gl.RED,gl.HALF_FLOAT,null);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      var fb=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,fb); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
      gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); return {texture:t,framebuffer:fb}; }
    function dropTargets(){ Object.keys(targets).forEach(function(k){ gl.deleteTexture(targets[k].texture); gl.deleteFramebuffer(targets[k].framebuffer); delete targets[k]; }); }
    function resize(){ var r=wrap.getBoundingClientRect(), cw=Math.max(1,r.width), ch=Math.max(1,r.height),
        ratio=Math.min(devicePixelRatio||1,s.maxRatio,Math.sqrt(PIXEL_BUDGET/(cw*ch))), w=Math.max(1,Math.round(cw*ratio)), h=Math.max(1,Math.round(ch*ratio));
      if(canvas.width!==w||canvas.height!==h){ canvas.width=w; canvas.height=h; } size.width=cw; size.height=ch;
      var base=s.resolution*.5, scale=base*Math.min(1,Math.sqrt(MAX_CELLS/(cw*ch*base*base))), gw=clamp(Math.round(cw*scale),16,1024), gh=clamp(Math.round(ch*scale),16,1024);
      if(gw===grid.width&&gh===grid.height) return; dropTargets(); grid.width=gw; grid.height=gh;
      targets.velocity=makeTarget(gw,gh,2); targets.velocityNext=makeTarget(gw,gh,2); targets.divergence=makeTarget(gw,gh,1); targets.pressure=makeTarget(gw,gh,1); targets.pressureNext=makeTarget(gw,gh,1);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null); }
    function swap(a,b){ var t=targets[a]; targets[a]=targets[b]; targets[b]=t; }
    function bindTexture(unit,tex,loc){ gl.activeTexture(gl.TEXTURE0+unit); gl.bindTexture(gl.TEXTURE_2D,tex); gl.uniform1i(loc,unit); }
    function run(entry,output,bind){ gl.useProgram(entry.program); gl.uniform2f(entry.uniforms.uTexel,1/grid.width,1/grid.height); bind(entry.uniforms);
      gl.bindFramebuffer(gl.FRAMEBUFFER,output?output.framebuffer:null); gl.drawArrays(gl.TRIANGLES,0,3); }
    function simulate(dt){ gl.viewport(0,0,grid.width,grid.height); var walls=s.walls?1:0;
      splats.forEach(function(sp){ run(programs.splat,targets.velocityNext,function(u){ bindTexture(0,targets.velocity.texture,u.uVelocity); gl.uniform2f(u.uSize,size.width,size.height);
        gl.uniform4f(u.uSegment,sp.ax,sp.ay,sp.bx,sp.by); gl.uniform2f(u.uForce,sp.vx,sp.vy); gl.uniform1f(u.uRadius,sp.radius); }); swap('velocity','velocityNext'); });
      splats.length=0;
      var passes=Math.ceil(s.viscosity*4); for(var p=0;p<passes;p++){ (function(p){ run(programs.smooth,targets.velocityNext,function(u){ bindTexture(0,targets.velocity.texture,u.uVelocity); gl.uniform1f(u.uAmount,Math.min(1,s.viscosity*4-p)*.9); }); })(p); swap('velocity','velocityNext'); }
      run(programs.divergence,targets.divergence,function(u){ bindTexture(0,targets.velocity.texture,u.uVelocity); gl.uniform1f(u.uWalls,walls); });
      for(var it=0;it<PRESSURE_STEPS;it++){ run(programs.pressure,targets.pressureNext,function(u){ bindTexture(0,targets.pressure.texture,u.uPressure); bindTexture(1,targets.divergence.texture,u.uDivergence); gl.uniform1f(u.uWalls,walls); }); swap('pressure','pressureNext'); }
      run(programs.project,targets.velocityNext,function(u){ bindTexture(0,targets.pressure.texture,u.uPressure); bindTexture(1,targets.velocity.texture,u.uVelocity); gl.uniform1f(u.uWalls,walls); }); swap('velocity','velocityNext');
      run(programs.advect,targets.velocityNext,function(u){ bindTexture(0,targets.velocity.texture,u.uVelocity); gl.uniform2f(u.uStep,dt/size.width,dt/size.height); gl.uniform1f(u.uKeep,keepFor(s.persistence,dt)); gl.uniform1f(u.uWalls,walls); }); swap('velocity','velocityNext'); }
    function render(){ gl.viewport(0,0,canvas.width,canvas.height);
      run(programs.display,null,function(u){ bindTexture(0,targets.velocity.texture,u.uVelocity); bindTexture(1,paletteTexture,u.uPalette); gl.uniform2f(u.uSimSize,grid.width,grid.height);
        gl.uniform1f(u.uSpeedScale,1.25*s.intensity/(.84*Math.max(size.width,size.height))); gl.uniform1f(u.uLight,s.light?1:0); gl.uniform4f(u.uBackground,s.background[0],s.background[1],s.background[2],s.background[3]); }); }
    function wander(t){ var x=.62*Math.sin(t*.83+1.3)+.38*Math.sin(t*1.71+.4), y=.6*Math.sin(t*1.07+2.1)+.4*Math.cos(t*.61+.7); return [(.5+.41*x)*size.width,(.5+.41*y)*size.height]; }
    function sweep(t){ var k=clamp(t/1.4,0,1), e=1-Math.pow(1-k,3), a=-.6+e*3.6, reach=.08+.3*e; return [(.5+Math.cos(a)*reach*1.1)*size.width,(.5+Math.sin(a)*reach*(size.width/size.height)*.75)*size.height]; }
    function addStroke(from,to,dt,scale,radius){ splats.push({ax:from[0],ay:from[1],bx:to[0],by:to[1],vx:clamp((to[0]-from[0])/dt*scale,-6000,6000),vy:clamp((to[1]-from[1])/dt*scale,-6000,6000),radius:radius}); }
    function frame(now){ raf=0; if(lost) return; updatePalette();
      var dt=clamp((now-last)/1000||0,0,1/30); last=Math.max(last,now); var pace=Math.min(1,dt*60), idle=now-lastInput>s.autoResumeDelay&&!pointer.inside;
      if(opening.active&&dt>0){ var from=sweep(opening.time); opening.time+=dt; var fade=Math.sin(Math.min(1,opening.time/1.4)*Math.PI); addStroke(from,sweep(opening.time),dt,.2*fade,s.radius); energy=1; if(opening.time>1.4) opening.active=false; }
      else if(s.autoDemo&&!reduced&&idle&&dt>0){ auto.ramp=Math.min(1,auto.ramp+dt/.8); auto.phase+=dt*s.autoSpeed*1.6; var spot=wander(auto.phase);
        if(auto.ready){ var gust=.3+.7*Math.pow(.5+.5*Math.sin(auto.phase*2.6),2), sc=s.force/20*.45*s.autoIntensity*auto.ramp*auto.ramp*gust*pace; addStroke([auto.x,auto.y],spot,dt,sc,s.radius); }
        auto.x=spot[0]; auto.y=spot[1]; auto.ready=true; energy=1; }
      else auto.ramp=0;
      if(pointer.moved&&dt>0){ pointer.moved=false; var span=Math.max(now-pointer.last,8)/1000; addStroke([pointer.fromX,pointer.fromY],[pointer.x,pointer.y],span,s.force/20*.15*pace,s.radius);
        pointer.fromX=pointer.x; pointer.fromY=pointer.y; pointer.last=now; energy=1; }
      var puff=puffs.shift(); if(puff) splats.push(puff);
      gl.bindVertexArray(vao); gl.disable(gl.BLEND); if(dt>0) simulate(dt); render();
      energy*=keepFor(s.persistence,dt);
      var busy=opening.active||(s.autoDemo&&!reduced)||energy>.002||puffs.length>0||pointer.moved;
      if(busy&&visible&&pageVisible) raf=requestAnimationFrame(frame); }
    function wake(){ if(raf||lost||!visible||!pageVisible) return; last=performance.now(); raf=requestAnimationFrame(frame); }
    function locate(e){ var r=wrap.getBoundingClientRect(); return {x:e.clientX-r.left,y:r.bottom-e.clientY,inside:e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom}; }
    function onMove(e){ var sp=locate(e); pointer.inside=sp.inside; if(!sp.inside){ pointer.ready=false; return; } lastInput=performance.now(); opening.active=false;
      if(!pointer.ready){ pointer.fromX=sp.x; pointer.fromY=sp.y; pointer.x=sp.x; pointer.y=sp.y; pointer.last=lastInput; pointer.ready=true; }
      var tx=sp.x-pointer.x, ty=sp.y-pointer.y; if(Math.hypot(tx,ty)>.5){ pointer.dx=pointer.dx*.7+tx*.3; pointer.dy=pointer.dy*.7+ty*.3; }
      pointer.x=sp.x; pointer.y=sp.y; pointer.moved=true; wake(); }
    function onDown(e){ var sp=locate(e); if(!sp.inside) return; lastInput=performance.now(); if(!s.clickBurst||reduced) return;
      var a=Math.hypot(pointer.dx,pointer.dy)>1?Math.atan2(pointer.dy,pointer.dx):Math.random()*Math.PI*2, dx=Math.cos(a), dy=Math.sin(a), reach=s.radius*.5, push=1400*(s.force/20);
      puffs.push({ax:sp.x-dx*reach,ay:sp.y-dy*reach,bx:sp.x+dx*reach,by:sp.y+dy*reach,vx:dx*push,vy:dy*push,radius:s.radius*.9}); if(puffs.length>4) puffs.shift(); energy=1; wake(); }
    function onLeave(){ pointer.inside=false; pointer.ready=false; }
    function onUp(e){ if(e.pointerType!=='mouse') onLeave(); }
    addEventListener('pointermove',onMove,{passive:true}); addEventListener('pointerdown',onDown,{passive:true}); addEventListener('pointerup',onUp,{passive:true}); addEventListener('pointercancel',onUp,{passive:true});
    document.documentElement.addEventListener('pointerleave',onLeave);
    canvas.addEventListener('webglcontextlost',function(e){ e.preventDefault(); lost=true; cancelAnimationFrame(raf); raf=0; });
    var ro=new ResizeObserver(function(){ resize(); render(); wake(); }); ro.observe(wrap);
    var io=new IntersectionObserver(function(en){ visible=en.some(function(x){ return x.isIntersecting; }); wake(); }); io.observe(wrap);
    function onVis(){ pageVisible=document.visibilityState!=='hidden'; wake(); } document.addEventListener('visibilitychange',onVis);
    resize(); wake();
    return {element:wrap,destroy:function(){ cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove',onMove); removeEventListener('pointerdown',onDown);
      removeEventListener('pointerup',onUp); removeEventListener('pointercancel',onUp); document.documentElement.removeEventListener('pointerleave',onLeave); document.removeEventListener('visibilitychange',onVis);
      if(!gl.isContextLost()){ dropTargets(); gl.deleteTexture(paletteTexture); gl.deleteVertexArray(vao); for(var k in programs) gl.deleteProgram(programs[k].program); } wrap.remove(); }};
  }
  window.LiquidEther={mount:mount};
  /* on this site: the ground of the first screen, in the brand violets over the deep violet (the glow video stays only as
     the fallback where WebGL2 is missing) */
  var st=document.querySelector('.hero-glow .stage');
  if(st){ var le=mount(st,{colors:['#5A2BB0','#9A74E0','#E6DDF6'],intensity:1.5,mouseForce:20,cursorSize:110,persistence:.75,autoDemo:true,autoSpeed:.5,autoIntensity:2.2,className:'le-bg'});
    if(le){ st.classList.add('has-ether'); var v=st.querySelector('.hv'); if(v){ v.pause(); v.removeAttribute('autoplay'); [].slice.call(v.querySelectorAll('source')).forEach(function(x){ x.remove(); }); v.removeAttribute('src'); v.load(); } } }
})();
