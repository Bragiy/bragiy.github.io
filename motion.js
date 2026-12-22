(()=>{
 if (!window.gsap || !window.ScrollTrigger) return;
 gsap.registerPlugin(ScrollTrigger);
 const home=document.querySelector('#work');
 const returned=performance.getEntriesByType('navigation')[0]?.type==='back_forward';
 const fromCase=document.referrer.split('?')[0].endsWith('-case.html');
 const key='bragiy-motion-position';
 if(home){
   if(fromCase && !location.hash && !returned) scrollTo(0,Number(sessionStorage.getItem(key))||0);
   addEventListener('pagehide',()=>sessionStorage.setItem(key,scrollY));
 }
 gsap.matchMedia().add('(prefers-reduced-motion:no-preference)',()=>{
   if(returned || (home && (fromCase || location.hash))) return;
   const opts={ease:'power3.out',duration:.88,clearProps:'opacity,transform,clipPath'};
   if(home){
     gsap.from('.intro h1',{...opts,y:32,clipPath:'inset(0 0 100% 0)',opacity:0});
     gsap.from('.intro p',{...opts,y:16,opacity:0,delay:.14});
   }
   const elements=document.querySelectorAll(home?'.card,.about-card':'.story-summary>div,.story-copy,.story-player,.case-page main article>h2,.case-page main article>p,.case-page figcaption');
   let n=0;
   elements.forEach(el=>{
     const visible=el.getBoundingClientRect().top<innerHeight;
     gsap.from(el,{...opts,opacity:0,y:34,
       delay:visible ? .19+.08*n++ : 0,
       ...(visible?{}:{scrollTrigger:{trigger:el,start:'top 98%',once:true,fastScrollEnd:true}})});
   });
 });
})();

// Start each photograph only when its pixels are ready and it is in view.
if ('IntersectionObserver' in window && document.querySelector('.case-page')) {
 const photos = document.querySelectorAll('.story-chapter img,.case-page main .grid img');
 const observer = new IntersectionObserver(entries => {
   for (const entry of entries) {
     if (!entry.isIntersecting) continue;
     const photo = entry.target;
     observer.unobserve(photo);
     photo.loading = 'eager';
     const show = () => photo.classList.remove('waiting-photo');
     photo.decode().then(show, show);
   }
 }, {rootMargin:'0px 0px -6% 0px'});
 for (const photo of photos) {
   photo.classList.add('waiting-photo');
   observer.observe(photo);
 }
}

document.addEventListener('DOMContentLoaded',()=>{
 if(!window.gsap) return;
 gsap.matchMedia().add('(hover:hover) and (pointer:fine) and (min-width:768px) and (prefers-reduced-motion:no-preference)',()=>{
   const smooth=window.Lenis && new Lenis({
     lerp:.15, syncTouch:false, anchors:true,
     prevent:node=>node.tagName==='DIALOG'
   });
   const tick=t=>smooth.raf(t*1000);
   if(smooth){
     if(window.ScrollTrigger) smooth.on('scroll',ScrollTrigger.update);
     gsap.ticker.add(tick);
   }
   if(window.ScrollTrigger){
     for(const img of document.querySelectorAll('.story-chapter img:not([src*="lanyard"])')){
       gsap.set(img,{'--photo-scale':1.06});
       gsap.fromTo(img,{'--drift':'-2.6%'},{'--drift':'2.6%',ease:'none',
         scrollTrigger:{trigger:img.parentElement,start:'top bottom',end:'bottom top',scrub:true}});
     }
   }
   const listeners=new AbortController();
   for(const link of document.querySelectorAll('.portfolio-end :is(a, #cookies-open)')){
     const offset={x:0,y:0};
     const move=()=>{link.style.translate=offset.x+'px '+offset.y+'px'};
     const x=gsap.quickTo(offset,'x',{duration:.54,ease:'power3.out',onUpdate:move});
     const y=gsap.quickTo(offset,'y',{duration:.54,ease:'power3.out',onUpdate:move});
     link.addEventListener('pointermove',e=>{
       const rect=link.getBoundingClientRect();
       x((e.clientX-rect.left-rect.width/2)*.24);
       y((e.clientY-rect.top-rect.height/2)*.24);
     },{signal:listeners.signal});
     link.addEventListener('pointerleave',()=>{x(0);y(0)},{signal:listeners.signal});
   }
   return ()=>{
     listeners.abort();
     gsap.ticker.remove(tick);
     document.querySelectorAll('.portfolio-end :is(a, #cookies-open)').forEach(link=>link.style.removeProperty('translate'));
     smooth?.destroy();
   };
 });
});

