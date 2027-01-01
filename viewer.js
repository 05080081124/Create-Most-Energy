// Public gallery serves only lossless pre-rendered views, not game assets.
const view=document.querySelector('canvas'),ctx=view.getContext('2d');
const frames=Object.freeze({0:'p',1:'r',20:'gas',21:'ore',22:'dynamo',23:'flywheel',24:'geothermal',25:'solar',26:'hydro',27:'thermo'});
const TILE=960,COLS=2,ANGLES=12,PER_SHEET=4,VERSION=27;
let scene=null,model=0,yaw=0,pitch=.4,zoom=1,request=0,drag=null,token=0,wanted=-1,displayed=-1,activeModel=-1;
const cache=new Map(),message=document.querySelector('#status');
const limit=()=>innerWidth<700?4:8;
function sheetFor(id,group){
 const name=frames[id];if(!name)return Promise.reject(Error('Unknown preview'));
 const key=name+'-'+group;
 if(cache.has(key)){const item=cache.get(key);cache.delete(key);cache.set(key,item);return item}
 const img=new Image();img.src='previews/'+key+'.webp?v='+VERSION;
 const item=img.decode().then(()=>{if(img.width!==TILE*2||img.height!==TILE*2)throw Error('Unexpected preview size');return img}).catch(e=>{if(cache.get(key)===item)cache.delete(key);throw e});
 cache.set(key,item);
 while(cache.size>limit())cache.delete(cache.keys().next().value);
 return item;
}
function index(){const angle=(Math.round(yaw/(Math.PI*2)*ANGLES)%ANGLES+ANGLES)%ANGLES;return (pitch>.59?1:0)*ANGLES+angle}
function loadFrame(){
 const i=index(),id=model,seq=token;
 if(wanted===i&&activeModel===id){queue();return}
 wanted=i;activeModel=id;
 const group=Math.floor(i/PER_SHEET);
 sheetFor(id,group).then(img=>{
  if(seq!==token||wanted!==i)return;
  scene=img;displayed=i;message.hidden=true;view.style.opacity=1;queue();
  // Warm only adjacent groups of the currently viewed elevation.
  const row=Math.floor(i/12)*3,g=group%3;
  for(const neighbor of [row+(g+1)%3,row+(g+2)%3])sheetFor(id,neighbor).catch(()=>{});
 }).catch(e=>{if(seq!==token||wanted!==i)return;console.error(e);wanted=-1;message.hidden=false;message.textContent=language===1?'Не удалось загрузить превью':language===2?'Не вдалося завантажити прев’ю':'Unable to load preview'});
}
function showModel(i){
 model=i;token++;scene=null;displayed=-1;wanted=-1;activeModel=-1;message.hidden=false;message.textContent='•••';view.style.opacity=0;resetView();
}
function resetView(){
 yaw=0;pitch=.4;zoom=1;
 const preset=content.gallery.find(m=>m.id===model)?.camera;
 if(Array.isArray(preset)&&preset.length===3&&preset.every(Number.isFinite)){
  [yaw,pitch,zoom]=preset;pitch=Math.min(.9,Math.max(.15,pitch));zoom=Math.min(1.5,Math.max(.65,zoom));
 }
 loadFrame();queue();
}
function queue(){cancelAnimationFrame(request);request=requestAnimationFrame(draw)}
function draw(){
 if(!scene||displayed<0||!view.clientWidth||!view.clientHeight)return;
 const ratio=Math.min(devicePixelRatio||1,2,1920/view.clientWidth);
 const W=view.width=Math.round(view.clientWidth*ratio),H=view.height=Math.round(view.clientHeight*ratio);
 const i=displayed%PER_SHEET;
 const size=Math.min(W,H)*zoom;
 // Never blur a preview when enlarging. Downscaling uses high quality filtering.
 ctx.imageSmoothingEnabled=size<TILE;ctx.imageSmoothingQuality='high';
 ctx.clearRect(0,0,W,H);ctx.drawImage(scene,i%COLS*TILE,Math.floor(i/COLS)*TILE,TILE,TILE,(W-size)/2,(H-size)/2,size,size);
}
function turn(dx,dy){yaw-=dx;pitch=Math.max(.15,Math.min(.9,pitch+dy));loadFrame()}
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
