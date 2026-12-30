// Portfolio icon reference: https://icons.d2studio.dev/icons
// Solar Linear (Copy, Check) by 480 Design via Iconify, CC BY 4.0
// https://www.figma.com/community/file/1166831539721848736 — https://creativecommons.org/licenses/by/4.0/
const copyMail=document.querySelector('.email button');
let restoreIcon;
copyMail.onclick=async()=>{
 try{
  await navigator.clipboard.writeText('ibraged@gmail.com');
  clearTimeout(restoreIcon);
  copyMail.classList.add('copied');
  copyMail.setAttribute('aria-label','Почта скопирована');
  restoreIcon=setTimeout(()=>{
   copyMail.classList.remove('copied');
   copyMail.setAttribute('aria-label','Скопировать почту');
  },1700);
 }catch{window.prompt('Скопируйте адрес','ibraged@gmail.com')}
};
const gallery=document.querySelector('dialog.image-viewer');
if(gallery){
 const items=[...document.querySelectorAll('main img')],photo=gallery.querySelector('img');
 let pos=0,x,y;
 items.forEach((im,i)=>im.addEventListener('click',()=>pos=i));
 gallery.addEventListener('toggle',()=>{if(gallery.open)pos=Math.max(0,items.findIndex(i=>i.src===photo.src))});
 const move=d=>{pos=(pos+d+items.length)%items.length;photo.src=items[pos].src;photo.alt=items[pos].alt};
 for(const d of [-1,1]){
 const btn=document.createElement('button');btn.className='step';btn.type='button';btn.textContent=d<0?'←':'→';btn.ariaLabel=d<0?'Предыдущее фото':'Следующее фото';btn.onclick=()=>move(d);
 gallery.querySelector('form').insertBefore(btn,gallery.querySelector('.zoom-close'))
 }
 gallery.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}};
 gallery.ontouchstart=e=>{x=e.touches.length===1?e.touches[0].clientX:null;y=e.touches[0].clientY};
 gallery.ontouchend=e=>{let dx=e.changedTouches[0].clientX-x;if(x!==null&&Math.abs(dx)>50&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y))move(dx<0?1:-1);x=null};
}
const turn=document.querySelector('.spin input');
if(turn)turn.oninput=()=>document.querySelector('.spin .box').style.setProperty('--turn',turn.value+'deg');
