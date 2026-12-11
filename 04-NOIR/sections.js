(()=>{
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const noir=!!document.querySelector('.hero')
 const blocks=Array.from(document.querySelectorAll(noir?'main>section:not(.hero)':'main>a'))
 const meter=document.createElement('div')
 meter.className='reading-progress'
 meter.setAttribute('aria-hidden','true')
 document.body.append(meter)
 const active=new Set()
 let last=scrollY,dir=1,held=false,timer,frame,queued=false,keyboard=false,touchOrigin=0
 // Use layout coordinates so the entrance transform cannot move the scroll target.
 const top=el=>{
  let y=-scrollY
  for(let n=el;n;n=n.offsetParent)y+=n.offsetTop
  return y
 }
 const interactive=()=>document.querySelector('dialog[open]')||document.activeElement?.matches('input,textarea,select,[contenteditable=true]')
 function cancel(){
  clearTimeout(timer)
  cancelAnimationFrame(frame)
  frame=0
 }
 function settle(){
  if(held||keyboard||motion.matches||interactive()||document.hidden||getSelection()?.toString())return
  const gap=noir?0:24
  const range=Math.min(innerHeight*.21,165)
  const distances=blocks.map(el=>top(el)-gap).filter(y=>y*dir>4&&Math.abs(y)<range)
  if(!distances.length)return
  const start=scrollY
  const by=distances.sort((a,b)=>Math.abs(a)-Math.abs(b))[0]
  const end=Math.min(document.documentElement.scrollHeight-innerHeight,Math.max(0,start+by))
  if(Math.abs(end-start)<4)return
  const begin=performance.now()
  function glide(now){
   const t=Math.max(0,Math.min(1,(now-begin)/620))
   window.scrollTo({top:start+(end-start)*(1-Math.pow(1-t,3)),behavior:'instant'})
   frame=t<1?requestAnimationFrame(glide):0
  }
  frame=requestAnimationFrame(glide)
 }
 function update(){
  queued=false
  const max=document.documentElement.scrollHeight-innerHeight
  const t=max>0?Math.min(1,Math.max(0,scrollY/max)):0
  meter.style.transform='scaleX('+t+')'
 }
 function scroll(){
  if(!queued){queued=true;requestAnimationFrame(update)}
  if(last===scrollY)return
  dir=scrollY>last?1:-1;last=scrollY
  if(frame||held||keyboard||motion.matches)return
  clearTimeout(timer);timer=setTimeout(settle,135)
 }
 window.addEventListener('scroll',scroll,{passive:true})
 window.addEventListener('resize',()=>{cancel();update()})
 window.addEventListener('wheel',()=>{cancel();keyboard=false},{passive:true})
 window.addEventListener('touchstart',()=>{touchOrigin=scrollY;held=true;keyboard=false;cancel()},{passive:true})
 for(const name of ['touchend','touchcancel'])window.addEventListener(name,e=>{
  held=e.touches.length>0
  if(!held&&name==='touchend'&&Math.abs(scrollY-touchOrigin)>12){clearTimeout(timer);timer=setTimeout(settle,135)}
 },{passive:true})
 window.addEventListener('keydown',()=>{keyboard=true;cancel()})
 window.addEventListener('pointerdown',()=>{keyboard=false;cancel()},{passive:true})
 window.addEventListener('click',e=>{if(e.target.closest('a,button,summary,label')){keyboard=true;cancel()}},true)
 window.addEventListener('hashchange',()=>{keyboard=true;cancel()})
 window.addEventListener('pagehide',cancel)
 motion.addEventListener('change',()=>{cancel();for(const animation of active)animation.cancel()})
 update()
 if(!('IntersectionObserver' in window))return
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue
   const el=entry.target
   observer.unobserve(el)
   if(motion.matches||el.contains(document.activeElement)||!el.animate)continue
   const a=el.animate([{opacity:.32,transform:'translateY('+dir*Math.min(innerHeight*.06,48)+'px)'},{opacity:1,transform:'none'}],{duration:790,easing:'cubic-bezier(.16,.76,.22,1)'})
   active.add(a)
   a.onfinish=a.oncancel=()=>active.delete(a)
   el.addEventListener('focusin',()=>a.cancel(),{once:true})
  }
 },{rootMargin:'0px 0px -3% 0px'})
 for(const el of blocks){
  if(el.getBoundingClientRect().bottom<=0||top(el)>innerHeight*.97)observer.observe(el)
 }
})()
