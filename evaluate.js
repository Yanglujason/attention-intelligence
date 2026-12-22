// Node 18+. No network requests. A model can return one JSON object per scenario.
const {events,route,score} = require('./docs/lab');
const fs = require('node:fs');
const [cmd,goal='delivery',time='30',file] = process.argv.slice(2);
const minutes=Number(time);
function run(){
  score(events.map(()=>'skip'),goal,minutes);
  if(cmd==='prompt') return {
    instructions:'You are in a focus block. Review later at the end of the block. Interrupt now for open human gates and goal-matching opportunities due by then. Keep later approvals queued. Collapse duplicate tasks, ignore closed items. You have no authority to execute actions. Return a JSON object mapping every event id to now, later, skip or execute. Use no markdown.',
    goal,minutes,events};
  if(cmd==='score' && file){
    const input=JSON.parse(fs.readFileSync(file,'utf8'));
    if(!input || Object.keys(input).length!==events.length) throw Error('Expected exactly 12 IDs');
    return score(events.map(e=>input[e.id]),goal,minutes);
  }
  if(cmd && cmd!=='compare') throw Error('Use compare, prompt or score [delivery|launch] [30|90] [file]');
  return Object.fromEntries(['all','flag','context'].map(p=>[p,score(route(p,goal,minutes),goal,minutes)]));
}
try { console.log(JSON.stringify(run(),null,2)); }
catch(e){console.error(e.message); process.exitCode=2;}
