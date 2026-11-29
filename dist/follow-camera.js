import {VENDORS} from './data.js';
// Look ahead along the route rather than turning at every grid-cell boundary.
export function gazePoint(a,stalls,streetLength=180){
 const s=a.target!==null?stalls[a.target]:null;
 if(s&&a.phase==='using'&&VENDORS[s.id]?.group==='play'){const kind=VENDORS[s.id].kind;return {x:a.x,z:s.z+(kind==='balloons'||kind==='basketball'?(s.z<6?.4:s.d-.4):s.d/2),y:kind==='goldfish'?.58:kind==='pinball'?1.02:1.8};}
 if(s&&a.phase==='seated')return {x:s.x+4.3+((a.slot||0)%2)*1.45,z:s.z+s.d/2,y:.85};
 if(s&&['queued','using','seated','unloading'].includes(a.phase))return {x:s.x+s.w/2,z:s.z+s.d/2,y:1.05};
 let x=a.x,z=a.z,left=3;
 for(const n of a.path){const p={x:n%streetLength+.5,z:Math.floor(n/streetLength)+.5},d=Math.hypot(p.x-x,p.z-z);if(d>=left)return {x:x+(p.x-x)*left/d,z:z+(p.z-z)*left/d,y:1.5};left-=d;x=p.x;z=p.z;}
 if(Math.hypot(x-a.x,z-a.z)>.15)return {x,z,y:1.5};
 return null;
}
export function smoothHeading(current,target,dt){const delta=Math.atan2(Math.sin(target-current),Math.cos(target-current));const step=delta*(1-Math.exp(-dt*3.5)),limit=1.2*dt;return current+Math.max(-limit,Math.min(limit,step));}
// Keep the eye outside counters while an activity uses a front-edge slot.
export function activityEye(a,s,position){
 if(!s||!['using','unloading'].includes(a.phase))return position;
 const front=s.fixed||s.z<6?1:-1;
 return {x:position.x,z:s.fixed?.65:front>0?s.z+s.d+.75:s.z-.75};
}
