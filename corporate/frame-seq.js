/* Scroll films as frame sequences: a <canvas class="… fseq" data-frames="dir/" data-count="241" data-fps="24"> takes the
   place of a <video> that the scroll scrubs. Seeking a video makes the browser decode a heavy frame and wait for it, so a
   scrubbed film stutters (a test showed about 15 frames a second with pauses up to 0.35 s). Here every frame is a picture
   that is already decoded, and a seek draws the nearest one on the next animation frame, so the film follows the scroll
   exactly.

   The canvas behaves like the video for the code that drives it: currentTime (read and set), duration, readyState,
   buffered, pause(), play(), load(), and the events loadedmetadata, loadeddata and seeked. The picture is drawn like
   object-fit: cover, centred. Phones (up to 760 px wide) load the "m" set, a centre crop drawn for portrait screens;
   larger screens load "d". Frames load coarse to fine (every 16th first, then the gaps), so the film can be scrubbed
   early and gets finer as the rest arrives. */
(function(){
  function pad(n){ return ('00'+n).slice(-3); }
  /* one download queue for all films, at most 8 frames in flight */
  var Q=[], K=0, live=0;
  /* AVIF frames (about a third lighter) where the browser shows AVIF, the WebP set otherwise. A 1-pixel AVIF is tried
     first; the canvases are made films at once (the scenes use them straight away), only the downloads wait for the answer */
  var EXT=null, posters=[], probe=new Image();
  function decided(ext){ if(EXT) return; EXT=ext; posters.forEach(function(f){ f(); }); gPump(); }
  probe.onload=function(){ decided(probe.width>0?'.avif':'.webp'); }; probe.onerror=function(){ decided('.webp'); };
  setTimeout(function(){ decided('.webp'); },1500);
  probe.src='data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A=';
  function gPump(){ if(!EXT) return; while(live<8&&Q.length){ (function(t){ live++; t.go(); var im=t.im(), done=function(){ live--; gPump(); };
      if(im.complete){ setTimeout(done,0); return; } im.addEventListener('load',done,{once:true}); im.addEventListener('error',done,{once:true}); })(Q.shift()); } }
  function up(c){
    if(c.__fseq) return; var base=c.dataset.frames, N=+c.dataset.count||0, fps=+c.dataset.fps||24; if(!base||!N) return;
    var set=matchMedia('(max-width:760px)').matches?'m/':'d/', imgs=new Array(N), ok=new Array(N), nOk=0, cur=0, want=0, raf=0, meta=false, setT=0, shownT=0;
    var ctx=c.getContext('2d'), W=0, H=0, FX=set==='d/'&&c.dataset.x?Math.max(0,Math.min(1,+c.dataset.x)):.5; /* data-x: where the wide set is cropped, like object-position */
    function ev(n){ c.dispatchEvent(new Event(n)); }
    function size(){ var r=c.getBoundingClientRect(), d=Math.min(devicePixelRatio||1,2), w=Math.max(1,Math.round(r.width*d)), h=Math.max(1,Math.round(r.height*d));
      if(w!==W||h!==H){ W=c.width=w; H=c.height=h; return true; } return false; }
    function near(i){ if(ok[i]) return i; for(var k=1;k<N;k++){ if(i-k>=0&&ok[i-k]) return i-k; if(i+k<N&&ok[i+k]) return i+k; } return -1; }
    function draw(im,a){ var iw=im.naturalWidth, ih=im.naturalHeight, s=Math.max(W/iw,H/ih), dw=iw*s, dh=ih*s; ctx.globalAlpha=a; ctx.drawImage(im,(W-dw)*FX,(H-dh)/2,dw,dh); ctx.globalAlpha=1; }
    /* one whole frame at a time: laying the next frame over the last doubled the picture where the camera moves fast */
    function paint(f){ var j=near(Math.round(f)); if(j<0) return; size(); draw(imgs[j],1); c.__shown=j; c.__img=imgs[j]; }
    function frame(){ raf=0; cur=want; shownT=setT; paint(cur); ev('seeked'); }
    function load(i){ if(imgs[i]) return; var im=new Image(); im.decoding='async'; imgs[i]=im;
      im.onload=function(){ (im.decode?im.decode():Promise.resolve()).catch(function(){}).then(function(){ ok[i]=true; nOk++;
        if(!meta){ meta=true; ev('loadedmetadata'); ev('loadeddata'); }
        /* a frame nearer to the one wanted than the one on screen: show it */
        if(c.__shown===undefined||Math.abs(i-want)<=Math.abs(c.__shown-want)+1) paint(want); }); };
      im.src=base+set+pad(i+1)+EXT; }
    /* until its frames arrive, the film's first frame stands behind the canvas (same file as frame 1, so one download),
       never an empty ground */
    var poster=function(){ c.style.background='url("'+base+set+pad(1)+EXT+'") '+(FX*100)+'% 50%/cover no-repeat'; }; if(EXT) poster(); else posters.push(poster);
    /* coarse to fine: 0, 16, 32 …, then 8, 24 …, then every gap. The steps go into one queue shared by all the films on
       the page, so every film gets its coarse pass before any film fills its gaps: each can be scrubbed early, even on a
       slow connection */
    var seen={}; [16,8,4,2,1].forEach(function(st,lv){ for(var i=0;i<N;i+=st) if(!seen[i]){ seen[i]=1; Q.push({lv:lv,k:K,n:Q.length,go:load.bind(null,i),im:function(i){ return imgs[i]; }.bind(null,i)}); } });
    if(!seen[N-1]) Q.push({lv:4,k:K,n:Q.length,go:load.bind(null,N-1),im:function(){ return imgs[N-1]; }});
    K++; Q.sort(function(a,b){ return a.lv-b.lv||a.k-b.k||a.n-b.n; });
    function pump(){ gPump(); }
    Object.defineProperties(c,{
      currentTime:{get:function(){ return shownT; },set:function(t){ setT=+t||0; want=Math.max(0,Math.min(N-1,(+t||0)*fps)); if(!raf) raf=requestAnimationFrame(frame); }},
      duration:{get:function(){ return N/fps; }},
      readyState:{get:function(){ return nOk>=N?4:(nOk>0?2:0); }},
      buffered:{get:function(){ var f=nOk/N; return {length:1,start:function(){ return 0; },end:function(){ return f*N/fps; }}; }},
      preload:{get:function(){ return 'auto'; },set:function(){}},
      videoWidth:{get:function(){ var j=near(0); return j<0?0:imgs[j].naturalWidth; }},
      videoHeight:{get:function(){ var j=near(0); return j<0?0:imgs[j].naturalHeight; }}
    });
    c.pause=function(){}; c.play=function(){ return Promise.resolve(); }; c.load=function(){};
    c.__fseq=true; addEventListener('resize',function(){ if(size()) paint(cur); }); pump();
  }
  function all(){ [].forEach.call(document.querySelectorAll('canvas.fseq'),up); }
  all(); if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',all);
  window.FrameSeq={upgrade:up};
})();
