const links = {Twitch:'https://www.twitch.tv/bragiyy', Telegram:'https://t.me/Bragiy', Discord:'https://discord.gg/sVAVJSUNbv', Steam:'https://steamcommunity.com/id/BRAGIY/', Instagram:'https://www.instagram.com/brxgiy/', TikTok:'https://www.tiktok.com/@bragiyy', Threads:'https://www.threads.com/@brxgiy', Портфолио:'https://bragiy.ru/'}
const $ = s=>document.querySelector(s)
const label=$('.bio-label')
if(location.hash==='#under-name'){
 label.setAttribute('aria-label','Bio page')
 label.replaceChildren(...Array.from('Biopage',letter=>{
  const glyph=document.createElement('i')
  glyph.textContent=letter
  glyph.setAttribute('aria-hidden','true')
  return glyph
 }))
 $('.brand').append(label)
}else if(location.hash==='#cover'){
 $('article').append(label)
}
Object.entries(links).forEach(([name,url])=>{
 const link=document.createElement(url?'a':'button')
 link.dataset.tip=name==='Discord'?'Сервер Discord':name
 link.setAttribute('aria-label',link.dataset.tip)
 const id=name==='Портфолио'?'portfolio':'brand-'+name.toLowerCase()
 link.innerHTML='<svg class="icon" aria-hidden="true"><use href="#'+id+'"/></svg>'
 if(url){link.href=url;link.target='_blank';link.rel='noopener noreferrer'}
 else link.onclick=()=>{ $('output').textContent=name+' · ссылка пока не добавлена';setTimeout(()=>$('output').textContent='',2400) }
 $('nav').append(link)
})
// Count one entry per page load. Refreshes only read the shared total.
const counterKey='bragiy_bio_7d166bc5e'
let entered=false
async function countView(){
 if(entered)return
 entered=true
 const footer=$('#views')
 const total=$('#views span')
 async function update(action){
  try{
   const response=await fetch('https://countapi.mileshilliard.com/api/v1/'+action+'/'+counterKey,{
    cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)
   })
   if(!response.ok)throw Error('Counter unavailable')
   const data=await response.json()
   const views=Number(data.value)
   if(data.key!==counterKey||data.value==null||!Number.isSafeInteger(views)||views<0)throw Error('Invalid total')
   total.textContent=views.toLocaleString('ru')
   footer.dataset.tip='Просмотры'
   footer.setAttribute('aria-label','Просмотры: '+total.textContent)
  }catch{
   if(total.textContent==='—')footer.dataset.tip='Счётчик недоступен'
  }
 }
 await update('hit')
 setInterval(()=>{if(!document.hidden)update('get')},60000)
}

const video=$('video')
const slider=$('input'), mute=$('aside button')
const bars=[5,9,13,7,17,22,12,8,15,7,5,11,19,14,24,16,10,7,13,21,15,6,9,14,8,18,12,7,11,6].map((height,i)=>{
 const bar=document.createElement('i')
 bar.style.setProperty('--height',height+'px')
 bar.style.setProperty('--period',360+i*83%420+'ms')
 bar.style.setProperty('--delay',-i*139+'ms')
 $('.bars').append(bar)
 return bar
})
for(const event of ['playing','pause','waiting','ended']){
 video.addEventListener(event,()=>$('aside').classList.toggle('playing',event==='playing'))
}
let last=15
function volume(){
 const value=Number(slider.value)
 if(value)last=value
 video.volume=value/100
 video.muted=!value
 $('aside').classList.toggle('muted',!value)
 if(!value && document.activeElement===slider)mute.focus({preventScroll:true})
 mute.ariaLabel=value?'Выключить звук':'Включить звук'
 bars.forEach((bar,i)=>bar.classList.toggle("lit",i/(bars.length-1)<=video.volume))
}
$('aside').hidden=false
slider.oninput=volume
mute.onclick=()=>{slider.value=+slider.value?0:last;volume()}
volume()
$('#enter').onclick=()=>{
 document.body.classList.add('open')
 countView()
 video.play().catch(()=>{$('output').textContent='Видео недоступно'})
}

const share=$('#share')
let noticeTimer
function notice(text){
 clearTimeout(noticeTimer)
 $('output').textContent=text
 noticeTimer=setTimeout(()=>$('output').textContent='',2600)
}
share.onclick=async()=>{
 const local=location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname)
 const url=local?'https://bragiy.ru/bio/':location.origin+location.pathname
 if(!local && navigator.share){
  try{await navigator.share({title:'BRAGIY',url}); return}
  catch(error){if(error.name==='AbortError')return}
 }
 try{
  await navigator.clipboard.writeText(url)
  notice(local?'Адрес для публикации скопирован':'Ссылка скопирована')
 }catch{window.prompt('Скопировать ссылку',url)}
}
