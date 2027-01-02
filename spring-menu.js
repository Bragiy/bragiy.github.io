for(const menu of document.querySelectorAll('.spring-menu')){
 const trigger=menu.querySelector('summary');
 let hoverOpened=false;
 menu.addEventListener('focusout',e=>{
   if(e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open=false;
 });
 menu.addEventListener('pointerenter',e=>{
   hoverOpened=e.pointerType==='mouse' && !menu.open;
 });
 trigger.addEventListener('click',e=>{
   // The mouse may have opened the menu immediately before its first click.
   if(hoverOpened && menu.open && e.detail && e.pointerType!=='touch') e.preventDefault();
   hoverOpened=false;
 });
 menu.addEventListener('pointerleave',e=>{
   if(e.pointerType==='mouse' && document.activeElement===trigger && !trigger.matches(':focus-visible')) menu.open=false;
 });
}
