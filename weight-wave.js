(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const spring=(x,k)=>({x,k,v:0,target:x});
 function advance(s,dt){
   s.v+=(s.k*(s.target-s.x)-22*s.v)*dt;
   s.x+=s.v*dt;
 }
 function setup(el,heading){
   const text=el.textContent;
   const hit=heading?el:el.parentElement;
   const glyphs=[];
   const focus=spring(-.2,150);
   const idle=heading?300:400;
   const oldLabel=hit.getAttribute('aria-label');
   hit.setAttribute('aria-label',text);
   el.replaceChildren();
   text.split(' ').forEach((word,index)=>{
     if(index)el.append(' ');
     const group=document.createElement('span');
     group.className='ww-word';
     group.setAttribute('aria-hidden','true');
     el.append(group);
     for(const letter of word){
       const cell=document.createElement('span'),ink=document.createElement('span');
       cell.className='ww-char';
       cell.dataset.letter=ink.textContent=letter;
       cell.append(ink);
       group.append(cell);
       glyphs.push({ink,cell,w:spring(idle,260)});
     }
   });
   let frame=0,last=0,t=0,over=false,visible=false,lines=[];
   const events=new AbortController();
   function measure(){
     lines=[];
     for(const g of glyphs){
       const rect=g.cell.getBoundingClientRect();
       let row=lines.at(-1);
       if(!row || Math.abs(rect.top-row.top)>3){
         row={top:rect.top,left:rect.left,letters:[]};
         lines.push(row);
       }
       row.right=rect.right;
       row.letters.push(g);
       g.center=rect.left+rect.width/2;
     }
     for(const line of lines)for(const g of line.letters)
       g.pos=(g.center-line.left)/(line.right-line.left||1);
   }
   function tick(now){
     frame=0;
     if(!visible)return;
     const dt=Math.min((now-last)/1000,1/30)/4;
     last=now;
     for(let i=0;i<4;i++){
       if(!over && heading){
         t+=dt;
         focus.target=.5-.56*Math.cos(t*2*Math.PI/4.6);
       }
       advance(focus,dt);
       for(const g of glyphs)advance(g.w,dt);
     }
     let active=heading||over;
     for(const g of glyphs){
       const distance=(g.pos-focus.x)/.13;
       const gain=heading||over?Math.exp(-distance*distance):0;
       g.w.target=idle+(820-idle)*gain;
       const p=Math.max(0,Math.min(1,(g.w.x-idle)/(820-idle)));
       g.ink.style.fontWeight=g.w.x.toFixed(1);
       if(heading)g.ink.style.opacity=(.54+.46*p).toFixed(3);
       if(Math.abs(g.w.x-idle)>.1 || Math.abs(g.w.v)>1)active=true;
     }
     if(active)start();
   }
   function start(){if(!frame && visible)frame=requestAnimationFrame(tick)}
   const resize=new ResizeObserver(measure);
   resize.observe(el);
   const observer=new IntersectionObserver(([entry])=>{
     visible=entry.isIntersecting;
     if(visible){measure();if(heading||over)start()}
   });
   observer.observe(hit);
   function point(e){
     if(e.pointerType==='touch')return;
     if(!over)measure();
     over=true;
     const row=lines.reduce((a,b)=>e.clientY>=b.top?b:a);
     focus.target=Math.max(0,Math.min(1,(e.clientX-row.left)/(row.right-row.left||1)));
     start();
   }
   hit.addEventListener('pointerenter',point,{signal:events.signal});
   hit.addEventListener('pointermove',point,{signal:events.signal});
   hit.addEventListener('pointerleave',()=>{over=false;t=0;start()},{signal:events.signal});
   return ()=>{
     events.abort();observer.disconnect();resize.disconnect();cancelAnimationFrame(frame);
     el.textContent=text;
     if(oldLabel===null)hit.removeAttribute('aria-label');else hit.setAttribute('aria-label',oldLabel);
   };
 }
 let clean=[];
 function update(){
   clean.forEach(fn=>fn());clean=[];
   if(!reduce.matches)for(const el of document.querySelectorAll('html:not(.case-page) .intro h1,.site-nav .pill-label'))
     clean.push(setup(el,el.tagName==='H1'));
 }
 document.fonts.ready.then(()=>{update();reduce.addEventListener('change',update)});
})();
