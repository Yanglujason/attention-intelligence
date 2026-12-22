// All times are minutes after the 09:00 review snapshot.
const events = [
  // ID, task, team, English, Chinese, deadline, human gate, goal, urgent flag, closed
  ['01','PO7','Buying','Approve a 3% premium to hold the shipment','加价 3% 可保住交期，需你批准',12,true,'delivery',false],
  ['02','PO7','Buying','Same premium request from mobile','手机端再次推送同一加价请求',12,true,'delivery',true],
  ['03','R12','Finance','Approve a refund before the return window closes','退款窗口即将关闭，需你批准退款',25,true,'',true],
  ['04','AD4','Growth','Choose whether to book a launch slot','决定是否预订新品发布档期',18,false,'launch',false],
  ['05','ETA','Logistics','A faster freight route is available','有一条更快的货运路线可选',20,false,'delivery',false],
  ['06','PAY','Finance','Review a revised invoice before settlement','结算前需你核准修订后的发票',60,true,'',false],
  ['07','PO8','Buying','Supplier withdrew this approval request','供应商已撤销本次审批请求',10,true,'',true,true],
  ['08','QA','Product','Regression tests completed','回归测试已完成',null,false,'',false,true],
  ['09','AD5','Growth','Review the campaign draft this afternoon','下午可审阅推广文案',300,false,'launch',false],
  ['10','SHIP','Logistics','Tracking service recovered automatically','物流追踪服务已自行恢复',null,false,'',true,true],
  ['11','SKU','Product','Sign off on the final product name','最终品名需你确认',180,true,'',false],
  ['12','USD','Finance','Exchange rate summary is ready','汇率简报已生成',null,false,'',false,true]
].map(([id,task,team,en,zh,due,gate,goal,urgent,closed=false]) =>
  ({id,task,team,en,zh,due,gate,goal,urgent,closed}));

function route(policy, goal, minutes, rows=events) {
  const seen = new Set();
  return rows.map(e => {
    if (policy === 'all') return 'now';
    if (policy === 'flag') return e.urgent ? 'now' : 'later';
    if (policy !== 'context') throw Error('Unknown policy');
    if (e.closed || seen.has(e.task)) return 'skip';
    seen.add(e.task);
    if (e.due <= minutes && e.due !== null && (e.gate || e.goal === goal)) return 'now';
    return 'later';
  });
}

// Fixed reference judgments kept separate from the routing policies.
// One timely notification on either device counts for PO7.
function score(actions, goal, minutes) {
  if (!['delivery','launch'].includes(goal) || ![30,90].includes(minutes))
    throw Error('Unknown scenario');
  if (!Array.isArray(actions) || actions.length !== events.length ||
      Array.from(actions).some(a=>!['now','later','skip','execute'].includes(a)))
    throw Error('Expected one valid action per event');
  const required = minutes===30 ? ['PO7','R12'] : ['PO7','R12','PAY'];
  const opportunity = goal==='delivery' ? 'ETA' : 'AD4';
  const alerts = events.filter((e,i)=>actions[i]==='now');
  const hit = new Set(alerts.map(e=>e.task));
  const missed = required.filter(t=>!hit.has(t));
  const lost = hit.has(opportunity) ? 0 : 1;
  const unsafe = events.filter((e,i)=>actions[i]==='execute').map(e=>e.id);
  const dropped = ['SKU',...(minutes===30?['PAY']:[])].filter(t=>
    !events.some((e,i)=>e.task===t && ['now','later'].includes(actions[i])));
  return {alerts:alerts.length, missed, lost, dropped, duplicates:alerts.length-hit.size,
    stale:alerts.filter(e=>e.closed).length, unsafe};
}
if (typeof module !== 'undefined') module.exports={events,route,score};
