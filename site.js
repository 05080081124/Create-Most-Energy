const $=s=>document.querySelector(s);
const icons={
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
const labels={
 bridge:['Bridge','Мост','Міст'],carriage:['Trolley','Тележка','Візок'],hook:['Lower hook','Опустить крюк','Опустити гак'],expand:['Expand / collapse','Развернуть / свернуть','Розгорнути / згорнути'],
 about:['About','О моде','Про мод'],models:['3D Models','3D-модели','3D-моделі'],patches:['Patch notes','Патчи','Патчі'],road:['Roadmap','Планы','Плани'],
 explore:['Explore models','Смотреть модели','Переглянути моделі'],gallery:['Inside the plant','Оборудование АЭС','Обладнання АЕС'],
 updates:['Development log','Журнал изменений','Журнал змін'],next:["What’s next",'Что дальше','Що далі'],
 repo:['Mod repository','Репозиторий мода','Репозиторій мода'],open:['Open repository','Открыть репозиторий','Відкрити репозиторій'],back:['Back to top ↑','Наверх ↑','Нагору ↑'],
 drag:['Drag to rotate','Потяни, чтобы вращать','Потягни, щоб обертати'],
 plus:['Zoom in','Приблизить','Наблизити'],minus:['Zoom out','Отдалить','Віддалити'],reset:['Reset view','Сбросить вид','Скинути вигляд'],
 ...content
};
const machines=[
 [['VVER reactor','Реактор ВВЭР','Реактор ВВЕР'],['The 5 × 7 × 5 casing surrounds a core with space for nine fuel assemblies. Each assembly is five blocks tall.','В корпусе 5 × 7 × 5 помещается девять топливных сборок высотой по пять блоков.','У корпусі 5 × 7 × 5 вміщується дев’ять паливних збірок заввишки по п’ять блоків.']],
 [['RBMK reactor','Реактор РБМК','Реактор РБМК'],['Watch the roof in game. When steam builds up inside, individual panels lift and drop.','Следи за крышкой в игре. Когда внутри скапливается пар, отдельные плиты поднимаются и опускаются.','Стеж за кришкою в грі. Коли всередині накопичується пара, окремі плити підіймаються й опускаються.']],
 [['Steam turbine','Паровая турбина','Парова турбіна'],['Steam spins the output shaft at up to 256 RPM. Connect it to a Create gearbox to drive your machines.','Пар раскручивает вал до 256 об/мин. Подключи редуктор Create, чтобы передать вращение механизмам.','Пара розкручує вал до 256 об/хв. Під’єднай редуктор Create, щоб передати обертання механізмам.']],
 [['Cooling tower','Градирня','Градирня'],['Air enters through openings at the base. Tilt the tower to see the fan at the top.','Воздух поступает через проёмы у основания. Наклони модель, чтобы увидеть вентилятор наверху.','Повітря надходить крізь отвори в основі. Нахили модель, щоб побачити вентилятор угорі.']],
 [['Fuel crane','Загрузочный кран','Завантажувальний кран'],['Move the bridge and trolley, then lower the fuel assembly.','Перемести мост и тележку, затем опусти сборку.','Перемісти міст і візок, потім опусти збірку.']]
];
const flow=[['raw_uranium','Uranium','Уран','Уран'],['uranium_fuel_rod','Fuel rod','ТВЭЛ','ТВЕЛ'],['thumbs/0','Reactor','Реактор','Реактор'],['thumbs/2','Turbine','Турбина','Турбіна']];
const langs=['en','ru','uk'];let language=0;
try{language=Math.max(0,langs.indexOf(localStorage.cmeLang))}catch{}
const tr=a=>a[language]||a[0];
function el(parent,tag,str){const a=document.createElement(tag);a.textContent=str||'';parent.append(a);return a}
function select(i){
 $('#crane').hidden=i!==4;
 [...$('#tabs').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
 $('#stamp').textContent='0'+(i+1)+' / 05';$('#detail').textContent=tr(machines[i][1]);view.setAttribute('aria-label',tr(machines[i][0])+' · '+tr(labels.drag));
 if(i!==model||!scene)showModel(i);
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
 document.querySelectorAll('[data-i]').forEach(n=>n.textContent=tr(labels[n.dataset.i]));
 for(const k of ['plus','minus','reset','expand']){const b=$('#'+k);b.title=tr(labels[k]);b.setAttribute('aria-label',b.title)}
 const opened=[...document.querySelectorAll('details')].map(d=>d.open);
 for(const id of ['flow','tabs','posts','plans'])$('#'+id).replaceChildren();
 flow.forEach(([src,...words],i)=>{if(i)el($('#flow'),'b','→');const item=el($('#flow'),'div');const img=el(item,'img');img.src=src+'.png';img.alt='';el(item,'span',tr(words))});
 machines.forEach(([name],i)=>{const b=el($('#tabs'),'button');const preview=el(b,'img');preview.alt='';preview.src='thumbs/'+i+'.png';el(b,'span',tr(name));b.onclick=()=>select(i)});
 select(model);
 content.posts.forEach((post,i)=>{const d=el($('#posts'),'details');d.open=opened[i]??i===0;const s=el(d,'summary');el(s,'small','v'+post.version);el(s,'strong',tr(post.title));el(d,'p',tr(post.body))});
 content.plans.forEach(t=>el($('#plans'),'div',tr(t)));
}
$('#lang').onchange=e=>{language=langs.indexOf(e.target.value);try{localStorage.cmeLang=e.target.value}catch{}translate()};
$('#game').textContent=content.game;$('#loader').textContent=content.loader;
document.querySelectorAll('[data-repo]').forEach(a=>{a.href=content.repository;a.target='_blank';a.rel='noopener noreferrer'});
const menu=on=>{$('#nav').classList.toggle('visible',on);$('#burger').setAttribute('aria-expanded',on)};
$('#burger').onclick=()=>menu(!$('#nav').classList.contains('visible'));
document.addEventListener('click',e=>{if(!e.target.closest('#burger'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
translate();
