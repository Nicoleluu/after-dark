import * as T from 'three';
const ease=t=>t*t*(3-2*t);
// A continuous camera in the existing scene; no video or scene reload.
export class MarketEntrance {
 constructor(view,done){
  this.view=view;this.done=done;this.elapsed=0;this.running=false;
  this.camera=new T.PerspectiveCamera(58,innerWidth/innerHeight,.08,350);
  this.origin=new T.Vector3(-101,2.5,4.5);
  this.threshold=new T.Vector3(-84,2.3,0);
  this.look=new T.Vector3(-83,3.3,0);
  this.lift=new T.CatmullRomCurve3([this.threshold,new T.Vector3(-76,5,1),new T.Vector3(-60,20,19),view.camera.position.clone()]);
  view.controls.enabled=false;this.update(0);
 }
 start(){if(this.running)return;this.running=true;this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;}
 update(dt){
  const {view,camera}=this;camera.aspect=innerWidth/innerHeight;camera.fov=innerWidth<innerHeight?76:58;camera.updateProjectionMatrix();
  if(this.running)this.elapsed+=dt;
  const t=Math.min(1,this.elapsed/3.6);
  if(t<=.46){camera.position.lerpVectors(this.origin,this.threshold,ease(t/.46));camera.lookAt(this.look.clone().lerp(new T.Vector3(-65,2.5,0),ease(t/.46)));}
  else{
   const k=ease((t-.46)/.54);camera.position.copy(this.lift.getPoint(k));
   camera.lookAt(new T.Vector3(-65,2.5,0).lerp(view.controls.target,k));
   // Homogeneous projection morph preserves framing at the handoff to OrbitControls.
   const blend=ease(Math.max(0,(k-.15)/.85));
   const depth=camera.position.distanceTo(new T.Vector3(-65,2.5,0).lerp(view.controls.target,k));
   const a=camera.projectionMatrix.elements,b=view.camera.projectionMatrix.elements;
   for(let i=0;i<16;i++)a[i]=a[i]/depth*(1-blend)+b[i]*blend;
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }
  if(this.running&&(t===1||this.reduced)){
   view.controls.enabled=true;view.entrance=null;this.done();
  }
 }
}
