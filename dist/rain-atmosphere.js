import * as T from 'three';
import {hasRainShelter} from './events.js';
import {STREET_LENGTH} from './data.js';
import {outfit} from './people.js';

function underEntry(a,stalls){return stalls.some(s=>hasRainShelter(s)&&a.x>=s.x&&a.x<=s.x+s.w&&a.z>=(s.fixed?-s.d:s.z<6?s.z+s.d-.75:s.z-1.15)&&a.z<=(s.fixed?.8:s.z<6?s.z+s.d+1.15:s.z+.75));}
function umbrella(view,a){
 const g=new T.Group(),colors=['#d9d6bb','#ad5140','#638a7b','#c9a75d','#8b9b9d'],n=outfit(a.id),clear=n%3===0;
 const canopy=new T.Mesh(new T.SphereGeometry(1,10,5,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:clear?'#c6d9d4':colors[n%colors.length],transparent:true,opacity:clear?.38:.8,roughness:.25,metalness:.08,side:T.DoubleSide,depthWrite:false}));
 canopy.scale.set(.56,.24,.56);canopy.position.set(.14,1.92,.06);g.add(canopy);
 view.cylinder(g,.14,1.06,.06,.012,1.12,'#b3b9ad');view.box(g,.14,1.12,.06,.09,.08,.1,'#caa07c');
 // Thin ribs preserve a readable canopy without opaque fabric covering the scene.
 const ribs=[];for(let i=0;i<10;i++){const angle=i*Math.PI/5;for(let j=0;j<4;j++){for(const k of [j,j+1]){const phi=k/4*Math.PI/2;ribs.push(.14+Math.sin(phi)*Math.cos(angle)*.56,1.92+Math.cos(phi)*.24,.06+Math.sin(phi)*Math.sin(angle)*.56);}}}
 const lines=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(ribs,3)),new T.LineBasicMaterial({color:'#d4d8cb',transparent:true,opacity:.35,depthWrite:false}));g.add(lines);
 g.traverse(o=>{o.userData={type:'agent',id:a.id};if(o.material)o.userData.rainOpacity=o.material.opacity;});g.userData.amount=0;g.scale.setScalar(.001);g.visible=false;return g;
}
export class RainAtmosphere{
 constructor(view){this.view=view;this.wetness=0;this.group=new T.Group();view.scene.add(this.group);this.reflections=[];
 // Stylized broken light reflections, not a second scene render.
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=256;const ctx=canvas.getContext('2d');
 for(let y=0;y<256;y+=3){const t=y/256,width=(1-Math.abs(t-.5)*1.7)*(30+12*Math.sin(y*1.91)),alpha=Math.sin(t*Math.PI)*(.14+.25*(1+Math.sin(y*.78))/2);ctx.fillStyle=`rgba(255,255,255,${alpha})`;ctx.fillRect(64-width/2+Math.sin(y*3.3)*7,y,width,1.5);}
 this.texture=new T.CanvasTexture(canvas);
 this.sheen=new T.Mesh(new T.PlaneGeometry(STREET_LENGTH,12),new T.MeshStandardMaterial({color:'#a8b7b3',transparent:true,opacity:0,roughness:.16,metalness:.35,depthWrite:false}));this.sheen.rotation.x=-Math.PI/2;this.sheen.position.y=.019;this.group.add(this.sheen);
 for(let i=0;i<view.config.stalls.length;i++)this.addReflection(i,i%3===0?'#eab36d':i%3===1?'#cf6750':'#e8d4a2');
 for(let x=-85;x<89;x+=12){const r=this.addReflection(null,'#e9aa64');r.position.set(x,.024,0);r.scale.set(1.2,4.8,1);}
 this.ripples=[];for(let i=0;i<32;i++){const r=new T.Mesh(new T.RingGeometry(.08,.095,16),new T.MeshBasicMaterial({color:'#c6d3c5',transparent:true,opacity:0,depthWrite:false}));r.rotation.x=-Math.PI/2;r.position.set(((i*11.31)%176)-88,.03,((i*3.17)%10)-5);this.group.add(r);this.ripples.push(r);}
 }
 addReflection(id,color){const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:this.texture,color,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));m.rotation.x=-Math.PI/2;m.userData.stallId=id;this.group.add(m);this.reflections.push(m);return m;}
 update(sim,dt,rain){const view=this.view,t=performance.now()*.001;this.wetness+=(rain-this.wetness)*(1-Math.exp(-dt*(rain>this.wetness?.6:.12)));this.group.visible=this.wetness>.005;this.sheen.material.opacity=this.wetness*.2;
 for(const r of this.reflections){const id=r.userData.stallId;if(id!==null){const s=sim.config.stalls[id],g=view.stallGroups[id],front=s.fixed||s.z<6?1:-1;r.position.set(g.position.x+s.w/2,.026,g.position.z+(front>0?s.d:0)+front*.95);r.scale.set(Math.min(s.w*.75,3),2.5,1);}r.material.opacity=this.wetness*(.9+.035*Math.sin(t*1.7+r.position.x));}
 this.ripples.forEach((r,i)=>{const phase=(t*.65+i*.173)%1;r.scale.setScalar(.5+phase*3);r.material.opacity=rain*(1-phase)*.16;});
 for(const a of sim.agents){const person=view.personMeshes[a.id];if(!person||a.type!=='visitor')continue;const open=rain>.15&&!a.done&&sim.time>=a.spawn&&!['using','seated','unloading'].includes(a.phase)&&!underEntry(a,sim.config.stalls);if(open&&!person.userData.umbrella){person.userData.umbrella=umbrella(view,a);person.add(person.userData.umbrella);}const u=person.userData.umbrella;if(!u)continue;u.userData.amount+=((open?1:0)-u.userData.amount)*(1-Math.exp(-dt*5));u.visible=u.userData.amount>.02&&person.visible;u.scale.setScalar(Math.max(.001,u.userData.amount));const near=view.firstPerson&&Math.hypot(person.position.x-view.povCamera.position.x,person.position.z-view.povCamera.position.z)<2.2;u.traverse(o=>{if(o.userData.rainOpacity===undefined)return;const m=o.userData.originalMaterial||o.material;m.opacity=o.userData.rainOpacity*(near?.08:1);});}
 }
}
