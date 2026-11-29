// Look ahead along the route rather than turning at every grid-cell boundary.
export function gazePoint(a,stalls,streetLength=180){
 const s=a.target!==null?stalls[a.target]:null;
 if(s&&['queued','using','seated','unloading'].includes(a.phase))return {x:s.x+s.w/2,z:s.z+s.d/2,y:1.05};
 let x=a.x,z=a.z,left=3;
 for(const n of a.path){const p={x:n%streetLength+.5,z:Math.floor(n/streetLength)+.5},d=Math.hypot(p.x-x,p.z-z);if(d>=left)return {x:x+(p.x-x)*left/d,z:z+(p.z-z)*left/d,y:1.5};left-=d;x=p.x;z=p.z;}
 if(Math.hypot(x-a.x,z-a.z)>.15)return {x,z,y:1.5};
 return null;
}
export function smoothHeading(current,target,dt){const delta=Math.atan2(Math.sin(target-current),Math.cos(target-current));const step=delta*(1-Math.exp(-dt*3.5)),limit=1.2*dt;return current+Math.max(-limit,Math.min(limit,step));}
