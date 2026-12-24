'use strict';
const items = [
 ['esp-hi','ESP-Hi','桌面陪伴机器人','竞赛','项目负责人','2026.03 — 2026.08','ESP32-S3 · FreeRTOS · PID','让双轮机器人一边接收图像和音频，一边维持平衡。','设计一主两从的通信架构，负责主从通信和运动控制。主控通过 SPI 接收图像，通过 UART 接收音频，用 MPU6050 的测量结果估计俯仰角和零偏，为平衡 PID 提供反馈。','一个字节的长度字段装不下 256 字节。离线复盘时，我把 16 位单声道音频按 254 字节分片，既保留完整采样点，也让长度落在协议范围内。','2026 年以「ESP智宠」获第九届中国高校智能机器人创意大赛全国二等奖。同一平台还获全国大学生嵌入式芯片与系统设计竞赛南部赛区三等奖，均为团队成绩。'],
 ['vitaseeker','VitaSeeker','多模态生命探测与救援机器人','大创','项目主持人','2025.09 — 2026.06','视觉 · 雷达 · 声源定位','遇到遮挡或强噪声，如何判断一次提示是否可信？','组织团队设计多模态感知方案，把视觉、毫米波雷达和麦克风阵列的观测结合起来。方案由 ESP32-S3 汇总观测，感知数据和图像分别走 LTE-M 和 5.8 GHz 链路。','将有效模态数量、融合置信度和时间连续性分别判断。只统计来自不同模态的有效输入，连续三帧满足条件后提示。在合成序列里，等待三帧能滤掉孤立噪点，也会漏掉仅出现两帧的目标。','主持的福建省大创项目于 2026 年 6 月结题。公开回放检验最终判断规则，未复现整套探测模型。'],
 ['dual-arm','双剑合“臂”','复合型家庭机器人','大创','项目主持人','2024.06 — 2025.07','K210 · UART · 舵机控制','让视觉定位、语音指令和机械臂动作在同一台原型机上协同。','负责主控固件和整机联调。K210 输出目标位置，主控经串口接收坐标，用 PWM 驱动双臂舵机。接入离线语音和遥控输入，协调抓取与尾部清洁模块。','整理时补写三点平面标定示例，用已知对应点建立像素到工作平面的映射。三角形外的查询会被拒绝，透视和物体高度仍需另行处理。','省级大创于 2025 年 7 月结题。团队以「智家精灵」获第八届中国高校智能机器人创意大赛全国二等奖。我是相关 DeepRover 软件的共同著作权人。'],
 ['cabinet','智能储物柜','危化品柜监测与管控系统','课程','课程设计','2026.09 — 2026.10','STM32 · ESP32 · Web','把本地风险判断、网页监测和视频传输分给不同节点。','在 STM32 上汇总多类传感器读数，按环境、安防和身份三组进行整数模糊评价。ESP32 提供网页和参数配置，ESP32-CAM 提供视频查看。','C 程序生成遥测行，Python 分别按 1 字节、17 字节和整段读取，对照评分与等级。遇到超长行时丢弃至换行符，避免把半截数据误作有效记录。','课程设计的离线验证覆盖 808 组组合和 10 组跨语言样例。未进行工业安全认证。'],
 ['field','Master Farmer','交错种植田间管理机器人','竞赛','团队项目','','K210 · 底盘 · 机械臂','相邻行种植不同作物，底盘如何与机械臂配合？','团队将视觉识别、底盘移动和机械臂动作分开处理，按作物所在行与位置组织作业。实物图来自模拟田间场景。','可分别记录车体静止和逐行移动时，执行器落点相对目标中心的偏差，用来区分机械臂重复定位和停车误差。该方法是后续复测建议。','2025 年第十届国际大学生智能农业装备创新大赛优秀奖，团队成绩。'],
 ['crawler','穿梭者','仿生搜索机器人','竞赛','团队原型','','STM32 · 仿生足 · DHT11','在狭小空间中，让移动机构和环境采集模块共存。','团队使用仿生足机构与 N20 电机实现移动，机身集成控制板和温湿度采集模块。','复盘时可以对比不同地面上足端打滑情况，同时记录环境数据回传的连续性，分别排查运动与通信问题。','收录团队方案与原型照片。未提供可运行的整机工程。'],
 ['stairs','攀登者','楼梯清洁机器人','竞赛','团队参与成员','','STM32 · 升降机构 · UWB','从平地清扫切换到爬梯时，机身如何维持支撑？','我以成员身份参与团队项目。原型结合超声测距、红外检测、步进升降和无刷吸尘模块。','将爬梯拆成接近台阶、校正姿态、升降、恢复行驶四段。逐段检查距离变化、机身位置和动作次序，是作品集整理时提出的复盘办法。','2025 年中美青年创客大赛总决赛主赛道三等奖，团队成绩。'],
 ['arena','格斗小车','双输入动作时序复盘','竞赛','竞赛代码复盘','','双输入 · 动作时序 · Python','两个传感器同时触发时，小车会向哪边转？','对照两个版本的控制程序，将后退、转向等动作拆为有持续时间的指令段，用经过时间查询左右轮指令。','基础版本在双输入同时触发时先后退 150 ms，再以左轮 −800、右轮 +800 转向 170 ms。对照 149 ms、150 ms 和 320 ms 的输出，检查边界与指令优先级。','轮式自主格斗小车获 2024 年第七届中国高校智能机器人创意大赛选拔赛三等奖。这里只回放两版控制指令，未使用实体电机。']
].map(([id,name,title,type,role,time,tech,summary,work,method,outcome])=>({id,name,title,type,role,time,tech,summary,work,method,outcome,img:'images/'+id+'.webp'}));
const $=s=>document.querySelector(s);
const $$=s=>document.querySelectorAll(s);
const sketch='<div class="sketch" aria-label="小车指令时序示意图"><svg viewBox="0 0 320 154" role="img" aria-label="后退一百五十毫秒，转向一百七十毫秒"><g fill="none" stroke="currentColor"><path stroke-dasharray="3 4" opacity=".4" d="M24 26H296M24 70H296M24 114H296M154 17V132"/><path stroke-width="4" d="M24 70V114H154V36H296V70"/><path stroke="#ffa640" stroke-width="3" d="M24 75V119H154V104H296V75"/></g><g fill="currentColor" font-size="14"><text x="22" y="147">0</text><text x="132" y="147">150 ms</text><text x="249" y="147">320 ms</text></g></svg></div>';
const photo=(x)=>x.id==='arena'?sketch:'<img loading="lazy" src="'+x.img+'" alt="'+x.title+'实物">';
for(const x of items.slice(0,3)){
 const btn=document.createElement('button');
 btn.innerHTML=photo(x);btn.setAttribute('aria-label','展示'+x.name);btn.setAttribute('aria-pressed',x===items[0]);
 btn.onclick=()=>{
  $$('.choices button').forEach(b=>b.setAttribute('aria-pressed',b===btn));
  $('#hero').src=x.img;$('#hero').alt=x.title+'实物';$('#heroName').textContent=x.name;$('#heroDesc').textContent=x.title;
  $('.frame').dataset.open=x.id;$('.frame').setAttribute('aria-label','查看'+x.name+'项目详情');
 };
 $('.choices').append(btn);
}
for(const x of items){
 const card=document.createElement('article');card.dataset.type=x.type;card.dataset.id=x.id;
 card.innerHTML='<div class="visual">'+photo(x)+'</div><div class="bio"><div class="tag">'+x.role+'<span>'+(x.time||({field:'2025',stairs:'2025',arena:'2024'}[x.id]||'竞赛'))+'</span></div><h3><button data-open="'+x.id+'">'+x.name+'</button></h3><b>'+x.title+'</b><p>'+x.summary+'</p><div class="tech">'+x.tech+'<span>详情</span></div></div>';
 $('#cards').append(card);
}
$$('[data-filter]').forEach(btn=>btn.onclick=()=>{
 $$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b===btn));
 $$('article').forEach(card=>card.hidden=btn.dataset.filter!=='全部'&&card.dataset.type!==btn.dataset.filter);
});

