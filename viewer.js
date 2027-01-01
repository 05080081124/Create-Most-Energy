// Interactive raster gallery: lightweight rotation and lossless HD at rest.
// No original geometry or texture data is sent to the browser.
const view=document.querySelector('canvas'),ctx=view.getContext('2d');
const frames=Object.freeze({0:'p',1:'r',20:'gas',21:'ore',22:'dynamo',23:'flywheel',24:'geothermal',25:'solar',26:'hydro',27:'thermo'});
const HD=960,FAST=360,ANGLES=36,VERSION=28,PER_SHEET=4;
let scene=null,model=0,yaw=0,pitch=.4,zoom=1,request=0,drag=null,token=0;
let moving=false,fastImages=[null,null],fastLoading=[null,null],high=null,settleTimer=0,highRequest=0;
let canvasW=0,canvasH=0,lastFrame=null;
const fastCache=new Map(),hdCache=new Map(),message=document.querySelector('#status');
function getImage(cache,key,size,limit){
 if(cache.has(key)){const cached=cache.get(key);cache.delete(key);cache.set(key,cached);return cached}
 const img=new Image();img.src='previews/'+key+'.webp?v='+VERSION;
 const promise=img.decode().then(()=>{if(img.width!==size||img.height!==size)throw Error('Unexpected preview size');return img}).catch(e=>{if(cache.get(key)===promise)cache.delete(key);throw e});
 cache.set(key,promise);while(cache.size>limit)cache.delete(cache.keys().next().value);return promise;
}
const angle=()=>((Math.round(yaw/(Math.PI*2)*ANGLES)%ANGLES)+ANGLES)%ANGLES;
const elevation=()=>pitch>.59?1:0;
function showError(err,seq){
 if(seq!==token)return;
 console.error(err);if(scene)return;
 message.hidden=false;message.textContent=language===1?'Не удалось загрузить превью':language===2?'Не вдалося завантажити прев’ю':'Unable to load preview';
}
function ensureFast(level){
 if(fastImages[level])return Promise.resolve(fastImages[level]);
 if(fastLoading[level])return fastLoading[level];
 const id=model,seq=token;const pending=getImage(fastCache,frames[id]+'-fast-'+level,2160,innerWidth<700?2:4).then(img=>{
  if(seq!==token)return null;
  fastImages[level]=img;scene=img;message.hidden=true;queue();return img;
 }).catch(e=>{showError(e,seq);return null}).finally(()=>{if(seq===token)fastLoading[level]=null});
 fastLoading[level]=pending;return pending;
}
function showModel(i){
 if(!frames[i])return;
 ++token;clearTimeout(settleTimer);++highRequest;model=i;scene=null;high=null;fastImages=[null,null];fastLoading=[null,null];moving=false;drag=null;lastFrame=null;
 message.hidden=false;message.textContent='•••';
 ctx.clearRect(0,0,view.width,view.height);view.style.opacity=1;
 resetView();
}
function resetView(){
 clearTimeout(settleTimer);++highRequest;high=null;moving=false;
 yaw=0;pitch=.4;zoom=1;
 const preset=content.gallery.find(m=>m.id===model)?.camera;
 if(Array.isArray(preset)&&preset.length===3&&preset.every(Number.isFinite)){
  [yaw,pitch,zoom]=preset;pitch=Math.min(.9,Math.max(.15,pitch));zoom=Math.min(1.5,Math.max(.65,zoom));
 }
 const seq=token,level=elevation();
 ensureFast(level).then(img=>{if(img&&seq===token){ensureFast(1-level);if(!drag&&!moving)settle()}});
 queue();
}
function settle(){
 clearTimeout(settleTimer);if(drag)return;moving=false;
 // Settle to the closest lossless HD orientation. At most ten degrees of adjustment.
 const a=angle(),nearest=(Math.round(a/3)*3)%ANGLES;
 yaw=nearest*Math.PI*2/ANGLES;
 const level=elevation(),i=level*12+nearest/3,group=Math.floor(i/PER_SHEET),seq=token,req=++highRequest;
 high=null;queue();
 getImage(hdCache,frames[model]+'-'+group,1920,innerWidth<700?1:2).then(img=>{
  if(seq!==token||req!==highRequest||moving||drag)return;
  high={img,index:i%PER_SHEET,a:nearest,level};scene=img;message.hidden=true;queue();
 }).catch(e=>showError(e,seq));
}
function queue(){if(!request)request=requestAnimationFrame(draw)}
function resize(){
 const ratio=Math.min(devicePixelRatio||1,2,1920/Math.max(1,view.clientWidth));
 const W=Math.round(view.clientWidth*ratio),H=Math.round(view.clientHeight*ratio);
 if(W!==canvasW||H!==canvasH){canvasW=view.width=W;canvasH=view.height=H;lastFrame=null}
 queue();
}
function draw(){
 request=0;if(!canvasW||!canvasH)return;
 const level=elevation(),a=angle();
 let frame=null;
 if(!moving&&high&&high.a===a&&high.level===level)frame={img:high.img,index:high.index,tile:HD,cols:2};
 else if(fastImages[level])frame={img:fastImages[level],index:a,tile:FAST,cols:6};
 else if(fastImages[1-level])frame={img:fastImages[1-level],index:a,tile:FAST,cols:6};
 else if(lastFrame)frame=lastFrame;
 if(!frame)return;
 if(lastFrame&&frame.img===lastFrame.img&&frame.index===lastFrame.index&&lastFrame.zoom===zoom)return;
 lastFrame={...frame,zoom};const size=Math.min(canvasW,canvasH)*zoom;
 ctx.clearRect(0,0,canvasW,canvasH);
 ctx.imageSmoothingEnabled=frame.tile===FAST||size<frame.tile;
 ctx.imageSmoothingQuality=frame.tile===FAST?'medium':'high';
 ctx.drawImage(frame.img,frame.index%frame.cols*frame.tile,Math.floor(frame.index/frame.cols)*frame.tile,frame.tile,frame.tile,(canvasW-size)/2,(canvasH-size)/2,size,size);
}
function turn(dx,dy){
 ++highRequest;moving=true;high=null;yaw-=dx;pitch=Math.max(.15,Math.min(.9,pitch+dy));
 if(!fastImages[elevation()])ensureFast(elevation());queue();
}
function magnify(factor){zoom=Math.min(1.5,Math.max(.65,zoom*factor));queue()}
view.addEventListener('pointerdown',e=>{if(e.button!==0)return;clearTimeout(settleTimer);++highRequest;view.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY};});
view.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag={x:e.clientX,y:e.clientY};if(dx||dy)turn(dx*.009,dy*.012)});
function endDrag(){if(!drag)return;drag=null;settle()}
view.addEventListener('pointerup',endDrag);view.addEventListener('lostpointercapture',endDrag);view.addEventListener('pointercancel',endDrag);
view.addEventListener('contextmenu',e=>e.preventDefault());
view.addEventListener('keydown',e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();turn(({ArrowLeft:-1,ArrowRight:1}[e.key]||0)*Math.PI/6,({ArrowUp:1,ArrowDown:-1}[e.key]||0)*.5);clearTimeout(settleTimer);settleTimer=setTimeout(settle,160)});
new ResizeObserver(resize).observe(view);resize();
document.querySelector('#plus').onclick=()=>magnify(1.16);document.querySelector('#minus').onclick=()=>magnify(1/1.16);document.querySelector('#reset').onclick=resetView;
const panel=document.querySelector('.viewer');function expand(open){panel.classList.toggle('expanded',open);document.body.classList.toggle('locked',open);document.querySelector('#expand').setAttribute('aria-pressed',String(open));resize()}
document.querySelector('#expand').onclick=()=>expand(!panel.classList.contains('expanded'));document.addEventListener('keydown',e=>{if(e.key==='Escape')expand(false)});
