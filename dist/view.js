import * as T from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {VENDORS} from './data.js';
import {point} from './sim.js';
const matCache=new Map();function mat(c,em=0){const key=c+':'+em;if(!matCache.has(key))matCache.set(key,new T.MeshStandardMaterial({color:c,roughness:.65,metalness:.12,emissive:c,emissiveIntensity:em}));return matCache.get(key);}
export class MarketView{
 constructor(canvas,onSelect,onMove,onHint){this.canvas=canvas;this.onSelect=onSelect;this.onMove=onMove;this.onHint=onHint;this.scene=new T.Scene();this.scene.background=new T.Color('#080d1b');this.scene.fog=new T.FogExp2('#080d1b',.004);this.renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});this.renderer.setPixelRatio(Math.min(devicePixelRatio,2));this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.2;
 this.camera=new T.OrthographicCamera(-45,45,30,-30,.1,300);this.controls=new OrbitControls(this.camera,canvas);this.controls.enableDamping=true;this.controls.enableRotate=true;this.controls.mouseButtons={LEFT:T.MOUSE.PAN,MIDDLE:T.MOUSE.DOLLY,RIGHT:T.MOUSE.ROTATE};this.controls.minZoom=.65;this.controls.maxZoom=2.8;this.controls.maxPolarAngle=Math.PI*.44;this.controls.minPolarAngle=Math.PI*.15;this.home();
 this.scene.add(new T.HemisphereLight('#8eaeff','#181330',2));let moon=new T.DirectionalLight('#879bef',2.7);moon.position.set(-30,60,20);moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);Object.assign(moon.shadow.camera,{left:-50,right:50,top:45,bottom:-45});moon.shadow.bias=-.001;this.scene.add(moon);
 this.static=new T.Group();this.dynamic=new T.Group();this.people=new T.Group();this.overlay=new T.Group();this.scene.add(this.static,this.dynamic,this.people,this.overlay);this.stallGroups=[];this.personMeshes=[];this.clickables=[];this.buildStreet();this.ray=new T.Raycaster();this.pointer=new T.Vector2();this.drag=null;this.selected=null;this.overlayUntil=0;
 canvas.addEventListener('pointerdown',e=>this.down(e),true);canvas.addEventListener('pointermove',e=>this.move(e));canvas.addEventListener('pointerup',e=>this.up(e));canvas.addEventListener('pointercancel',()=>{this.drag=null;this.controls.enabled=true;});window.addEventListener('resize',()=>this.resize());this.resize();}
 home(){this.camera.position.set(42,56,66);this.controls.target.set(-3,0,0);this.camera.zoom=1;this.camera.lookAt(this.controls.target);this.controls.update();}
 resize(){const w=innerWidth,h=innerHeight;this.renderer.setSize(w,h,false);const aspect=w/h;let half=aspect<1?36/aspect:39;this.camera.left=-half*aspect;this.camera.right=half*aspect;this.camera.top=half;this.camera.bottom=-half;this.camera.updateProjectionMatrix();}
 box(g,x,y,z,w,h,d,c,em=0){let m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c,em));m.position.set(x,y+h/2,z);m.castShadow=h>.3;m.receiveShadow=true;g.add(m);return m;}
 cylinder(g,x,y,z,r,h,c){let m=new T.Mesh(new T.CylinderGeometry(r,r,h,10),mat(c));m.position.set(x,y+h/2,z);m.castShadow=true;g.add(m);return m;}
 text(g,text,x,y,z,w,h,color='#fff',bg='#111b30',rot=0){let c=document.createElement('canvas');c.width=512;c.height=160;let cx=c.getContext('2d');cx.fillStyle=bg;cx.fillRect(0,0,512,160);cx.strokeStyle=color;cx.lineWidth=5;cx.strokeRect(8,8,496,144);cx.fillStyle=color;cx.textAlign='center';cx.textBaseline='middle';cx.font='800 '+(text.length>13?35:48)+'px sans-serif';cx.fillText(text,256,83,470);let tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.y=rot;g.add(m);return m;}
 glow(g,x,y,z,r,color,floor=false){if(!this.glowTexture){let c=document.createElement('canvas');c.width=c.height=128;let cx=c.getContext('2d'),gr=cx.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#ffffffaa');gr.addColorStop(.2,'#ffffff50');gr.addColorStop(1,'#ffffff00');cx.fillStyle=gr;cx.fillRect(0,0,128,128);this.glowTexture=new T.CanvasTexture(c);}
 let m;if(floor){m=new T.Mesh(new T.PlaneGeometry(r*2,r*2),new T.MeshBasicMaterial({map:this.glowTexture,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));m.rotation.x=-Math.PI/2;}else{m=new T.Sprite(new T.SpriteMaterial({map:this.glowTexture,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));m.scale.set(r,r,1);}m.position.set(x,y,z);g.add(m);return m;}
 buildStreet(){const g=this.static;
 this.box(g,0,-1.1,0,64,1,17,'#111b31');this.box(g,0,-.15,0,60,.15,12,'#263448');
 // Concrete curb and tiled service edges.
 for(let x=-30;x<30;x+=1.5){this.box(g,x,-.05,-6.35,1.43,.15,.6,'#43516a');this.box(g,x,-.05,6.35,1.43,.15,.6,'#43516a');}
 for(let x=-30;x<30;x+=2)for(let z=-5;z<6;z+=2){let line=this.box(g,x,.005,z,1.98,.008,.015,'#354158');}
 // Quiet geometric shopfronts frame the vivid market.
 const colors=['#172945','#26324e','#1e2941','#283348'];
 for(let i=0;i<10;i++){let x=-27+i*6,h=5.3+(i*7%4),b=this.box(g,x,0,-10,5.7,h,5,colors[i%4]);this.box(g,x,h,-10,5.85,.22,5.15,'#3a4560');
 for(let row=0;row<2;row++)for(let col=0;col<3;col++){let lit=(i+col+row)%3===0;this.box(g,x-1.8+col*1.8,2+row*2,-7.46,1.1,1.25,.05,lit?'#bcc3ae':'#101b31',lit?.25:0);this.box(g,x-1.8+col*1.8,2.6+row*2,-7.4,1.1,.05,.07,'#26364a');}
 this.box(g,x,0,-7.45,4.4,1.7,.1,'#101724');for(let k=0;k<8;k++)this.box(g,x, .2+k*.18,-7.36,4.4,.025,.02,'#33415a');
 this.box(g,x+1.7,h+.2,-10,.9,.7,1.2,'#52617c');this.box(g,x-2.3,0,-7.1,.2,2.5,.3,'#5e6880');
 if(i%2===0){const color=['#ff516e','#36d9d0','#fbc248'][i%3];this.text(g,['RAOHE','NIGHT BITES','TEA HOUSE','TAIPEI','OPEN LATE'][i/2],x,1.8,-7.2,4.6,.75,color);this.glow(g,x,1.9,-6.8,5,color);}
 }
 // Foreground details leave the street visible.
 for(let i=0;i<7;i++){let x=-25+i*8;this.box(g,x,0,8,2,.25,1,'#1d2c43');this.box(g,x, .25,8,1.7,.15,.8,'#655364');for(let a of [-.6,.6])this.box(g,x+a,0,8,.12,.3,.7,'#313d58');}
 for(let x of [-26,-8,10,27]){this.cylinder(g,x,0,6.1,.08,5,'#40516b');this.box(g,x,4.8,5.6,.15,.1,1.1,'#6c7d93');this.box(g,x,4.7,5.15,.6,.08,.35,'#ffe8af',3);this.glow(g,x,4.7,5.1,2.5,'#ffe8af');this.glow(g,x,.025,4.8,3.6,'#e9a75a',true);}
 this.gate(-28.8);this.gate(28.8);
 // A restrained illuminated delivery band.
 for(let x=-27;x<28;x+=3)this.box(g,x,.018,.5,1.1,.012,.04,'#456f79',.25);
 this.text(g,'RAOHE  /  TAIPEI',0,-.52,8.53,13,.65,'#6a819c','#111b31');
 }
 gate(x){let g=this.static;for(let z of [-4.5,4.5]){this.box(g,x,0,z,.6,5.2,.65,'#922b42');this.box(g,x,0,z,.85,.4,.9,'#53617a');this.box(g,x,4.8,z,.8,.5,.85,'#ffc56a',.2);}
 this.box(g,x,4.8,0,.55,.7,9.5,'#bc384d');this.box(g,x,5.5,0,1.6,.3,10.3,'#2f6869');this.box(g,x,5.8,0,1.2,.2,9.7,'#438786');for(let z of [-5.3,5.3])this.box(g,x,5.8,z,1.5,.2,.8,'#57a495');
 this.text(g,'RAOHE NIGHT MARKET',x+.3,5.15,0,7.6,.5,'#ffd66b','#892d40',Math.PI/2);
 for(let z of [-3.6,-1.8,0,1.8,3.6]){this.cylinder(g,x,3.6,z,.34,.55,'#ff4f52');this.glow(g,x,3.8,z,2,'#ff3545');this.box(g,x,3.4,z,.03,.2,.03,'#ffd060',1);}
 }
 disposeGroup(g){g.traverse(o=>{o.geometry?.dispose();if(o.material&&!Array.from(matCache.values()).includes(o.material)){if(o.material.map&&o.material.map!==this.glowTexture)o.material.map.dispose();o.material.dispose?.();}});g.clear();}
 build(config){this.config=config;this.disposeGroup(this.dynamic);this.stallGroups=[];this.clickables=[];for(const s of config.stalls)this.stall(s);this.clearOverlay();}
 stall(s){const v=VENDORS[s.id],g=new T.Group();g.position.set(s.x-30,0,s.z-6);g.userData={type:'stall',id:s.id};this.dynamic.add(g);this.stallGroups[s.id]=g;const front=s.z<6?1:-1,face=front>0?3.05:-.05;
 this.box(g,1.7,0,1.5,3.4,.25,3,'#111d30');this.box(g,1.7,.25,1.5,3.2,.9,2.7,'#465163');this.box(g,1.7,.95,1.5,3.5,.12,3.1,'#b3bec6');
 // Wheels, metal legs, food trays, luminous signage, striped awnings.
 for(let x of [.25,3.1])for(let z of [.2,2.8]){let w=this.cylinder(g,x,-.02,z,.15,.2,'#0b101a');w.rotation.x=Math.PI/2;this.box(g,x,1.05,z,.07,1.55,.07,'#8f9fb2');}
 for(let i=0;i<6;i++)this.box(g,.3+i*.56,2.55,1.5,.55,.14,3.5,i%2?v.color:'#17253b',i%2?.2:0);
 this.box(g,1.7,2.35,face,3.5,.35,.12,v.color,.7);this.text(g,v.sign,1.7,2.55,front>0?3.29:-.29,3.2,.65,v.color,'#101625',front>0?0:Math.PI);
 this.text(g,v.name.toUpperCase(),1.7,.65,front>0?2.91:.09,2.8,.4,'#e5e9e2','#20304c',front>0?0:Math.PI);
 for(let i=0;i<4;i++){this.box(g,.45+i*.8,1.09,1.7,.58,.07,.7,'#a7b3ba');for(let j=0;j<3;j++)this.cylinder(g,.35+i*.8+j*.12,1.16,1.7,.09,.09,v.category==='drink'?v.color:'#d59d54');}
 this.box(g,1.7,2.2,1.5,2.8,.05,.08,'#fff1c6',4);this.glow(g,1.7,1.8,1.5,3.3,v.color);this.glow(g,1.7,.03,front>0?3.7:-.7,3.8,v.color,true);
 if(s.id%3===0){let l=new T.PointLight(v.color,12,7,2);l.position.set(1.7,2,face);g.add(l);}
 if(v.category!=='drink'){for(let i=0;i<3;i++){let p=new T.Sprite(new T.SpriteMaterial({map:this.glowTexture,color:'#99bbdc',transparent:true,opacity:.13,depthWrite:false}));p.position.set(.8+i*.6,1.7+i*.3,1.8);p.scale.set(.7,1.2,1);p.userData.steam=i;g.add(p);}}
 g.traverse(o=>{if(o.isMesh){o.userData={type:'stall',id:s.id};this.clickables.push(o);}});
 }
 peopleFor(sim){this.disposeGroup(this.people);this.personMeshes=[];for(const a of sim.agents){let g=new T.Group(),supplier=a.type==='supplier',colors=['#f6c553','#de648c','#7bc9d5','#dcd9c9','#9f8ad2','#7bb99d'],c=supplier?'#71f4db':colors[a.id%colors.length];this.box(g,0,.45,0,.38,.52,.25,c);this.box(g,0,.98,0,.27,.28,.26,'#d6a68a');this.box(g,0,1.22,0,.29,.09,.28,supplier?'#cef175':'#202539');this.box(g,-.11,0,0,.13,.45,.15,'#26324a');this.box(g,.11,0,0,.13,.45,.15,'#26324a');if(supplier){this.box(g,0,.12,.5,.75,.16,.9,'#596e7e');this.box(g,0,.28,.5,.65,.48,.72,'#9b6f4b');this.box(g,0,.76,.5,.65,.03,.04,'#ceac6d');}else this.box(g,.29,.35,.03,.18,.3,.16,'#e4bc73');g.userData={type:'agent',id:a.id};g.traverse(o=>{o.userData={type:'agent',id:a.id};});this.people.add(g);this.personMeshes.push(g);}}
 clearOverlay(){this.disposeGroup(this.overlay);}
 ring(x,z,r,color){let m=new T.Mesh(new T.RingGeometry(r-.04,r,64),new T.MeshBasicMaterial({color,transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x-30,.04,z-6);this.overlay.add(m);}
 highlight(type,id,sim,aroma=false){this.selected={type,id};this.clearOverlay();if(type==='stall'){let s=this.config.stalls[id];this.ring(s.x+1.7,s.z+1.5,2.5,VENDORS[id].color);if(aroma){this.ring(s.x+1.7,s.z+1.5,s.aroma,VENDORS[id].color);this.overlayUntil=performance.now()+2200;}}
 if(type==='agent'){const a=sim.agents[id];this.ring(a.x,a.z,6,'#55cabb');if(a.path.length){let pts=[new T.Vector3(a.x-30,.1,a.z-6),...a.path.map(n=>{let p=point(n);return new T.Vector3(p.x-30,.1,p.z-6);})];this.overlay.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:'#cef073'})));}}}
 screenRay(e){let r=this.canvas.getBoundingClientRect();this.pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);this.ray.setFromCamera(this.pointer,this.camera);}
 ground(e){this.screenRay(e);let p=new T.Vector3();this.ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),p);return {x:p.x+30,z:p.z+6};}
 down(e){if(e.button!==0)return;this.screenRay(e);let hit=this.ray.intersectObjects([...this.clickables,...this.people.children],true)[0];if(hit){let data=hit.object.userData;this.controls.enabled=false;this.downPoint={x:e.clientX,y:e.clientY,data};if(data.type==='stall'){let p=this.ground(e),s=this.config.stalls[data.id];this.drag={id:s.id,dx:p.x-s.x,dz:p.z-s.z,original:{x:s.x,z:s.z},moved:false};}this.canvas.setPointerCapture(e.pointerId);}}
 move(e){if(this.drag){let p=this.ground(e),d=this.drag;if(Math.hypot(e.clientX-this.downPoint.x,e.clientY-this.downPoint.y)>5)d.moved=true;if(d.moved){d.x=Math.round((p.x-d.dx)*2)/2;d.z=Math.round((p.z-d.dz)*2)/2;this.stallGroups[d.id].position.set(d.x-30,0,d.z-6);this.onHint('Release to place · keep the central walkway clear');}return;}
 this.screenRay(e);let hit=this.ray.intersectObjects(this.clickables,false)[0];this.canvas.style.cursor=hit?'grab':'default';}
 up(e){if(this.drag){let d=this.drag;if(d.moved)this.onMove(d.id,d.x,d.z);else this.onSelect('stall',d.id);this.drag=null;}else if(this.downPoint)this.onSelect(this.downPoint.data.type,this.downPoint.data.id);this.downPoint=null;this.controls.enabled=true;}
 update(sim,dt){for(const a of sim.agents){let g=this.personMeshes[a.id];if(!g)continue;g.visible=sim.time>=a.spawn&&!a.done;if(!g.visible)continue;let tx=a.x-30,tz=a.z-6;const blend=Math.min(1,dt*8);g.position.x+=(tx-g.position.x)*blend;g.position.z+=(tz-g.position.z)*blend;g.position.y=a.phase==='queued'?0:Math.sin(performance.now()*.008+a.id)*.025;if(a.path.length){let p=point(a.path[0]);g.rotation.y=Math.atan2(p.x-a.x,p.z-a.z);}}
 if(this.overlayUntil&&performance.now()>this.overlayUntil){this.overlayUntil=0;if(this.selected?.type==='stall')this.highlight('stall',this.selected.id,sim);}
 this.controls.update();this.renderer.render(this.scene,this.camera);}
 capture(){this.renderer.render(this.scene,this.camera);return this.canvas.toDataURL('image/jpeg',.8);}
}
