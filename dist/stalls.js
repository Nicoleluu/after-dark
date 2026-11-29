import * as T from 'three';
import {mat} from './view.js';
// Counter coordinates face +Z. Rotate the complete workspace toward the aisle.
export function dressStall(view,root,s,v){
 const g=new T.Group();g.position.set(1.7,0,1.5);g.rotation.y=s.z<6?0:Math.PI;root.add(g);
 const B=(x,y,z,w,h,d,c,e=0)=>view.box(g,x,y,z,w,h,d,c,e), C=(x,y,z,r,h,c)=>view.cylinder(g,x,y,z,r,h,c);
 const cream='#f2dfb3',steel='#b5b9ae',dark='#333c38',wood='#b48549',gold='#dba346';
 const sphere=(x,y,z,rx,ry,rz,c)=>{let o=new T.Mesh(new T.SphereGeometry(1,12,8),mat(c));o.position.set(x,y,z);o.scale.set(rx,ry,rz);g.add(o);return o;};
 const rod=(a,b,r,c)=>{let d=new T.Vector3(...b).sub(new T.Vector3(...a)),o=C(...a,r,d.length(),c);o.position.copy(new T.Vector3(...a).addScaledVector(d,.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;};
 const tray=(x,z,w=.7,d=.5)=>{B(x,1.13,z,w,.06,d,steel);for(let side of [-1,1])B(x+side*w/2,1.16,z,.035,.08,d,steel);};
 const bun=(x,y,z,r=.13)=>{sphere(x,y,z,r,r*.7,r,cream);for(let k=0;k<5;k++)sphere(x+Math.sin(k*2)*r*.55,y+r*.63,z+Math.cos(k*2)*r*.5,.012,.009,.019,'#ad7836');};
 const bowl=(x,y,z,r=.22,c=cream)=>{C(x,y,z,r,.14,c);C(x,y+.14,z,r*.85,.015,'#805a32');};
 const steam=(x,y,z)=>{view.glow(g,x,y,z,.01,'#ffffff');for(let k=0;k<4;k++){let o=new T.Sprite(new T.SpriteMaterial({map:view.glowTexture,color:'#fff4db',transparent:true,depthWrite:false,opacity:0}));o.userData.vapor={x,y,z,phase:k*.25+s.id*.037};g.add(o);}};
 const cup=(x,y,z,milk=true)=>{C(x,y,z,.095,.28,milk?'#c59d69':'#e8a44c');C(x,y+.28,z,.105,.025,cream);rod([x+.02,y+.28,z],[x+.065,y+.5,z],.014,'#b63e2c');if(milk)for(let k=0;k<5;k++)sphere(x+Math.sin(k*1.3)*.078,y+.05,z+Math.cos(k*1.3)*.078,.023,.025,.023,'#342622');};
 const kind=v.kind||['buns','ribs','jelly','papaya','balls','juice','squid','almond','tempura','candy','fruit','scallop'][v.sampleId];
 const names={buns:'炭烤胡椒餅',ribs:'藥燉排骨',jelly:'仙草豆花',papaya:'木瓜牛奶',balls:'現炸地瓜球',juice:'現打果汁',squid:'炭烤魷魚',almond:'杏仁豆腐',tempura:'天婦羅蝦捲',candy:'手工龍鬚糖',fruit:'鮮切水果',scallop:'干貝燒',tofu:'現炸臭豆腐',tea:'珍珠奶茶'};
 // Open workspace: low cupboard, narrow counter, visible cook and side equipment.
 B(0,.05,0,3.35,.16,2.9,'#645d4d');B(kind==='buns'?.8:0,.2,.58,kind==='buns'?1.5:3.2,.88,1.35,kind==='tea'?'#426c55':steel);B(kind==='buns'?.8:0,1.08,.58,kind==='buns'?1.55:3.35,.07,1.45,steel);
 for(let x of [-1.35,1.35]){B(x,.2,1.28,.06,.85,.04,dark);B(x,0,-1.3,.07,2.7,.07,steel);B(x,0,1.3,.07,2.7,.07,steel);}
 for(let x of (kind==='buns'?[.8]:[-.8,.2])){B(x,.4,1.27,.8,.55,.035,kind==='tea'?'#39604d':'#88928b');B(x,.76,1.31,.2,.035,.035,dark);}
 // Short canvas canopy leaves the food visible from an elevated camera.
 for(let i=0;i<8;i++){B(-1.48+i*.42,2.7,-1,.41,.1,1.05,i%2?cream:v.color);B(-1.48+i*.42,2.49,-.48,.41,.23,.05,i%2?cream:v.color);}
 B(0,2.42,-1.38,3.4,.62,.12,wood);view.text(g,names[kind],0,2.73,-1.45,3.25,.62,cream,v.color,Math.PI);
 view.text(g,names[kind],0,2.73,-1.30,3.25,.62,cream,v.color);
 view.text(g,v.name.replace(/ · \d+/,''),0,.69,1.31,2.5,.38,cream,'#554432');
 B(0,2.34,-.55,2.5,.05,.06,'#fff0bf',2);if(s.id%6===0){const light=new T.PointLight('#ffdfaa',7,6,2);light.position.set(0,2,.5);g.add(light);}view.lantern(g,-1.48,2.13,.55,.17);
 // A hanging side flag gives each stand a readable silhouette from the street.
 view.text(g,v.sign,1.49,2.05,.4,.62,.9,cream,v.color);rod([1.48,2.6,.35],[1.48,2.6,1.05],.025,steel);
 let tool='ladle',workX=-.48;
 if(kind==='buns'){
  // Thick clay tandoor, dark mouth, ember bed and buns around its inner wall.
  C(-.78,.25,.62,.63,.92,'#9a6442');C(-.78,1.17,.62,.66,.1,'#c28a55');C(-.78,1.28,.62,.5,.018,'#30231c');B(-.78,.48,1.24,.38,.26,.025,'#30231c');B(-.78,.5,1.26,.26,.06,.025,'#dc6d29',.6);for(let k=0;k<3;k++)C(-.78,.48+k*.25,.62,.64,.025,'#54443a');C(-.78,1.3,.62,.23,.015,'#d96324');
  for(let k=0;k<11;k++){let a=k*Math.PI*2/11;bun(-.78+Math.sin(a)*.4,1.32,.62+Math.cos(a)*.4,.105);}
  tray(.7,.75,.95,.7);for(let i=0;i<3;i++)for(let j=0;j<3;j++)bun(.4+i*.28,1.27,.5+j*.23);
  for(let k=0;k<3;k++){C(.75,1.16+k*.12,-.05,.36,.08,wood);C(.75,1.24+k*.12,-.05,.32,.025,cream);}steam(-.78,1.5,.62);tool='paddle';
 }else if(kind==='tofu'||kind==='balls'||kind==='tempura'){
  B(-.65,1.14,.65,1.3,.18,.9,dark);B(-.65,1.33,.65,1.14,.02,.75,'#896326');
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){let x=-1.05+i*.27,z=.4+j*.24;if(kind==='balls')sphere(x,1.4,z,.1,.1,.1,gold);else B(x,1.35,z,.2,.1,kind==='tofu'?.19:.1,gold);}
  rod([-.1,1.4,.7],[.3,1.85,-.1],.035,dark);B(-.65,2.1,.2,1.5,.24,.9,steel);B(-.65,2.34,-.15,.3,.65,.3,steel);
  bowl(.65,1.16,.45,.3,'#82966a');for(let i=0;i<7;i++)B(.5+i%3*.12,1.32,.3+Math.floor(i/3)*.14,.1,.06,.12,'#e5d7a6');
  tray(.7,1,.7,.4);for(let k=0;k<3;k++){B(.45+k*.25,1.22,1,.2,.07,.24,cream);B(.45+k*.25,1.29,1,.14,.12,.16,gold);}steam(-.6,1.48,.65);tool='skimmer';
 }else if(kind==='tea'||kind==='papaya'||kind==='juice'){
  for(let i=0;i<3;i++){C(-1+i*.56,1.14,-.15,.22,.65,kind==='tea'?steel:['#e2ad57','#e3cf86','#9bab57'][i]);C(-1+i*.56,1.79,-.15,.23,.05,dark);B(-1+i*.56,1.33,.1,.06,.06,.13,dark);}
  if(kind==='tea'){C(1.35,1.83,.88,.19,.43,'#c59d69');C(1.35,2.26,.88,.21,.035,cream);rod([1.35,2.29,.88],[1.4,2.62,.88],.025,'#b63e2c');for(let k=0;k<8;k++)sphere(1.35+Math.sin(k)*.17,1.9,.88+Math.cos(k)*.17,.035,.035,.035,'#342622');B(.92,1.15,.28,.6,.15,.6,'#a63e30');B(.92,1.3,.05,.6,.55,.19,'#a63e30');B(.92,1.83,.28,.6,.13,.55,steel);let roll=C(.92,2,.1,.22,.4,cream);roll.rotation.z=Math.PI/2;cup(.92,1.3,.36);bowl(-1.08,1.16,.8,.23,dark);}else{B(.9,1.15,.25,.4,.18,.4,'#59735a');C(.9,1.33,.25,.18,.5,'#e7ae69');C(.9,1.83,.25,.2,.04,dark);for(let k=0;k<3;k++)sphere(-1+k*.25,1.3,.7,.13,.2,.13,kind==='papaya'?'#d48536':'#739446');}
  for(let i=0;i<4;i++)cup(-.35+i*.27,1.16,.95,kind==='tea');for(let k=0;k<5;k++)C(1.3,1.15+k*.07,.95,.1,.08,cream);tool='shaker';workX=.45;
 }else if(kind==='ribs'){
  for(let x of [-.8,.45]){C(x,1.13,.35,.44,.48,steel);C(x,1.61,.35,.4,.015,'#63442c');for(let k=0;k<5;k++)B(x-.23+k*.1,1.63,.35,.07,.035,.23,'#c5a474');for(let a of [-1,1])B(x+a*.49,1.4,.35,.15,.07,.15,dark);steam(x,1.7,.35);}for(let k=0;k<4;k++)bowl(-.9+k*.6,1.15,1,.19);tool='ladle';
 }else if(kind==='squid'||kind==='scallop'){
  B(0,1.14,.6,2.5,.16,.85,'#473c32');for(let k=0;k<14;k++)B(-1.15+k*.18,1.31,.6,.025,.025,.82,steel);
  for(let k=0;k<4;k++){let x=-.9+k*.6;if(kind==='squid'){sphere(x,1.4,.45,.16,.07,.3,'#b87950');for(let j=0;j<5;j++)rod([x-.12+j*.06,1.4,.7],[x-.18+j*.09,1.38,1.05],.025,'#d6a279');rod([x,1.39,.2],[x,1.39,1.2],.012,wood);}else{sphere(x,1.39,.6,.22,.04,.23,cream);sphere(x,1.44,.6,.12,.07,.12,gold);for(let j=0;j<3;j++)B(x-.08+j*.08,1.51,.6,.025,.015,.14,'#74502c');}}steam(0,1.5,.6);tool='tongs';
 }else if(kind==='fruit'){
  for(let row=0;row<2;row++)for(let col=0;col<3;col++){let x=-1+col*.95,z=.25+row*.65;B(x,1.14,z,.85,.13,.55,'#557747');for(let i=0;i<3;i++)for(let j=0;j<2;j++)sphere(x-.25+i*.24,1.4,z-.12+j*.24,.12,.12,.12,['#d98732','#8aa14b','#d7b44d'][col]);}sphere(1.08,1.55,-.45,.23,.28,.23,'#547342');tool='knife';
 }else if(kind==='candy'){
  C(-.45,1.14,.55,.67,.06,wood);C(-.45,1.2,.55,.6,.015,cream);for(let k=0;k<14;k++){let t=k*.3;rod([-.9+t*.1,1.24,.3],[.05+t*.1,1.24,.85],.009,'#fff2d6');}tray(.8,.7,.65,.8);for(let i=0;i<3;i++)for(let j=0;j<2;j++)sphere(.65+j*.24,1.28,.45+i*.25,.1,.07,.12,cream);tool='pull';
 }else{
  for(let i=0;i<4;i++){let x=-1.05+i*.65;C(x,1.14,.4,.27,.15,steel);C(x,1.29,.4,.24,.015,['#342a25','#e8d4a4','#a45631','#ac7943'][i]);for(let j=0;j<4;j++)B(x-.12+j%2*.16,1.31,.3+Math.floor(j/2)*.16,.1,.045,.1,kind==='jelly'?'#44352e':cream);}for(let k=0;k<4;k++)bowl(-1+k*.65,1.15,1,.2);tool='ladle';
 }
 // Apron, split legs, cap, ears, eyes, bent working arms and a food-specific utensil.
 const vx=.05,vz=-.73;for(let x of [-.12,.12])B(vx+x,.15,vz,.16,.47,.19,'#353c3a');B(vx,.61,vz,.48,.6,.32,cream);B(vx,.57,vz+.18,.4,.55,.035,v.color);B(vx,1.22,vz,.29,.32,.28,'#c99670');B(vx,1.5,vz,.36,.1,.33,cream);B(vx,1.51,vz+.19,.36,.035,.13,cream);for(let x of [-.075,.075])B(vx+x,1.38,vz+.146,.025,.035,.015,'#332d28');
 rod([vx-.25,1.1,vz],[workX-.25,.98,-.35],.085,cream);rod([workX-.25,.98,-.35],[workX,1.35,.1],.06,'#c99670');rod([vx+.25,1.1,vz],[.6,1,-.3],.085,cream);rod([.6,1,-.3],[.65,1.32,.1],.06,'#c99670');
 if(tool==='shaker'){C(.65,1.3,.1,.1,.35,steel);}else{rod([workX,1.35,.1],[workX-.12,1.2,.6],.022,wood);if(tool==='paddle')B(workX-.12,1.2,.65,.17,.025,.3,wood);else if(tool==='tongs'||tool==='knife')B(workX-.12,1.21,.6,.04,.05,.3,steel);else C(workX-.12,1.19,.6,.13,.04,steel);}
 // Everyday service clutter, readable at close zoom.
 B(-1.23,.25,-1,.45,.45,.4,'#63824c');for(let k=0;k<3;k++)B(-1.23,.34+k*.1,-.79,.4,.035,.02,'#afbf84');C(1.2,.2,-1,.22,.65,steel);B(1.2,.88,-1,.12,.08,.12,'#8b3b2e');B(1.13,1.16,1.05,.25,.22,.18,'#f2e5c9');B(1.13,1.38,1.05,.04,.2,.035,'#a9472d');view.glow(g,0,.03,1.8,3,'#f1c880',true);
}
