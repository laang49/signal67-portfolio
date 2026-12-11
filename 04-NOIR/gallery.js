(()=>{
const $=q=>document.querySelector(q),stage=$('.stage'),button=$('#open'),play=$('#play'),copy=$('#copy'),img=$('.stage img')
const descriptions=[copy.textContent,'Кузов. После мойки мастер проверяет состояние лака и подбирает глубину полировки.','Оптика. Для прозрачного пластика подбирают щадящий состав с учётом состояния защитного слоя.','Диски. После остывания колёс очищают спицы, внутреннюю поверхность обода и суппорты от тормозной пыли.']
let viewer=null,stop=null,zone=0
const instructions='Вращайте купе пальцем, мышью или стрелками. Двойное нажатие меняет масштаб.'
const controls=$('.orbit'),angle=$('#angle'),zoom=$('#zoom')
function choose(i){
 zone=i
 document.querySelectorAll('[data-id]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.id===i&&i!==0)))
 img.src=['H01','D03','D01','D02'][i]+'.webp'
 img.alt=i?descriptions[i]:'GT-01'
 if(viewer&&viewer.ready){
  viewer.pause()
  stage.classList.toggle('live',!i)
  controls.hidden=!!i
  button.textContent=i?'К обзору 360°　↺':'Закрыть обзор　×'
  if(!i)viewer.reset()
 }
 copy.textContent=i?descriptions[i]:viewer?.ready?instructions:descriptions[0]
 if(!pref.matches)img.animate([{opacity:.4},{opacity:1}],{duration:280})
}
document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>choose(+b.dataset.id))
function closeOrbit(){
 viewer?.destroy()
 viewer=null
 stage.classList.remove('live')
 controls.hidden=true
 button.textContent='Обзор 360°　↗'
 choose(0)
}
function orbit(){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false})
 const small=innerWidth<=900||navigator.connection?.saveData||navigator.deviceMemory<=2
 const w=small?576:1024,h=w*9/16
 canvas.width=w;canvas.height=h
 canvas.tabIndex=0;canvas.setAttribute('role','slider')
 canvas.setAttribute('aria-label','Поворот автомобиля')
 canvas.setAttribute('aria-valuemin','0');canvas.setAttribute('aria-valuemax','359')
 canvas.setAttribute('aria-describedby','copy')
 const sheets=[],requests=new Set()
 let alive=true,position=0,last=-1,scale=1,velocity=0,raf=0,drag=null,previous=0
 const mod=x=>(x%144+144)%144
 function draw(){
  if(!alive)return
  let frame=mod(Math.round(position))
  for(let offset=0;offset<=9;offset++){
   const a=mod(frame+offset),b=mod(frame-offset)
   if(sheets[a%18]){frame=a;break}
   if(sheets[b%18]){frame=b;break}
  }
  if(frame===last||!sheets[frame%18])return
  const k=Math.floor(frame/18),dx=(w-w*scale)/2,dy=(h-h*scale)/2
  ctx.drawImage(sheets[frame%18],k%2*w,(k>>1)*h,w,h,dx,dy,w*scale,h*scale)
  last=frame
  const degrees=Math.round(frame*2.5)
  angle.textContent=String(degrees).padStart(3,'0')+'°'
  canvas.setAttribute('aria-valuenow',String(degrees))
  canvas.setAttribute('aria-valuetext',degrees+'°')
 }
 function tick(t){
  raf=0
  if(!alive)return
  const dt=Math.max(0,Math.min(40,t-previous))
  previous=t
  if(!drag&&Math.abs(velocity)>.002&&!pref.matches&&!document.hidden){
   position=mod(position+dt*velocity)
   velocity*=Math.exp(-dt/190)
   raf=requestAnimationFrame(tick)
  }
  draw()
 }
 function paint(){if(!raf){previous=performance.now();raf=requestAnimationFrame(tick)}}
 function pause(){
  cancelAnimationFrame(raf);raf=0;velocity=0;drag=null
 }
 function magnify(value){
  scale=value
  zoom.textContent=scale===1?'+':'−'
  zoom.setAttribute('aria-label',scale===1?'Приблизить':'Отдалить')
  last=-1;draw()
 }
 function step(n){pause();position=mod((last<0?0:last)+n);draw()}
 function reset(){pause();position=0;magnify(1)}
 canvas.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  pause();canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,width:canvas.clientWidth}
 }
 canvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const delta=(e.clientX-drag.x)*100/drag.width
  const dt=Math.max(5,e.timeStamp-drag.t)
  position=mod(position+delta)
  velocity=Math.max(-.13,Math.min(.13,velocity*.35+.65*delta/dt))
  drag.x=e.clientX;drag.t=e.timeStamp
  paint()
 }
 canvas.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  if(e.timeStamp-drag.t>80||pref.matches)velocity=0
  drag=null;paint()
 }
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(drag?.id===e.pointerId)pause()}
 canvas.onkeydown=e=>{
  const n={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1,PageDown:-12,PageUp:12}[e.key]
  if(n)step(n)
  else if(e.key==='Home')reset()
  else if(e.key==='End')step(143-last)
  else if(e.key==='+'||e.key==='-')magnify(e.key==='+'?1.45:1)
  else return
  e.preventDefault()
 }
 zoom.onclick=canvas.ondblclick=()=>magnify(scale===1?1.45:1)
 $('#prev').onclick=()=>step(-6)
 $('#next').onclick=()=>step(6)
 const api={ready:false,pause,reset,destroy(){
  alive=false;pause();canvas.remove()
  for(const image of requests)image.removeAttribute('src')
  requests.clear();sheets.length=0
  $('#next').onclick=$('#prev').onclick=zoom.onclick=null
 }}
 async function load(n){
  const image=new Image()
  requests.add(image)
  image.src='orbit/'+(small?'small':'large')+'-'+n+'.webp'
  try{
   await image.decode()
   if(!alive)return
   if(image.naturalWidth!==2*w||image.naturalHeight!==4*h)throw Error('Invalid frame sheet')
   sheets[n]=image;draw()
  }finally{requests.delete(image)}
 }
 async function start(){
  try{
   await Promise.all([0,6,12].map(load))
   if(!alive)return
   stage.append(canvas);api.ready=true
   choose(zone)
   if(!zone)canvas.focus({preventScroll:true})
   const queue=[3,9,15,1,7,13,4,10,16,2,8,14,5,11,17]
   async function worker(){while(alive&&queue.length)await load(queue.shift())}
   await Promise.all([worker(),worker(),worker()])
   if(alive)canvas.dataset.ready='144'
  }catch{
   if(!alive)return
   closeOrbit();button.textContent='Повторить загрузку'
   copy.textContent='Обзор недоступен. Выберите кузов, оптику или диски для просмотра деталей.'
  }
 }
 start()
 return api
}
button.onclick=()=>{
 if(viewer){if(zone&&viewer.ready)choose(0);else closeOrbit();return}
 choose(0)
 button.textContent='Отменить загрузку'
 copy.textContent='Загружаем круговой обзор…'
 viewer=orbit()
}
window.addEventListener('pagehide',()=>{if(stop)stop();closeOrbit()})


