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
const summary=[]
await p.addInitScript(()=>{
 window.stats={lcp:0,cls:0}
 new PerformanceObserver(e=>{for(const x of e.getEntries())stats.lcp=Math.round(x.startTime)}).observe({type:'largest-contentful-paint',buffered:true})
 new PerformanceObserver(e=>{for(const x of e.getEntries())if(!x.hadRecentInput)stats.cls+=x.value}).observe({type:'layout-shift',buffered:true})
})
for(const [width,height] of [[360,800],[390,844],[768,1024],[1024,768],[1440,900],[1895,947],[2560,1440],[720,450],[400,824]]){
 await p.setViewportSize({width,height})
 await p.goto(url);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300)
 const data=await p.evaluate(()=>{
 const box=s=>document.querySelector(s).getBoundingClientRect(),a=box('h1'),b=box('.heroArt')
 const text=document.createRange();text.selectNodeContents(document.querySelector('h1'));const r=text.getBoundingClientRect()
 const gap=innerWidth<=900&&innerHeight>innerWidth?b.top-a.bottom:b.left+.035*b.width-r.right
 const entries=performance.getEntriesByType('resource')
 return {...stats,overflow:document.documentElement.scrollWidth-innerWidth,cta:Math.round(box('.actions').bottom),gap:Math.round(gap),initial:entries.reduce((n,x)=>n+x.encodedBodySize,0)+performance.getEntriesByType('navigation')[0].encodedBodySize,glb:entries.some(e=>/glb|view.min.js/.test(e.name))}
 })
 const record={width,height,...data};summary.push(record);console.log(JSON.stringify(record))
 assert.equal(data.overflow,0);assert(!data.glb)
 if(width===390||width===1440){
  await p.screenshot({path:dir+'docs/Home-'+width+'.png'})
  const start=Date.now();await p.click('#open');await p.waitForSelector('.stage.live')
  record.launch=Date.now()-start;await p.waitForSelector('.stage canvas[data-ready="144"]')
  await p.locator('.stage canvas').press('ArrowRight')
  assert.equal(await p.innerText('#angle'),'003°')
  await p.click('#zoom');assert.equal(await p.innerText('#zoom'),'−')
  await p.click('[data-id="3"]');await p.click('#open')
  for(const id of ['wash','polish','ceramic']){
   const selector='[data-service='+id+']'
   if(!await p.locator(selector).evaluate(el=>el.open))await p.click(selector+' summary')
   await p.click(selector+' a');assert(await p.isChecked('[value='+id+']'))
  }
  await p.click('[data-shot=Rear]');assert.equal(await p.getAttribute('#gtShot','src'),'Rear.webp')
  await p.click('[data-v="0"]');await p.locator('.compare input').press('Home')
  await p.locator('.compare input').press('ArrowRight');assert.equal(await p.inputValue('.compare input'),'1')
 }
}
fs.writeFileSync(dir+'docs/metrics.json',JSON.stringify(summary,null,2))
await p.route('**/orbit/*.webp',async r=>{await new Promise(s=>setTimeout(s,550));await r.fulfill({status:404})})
await p.click('#open');await p.click('#open');await p.waitForTimeout(650)
assert.equal(await p.locator('canvas').count(),0)
await p.click('#open');await p.waitForFunction(()=>document.querySelector('#copy').textContent.includes('Обзор недоступен'))
console.log('PASS slow, cancellation, 404')
server.close()
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
