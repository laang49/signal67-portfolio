const fs=require('fs'),p='../02-Portfolio/',d=p+'03-Studio3D/'
require('esbuild').buildSync({entryPoints:['model.js'],define:{FORMA_GZ:JSON.stringify(require('zlib').gzipSync(fs.readFileSync('../06-Assets/FORMA-F01.glb'),{level:9}).toString('base64'))},bundle:true,minify:true,outfile:d+'viewer.js',legalComments:'eof'})
fs.copyFileSync('node_modules/three/LICENSE',d+'THREE-LICENSE.txt')
let css=''
for(const weight of [500,700])for(const lang of ['latin','cyrillic']){
const file='manrope-'+lang+'-'+weight+'-normal.woff2'
fs.copyFileSync('node_modules/@fontsource/manrope/files/'+file,p+file)
css+='@font-face{font-family:Manrope;src:url('+file+');font-weight:'+weight+';font-display:swap;unicode-range:'+(lang==='latin'?'U+0000-024F,U+2000-206F,U+20BD,U+2122':'U+0400-052F')+'}\n'
}
fs.writeFileSync(p+'fonts.css',css);fs.copyFileSync('node_modules/@fontsource/manrope/LICENSE',p+'Manrope-LICENSE.txt')

const price=p+'01-PriceList/'
require('esbuild').buildSync({entryPoints:['excel.js'],bundle:true,minify:true,outfile:price+'excel.js',legalComments:'eof'})
fs.writeFileSync(price+'LICENSES.txt',['read-excel-file','fflate','saxen','worker-f'].map(n=>n+'\n'+fs.readFileSync('node_modules/'+n+'/LICENSE','utf8')).join('\n\n'))
