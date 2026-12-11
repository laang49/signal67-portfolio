const {chromium}=require('playwright-core'),path=require('path'),assert=require('assert'),{pathToFileURL}=require('url')
;(async()=>{const browser=await chromium.launch({channel:'chrome',args:['--disable-webgl']})
try{
const p=await browser.newPage({viewport:{width:360,height:800}})
p.setDefaultTimeout(3000)
const go=async file=>{await p.goto(pathToFileURL(path.resolve('../02-Portfolio/'+file+'index.html')).href);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),file)}
await go('');assert.equal(await p.locator('main a').count(),3)
await go('03-Studio3D/');await p.locator('[data-file=sage]').click();assert(await p.locator('.still').evaluate(x=>getComputedStyle(x).backgroundImage.includes('sage.png')))
await p.keyboard.press('Tab');await p.keyboard.press('Enter');assert(await p.locator('dialog').isVisible());await p.keyboard.press('Escape')
await go('02-BookingBot/');for(const service of [0,1]){await p.locator('#services button').nth(service).click()
for(let i=0;i<6;i++){await p.locator('#dates button').nth(i).click();assert.equal(await p.locator('#slots button:enabled[aria-pressed=true]').count(),1);await p.locator('#confirm').click();assert((await p.locator('#details').innerText()).includes(service?'4 500':'2 000'));await p.keyboard.press('Escape')}}
await go('01-PriceList/');console.log('360px, fallback, keyboard, 12 booking paths OK')
}finally{await browser.close()}})()