play.onclick=async()=>{
 if(stop){stop();return}

 const portrait=matchMedia('(max-width:680px)').matches
 const c=document.createElement('canvas');c.width=portrait?720:1152;c.height=portrait?900:648
 c.style.objectFit=portrait?'cover':'contain';$('.heroArt').append(c)
 let alive=true
 stop=()=>{alive=false;c.remove();play.textContent='▷　Проход света';stop=null}
 play.textContent='Загрузка…'
 try{
 const frames=await Promise.all(Array.from({length:32},async(_,i)=>{const f=new Image();f.src=(portrait?'H02-mobile/':'H02/')+String(i).padStart(2,'0')+'.jpg';await f.decode();return f}))
 if(!alive)return
 const ctx=c.getContext('2d'),start=performance.now()
 play.textContent='Ⅱ　Остановить'
 function tick(t){
  if(!alive)return
  const u=Math.max(0,(t-start)/3200)
  if(u>=1||document.hidden||c.getBoundingClientRect().bottom<0){stop();return}
  let x=31*u,i=Math.floor(x)
  ctx.globalAlpha=1;ctx.drawImage(frames[i],0,0);ctx.globalAlpha=x-i;ctx.drawImage(frames[i+1],0,0)
  c.style.opacity=Math.min(1,u*7,(1-u)*7)
  requestAnimationFrame(tick)
 }
 tick(start)
 }catch{if(alive){stop();play.textContent='Повторить загрузку света'}}
}
const range=$('.compare input')
function split(){const labels=document.querySelectorAll('.compare span');labels[0].hidden=range.value<24;labels[1].hidden=range.value>76;$('.compare').style.setProperty('--x',range.value+'%');document.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',range.value===b.dataset.v))}
range.addEventListener('click',e=>{if(!e.detail)return;const rect=range.getBoundingClientRect();range.value=Math.round((e.clientX-rect.left)*100/rect.width);split()});range.oninput=split;document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{range.value=b.dataset.v;split()});split()
const pref=matchMedia('(prefers-reduced-motion: reduce)')
pref.addEventListener('change',()=>{if(pref.matches&&stop)stop()})
window.addEventListener('load',()=>{
 if(!pref.matches&&!navigator.connection?.saveData&&!/2g|3g/.test(navigator.connection?.effectiveType||'')&&!location.hash&&!stop&&scrollY<30&&!document.hidden)play.click()
})
})()
