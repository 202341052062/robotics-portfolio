'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const repo='https://github.com/202341052062/';
const detail=$('#details'),viewer=$('#viewer');
const pad=n=>String(n).padStart(2,'0');
const src=(p,i)=>'images/'+p.id+(i?'-'+(i+1):'')+'.webp';
const names={stairs:'攀登者 · 楼梯清洁机器人',field:'Master Farmer · 田间管理机器人',crawler:'穿梭者 · 仿生搜索机器人'};
const summaries=[
 '用两块从机分别采集图像和声音，让主控同时处理交互和双轮平衡。',
 '从柜端接线到 Web 监控，在同一页面查看环境变化、门锁状态和报警来源。',
 '履带底盘搭载视觉、雷达与声音模块，帮助搜救人员在遮挡和噪声中寻找目标。',
 '用语音或遥控发出指令，机械臂根据目标位置夹取物品、辅助清洁。',
 '头、身、尾分段抬升，让清洁机器人从一级台阶移动到下一级。',
 '减速电机通过齿轮带动两侧仿生足，让微型平台贴近地面移动。',
 '识别交错种植的作物，调整机械臂位置，演示果实定位与采摘。'
];
const title=p=>names[p.id]||p.title;
const tags=p=>'<div class="tags" aria-label="项目关键词">'+p.tags.map(t=>'<span>'+t+'</span>').join('')+'</div>';
const turns='<div class="turns"><button data-dir="-1" aria-label="上一张图片">‹</button><button data-dir="1" aria-label="下一张图片">›</button></div>';
const tile='<svg aria-hidden="true" viewBox="0 0 18 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="1" width="16" height="14" rx="2"/><circle cx="6" cy="5" r="1"/><path d="m2 13 4-4 3 2 4-5 4 5"/></svg>';
function swipe(el,cb){
 let start;
 el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 el.addEventListener('touchend',e=>{
  if(!start||el.classList.contains('expanded'))return;
  const x=e.changedTouches[0].clientX-start.clientX,y=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.4){if(e.cancelable)e.preventDefault();cb(x<0?1:-1)}
  start=null;
 },{passive:false});
}
const byId=id=>projects.find(x=>x.id===id);
const indices={};
function showCard(p,i){
 const card=$('[data-card="'+p.id+'"]'),img=card.querySelector('img'),o=card.querySelector('.open');
 i=(i+p.pics.length)%p.pics.length;indices[p.id]=i;
 o.style.setProperty("--photo","url("+src(p,i)+")");img.src=src(p,i);img.alt=title(p)+' · '+p.pics[i][1];
 o.className='open'+(p.pics[i][0]==='C90'?' ui':i||['stairs','cabinet','dual-arm','vitaseeker'].includes(p.id)?' fit':'');
 card.querySelector('.tally span').textContent=pad(i+1)+' / '+pad(p.pics.length);
 o.setAttribute('aria-label','查看'+img.alt);
}
projects.forEach((p,n)=>{
 const card=document.createElement('article');card.dataset.card=p.id;
 card.innerHTML='<div class="preview"><button class="open" data-open="'+p.id+'"><img loading="lazy" alt=""></button><div class="tally">'+tile+'<span aria-live="polite"></span></div>'+turns+'</div>'+
 '<div class="info"><div class="meta">'+p.role+'<i></i>'+p.date+'</div><h3><a data-open="'+p.id+'" href="#project-'+p.id+'">'+title(p)+' <b aria-hidden="true">↗</b></a></h3><p>'+summaries[n]+'</p>'+tags(p)+'</div>';
 (p.repo?$('#cards'):$('#more')).append(card);
 showCard(p,0);
 const change=d=>showCard(p,indices[p.id]+d);
 card.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>change(+b.dataset.dir));
 card.querySelector('.info').onclick=e=>{if(!e.target.closest('a')&&!window.getSelection().toString())openProject(p,indices[p.id])};
 swipe(card.querySelector('.preview'),change);
 card.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();change(e.key==='ArrowRight'?1:-1)}};
});
all('[data-filter]').forEach(b=>b.onclick=()=>{
 const f=b.dataset.filter;
 all('[data-filter]').forEach(t=>t.setAttribute('aria-pressed',t===b));
 let cnt=0;
 projects.forEach(p=>{
  const yes=f==='全部'||f===p.type||(f==='有源码'&&p.repo)||(f==='竞赛'&&p.id==='dual-arm');
  $('[data-card="'+p.id+'"]').hidden=!yes;if(yes)cnt++;
 });
 $('#team').hidden=!$('#more article:not([hidden])');
 $('#cards').hidden=!$('#cards article:not([hidden])');
 $('#count').textContent='显示 '+cnt+' 个项目';
});
all('.views button').forEach(b=>b.onclick=()=>{
 const i=+b.dataset.pose,p=byId('dual-arm');
 all('.views button').forEach(e=>e.setAttribute('aria-pressed',e===b));
 $('.drawing').dataset.pose=i;$('#model img').src=src(p,i);$('#model img').alt=p.pics[i][1];
});
let current,slide=0;
function select(i){
 const p=current;slide=(i+p.pics.length)%p.pics.length;
 const [,name,note]=p.pics[slide],img=$('.screen img');
 img.src=src(p,slide);img.alt=title(p)+' · '+name;
 $('.zoom').setAttribute('aria-label','放大查看'+name);
 $('.screen .tally').textContent=pad(slide+1)+' / '+pad(p.pics.length);
 $('figcaption').innerHTML='<b>'+name+'</b>'+note;
 all('.thumbs button').forEach((b,k)=>b.setAttribute('aria-pressed',k===slide));
 if(viewer.open){
  $('.canvas').classList.remove('expanded');$('#fit').textContent='放大';
  $('#large').src=img.src;$('#large').alt=img.alt;$('#lightName').textContent=img.alt;
  $('#lightCount').textContent=(slide+1)+' / '+p.pics.length;
 }
}
function shift(dir){select(slide+dir)}
function render(p,i=0){
 current=p;
 const k=projects.indexOf(p),url=repo+(p.repo||'robotics-portfolio/tree/main/'+p.id);
 $('#position').textContent='项目 '+pad(k+1)+' / '+pad(projects.length)+'　·　'+p.type;
 $('#content').innerHTML='<figure><div class="screen"><button class="zoom"><img alt=""><span class="magnify" aria-hidden="true">⤢</span></button><div class="tally"></div>'+turns+'</div>'+
 '<div class="thumbs" role="group" aria-label="项目图片">'+p.pics.map((v,j)=>'<button title="'+v[1]+'" aria-label="'+v[1]+'" data-choice="'+j+'"><img src="'+src(p,j)+'" alt=""></button>').join('')+'</div><figcaption aria-live="polite"></figcaption></figure>'+
 '<div class="story"><div class="storyIntro"><div class="meta">'+p.role+'<i></i>'+p.date+'</div><h2 id="projectTitle">'+title(p)+'</h2>'+tags(p)+'</div><h3>项目简介</h3><p>'+p.intro+'</p><h3>工作原理</h3><p>'+p.how+'</p><h3>'+(p.repo?'我的工作':'团队实践')+'</h3><p>'+p.work+'</p><p class="result">'+p.result+'</p><div class="bottom"><a class="primary" href="'+url+'" target="_blank" rel="noopener">'+(p.repo?'查看项目源码':'查看图文记录')+' ↗</a><button data-next>下个项目 →</button></div></div>';
 all('.screen [data-dir]').forEach(b=>b.onclick=()=>shift(+b.dataset.dir));
 all('[data-choice]').forEach(b=>b.onclick=()=>select(+b.dataset.choice));
 $('.zoom').onclick=()=>{viewer.showModal();select(slide)};
 $('[data-next]').onclick=()=>skip(1);
 swipe($('.screen'),shift);
 select(i);
 if(!detail.open)detail.showModal();
 detail.scrollTop=0;
}
function openProject(p,i){
 history.pushState({portfolio:true},'','#project-'+p.id);render(p,i);
}
function skip(d){
 const p=projects[(projects.indexOf(current)+d+projects.length)%projects.length];
 history.replaceState(history.state,'','#project-'+p.id);render(p);$('#close').focus({preventScroll:true});
}
function closeProject(){
 detail.close();
 if(history.state?.portfolio)history.back();
 else history.replaceState(null,'',location.pathname+location.search);
}
function route(){
 const p=byId(location.hash.replace(/^#project-/,''));
 if(viewer.open)viewer.close();
 if(p){if(!detail.open||current!==p)render(p)}
 else if(detail.open)detail.close();
}
all('[data-open]').forEach(el=>el.onclick=e=>{
 if(e.ctrlKey||e.metaKey)return;
 e.preventDefault();const p=byId(el.dataset.open);
 openProject(p,el.closest('.blueprint')?+$('.drawing').dataset.pose:indices[p.id]);
});
all('[data-skip]').forEach(b=>b.onclick=()=>skip(+b.dataset.skip));
all('[data-shift]').forEach(b=>b.onclick=()=>shift(+b.dataset.shift));
$('#close').onclick=closeProject;
detail.addEventListener('cancel',e=>{e.preventDefault();closeProject()});
detail.addEventListener('click',e=>{if(e.target===detail){const r=detail.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeProject()}});
$('#dismiss').onclick=()=>viewer.close();
$('#fit').onclick=$('#large').onclick=()=>{
 const c=$('.canvas'),b=c.classList.toggle('expanded');$('#fit').textContent=b?'还原':'放大';
 c.scrollLeft=(c.scrollWidth-c.clientWidth)/2;c.scrollTop=(c.scrollHeight-c.clientHeight)/2;
};
swipe($('.canvas'),shift);
document.addEventListener('keydown',e=>{
 if(!detail.open||!['ArrowLeft','ArrowRight'].includes(e.key)||viewer.open&&$('.canvas').classList.contains('expanded'))return;
 e.preventDefault();shift(e.key==='ArrowLeft'?-1:1);
});
window.addEventListener('popstate',route);window.addEventListener('hashchange',route);
if(location.hash==='#lab'){history.replaceState(null,'','#work');$('#work').scrollIntoView()}
route();
function markSection(){
 const section=['work','honors','about'].filter(n=>$('#'+n).getBoundingClientRect().top<innerHeight*.36).pop();
 all('nav a').forEach(a=>{if(a.hash==='#'+section)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
window.addEventListener('scroll',markSection,{passive:true});markSection();
