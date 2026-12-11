process.chdir(require('path').join(__dirname));const fs=require('fs'),{chromium}=require('playwright-core'),dir='./'
;fs.mkdirSync("docs",{recursive:true});(async()=>{const b=await chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:1440,height:720}});const src=n=>'data:image/png;base64,'+fs.readFileSync(dir+n+'.png').toString('base64')
await p.emulateMedia({reducedMotion:'reduce'})
p.on('pageerror',e=>console.log(e.message))
await p.goto(require('url').pathToFileURL(require('path').resolve(dir,'../../02-Portfolio/04-NOIR/index.html')).href)
await p.evaluate(()=>document.fonts.ready)
for(let [width,height] of [[320,568],[375,667],[390,844],[400,824],[768,1024],[844,390],[1024,768],[1100,680],[1280,720],[1440,900],[1893,909],[1920,1080]]){
 await p.setViewportSize({width,height})
 console.log(width,await p.evaluate(()=>{let r=s=>document.querySelector(s).getBoundingClientRect();return [r('.actions').bottom,r('.bar').bottom,r('.heroArt').left-r('.actions .under').right,document.body.scrollWidth-innerWidth].map(Math.round)}))
 if([390,1440,1893,375,320].includes(width))await p.screenshot({path:dir+'docs/Home-'+width+'.png'})
}
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
