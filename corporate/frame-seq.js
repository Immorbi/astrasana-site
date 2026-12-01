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
  function up(c){
    if(c.__fseq) return; var base=c.dataset.frames, N=+c.dataset.count||0, fps=+c.dataset.fps||24; if(!base||!N) return;
    var set=matchMedia('(max-width:760px)').matches?'m/':'d/', imgs=new Array(N), ok=new Array(N), nOk=0, cur=0, want=0, raf=0, meta=false, setT=0, shownT=0;
    var ctx=c.getContext('2d'), W=0, H=0;
    function ev(n){ c.dispatchEvent(new Event(n)); }
    function size(){ var r=c.getBoundingClientRect(), d=Math.min(devicePixelRatio||1,2), w=Math.max(1,Math.round(r.width*d)), h=Math.max(1,Math.round(r.height*d));
      if(w!==W||h!==H){ W=c.width=w; H=c.height=h; return true; } return false; }
    function near(i){ if(ok[i]) return i; for(var k=1;k<N;k++){ if(i-k>=0&&ok[i-k]) return i-k; if(i+k<N&&ok[i+k]) return i+k; } return -1; }
    function draw(im,a){ var iw=im.naturalWidth, ih=im.naturalHeight, s=Math.max(W/iw,H/ih), dw=iw*s, dh=ih*s; ctx.globalAlpha=a; ctx.drawImage(im,(W-dw)/2,(H-dh)/2,dw,dh); ctx.globalAlpha=1; }
    /* between two frames the next one is laid over the last at the share of the way between them, so a slow scroll moves
       the picture on continuously instead of in steps of one frame */
    function paint(f){ var i=Math.floor(f), fr=f-i, j=near(i); if(j<0) return; size(); draw(imgs[j],1); c.__shown=j;
      if(j===i&&fr>.02&&i+1<N&&ok[i+1]) draw(imgs[i+1],fr); }
    function frame(){ raf=0; cur=want; shownT=setT; paint(cur); ev('seeked'); }
    function load(i){ if(imgs[i]) return; var im=new Image(); im.decoding='async'; imgs[i]=im;
      im.onload=function(){ (im.decode?im.decode():Promise.resolve()).catch(function(){}).then(function(){ ok[i]=true; nOk++;
        if(!meta){ meta=true; ev('loadedmetadata'); ev('loadeddata'); }
        /* a frame nearer to the one wanted than the one on screen: show it */
        if(c.__shown===undefined||Math.abs(i-want)<=Math.abs(c.__shown-want)+1) paint(want); }); };
      im.src=base+set+pad(i+1)+'.webp'; }
    /* coarse to fine: 0, 16, 32 …, then 8, 24 …, then every gap; the first frame first */
    var order=[], seen={}; [16,8,4,2,1].forEach(function(st){ for(var i=0;i<N;i+=st) if(!seen[i]){ seen[i]=1; order.push(i); } }); if(!seen[N-1]) order.push(N-1);
    var qi=0, live=0; function pump(){ while(live<6&&qi<order.length){ (function(i){ live++; load(i); var im=imgs[i], done=function(){ live--; pump(); };
      im.addEventListener('load',done,{once:true}); im.addEventListener('error',done,{once:true}); })(order[qi++]); } }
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
