import * as T from 'three';

// Entrance scenery stays outside the simulated street and the cinematic corridor.
export function buildEntranceGate(view,x){
 const g=view.static,box=(...a)=>view.box(g,...a);
 const gold='#dca64d',red='#a73324',tile='#bd6037';
 const material=new T.MeshStandardMaterial({color:gold,metalness:.55,roughness:.32});
 const bulbMaterial=new T.MeshBasicMaterial({color:'#ffe4a0'});
 const bulbGeometry=new T.SphereGeometry(.055,6,5);
 function bulb(px,y,z){const m=new T.Mesh(bulbGeometry,bulbMaterial);m.position.set(px,y,z);g.add(m);}
 function trim(points,r=.045){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));const m=new T.Mesh(new T.TubeGeometry(curve,28,r,6,false),material);g.add(m);}
 function sign(text,px,y,z,w,h,bg='#70251e',color='#ffedba',vertical=false,rotation=-Math.PI/2){
  const c=document.createElement('canvas');c.width=Math.round(w*220);c.height=Math.round(h*220);
  const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);ctx.strokeStyle=color;ctx.lineWidth=4;ctx.strokeRect(9,9,c.width-18,c.height-18);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;
  const title=text==='AFTER DARK'||text==='NIGHT MARKET';
  let size=vertical?Math.min(c.width*.65,c.height/(text.length+1)):c.height*(title?.94:.68);ctx.font=`700 ${size}px sans-serif`;
  if(vertical){[...text].forEach((s,i)=>ctx.fillText(s,c.width/2,c.height*(i+1)/(text.length+1)));}
  else{while(ctx.measureText(text).width>c.width*.88){size-=1;ctx.font=`700 ${size}px sans-serif`;}ctx.fillText(text,c.width/2,c.height*.52);}
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=Math.min(8,view.renderer.capabilities.getMaxAnisotropy());
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,side:T.DoubleSide}));mesh.position.set(px,y,z);mesh.rotation.y=rotation;g.add(mesh);
 }
 for(const z of [-4.7,4.7]){
  box(x,0,z,1.05,.48,1.05,'#a19b84');box(x,.48,z,.73,5.4,.73,red);
  for(const y of [.55,1,4.1,4.5])box(x,y,z,.84,.12,.84,gold);
  // Gilded column medallions and lattice panels.
  for(const side of [-1,1]){
   for(let y=1.45;y<3.9;y+=.45)trim([[x+side*.39,y,z],[x+side*.39,y+.2,z-.2],[x+side*.39,y+.4,z],[x+side*.39,y+.2,z+.2],[x+side*.39,y,z]],.025);
   for(let y=.9;y<4.5;y+=.24)for(const edge of [-.32,.32])bulb(x+side*.43,y,z+edge);
  }
 }
 box(x,4.55,0,1.05,1.55,10.3,red);
 for(const side of [-1,1]){
  const face=x+side*.55;
  // Separate, aspect-correct title panels keep English lettering undistorted.
  sign('AFTER DARK',face,5.59,0,5.9,.74,'#70251e','#ffedba',false,side*Math.PI/2);sign('NIGHT MARKET',face,4.91,0,5.3,.6,'#70251e','#ffedba',false,side*Math.PI/2);
  for(const z of [-4,4]){
   const ring=new T.Mesh(new T.TorusGeometry(.46,.055,8,28),material);ring.rotation.y=Math.PI/2;ring.position.set(face,5.3,z);g.add(ring);
   trim([[face,5,z-.3],[face,5.6,z-.25],[face,5.4,z+.2],[face,5.05,z],[face,5.3,z-.13]],.055);
  }
  for(const direction of [-1,1])for(let i=0;i<3;i++){
   const z=direction*(3.1+i*.2);trim([[face,4.7,z],[face,5.25,z-direction*.35],[face,5.85,z]],.035);
  }
  for(let z=-5;z<=5;z+=.24){bulb(face,4.62,z);bulb(face,6,z);}
 }
 // Two curved, tiled roof tiers with lifted corners and illuminated eaves.
 for(const [base,span,depth] of [[6.12,11.8,3.1],[7.08,8.7,2.35]]){
  for(let z=-span/2;z<=span/2;z+=.24){
   const lift=.5*Math.pow(Math.abs(z)/(span/2),6);
   for(let k=0;k<6;k++){
    const d=depth-k*.27,y=base+k*.105+lift;
    box(x,y,z,d,.105,.225,tile);
   }
   for(const side of [-1,1])bulb(x+side*(depth/2+.025),base+lift+.03,z);
  }
  for(const side of [-1,1])trim(Array.from({length:25},(_,i)=>{const z=-span/2+span*i/24;return[x+side*depth/2,base+.1+.5*Math.pow(Math.abs(z)/(span/2),6),z];}),.065);
  trim([[x,base+.65,-span/2],[x,base+.7,0],[x,base+.65,span/2]],.09);
  for(const z of [-span/2,span/2])trim([[x,base+.65,z],[x,base+.95,z+Math.sign(z)*.3],[x,base+1.12,z+Math.sign(z)*.2]],.075);
 }
 for(const z of [-3.8,-2.4,2.4,3.8])view.lantern(g,x-.35,4.05,z,.3);
 const light=new T.PointLight('#ffc078',45,22,2);light.position.set(x-3,5,0);g.add(light);
 if(x>0)return;
 // Dense street-edge shops frame the gateway; the centre remains open for Start.
 for(const side of [-1,1]){
  const z=side*8.7;
  box(x-2.0,0,z,5.4,9,4.8,side<0?'#675d4f':'#626754');
  for(let floor=0;floor<2;floor++)for(let col=0;col<3;col++){
   const wz=z-1.55+col*1.55;box(x-4.73,4.3+floor*2,wz,.06,1.35,1.05,'#c2ac74',.12);
   for(let j=-.35;j<=.36;j+=.35)box(x-4.8,4.3+floor*2,wz+j,.07,1.35,.035,'#343b36');
  }
  box(x-4.74,.15,z,.05,2.8,4.3,'#282b25');
  sign(side<0?'胡椒餅 · PEPPER BUNS':'台灣茶 · TAIWAN TEA',x-4.8,3.3,z,4.6,.65,side<0?'#842d21':'#35614a');
  sign(side<0?'現烤胡椒餅':'手搖珍珠奶茶',x-4.9,6.1,z+side*1.75,.95,4.3,side<0?'#f0d99b':'#dfb946','#643021',true);
  for(let j=0;j<10;j++)box(x-5.0,2.85,z-2.2+j*.44,1.2,.12,.44,j%2?'#e6d0a4':side<0?'#a74730':'#427453');
  box(x-5.05,0,z,1,1.1,3.7,'#7a5840');box(x-5.05,1.1,z,1.2,.12,3.9,'#c7b78f');
  for(let j=0;j<8;j++){const zz=z-1.4+j*.4;view.cylinder(g,x-5.1,1.22,zz,.12,side<0?.13:.35,side<0?'#c59051':'#b9a176');}
  view.lantern(g,x-5.5,2.3,z-1.65,.26);view.lantern(g,x-5.5,2.3,z+1.65,.26);

  if(side<0){
   sign('現烤胡椒餅',x-2.8,5.1,-6.27,1.15,3.8,'#efdab0','#793825',true,0);
   sign('傳承老店',x-.8,6.7,-6.26,1.15,2.9,'#9f3624','#ffe7ad',true,0);
   sign('手工現做',x-2.2,2.8,-6.25,3,.6,'#385a45','#ffe7ad',false,0);
   for(let k=0;k<6;k++)box(x-4.3+k*.65,2.25,-6, .65,.14,1,k%2?'#c34b31':'#e7d3a6');
   view.lantern(g,x-3.6,1.85,-5.8,.25);
  }
  sign(side<0?'古早味':'夜市小吃',x-5.65,1.4,z-side*2.2,.65,1.9,'#c5a760','#663523',true);
 }
}
