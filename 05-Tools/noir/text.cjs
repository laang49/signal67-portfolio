process.chdir(require('path').join(__dirname));const fs=require('fs'),{chromium}=require('playwright-core'),dir='./'
;fs.mkdirSync("docs",{recursive:true});(async()=>{const b=await chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:1440,height:720}});const src=n=>'data:image/png;base64,'+fs.readFileSync(dir+n+'.png').toString('base64')
await p.emulateMedia({reducedMotion:'reduce'})
await p.goto(require('url').pathToFileURL(require('path').resolve(dir,'../../02-Portfolio/04-NOIR/index.html')).href)
await p.evaluate(()=>document.fonts.ready)
await p.addStyleTag({content:'html{font-size:200%!important}'})
for(let width of [360,390,768,1024,1440]){
 await p.setViewportSize({width,height:900})
 console.log(width,await p.evaluate(()=>[document.body.scrollWidth-innerWidth,...[...document.querySelectorAll('section:not(.hero),aside,fieldset,header,.actions')].filter(n=>n.scrollWidth-n.clientWidth>3).map(n=>n.id||n.className||n.tagName)]))
}
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
