'use strict';
const $=s=>document.querySelector(s),page=$('#page'),fields=$('#fields'),saved='CME-energy-studio-v1';
const sections={plans:'Планы',models:'3D',flow:'Схема',posts:'Журнал',text:'Текст'};
const anchors={plans:'#roadmap',models:'#models',flow:'#flow',posts:'#patches',text:'#about'};
let api,data,original,lang=1,current='plans',historyStack=[],selected=0,lastField,lastEdit=0;
function make(p,t,v){const a=document.createElement(t);a.textContent=v||'';p.append(a);return a}
function btn(p,s,fn,style=''){const b=make(p,'button',s);b.className=style;b.onclick=fn;return b}
function row(p){let d=make(p,'div');d.className='row';return d}
function note(s){$('#state').textContent=s}
function preview(){api.update(data,lang);$('#undo').disabled=!historyStack.length}
function persist(){
 try{localStorage.setItem(saved,JSON.stringify(data));note('Черновик сохранён в браузере')}catch{note('Не удалось сохранить. Скачай файл перед выходом.')}
}
function change(fn,rebuild=true,field=null){
 if(!field||lastField!==field||Date.now()-lastEdit>1200){historyStack.push(JSON.stringify(data));if(historyStack.length>24)historyStack.shift()}
 lastField=field;lastEdit=Date.now();fn();preview();persist();if(rebuild)render();
}
function input(p,title,obj,k,lines=1){
 const a=make(make(p,'label',title),lines===1?'input':'textarea');
 if(lines>1)a.rows=lines;a.value=obj[k]||'';
 a.oninput=()=>change(()=>obj[k]=a.value,false,a);return a
}
function check(p,title,obj,key,reject){
 const lab=make(p,'label'),c=make(lab,'input');c.type='checkbox';c.checked=!!obj[key];lab.append(' '+title);
 c.onchange=()=>{if(reject?.(c.checked)){c.checked=!c.checked;return}change(()=>obj[key]=c.checked)};
}
function read(file){
 return new Promise((res,rej)=>{let reader=new FileReader();reader.onload=()=>res(reader.result);reader.onerror=rej;reader.readAsDataURL(file)})
}
async function imageFile(file){
 if(!file||!['image/png','image/webp','image/jpeg'].includes(file.type)||file.size>4000000)throw Error('Выбери PNG, WebP или JPG до 4 МБ');
 const img=new Image();img.src=await read(file);await img.decode();
 const c=document.createElement('canvas'),k=Math.min(1,160/Math.max(img.width,img.height));c.width=Math.max(1,Math.round(k*img.width));c.height=Math.max(1,Math.round(k*img.height));
 const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/png')
}
function icons(p,item){
 const r=make(p,'div');r.className='picker';
 const picks=[['raw_uranium.png','Уран'],['uranium_fuel_rod.png','ТВЭЛ'],['thumbs/0.png','ВВЭР'],['thumbs/2.png','Турбина'],...data.gallery.map(m=>[m.icon,m.name[1]])];
 picks.forEach(([url,name])=>{
  const b=btn(r,'',()=>change(()=>item.icon=url),item.icon===url?'chosen':'');
  const im=make(b,'img');im.src=url;im.alt=name;b.title=name;
 });
 const file=make(make(p,'label','Своя иконка'),'input');file.type='file';file.accept='image/png,image/webp,image/jpeg';
 file.onchange=async()=>{try{const src=await imageFile(file.files[0]);change(()=>item.icon=src)}catch(e){note(e.message)}}
}
function actions(box,list,i,del=true){
 const top=row(box),item=list[i];
 if(item.icon){let icon=make(top,'img');icon.src=item.icon;icon.alt=''}
 make(top,'b',String(i+1).padStart(2,'0'));
 for(const [dx,title] of [[-1,'↑'],[1,'↓']]){
  let b=btn(top,title,()=>change(()=>list.splice(i+dx,0,...list.splice(i,1))));b.disabled=!list[i+dx];b.title=dx<0?'Выше':'Ниже'
 }
 if(del)btn(top,'Удалить',()=>{if(confirm('Удалить из черновика?'))change(()=>list.splice(i,1))}).disabled=current==='flow'&&list.length===1;
 return top
}
const empty=()=>['','',''];
function render(){
 const y=fields.scrollTop;fields.replaceChildren();
 for(const b of $('#sections').children)b.classList.toggle('active',b.dataset.key===current);
 make(fields,'h2',({models:'Галерея 3D',flow:'Цепочка производства',plans:'Планы разработки',text:'Описание мода',posts:'Журнал изменений'})[current]);
 make(fields,'p','Выбранный язык меняется и в предпросмотре. Если перевод пуст, используется первый заполненный язык.');
 if(current==='text'){
  btn(fields,'Перейти к баннеру',()=>api.focus('#top'));
  input(fields,'Игра',data,'game');input(fields,'Загрузчик',data,'loader');
  for(const [k,n,l] of [['lead','Приветствие',4],['what','Заголовок',2],['intro','Вступление',5],['story','Продолжение',12],['private','Подпись внизу',3]])input(fields,n,data[k],lang,l)
 }else if(current==='models'){
  make(fields,'p','Выбери превью и измени ракурс на странице. Первый видимый объект откроется при загрузке.');
  const list=data.gallery;
  list.forEach((item,i)=>{
   let box=make(fields,'article'),top=actions(box,list,i,false);
   const active=item.id===selected;box.classList.toggle('active',active);
   btn(top,item.name[lang]||item.name[0]||'Выбрать',()=>pick(item.id));
   check(box,'Скрыть в галерее',item,'hidden',on=>{
    if(on&&list.filter(m=>!m.hidden).length<2){note('Оставь хотя бы одну модель');return true}
    if(on&&selected===item.id)selected=list.find(m=>m!==item&&!m.hidden).id;
   });
   if(!active||item.hidden)return;
   input(box,'Название',item.name,lang);input(box,'Описание',item.detail,lang,4);
   let bar=row(box);
   btn(bar,'Запомнить ракурс',()=>{const cam=api.camera();if(cam.every(Number.isFinite)){change(()=>item.camera=cam);note('Ракурс сохранён в черновике')}});
   btn(bar,'Исходный вид',()=>{change(()=>delete item.camera);api.reset()});
   icons(box,item);
  });
 }else{
  const list=data[current];
  if(current==='posts'){
   const mode=make(make(fields,'label','Режим журнала'),'select');
   for(const [v,t] of [['auto','Автоматические + ручные записи'],['manual','Только ручные записи']]){const o=make(mode,'option',t);o.value=v}
   mode.value=data.journalMode||'auto';mode.onchange=()=>change(()=>data.journalMode=mode.value);
   const defaults={patches:['Patch notes','Патчи','Патчі'],updates:['Development log','Журнал изменений','Журнал змін']};
   for(const [k,title] of [['patches','Название раздела / меню'],['updates','Главный заголовок журнала']]){
    const item=data.sectionLabels?.[k]||defaults[k];
    const a=make(make(fields,'label',title),'input');a.value=item[lang];
    a.oninput=()=>change(()=>{data.sectionLabels??={};data.sectionLabels[k]??=structuredClone(defaults[k]);data.sectionLabels[k][lang]=a.value},false,a);
   }
   make(fields,'p','Ручные записи доступны в обоих режимах. Изменения импортированных записей сохраняются отдельно от автоматического журнала.');
  }
  const add=btn(fields,({plans:'+ План',posts:'+ Патч',flow:'+ Шаг'})[current],()=>{
   change(()=>list.unshift(current==='posts'?{version:'',title:empty(),body:empty(),pin:true}:current==='plans'?{name:empty(),done:false}:{name:empty(),icon:'raw_uranium.png'}));fields.scrollTop=0
  },'hot');
  if(current==='flow'&&list.length>=10)add.disabled=true;
  list.forEach((item,i)=>{
   const box=make(fields,'article');actions(box,list,i);
   if(current==='posts'){
    input(box,'Версия без v',item,'version');input(box,'Заголовок',item.title,lang,2);input(box,'Описание',item.body,lang,4);
    check(box,'Закрепить над автоматическими',item,'pin');
   }else{
    input(box,current==='plans'?'Задача':'Подпись',item.name,lang,current==='plans'?3:1);
    if(current==='flow')icons(box,item);else check(box,'Выполнено',item,'done');
   }
  });
  if(current==='posts'){
   make(fields,'h3','Из репозитория');
   for(const p of api.log){
    const key=JSON.stringify([p.date,p.title[0]]), item=data.journalOverrides?.[key]||p;
    const box=make(fields,'article');make(box,'small',p.date);
    const edit=(label,prop,lines)=>{const a=make(make(box,'label',label),lines===1?'input':'textarea');if(lines>1)a.rows=lines;a.value=item[prop][lang]||'';a.oninput=()=>change(()=>{data.journalOverrides??={};data.journalOverrides[key]??=structuredClone(p);data.journalOverrides[key][prop][lang]=a.value},false,a)};
    edit('Заголовок','title',1);edit('Описание','body',4);
    const lab=make(box,'label'),ch=make(lab,'input');ch.type='checkbox';ch.checked=!!item.hidden;lab.append(' Скрыть запись');
    ch.onchange=()=>change(()=>{data.journalOverrides??={};data.journalOverrides[key]??=structuredClone(p);data.journalOverrides[key].hidden=ch.checked});
    btn(box,'Вернуть исходную запись',()=>change(()=>{if(data.journalOverrides)delete data.journalOverrides[key]}));
   }
  }
 }
 fields.scrollTop=y;
}
function pick(id){selected=id;api.pick(id);render();fields.querySelector('.active')?.scrollIntoView({block:'nearest'})}
function go(key){
 current=key;fields.scrollTop=0;render();
 if(key==='models')pick(selected);
 if(key==='posts')api.archive();
 api.focus(anchors[key]);
}
window.addEventListener('message',e=>{
 if(e.source!==page.contentWindow||e.origin!==location.origin||!e.data)return;
 if(e.data.ready){
  api=page.contentWindow.studioAPI;original=api.initial;data=structuredClone(original);
  try{let draft=JSON.parse(localStorage.getItem(saved));if(draft&&draft.revision===original.revision)data=draft}catch{}
  selected=data.gallery.find(m=>!m.hidden).id;
  $('#sections').replaceChildren();
  for(const [key,title] of Object.entries(sections))btn($('#sections'),title,()=>go(key)).dataset.key=key;
  preview();go('plans');note(JSON.stringify(original)===JSON.stringify(data)?'Открыта опубликованная версия':'Восстановлен локальный черновик');$('#publish').disabled=false;
 }else if(api&&Number.isInteger(e.data.pick)){selected=e.data.pick;go('models')}
 else if(api&&Object.hasOwn(sections,e.data.key))go(e.data.key)
});
$('#locale').onchange=e=>{lang=Number(e.target.value);if(api){preview();render()}};
$('#undo').onclick=()=>{if(!historyStack.length)return;data=JSON.parse(historyStack.pop());lastField=null;selected=data.gallery.find(m=>!m.hidden).id;preview();persist();go(current)};
$('#discard').onclick=()=>{if(api&&confirm('Заменить черновик опубликованной версией?')){change(()=>data=structuredClone(original));selected=data.gallery.find(m=>!m.hidden).id;go(current);localStorage.removeItem(saved);note('Черновик сброшен')}};
$('#phone').onclick=e=>e.target.textContent=page.classList.toggle('mobile')?'Компьютер':'Телефон';
page.src='index.html?studio';
function payload(){
 const next=structuredClone(data);
 next.revision++;
 const translations=[next.lead,next.story,next.intro,next.what,next.private,...next.flow.map(x=>x.name),...next.gallery.flatMap(x=>[x.name,x.detail]),...next.posts.flatMap(x=>[x.title,x.body]),...next.plans.map(x=>x.name)];
 if(translations.some(t=>!t.some(v=>v.trim()))||next.posts.some(p=>!p.version.trim()))throw Error('Заполни пустые записи или удали их.');
 if(Object.values(next.sectionLabels||{}).some(t=>!t.some(v=>v.trim()))||Object.values(next.journalOverrides||{}).some(p=>!p.title.some(v=>v.trim())||!p.body.some(v=>v.trim())))throw Error('Заполни заголовок и описание журнала.');
 const value=JSON.stringify(next,null,2)+'\n';
 if(new Blob([value]).size>950000)throw Error('Превышен лимит редактора 950 КБ. Уменьши размер иконок или текстур.');
 return value
}
const pub=$('#pub'),result=$('#result');
$('#direct').hidden=location.origin!=='https://05080081124.github.io'||location.pathname!=='/Create-Most-Energy/editor.html'||window.top!==window;
$('#publish').onclick=()=>{try{payload();result.textContent='';pub.showModal()}catch(e){note(e.message)}};
$('#close').onclick=()=>pub.close();pub.onclose=()=>$('#key').value='';
$('#download').onclick=()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([payload()],{type:'application/json'}));a.download='site.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
};
$('#send').onclick=async()=>{
 if($('#direct').hidden)return;
 const key=$('#key').value.trim();$('#key').value='';
 if(!key.startsWith('github_pat_')){result.textContent='Нужен fine-grained token для публичного репозитория.';return}
 const url='https://api.github.com/repos/05080081124/Create-Most-Energy/contents/site.json';
 const request=async(suffix,options={})=>{
  const res=await fetch(url+suffix,{...options,redirect:'error',cache:'no-store',credentials:'omit',headers:{Authorization:'Bearer '+key,Accept:'application/vnd.github+json','Content-Type':'application/json'}});
  if(!res.ok)throw Error(res.status===409?'Версия изменилась. Сохрани копию и обнови страницу.':'GitHub HTTP '+res.status+'. Проверь доступ к Contents и срок действия ключа.');
  return res.json()
 };
 $('#send').disabled=true;result.textContent='Проверка версии…';
 try{
  const old=await request('?ref=gh-pages');
  const prev=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(old.content),c=>c.charCodeAt(0))));
  if(JSON.stringify(prev)!==JSON.stringify(original))throw Error('На GitHub уже другая версия. Скачай черновик и обнови страницу.');
  let binary='',text=payload();for(const byte of new TextEncoder().encode(text))binary+=String.fromCharCode(byte);
  await request('',{method:'PUT',body:JSON.stringify({message:'Update website from CME editor',content:btoa(binary),sha:old.sha,branch:'gh-pages'})});
  original=JSON.parse(text);data.revision=original.revision;historyStack=[];localStorage.removeItem(saved);preview();note('Отправлено на GitHub');
  result.textContent='Изменения сохранены. GitHub Pages опубликует их после сборки.';
 }catch(e){result.textContent=e.message}finally{$('#send').disabled=false}
};
