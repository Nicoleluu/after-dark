import {activeEvent,hasRainShelter} from './events.js';
import {VENDORS,clone,STREET_LENGTH,footprint,ACTIVITY_GROUPS} from './data.js';
export const W=STREET_LENGTH,H=12;
export function rng(seed){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
export function makeGrid(c){const g=new Uint8Array(W*H);for(let z=0;z<H;z++)for(let x=0;x<W;x++)if(c.stalls.some(s=>x+.5>s.x&&x+.5<s.x+footprint(s).w&&z+.5>s.z&&z+.5<s.z+footprint(s).d))g[z*W+x]=1;return g;}
export function cell(x,z){return Math.max(0,Math.min(11,Math.floor(z)))*W+Math.max(0,Math.min(W-1,Math.floor(x)));}
export function point(n){return {x:n%W+.5,z:Math.floor(n/W)+.5};}
export function pathfind(grid,start,end,known=null){
 if(start===end)return []; const prev=new Int16Array(W*H);prev.fill(-2);prev[start]=-1;const q=new Int16Array(W*H);let h=0,t=0;q[t++]=start;
 while(h<t){const n=q[h++];for(const m of [n-1,n+1,n-W,n+W]){if(m<0||m>=W*H||Math.abs(m%W-n%W)>1||grid[m]||prev[m]!==-2||(known&&!known[m]))continue;prev[m]=n;if(m===end){let p=[],k=m;while(k!==start){p.push(k);k=prev[k];}return p.reverse();}q[t++]=m;}}
 return null;
}
export function euclidean(a,b){return Math.hypot(a.x-b.x,a.z-b.z);}
export class Simulation{
 constructor(config){this.config=clone(config);this.grid=makeGrid(config);this.random=rng(config.seed);this.time=0;this.agents=[];this.waits=[];this.deliveries=[];this.blocked=0;this.walking=0;this.queues=config.stalls.map(()=>[]);this.visits=new Uint32Array(W*H);this.finished=0;this.active=config.stalls.map(()=>[]);this.records=[];this.triggeredEvents=new Set();this.eventLog=[];this.visitorTotal=config.crowd;this.queueStats=config.stalls.map(()=>({seconds:0,peak:0,fullSeconds:0}));
 const kinds=['savory','sweet','drink','play','shopping','services'],mix=config.mix||{food:3,play:1,shopping:1,services:1};
 const pick=exclude=>{const options=kinds.filter(k=>k!==exclude),weights=options.map(k=>kinds.indexOf(k)<3?mix.food/3:mix[k]),total=weights.reduce((n,w)=>n+w,0);let n=this.random()*total;return options.find((k,i)=>(n-=weights[i])<0)||options[0];};
 for(let i=0;i<config.crowd;i++){const first=pick();this.addAgent(i,'visitor',[first,pick(first)],i*.35);}
 for(let i=0;i<3;i++)this.addAgent(config.crowd+i,'supplier',config.stalls.filter((_,j)=>j%3===i).map(s=>s.id),i*2);
 }
 // Live position edits preserve the cohort, queues, active visits and clock.
 // The separate finite evaluator still starts from the standard seeded cohort.
 relayout(config){
 this.config=clone(config);this.grid=makeGrid(config);this.queueSignature=null;
 for(const a of this.agents){
  a.path=[];a.nextPlan=0;a.known.fill(0);a.exploreVisits.fill(0);a.memory=[];a.observations={};a.landmarks=[];a.discoveries={};a.decisions=[];a.knowledgeSince=this.time;
  if(a.target!==null&&['using','seated'].includes(a.phase)){Object.assign(a,this.activityPoint({...this.config.stalls[a.target],capacity:Math.max(this.config.stalls[a.target].capacity,a.slot+1)},a.slot));continue;}
  if(a.target!==null&&a.phase==='unloading'){Object.assign(a,this.servicePoint(this.config.stalls[a.target]));continue;}
  if(a.phase==='queued')continue;
  if(this.grid[cell(a.x,a.z)]){let closest=null,distance=Infinity;for(let n=0;n<this.grid.length;n++){if(this.grid[n])continue;const p=point(n),d=euclidean(a,p);if(d<distance){distance=d;closest=p;}}if(closest)Object.assign(a,closest);}
  if(!a.done){a.target=null;a.phase='exploring';}
 }
 this.placeQueues();
 }
 addAgent(id,type,goals,spawn){const gamePreference=['basketball','balloons','goldfish','pinball'][Math.floor(rng(this.config.seed+id*7919+137)()*4)];const left=id%2===0;const entry=[.5,30.5,60.5,90.5,120.5,W-.5][id%6];this.agents.push({id,type,gamePreference,x:entry,z:type==='supplier'?6.5:4.5+(id%3),spawn,goals:[...goals],initialGoals:[...goals],completedTasks:[],known:new Uint8Array(W*H),exploreVisits:new Uint16Array(W*H),memory:[],observations:{},landmarks:[],discoveries:{},decisions:[],knowledgeSince:spawn,path:[],target:null,phase:'exploring',nextPlan:0,wait:0,delay:0,started:spawn,taskStart:spawn,heading:left?1:-1,done:false,scanCount:0,replans:0});}
 visible(a,b){const d=euclidean(a,b),n=Math.ceil(d*3);for(let i=1;i<n;i++){const t=i/n;const sample=cell(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t);if(sample!==cell(b.x,b.z)&&this.grid[sample])return false;}return true;}
 scan(a){a.scanCount++;for(let z=Math.max(0,Math.floor(a.z-6));z<Math.min(12,a.z+7);z++)for(let x=Math.max(0,Math.floor(a.x-6));x<Math.min(W,a.x+7);x++){let p={x:x+.5,z:z+.5};if(euclidean(a,p)<=6&&this.visible(a,p))a.known[cell(p.x,p.z)]=1;}
 a.known[cell(a.x,a.z)]=1;
 for(const s of this.config.stalls){const p=this.servicePoint(s);if(euclidean(a,p)<6&&this.visible(a,p)){a.observations[s.id]={queue:this.queues[s.id].filter(id=>{const b=this.agents[id];return b&&euclidean(a,b)<=6&&this.visible(a,b);}).length,at:this.time};if(!a.memory.includes(s.id)){a.memory.push(s.id);a.discoveries[s.id]=this.time;a.known[cell(p.x,p.z)]=1;a.landmarks.push(VENDORS[s.id].name);}}}
 const zone=Math.floor(a.x/20),landmark='Street district '+(zone+1);if(!a.landmarks.includes(landmark))a.landmarks.push(landmark);
 }
 servicePoint(s){const {w,d}=footprint(s);return {x:s.x+w/2,z:s.fixed?.5:s.z<6?s.z+d+.6:s.z-.6};}
 activityPoint(s,slot){const {w,d}=footprint(s),v=VENDORS[s.id];if(v.group==='play')return {x:s.x+w*((slot+.5)/(s.capacity||1)),z:s.z<6?s.z+d+.35:s.z-.35};if(s.seats)return {x:s.x+4.3+(slot%2)*1.45,z:s.z+.7+Math.floor(slot/2)*1.7};return {x:s.x+w*((slot+.5)/(s.capacity||1)),z:s.fixed?.5:s.z<6?s.z+d-.4:s.z+.4};}
 complete(a,s){const exit=this.servicePoint(s);a.x=exit.x;a.z=exit.z;const category=VENDORS[s.id].category;a.completedTasks.push({goal:category,stall:s.id,elapsed:this.time-a.taskStart,at:this.time});this.records.push({stall:s.id,category,group:VENDORS[s.id].group,wait:a.serviceStarted-a.queuedAt,elapsed:this.time-a.taskStart});a.goals.splice(a.goals.indexOf(category),1);a.taskStart=this.time;a.phase='exploring';a.target=null;a.nextPlan=0;a.path=[];if(!a.goals.length){a.done=true;a.phase='complete';a.completedAt=this.time;this.finished++;}}
 visitorCost(a,s){const base=euclidean(a,this.servicePoint(s))+(a.observations[s.id]?.queue||0)*2,e=activeEvent(this.config.events,this.time);return a.type==='visitor'&&((e?.type==='viral'&&e.stallId===s.id)||(e?.type==='rain'&&hasRainShelter(s)))?base/e.multiplier:base;}
 processEvents(){for(const e of this.config.events||[]){if(e.at>this.time||this.triggeredEvents.has(e.id))continue;this.triggeredEvents.add(e.id);this.eventLog.push({...e});if(e.type!=='tour')continue;
 const random=rng(e.seed),kinds=['savory','sweet','drink','play','shopping','services'],mix=this.config.mix||{food:3,play:1,shopping:1,services:1};
 const pick=exclude=>{const options=kinds.filter(k=>k!==exclude),weights=options.map(k=>kinds.indexOf(k)<3?mix.food/3:mix[k]);let n=random()*weights.reduce((a,b)=>a+b,0);return options.find((k,i)=>(n-=weights[i])<0)||options[0];};
 for(let i=0;i<e.count;i++){const first=pick(),id=this.agents.length;this.addAgent(id,'visitor',[first,pick(first)],e.at+i*1.5);const a=this.agents.at(-1);a.x=e.entry==='west'?.5:W-.5;a.z=4.5+i%3;a.heading=e.entry==='west'?1:-1;a.tour=true;a.eventId=e.id;}this.visitorTotal+=e.count;
 }}
 choose(a){
 let candidates=this.config.stalls.filter(s=>a.memory.includes(s.id)&&(a.type==='supplier'?a.goals.includes(s.id):a.goals.includes(VENDORS[s.id].category)&&(VENDORS[s.id].group!=='play'||VENDORS[s.id].kind===a.gamePreference)));
 candidates.sort((s,t)=>this.visitorCost(a,s)-this.visitorCost(a,t));
 for(const s of candidates){const sp=this.servicePoint(s),center=cell(sp.x,sp.z);for(const n of [center,center-1,center+1,center-W,center+W]){if(n<0||n>=W*H||this.grid[n]||!a.known[n]||euclidean(point(n),sp)>=1.1)continue;const p=pathfind(this.grid,cell(a.x,a.z),n,a.known);if(p!==null){if(a.target!==s.id){a.decisions.push({at:this.time,stall:s.id,discoveredAt:a.discoveries[s.id]??this.time,observedAt:a.observations[s.id]?.at??null,queue:a.observations[s.id]?.queue??0,candidates:candidates.length,cost:this.visitorCost(a,s)});if(a.decisions.length>6)a.decisions.shift();}a.target=s.id;a.path=p;a.phase='heading';return;}}}
 if(a.phase==='exploring'&&a.path.length)return;
 a.target=null;a.phase='exploring';
 // Plan only within the observed reachable component, including observed walls.
 const start=cell(a.x,a.z),prev=new Int16Array(W*H),distance=new Int16Array(W*H),q=[start];prev.fill(-2);prev[start]=-1;
 for(let h=0;h<q.length;h++){const n=q[h];for(const m of [n-1,n+1,n-W,n+W]){if(m<0||m>=W*H||Math.abs(m%W-n%W)>1||prev[m]!==-2||!a.known[m]||this.grid[m])continue;prev[m]=n;distance[m]=distance[n]+1;q.push(m);}}
 let best=null,score=-Infinity;
 for(const n of q){if(n===start)continue;const p=point(n);let unknown=0;for(const m of [n-1,n+1,n-W,n+W])if(m>=0&&m<W*H&&Math.abs(m%W-n%W)<=1&&!a.known[m])unknown++;
 if(!unknown)continue;let sc=unknown*3-distance[n]*.16-a.exploreVisits[n]*6+(p.x-a.x)*a.heading*.025;
 for(const s of this.config.stalls){if(a.memory.includes(s.id)||!s.aroma)continue;const sp=this.servicePoint(s);if(euclidean(a,sp)<s.aroma)sc+=Math.max(0,8-euclidean(p,sp));}
 if(sc>score){score=sc;best=n;}}
 if(best!==null){a.exploreVisits[best]++;const path=[];for(let n=best;n!==start;n=prev[n])path.push(n);a.path=path.reverse();}
 else {a.path=[];a.phase='searching';}

 }
 step(dt=.5){this.time+=dt;this.processEvents();
 // A visit occupies a real activity/seat slot; queued visitors wait outside it.
 for(const s of this.config.stalls){const q=this.queues[s.id],active=this.active[s.id],v=VENDORS[s.id];
  for(let i=active.length-1;i>=0;i--){const a=this.agents[active[i]];a.serviceRemaining-=dt*this.config.service*s.service;if(a.serviceRemaining<=0){active.splice(i,1);this.complete(a,s);}}
  while(q.length&&active.length<(s.capacity||1)){const a=this.agents[q.shift()];a.serviceStarted=this.time;this.waits.push(this.time-a.queuedAt);a.phase=s.seats?'seated':'using';let slot=0;while(active.some(id=>this.agents[id].slot===slot))slot++;a.slot=slot;a.serviceRemaining=v.duration;active.push(a.id);const p=this.activityPoint(s,slot);a.x=p.x;a.z=p.z;}
 }
 for(const s of this.config.stalls){const q=this.queues[s.id].length,stat=this.queueStats[s.id];stat.seconds+=q*dt;stat.peak=Math.max(stat.peak,q);if(this.active[s.id].length>=s.capacity)stat.fullSeconds+=dt;}
 this.placeQueues();
 for(const a of this.agents){if(a.done||this.time<a.spawn)continue;this.visits[cell(a.x,a.z)]++;
 if(a.phase==='using'||a.phase==='seated')continue;
 if(a.phase==='queued')continue;
 if(a.phase==='unloading'){a.wait-=dt;if(a.wait<=0){a.completedTasks.push({goal:a.target,stall:a.target,elapsed:this.time-a.taskStart,at:this.time});this.deliveries.push(this.time-a.taskStart);a.goals.splice(a.goals.indexOf(a.target),1);a.taskStart=this.time;a.target=null;a.nextPlan=0;a.phase='exploring';if(!a.goals.length){a.done=true;a.phase='complete';a.completedAt=this.time;}}continue;}
 if(this.time>=a.nextPlan){this.scan(a);this.choose(a);a.nextPlan=this.time+4;a.replans++;}
 if(a.target!==null&&euclidean(a,this.servicePoint(this.config.stalls[a.target]))<1.1){if(a.type==='supplier'){a.phase='unloading';a.wait=8;}else{a.phase='queued';a.queuedAt=this.time;a.serviceRemaining=VENDORS[a.target].duration;this.queues[a.target].push(a.id);}a.path=[];continue;}
 if(a.path.length){const p=point(a.path[0]),d=euclidean(a,p);let density=0;for(const b of this.agents)if(b!==a&&!b.done&&this.time>=b.spawn&&euclidean(a,b)<1.3)density++;
 const laneBonus=a.type==='supplier'&&a.z>=6&&a.z<=7?1.2:1;
 const speed=(a.type==='supplier'?.8:1.15)*laneBonus/(1+density*.28);this.walking++;if(density>2)this.blocked++;
 // Local occupancy avoidance, then a short yielding delay before progressing.
 const step=Math.min(d,speed*dt),nx=a.x+(p.x-a.x)/(d||1)*step,nz=a.z+(p.z-a.z)/(d||1)*step;
 const occupied=this.agents.some(b=>b!==a&&!b.done&&!['using','seated'].includes(b.phase)&&this.time>=b.spawn&&Math.hypot(nx-b.x,nz-b.z)<(a.type==='supplier'?.48:.32)&&b.id<a.id);
 if(occupied&&a.delay<2){a.delay+=dt;continue;}a.delay=0;a.x=nx;a.z=nz;if(d<=step+.01)a.path.shift();
 }else a.nextPlan=0;
 }
 }
 queuePositions(s,count,reserved=new Set()){
 const face=this.servicePoint(s),direction=s.queueStyle==='west'?-1:1,inward=s.fixed||s.z<6?1:-1,used=new Set(reserved),positions=[];
 for(let i=0;i<count;i++){
 const folded=s.queueStyle==='folded',row=folded?Math.floor(i/4):0,col=folded?(row%2?3-i%4:i%4):i;
 const desired={x:face.x+direction*(col+1),z:face.z+inward*row};let best=-1,score=Infinity;
 for(let n=0;n<this.grid.length;n++){if(this.grid[n]||used.has(n))continue;const p=point(n),cost=Math.abs(p.x-desired.x)+Math.abs(p.z-desired.z)*2+euclidean(p,face)*.04;if(cost<score){best=n;score=cost;}}
 if(best<0)break;used.add(best);reserved.add(best);positions.push(point(best));
 }return positions;
 }
 placeQueues(){const signature=this.queues.map(q=>q.join('.')).join(',');if(signature===this.queueSignature)return;this.queueSignature=signature;const reserved=new Set(this.config.stalls.map(s=>{const p=this.servicePoint(s);return cell(p.x,p.z);}));for(const s of this.config.stalls){const q=this.queues[s.id];if(!q.length)continue;const positions=this.queuePositions(s,q.length,reserved);q.forEach((id,i)=>{if(positions[i])Object.assign(this.agents[id],positions[i]);});}}
 deliveryDiagnostics(){const result={completed:this.deliveries.length,undiscovered:0,unreachable:0,pending:0,travelling:0,unloading:0};for(const a of this.agents.filter(a=>a.type==='supplier'))for(const id of a.goals){if(!a.memory.includes(id)){result.undiscovered++;continue;}if(a.target===id){result[a.phase==='unloading'?'unloading':'travelling']++;continue;}const p=this.servicePoint(this.config.stalls[id]);result[pathfind(this.grid,cell(a.x,a.z),cell(p.x,p.z),a.known)===null?'unreachable':'pending']++;}return result;}
 metrics(){const categories={};for(const group of ACTIVITY_GROUPS){const rows=this.records.filter(r=>r.group===group),assigned=this.agents.filter(a=>a.type==='visitor').reduce((n,a)=>n+a.initialGoals.filter(c=>VENDORS.some(v=>v.category===c&&v.group===group)).length,0);categories[group]={assigned,completed:rows.length,completion:assigned?rows.length/assigned:0,waiting:rows.length?rows.reduce((n,r)=>n+r.wait,0)/rows.length/60:null,time:rows.length?rows.reduce((n,r)=>n+r.elapsed,0)/rows.length/60:null};}
 const stalls=this.config.stalls.map(s=>{const rows=this.records.filter(r=>r.stall===s.id);return {peakQueue:this.queueStats[s.id].peak,queuePersonMinutes:this.queueStats[s.id].seconds/60,fullFraction:this.time?this.queueStats[s.id].fullSeconds/this.time:0,pendingQueue:this.queues[s.id].length,completed:rows.length,waiting:rows.length?rows.reduce((n,r)=>n+r.wait,0)/rows.length/60:null};});const avg=a=>a.length?a.reduce((s,n)=>s+n,0)/a.length/60:null;return {deliveryDiagnostics:this.deliveryDiagnostics(),categories,stalls,shopping:this.finished/this.visitorTotal,waiting:avg(this.waits),delivery:this.deliveries.length/this.config.stalls.length,deliveryTime:avg(this.deliveries),finished:this.finished,visitors:this.visitorTotal,eventCount:this.eventLog.length,deliveries:this.deliveries.length,congestion:this.walking?this.blocked/this.walking:0,time:this.time,queue:this.queues.reduce((s,q)=>s+q.length,0)};}
}
export function evaluate(config,seconds=1800){const s=new Simulation(config);for(let t=0;t<seconds;t+=.5)s.step(.5);return s.metrics();}

export function agentProgress(a,time){const end=a.done?a.completedAt:time;return {completed:a.initialGoals.length-a.goals.length,total:a.initialGoals.length,elapsed:Math.max(0,end-a.spawn),currentElapsed:a.done?0:Math.max(0,time-a.taskStart),done:a.done};}
export function canRecycleAgent(a,time,selectedId=null){return a.done&&!a.tour&&a.id!==selectedId&&time-a.completedAt>2;}
