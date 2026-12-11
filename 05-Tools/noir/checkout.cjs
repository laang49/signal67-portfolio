process.chdir(require('path').join(__dirname));const fs=require('fs'),{chromium}=require('playwright-core'),dir='./'
;fs.mkdirSync("docs",{recursive:true});(async()=>{const b=await chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:1440,height:720}});const src=n=>'data:image/png;base64,'+fs.readFileSync(dir+n+'.png').toString('base64')
const http=require('http'),root='/signal67-portfolio/04-NOIR/'
const server=http.createServer((req,res)=>{const file=req.url.split('?')[0].slice(root.length)||'index.html'
 if(!req.url.startsWith(root)||file.includes('..')||!fs.existsSync(dir+'../../02-Portfolio/04-NOIR/'+file)){res.writeHead(404);res.end();return}
 res.setHeader('content-type',({js:'application/javascript',css:'text/css',html:'text/html; charset=utf-8',webp:'image/webp'})[file.split('.').pop()]||'application/octet-stream');fs.createReadStream(dir+'../../02-Portfolio/04-NOIR/'+file).pipe(res)})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const url='http://127.0.0.1:'+server.address().port+root
p.on('pageerror',e=>console.log(e.message));p.on('console',e=>{if(e.type()==='warning'||e.type()==='error')console.log(e.text().slice(0,170))})
await p.emulateMedia({reducedMotion:'reduce'})
const assert=require('node:assert/strict')
p.setDefaultTimeout(5000)
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error('denied')}}}))
for(const width of [1440,390]){
 await p.setViewportSize({width,height:width===390?844:900})
 await p.goto(url+'?vehicle=crossover&package=bad&price=1&addons=glass,glass,bad')
 const total=async n=>assert.equal((await p.innerText('output strong')).replace(/\D/g,''),String(n))
 await total(25500)
 if(width===390){await p.click('#menu');await p.keyboard.press('Escape');assert(await p.evaluate(()=>document.activeElement.id==='menu'))}
 await p.click('[data-service=wash] summary');await total(25500)
 await p.click('[data-service=wash] a');await total(8500)
 await p.click('#reset');await total(18000)
 await p.check('[value=crossover]');await p.check('[value=glass]');await p.check('[value=wheels]');await total(30000)
 await p.locator('#estimate').screenshot({path:dir+'docs/Estimate-'+width+'.png'})
 await p.click('#request');await p.click('#draft button');assert(await p.innerText('#error'))
 await p.fill('#date',await p.getAttribute('#date','min'));await p.selectOption('#interval',{index:1})
 await p.click('#draft button');await p.click('#copyQuote')
 assert.match(await p.innerText('#status'),/вручную/)
 await p.locator('#booking').screenshot({path:dir+'docs/Receipt-'+width+'.png'})
 await p.keyboard.press('Escape');await total(30000)
 await p.click('[data-v="0"]');await p.locator('.compare input').press('End');assert.equal(await p.inputValue('.compare input'),'100')
 assert(!await p.evaluate(()=>performance.getEntriesByType('resource').some(e=>e.name.endsWith('glb'))))
 await p.click('#open');await p.waitForSelector('.stage.live')
 await p.click('[data-id="3"]');await total(30000);console.log(width,await p.innerText('#angle'))
 await p.click('#open');await p.click('#open');await p.waitForTimeout(300)
 assert.equal(await p.locator('canvas').count(),0)
}
await p.route('**/orbit/*.webp',r=>r.abort())
await p.click('#open');await p.waitForFunction(()=>document.querySelector('#copy').textContent.includes('Обзор недоступен'))
await p.click('[data-id="2"]');assert.equal(await p.getAttribute('.stage img','src'),'D01.webp')
assert.deepEqual(errors,[]);console.log('PASS')
server.close()
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
