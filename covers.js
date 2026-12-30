(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const file=url=>new URL(url,location.href).pathname.split('/').pop();
 function share(event,other){
  const vt=event.viewTransition;
  if(reduced.matches||!vt||!other)return;
  const path=file(other),work=document.querySelector('#work');
  const cover=work
   ? [...work.querySelectorAll('.card')].find(card=>file(card.href)===path)?.querySelector('.art')
   : (!path||path==='index.html')&&document.querySelector('#go > .grid,main > .zoom-trigger img, main > img');
  if(!cover)return;
  if(work&&event.type==='pagereveal'&&location.hash==='#work'){
   const rect=cover.getBoundingClientRect();
   if(rect.bottom<80||rect.top>=innerHeight)cover.scrollIntoView({block:'center',behavior:'instant'});
  }
  cover.classList.add('transition-cover');
  vt.finished.finally(()=>cover.classList.remove('transition-cover'));
 }
 addEventListener('pageswap',e=>share(e,e.activation?.entry?.url));
 addEventListener('pagereveal',e=>share(e,window.navigation?.activation?.from?.url||document.referrer));
})();
