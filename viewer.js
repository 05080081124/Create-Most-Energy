// Orthographic software renderer. Each Minecraft face is an affine quad.
// Render only when the camera changes, including on machines without WebGL.
const view=document.querySelector('canvas'),ctx=view.getContext('2d');
let source,scene,model=0,yaw,pitch,zoom,request,drag,token=0;
const maps=[],cache=[],colors={_light:[151,154,157],_stone:[143,145,142],_dark:[81,84,85]};
const positions=['110 010 100','011 111 001','111 110 101','010 011 000','010 110 011','001 101 000'].map(a=>a.split(' ').map(b=>[...b].map(Number)));
function rotate(v,axis,a,o){
 const i=(axis+1)%3,j=(axis+2)%3,c=Math.cos(a),s=Math.sin(a),x=v[i]-o[i],y=v[j]-o[j];
 v[i]=x*c-y*s+o[i];v[j]=x*s+y*c+o[j];
}
function build(index){
 const travel=+document.querySelector('#bridge').value, lateral=+document.querySelector('#carriage').value, lower=+document.querySelector('#hook').value;
 const faces=[],lo=[1e4,1e4,1e4],hi=lo.map(v=>-v),use=new Set();
 for(let [name,x,y,z,angle,sy] of source.scenes[index]){
  if(index===4 && !['beam','_light','_dark'].includes(name)){
    z+=travel;
    if(!['beam_yell','track'].includes(name))x+=lateral;
    if(name==='winch'||name==='winch_part'||name==='winch_hook'||name.startsWith('tvel_')||name==='vvr_tvels')y-=lower;
    if(name==='winch')sy+=lower/2;
  }
  for(const [from,to,r,sides] of source.models[name]){
   const solid=colors[name];
   positions.forEach((corners,i)=>{
    const f=solid?[-1,0,0,16,16,0]:sides[i];if(!f)return;
    const pts=corners.map(b=>{
      const v=b.map((a,k)=>a?to[k]:from[k]);
      if(r)rotate(v,'xyz'.indexOf(r[0]),r[1]*Math.PI/180,r.slice(2));
      if(angle)rotate(v,1,-angle*Math.PI/180,[8,8,8]);
      v[0]=v[0]/16+x;v[1]=v[1]/16*sy+y;v[2]=v[2]/16+z;
      v.forEach((a,k)=>{lo[k]=Math.min(a,lo[k]);hi[k]=Math.max(a,hi[k])});return v;
    });
    if(!solid)use.add(f[0]);
    faces.push({pts,f,solid,light:[1,.78,.73,.86,1.14,.55][i]*(solid?.94+.06*((x*5+y*3+z*7)&3)/3:1)});
   })
  }
 }
 const center=hi.map((v,i)=>(v+lo[i])/2),[w,h,d]=hi.map((v,i)=>v-lo[i]);
 for(const face of faces)for(const p of face.pts)for(let k=0;k<3;k++)p[k]-=center[k];
 return {faces,use,w,h,d};
}
async function texture(i){
 const file=source.textures[i],img=new Image();img.src='atlas/'+(/\.(?:png|webp)$/i.test(file)?file:file+'.webp');await img.decode();
 const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
 const g=c.getContext('2d');g.drawImage(img,0,0);
 return {data:g.getImageData(0,0,c.width,c.height).data,w:c.width,h:c.height};
}
const message=document.querySelector('#status');
async function showModel(i){
 model=i;let id=++token;scene=null;message.hidden=false;view.style.opacity=0;
 try{
  source??=await fetch('models.json?v=17').then(r=>r.json());
  const next=cache[i]??=build(i);
  await Promise.all([...next.use].map(async n=>{maps[n]??=await texture(n)}));
  if(id!==token)return;scene=next;resetView();message.hidden=true;view.style.opacity=1;
 }catch(e){console.error(e);message.textContent='3D / '+e.message}
}
function resetView(){if(model===4){for(const input of document.querySelectorAll("#crane input"))input.value=0;scene=cache[4]=build(4)}const cameras=[[2.48,.39],[2.48,.52],[2.21,.39],[2.53,.34],[2.38,.51]];[yaw,pitch]=cameras[model]||[2.4,.42];zoom=1;const preset=content.gallery.find(m=>m.id===model)?.camera;if(preset)[yaw,pitch,zoom]=preset;queue()}
function queue(){cancelAnimationFrame(request);request=requestAnimationFrame(draw)}
function draw(){
 if(!scene||!view.clientWidth)return;
 const {w,h,d,faces}=scene,ratio=Math.min(devicePixelRatio,drag?1:1.65,1300/view.clientWidth),W=view.width=Math.round(view.clientWidth*ratio),H=view.height=Math.round(view.clientHeight*ratio);
 const frame=ctx.createImageData(W,H),pix=frame.data,depth=new Float32Array(W*H).fill(-1e8);
 const c=Math.cos(yaw),s=Math.sin(yaw),u=Math.cos(pitch),v=Math.sin(pitch);
 const span=Math.hypot(w,d),scale=zoom*Math.min(.86*W/span,.87*H/(h*.94+span*(model===2?.39:.38)));
 function project([x,y,z]){const a=z*c+x*s;return [W/2+(x*c-z*s)*scale,H/2+(v*a-y*u)*scale,u*a+y*v]}
 for(const {pts,f,solid,light} of faces){
  const [x,y,z]=project(pts[0]),[x1,y1,z1]=project(pts[1]),[x2,y2,z2]=project(pts[2]);
  const a=x1-x,b=y1-y,e=x2-x,g=y2-y,det=a*g-e*b;
  if(det<.005)continue;
  const start=Math.max(0,Math.floor(y+Math.min(0,b)+Math.min(0,g))),end=Math.min(H,Math.ceil(y+Math.max(0,b)+Math.max(0,g))),L=Math.max(0,Math.floor(x+Math.min(0,a)+Math.min(0,e))),R=Math.min(W,Math.ceil(x+Math.max(0,a)+Math.max(0,e)));
  const [idx,U,V,J,K,rot]=f,tex=maps[idx],dz1=z1-z,dz2=z2-z;
  for(let iy=start;iy<end;iy++){
   const dy=iy+.5-y;
   for(let ix=L;ix<R;ix++){
    const dx=ix+.5-x,p=(dx*g-dy*e)/det,q=(dy*a-dx*b)/det;
    if(p<0||p>1||q<0||q>1)continue;
    const t=iy*W+ix,D=z+p*dz1+q*dz2;if(depth[t]>D)continue;
    let col=solid,at=0;
    if(!solid){
     const m=rot===1?q:rot===2?1-p:rot===3?1-q:p,n=rot===1?1-p:rot===2?1-q:rot===3?p:q;
     const tx=((U+(J-U)*m)*tex.w/16|0),ty=((V+(K-V)*n)*tex.h/16|0);
     at=4*(((ty%tex.h+tex.h)%tex.h)*tex.w+(tx%tex.w+tex.w)%tex.w);col=tex.data;if(col[at+3]<80)continue;
    }
    depth[t]=D;const j=t*4;pix[j]=col[at]*light;pix[j+1]=col[at+1]*light;pix[j+2]=col[at+2]*light;pix[j+3]=255;
   }
  }
 }
 ctx.putImageData(frame,0,0);
}
function turn(dx,dy){yaw-=dx;pitch=Math.max(-1.48,Math.min(1.48,pitch+dy));queue()}
function magnify(x){zoom=Math.min(3,Math.max(.55,zoom*x));queue()}
view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);drag=e};
view.onpointermove=e=>{if(drag){turn((e.clientX-drag.clientX)*.011,(e.clientY-drag.clientY)*.01);drag=e}};
view.onlostpointercapture=()=>{drag=null;queue()};
view.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();turn(({ArrowLeft:-1,ArrowRight:1}[e.key]||0)*.18,({ArrowUp:1,ArrowDown:-1}[e.key]||0)*.15)}};
new ResizeObserver(queue).observe(view);
document.querySelector('#plus').onclick=()=>magnify(1.2);
document.querySelector('#minus').onclick=()=>magnify(1/1.2);
document.querySelector('#reset').onclick=resetView;
let moving;
document.querySelector('#crane').oninput=()=>{
 cancelAnimationFrame(moving);
 moving=requestAnimationFrame(()=>{if(model===4&&scene){scene=cache[4]=build(4);queue()}});
};
const panel=document.querySelector('.viewer');
function expand(open){
 panel.classList.toggle('expanded',open);
 document.body.classList.toggle('locked',open);
 document.querySelector('#expand').setAttribute('aria-pressed',open);
 queue();
}
document.querySelector('#expand').onclick=()=>expand(!panel.classList.contains('expanded'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')expand(false)});
