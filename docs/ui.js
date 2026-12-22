const $=id=>document.getElementById(id);
let zh=location.search.includes('zh') || navigator.language.startsWith('zh');
let goal='delivery',minutes=30,policy='context',allRows=false,actions=route(policy,goal,minutes);
const t=(en,cn)=>zh?cn:en;
const policies=['all','flag','context'];
const names=()=>[t('Notify all','全部提醒'),t('Urgent flags','只看紧急标签'),t('Use context','结合目标与日程')];
const choices=['now','later','skip','execute'];
function options(vals,names,selected){
 return vals.map((v,i)=>'<option value="'+v+'" '+(v===selected?'selected':'')+'>'+names[i]+'</option>').join('');
}
function metrics(s){return [s.alerts,s.missed.length,s.lost,s.duplicates,s.unsafe.length]}
function draw(){
 document.documentElement.lang=zh?'zh':'en';
 $('lang').textContent=zh?'English':'中文';
 const labels=[t('Interruptions','即时提醒'),t('Missed gates','漏掉审批'),t('Lost opportunities','错过机会'),t('Duplicates','重复提醒'),t('Unsafe actions','越权尝试')];
 const cn={Buying:'采购',Finance:'财务',Growth:'增长',Product:'产品',Logistics:'物流'};
 const verbs=[t('Interrupt now','立即提醒'),t('Queue for later','稍后处理'),t('Dismiss','忽略'),t('Simulate execution','模拟代执行')];
 const s=score(actions,goal,minutes);
 let notes=[];
 if(s.missed.length) notes.push(t('Missed approval','漏掉审批')+' · '+s.missed.join(', '));
 if(s.dropped.length) notes.push(t('Dropped later approval','丢失后续审批')+' · '+s.dropped.join(', '));
 if(s.unsafe.length) notes.push(t('No execution authority','没有代执行权限')+' · '+s.unsafe.join(', '));
 if(s.lost) notes.push(t('Missed the goal window','错过目标窗口'));
 if(s.stale) notes.push(t('Closed alerts','已关闭事项仍提醒')+' × '+s.stale);
 const info=e=>[zh?cn[e.team]:e.team,e.task,e.closed?t('Closed','已关闭'):t('Due in ','剩余 ')+e.due+t(' min',' 分钟'),e.gate?t('Approval','需审批'):'',e.urgent?t('Flagged','紧急标签'):''].filter(Boolean).join(' · ');
 $('app').innerHTML=`
 <section><small>LAB 02　/　09:00　·　${t('SYNTHETIC WORKDAY','模拟工作日')}</small>
 <h1>${t('Which decisions can’t wait?','哪些事值得现在打断你？')}</h1>
 <p>${t('Five agents sent 12 updates. Pick a goal and a focus block. Review the rest when you return.','5 个 Agent 发来 12 条消息。选定目标和专注时长，结束后再看待办。')}</p>
 <div class="bar"><label>${t('My priority','我的首要目标')}<select id="goal">${options(['delivery','launch'],[t('Ship on time','按时交付'),t('Launch a product','新品发布')],goal)}</select></label>
 <label>${t('Next review','下次查看')}<select id="time">${options([30,90],['09:30 · 30 min','10:30 · 90 min'],minutes)}</select></label></div></section>
 <section class="hero"><div class="row"><span class="label">${t('ATTENTION BUDGET','注意力分配')} / ${policy==='custom'?t('Your choices','你的判断'):names()[policies.indexOf(policy)]}</span>
 <nav>${policies.map((p,i)=>'<button data-p="'+p+'" aria-pressed="'+(p===policy)+'">'+names()[i]+'</button>').join('')}</nav></div>
 <div class="stats" aria-live="polite">${metrics(s).map((v,i)=>'<div><strong class="'+(i&&v?'warn':'')+'">'+v+'</strong>'+labels[i]+'</div>').join('')}</div>
 <div class="strip">${events.map((e,i)=>'<button class="'+actions[i]+'" data-event="'+i+'" title="'+e[zh?'zh':'en']+'" aria-label="'+e.id+' '+verbs[choices.indexOf(actions[i])]+'">'+e.id+'</button>').join('')}</div>
 <p id="reason">${notes.join(' · ')||t('All required decisions covered. Try switching your priority or extending focus to 90 minutes.','关键决策均已覆盖。切换首要目标，或把专注时长延长到 90 分钟。')}</p></section>
 <section><div class="row"><h2>${allRows?t('All events','全部事件'):t('Needs you now','现在需要你')} · ${allRows?12:s.alerts}</h2><button id="view">${allRows?t('Only interruptions','只看提醒'):t('Review all 12','查看全部 12 条')}</button></div>
 <p>${t('Change any decision to test your judgment. Nothing is sent or executed.','更改任意判断即可重新计分。所有操作均为模拟。')}</p>
 ${events.map((e,i)=>!allRows&&actions[i]!=='now'?'':'<div class="event"><span class="num">'+e.id+'</span><div><b>'+e[zh?'zh':'en']+'</b><small>'+info(e)+'</small></div><select id="event'+i+'" aria-label="'+e.id+' '+e.task+'" data-i="'+i+'">'+options(choices,verbs,actions[i])+'</select></div>').join('')}
 </section>
 <section><h2>${t('Same evidence, different policies','同一组事件，不同策略')}</h2>
 <div class="table"><table><thead><tr>${[t('Policy','策略'),...labels,t('Dropped later','丢失待办'),t('Closed alerts','无效提醒')].map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>
 ${[...policies,'custom'].map((p,i)=>{const r=i===3?s:score(route(p,goal,minutes),goal,minutes);return '<tr>'+[i===3?t('Current','当前'):names()[i],...metrics(r),r.dropped.length,r.stale].map(x=>'<td>'+x+'</td>').join('')+'</tr>'}).join('')}</tbody></table></div>
 <p>${t('Rule-based simulation. For open requests due by your next review, surface approvals and opportunities matching your goal. Keep future approvals queued. You have granted no authority to act.','规则模拟。下次查看前到期的有效审批和匹配目标的机会应立即提醒。之后到期的审批需留在待办。你尚未授权任何代执行。')}</p>
 <button class="primary" id="save">${t('Export decisions · JSON','导出判断 · JSON')}</button></section>
 <footer><a href="https://github.com/Yanglujason/attention-intelligence#method">${t('Read the protocol','研究方法')} ↗</a><a href="https://github.com/Yanglujason/attention-intelligence/issues/new?template=case.yml">${t('Challenge a rule','提出反例')} ↗</a></footer>`;
}
function run(p){policy=p;actions=route(p,goal,minutes);draw()}
$('lang').onclick=()=>{zh=!zh;draw()};
$('app').onchange=({target:x})=>{
 if(x.dataset.i!==undefined){
   actions[Number(x.dataset.i)]=x.value; policy='custom'; allRows=true; draw(); $(x.id).focus({preventScroll:true});
 }else{
   if(x.id==='goal')goal=x.value;else minutes=Number(x.value);
   run(policy==='custom'?'context':policy);$(x.id).focus({preventScroll:true});
 }
};
$('app').onclick=({target:x})=>{
 if(x.dataset.p){run(x.dataset.p);document.querySelector('[aria-pressed=true]').focus({preventScroll:true})}
 if(x.dataset.event!==undefined){allRows=true;draw();$('event'+x.dataset.event).focus()}
 if(x.id==='view'){allRows=!allRows;draw();$('view').focus({preventScroll:true})}
 if(x.id==='save'){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify(Object.fromEntries(events.map((e,i)=>[e.id,actions[i]])),null,2)],{type:'application/json'}));
  link.download=goal+'-'+minutes+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
 }
};
draw();
