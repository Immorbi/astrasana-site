/* Inside a partner pharmacy: a walk through the client's pharmacy, rendered in Blender from their model (Cycles) frame by
   frame and played by the scroll. The block is pinned; the scroll moves the camera from a view of the whole shop to the
   counter and on to the consultation corner, and three short lines from the pharmacies block come up along the way.
   Without GSAP or with reduced motion the block shows its last frame with all three lines. */
(function(){
  var box=document.querySelector('.phx'); if(!box) return;
  var v=box.querySelector('.phx-v'), caps=[].slice.call(box.querySelectorAll('.phx-cap'));
  var M=window.Motion, ok=M&&!M.reduce&&M.gsap&&M.ScrollTrigger;
  /* where along the walk each line is shown (from, to, as parts of the scroll) */
  var CAP=[[-.1,.27],[.36,.64],[.74,1.1]];
  function showCaps(t){ caps.forEach(function(c,i){ var r=CAP[i]; var a=Math.max(0,Math.min(1,(t-r[0])/.07))*Math.max(0,Math.min(1,(r[1]-t)/.07));
    c.style.opacity=a.toFixed(3); c.style.transform='translate3d(0,'+((1-a)*16).toFixed(1)+'px,0)'; c.style.visibility=a>0?'visible':'hidden'; }); }
  if(!ok||!v){ box.classList.add('phx-still'); return; }
  v.pause();
  /* the wanted time is followed one seek at a time, so fast scrolling never queues up seeks */
  var want=0, busy=false;
  function seek(){ var d=v.duration; if(!d||!isFinite(d)||busy) return; var t=Math.min(d-.04,want*d); if(Math.abs(v.currentTime-t)<.02) return; busy=true; v.currentTime=t; }
  v.addEventListener('seeked',function(){ busy=false; seek(); });
  v.addEventListener('loadedmetadata',seek);
  showCaps(0);
  M.gsap.timeline({scrollTrigger:{trigger:box,start:'top top',end:'+=380%',pin:true,scrub:true,anticipatePin:1,invalidateOnRefresh:true,
    onUpdate:function(self){ want=self.progress; seek(); showCaps(self.progress); }}});
  /* this pin is made after the page script's pins further down: put them back in page order */
  M.ScrollTrigger.sort(); M.ScrollTrigger.refresh();
})();
