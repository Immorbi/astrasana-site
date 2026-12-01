/* Decrypted text, after React Bits' <DecryptedText /> (scramble effect, sequential reveal from the start), in plain JS for this
   static site. Decrypt(el, options) wraps the letters of el's text in place, shows them scrambled at once (so the real text
   never flashes first) and returns { start }. start() reveals the letters one per step; each one eases from the scramble
   colour back to the text colour. When it is done the original text nodes are put back, so kerning and any later
   re-split of the element are untouched. Screen readers get the real text the whole time (a visually hidden copy).
   With reduced motion nothing is wrapped and start() does nothing. */
(function(){
  var REDUCE=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canvas=null, widths={};
  function adv(font,ch){ var m=widths[font]||(widths[font]={}); if(m[ch]===undefined){ canvas=canvas||document.createElement('canvas').getContext('2d'); canvas.font=font; m[ch]=canvas.measureText(ch).width; } return m[ch]; }
  var BREAK=/[ \t\n\r]/; /* ordinary spaces separate words; a no-break space stays inside its word */

  window.Decrypt=function(el,o){
    o=o||{}; var speed=Math.max(16,o.speed||40), pool=Array.from(o.characters||'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'),
        tint=o.scrambleColor||'', dir=o.revealDirection||'start', lead=o.lead||0; /* lead: steps of all-scramble before the first letter settles */
    if(REDUCE||!el) return {start:function(){}};
    var cs=getComputedStyle(el), font=cs.fontStyle+' '+cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;

    /* a visually hidden copy for assistive tech; the animated letters are hidden from it */
    var sr=document.createElement('span'); sr.className='vh'; sr.textContent=el.textContent.replace(/\s+/g,' ').trim();

    var cells=[], restore=[], walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT), nodes=[];
    while(walker.nextNode()){ var n=walker.currentNode; if(n.nodeValue.trim()&&!(n.parentNode.closest&&n.parentNode.closest('.vh'))) nodes.push(n); }
    nodes.forEach(function(node){
      var frag=document.createDocumentFragment(), holder=document.createElement('span'); holder.className='dc-w'; holder.setAttribute('aria-hidden','true');
      var word=null;
      Array.from(node.nodeValue).forEach(function(ch){
        if(BREAK.test(ch)){ holder.appendChild(document.createTextNode(ch)); word=null; return; }
        if(!word){ word=document.createElement('span'); word.className='dc-word'; holder.appendChild(word); }
        if(ch===' '){ word.appendChild(document.createTextNode(ch)); return; }
        var c=document.createElement('span'); c.className='dc on';
        var r=document.createElement('span'); r.className='dc-r'; r.textContent=ch;
        var x=document.createElement('span'); x.className='dc-x';
        c.appendChild(r); c.appendChild(x); word.appendChild(c);
        cells.push({el:c,x:x,ch:ch});
      });
      frag.appendChild(holder); node.parentNode.replaceChild(frag,node); restore.push({holder:holder,node:node});
    });
    el.appendChild(sr);
    if(tint) cells.forEach(function(c){ c.el.style.setProperty('--dc-tint',tint); });

    function glyph(c){ var g=pool[Math.floor(Math.random()*pool.length)], room=adv(font,c.ch), need=adv(font,g);
      c.x.textContent=g; c.x.style.transform='translateX(-50%)'+(need>room+.01?' scaleX('+Math.max(.3,room/need).toFixed(3)+')':''); }
    cells.forEach(glyph);

    var order=cells.map(function(c,i){ return i; });
    if(dir==='end') order.reverse();
    else if(dir==='center'){ var mid=(cells.length-1)/2; order.sort(function(a,b){ return Math.abs(a-mid)-Math.abs(b-mid); }); }
    else if(dir==='random') for(var i=order.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), t=order[i]; order[i]=order[j]; order[j]=t; }

    /* time-based: the number of settled letters follows the clock (speed ms per letter after a lead of all-scramble),
       so a busy page drops frames but still finishes on time; the stand-in glyphs change every speed ms */
    var raf=0, t0=0, last=0, settled=0, done=false, restored=false;
    function finish(){ cancelAnimationFrame(raf); done=true;
      setTimeout(function(){ /* after the last colour has settled, the plain text comes back */
        restore.forEach(function(r){ if(r.holder.parentNode) r.holder.parentNode.replaceChild(r.node,r.holder); }); if(sr.parentNode) sr.remove(); restored=true; },800); }
    function frame(now){ if(!t0) t0=now;
      var want=Math.min(order.length,Math.max(0,Math.floor((now-t0-lead*speed)/speed)));
      while(settled<want){ cells[order[settled]].el.classList.remove('on'); settled++; }
      if(now-last>=speed){ last=now; cells.forEach(function(c){ if(c.el.classList.contains('on')) glyph(c); }); }
      if(settled>=order.length) finish(); else raf=requestAnimationFrame(frame); }
    return {start:function(){ if(raf||done) return; raf=requestAnimationFrame(frame); }, running:function(){ return !restored; }};
  };
})();
