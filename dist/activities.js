import * as T from 'three';
import {mat} from './view.js';
import {footprint} from './data.js';
export function activityStall(view,root,s,v){const {w,d}=footprint(s),g=new T.Group();g.position.set(w/2,0,d/2);if(s.z>=6)g.rotation.y=Math.PI;root.add(g);
 const B=(x,y,z,a,b,c,col,e=0)=>view.box(g,x,y,z,a,b,c,col,e),C=(x,y,z,r,h,col)=>view.cylinder(g,x,y,z,r,h,col),S=(x,y,z,r,col)=>{let m=new T.Mesh(new T.SphereGeometry(r,12,8),mat(col));m.position.set(x,y,z);g.add(m);return m;};
 const cream='#e8d3a2',red='#ae3f31',steel='#9caaa1',wood='#92714d',zFront=d/2-.15;
 B(0,0,0,w,.12,d,'#5c5b50');B(0,.12,-d/2+.08,w,2.4,.15,v.color);for(const x of [-w/2+.08,w/2-.08]){B(x,0,0,.08,.45,d,wood);for(let z of [-d/2,d/2])B(x,.45,z,.08,2.3,.08,wood);}
 B(0,2.65,-d/2+.4,w+.1,.12,.9,cream);view.text(g,v.original,0,2.6,-d/2+.2,Math.min(w-.25,4),.6,cream,v.color);view.text(g,v.name.replace(/ · \d+/,''),0,.65,zFront+.08,Math.min(w-.3,3.8),.35,cream,'#4d4938');
 if(v.kind==='basketball'){
  // Two lanes: netted enclosure, backboards, rims, sloping ball returns.
  for(let slot=0;slot<s.capacity;slot++){let x=-w/2+w*(slot+.5)/s.capacity,lane=slot;B(x,1.8,-d/2+.22,1.25,.85,.1,cream);B(x,2.02,-d/2+.29,.43,.32,.015,red);let rim=new T.Mesh(new T.TorusGeometry(.28,.035,6,16),mat('#d76c32'));rim.rotation.x=Math.PI/2;rim.position.set(x,1.95,-d/2+.62);g.add(rim);for(let k=0;k<8;k++){let a=k*Math.PI/4;B(x+Math.sin(a)*.22,1.61,-d/2+.62+Math.cos(a)*.22,.015,.32,.015,cream);}let ramp=B(x,.55,0,2,.07,d*.72,'#48755b');ramp.rotation.x=-.18;for(let i=0;i<3;i++){let ball=S(x-.4+i*.36,.78,zFront-.5,.16,'#d58b43');B(x-.4+i*.36,.77,zFront-.335,.012,.12,.015,'#60452d');}let flying=S(x,1,zFront-.5,.16,'#d58b43');flying.userData.motion={kind:'ball',stall:s.id,x,z:zFront-.5,end:-d/2+.62,phase:lane>0?.5:0};view.text(g,'00',x,2.42,-d/2+.2,.5,.23,'#ffd578','#252b25');}
  for(let i=0;i<9;i++){let z=-d/2+i*d/8;for(let x of Array.from({length:s.capacity+1},(_,j)=>-w/2+.12+j*(w-.24)/s.capacity))B(x,.55,z,.025,1.8,.025,steel);}for(let y of [.9,1.4,1.9])B(0,y,0,.025,.025,d,steel);
 }else if(v.kind==='balloons'){
  B(0,.45,zFront,w-.2,.65,.45,wood);for(let row=0;row<3;row++)for(let col=0;col<8;col++){let x=-w*.39+col*w*.11,y=.9+row*.49,z=-d/2+.3;let b=S(x,y,z,.18,['#d64e37','#e3bb4d','#779a7b','#d7d3bb'][ (col+row)%4]);b.scale.y=1.2;B(x,y-.3,z,.013,.16,.013,cream);}
  for(let slot=0;slot<s.capacity;slot++){let x=-w/2+w*(slot+.5)/s.capacity;B(x,1.15,zFront-.1,.13,.1,.65,'#525b54');B(x,1.04,zFront+.12,.1,.2,.15,wood);B(x,.2,zFront-.35,.06,.85,.06,steel);}for(let i=0;i<5;i++){S(-w*.38+i*.38,2.15,-d/2+.35,.12,cream);B(-w*.38+i*.38,2.02,-d/2+.35,.22,.14,.17,'#d9b18c');}
 }else if(v.kind==='goldfish'){
  B(0,.18,.1,w-.45,.35,d-.6,'#6f8d86');B(0,.54,.1,w-.65,.02,d-.8,'#64aaa0',.18);for(let k=0;k<16;k++){let x=Math.sin(k*2.3)*w*.34,z=.1+Math.cos(k*3.1)*d*.29;let fish=S(x,.59,z,.07,k%3?'#d6723b':'#dfc890');fish.scale.set(1.8,.5,.8);fish.userData.motion={kind:'fish',stall:s.id,x,z,phase:k};B(x-.14,.58,z,.1,.02,.1,'#d6723b');}for(let slot=0;slot<s.capacity;slot++){let x=-w/2+w*(slot+.5)/s.capacity;C(x,.15,zFront,.23,.3,'#b94f3b');C(x,.57,zFront-.22,.16,.025,cream);B(x,.56,zFront-.02,.025,.025,.36,wood);}view.text(g,'SCOOP & RETURN',0,1.5,-d/2+.18,2,.3,cream,'#37594b');
 }else if(v.kind==='bird'){
  B(0,.1,.3,2,.72,1,wood);B(0,.83,.3,2.1,.04,1.1,'#873b30');for(let i=0;i<5;i++)B(-.6+i*.21,.88,.6,.16,.02,.27,cream);
  C(-.55,.89,-.05,.4,.05,'#b99958');C(-.55,1.68,-.05,.32,.06,'#b99958');for(let k=0;k<10;k++){let a=k*Math.PI/5;C(-.55+Math.cos(a)*.34,.94,-.05+Math.sin(a)*.34,.012,.75,'#d8ba70');}B(-.55,1.15,-.05,.65,.025,.025,wood);S(-.55,1.28,-.05,.11,'#e9d9a2');S(-.48,1.37,.01,.075,'#e9d9a2');B(-.42,1.35,.07,.07,.04,.04,'#c9843c');C(.6,.88,.15,.12,.13,cream);view.text(g,'鳥卦',.65,1.65,-d/2+.17,.6,.8,cream,red);
 }else if(v.kind==='clothes'){
  for(let row=0;row<2;row++){let z=-.65+row*1.3;for(let x of [-w*.38,w*.38])C(x,.1,z,.025,1.8,steel);B(0,1.9,z,w*.8,.04,.04,steel);for(let k=0;k<7;k++){let x=-w*.32+k*w*.105,c=['#ded5b3','#977456','#526b70','#ac4940','#64845d'][k%5];B(x,1.12,z,.35,.6,.12,c);B(x,1.62,z,.6,.16,.12,c);B(x,1.78,z,.02,.13,.02,wood);}}
  B(w*.36,.1,zFront,.6,.5,.6,wood);for(let k=0;k<4;k++)B(w*.36,.62+k*.07,zFront,.5,.06,.45,['#597789','#d0baa1'][k%2]);
 }else if(v.kind==='pinball'){
  for(let i=0;i<s.capacity;i++){let x=-w/2+w*(i+.5)/s.capacity;B(x,.2,.1,1.15,.65,1.8,red);let board=B(x,.92,.1,1,.07,1.65,'#d1b775');board.rotation.x=-.12;for(let j=0;j<15;j++)C(x+Math.sin(j*2)*.39,1.02,-.5+(j%5)*.28,.025,.07,steel);for(let j=0;j<4;j++)C(x-.33+j*.22,1.02,-.65,.08,.025,'#426650');const marble=S(x,1.08,.5,.045,cream);marble.userData.motion={kind:'marble',stall:s.id,x,z:.5,phase:i};view.text(g,'10  20  50',x,1.3,-.9,.9,.2,cream,'#374b42');B(x,.76,1.08,.7,.2,.1,'#76664b');}
 }else if(v.kind==='piercing'){
  B(-.55,.15,.2,.7,.5,.8,'#7d6856');B(-.55,.65,-.1,.7,.75,.15,cream);B(.65,.1,.3,.7,.8,.55,steel);B(.65,.93,.3,.6,.03,.45,cream);for(let k=0;k<5;k++)C(.45+k*.09,.98,.3,.02,.02,'#d3aa59');B(.65,1.02,.1,.25,.25,.13,'#dfd9c8');C(-.95,.1,-.4,.03,1.7,steel);C(-.95,1.8,.1,.18,.06,cream);view.text(g,'EARRING DISPLAY',0,1.9,-d/2+.17,2,.35,cream,'#574e41');for(let k=0;k<6;k++){C(-.55+k*.22,1.4,-d/2+.2,.05,.1,'#d1b278');}
 }
 // Stall keeper and small working light.
 B(w*.35,.1,-d*.3,.33,.8,.28,'#435d50');B(w*.35,.9,-d*.3,.24,.28,.23,'#c79570');B(w*.35,1.17,-d*.3,.27,.08,.25,'#3c342e');B(0,2.3,-d/2+.3,w*.65,.04,.04,'#ffe4a7',1.4);view.lantern(g,-w/2+.2,2.2,zFront,.16);
}
export function fixedShop(view,g,s,v){const w=s.w,d=s.d;view.box(g,w/2,0,d/2,w,.12,d,'#a49579');view.box(g,w/2,.13,.06,w,2.1,.1,'#333e36');view.text(g,v.original,w/2,2.3,d-.05,w-.2,.5,'#f3d9a0',v.color);view.box(g,w/2,2,d/2,w-.1,.05,.04,'#ffedbe',1.5);
 for(let x of [.15,w-.15])view.box(g,x,0,d/2,.14,2.5,d,'#9f8a69');
 if(v.kind==='clothes'){for(let k=0;k<8;k++){let x=.5+k*.6,c=['#c19c70','#b34e3c','#587968','#e7d4af'][k%4];view.box(g,x,.7,.4,.38,.7,.15,c);view.box(g,x,1.26,.4,.63,.17,.15,c);view.box(g,x,1.45,.4,.02,.18,.02,'#c1b09a');}view.box(g,w/2,1.65,.4,w-.6,.03,.03,'#bcc2b1');}
 else if(v.kind==='tea'){view.box(g,w/2,.15,.8,w-.7,.8,.6,'#7f583d');for(let k=0;k<8;k++)view.cylinder(g,.55+k*.6,1,.6,.16,.4,['#9b793f','#70845d'][k%2]);view.text(g,'TEA • 茶',w/2,1.7,.4,2,.4,'#e8d6ae','#3f5541');}
 else{view.box(g,w*.35,.1,.6,.8,.55,.65,'#84725a');view.box(g,w*.35,.65,.3,.8,.7,.12,'#dec8a8');view.box(g,w*.7,.4,.6,.8,.7,.3,'#a8b4ac');view.text(g,'EARRINGS',w*.7,1.6,.2,1.6,.35,'#e5c98e','#514a3d');}
}
export function diningArea(view,g,s){if(!s.seats)return;for(let i=0;i<Math.min(2,s.seats);i++){const x=4.3+i*1.45;view.cylinder(g,x,.1,s.d/2,.055,.65,'#92988c');view.cylinder(g,x,.76,s.d/2,.48,.07,'#d7cbb0');view.cylinder(g,x,.84,s.d/2,.13,.08,'#ece0c3');}for(let slot=0;slot<s.seats;slot++){const x=4.3+slot%2*1.45,z=.7+Math.floor(slot/2)*1.7;view.box(g,x,.05,z,.36,.37,.36,'#b44231');view.box(g,x,.42,z,.42,.06,.42,'#cf5138');}view.text(g,'DINE IN · '+s.seats+' SEATS',5,1.35,s.z<6?s.d-.1:.1,2.2,.3,'#eee0b8','#5a5842',s.z<6?0:Math.PI);}
