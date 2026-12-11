const NOIR=(()=>{
const vehicles={sedan:'Купе / седан',crossover:'Кроссовер',suv:'Большой внедорожник'}
const catalog={
 wash:['Детейлинг-мойка',[4000,5000,6000],[120,150,180]],
 polish:['Полировка кузова',[18000,22000,26000],[480,600,720]],
 ceramic:['Полировка и керамика',[32000,38000,45000],[1440,1800,2160]],
 glass:['Защита стёкол',[3000,3500,4000],[45,60,75]],
 wheels:['Защита дисков',[4000,4500,5000],[60,75,90]]
}
const windows=['10:00–13:00','13:00–16:00','16:00–19:00']
const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽'
function duration(n){return [n>=1440?'1 сутки':'',n%1440>=60?Math.floor(n%1440/60)+' ч':'',n%60?n%60+' мин':''].filter(Boolean).join(' ')}
function normalizeSelection(s={}){
 return {vehicle:Object.hasOwn(vehicles,s.vehicle)?s.vehicle:'sedan',packageId:['wash','polish','ceramic'].includes(s.packageId)?s.packageId:'polish',addons:['glass','wheels'].filter(id=>Array.isArray(s.addons)&&s.addons.includes(id))}
}
function calculateQuote(s){
 const {vehicle,packageId,addons}=normalizeSelection(s),k=Object.keys(vehicles).indexOf(vehicle)
 const lines=[packageId,...addons].map(id=>{const [label,p,t]=catalog[id];return {id,label,priceRub:p[k],minutes:t[k]}})
 return {lines,totalRub:lines.reduce((v,l)=>v+l.priceRub,0),totalMinutes:lines.reduce((v,l)=>v+l.minutes,0),catalogVersion:'NOIR-05'}
}
const getMoscowDate=(now=new Date())=>new Date(+now+10800000).toISOString().slice(0,10)
function listDates(now){const d=Date.parse(getMoscowDate(now)+'T00:00Z');return Array.from({length:30},(_,i)=>new Date(d+86400000*(i+1)).toISOString().slice(0,10))}
const day=d=>new Date(d+'T12:00Z').toLocaleDateString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'long',year:'numeric'})
function validateDraft(d,now){return listDates(now).includes(d.preferredDate)&&windows.includes(d.arrivalWindow)}
function formatSummary(d){
 const q=calculateQuote(d.selection)
 return ['NOIR · '+vehicles[d.selection.vehicle],...q.lines.map(l=>l.label+' — '+money(l.priceRub)),'','Сдача автомобиля · '+day(d.preferredDate),d.arrivalWindow+' МСК','Длительность · '+duration(q.totalMinutes),'Предварительно · '+money(q.totalRub),'','Расчёт готов. Это демо, запись не создана'].join('\n')
}
return {catalog,vehicles,windows,money,duration,getMoscowDate,listDates,validateDraft,formatSummary,normalizeSelection,calculateQuote,day}
})()
if(typeof module!=='undefined')module.exports=NOIR