(()=>{
 const nav=document.querySelector('.site-nav');
 const pills=[...nav.querySelectorAll(':scope > a,summary,.theme-toggle')];
 for(const p of pills){
   if(p.matches('button')) continue;
   const label=document.createElement('span');
   label.className='pill-label';
   label.textContent=p.textContent;
   p.replaceChildren(label);
 }
 if(!window.gsap)return;
 gsap.matchMedia().add('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)',()=>{
   const state={x:0,y:0,alpha:0};
   const events=new AbortController();
   const draw=()=>{
     for(const p of pills){
       const r=p.getBoundingClientRect(),dx=state.x-r.left-r.width/2;
       const weight=state.alpha*Math.max(0,1-Math.abs(dx)/(r.width/2+40));
       const shift=Math.max(-4,Math.min(4,dx*.14))*weight;
       const stretch=Math.abs(shift)*.005;
       p.style.setProperty('--mx',shift+'px');
       p.style.setProperty('--my',state.y*.14*weight+'px');
       p.style.setProperty('--stretch',1+stretch);
       p.style.setProperty('--squish',1-stretch*.8);
       p.style.setProperty('--radius',(52+24*weight)*state.alpha+'px');
       p.style.setProperty('--spot',state.alpha<.01?'-200px':(state.x-r.left-shift)+'px');
     }
   };
   const reset=()=>gsap.to(state,{alpha:0,duration:.54,overwrite:true,onUpdate:draw});
   nav.addEventListener('pointermove',e=>{
     const r=pills[0].getBoundingClientRect();
     if(e.clientY>r.bottom || e.pointerType==='touch'){reset();return}
     if(state.alpha<.01)state.x=e.clientX;
     gsap.to(state,{x:e.clientX,y:e.clientY-r.top-r.height/2,alpha:1,duration:.56,ease:'back.out(.45)',overwrite:true,onUpdate:draw});
   },{signal:events.signal});
   nav.addEventListener('pointerleave',reset,{signal:events.signal});
   return ()=>{events.abort();gsap.killTweensOf(state);state.alpha=0;draw()};
 });
})();

(()=>{
 const nav=document.querySelector('.site-nav');
 if(!nav) return;
 const position=()=>Math.max(0,Math.min(scrollY,document.documentElement.scrollHeight-innerHeight));
 let anchor=position();
 const reveal=()=>{
   nav.classList.remove('nav-away');
   anchor=position();
 };
 nav.addEventListener('focusin',reveal);
 window.addEventListener('pageshow',reveal);
 window.addEventListener('scroll',()=>{
   const y=position();
   if(y<=64 || nav.querySelector(':focus-visible')){
     reveal();
   }else if(nav.classList.contains('nav-away')){
     anchor=Math.max(anchor,y);
     if(anchor-y>=8) reveal();
   }else{
     anchor=Math.min(anchor,y);
     if(y-anchor>=22){
       nav.querySelectorAll('details[open]').forEach(menu=>menu.open=false);
       nav.classList.add('nav-away');
       anchor=y;
     }
   }
 },{passive:true});
})();

window.revealTheme=(button,apply)=>{
 const root=document.documentElement;
 if(!document.startViewTransition || !CSS.supports('mask-image','radial-gradient(black,transparent)') ||
    matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();
 const box=button.getBoundingClientRect();
 const x=box.left+box.width/2, y=box.top+box.height/2;
 const w=root.clientWidth, h=root.clientHeight;
 const radius=Math.hypot(Math.max(x,w-x),Math.max(y,h-y));
 root.style.setProperty('--wave-x',x+'px'); root.style.setProperty('--wave-y',y+'px');
 root.style.setProperty('--wave-end',Math.ceil(radius*2.65)+'px');
 root.classList.add('theme-wave');
 const wave=document.startViewTransition(apply);
 window.revealTheme.current=wave;
 wave.finished.finally(()=>{
   if(window.revealTheme.current===wave){
     root.classList.remove('theme-wave');
     window.revealTheme.current=null;
   }
 });
};

// Share only the selected cover between the homepage and its case.
function linkCover(event,url){
 if(!event.viewTransition || !url || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const path=new URL(url).pathname.split('/').pop();
 const onHome=document.querySelector('#work');
 const cover=onHome
   ? [...onHome.querySelectorAll('.card')].find(card=>new URL(card.href).pathname.split('/').pop()===path)?.querySelector('.art')
   : (!path || path==='index.html') && document.querySelector('main > .zoom-trigger img, main > img');
 if(!cover)return;
 cover.classList.add('transition-cover');
 event.viewTransition.finished.finally(()=>cover.classList.remove('transition-cover'));
}
addEventListener('pageswap',e=>linkCover(e,e.activation?.entry?.url));
addEventListener('pagereveal',e=>linkCover(e,window.navigation?.activation?.from?.url));
