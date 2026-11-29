import * as T from 'three';
import {person} from './people.js';

// Ambient entrance characters are scenery, not extra goal-completing agents.
// Keep them separate from selectable agents, queues and performance counts.
export class EntranceLife {
 constructor(view){
  this.time=0;this.group=new T.Group();this.group.name='Entrance street life';view.scene.add(this.group);this.characters=[];
  const add=(x,z,yaw,role)=>{
   const index=this.characters.length,mesh=person(view,{id:900+index,type:'visitor'});
   mesh.traverse(o=>{delete o.userData.type;delete o.userData.id;});
   mesh.position.set(x,0,z);mesh.rotation.y=yaw;
   this.group.add(mesh);this.characters.push({mesh,x,z,yaw,role,phase:index*1.7});return mesh;
  };
  // Customers face the two shop counters; vendors stand behind them.
  for(const side of [-1,1]){
   add(-92.7,side*8.5,-Math.PI/2,'vendor');
   add(-94.6,side*7.8,Math.PI/2,'buy');add(-94.9,side*9.1,Math.PI/2,'buy');
   add(-96.1,side*7.4,Math.PI/2,'waiting');
   add(-95.3,side*5,side>0?Math.PI:0,'chat');
   add(-95.2,side*4.15,side>0?0:Math.PI,'chat');
  }
  // Walkers enter and leave on side lanes, leaving the camera corridor open.
  for(let lane=0;lane<2;lane++)for(let i=0;i<4;i++){
   const mesh=add(0,0,0,'walk'),c=this.characters.at(-1);c.phase=i*Math.PI/2+lane*.6;c.side=lane?1:-1;
   mesh.scale.setScalar(.95+(i%3)*.06);
  }
  this.update(0);
 }
 update(dt){
  this.time+=dt;
  for(const c of this.characters){
   const {mesh,role,phase}=c,t=this.time;
   const arms=mesh.userData.poses.idle;
   if(role==='walk'){
    const a=t*.085+phase;
    mesh.position.set(-94+7.5*Math.sin(a),Math.abs(Math.sin(t*4+phase))*.025,c.side*(2.6+.55*Math.cos(a)));
    mesh.rotation.y=Math.atan2(7.5*Math.cos(a),-c.side*.55*Math.sin(a));
    arms.children.forEach((arm,i)=>{arm.rotation.x=Math.sin(t*4+phase+i*Math.PI)*.2;});
   }else{
    mesh.rotation.y=c.yaw+Math.sin(t*.65+phase)*.07;
    if(role==='chat'||role==='buy'||role==='vendor'){
     arms.children[0].rotation.x=-.4-Math.sin(t*1.3+phase)*.2;
     arms.children[1].rotation.z=Math.sin(t*.9+phase)*.12;
    }
   }
  }
 }
}
