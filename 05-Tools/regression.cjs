const {chromium}=require('playwright-core'),{zipSync,strToU8}=require('fflate'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),path=require('path')
const root='http://schemas.openxmlformats.org/',ns=root+'spreadsheetml/2006/main',rel=root+'officeDocument/2006/relationships'
function fixture(){
 const sheet=(rows)=>'<worksheet xmlns="'+ns+'"><sheetData>'+rows.map((r,i)=>'<row r="'+(i+1)+'">'+r.map((v,j)=>'<c r="'+String.fromCharCode(65+j)+(i+1)+'" '+(typeof v==='number'?'t="n"><v>'+v+'</v>':'t="inlineStr"><is><t>'+v+'</t></is>')+'</c>').join('')+'</row>').join('')+'</sheetData></worksheet>'
 const files={'xl/workbook.xml':'<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets><sheet name="Склад" sheetId="1" r:id="rId1"/><sheet name="Другой" sheetId="2" r:id="rId2"/></sheets></workbook>',
 'xl/_rels/workbook.xml.rels':'<Relationships xmlns="'+root+'package/2006/relationships">'+[1,2].map(n=>'<Relationship Id="rId'+n+'" Type="'+rel+'/worksheet" Target="worksheets/sheet'+n+'.xml"/>').join('')+'</Relationships>',
 'xl/worksheets/sheet1.xml':sheet([['Товар','Цена','Артикул'],['Тест',14.2,'0001'],[],['Тест',15,'0001'],['А',-1,'X']]),
 'xl/worksheets/sheet2.xml':sheet([['T','1 200,50 ₽'],['T',1200.5]])}
 return Buffer.from(zipSync(Object.fromEntries(Object.entries(files).map(([k,v])=>[k,strToU8(v)]))))
}
;(async()=>{const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage();page.setDefaultTimeout(3000);page.on('pageerror',console.error)
 const go=name=>page.goto(pathToFileURL(path.resolve('../02-Portfolio/'+name+'/index.html')).href)
 await go('02-BookingBot')
 for(let w of [360,851,971,1024,1280,1440,1600,1895,2560]){
 await page.setViewportSize({width:w,height:947})
 let gap=await page.evaluate(async()=>{await document.fonts.ready;const range=new Range();range.selectNodeContents(document.querySelector('h1').firstChild);return document.querySelector('aside').getBoundingClientRect().left-range.getBoundingClientRect().right})
 if(w>=971)assert(gap>30,w+' gap '+gap)
 if(w===1895)await page.screenshot({path:'.ui-review/kontur1895.png'})
 console.log(w,Math.round(gap))}
 await page.setViewportSize({width:1280,height:840});await go('01-PriceList')
 const upload=buffer=>page.setInputFiles('#book',{name:'пример.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer})
 await upload(fixture());await page.waitForTimeout(300);console.log(await page.innerText('#message'),await page.innerText('#issues'))
 assert.equal(await page.inputValue('#sku'),'2');assert.match(await page.innerText('#issues'),/Стр. 4 · 0001/);assert.match(await page.innerText('#summary'),/Проверить — 3/)
 await page.screenshot({path:'.ui-review/import.png',fullPage:true})
 await page.selectOption('#sheet','1');assert.match(await page.innerText('#issues'),/повтор строки 1/)
 await page.selectOption('#sku','1');assert(await page.isDisabled('#save'));await page.selectOption('#sku','0')
 await page.setViewportSize({width:360,height:800});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await page.click('#clear');assert.match(await page.innerText('#summary'),/Проверить — 5/)
 await upload(Buffer.from('bad'));await page.waitForTimeout(300);assert.match(await page.innerText('#message'),/Не удалось/)
 console.log('Excel OK')
}finally{await browser.close()}})()
