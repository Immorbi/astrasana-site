/* Two scroll scenes on the homepage.
   1. The giant line: "Cultivated to the Highest Standards." runs through the screen in one line while the greenhouse shows
      through the Astrasana signifier, sliding in from the left edge; inside it the line is white. The signifier grows over the screen with the
      first frame of the greenhouse video, so the next block continues from the same picture.
   2. Partners: the partner table comes together from both sides while the three phrases of the title appear one after
      another; the ground runs from the deep violet of the globe block into the white of the logo wall.
   Without GSAP or with reduced motion the scenes stand still in their final state. */
(function(){
  var M=window.Motion, ok=M&&!M.reduce&&M.gsap&&M.ScrollTrigger, g=ok&&M.gsap;
  if(!ok) document.documentElement.classList.add('no-motion');

  /* ---------- 1. the giant line ---------- */
  var bl=document.querySelector('.bl');
  /* the giant line is now a plain colour transition (white into the greenhouse's deep violet, CSS only): no moving line,
     no glass letters, no pin. The glass word by the vial ("Pharmaceutical-grade") is still made below */
  var BL_PLAIN=true;
  if(bl&&ok&&BL_PLAIN){ bl.classList.add('bl-plain'); var dg0=document.querySelector('.drop .dg');
    if(dg0) glassLine(null,dg0,{inline:true,observe:dg0.closest('.drop'),sh:function(){ return (parseFloat(dg0.style.getPropertyValue('--sx'))||0)/100; }}); }
  if(bl&&ok&&!BL_PLAIN){
    var st=bl.querySelector('.bl-stage'), lines=[].slice.call(bl.querySelectorAll('.bl-line')), disc=bl.querySelector('.bl-disc'), p={x:0,c:0};
    /* the window is the Astrasana signifier (a CSS mask): size S, its point (AX,AY) placed at screen point (px,py) */
    var AR=53.6/60.1, AX=.727, AY=.616;
    function draw(){ var W=st.clientWidth, H=st.clientHeight, L=lines[0].scrollWidth;
      /* the line enters from the right and leaves to the left */
      var x=W-(W+L)*p.x; lines.forEach(function(l){ l.style.transform='translate3d('+x.toFixed(1)+'px,-50%,0)'; });
      /* the sheen on the glass letters runs the other way, so it sweeps across the words as they pass */
      lines[0].style.setProperty('--sx',(-20+140*(1-p.x)).toFixed(1)+'%');
      /* the signifier: first it slides in from the left edge, then it grows around the middle until it covers the screen */
      var S0=Math.min(H*.9,W*.62), S1=Math.hypot(W,H)*5.2, S, px, py=H*.5+AY*S0*AR-S0*AR*.5;
      if(p.c<.5){ var a=p.c/.5, e=a*a*(3-2*a); S=S0; px=-S0*(1-AX)+(S0*.62)*e; }
      else { var q=(p.c-.5)/.5; S=S0*Math.exp(Math.log(S1/S0)*q*q); px=S0*.62-S0*(1-AX)+(W*.5-(S0*.62-S0*(1-AX)))*Math.min(1,q*1.3); py=py+(H*.5-py)*Math.min(1,q*1.3); }
      disc.style.setProperty('--rs',S.toFixed(1)+'px'); disc.style.setProperty('--rx',(px-AX*S).toFixed(1)+'px'); disc.style.setProperty('--ry',(py-AY*S*AR).toFixed(1)+'px');
      disc.classList.toggle('on',p.c>0); disc.classList.toggle('open',p.c>=.999); }
    draw(); addEventListener('resize',draw);
    glassLine(st,lines[0]); /* the glass letters on every screen width */
    /* the glass word by the vial ("Pharmaceutical-grade"), drawn the same way; its sheen follows --sx from corporate/drop.js */
    var dg=document.querySelector('.drop .dg');
    if(dg) glassLine(null,dg,{inline:true,observe:dg.closest('.drop'),sh:function(){ return (parseFloat(dg.style.getPropertyValue('--sx'))||0)/100; }});
    /* a short pass: the line crosses the screen while the brand violet gradient rises from below and closes over it,
       ending on the deep violet the greenhouse opens on (in place of the long white-to-violet run that followed) */
    var rise=st.querySelector('.bl-rise');
    g.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:bl,start:'top top',end:'+=60%',pin:true,scrub:.8,anticipatePin:0,invalidateOnRefresh:true,
        onUpdate:function(s){ var d=s.progress>.72; if(d!==bl.classList.contains('hd-dark')){ bl.classList.toggle('hd-dark',d); if(window.__hdTone) window.__hdTone(); } }}})
      .to(p,{x:1,duration:.8,ease:'none',onUpdate:draw},0)
      .fromTo(rise,{yPercent:0},{yPercent:-100,duration:.55,ease:'power1.inOut'},.45);
  }

  /* ---------- 2. partners: the partner table comes together from both sides while the title appears phrase by phrase ---------- */
  var pa=document.querySelector('.pa-stage');
  if(pa&&ok){
    var parts=[].slice.call(pa.querySelectorAll('.pa-t span')), wall=pa.querySelector('.logos'), lc=wall?[].slice.call(wall.querySelectorAll('li')):[];
    /* which side of the middle a tile sits on, and how far out */
    var side=function(li){ var W=wall.clientWidth, c=li.offsetLeft+li.offsetWidth/2-W/2; return Math.abs(c)<li.offsetWidth*.5?0:(c<0?-1:1); };
    var far=function(li){ return Math.abs(li.offsetLeft+li.offsetWidth/2-wall.clientWidth/2)/(wall.clientWidth/2); };
    /* the first phrase is already there as the block comes up, so the screen is never empty */
    g.set(parts.slice(1),{autoAlpha:0,y:24});
    var tl=g.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:pa,start:'top top',end:(innerWidth<=760)?'+=150%':'+=220%',pin:true,scrub:1,anticipatePin:0,invalidateOnRefresh:true}});
    if(lc.length) tl.fromTo(lc,{x:function(i,li){ return side(li)*innerWidth*(.3+.25*far(li)); },y:function(i,li){ return side(li)?0:innerHeight*.35; },
        rotation:function(i,li){ return side(li)*8; },autoAlpha:0},
      {x:0,y:0,rotation:0,autoAlpha:1,duration:.6,ease:'power3.out',stagger:{each:.01,from:'center'}},0);
    tl.to(parts[1],{autoAlpha:1,y:0,duration:.18,ease:'power2.out'},.34)
      .to(parts[2],{autoAlpha:1,y:0,duration:.18,ease:'power2.out'},.66)
      .to({},{duration:.25});
    /* the menu's Partners link lands where every partner is on screen (the end of this pin), not on the empty start */
    var sec=pa.closest('section')||pa; sec._landY=function(){ var st=tl.scrollTrigger; return st?st.start+(st.end-st.start)*.97:null; };
    var landHash=function(){ if(location.hash!=='#'+sec.id) return; var y=sec._landY(); if(y==null) return;
      if(window.Motion&&Motion.lenis) Motion.lenis.scrollTo(y,{immediate:true,force:true}); window.scrollTo(0,y); };
    if(document.readyState==='complete') setTimeout(landHash,600); else addEventListener('load',function(){ setTimeout(landHash,600); });
  }

  if(ok){ var ST=M.ScrollTrigger; ST.sort(function(a,b){ var x=a.pin||a.trigger, y=b.pin||b.trigger; if(!x||!y||x===y) return 0; return x.compareDocumentPosition(y)&4?-1:1; }); ST.refresh(); }
})();

