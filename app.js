import {studioContact,rooms,uses,plans,money,today} from './rates.js'
const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s)
const icons={up:'M5 19 19 5M5 5h14v14',down:'M12 3v18M5 14l7 7 7-7',photo:'M3 4h18v16H3ZM3 17l6-6 5 5 3-3 4 4M16 8a1 1 0 1 0 .01 0'}
all('i').forEach(el=>el.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[el.dataset.i]+'"/></svg>')
let current=1,photo=0
const viewer=$('#viewer'),display=$('#display'),booking=$('#booking'),form=$('#booking form'),f=form.elements
const albums=[['lounge','lounge-side','wide'],['desk','desk-side']]
function select(i){
 current=i
 $('#title').textContent=rooms[i].slice(4)
 $('#num').textContent='0'+(2-i)
 all('.switch button').forEach((b,j)=>{
 b.classList.toggle('chosen',i!==j)
 b.setAttribute('aria-pressed',i!==j)
 all('.scene')[j].classList.toggle('active',i===j)
 })
}

const studio=$('#studio'),stage=$('.stage'),frame=$('.frame')
const distance=()=>Math.max(1,studio.offsetHeight-frame.offsetHeight)
const go=i=>window.scrollTo({top:studio.offsetTop+i*distance()})
all('.switch button').forEach((b,i)=>b.onclick=()=>go(i))
let render
function sync(){
 const progress=Math.min(1,Math.max(0,-studio.getBoundingClientRect().top/distance()))
 const travel=Math.min(1,progress/.86)
 const i=travel<.5?1:0
 const visibility=Math.min(1,Math.abs(travel-.5)*7)
 $('.hero>div:first-child .tag').style.opacity=visibility
 $('h1').style.opacity=visibility
 $('h1').style.transform='translateY('+((1-visibility)*(i?-18:18))+'px)'
 if(i!==current)select(i)
 frame.style.setProperty('--progress',progress)
 $('#enter span').textContent=travel>=1?'See pricing':travel>.05?'Explore lounge':'Scroll to explore'
 render?.(travel)
}
$('#enter').onclick=()=>current===0 && -studio.getBoundingClientRect().top/distance()>=.86?$('#pricing').scrollIntoView():go(1)
window.addEventListener('scroll',sync,{passive:true})
window.addEventListener('resize',sync)
sync()
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 import('./tour.js').then(({tour})=>{
  render=tour(stage)
  sync()
 }).catch(err=>console.warn('Using studio photographs',err))
}
all('.x').forEach(b=>b.onclick=()=>b.closest('dialog').close())
function show(step){
 display.replaceChildren()
 if(!viewer.open)viewer.showModal()
 const list=albums[current]
 photo=(photo+step+list.length)%list.length
 const img=new Image()
 img.src='photos/'+list[photo]+'.jpg';img.alt=rooms[current]+' view '+(photo+1)
 display.append(img)
 $('#caption').textContent=rooms[current]+' · '+(photo+1)+' / '+list.length
}
$('#gallery').onclick=()=>{photo=0;show(0)}
$('#prev').onclick=()=>show(-1)
$('#next').onclick=()=>show(1)
viewer.onkeydown=e=>{if(e.key==='ArrowLeft')show(-1);if(e.key==='ArrowRight')show(1)}
rooms.forEach(r=>f.room.add(new Option(r)))
uses.forEach(u=>f.use.add(new Option(u)))
plans.forEach(([name,price,desc],i)=>{
 f.plan.add(new Option(name+' — '+money(price),name))
})
form.oninput=()=>{$('#total').textContent=money(plans[f.plan.selectedIndex][1]);$('#error').textContent=''}
function book(i,room=current){
 f.room.selectedIndex=room;f.plan.selectedIndex=i;f.use.selectedIndex=0;f.date.min=today()
 form.oninput();form.style.display='';$('#done').hidden=true;booking.showModal()
}
all('.book').forEach(b=>b.onclick=()=>chooseSession(current))
form.onsubmit=async e=>{
 e.preventDefault()
 const data=Object.fromEntries(new FormData(form))
 const submit=$('#booking form button')
 submit.disabled=true
 try{
 const res=await fetch('/requests',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(res.status!==201)throw Error(res.status===400?'Check your details and choose a future time in IST.':'')
 form.style.display='none';$('#done').hidden=false
 $('#done p').textContent=[data.room,data.plan,data.date,data.time+' IST',money(plans[f.plan.selectedIndex][1]),'Ref '+(await res.text()).slice(0,8)].join(' · ')
 form.reset()
 }catch(e){$('#error').textContent=e.message.startsWith('Check')?e.message:'Unable to save your request. Please try again.'}
 finally{submit.disabled=false}
}

const welcome=$('#welcome')
plans.forEach(([name,price],i)=>{
 const option=document.createElement('label')
 option.innerHTML='<input type="radio" name="package" value="'+i+'"><span>'+name+'</span><strong>'+money(price)+'</strong>'
 option.firstChild.checked=i===0
 $('#packages').append(option)
})
$('#minimum').textContent=money(plans[0][1])
function chooseSession(room){
 if(welcome.open)welcome.close()
 $('#setups input[value="'+room+'"]').checked=true
 $('#pricing').focus({preventScroll:true})
 if(location.hash==='#pricing')$('#pricing').scrollIntoView()
 else location.hash='pricing'
}
$('#startBooking').onclick=()=>chooseSession(1)
$('#reserve').onclick=()=>{
 const room=Number($('#setups input:checked').value)
 const plan=Number($('#packages input:checked').value)
 book(plan,room)
}
$('#explore').onclick=()=>welcome.close()
welcome.onclick=e=>{if(e.target===welcome)welcome.close()}
welcome.showModal()

const episodes=[
 ['Tr4GdaRenCA','AI in hiring'],
 ['R_eRsCIGCik','AI in defence'],
 ['48RdTRIxTwk','Leadership and the future of work'],
 ['m19dviOKDbk','AI, healthcare and venture capital']
]
function soundLabel(button,muted){
 const waves=muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8M19 5q7 7 0 14'
 button.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-5v16l-5-5H3z'+waves+'"/></svg>'+(muted?'Unmute':'Mute')
}
let episode=0,longVisible=false,longReady=false,longPlayer,clipMuted=true
const longSound=$('#longSound'),clipSound=$('#clipSound')
soundLabel(longSound,true)
soundLabel(clipSound,true)
const longToggle=$('#longToggle')
const fullPlayer=$('.fullPlayer')
let revealTimer
function updateEpisode(){
 const count=episodes.length
 all('#episodeList .slide').forEach((card,i)=>{
  const pos=(i-episode+count+1)%count-1
  card.style.transition=Math.abs(Number(card.dataset.pos)-pos)>1?'none':''
  card.dataset.pos=pos
  card.inert=pos===2||pos===0
  card.style.transform='translateX('+pos*103+'%) scale('+(pos===0?1:.96)+')'
 })
 $('#longCount').textContent='0'+(episode+1)+' / 0'+count
 $('#watchExternal').href='https://www.youtube.com/watch?v='+episodes[episode][0]
 if(longReady)longPlayer.getIframe().title=episodes[episode][1]
}
function selectEpisode(i,manual=true){
 episode=(i+episodes.length)%episodes.length
 $('#longFrame').classList.toggle('manual',manual)
 clearTimeout(revealTimer)
 fullPlayer.classList.add('loading')
 revealTimer=setTimeout(()=>fullPlayer.classList.remove('loading'),manual?650:1900)
 updateEpisode()
 if(longReady){
  longPlayer.mute()
  soundLabel(longSound,true)
  if(longAllowed())longPlayer.loadVideoById(episodes[episode][0])
  else longPlayer.cueVideoById(episodes[episode][0])
 }
}
episodes.forEach(([id,title],i)=>{
 const card=document.createElement('div')
 card.className='slide'
 card.innerHTML='<button aria-label="Play '+title+'"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/'+id+'/hqdefault.jpg"></button>'
 card.firstChild.onclick=()=>selectEpisode(i)
 $('#episodeList').append(card)
})
$('#previousEpisode').onclick=()=>selectEpisode(episode-1)
$('#nextEpisode').onclick=()=>selectEpisode(episode+1)
longToggle.onclick=()=>{
 if(!longReady)return
 if(longPlayer.getPlayerState()===1)longPlayer.pauseVideo()
 else longPlayer.playVideo()
}
updateEpisode()
const longAllowed=()=>longVisible&&!document.hidden&&!document.querySelector('dialog[open]')
function syncLong(){
 if(!longReady)return
 if(longAllowed()){
  longPlayer.mute()
  soundLabel(longSound,true)
  longPlayer.playVideo()
 }else{
  longPlayer.pauseVideo()
  longPlayer.mute()
  soundLabel(longSound,true)
 }
}
longSound.onclick=()=>{
 if(!longReady)return
 if(longPlayer.isMuted()||longPlayer.getVolume()===0){
  longPlayer.unMute()
  if(!longPlayer.getVolume())longPlayer.setVolume(60)
  longPlayer.playVideo()
  soundLabel(longSound,false)
 }else{
  longPlayer.mute()
  soundLabel(longSound,true)
 }
}
function initLong(){
 if(longPlayer||!window.YT?.Player)return
 longPlayer=new YT.Player('longPlayer',{
  width:'100%',height:'100%',videoId:episodes[episode][0],
  playerVars:{origin:location.origin,autoplay:longAllowed()?1:0,mute:1,playsinline:1,rel:0},
  events:{
   onReady:()=>{
    longReady=true
    longSound.disabled=false
    longToggle.disabled=false
    updateEpisode()
    syncLong()
   },
   onStateChange:({data,target})=>{
    if(data===1&&!longAllowed())target.pauseVideo()
    longToggle.textContent=data===1?'Ⅱ':'▶'
    longToggle.setAttribute('aria-label',data===1?'Pause episode':'Play episode')
    if(data===0&&longAllowed())selectEpisode(episode+1,false)
   }
  }
 })
}
new IntersectionObserver(([entry],observer)=>{
 if(!entry.isIntersecting)return
 observer.disconnect()
 window.onYouTubeIframeAPIReady=initLong
 const api=document.createElement('script')
 api.src='https://www.youtube.com/iframe_api'
 document.head.append(api)
},{rootMargin:'1100px 0px'}).observe($('#longFrame'))
new IntersectionObserver(([entry])=>{
 longVisible=entry.isIntersecting&&entry.intersectionRatio>=.55
 syncPlayer()
 syncLong()
},{threshold:.55}).observe($('#longFrame'))
document.addEventListener('visibilitychange',syncLong)
const longDialogs=new MutationObserver(syncLong)
all('dialog').forEach(d=>longDialogs.observe(d,{attributes:true,attributeFilter:['open']}))

const previews=[
 ['rafale','The Rafale',1],
 ['airforce','Air Force life',1],
 ['defence','Defence self-reliance',1]
]
let active=0,paused=false,inView=false
const canPlay=()=>inView&&!longVisible&&!paused&&!document.hidden&&!document.querySelector('dialog[open]')
const slides=previews.map(([file,title],index)=>{
 const slide=document.createElement('div')
 slide.className='slide'
 slide.innerHTML='<video muted playsinline preload="metadata" poster="photos/'+file+'.jpg" src="clips/'+file+'.mp4"></video><button aria-label="Play '+title+'"></button>'
 const video=slide.firstChild
 video.muted=true
 video.defaultMuted=true
 video.onended=()=>{if(active===index&&canPlay())changeClip(1)}
 slide.lastChild.onclick=()=>{
  if(index===active)togglePlayback()
  else changeClip(index-active,true)
 }
 $('#slides').append(slide)
 return {slide,video}
})
function syncPlayer(){
 const run=canPlay()
 if((!inView||longVisible||document.hidden)&&!clipMuted){
  clipMuted=true
  soundLabel(clipSound,true)
 }
 for(const [i,{video}] of slides.entries()){
  if(i!==active||!run){video.pause();continue}
  video.muted=clipMuted
  if(video.ended)video.currentTime=0
  if(video.paused)video.play().catch(error=>{
   if(error.name==='AbortError'||i!==active||!canPlay())return
   if(!clipMuted){clipMuted=true;soundLabel(clipSound,true)}
   else paused=true
   syncPlayer()
  })
 }
 $('#toggle').textContent=paused?'▶':'Ⅱ'
 $('#toggle').setAttribute('aria-label',paused?'Play clips':'Pause clips')
 $('#slides').classList.toggle('paused',paused)
 slides[active].slide.lastChild.setAttribute('aria-label',paused?'Play clip':'Pause clip')
}
function changeClip(step,manual=false){
 const count=slides.length
 active=(active+step+count)%count
 paused=false
 $('#slides').classList.toggle('manual',manual)
 slides.forEach(({slide,video},i)=>{
  const pos=(i-active+count+1)%count-1
  const jump=Math.abs(Number(slide.dataset.pos)-pos)>1
  slide.style.transition=jump?'none':''
  slide.dataset.pos=pos
  slide.inert=pos>1
  slide.style.transform='translateX('+pos*109+'%) scale('+(pos===0?1:.9)+')'
  video.preload=pos===0||pos===1?'auto':'metadata'
  if(pos===0&&video.readyState>0)video.currentTime=0
  slide.lastChild.setAttribute('aria-label','Play '+previews[i][1])
 })
 $('#counter').textContent='0'+(active+1)+' / 0'+count
 $('#youtube').href='#episodes'
 $('#youtube').target='_self'
 $('#youtube').onclick=()=>selectEpisode(previews[active][2])
 syncPlayer()
}
function togglePlayback(){paused=!paused;syncPlayer()}
$('#previousClip').onclick=()=>changeClip(-1,true)
$('#nextClip').onclick=()=>changeClip(1,true)
$('#toggle').onclick=togglePlayback
clipSound.onclick=()=>{
 clipMuted=!clipMuted
 soundLabel(clipSound,clipMuted)
 if(!clipMuted)paused=false
 syncPlayer()
}
changeClip(0)
new IntersectionObserver(([entry])=>{
 inView=entry.isIntersecting&&entry.intersectionRatio>=.15
 syncPlayer()
},{threshold:[0,.15]}).observe($('#slides'))
document.addEventListener('visibilitychange',syncPlayer)
const modalObserver=new MutationObserver(syncPlayer)
all('dialog').forEach(dialog=>modalObserver.observe(dialog,{attributes:true,attributeFilter:['open']}))

const inquiry=$('#inquiry')
inquiry.onsubmit=async event=>{
 event.preventDefault()
 const button=inquiry.querySelector('button')
 const status=inquiry.querySelector('[role=status]')
 button.disabled=true
 try{
  const response=await fetch('/inquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(inquiry)))})
  if(response.status!==201)throw Error()
  status.textContent='Enquiry received. Reference '+(await response.text()).slice(0,8)
  inquiry.reset()
 }catch{status.textContent='Could not save your enquiry. Check the fields and try again.'}
 finally{button.disabled=false}
}
for(let i=0;i<161;i++){
 const bar=document.createElement('span')
 bar.style.height=(12+84*Math.abs(Math.sin(i*.12)*Math.cos(i*.037))*(.5+.5*Math.abs(Math.cos(i*1.8))))+'%'
 bar.style.animationDelay=(-i*.17)+'s'
 $('#wave').append(bar)
}

function contactLink(parent,href,label){
 const a=document.createElement('a')
 a.href=href
 a.textContent=label
 parent.append(a)
 return a
}
for(const container of all('.where')){
 container.innerHTML='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>'
 if(studioContact.demo){
  container.append(studioContact.location+' · Sample location')
 }else if(studioContact.location){
  const map=contactLink(container,'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(studioContact.location),studioContact.location)
  map.target='_blank'
  map.rel='noopener'
 }else{
  contactLink(container,'#contact','Request studio directions').onclick=()=>{
   if(welcome.open)welcome.close()
   if(!inquiry.elements.message.value)inquiry.elements.message.value='Please send me the studio address and directions.'
   inquiry.elements.name.focus({preventScroll:true})
  }
 }
}
if(studioContact.demo){
 for(const value of ['Sample contact details',studioContact.phone,studioContact.email]){
  const line=document.createElement('span')
  line.textContent=value
  $('#channels').append(line)
 }
}else{
if(studioContact.phone)contactLink($('#channels'),'tel:'+studioContact.phone.replace(/[^+0-9]/g,''),studioContact.phone)
if(studioContact.email)contactLink($('#channels'),'mailto:'+studioContact.email,studioContact.email)
}
function enableSwipe(container,change){
let swipeStart
container.addEventListener('touchstart',event=>{swipeStart=event.touches[0]},{passive:true})
container.addEventListener('touchend',event=>{
 if(!swipeStart)return
 const dx=event.changedTouches[0].clientX-swipeStart.clientX
 const dy=event.changedTouches[0].clientY-swipeStart.clientY
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)change(dx<0?1:-1)
 swipeStart=null
},{passive:true})

}
enableSwipe($('#slides'),step=>changeClip(step,true))
enableSwipe($('#episodes'),step=>selectEpisode(episode+step))
