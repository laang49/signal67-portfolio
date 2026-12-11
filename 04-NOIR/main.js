(()=>{
const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q))
const {catalog,vehicles,windows,money,duration,listDates,validateDraft,formatSummary,normalizeSelection,calculateQuote}=NOIR
const motion=matchMedia('(prefers-reduced-motion: reduce)')
function enter(el,delay=0){
 if(!motion.matches)el.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:540,delay,fill:'backwards',easing:'cubic-bezier(.2,.7,.25,1)'})
}
$('#menu').onclick=()=>$('#nav').showModal()
all('[data-close],#nav a').forEach(el=>el.onclick=()=>el.closest('dialog').close())
all('dialog').forEach(el=>el.onclick=e=>{if(e.target===el){const r=el.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)el.close()}})
all('[data-service]').forEach(item=>{
 item.ontoggle=()=>{
  if(!item.open)return
  const image=$('#serviceView'),src=item.querySelector('img')
  if(src.src===image.src)return
  image.src=src.src;image.alt=src.alt
  if(!motion.matches)image.animate([{opacity:.18,transform:'scale(.985)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'})
 }
 item.querySelector('a').onclick=()=>set({...state,packageId:item.dataset.service})
})
all('[data-shot]').forEach(btn=>btn.onclick=()=>{
 const image=$('#gtShot')
 if(btn.getAttribute('aria-pressed')==='true')return
 all('[data-shot]').forEach(item=>item.setAttribute('aria-pressed',String(item===btn)))
 image.src=btn.dataset.shot+'.webp'
 image.alt={Rear:'GT-01 со стороны багажника',H01:'GT-01 спереди в три четверти',G01:'GT-01 в профиль'}[btn.dataset.shot]
 enter(image)
})
const form=$('#selection'),dialog=$('#booking'),date=$('#date'),interval=$('#interval'),draft=$('#draft'),review=$('#review')
const options=(name,ids)=>ids.map(id=>'<label><input type="'+(name==='addons'?'checkbox':'radio')+'" name="'+name+'" value="'+id+'">'+(vehicles[id]||catalog[id][0])+(catalog[id]?'<span data-price="'+id+'"></span>':'')+'</label>').join('')
form.innerHTML='<fieldset><legend>Класс автомобиля</legend><div class="classes">'+options('vehicle',Object.keys(vehicles))+'</div></fieldset><fieldset><legend>Пакет</legend>'+options('packageId',['wash','polish','ceramic'])+'</fieldset><fieldset><legend>Дополнения</legend>'+options('addons',['glass','wheels'])+'</fieldset>'
interval.innerHTML=windows.map(w=>'<option>'+w+'</option>').join('')
let state,revision=0
function fromURL(){
 const p=new URLSearchParams(location.search)
 set({vehicle:p.get('vehicle'),packageId:p.get('package'),addons:p.getAll('addons').flatMap(v=>v.split(','))},false)
}
function set(next,write=true){
 state=normalizeSelection(next)
 const q=calculateQuote(state),idx=Object.keys(vehicles).indexOf(state.vehicle)
 for(const el of form.elements)if(el.name)el.checked=el.name==='addons'?state.addons.includes(el.value):state[el.name]===el.value
 for(const [id,[label,p,t]] of Object.entries(catalog)){
  $('[data-price="'+id+'"]').textContent=money(p[idx])
  const info=$('[data-service="'+id+'"] strong')
  if(info)info.textContent=money(p[idx])+' · '+duration(t[idx])
 }
 $('#classLink').textContent=vehicles[state.vehicle]+'　↓'
 $('#car').textContent=vehicles[state.vehicle]
 $('#lines').innerHTML=q.lines.map(l=>'<div>'+l.label+'<span>'+money(l.priceRub)+'</span></div>').join('')
 $('output').innerHTML='<strong>'+money(q.totalRub)+'</strong>'+duration(q.totalMinutes)
 $('.mobileTotal strong').textContent=money(q.totalRub)
 $('#brief').textContent=[vehicles[state.vehicle],money(q.totalRub),duration(q.totalMinutes)].join(' · ')
 if(write){
  enter($('output'))
  const url=new URL(location.href)
  url.search=new URLSearchParams({vehicle:state.vehicle,package:state.packageId})
  if(state.addons.length)url.searchParams.set('addons',state.addons.join(','))
  try{history.replaceState(null,'',url)}catch{}
 }
 editing()
}
form.onchange=()=>{const f=new FormData(form);set({...Object.fromEntries(f),addons:f.getAll('addons')})}
$('#reset').onclick=()=>{date.value='';interval.selectedIndex=0;set({})}
window.addEventListener('popstate',fromURL)
function editing(msg=''){
 revision++;draft.hidden=false;review.hidden=true;$('#bookTitle').textContent='Сдача автомобиля'
 $('#status').textContent='';$('#error').textContent=msg;date.setAttribute('aria-invalid',String(!!msg))
}
const data=()=>({selection:state,preferredDate:date.value,arrivalWindow:interval.value})
function updateDates(){
 const dates=listDates()
 date.min=dates[0];date.max=dates.at(-1)
 if(date.value&&!dates.includes(date.value)){date.value='';editing('Дата уже недоступна. Выберите новый день.');return false}
 return true
}
function validate(){
 if(!updateDates()||!validateDraft(data())){
  if(!$('#error').textContent)editing('Выберите день в ближайшие 30 дней, начиная с завтра.')
  date.focus();return false
 }
 return true
}
$('#request').onclick=()=>{editing();updateDates();dialog.showModal();date.focus({preventScroll:true})}
$('#edit').onclick=()=>{editing();date.focus()}
date.oninput=()=>{$('#error').textContent='';date.removeAttribute('aria-invalid')}
draft.onsubmit=e=>{
 e.preventDefault();if(!validate())return
 $('#bookTitle').textContent='Ваш расчёт'
 draft.hidden=true;review.hidden=false;$('pre').textContent=formatSummary(data());enter(review);$('#copyQuote').focus()
}
$('#copyQuote').onclick=async()=>{
 if(!validate())return
 const id=revision
 try{
  await navigator.clipboard.writeText(formatSummary(data()))
  if(id===revision)$('#status').textContent='Скопировано'
 }catch{
  if(id!==revision)return
  const sel=getSelection(),r=document.createRange();r.selectNodeContents($('pre'));sel.removeAllRanges();sel.addRange(r)
  $('#status').textContent='Скопируйте выделенный текст вручную.'
 }
}
for(const ev of ['focus','pageshow','visibilitychange'])window.addEventListener(ev,()=>{if(dialog.open)updateDates()})
setInterval(()=>{if(dialog.open)updateDates()},30000)
fromURL()
})()
