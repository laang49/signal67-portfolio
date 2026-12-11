const {chromium}=require('playwright-core'),path=require('path'),fs=require('fs'),assert=require('assert'),{pathToFileURL}=require('url')
;(async()=>{
let browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--no-first-run']})
try{
fs.mkdirSync('.ui-review',{recursive:true})
for(const width of [1280,390]){
const page=await browser.newPage({viewport:{width,height:width===390?844:840},reducedMotion:width===390?'reduce':'no-preference',hasTouch:width===390})
page.setDefaultTimeout(4500)
page.on('pageerror',e=>console.log('ERROR',e.message))
page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
for(const [id,file] of Object.entries({forma:'03-Studio3D/',booking:'02-BookingBot/',portfolio:'',price:'01-PriceList/'})){
const target=path.resolve('../02-Portfolio/'+file+'index.html')
if(!fs.existsSync(target))continue
await page.goto(pathToFileURL(target).href);if(id==='forma')await page.waitForSelector('[data-model=blender]',{timeout:12000});await page.waitForTimeout(600)
const prefix='.ui-review/'+id+width
await page.screenshot({path:prefix+'.png',fullPage:true})
if(id==='booking'&&width===1280)fs.copyFileSync(prefix+'.png','../02-Portfolio/studio.png');fs.writeFileSync(prefix+'.txt',await page.locator('body').ariaSnapshot())
assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),file+' overflow')
console.log(id,width)
if(id==='forma'){
if(width===1280){
for(let i=0;i<3;i++){await page.locator('.colors button').nth(i).click();await page.waitForTimeout(350)
const data=await page.locator('canvas').evaluate(c=>c.toDataURL());fs.writeFileSync('../02-Portfolio/03-Studio3D/'+['paper','graphite','sage'][i]+'.png',Buffer.from(data.split(',')[1],'base64'))}
}
await page.locator('.spin button').last().click();await page.waitForTimeout(450);await page.locator('.cta').click();await page.keyboard.press('Escape');assert(await page.locator('.cta').evaluate(e=>e===document.activeElement))
}
if(id==='booking'){await page.locator('#dates button').nth(1).click();await page.locator('#slots button:enabled').first().click();await page.locator('#confirm').click();await page.locator('dialog[open]').waitFor();await page.keyboard.press('Escape')}
if(id==='price')assert((await page.locator('#summary').innerText()).includes('5'))
}
await page.close()
}
}finally{await browser.close()}
})()
