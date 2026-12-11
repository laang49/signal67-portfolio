const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),{pathToFileURL}=require('url'),path=require('path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1280,height:840}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const go=f=>p.goto(pathToFileURL(path.resolve('../02-Portfolio/'+f+'/index.html')).href)
 const pixels=()=>p.locator('canvas').evaluate(c=>c.toDataURL())
 await go('02-BookingBot')
 await p.waitForTimeout(300)
 const a=await pixels();await p.waitForTimeout(900);assert.notEqual(a,await pixels())
 await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(250)
 const still=await pixels();await p.waitForTimeout(550);assert.equal(still,await pixels())
 console.log('wave animates and honours reduced motion')
 await go('03-Studio3D');await p.waitForSelector('[data-model=blender]');await p.waitForTimeout(450)
 const colors=new Set()
 for(const name of ['Лён','Туман','Эвкалипт']){
 await p.getByRole('button',{name,exact:true}).click();await p.waitForTimeout(380);colors.add(await pixels())
 }
 assert.equal(colors.size,3)
 await p.getByRole('button',{name:'Повернуть вправо'}).click({clickCount:2})
 await p.waitForTimeout(400);assert(!colors.has(await pixels()))
 await p.locator('#product').screenshot({path:'.ui-review/rear.png'})
 await p.locator('#home').click();await p.waitForTimeout(350);assert(colors.has(await pixels()))
 assert.deepEqual(errors,[]);console.log('GLB, three finishes, turn and reset OK')
 }finally{await b.close()}
})()