/* The giant line as glass, the way the glass Astrasana mark was made in the old hero: the letters are a bevelled glass
   body that refracts a slowly moving lilac silk, with a spectral split at the edges, a light Fresnel rim and two
   highlights. The letters are drawn once into a height map (sharp shape, a narrow bevel and a wide dome); a WebGL canvas
   over the line shades it every frame where the line is. The real heading stays in the page for screen readers and
   selection, only its paint is hidden. Without WebGL the CSS glass stays.
   opt.inline: the canvas sits inside the word itself (used for "Pharmaceutical-grade" by the vial), so it moves, fades
   and scales with its text; opt.sh gives the sheen position. */
function glassLine(st,line,opt){
  opt=opt||{}; var IN=!!opt.inline;
  if(!line||(!IN&&!st)) return;
  var c=document.createElement('canvas'); c.className=IN?'glc-in':'bl-glc'; c.setAttribute('aria-hidden','true');
  var gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false}); if(!gl) return;
  var VS='attribute vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }';
  var FS=['precision highp float;',
  'uniform sampler2D M; uniform vec2 res,tx; uniform vec4 box; uniform float t,dpr,K,sh,qs,tone;',
  'float H(vec2 u){ vec4 m=texture2D(M,u); return m.g*.62+m.b*.38; }',
  /* the lilac silk the glass refracts: soft bands that drift with time and with the scroll */
  'vec3 env(vec2 q){',
  '  float a=sin(q.x*2.1+q.y*3.4+t*.22+sh*2.6)*.5+.5;',
  '  float b=sin(q.x*4.9-q.y*2.2-t*.31+sh*1.3)*.5+.5;',
  '  float f=sin(q.x*9.3+q.y*6.1+t*.4)*.5+.5;',
  '  vec3 col=mix(vec3(.95,.93,1.),vec3(.70,.58,.96),smoothstep(.15,.85,a));',
  '  col=mix(col,vec3(.40,.22,.78),pow(b,3.)*.72);',
  '  col=mix(col,vec3(1.),pow(f,12.)*.55);',
  '  return col; }',
  'void main(){',
  '  vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/dpr;',
  '  vec2 u=(p-box.xy)/box.zw; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) discard;',
  '  vec4 m=texture2D(M,u); float a=m.r; if(a<.003) discard;',
  '  vec2 d=tx*1.5; float hL=H(u-vec2(d.x,0.)),hR=H(u+vec2(d.x,0.)),hU=H(u-vec2(0.,d.y)),hD=H(u+vec2(0.,d.y));',
  '  vec3 n=normalize(vec3(-(hR-hL)*K,(hD-hU)*K,1.));',
  '  vec2 q=p/qs; vec2 o=vec2(n.x,-n.y);',
  /* spectral split: each colour is refracted a little further than the last */
  '  float r=env(q+o*.050).r, g=env(q+o*.062).g, b=env(q+o*.076).b; vec3 col=vec3(r,g,b);',
  '  col=mix(col,col*vec3(.74,.64,.97),tone); float fr=pow(1.-n.z,2.2); col=mix(col,vec3(.97,.95,1.),fr*.55);',
  '  vec3 L1=normalize(vec3(-.55,.75,.75)), L2=normalize(vec3(.6,-.5,.6));',
  '  float s=pow(max(dot(n,normalize(L1+vec3(0.,0.,1.))),0.),70.)*1.15+pow(max(dot(n,normalize(L2+vec3(0.,0.,1.))),0.),40.)*.35;',
  /* a thin deeper edge inside the outline, where the glass is seen through its whole thickness */
  '  float edge=1.-smoothstep(.0,.55,m.g); col=mix(col,vec3(.33,.17,.66),edge*.38*a);',
  '  col=col+s; gl_FragColor=vec4(min(col,1.)*a,a); }'].join('\n');
  function sh(type,src){ var s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s); return s; }
  var pr=gl.createProgram(); gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS)); gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS)); gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  var buf=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buf); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  var lp=gl.getAttribLocation(pr,'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
  var U={}; ['M','res','tx','box','t','dpr','K','sh','qs','tone'].forEach(function(k){ U[k]=gl.getUniformLocation(pr,k); });
  var tex=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,tex);
  [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(function(a){ gl.texParameteri(gl.TEXTURE_2D,a[0],a[1]); });
  gl.uniform1i(U.M,0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  var maxT=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),8192), DPR=1, pad=0, cssW=1, cssH=1, lineH=1, padT=0, Fs=100, ready=false;

  /* box blur, three passes per axis, close to a gaussian */
  function blur(src,w,h,r){ var a=new Float32Array(src), b=new Float32Array(src.length), k, x, y, s, i;
    r=Math.max(1,Math.round(r)); var inv=1/(2*r+1);
    for(k=0;k<3;k++){
      for(y=0;y<h;y++){ i=y*w; s=0; for(x=-r;x<=r;x++) s+=a[i+Math.min(w-1,Math.max(0,x))];
        for(x=0;x<w;x++){ b[i+x]=s*inv; s+=a[i+Math.min(w-1,x+r+1)]-a[i+Math.max(0,x-r)]; } }
      for(x=0;x<w;x++){ s=0; for(y=-r;y<=r;y++) s+=b[Math.min(h-1,Math.max(0,y))*w+x];
        for(y=0;y<h;y++){ a[y*w+x]=s*inv; s+=b[Math.min(h-1,y+r+1)*w+x]-b[Math.max(0,y-r)*w+x]; } } }
    return a; }

  function build(force){
    var cs=getComputedStyle(line), F=parseFloat(cs.fontSize), ls=parseFloat(cs.letterSpacing)||0, txt=line.textContent;
    var LH=parseFloat(cs.lineHeight); if(!(LH>0)) LH=F;
    var font=cs.fontStyle+' '+cs.fontWeight+' '+F+'px '+cs.fontFamily;
    /* wait for the page font, or the letters would be drawn in the fallback and miss the real line */
    if(!force&&document.fonts&&!document.fonts.check(font,txt)){ document.fonts.load(font,txt).then(function(){ build(true); }); return; }
    var m=document.createElement('canvas').getContext('2d'); m.font=font;
    var hasLS='letterSpacing' in m; if(hasLS) m.letterSpacing=ls+'px';
    var mt=m.measureText(txt), w=hasLS?mt.width:mt.width+ls*txt.length, fa=mt.fontBoundingBoxAscent||F*.93, fd=mt.fontBoundingBoxDescent||F*.24;
    pad=Math.ceil(F*.12); lineH=LH; padT=parseFloat(cs.paddingTop)||0; Fs=F; cssW=Math.ceil(w)+pad*2; cssH=Math.ceil(LH)+pad*2;
    var ts=Math.min(F<120?2:1.25,devicePixelRatio||1,(maxT-4)/cssW), tw=Math.max(1,Math.round(cssW*ts)), th=Math.max(1,Math.round(cssH*ts));
    var cv=document.createElement('canvas'); cv.width=tw; cv.height=th; var x=cv.getContext('2d');
    x.scale(ts,ts); x.font=font; x.fillStyle='#fff'; x.textBaseline='alphabetic';
    var base=pad+(LH-(fa+fd))/2+fa;
    if(hasLS){ x.letterSpacing=ls+'px'; x.fillText(txt,pad,base); }
    else { var cx=pad; for(var i=0;i<txt.length;i++){ x.fillText(txt[i],cx,base); cx+=x.measureText(txt[i]).width+ls; } }
    var id=x.getImageData(0,0,tw,th).data, n=tw*th, A=new Float32Array(n);
    for(var j=0;j<n;j++) A[j]=id[j*4+3]/255;
    /* the bevel and the dome: blurred inside the letter only, so the glass is highest in the middle of each stroke */
    var g1=blur(A,tw,th,F*ts*.013), g2=blur(A,tw,th,F*ts*.034), out=new Uint8Array(n*4);
    for(j=0;j<n;j++){ var a=A[j], b1=Math.min(1,Math.max(0,(g1[j]-.5)*2))*a, b2=Math.min(1,g2[j]*1.6)*a;
      out[j*4]=a*255; out[j*4+1]=Math.min(255,(b1*.7+Math.min(1,g1[j]*1.25)*.3)*255); out[j*4+2]=b2*255; out[j*4+3]=255; }
    gl.bindTexture(gl.TEXTURE_2D,tex); gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,tw,th,0,gl.RGBA,gl.UNSIGNED_BYTE,out);
    gl.uniform2f(U.tx,1/tw,1/th); gl.uniform1f(U.K,F*ts*.013*2.4);
    ready=true; line.parentNode&&(IN?line:st).classList.add(IN?'gl-on':'bl-gl'); if(IN) size(); }

  function size(){ DPR=Math.min(devicePixelRatio||1,IN?2:1.5); var w=IN?cssW:st.clientWidth, h=IN?cssH:st.clientHeight;
    if(IN){ c.style.left=-pad+'px'; c.style.top=(padT-pad)+'px'; c.style.width=cssW+'px'; c.style.height=cssH+'px'; }
    c.width=Math.max(1,Math.round(w*DPR)); c.height=Math.max(1,Math.round(h*DPR)); gl.viewport(0,0,c.width,c.height);
    gl.uniform2f(U.res,c.width,c.height); gl.uniform1f(U.dpr,DPR); gl.uniform1f(U.qs,IN?Fs*3.4:h); gl.uniform1f(U.tone,IN?.55:0); }

  if(IN) line.appendChild(c); else line.insertAdjacentElement('afterend',c);
  size(); build();
  var vis=false, t0=performance.now();
  function frame(now){ if(!ready) return;
    if(IN){ gl.uniform4f(U.box,0,0,cssW,cssH); gl.uniform1f(U.t,(now-t0)/1000); gl.uniform1f(U.sh,opt.sh?opt.sh():0);
      gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES,0,3); return; }
    var sr=st.getBoundingClientRect(), r=line.getBoundingClientRect();
    if(r.right<sr.left-50||r.left>sr.right+50){ gl.clear(gl.COLOR_BUFFER_BIT); return; }
    /* the line box in the stage; the texture is the line plus the padding around it */
    var bx=r.left-sr.left-pad, by=r.top-sr.top+(r.height-lineH)/2-pad;
    gl.uniform4f(U.box,bx,by,cssW,cssH); gl.uniform1f(U.t,(now-t0)/1000); gl.uniform1f(U.sh,(r.left-sr.left)/Math.max(1,sr.width));
    gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES,0,3); }
  addEventListener('resize',function(){ if(!IN) size(); build(); });
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){ build(); });
  if('IntersectionObserver' in window) new IntersectionObserver(function(e){ vis=e[0].isIntersecting; }).observe(opt.observe||st); else vis=true;
  (function loop(now){ requestAnimationFrame(loop); if(vis&&!document.hidden) frame(now); })(t0);
}
