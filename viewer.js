// Public gallery: only pre-rendered, watermarked raster views are delivered.
// Original meshes, UVs and texture atlases are never requested by this viewer.
const view=document.querySelector('canvas'),ctx=view.getContext('2d');
const frames=Object.freeze({20:'gas',21:'ore',22:'dynamo',23:'flywheel',24:'geothermal',25:'solar',26:'hydro',27:'thermo'});
const TILE=448,COLS=4,ANGLES=12;
let scene=null,model=20,yaw=0,pitch=.4,zoom=1,request=0,drag=null,token=0;
const cache=new Map(),message=document.querySelector('#status');
async function showModel(i){
 model=i;const seq=++token;scene=null;message.hidden=false;message.textContent='•••';view.style.opacity=0;
 try {
  const key=frames[i];if(!key)throw Error('Unknown preview');
  if(!cache.has(i)){
   const img=new Image();img.src='previews/'+key+'.webp?v=26';
   const pending=img.decode().then(()=>img).catch(e=>{cache.delete(i);throw e});
   cache.set(i,pending);
  }
  const loaded=await cache.get(i);if(seq!==token)return;
  if(loaded.width!==TILE*COLS||loaded.height!==TILE*6)throw Error('Unexpected preview size');
  scene=loaded;resetView();message.hidden=true;view.style.opacity=1;
 }catch(e){if(seq!==token)return;console.error(e);message.textContent=language===1?'Не удалось загрузить превью':language===2?'Не вдалося завантажити прев’ю':'Unable to load preview'}
}
function resetView(){
 yaw=0;pitch=.4;zoom=1;
 const preset=content.gallery.find(m=>m.id===model)?.camera;
 if(Array.isArray(preset)&&preset.length===3&&preset.every(Number.isFinite)){
  [yaw,pitch,zoom]=preset;pitch=Math.min(.9,Math.max(.15,pitch));zoom=Math.min(1.5,Math.max(.65,zoom));
 }
 queue();
}
function queue(){cancelAnimationFrame(request);request=requestAnimationFrame(draw)}
function draw(){
 if(!scene||!view.clientWidth||!view.clientHeight)return;
 const ratio=Math.min(devicePixelRatio||1,1.5,1300/view.clientWidth);
 const W=view.width=Math.round(view.clientWidth*ratio),H=view.height=Math.round(view.clientHeight*ratio);
 const angle=(Math.round(yaw/(Math.PI*2)*ANGLES)%ANGLES+ANGLES)%ANGLES,level=pitch>.59?1:0,i=level*ANGLES+angle;
 const size=Math.min(W,H)*zoom;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.clearRect(0,0,W,H);ctx.drawImage(scene,i%COLS*TILE,Math.floor(i/COLS)*TILE,TILE,TILE,(W-size)/2,(H-size)/2,size,size);
}
function turn(dx,dy){yaw-=dx;pitch=Math.max(.15,Math.min(.9,pitch+dy));queue()}
function magnify(factor){zoom=Math.min(1.5,Math.max(.65,zoom*factor));queue()}
view.addEventListener('pointerdown',e=>{if(e.button!==0)return;view.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY};});
view.addEventListener('pointermove',e=>{if(drag){turn((e.clientX-drag.x)*.012,(e.clientY-drag.y)*.012);drag={x:e.clientX,y:e.clientY}}});
view.addEventListener('lostpointercapture',()=>{drag=null;queue()});
view.addEventListener('pointercancel',()=>{drag=null});
view.addEventListener('contextmenu',e=>e.preventDefault());
view.addEventListener('keydown',e=>{if(e.key.startsWith('Arrow')){e.preventDefault();turn(({ArrowLeft:-1,ArrowRight:1}[e.key]||0)*Math.PI/6,({ArrowUp:1,ArrowDown:-1}[e.key]||0)*.5)}});
new ResizeObserver(queue).observe(view);
document.querySelector('#plus').onclick=()=>magnify(1.16);
document.querySelector('#minus').onclick=()=>magnify(1/1.16);
document.querySelector('#reset').onclick=resetView;
const panel=document.querySelector('.viewer');
function expand(open){panel.classList.toggle('expanded',open);document.body.classList.toggle('locked',open);document.querySelector('#expand').setAttribute('aria-pressed',String(open));queue();}
document.querySelector('#expand').onclick=()=>expand(!panel.classList.contains('expanded'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')expand(false)});