const repo='https://github.com/202341052062/robotics-portfolio';
const files={
 'esp-hi':[['姿态估计','kalman_filter.c'],['串口协议','voice.py']],
 vitaseeker:[['提示逻辑','replay.py'],['连续帧实验','compare.py']],
 'dual-arm':[['平面标定','calibration.py']],
 cabinet:[['模糊评价','fuzzy.c'],['流式解析','stream.py']],
 arena:[['动作时序','controller.py']]
};
const linkedLabs={'esp-hi':'voice',vitaseeker:'rescue',cabinet:'cabinet'};
const dialog=$('#details');
const external=(url,label)=>'<a target="_blank" rel="noopener" href="'+url+'">'+label+'</a>';
const projectHash=id=>'#project-'+id;
function chooseLab(id){
 $$('.panel').forEach(p=>p.hidden=p.id!==id);
 $$('[data-lab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lab===id));
}
function showDetail(x){
 const links=[external(repo+'/tree/main/'+x.id,'GitHub 项目说明'),...(files[x.id]||[]).map(([label,file])=>external(repo+'/blob/main/'+x.id+'/'+file,label))];
 if(linkedLabs[x.id])links.push('<a href="#lab" id="try">交互实验</a>');
 const team=['field','stairs','crawler'].includes(x.id);
 $('#detail').innerHTML='<div class="visual">'+photo(x)+'</div><div class="body"><div class="tag">'+x.role+'　'+x.time+'</div><h2 id="dialogtitle">'+x.name+'</h2><b>'+x.title+'</b><div class="deep">'+links.join('')+'</div><h3>'+(team?'团队方案':x.id==='arena'?'程序对照':'我负责的工作')+'</h3><p>'+x.work+'</p><h3>'+(team?'复测思路':'技术复盘')+'</h3><p>'+x.method+'</p><h3>项目成果</h3><p>'+x.outcome+'</p><button id="copy">复制项目链接</button><span role="status" id="copied"></span></div>';
 if($('#try'))$('#try').onclick=()=>chooseLab(linkedLabs[x.id]);
 $('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(location.href);$('#copied').textContent='已复制';}
  catch{$('#copied').textContent=location.href;}
 };
 dialog.showModal();dialog.scrollTop=0;
}
function route(){
 const x=items.find(i=>projectHash(i.id)===location.hash);
 if(x)showDetail(x);
 else if(dialog.open)dialog.close();
}
$$('[data-open]').forEach(btn=>btn.onclick=()=>{
 history.pushState({detail:true},'',projectHash(btn.dataset.open));route();
});
function dismiss(){
 if(history.state?.detail)history.back();
 else{history.replaceState(null,'','#work');dialog.close();$('#work').scrollIntoView();}
}
$('.close').onclick=dismiss;
dialog.onclick=e=>{if(e.target===dialog)dismiss()};
dialog.oncancel=e=>{e.preventDefault();dismiss()};
window.addEventListener('hashchange',route);
$$('[data-lab]').forEach(btn=>btn.onclick=()=>chooseLab(btn.dataset.lab));
route();
const names={noise:'孤立噪点',stable:'稳定目标',aliases:'同源别名',brief:'短时目标',quiet:'静默时段',gap:'断帧目标',return:'再次出现'};
function replay(samples,n){
 const groups={};let last=-1,run=0;
 for(const [t,id,truth,score,raw] of samples){
  if(t<=last)continue;
  if(t-last>150)run=0;
  last=t;
  const valid=new Set(raw.map(x=>({camera:'vision',microphone:'audio'}[x]||x)).filter(x=>['vision','audio','radar'].includes(x)));
  run=score>.75&&score<=1&&valid.size>=2?run+1:0;
  (groups[id]??={truth,values:[],first:t}).values.push({t,alert:run>=n});
 }
 return groups;
}
function show(n){
 const groups=replay(samples,n);let missed=0,fp=0;
 $('#plot').innerHTML='';
 for(const [id,g] of Object.entries(groups)){
  const trigger=g.values.find(v=>v.alert);
  if(!trigger&&g.truth)missed++;
  if(trigger&&!g.truth)fp++;
  const label=trigger?trigger.t+' ms':(g.truth?'漏报':'未触发');
  $('#plot').insertAdjacentHTML('beforeend','<div class="row"><span>'+names[id]+'</span><div>'+g.values.map(v=>'<i class="'+(v.alert?(g.truth?'yes':'false'):'')+'" title="'+v.t+' ms · '+(v.alert?'已提示':'未提示')+'"></i>').join('')+'</div><span>'+label+'</span></div>');
 }
 $('#stats').innerHTML='<strong>'+fp+'</strong> 个事件误报　<strong>'+missed+'</strong> 个事件漏报';
 $('#reason').textContent=({1:'只看一帧，短目标能被捕捉，孤立噪点也会引发误报。',3:'稳定目标在 500 ms 首次提示。两帧短目标和中途断帧的目标都没能触发。',5:'稳定目标要等到 700 ms 才提示。最后再次出现的目标只持续三帧，也被漏掉。'})[n];
 $$('[data-w]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.w===n));
}
const samples=[[0, "noise", false, 0.3, ["vision", "radar"]], [100, "noise", false, 0.9, ["vision", "radar"]], [200, "noise", false, 0.75, ["vision", "radar"]], [300, "stable", true, 0.83, ["vision", "radar"]], [400, "stable", true, 0.83, ["vision", "radar"]], [350, "stable", true, 0.12, ["vision", "radar"]], [500, "stable", true, 0.83, ["vision", "radar"]], [600, "stable", true, 0.83, ["vision", "radar"]], [700, "stable", true, 0.83, ["vision", "radar"]], [800, "aliases", false, 0.97, ["camera", "vision"]], [900, "aliases", false, 0.97, ["microphone", "audio"]], [1000, "brief", true, 0.83, ["vision", "radar"]], [1100, "brief", true, 0.83, ["vision", "radar"]], [1200, "quiet", false, 0.32, ["vision", "radar"]], [1300, "gap", true, 0.83, ["vision", "radar"]], [1400, "gap", true, 0.83, ["vision", "radar"]], [1600, "gap", true, 0.83, ["vision", "radar"]], [1800, "return", true, 0.83, ["vision", "radar"]], [1900, "return", true, 0.83, ["vision", "radar"]], [2000, "return", true, 0.83, ["vision", "radar"]]];
$$('[data-w]').forEach(btn=>btn.onclick=()=>show(+btn.dataset.w));
show(3);

function splitAudio(size){
 const parts=[];
 for(let remaining=size;remaining>0;remaining-=254)parts.push(Math.min(254,remaining));
 $('#byteCount').textContent=size+' 字节 · '+size/2+' 个采样点';
 $('#packets').innerHTML='<strong>'+parts.length+'</strong> 帧　共 '+(size+parts.length*4)+' 字节（含协议开销）<div class="bars">'+parts.map(n=>'<span style="flex:'+n+'">'+n+'</span>').join('')+'</div><p>各帧载荷（字节）</p>';
 $$('[data-size]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.size===size));
}
$('#bytes').oninput=e=>splitAudio(+e.target.value);
$$('[data-size]').forEach(b=>b.onclick=()=>{$('#bytes').value=b.dataset.size;splitAudio(+b.dataset.size)});
splitAudio(1024);
const cases=[[29.6,34],[29.8,35],[33.2,64],[33.3,65]];
function displayRecord(i){
 const [temp,score]=cases[i];
 const level=Number(score>=35)+Number(score>=65);
 $('#level').innerHTML='<strong>'+score+'</strong> 分　'+['正常','预警','险情'][level]+' · 等级 '+level;
 $('#marker').style.left=score+'%';
 $('#wire').textContent='#T,t='+temp+',h=50.0,…,lv='+level+',rs='+score+',sc=1,…';
 $$('[data-case]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.case===i));
}
$$('[data-case]').forEach(b=>b.onclick=()=>displayRecord(+b.dataset.case));
displayRecord(1);

