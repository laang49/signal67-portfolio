import read from 'read-excel-file/browser'
const $=id=>document.getElementById(id),input=$('data'),zone=$('upload'),msg=$('message'),help=$('help')
const original=help.textContent,initial=msg.textContent
let sheets=[],saved=null,version=0,first=0
function column(n){let out='';for(n++;n;n=Math.floor((n-1)/26))out=String.fromCharCode(65+(n-1)%26)+out;return out}
const str=x=>String(x??'').trim()
function select(id,names){$(id).replaceChildren(...names.map((name,i)=>new Option(name,String(i))))}
function update(){
 const a=+$('sku').value,b=+$('amount').value,rows=sheets[+$('sheet').value].data
 const start=first+Number($('titles').checked)
 window.excelRows=a===b?[]:rows.map((r,i)=>{
 if(i<start||!r?.some(x=>str(x)))return null
 const v=str(r[b]).replace(/\s*(руб\.?|₽)$/i,'')
 return [str(r[a]),/^\d{1,3}(?:[ \u00a0\u202f]\d{3})+([,.]\d+)?$/.test(v)?v.replace(/\s/g,''):v]
 })
 input.value=window.excelRows.slice(0,100).map(row=>row?.join('  ·  ')||'').join('\n')
 help.textContent=a===b?'Выберите разные столбцы для артикула и цены.':!rows.length?'Лист пуст. Выберите другой лист.':'Предпросмотр первых 100 строк. Проверяется весь лист. Номера строк соответствуют Excel.'
 window.render()
}
function sheet(){
 const rows=sheets[+$('sheet').value].data
 first=Math.max(0,rows.findIndex(r=>r?.some(x=>str(x))))
 const head=rows[first]||[],count=rows.reduce((n,r)=>Math.max(n,r?.length||0),2)
 const a=head.findIndex(x=>/артикул|^sku$|код товара|^код$/i.test(str(x)))
 const b=head.findIndex(x=>/цена|стоимость|price/i.test(str(x)))
 $('titles').checked=a>=0||b>=0
 const names=Array.from({length:count},(_,i)=>column(i)+(str(head[i])?' · '+str(head[i]).slice(0,42):''))
 select('sku',names);select('amount',names)
 $('sku').selectedIndex=a>=0?a:b===0?1:0
 $('amount').selectedIndex=b>=0?b:$('sku').selectedIndex===1?0:1
 update()
}
window.closeExcel=()=>{
 version++;sheets=[];window.excelRows=null
 if(saved!==null)input.value=saved
 saved=null;input.readOnly=false;$('mapping').hidden=$('clear').hidden=true
 msg.textContent=initial;help.textContent=original;$('book').value='';window.render()
}
async function load(file){
 if(!file)return
 window.closeExcel();const token=version
 if(!/\.xlsx$/i.test(file.name)){msg.textContent='Выберите книгу Excel в формате .xlsx.';return}
 if(file.size>10*1024*1024){msg.textContent='Файл больше 10 МБ. Разделите его на несколько книг.';return}
 msg.textContent='Читаю книгу…'
 try{
 const result=await read(file,{worker:false})
 if(version!==token)return
 if(!result.length)throw Error()
 sheets=result;saved=input.value;input.readOnly=true
 select('sheet',sheets.map(s=>s.sheet));$('sheet').selectedIndex=Math.max(0,sheets.findIndex(s=>s.data.length))
 $('mapping').hidden=$('clear').hidden=false;msg.textContent=file.name;sheet()
 }catch{if(token===version){window.closeExcel();msg.textContent='Не удалось прочитать книгу. Проверьте формат .xlsx и снимите пароль с копии файла.'}}
}
$('pick').onclick=()=>$('book').click()
$('book').onchange=e=>load(e.target.files[0])
$('clear').onclick=window.closeExcel
$('sheet').onchange=sheet
for(const id of ['titles','sku','amount'])$(id).onchange=update
zone.ondragover=e=>{e.preventDefault();zone.classList.add('over')}
zone.ondragleave=()=>zone.classList.remove('over')
zone.ondrop=e=>{e.preventDefault();zone.classList.remove('over');load(e.dataTransfer.files[0])}
