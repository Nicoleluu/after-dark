import { EntranceLife } from './entrance-life.js';
import { buildEntranceGate } from './entrance-gate.js';
import { MarketEntrance } from './entrance.js';
import {distanceEvidence} from './spatial-evidence.js';
import {RainAtmosphere} from './rain-atmosphere.js';
import {gazePoint,smoothHeading,activityEye} from './follow-camera.js';
import {activeEvent,hasRainShelter} from './events.js';
import * as T from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {VENDORS,STREET_LENGTH,footprint,planSwap} from './data.js';
import {point} from './sim.js';
import {dressStall} from './stalls.js';
import {activityStall,fixedShop,diningArea} from './activities.js';
import {person} from './people.js';
const matCache=new Map();export function mat(c,em=0){const key=c+':'+em;if(!matCache.has(key))matCache.set(key,new T.MeshStandardMaterial({color:c,roughness:.65,metalness:.12,emissive:c,emissiveIntensity:em}));return matCache.get(key);}
export class MarketView{
 constructor(canvas,onSelect,onMove,onHint){this.canvas=canvas;this.onSelect=onSelect;this.onMove=onMove;this.onHint=onHint;this.scene=new T.Scene();this.scene.background=new T.Color('#131821');this.scene.fog=new T.FogExp2('#131821',.0015);this.renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});this.renderer.setPixelRatio(Math.min(devicePixelRatio,2));this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.2;
 this.povCamera=new T.PerspectiveCamera(65,innerWidth/innerHeight,.08,300);this.firstPerson=false;
 this.camera=new T.OrthographicCamera(-45,45,30,-30,.1,300);this.controls=new OrbitControls(this.camera,canvas);this.controls.enableDamping=true;this.controls.enableRotate=true;this.controls.mouseButtons={LEFT:T.MOUSE.PAN,MIDDLE:T.MOUSE.DOLLY,RIGHT:T.MOUSE.ROTATE};this.controls.minZoom=.25;this.controls.maxZoom=5;this.controls.maxPolarAngle=Math.PI*.44;this.controls.minPolarAngle=.001;this.home();this.controls.addEventListener('start',()=>{this.cancelCameraMotion();this.followPaused=true;});canvas.addEventListener('pointerdown',()=>this.cancelCameraMotion(),true);canvas.addEventListener('wheel',()=>this.cancelCameraMotion(),{capture:true,passive:true});
 this.scene.add(new T.HemisphereLight('#b8c6d1','#51443a',1.3));let moon=new T.DirectionalLight('#d7d6ca',.9);moon.position.set(-30,60,20);moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);Object.assign(moon.shadow.camera,{left:-110,right:110,top:100,bottom:-100});moon.shadow.bias=-.001;this.scene.add(moon);
 this.static=new T.Group();this.dynamic=new T.Group();this.people=new T.Group();this.overlay=new T.Group();this.dimensions=new T.Group();this.scene.add(this.static,this.dynamic,this.people,this.overlay,this.dimensions);this.stallGroups=[];this.personMeshes=[];this.clickables=[];this.buildStreet();this.bake(this.static);this.entranceLife=new EntranceLife(this);this.ray=new T.Raycaster();this.pointer=new T.Vector2();this.drag=null;this.selected=null;this.overlayUntil=0;
 canvas.addEventListener('pointerdown',e=>this.down(e),true);canvas.addEventListener('pointermove',e=>this.move(e));canvas.addEventListener('pointerup',e=>this.up(e));canvas.addEventListener('pointercancel',()=>{this.drag=null;this.controls.enabled=true;});window.addEventListener('resize',()=>this.resize());this.resize();this.createStallActions();}
 beginEntrance(onReady){this.entrance=new MarketEntrance(this,onReady);}
 home(){this.stopFollowing();this.cancelCameraMotion();this.viewMode='street';this.camera.zoom=1.15;this.camera.position.set(-35,35,40);this.controls.target.set(-60,0,0);this.camera.lookAt(this.controls.target);this.controls.update();if(this.renderer)this.resize();}
 setView(mode){this.followPaused=true;this.cancelCameraMotion();this.viewMode=mode;const target=this.controls.target.clone();if(mode==='overview'){target.set(0,0,0);this.camera.zoom=.34;}else this.camera.zoom=1.15;const offset=mode==='overhead'?new T.Vector3(0,70,.01):mode==='reverse'?new T.Vector3(-25,65,-28):new T.Vector3(25,35,40);this.controls.target.copy(target);this.camera.position.copy(target).add(offset);this.camera.lookAt(target);this.camera.updateProjectionMatrix();this.controls.update();}
 travel(metres){this.followPaused=true;this.cancelCameraMotion();if(this.viewMode==='overview')this.setView('street');const dx=metres-STREET_LENGTH/2-this.controls.target.x;this.controls.target.x+=dx;this.camera.position.x+=dx;this.controls.update();}
 cancelCameraMotion(keepOrigin=false){if(this.cameraMotion?.returning&&!keepOrigin)this.inspectionOrigin=null;this.cameraMotion=null;}
 cameraSnapshot(){return {position:this.camera.position.clone(),target:this.controls.target.clone(),zoom:this.camera.zoom,mode:this.viewMode};}
 discardInspection(){this.stopFollowing();this.inspectionOrigin=null;this.cancelCameraMotion();}
 transitionCamera(from,to,returning=false){
 this.cancelCameraMotion(true);this.viewMode=to.mode;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){this.camera.position.copy(to.position);this.controls.target.copy(to.target);this.camera.zoom=to.zoom;this.camera.lookAt(to.target);this.camera.updateProjectionMatrix();if(returning)this.inspectionOrigin=null;return;}
 const start=new T.Spherical().setFromVector3(from.position.clone().sub(from.target)),end=new T.Spherical().setFromVector3(to.position.clone().sub(to.target));
 const angle=Math.atan2(Math.sin(end.theta-start.theta),Math.cos(end.theta-start.theta));
 this.cameraMotion={from,to,start,end,angle,began:performance.now(),duration:720,returning};
 this.camera.position.copy(from.position);this.controls.target.copy(from.target);this.camera.zoom=from.zoom;this.camera.lookAt(from.target);this.camera.updateProjectionMatrix();
 }
 returnFromInspection(){this.stopFollowing();if(!this.inspectionOrigin)return null;const to=this.inspectionOrigin;this.cancelCameraMotion(true);const damping=this.controls.enableDamping;this.controls.enableDamping=false;this.controls.update();this.controls.enableDamping=damping;this.transitionCamera(this.cameraSnapshot(),to,true);return to;}

 stopFollowing(){this.setFirstPerson(false);this.followId=null;this.followPaused=false;}
 setFirstPerson(enabled,a=null){this.firstPerson=enabled;this.controls.enabled=!enabled;document.body.classList.toggle('first-person',enabled);if(enabled&&a){this.cancelCameraMotion();this.followPaused=false;this.followId=a.id;const gaze=gazePoint(a,this.config.stalls);this.povYaw=gaze?Math.atan2(gaze.x-a.x,gaze.z-a.z):(a.heading>0?Math.PI/2:-Math.PI/2);this.povPitch=0;this.povCamera.position.set(a.x-STREET_LENGTH/2,1.55,a.z-6);this.povCamera.lookAt(this.povCamera.position.clone().add(new T.Vector3(Math.sin(this.povYaw),0,Math.cos(this.povYaw))));}this.canvas.classList.remove('camera-switch');void this.canvas.offsetWidth;this.canvas.classList.add('camera-switch');}
 updateFirstPerson(sim,dt){if(!this.firstPerson||this.followId==null)return;const a=sim.agents[this.followId],g=this.personMeshes[this.followId];if(!a||!g)return;const safe=activityEye(a,a.target!==null?sim.config.stalls[a.target]:null,{x:g.position.x+STREET_LENGTH/2,z:g.position.z+6});const eye=new T.Vector3(safe.x-STREET_LENGTH/2,a.phase==='seated'?1.22:1.62,safe.z-6);this.povCamera.position.lerp(eye,1-Math.exp(-dt*9));const gaze=gazePoint(a,sim.config.stalls);if(gaze){const dx=gaze.x-STREET_LENGTH/2-this.povCamera.position.x,dz=gaze.z-6-this.povCamera.position.z;if(Math.hypot(dx,dz)>.15){this.povYaw=smoothHeading(this.povYaw,Math.atan2(dx,dz),dt);const pitch=Math.max(-.65,Math.min(.12,Math.atan2(gaze.y-this.povCamera.position.y,Math.hypot(dx,dz))));this.povPitch+=(pitch-this.povPitch)*(1-Math.exp(-dt*3));}}this.povCamera.lookAt(this.povCamera.position.clone().add(new T.Vector3(Math.sin(this.povYaw)*Math.cos(this.povPitch),Math.sin(this.povPitch),Math.cos(this.povYaw)*Math.cos(this.povPitch))));g.visible=false;}
 focusAgent(a){
 this.cancelCameraMotion(true);const damping=this.controls.enableDamping;this.controls.enableDamping=false;this.controls.update();this.controls.enableDamping=damping;
 const from=this.cameraSnapshot();if(!this.inspectionOrigin)this.inspectionOrigin=from;
 const g=this.personMeshes[a.id],at=g?g.position.clone():new T.Vector3(a.x-STREET_LENGTH/2,0,a.z-6);at.y=.65;
 this.camera.zoom=2.05;this.controls.target.copy(at);this.camera.position.copy(at).add(new T.Vector3(7,32,25));this.camera.lookAt(at);this.camera.updateMatrixWorld(true);
 const up=new T.Vector3(0,1,0).applyQuaternion(this.camera.quaternion),shift=(this.camera.top-this.camera.bottom)/this.camera.zoom*(innerWidth<=650?.17:.06);
 this.controls.target.addScaledVector(up,-shift);this.camera.position.addScaledVector(up,-shift);this.followBias=this.controls.target.clone().sub(g?g.position:new T.Vector3(a.x-STREET_LENGTH/2,0,a.z-6));this.camera.updateProjectionMatrix();this.viewMode='street';this.followId=a.id;this.followPaused=false;this.transitionCamera(from,this.cameraSnapshot());
 }
 updateFollowing(dt){if(this.selected?.type==='agent'){const g=this.personMeshes[this.selected.id];if(g&&this.agentHalo){this.agentHalo.position.x=g.position.x;this.agentHalo.position.z=g.position.z;if(this.agentBeacon)this.agentBeacon.position.set(g.position.x,2.15,g.position.z);}}
 if(this.firstPerson||this.followId==null||this.followPaused||this.cameraMotion)return;const g=this.personMeshes[this.followId];if(!g)return;
 const target=g.position.clone().add(this.followBias),delta=target.sub(this.controls.target).multiplyScalar(1-Math.exp(-dt*5));this.controls.target.add(delta);this.camera.position.add(delta);this.camera.lookAt(this.controls.target);
 }
 focusStall(s){
 this.stopFollowing();
 this.cancelCameraMotion(true);
 const dampingBefore=this.controls.enableDamping;this.controls.enableDamping=false;this.controls.update();this.controls.enableDamping=dampingBefore;
 const from=this.cameraSnapshot();if(!this.inspectionOrigin)this.inspectionOrigin=from;
 const front=s.fixed||s.z<6?1:-1,{w,d}=footprint(s);
 this.viewMode=front>0?'street':'reverse';
 const center=new T.Vector3(s.x+w/2-STREET_LENGTH/2,.7,(s.z+d/2-6)*.45);
 // Face the service edge with enough elevation to see over the opposite row.
 this.camera.zoom=Math.min(2.05,2.05*6/Math.max(6,w));
 this.controls.target.copy(center);this.camera.position.copy(center).add(new T.Vector3(front*5,30,front*24));this.camera.lookAt(center);this.camera.updateMatrixWorld(true);
 // Leave room below the model for the control dock, especially on narrow screens.
 const up=new T.Vector3(0,1,0).applyQuaternion(this.camera.quaternion);
 const shift=(this.camera.top-this.camera.bottom)/this.camera.zoom*(innerWidth<=650?.17:.055);
 this.camera.position.addScaledVector(up,-shift);this.controls.target.addScaledVector(up,-shift);
 const damping=this.controls.enableDamping;this.controls.enableDamping=false;this.controls.update();this.controls.enableDamping=damping;this.camera.updateProjectionMatrix();
 this.transitionCamera(from,this.cameraSnapshot());
 }
 animateCamera(now){const motion=this.cameraMotion;if(!motion)return false;const t=Math.min(1,Math.max(0,(now-motion.began)/motion.duration)),e=t*t*(3-2*t),{from,to,start,end,angle}=motion;
 this.controls.target.lerpVectors(from.target,to.target,e);
 const orbit=new T.Spherical(T.MathUtils.lerp(start.radius,end.radius,e),T.MathUtils.lerp(start.phi,end.phi,e),start.theta+angle*e);
 this.camera.position.copy(this.controls.target).add(new T.Vector3().setFromSpherical(orbit));this.camera.zoom=Math.exp(T.MathUtils.lerp(Math.log(from.zoom),Math.log(to.zoom),e));
 if(t===1){this.camera.position.copy(to.position);this.controls.target.copy(to.target);this.camera.zoom=to.zoom;this.cameraMotion=null;if(motion.returning)this.inspectionOrigin=null;}
 this.camera.lookAt(this.controls.target);this.camera.updateProjectionMatrix();return true;
 }
 resize(){this.cancelCameraMotion();const w=innerWidth,h=innerHeight;if(this.povCamera){this.povCamera.aspect=w/h;this.povCamera.updateProjectionMatrix();}this.renderer.setSize(w,h,false);const aspect=w/h;let half=aspect<1?23/aspect:24;this.camera.left=-half*aspect;this.camera.right=half*aspect;this.camera.top=half;this.camera.bottom=-half;this.camera.updateProjectionMatrix();}
 box(g,x,y,z,w,h,d,c,em=0){let m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c,em));m.position.set(x,y+h/2,z);m.castShadow=h>.3;m.receiveShadow=true;g.add(m);return m;}
 cylinder(g,x,y,z,r,h,c){let m=new T.Mesh(new T.CylinderGeometry(r,r,h,10),mat(c));m.position.set(x,y+h/2,z);m.castShadow=true;g.add(m);return m;}
 text(g,text,x,y,z,w,h,color='#fff',bg='#111b30',rot=0){let c=document.createElement('canvas');c.width=512;c.height=160;let cx=c.getContext('2d');cx.fillStyle=bg;cx.fillRect(0,0,512,160);cx.strokeStyle=color;cx.lineWidth=5;cx.strokeRect(8,8,496,144);cx.fillStyle=color;cx.textAlign='center';cx.textBaseline='middle';cx.font='800 '+(text.length>13?35:48)+'px sans-serif';cx.fillText(text,256,83,470);let tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,side:T.FrontSide}));m.position.set(x,y,z);m.rotation.y=rot;const back=new T.Mesh(m.geometry,m.material);back.rotation.y=Math.PI;back.position.z=-.002;m.add(back);g.add(m);return m;}
 glow(g,x,y,z,r,color,floor=false){if(!this.glowTexture){let c=document.createElement('canvas');c.width=c.height=128;let cx=c.getContext('2d'),gr=cx.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#ffffffaa');gr.addColorStop(.2,'#ffffff50');gr.addColorStop(1,'#ffffff00');cx.fillStyle=gr;cx.fillRect(0,0,128,128);this.glowTexture=new T.CanvasTexture(c);}
 let m;if(floor){m=new T.Mesh(new T.PlaneGeometry(r*2,r*2),new T.MeshBasicMaterial({map:this.glowTexture,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));m.rotation.x=-Math.PI/2;}else{m=new T.Sprite(new T.SpriteMaterial({map:this.glowTexture,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));m.scale.set(r,r,1);}m.position.set(x,y,z);g.add(m);return m;}
 bake(g){g.updateMatrixWorld(true);const inverse=g.matrixWorld.clone().invert(),groups=new Map();g.traverse(o=>{if(!o.isMesh||o.userData.motion||Array.isArray(o.material))return;let v=groups.get(o.material);if(!v){v={p:[],n:[],uv:[],i:[],objects:[]};groups.set(o.material,v);}const geo=o.geometry.clone();geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld));const offset=v.p.length/3;v.p.push(...geo.attributes.position.array);v.n.push(...geo.attributes.normal.array);if(geo.attributes.uv)v.uv.push(...geo.attributes.uv.array);else v.uv.push(...new Float32Array(geo.attributes.position.count*2));if(geo.index)v.i.push(...Array.from(geo.index.array,n=>n+offset));else for(let n=0;n<geo.attributes.position.count;n++)v.i.push(n+offset);v.objects.push(o);geo.dispose();});for(const [material,v] of groups){for(const o of v.objects){o.removeFromParent();o.geometry.dispose();}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v.p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(v.n,3));geo.setAttribute('uv',new T.Float32BufferAttribute(v.uv,2));geo.setIndex(v.i);const mesh=new T.Mesh(geo,material);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);}}
 lantern(g,x,y,z,r=.28){let globe=new T.Mesh(new T.SphereGeometry(r,12,8),mat('#c93c25',.45));globe.scale.y=1.25;globe.position.set(x,y,z);g.add(globe);this.cylinder(g,x,y+r,z,r*.5,.07,'#bfa04f');this.cylinder(g,x,y-r-.1,z,r*.4,.1,'#bfa04f');this.box(g,x,y-r-.38,z,.025,.25,.025,'#b82d22');this.glow(g,x,y,z,r*3,'#ffb04a');}
 cable(g,points,color='#34322b'){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));const line=new T.Line(new T.BufferGeometry().setFromPoints(curve.getPoints(30)),new T.LineBasicMaterial({color}));g.add(line);}
 roof(g,x,y,z,w,d){for(let k=0;k<5;k++){let t=k/5;this.box(g,x,y+k*.15,z,w-k*.45,.16,d-k*.35,'#a04b32');}for(let i=-w/2;i<w/2;i+=.28)this.box(g,x+i,y+.13,z,.06,.07,d,'#bc6748');for(let a of [-1,1]){let tip=this.box(g,x+a*(w/2-.3),y+.3,z,.8,.15,d*.9,'#ba6540');tip.rotation.z=a*.27;}this.box(g,x,y+.8,z,w*.72,.12,.18,'#cb954b');}
 buildStreet(){const g=this.static,L=STREET_LENGTH;
 this.box(g,0,-1.1,0,L+6,1,19,'#383c3d');this.box(g,0,-.15,0,L,.15,12,'#51514b');
 for(let x=-L/2;x<L/2;x+=1.5){this.box(g,x,-.05,-6.35,1.43,.15,.6,'#aaa18e');this.box(g,x,-.05,6.35,1.43,.15,.6,'#aaa18e');}
 for(let x=-L/2;x<L/2;x+=2)for(let z=-5;z<6;z+=2)this.box(g,x,.005,z,1.98,.008,.018,'#626056');
 const colors=['#81796a','#756b5e','#8b8171','#686e62','#9c8d77'];const signs=['古早味','茶行','饒河街','老店','台灣小吃','手工現做'];
 for(let i=0;i<30;i++){let x=-87+i*6,h=5.2+(i*7%4);this.box(g,x,2.4,-10,5.7,h-2.4,5,colors[i%5]);this.box(g,x,0,-11.3,5.7,2.4,2.4,colors[i%5]);for(let side of [-1,1])this.box(g,x+side*2.7,0,-9,.3,2.4,3,colors[i%5]);this.box(g,x,h,-10,5.9,.25,5.2,'#5c574c');
 // Tiled facades, barred windows, projecting balconies and rooftop water tanks.
 for(let row=0;row<2;row++)for(let col=0;col<3;col++){let wx=x-1.8+col*1.8,wy=2.6+row*2;this.box(g,wx,wy,-7.46,1.2,1.35,.08,(i+col)%3===0?'#e7c278':'#35413d',(i+col)%3===0?.18:0);for(let k=0;k<3;k++)this.box(g,wx-.42+k*.42,wy,-7.36,.04,1.35,.06,'#9c9e91');this.box(g,wx,wy+.65,-7.34,1.2,.05,.08,'#9c9e91');}
 if(!VENDORS.some(v=>v.shop&&v.building===i)){const store=new T.Group();store.position.set(x-2.7,0,-7.4);g.add(store);fixedShop(this,store,{w:5.4,d:1.4},{kind:['clothes','tea','piercing'][i%3],original:['街角服飾','老茶行','耳飾小舖'][i%3],color:['#516a57','#984b37','#8e7954'][i%3]});}
 this.box(g,x,2.2,-7,5.8,.14,1.1,'#ac9271');for(let bx of [-2.4,2.4])this.box(g,x+bx,0,-6.6,.18,2.3,.18,'#a5977d');
 // Individual shop fascias replace the former shutter-only fronts.
 this.cylinder(g,x+1,h+.2,-10.2,.65,1.3,'#b4b6ae');this.cylinder(g,x+1,h+1.5,-10.2,.69,.12,'#d3cfc0');this.box(g,x-1.8,4.2,-7.1,.85,.55,.55,'#c4c1a9');for(let k=0;k<4;k++)this.box(g,x-2.1+k*.18,4.25,-6.8,.025,.42,.04,'#5d665f');
 if(i%3===0){this.lantern(g,x-1.8,2.8,-5.9);this.lantern(g,x+1.8,2.8,-5.9);}
 if(i%5===2){this.box(g,x,0,-6.7,2,.2,.5,'#74654b');this.box(g,x, .2,-6.7,1.8,.25,.4,'#3b6844');}
 }
 // Temple-inspired frontage: stepped terracotta roof, red columns and gold details.
 const temple=-79;this.box(g,temple,0,-13,11,5,8,'#862e25');for(let x of [-4,-2,2,4])this.cylinder(g,temple+x,0,-8.8,.22,5,'#ba4130');this.roof(g,temple,5,-12,13,9);this.roof(g,temple,6,-12,9,6);this.text(g,'廟口',temple,4,-8.65,3.5,1,'#e8bd55','#6a2620');
 // Sidewalk stools, tables, crates, scooters and refuse bins remain outside walkable bounds.
 for(let i=0;i<22;i++){let x=-84+i*8;this.cylinder(g,x,0,8,.55,.9,'#b8b8a2');this.cylinder(g,x,.9,8,.7,.09,'#d9d2b7');for(let a of [-1,1]){this.box(g,x+a,0,8,.38,.38,.38,'#b53927');this.box(g,x+a,.38,8,.46,.08,.46,'#d94a32');}if(i%2===0){this.box(g,x+2,0,7.9,.7,.5,.8,'#51724d');for(let k=0;k<3;k++)this.box(g,x+1.68+k*.22,.1,8.31,.04,.32,.02,'#9ea46c');}}
 for(let i=0;i<8;i++){let x=-83+i*22;this.box(g,x,0,9.4,.45,.6,1.1,'#706e64');this.box(g,x,.6,9.3,.5,.15,.65,'#292b2a');this.box(g,x,.4,9.8,.12,.65,.12,'#afa999');for(let z of [8.9,9.9]){let wheel=this.cylinder(g,x,0,z,.23,.15,'#252725');wheel.rotation.z=Math.PI/2;}}
 for(let x=-85;x<89;x+=12){this.cylinder(g,x,0,6.2,.08,4.5,'#746c55');this.cable(g,[[x,4.4,6.2],[x,3.8,0],[x,4.4,-6.2]]);for(let z of [-4,-2,0,2,4])this.lantern(g,x,3.9+.025*z*z,z,.23);this.glow(g,x,.025,0,4.3,'#e5b365',true);}
 this.gate(-88);this.gate(88);this.box(g,-99,-.15,0,18,.15,22,'#454640');for(let z=-8;z<9;z+=2)this.box(g,-102,.01,z,2,.02,.65,'#b1aa8a');
 for(let x=-87;x<88;x+=3)this.box(g,x,.018,.5,1,.012,.035,'#b7ac7b');
 }
 gate(x){buildEntranceGate(this,x);}

 disposeGroup(g){g.traverse(o=>{if(o.userData.povMaterial){o.userData.povMaterial.dispose();o.material=o.userData.originalMaterial;}o.geometry?.dispose();if(o.material&&!Array.from(matCache.values()).includes(o.material)){if(o.material.map&&o.material.map!==this.glowTexture)o.material.map.dispose();o.material.dispose?.();}});g.clear();}
 build(config){const previous=this.stallGroups.map(g=>({x:g.position.x,z:g.position.z})),changed=this.layoutGap!==undefined&&this.layoutGap!==config.width;this.config=config;this.disposeGroup(this.dynamic);this.stallGroups=[];this.clickables=[];for(const s of config.stalls)this.stall(s);
 const rows=config.stalls.filter(s=>!s.fixed&&previous[s.id]).map(s=>({id:s.id,from:previous[s.id].z,to:s.z-6,fromX:previous[s.id].x,toX:s.x-STREET_LENGTH/2}));
 if(rows.some(r=>Math.abs(r.from-r.to)>.001||Math.abs(r.fromX-r.toX)>.001)){this.rowMotion={began:performance.now(),duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:560,rows};this.animateRows(performance.now());}else this.rowMotion=null;
 if(changed)this.showDimensions();this.layoutGap=config.width;this.clearOverlay();}
 arrangeRows(config){
 this.config=config;this.layoutGap=config.width;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 this.rowMotion={began:performance.now(),duration:reduced?0:420,rows:config.stalls.filter(s=>!s.fixed).map(s=>({id:s.id,from:this.stallGroups[s.id].position.z,to:s.z-6}))};
 this.showDimensions();this.animateRows(performance.now());
 }
 animateRows(now){const m=this.rowMotion;if(!m)return;const t=m.duration?Math.min(1,(now-m.began)/m.duration):1,e=t*t*(3-2*t);for(const r of m.rows){this.stallGroups[r.id].position.z=r.from+(r.to-r.from)*e;if(r.fromX!==undefined)this.stallGroups[r.id].position.x=r.fromX+(r.toX-r.fromX)*e;}if(t===1)this.rowMotion=null;}
 showDimensions(){
 this.dimensionUntil=performance.now()+2600;
 if(this.dimensions.children.length)return;
 const line=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:'#f2d18c',transparent:true,depthTest:false,depthWrite:false}));line.renderOrder=200;this.dimensions.add(line);this.dimensionLine=line;
 const makeLabel=()=>{const canvas=document.createElement('canvas');canvas.width=640;canvas.height=96;const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;const sprite=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,depthTest:false,depthWrite:false}));sprite.renderOrder=201;sprite.userData={canvas,texture,text:''};this.dimensions.add(sprite);return sprite;};
 this.gapLabel=makeLabel();this.streetLabel=makeLabel();
 }
 updateDimensions(now){
 if(!this.dimensions.children.length)return;
 if(now>=this.dimensionUntil){this.disposeGroup(this.dimensions);return;}
 const alpha=Math.min(1,(this.dimensionUntil-now)/400),north=this.config.stalls.find(s=>!s.fixed&&s.z<6),south=this.config.stalls.find(s=>!s.fixed&&s.z>=6);
 const left=this.stallGroups[north.id].position.z+north.d,right=this.stallGroups[south.id].position.z,x=T.MathUtils.clamp(this.controls.target.x,-82,82),points=[];
 const segment=(a,b)=>points.push(new T.Vector3(...a),new T.Vector3(...b));
 const dimension=(at,a,b)=>{segment([at,.18,a],[at,.18,b]);for(const z of [a,b])segment([at-.45,.18,z],[at+.45,.18,z]);};
 dimension(x-3,left,right);dimension(x+5,-6,6);
 for(const z of [-6,6])segment([x-7,.16,z],[x+7,.16,z]);
 // Stall-front guides stop at the fixed road edges; neither road nor facades move.
 for(const z of [left,right])segment([x-5,.17,z],[x-1,.17,z]);
 this.dimensionLine.geometry.dispose();this.dimensionLine.geometry=new T.BufferGeometry().setFromPoints(points);this.dimensionLine.material.opacity=alpha;
 const unit=(this.camera.top-this.camera.bottom)/this.renderer.domElement.clientHeight/this.camera.zoom;
 for(const [sprite,text,at,z] of [[this.gapLabel,(right-left).toFixed(1)+' m between stalls',x-3,(left+right)/2],[this.streetLabel,'12 m street · fixed',x+5,6.8]]){
 if(sprite.userData.text!==text){const c=sprite.userData.canvas.getContext('2d');c.clearRect(0,0,640,96);c.fillStyle='#172420';c.beginPath();c.roundRect(3,3,634,90,18);c.fill();c.strokeStyle='#d4b579';c.lineWidth=3;c.stroke();c.fillStyle='#f5deb0';c.font='600 44px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,320,50);sprite.userData.texture.needsUpdate=true;sprite.userData.text=text;}
 sprite.position.set(at,.7,z);sprite.scale.set(190*unit,29*unit,1);sprite.material.opacity=alpha;
 }
 }
 stall(s){const v=VENDORS[s.id],g=new T.Group();g.position.set(s.x-STREET_LENGTH/2,0,s.z-6);g.userData={type:'stall',id:s.id};this.dynamic.add(g);this.stallGroups[s.id]=g;const front=s.z<6?1:-1,face=front>0?3.05:-.05;
 if(!s.fixed&&hasRainShelter(s)){const z=s.z<6?s.d+.2:-.2;for(let i=0;i<8;i++)this.box(g,s.w*(i+.5)/8,3.15,z,s.w/8,.07,1.9,i%2?'#e8d3a2':'#557367');this.text(g,'雨棚 · SHELTER',s.w/2,2.96,s.z<6?s.d+1.17:-1.17,Math.min(2.5,s.w),.22,'#efe0b3','#38544a',s.z<6?0:Math.PI);}
 if(s.fixed)fixedShop(this,g,s,v);else if(v.group!=='food')activityStall(this,g,s,v);else{const food=new T.Group();g.add(food);food.scale.set(Math.min(1,s.w/3.4),1,s.d/3);dressStall(this,food,s,v);diningArea(this,g,s);}

 let badgeCanvas=document.createElement('canvas');badgeCanvas.width=144;badgeCanvas.height=96;let texture=new T.CanvasTexture(badgeCanvas);texture.colorSpace=T.SRGBColorSpace;let badge=new T.Sprite(new T.SpriteMaterial({map:texture,depthTest:true,transparent:true}));badge.position.set(s.w+.22,1.6,s.fixed?s.d+.25:s.z<6?s.d+.25:-.25);badge.userData={canvas:badgeCanvas,texture,count:-1};g.add(badge);g.userData.badge=badge;this.bake(g);
 g.traverse(o=>{if(o.isMesh){o.userData={...o.userData,type:'stall',id:s.id};this.clickables.push(o);}});
 }
 peopleFor(sim){this.disposeGroup(this.people);this.personMeshes=sim.agents.map(a=>{const g=person(this,a);this.people.add(g);return g;});}
 createStallActions(){
 this.stallActions=document.createElement('div');this.stallActions.className='stall-actions';this.stallActions.hidden=true;this.stallActions.setAttribute('role','group');this.stallActions.setAttribute('aria-label','Move selected stall');this.canvas.parentElement.append(this.stallActions);
 this.actionButtons=['west','east','swap'].map(action=>{const button=document.createElement('button');button.type='button';button.dataset.action=action;button.innerHTML=action==='swap'?'<span class="swap-direction" aria-hidden="true">⇄</span>':'→';button.setAttribute('aria-label',action==='swap'?'Swap stall to opposite side':`Move stall one metre ${action}`);button.dataset.tooltip=action==='swap'?'Swap side':`Move ${action} · 1 m`;if(action==='swap'){const describe=()=>{if(this.selected?.type!=='stall')return;const p=planSwap(this.config,this.selected.id);button.dataset.tooltip=p.error||p.label;};button.addEventListener('pointerenter',describe);button.addEventListener('focus',describe);}button.addEventListener('click',()=>{const s=this.config.stalls[this.selected?.id];if(this.selected?.type!=='stall'||!s||s.fixed)return;this.onMove(s.id,s.x+(action==='west'?-1:action==='east'?1:0),action==='swap'?(s.z<6?6+this.config.width/2:6-this.config.width/2-s.d):s.z,action);});this.stallActions.append(button);return button;});
 }
 updateStallActions(){
 if(!this.stallActions)return;const s=this.selected?.type==='stall'?this.config.stalls[this.selected.id]:null,g=s&&this.stallGroups[s.id];this.stallActions.hidden=!s||s.fixed||!g;if(this.stallActions.hidden)return;
 this.camera.updateMatrixWorld();const rect=this.canvas.getBoundingClientRect(),front=s.z<6?1:-1,center=new T.Vector3(g.position.x+s.w/2,.12,g.position.z+s.d/2).project(this.camera);
 const anchors=[[-.85,s.d/2],[s.w+.85,s.d/2],[s.w/2,front>0?s.d+1.3:-1.3]];
 this.actionButtons.forEach((button,i)=>{const [x,z]=anchors[i],p=new T.Vector3(g.position.x+x,.15,g.position.z+z).project(this.camera);button.hidden=p.z < -1||p.z>1||Math.abs(p.x)>1||Math.abs(p.y)>1;button.style.left=`${(p.x+1)*rect.width/2}px`;button.style.top=`${(1-p.y)*rect.height/2}px`;if(i<2)button.textContent=p.x<center.x?'←':'→';else{const across=new T.Vector3(g.position.x+x,.15,g.position.z+z+front).project(this.camera);const angle=Math.atan2(-(across.y-p.y)*rect.height,(across.x-p.x)*rect.width);button.firstElementChild.style.transform=`rotate(${angle}rad)`;}});
 }
 clearOverlay(){this.agentBeacon=null;this.agentHalo=null;this.aromaField=null;this.disposeGroup(this.overlay);if(this.stallActions)this.stallActions.hidden=true;}
 ring(x,z,r,color){let m=new T.Mesh(new T.RingGeometry(r-.04,r,64),new T.MeshBasicMaterial({color,transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x-STREET_LENGTH/2,.04,z-6);this.overlay.add(m);return m;}
 showAroma(s,origin){
 const field=new T.Group();field.position.set(origin.x-STREET_LENGTH/2,.075,origin.z-6);this.overlay.add(field);this.aromaField=field;field.userData={id:s.id,x:s.x,z:s.z};
 const fill=new T.Mesh(new T.CircleGeometry(s.aroma,96),new T.MeshBasicMaterial({color:'#edb765',transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide,toneMapped:false}));fill.rotation.x=-Math.PI/2;field.add(fill);field.userData.fill=fill;
 const points=Array.from({length:97},(_,i)=>{const a=i/96*Math.PI*2;return new T.Vector3(Math.cos(a)*s.aroma,.025,Math.sin(a)*s.aroma);});
 const edge=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineDashedMaterial({color:'#ffd697',transparent:true,opacity:.9,dashSize:.35,gapSize:.2,depthWrite:false}));edge.computeLineDistances();field.add(edge);
 // A real-width boundary stays legible at an oblique camera angle.
 const boundary=new T.Mesh(new T.RingGeometry(s.aroma-.055,s.aroma+.055,96),new T.MeshBasicMaterial({color:'#ffd697',transparent:true,opacity:.85,depthWrite:false,side:T.DoubleSide,toneMapped:false}));boundary.rotation.x=-Math.PI/2;boundary.position.y=.03;field.add(boundary);
 field.userData.waves=Array.from({length:2},()=>{const wave=new T.Mesh(new T.RingGeometry(.97,1,96),new T.MeshBasicMaterial({color:'#ffe0a0',transparent:true,opacity:.3,depthWrite:false,side:T.DoubleSide,toneMapped:false}));wave.rotation.x=-Math.PI/2;wave.position.y=.04;field.add(wave);return wave;});
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;const ctx=canvas.getContext('2d');ctx.fillStyle='#252a25ed';ctx.beginPath();ctx.roundRect(2,2,508,92,22);ctx.fill();ctx.strokeStyle='#d9b775';ctx.lineWidth=2;ctx.stroke();ctx.font='500 36px sans-serif';ctx.fillStyle='#ffe1aa';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Aroma radius · '+s.aroma+' m',256,48);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;const label=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,depthTest:false,depthWrite:false}));label.position.set(0,.35,(s.z<6?1:-1)*Math.min(s.aroma*.65,2.3));label.renderOrder=6;field.add(label);field.userData.label=label;
 }
 updateAroma(now){const field=this.aromaField;if(!field)return;const d=field.userData,g=this.stallGroups[d.id];if(!g)return;const s=this.config.stalls[d.id];field.position.x=s.x+s.w/2-STREET_LENGTH/2+(g.position.x-(s.x-STREET_LENGTH/2));field.position.z=(s.fixed?.5:s.z<6?s.z+s.d+.6:s.z-.6)-6+(g.position.z-(s.z-6));const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;d.fill.material.opacity=.18+(reduced?0:Math.sin(now*.0015)*.025);d.waves.forEach((wave,i)=>{const phase=reduced?(i+1)/3:(now*.00022+i*.5)%1;const radius=s.aroma*(.15+.85*phase);wave.scale.set(radius,radius,1);wave.material.opacity=(1-phase)*.4;});const unit=(this.camera.top-this.camera.bottom)/this.canvas.clientHeight/this.camera.zoom;d.label.scale.set(150*unit,28*unit,1);}
 highlight(type,id,sim,aroma=false){this.selected={type,id};this.clearOverlay();if(type==='stall'){let s=this.config.stalls[id];this.ring(s.x+s.w/2,s.z+s.d/2,Math.max(s.w,s.d)/2+.3,'#f2d18c');const outline=new T.Line(new T.BufferGeometry().setFromPoints([[s.x-.15,s.z-.15],[s.x+s.w+.15,s.z-.15],[s.x+s.w+.15,s.z+s.d+.15],[s.x-.15,s.z+s.d+.15],[s.x-.15,s.z-.15]].map(([x,z])=>new T.Vector3(x-STREET_LENGTH/2,.12,z-6))),new T.LineBasicMaterial({color:'#ffe0a0',transparent:true,opacity:.9,depthTest:false}));outline.renderOrder=5;this.overlay.add(outline);const queuePreview=sim.queuePositions(s,Math.max(4,Math.min(8,sim.queues[id].length)));for(const p of queuePreview)this.ring(p.x,p.z,.2,'#e8c68b');if(s.aroma)this.showAroma(s,sim.servicePoint(s));}

 if(type==='agent'){const a=sim.agents[id];this.agentHalo=this.ring(a.x,a.z,.65,'#f2d18c');this.agentBeacon=new T.Mesh(new T.ConeGeometry(.17,.34,4),new T.MeshBasicMaterial({color:'#ffe1a1',depthTest:false,depthWrite:false}));this.agentBeacon.rotation.z=Math.PI;this.agentBeacon.renderOrder=20;this.overlay.add(this.agentBeacon);if(this.showKnowledge)for(let n=0;n<a.known.length;n++){if(!a.known[n])continue;const p=point(n);if(Math.hypot(p.x-a.x,p.z-a.z)<=6&&sim.visible(a,p))this.box(this.overlay,p.x-STREET_LENGTH/2,.025,p.z-6,.7,.01,.7,'#365b53');}if(this.showKnowledge)for(const id of a.memory){const s=this.config.stalls[id],p=sim.servicePoint(s);this.ring(p.x,p.z,.32,'#cdb177');}if(this.showKnowledge){const d=distanceEvidence(sim,a);if(d.from){const direct=new T.Line(new T.BufferGeometry().setFromPoints([d.from,d.to].map(p=>new T.Vector3(p.x-STREET_LENGTH/2,.13,p.z-6))),new T.LineDashedMaterial({color:'#edc37d',dashSize:.3,gapSize:.2,transparent:true,opacity:.9}));direct.computeLineDistances();this.overlay.add(direct);}}if(a.path.length&&this.showKnowledge){const d=distanceEvidence(sim,a);let pts=[d.from,...(d.route||[]).map(point)].filter(Boolean).map(p=>new T.Vector3(p.x-STREET_LENGTH/2,.15,p.z-6));this.overlay.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:'#cef073'})));}}}
 screenRay(e){let r=this.canvas.getBoundingClientRect();this.pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);this.ray.setFromCamera(this.pointer,this.camera);}
 ground(e){this.screenRay(e);let p=new T.Vector3();this.ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),p);return {x:p.x+STREET_LENGTH/2,z:p.z+6};}
 down(e){if(this.firstPerson||this.entrance)return;if(e.button!==0)return;this.screenRay(e);let hit=this.ray.intersectObjects([...this.clickables,...this.people.children],true)[0];if(hit){let data=hit.object.userData;this.controls.enabled=false;this.downPoint={x:e.clientX,y:e.clientY,data};if(data.type==='stall'&&!this.config.stalls[data.id].fixed){let p=this.ground(e),s=this.config.stalls[data.id];this.drag={id:s.id,dx:p.x-s.x,dz:p.z-s.z,original:{x:s.x,z:s.z},moved:false};}this.canvas.setPointerCapture(e.pointerId);}}
 move(e){if(this.firstPerson)return;if(this.drag){let p=this.ground(e),d=this.drag;if(Math.hypot(e.clientX-this.downPoint.x,e.clientY-this.downPoint.y)>5)d.moved=true;if(d.moved){d.x=Math.round((p.x-d.dx)*2)/2;d.z=Math.round((p.z-d.dz)*2)/2;this.stallGroups[d.id].position.set(d.x-STREET_LENGTH/2,0,d.z-6);this.onHint('Release to place · keep the central walkway clear');}return;}
 this.screenRay(e);let hit=this.ray.intersectObjects(this.clickables,false)[0];this.canvas.style.cursor=hit?'grab':'default';}
 up(e){if(this.firstPerson)return;if(this.drag){let d=this.drag;if(d.moved)this.onMove(d.id,d.x,d.z);else this.onSelect('stall',d.id);this.drag=null;}else if(this.downPoint)this.onSelect(this.downPoint.data.type,this.downPoint.data.id);this.downPoint=null;this.controls.enabled=true;}
 syncPeople(sim){while(this.personMeshes.length<sim.agents.length){const a=sim.agents[this.personMeshes.length],g=person(this,a);g.position.set(a.x-STREET_LENGTH/2,0,a.z-6);this.people.add(g);this.personMeshes.push(g);}}
 updatePovOcclusion(dt){
 const forward=new T.Vector3();if(this.firstPerson)this.povCamera.getWorldDirection(forward);
 for(const g of this.personMeshes){if(!g||(this.firstPerson&&g.userData.id===this.followId))continue;const d=new T.Vector3().subVectors(g.position,this.povCamera.position);d.y=0;const distance=d.length(),blocking=this.firstPerson&&distance<1.35&&d.dot(forward)>-.1;const target=blocking?Math.max(.06,(distance-.6)/.75):1;
 g.traverse(o=>{if(!o.isMesh||!o.material||Array.isArray(o.material))return;if(blocking&&!o.userData.povMaterial){o.userData.povMaterial=o.material.clone();o.userData.povMaterial.transparent=true;o.userData.povMaterial.depthWrite=false;o.userData.originalMaterial=o.material;}
 if(!o.userData.povMaterial)return;const m=o.userData.povMaterial;m.opacity+=(target*o.userData.originalMaterial.opacity-m.opacity)*(1-Math.exp(-dt*12));o.material=!blocking&&Math.abs(m.opacity-o.userData.originalMaterial.opacity)<.005?o.userData.originalMaterial:m;});
 }
 }
 updateRain(sim,dt){
 const raining=activeEvent(sim.config.events,sim.time)?.type==='rain';this.rainAmount=(this.rainAmount||0)+((raining?1:0)-(this.rainAmount||0))*(1-Math.exp(-dt*2));
 if(!this.rainLines&&raining){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(420*6),3));this.rainLines=new T.LineSegments(geo,new T.LineBasicMaterial({color:'#b5c8ca',transparent:true,opacity:0,depthWrite:false}));this.rainLines.frustumCulled=false;this.scene.add(this.rainLines);}
 if(raining&&!this.rainAtmosphere)this.rainAtmosphere=new RainAtmosphere(this);this.rainAtmosphere?.update(sim,dt,this.rainAmount);
 if(!this.rainLines)return;this.rainLines.visible=this.rainAmount>.01;this.rainLines.material.opacity=this.rainAmount*.32;
 const cam=this.firstPerson?this.povCamera.position:this.controls.target,p=this.rainLines.geometry.attributes.position,t=performance.now()*.001;
 for(let i=0;i<420;i++){const x=cam.x+((i*17.731)%72)-36,z=((i*3.127)%12)-6,y=7-((t*7+i*.397)%7),worldX=x+STREET_LENGTH/2,worldZ=z+6;const covered=y<3.2&&sim.config.stalls.some(s=>hasRainShelter(s)&&worldX>=s.x&&worldX<=s.x+s.w&&worldZ>=(s.fixed?-s.d:s.z<6?s.z+s.d-.75:s.z-1.15)&&worldZ<=(s.fixed?.8:s.z<6?s.z+s.d+1.15:s.z+.75));p.setXYZ(i*2,x,covered?-2:y,z);p.setXYZ(i*2+1,x-.07,covered?-2:y+.4,z+.02);}p.needsUpdate=true;
 }
 updateEventMarker(sim){const active=activeEvent(sim.config.events,sim.time),e=active?.type==='rain'?null:active;if(this.eventMarkerKey!==e?.id){if(this.eventMarker){this.scene.remove(this.eventMarker);this.eventMarker.material.map.dispose();this.eventMarker.material.dispose();this.eventMarker=null;}this.eventMarkerKey=e?.id;if(e){const c=document.createElement('canvas');c.width=512;c.height=112;const ctx=c.getContext('2d');ctx.fillStyle=e.type==='viral'?'#7d3930':'#365953';ctx.beginPath();ctx.roundRect(0,0,512,112,28);ctx.fill();ctx.fillStyle='#fff0cb';ctx.font='600 45px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(e.type==='viral'?'GOING VIRAL':`+${e.count} VISITORS`,256,56);const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;this.eventMarker=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,depthTest:false,depthWrite:false}));this.eventMarker.renderOrder=8;this.scene.add(this.eventMarker);}}
 if(!e||!this.eventMarker)return;this.eventMarker.visible=!this.firstPerson;const g=e.type==='viral'?this.stallGroups[e.stallId]:null,s=e.type==='viral'?sim.config.stalls[e.stallId]:null;this.eventMarker.position.set(g?g.position.x+s.w/2:e.entry==='west'?1-STREET_LENGTH/2:STREET_LENGTH/2-1,g?4.4:2.3,g?g.position.z+s.d/2:0);const unit=(this.camera.top-this.camera.bottom)/this.canvas.clientHeight/this.camera.zoom;this.eventMarker.scale.set(120*unit,26*unit,1);
 }
 update(sim,dt){this.entranceLife.update(dt);this.syncPeople(sim);this.animateRows(performance.now());this.updateDimensions(performance.now());const moving=this.animateCamera(performance.now());const now=performance.now()*.001;this.dynamic.traverse(o=>{const m=o.userData.motion;if(m){const playing=sim.active[m.stall].length>0,t=(now*.6+m.phase)%1;if(m.kind==='ball'){o.visible=playing;o.position.set(m.x,1+Math.sin(t*Math.PI)*1.35,m.z+(m.end-m.z)*t);}else if(m.kind==='fish'){o.position.x=m.x+Math.sin(now*.7+m.phase)*.12;o.position.z=m.z+Math.cos(now*.6+m.phase)*.08;o.rotation.y=now*.2+m.phase;}else if(m.kind==='marble'){o.position.x=m.x+(playing?Math.sin(t*12)*.25:0);o.position.z=m.z-(playing?t*1.1:0);}}if(o.userData.vapor){const a=o.userData.vapor,t=(now*.22+a.phase)%1;o.position.set(a.x+Math.sin(t*5+a.phase)*.12,a.y+t*1.25,a.z);o.scale.setScalar(.24+t*.75);o.material.opacity=Math.sin(t*Math.PI)*.22;}});
for(const s of this.config.stalls){const badge=this.stallGroups[s.id].userData.badge,count=sim.queues[s.id].length;if(badge.userData.count!==count){const c=badge.userData.canvas.getContext('2d');c.clearRect(0,0,144,96);c.fillStyle='#26342f';c.beginPath();c.roundRect(6,6,132,84,36);c.fill();c.strokeStyle=count>8?'#d69a65':'#b5b99d';c.lineWidth=3;c.stroke();c.fillStyle='#f4dfaf';c.font='600 48px sans-serif';c.textAlign='center';c.fillText(count,72,66);badge.userData.texture.needsUpdate=true;badge.userData.count=count;}
 const unit=(this.camera.top-this.camera.bottom)/this.renderer.domElement.clientHeight/this.camera.zoom;badge.scale.set(34*unit,23*unit,1);badge.visible=!this.entrance&&!this.firstPerson&&count>0&&this.camera.zoom>.7;}
 for(const a of sim.agents){let g=this.personMeshes[a.id];if(!g)continue;g.visible=sim.time>=a.spawn&&(!a.done||(this.selected?.type==='agent'&&this.selected.id===a.id));if(!g.visible)continue;const activity=a.phase==='using'&&a.target!==null?VENDORS[a.target].kind:'idle';const pose=activity==='goldfish'||activity==='balloons'?activity:'idle';for(const [name,part] of Object.entries(g.userData.poses)){part.visible=name===pose;if(name==='goldfish'){part.rotation.x=Math.sin(now*2+a.id)*.12;part.rotation.y=Math.sin(now+a.id)*.12;}else if(name==='balloons'){part.rotation.y=Math.sin(now*.9+a.id)*.09;part.position.z=Math.sin(now*4+a.id)*.02;}}g.userData.marker.visible=a.phase==='queued';let tx=a.x-STREET_LENGTH/2,tz=a.z-6,rowOffset=0,columnOffset=0;if(a.target!==null&&['queued','using','seated','unloading'].includes(a.phase)){const venue=sim.config.stalls[a.target];rowOffset=this.stallGroups[a.target].position.z-(venue.z-6);columnOffset=this.stallGroups[a.target].position.x-(venue.x-STREET_LENGTH/2);}const blend=1-Math.exp(-dt*8);g.position.x+=(tx+columnOffset-g.position.x)*blend;g.position.z+=(tz+rowOffset-g.position.z)*blend;g.position.y=a.phase==='seated'?-.18:['queued','using'].includes(a.phase)?0:Math.sin(performance.now()*.008+a.id)*.025;if(a.target!==null&&['queued','using','seated'].includes(a.phase))g.rotation.y=this.config.stalls[a.target].z<6?Math.PI:0;if(a.path.length){let p=point(a.path[0]);g.rotation.y=Math.atan2(p.x-a.x,p.z-a.z);}}
 this.updateAroma(performance.now());
 if(!moving&&!this.firstPerson)this.controls.update();this.updateFollowing(dt);this.updateFirstPerson(sim,dt);this.updateRain(sim,dt);this.updatePovOcclusion(dt);this.overlay.visible=!this.firstPerson;this.dimensions.visible=!this.firstPerson;this.updateStallActions();this.updateEventMarker(sim);this.entrance?.update(dt);this.renderer.render(this.scene,this.entrance?.camera||(this.firstPerson?this.povCamera:this.camera));}
 capture(){this.renderer.render(this.scene,this.firstPerson?this.povCamera:this.camera);return this.canvas.toDataURL('image/jpeg',.8);}
}
