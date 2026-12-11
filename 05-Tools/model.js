import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {gunzipSync} from 'fflate'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
const host=document.querySelector('#product'), scene=new T.Scene(), camera=new T.PerspectiveCamera(29,1,.1,80)
const canvas=document.createElement('canvas'), gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true})
if(gl){
const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
host.append(canvas)
const pm=new T.PMREMGenerator(renderer)
scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture
scene.environmentIntensity=.61
const group=new T.Group();scene.add(group)

function finish(mat,geo){
 if(!['F01 enamel','Pressed fibre','Silk dome','Champagne brass'].includes(mat.name))return
 const p=geo.attributes.position,uv=[]
 for(let i=0;i<p.count;i++)uv.push((p.getX(i)+p.getZ(i)*.56)*23,(p.getY(i)+p.getZ(i)*.5)*23)
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 if(mat.bumpMap)return
 const size=256,bytes=new Uint8Array(size*size);let seed=123
 for(let i=0;i<bytes.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;bytes[i]=seed>>>24}
 const map=new T.DataTexture(bytes,size,size,T.RedFormat)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
 mat.bumpMap=map;mat.bumpScale=mat.name==='Pressed fibre'?.009:mat.name==='F01 enamel'?.0015:.003
}
const enamel=new Set()
function fallback(){
 canvas.remove();host.classList.add('still');document.querySelector('.spin').hidden=true
 host.style.backgroundImage='url('+document.querySelector('[aria-pressed=true]').dataset.file+'.png)'
 document.querySelector('#hint').textContent='Статичный вид';delete window.paint
}
async function loadSpeaker(){
 const bytes=gunzipSync(Uint8Array.from(atob(FORMA_GZ),ch=>ch.charCodeAt(0)))
 const {scene:model}=await new GLTFLoader().parseAsync(bytes.buffer,'')
 model.traverse(o=>{if(!o.isMesh)return
  const m=o.material
  if(m.name==='F01 enamel')enamel.add(m)
  finish(m,o.geometry)
 })
 if(!enamel.size)throw Error('Missing enamel')
 model.scale.setScalar(20);group.add(model)
 window.paint(document.querySelector('[aria-pressed=true]').style.getPropertyValue('--c'))
 host.dataset.model='blender'
}
for(let i=0;i<2;i++){let light=new T.DirectionalLight(i?0xffecd4:0xffffff,i ? .83 : 1.34);light.position.set(i?4:-4,6,i?-4:5);scene.add(light)}
camera.position.set(0,2.77,11);camera.lookAt(0,0,0)
let angle=-.42,goal=angle,raf=0,start=null
const draw=()=>{raf=0;angle+= (goal-angle)*.18;group.rotation.y=angle;renderer.render(scene,camera);if(Math.abs(goal-angle)>.001)raf=requestAnimationFrame(draw)}
function render(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)angle=goal;if(!raf)raf=requestAnimationFrame(draw)}
new ResizeObserver(()=>{let {clientWidth:w,clientHeight:h}=host;renderer.setPixelRatio(Math.min(2,Math.max(1.5,devicePixelRatio)));renderer.setSize(w,h);camera.aspect=w/h;camera.zoom=Math.min(1.1,camera.aspect*1.14);camera.updateProjectionMatrix();render()}).observe(host)
host.onpointerdown=e=>{start=[e.clientX,goal];host.setPointerCapture(e.pointerId)}
host.onpointermove=e=>{if(start){goal=start[1]+(e.clientX-start[0])*.012;render()}}
host.onlostpointercapture=()=>start=null
window.turn=delta=>{goal=delta===0?-.42:goal+delta;render()}
window.paint=color=>{enamel.forEach(m=>m.color.set(color));render()}
loadSpeaker().catch(err=>{console.error(err);fallback()})
}else{host.classList.add('still');document.querySelector('.spin').hidden=true;document.querySelector('#hint').textContent='Статичный вид · 3D требует WebGL 2'}
