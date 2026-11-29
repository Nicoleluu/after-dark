import {cell,point,pathfind} from './sim.js';
export function locationFrames(x,z){const district=Math.min(8,Math.max(0,Math.floor(x/20)));return {world:{x,z},district:district+1,local:{x:x-district*20,z},origin:district*20};}
// Compare identical grid-centre endpoints so the two distances are commensurate.
export function distanceEvidence(sim,a){
 if(a.done||['queued','using','seated','unloading'].includes(a.phase))return {status:a.done?'Journey complete':'At the venue',route:null};
 if(!a.path.length)return {status:'No planned route yet',route:null};
 const start=cell(a.x,a.z),end=a.path.at(-1),from=point(start),to=point(end),route=pathfind(sim.grid,start,end,a.known);
 return {status:route===null?'No route in the known map':'Planned route',from,to,route,straight:Math.hypot(to.x-from.x,to.z-from.z),walk:route===null?null:route.length,exploring:a.target===null};
}
