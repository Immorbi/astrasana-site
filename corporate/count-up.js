/* CountUp (React Bits), ported to plain JS: a number counts to its value, either by swapping the digits ("count") or as
   an odometer where every digit is a column that spins into place, staggered per column, with a soft vertical motion
   blur while it moves ("roll"). Same options as the component: to, from, mode, easing, format, decimals, direction,
   trigger ('view' | 'load' | 'manual'), replayOnHover, delay, duration, separator, prefix, suffix, onStart, onEnd.
   CountUp.mount(el, options) -> {play, replay}. In the page: <span data-count="5000" data-count-separator=","
   data-count-mode="roll" data-count-trigger="manual">5,000</span>; window.CountUp.play(el) starts a manual one. */
(function(){
  var CELL=1.2, STAGGER=.07, UNITS=[[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'K']], uidN=0;
  function clamp01(v){ return Math.min(1,Math.max(0,v)); }
  function smooth(a,b,v){ var t=clamp01((v-a)/(b-a)); return t*t*(3-2*t); }
  function mod10(v){ return ((v%10)+10)%10; }
  function makeSpring(o){ var lg=Math.log(Math.min(.5,Math.max(.001,o))), z=-lg/Math.sqrt(Math.PI*Math.PI+lg*lg), wd=Math.PI/.52, wn=wd/Math.sqrt(1-z*z);
    var raw=function(t){ return 1-Math.exp(-z*wn*t)*(Math.cos(wd*t)+(z*wn/wd)*Math.sin(wd*t)); }, res=1-raw(1); return function(t){ return t>=1?1:raw(t)+res*t*t*t; }; }
  var EASINGS={linear:function(t){ return t; },easeOut:function(t){ return 1-Math.pow(1-t,3); } /* = cubic-bezier(.33,1,.68,1) */,
    expo:function(t){ return t>=1?1:(1-Math.pow(2,-10*t))/(1-Math.pow(2,-10)); },spring:makeSpring(.06)};
  function places(n){ var s=String(n); if(s.indexOf('.')>=0){ var d=s.split('.')[1]; if(parseInt(d,10)!==0) return d.length; } return 0; }
  function unitFor(v){ for(var i=0;i<UNITS.length;i++) if(Math.abs(v)>=UNITS[i][0]*.9995) return UNITS[i]; return [1,'']; }
  function scaleFor(v,compact,decimals,pl){ if(!compact) return {size:1,label:'',digits:pl}; var u=unitFor(v);
    return {size:u[0],label:u[1],digits:decimals!=null?decimals:(u[1]?(Math.abs(v)/u[0]<100?1:0):pl)}; }
  function split(v,digits,size){ var f=(Math.abs(v)/size).toFixed(digits), p=f.split('.'); return {negative:v<0&&Number(f)!==0,int:p[0],frac:p[1]||''}; }
  function group(i,sep){ return sep?i.replace(/\B(?=(\d{3})+(?!\d))/g,sep):i; }
  function buildRoll(a,b,spin,o){ var sc=scaleFor(b,o.compact,o.decimals,o.places), pa=split(a,sc.digits,sc.size), pb=split(b,sc.digits,sc.size),
      len=Math.max(pa.int.length,pb.int.length), slots=[], columns=[];
    if(pa.negative||pb.negative) slots.push({char:'-',enter:!pa.negative,leave:!pb.negative});
    function at(parts,place){ if(place<0) return Number(parts.frac[-place-1]); var i=parts.int.length-1-place; return i>=0?Number(parts.int[i]):null; }
    for(var place=len-1;place>=-sc.digits;place--){ if(place===-1) slots.push({char:'.'});
      var s=at(pa,place), e=at(pb,place), col={slot:slots.length,index:columns.length,place:place,from:s==null?0:s,to:e==null?0:e,enter:s==null,leave:e==null};
      slots.push(col); columns.push(col); if(o.separator&&place>0&&place%3===0) slots.push({char:o.separator,follow:col.index}); }
    var up=spin||b>=a;
    columns.forEach(function(c,i){ var rank=columns.length-1-i, base=up?mod10(c.to-c.from):-mod10(c.from-c.to),
      turns=spin?Math.max(1,3-rank):Math.min(Math.floor(Math.abs(b-a)/(sc.size*Math.pow(10,c.place+1))),Math.max(0,3-rank)); c.delta=base+(up?10:-10)*turns; });
    return {slots:slots,columns:columns,label:sc.label}; }

  function mount(el,o){ o=o||{};
    var to=+o.to, from=o.from!=null?+o.from:0, dir=o.direction||'up', start=dir==='down'?to:from, end=dir==='down'?from:to,
      mode=o.mode||'count', ease=EASINGS[o.easing||'easeOut']||EASINGS.easeOut, compact=o.format==='compact', decimals=o.decimals,
      pl=decimals!=null?decimals:Math.max(places(from),places(to)), sep=o.separator||'', pre=o.prefix||'', suf=o.suffix||'',
      dur=Math.max(0,o.duration!=null?+o.duration:2), delay=+o.delay||0, uid='cu'+(++uidN), value=start, running=false, started=false, raf=0;
    var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function fmt(v){ var sc=scaleFor(v,compact,decimals,pl), p=split(v,sc.digits,sc.size); return pre+(p.negative?'-':'')+group(p.int,sep)+(p.frac?'.'+p.frac:'')+sc.label+suf; }
    el.style.fontVariantNumeric='tabular-nums'; el.setAttribute('aria-label',fmt(end));
    var txt=null;
    function paintCount(v){ if(!txt){ el.textContent=''; txt=document.createElement('span'); txt.setAttribute('aria-hidden','true'); el.appendChild(txt); } txt.textContent=fmt(v); }
    if(mode!=='roll') paintCount(start);
    /* the odometer: one strip of four digits per column, moved by translateY; the strip blurs vertically while it spins */
    function buildDom(play){ var m=buildRoll(play.from,play.to,!!play.spin,{compact:compact,decimals:decimals,places:pl,separator:sep});
      el.textContent=''; var box=document.createElement('span'); box.setAttribute('aria-hidden','true'); box.style.cssText='display:inline-flex;white-space:pre;user-select:none';
      var slotEls=[], SL='display:inline-block;height:'+CELL+'em;line-height:'+CELL+'em;';
      if(pre){ var a=document.createElement('span'); a.style.cssText=SL; a.textContent=pre; box.appendChild(a); }
      m.slots.forEach(function(sl,i){ var s=document.createElement('span'), hidden=sl.char!==undefined?(sl.enter||(sl.follow!==undefined&&m.columns[sl.follow].enter)):sl.enter;
        s.style.cssText=SL+'overflow:hidden;'+(sl.char===undefined?'position:relative;':'')+(hidden?'width:0;opacity:0;':'');
        if(sl.char!==undefined) s.textContent=sl.char;
        else { var strip=document.createElement('span'); strip.style.cssText='display:flex;flex-direction:column;transform:translateY('+(-CELL)+'em)';
          [-1,0,1,2].forEach(function(off){ var c=document.createElement('span'); c.style.height=CELL+'em'; c.textContent=String(mod10(sl.from+off)); strip.appendChild(c); }); s.appendChild(strip); }
        slotEls[i]=s; box.appendChild(s); });
      if(m.label){ var l=document.createElement('span'); l.style.cssText=SL; l.textContent=m.label; box.appendChild(l); }
      if(suf){ var z=document.createElement('span'); z.style.cssText=SL; z.textContent=suf; box.appendChild(z); }
      el.appendChild(box);
      var svg=document.createElementNS('http://www.w3.org/2000/svg','svg'); svg.setAttribute('aria-hidden','true'); svg.setAttribute('width','0'); svg.setAttribute('height','0'); svg.style.position='absolute';
      var blurs=[]; svg.innerHTML='<defs>'+m.columns.map(function(c){ return '<filter id="'+uid+'-'+c.index+'" x="-20%" y="-50%" width="140%" height="200%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0 0"/></filter>'; }).join('')+'</defs>';
      el.appendChild(svg); [].slice.call(svg.querySelectorAll('feGaussianBlur')).forEach(function(b,i){ blurs[i]=b; });
      return {m:m,slotEls:slotEls,blurs:blurs}; }
    function run(play){ cancelAnimationFrame(raf); var total=dur, prog=function(t){ return total>0?clamp01(t/total):1; }, render;
      if(mode==='roll'){ var d=buildDom(play), fsz=parseFloat(getComputedStyle(el).fontSize)||16, cell=CELL*fsz, layout=d.m.columns,
          stagger=layout.length>1?Math.min(STAGGER,total*.4/(layout.length-1)):0, span=Math.max(.001,total-stagger*(layout.length-1));
        var cols=layout.map(function(c){ var bx=d.slotEls[c.slot], strip=bx&&bx.firstChild;
          return Object.assign({},c,{box:bx,strip:strip,blur:d.blurs[c.index],cells:strip?[].map.call(strip.childNodes,function(n){ return n.firstChild; }):[],width:bx?bx.scrollWidth:0,
            ease:o.easing==='spring'?makeSpring(Math.min(.12,Math.max(.01,.35/Math.max(1,Math.abs(c.delta))))):ease,base:Math.floor(c.from),sigma:0,presence:c.enter?0:1}); });
        var marks=d.m.slots.map(function(sl,i){ return Object.assign({},sl,{node:d.slotEls[i]}); }).filter(function(sl){ return sl.char!==undefined&&sl.node&&(sl.enter||sl.leave||sl.follow!==undefined); })
          .map(function(sl){ return Object.assign(sl,{width:sl.node.scrollWidth}); });
        var fade=function(n,w,p,settled){ if(!n) return; n.style.width=settled?'':(p*w).toFixed(2)+'px'; n.style.opacity=settled?'':p.toFixed(3); };
        render=function(t){ cols.forEach(function(c,i){ if(!c.strip) return; var u=clamp01((t-i*stagger)/span), pos=c.from+c.delta*c.ease(u), base=Math.floor(pos);
            if(base!==c.base){ c.base=base; c.cells.forEach(function(n,off){ if(n) n.nodeValue=String(mod10(base+off-1)); }); }
            c.strip.style.transform='translateY('+(-(1+pos-base)*CELL).toFixed(4)+'em)';
            var u0=Math.max(0,u-.004), u1=Math.min(1,u+.004), sp=u1>u0?Math.abs(c.delta)*Math.abs(c.ease(u1)-c.ease(u0))/(u1-u0)/span:0, sg=u>0&&u<1?Math.min(cell*.05,sp*cell/600):0;
            if(Math.abs(sg-c.sigma)>.05||(sg===0&&c.sigma!==0)){ c.sigma=sg; if(sg>.2&&c.blur){ c.blur.setAttribute('stdDeviation','0 '+sg.toFixed(2)); c.strip.style.filter='url(#'+uid+'-'+i+')'; } else c.strip.style.filter=''; }
            if(c.enter||c.leave){ c.presence=c.enter?smooth(0,.45,u):1-smooth(.55,1,u); fade(c.box,c.width,c.presence,c.enter&&u>=1); } });
          var ov=prog(t);
          marks.forEach(function(mk){ if(mk.follow!==undefined){ var c=cols[mk.follow]; if(c&&(c.enter||c.leave)) fade(mk.node,mk.width,c.presence,c.enter&&c.presence>=1); }
            else { var pr=mk.enter?smooth(0,.3,ov):1-smooth(.7,1,ov); fade(mk.node,mk.width,pr,!!mk.enter&&ov>=1); } });
          value=play.from+(play.to-play.from)*ease(ov); };
      } else render=function(t){ value=play.from+(play.to-play.from)*ease(prog(t)); paintCount(value); };
      running=true; if(typeof o.onStart==='function') o.onStart();
      var finish=function(){ render(Infinity); value=play.to; running=false; if(typeof o.onEnd==='function') o.onEnd(); };
      if(reduce){ finish(); return; }
      var t0=performance.now()+(play.wait?delay*1000:0);
      var step=function(now){ var t=(now-t0)/1000; if(t<0){ raf=requestAnimationFrame(step); return; } if(t>=total){ finish(); return; } render(t); raf=requestAnimationFrame(step); };
      raf=requestAnimationFrame(step); }
    function play(){ if(started) return; started=true; run({from:value,to:end,spin:false,wait:true}); }
    function replay(){ if(running||!started) return; run(mode==='roll'?{from:value,to:value,spin:true}:{from:start,to:end,spin:false}); }
    if(mode==='roll') buildDom({from:start,to:start});
    if(o.replayOnHover) el.addEventListener('pointerenter',replay);
    var trig=o.trigger||'view';
    if(trig==='load') play();
    else if(trig==='view'){ if('IntersectionObserver' in window){ var io=new IntersectionObserver(function(en){ if(en[0].isIntersecting){ io.disconnect(); play(); } }); io.observe(el); } else play(); }
    return {play:play,replay:replay}; }

  var reg=new WeakMap();
  function auto(){ [].forEach.call(document.querySelectorAll('[data-count]'),function(el){ if(reg.has(el)) return; var d=el.dataset;
    reg.set(el,mount(el,{to:+d.count,from:d.countFrom!=null?+d.countFrom:0,mode:d.countMode||'count',easing:d.countEasing||'easeOut',format:d.countFormat||'standard',
      separator:d.countSeparator||'',prefix:d.countPrefix||'',suffix:d.countSuffix||'',duration:d.countDuration!=null?+d.countDuration:2,delay:+d.countDelay||0,
      trigger:d.countTrigger||'view',replayOnHover:d.countHover!=null})); }); }
  window.CountUp={mount:mount,play:function(el){ var c=reg.get(el); if(c) c.play(); },replay:function(el){ var c=reg.get(el); if(c) c.replay(); }};
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',auto); else auto();
})();
