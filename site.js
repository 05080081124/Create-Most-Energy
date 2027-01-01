const $=s=>document.querySelector(s);
const icons={
 discord:'<path fill="currentColor" stroke="none" d="M20 4.7a19 19 0 0 0-4.8-1.5l-.6 1.3a17 17 0 0 0-5.2 0l-.6-1.3A20 20 0 0 0 4 4.7C1.3 8.7.5 13 .9 17.2c1.9 1.5 3.8 2.4 5.8 3l1.2-2a11 11 0 0 1-1.8-.9l.5-.4a14.2 14.2 0 0 0 10.8 0l.5.4a12 12 0 0 1-1.8.9l1.2 2a18 18 0 0 0 5.8-3C23.4 12.6 22.4 8.3 20 4.7Z"/><g stroke="none" fill="#151619"><ellipse cx="8.3" cy="12.1" rx="1.8" ry="2.2"/><ellipse cx="15.7" cy="12.1" rx="1.8" ry="2.2"/></g>',
 expand:'<path d="M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6"/>',
  globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  down:'<path d="m6 9 6 6 6-6"/>',out:'<path d="M5 19 19 5M6 5h13v13"/>',
  log:'<path d="M5 3h10l4 4v14H5zM14 3v5h5M9 12h6M9 16h5"/>',
  cube:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',drag:'<path d="M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4"/>',
  reset:'<path d="M3 4v6h6M3 10a9 9 0 1 1 1 7"/>',
  github:'<path stroke="none" fill="currentColor" d="M12 .7a11.5 11.5 0 0 0-3.64 22.4c.58.1.79-.25.79-.55v-2.14c-3.21.7-3.89-1.35-3.89-1.35-.52-1.34-1.28-1.7-1.28-1.7-1.05-.72.08-.7.08-.7 1.15.08 1.77 1.19 1.77 1.19 1.02 1.76 2.69 1.25 3.35.95.1-.74.4-1.25.73-1.54-2.56-.29-5.26-1.28-5.26-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.51-1.47.11-3.05 0 0 .97-.31 3.17 1.18A11.1 11.1 0 0 1 12 6.2c.98 0 1.97.13 2.89.39 2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.4-5.27 5.69.41.36.78 1.06.78 2.15v3.15c0 .3.21.66.79.55A11.5 11.5 0 0 0 12 .7"/>'
};
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+icons[i.dataset.icon]+'</svg>');
let content,feed=[],archiveOpen=false;
const studio=location.search.includes('studio') && window.parent!==window;
const mirror=location.hostname.endsWith('.chatgpt.site');
const readData=async file=>{
 const url=mirror?'https://05080081124.github.io/Create-Most-Energy/'+file:file;
 try{const r=await fetch(url,{cache:'no-cache'});if(!r.ok)throw Error(r.status);return await r.json()}
 catch(e){if(!mirror)throw e;return (await fetch(file)).json()}
};
const labels={
 edit:['Site editor','Редактор сайта','Редактор сайту'],
 bridge:['Bridge','Мост','Міст'],carriage:['Trolley','Тележка','Візок'],hook:['Lower hook','Опустить крюк','Опустити гак'],expand:['Expand / collapse','Развернуть / свернуть','Розгорнути / згорнути'],
 about:['About','О моде','Про мод'],models:['3D Models','3D-модели','3D-моделі'],patches:['Patch notes','Патчи','Патчі'],road:['Roadmap','Планы','Плани'],
 explore:['Explore models','Смотреть модели','Переглянути моделі'],gallery:['Inside the plant','Оборудование АЭС','Обладнання АЕС'],
 updates:['Development log','Журнал изменений','Журнал змін'],next:["What’s next",'Что дальше','Що далі'],
 repo:['Mod repository','Репозиторий мода','Репозиторій мода'],open:['Open repository','Открыть репозиторий','Відкрити репозиторій'],back:['Back to top ↑','Наверх ↑','Нагору ↑'],
 drag:['Drag to change view','Потяни для смены ракурса','Потягни для зміни ракурсу'],
 previewNote:['24 pre-rendered views · © Create: Most Energy','24 готовых ракурса · © Create: Most Energy','24 готові ракурси · © Create: Most Energy'],
 plus:['Zoom in','Приблизить','Наблизити'],minus:['Zoom out','Отдалить','Віддалити'],reset:['Reset view','Сбросить вид','Скинути вигляд'],
}; 
const visible=()=>content.gallery.filter(m=>!m.hidden);
const picture=src=>{
 if(!/^(?:data:image\/(?:png|jpeg|webp);base64,|(?:thumbs\/(?:\d+|gas|ore|dynamo|flywheel|geothermal|solar|hydro|thermo)|raw_uranium|uranium_fuel_rod)\.png$)/.test(src))return'raw_uranium.png';
 return src.startsWith('thumbs/')?`${src}?v=${content.revision}`:src;
};
const langs=['en','ru','uk'];let language=0;
try{language=Math.max(0,langs.indexOf(localStorage.cmeLang))}catch{}
const tr=a=>a[language]||a.find(v=>v.trim())||"";
function el(parent,tag,str){const a=document.createElement(tag);a.textContent=str||'';parent.append(a);return a}
function select(i){
 const list=visible(),m=list.find(m=>m.id===i)||list[0];i=m.id;
 
 [...$('#tabs').children].forEach((b,j)=>b.setAttribute('aria-pressed',list[j].id===i));
 $('#stamp').textContent=String(list.indexOf(m)+1).padStart(2,'0')+' / '+String(list.length).padStart(2,'0');
 $('#detail').textContent=tr(m.detail);view.setAttribute('aria-label',tr(m.name)+' · '+tr(labels.drag));
 if(i!==model||!scene)showModel(i);
}
function journal(){
 const host=$('#posts'),open=new Set([...host.querySelectorAll('details[open]')].map(d=>d.dataset.key));
 const first=!host.children.length;host.replaceChildren();
 const automatic=(content.journalMode==='manual'?[]:feed).map(p=>{const key=JSON.stringify([p.date,p.title[0]]);return content.journalOverrides?.[key]||p}).filter(p=>!p.hidden);
 const posts=[...content.posts.filter(p=>p.pin),...automatic,...content.posts.filter(p=>!p.pin)];
 const limit=archiveOpen?posts.length:5;
 posts.slice(0,limit).forEach((p,i)=>{
  const d=el(host,'details');d.dataset.key=p.date||p.version;d.dataset.key+='-'+i;d.open=first?i===0:open.has(d.dataset.key);
  const a=el(d,'summary');el(a,'small',p.date||'v'+p.version);el(a,'strong',tr(p.title));el(d,'p',tr(p.body))
 });
 const more=$('#archive');more.hidden=posts.length<=5;
 more.textContent=archiveOpen?tr(['Show fewer','Свернуть журнал','Згорнути журнал']):tr(['All entries','Все записи','Усі записи'])+' ('+posts.length+')';
 more.onclick=()=>{archiveOpen=!archiveOpen;journal();if(!archiveOpen)$('#patches').scrollIntoView()};
}
function renderStory(){
 const expanded=!$('#story').hidden;
 const paragraphs=tr(content.story).trim().split(/\n\s*\n/);
 $('#story').replaceChildren();
 paragraphs.forEach(line=>el($('#story'),'p',line));
 $('#excerpt').textContent=paragraphs.join(' ');
 $('#readText').textContent=tr(expanded?['Show less','Свернуть','Згорнути']:['Read more','Читать дальше','Читати далі']);
 $('#read').setAttribute('aria-expanded',expanded);
 $('#about').classList.toggle('reading',expanded);
}
$('#read').onclick=()=>{
 const story=$('#story');
 story.hidden=!story.hidden;
 renderStory();
 if(story.hidden)$('#about').scrollIntoView({block:'start'});
};
function translate(){
 renderStory();
 document.documentElement.lang=$('#lang').value=langs[language];
 document.querySelectorAll('[data-i]').forEach(n=>n.textContent=tr(content.sectionLabels?.[n.dataset.i]||labels[n.dataset.i]||content[n.dataset.i]));
 for(const k of ['plus','minus','reset','expand']){const b=$('#'+k);b.title=tr(labels[k]);b.setAttribute('aria-label',b.title)}
 for(const id of ['flow','tabs','plans'])$('#'+id).replaceChildren();
 content.flow.forEach(({icon,name},i)=>{if(i)el($('#flow'),'b','→');const item=el($('#flow'),'div');const img=el(item,'img');img.src=picture(icon);img.alt='';el(item,'span',tr(name))});
 $('#tabs').style.setProperty('--count',visible().length);
 visible().forEach(({icon,name,id})=>{const b=el($('#tabs'),'button');const preview=el(b,'img');preview.alt='';preview.src=picture(icon);el(b,'span',tr(name));b.onclick=()=>{select(id);if(studio)parent.postMessage({pick:id},location.origin)}});
 select(model);journal();
 content.plans.forEach(t=>el($('#plans'),'div',tr(t.name)).classList.toggle('done',!!t.done));
 $('#game').textContent=content.game;$('#loader').textContent=content.loader;
}
$('#lang').onchange=e=>{language=langs.indexOf(e.target.value);try{localStorage.cmeLang=e.target.value}catch{}translate()};
document.querySelectorAll('[data-repo]').forEach(a=>{a.href='https://github.com/05080081124/Create-Most-Energy';a.target='_blank';a.rel='noopener noreferrer'});
const menu=on=>{$('#nav').classList.toggle('visible',on);$('#burger').setAttribute('aria-expanded',on)};
$('#burger').onclick=()=>menu(!$('#nav').classList.contains('visible'));
document.addEventListener('click',e=>{if(!e.target.closest('#burger'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
async function start(){
 [content,{entries:feed}]=await Promise.all([readData('site.json'),readData('updates.json').catch(()=>({entries:[]}))]);
 model=visible()[0].id;
 translate();
 if(studio){
  document.body.classList.add('editing');
  window.studioAPI={
    get initial(){return structuredClone(content)},
    update(data,lang){content=data;language=lang;translate()},
    focus(id){document.querySelector(id).scrollIntoView({behavior:'instant',block:'start'})},
    pick:select, reset:resetView, camera:()=>[yaw,pitch,zoom],
    get log(){return feed},
    archive(){archiveOpen=true;journal()}
  };
  for(const [id,key] of [['flow','flow'],['plans','plans'],['models','models'],['patches','posts'],['about','text']]){
   $('#'+id).addEventListener('click',e=>{if(e.target.closest('a,button,canvas,input,summary')||id==='about'&&e.target.closest('#flow'))return;parent.postMessage({key},location.origin)})
  }
  parent.postMessage({ready:true},location.origin)
 }
}
start().catch(e=>{console.error(e);$('#status').textContent='Unable to load site data. Reload the page.'});
