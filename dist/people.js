import * as T from 'three';
// Hashing breaks the old id%6 correlation between entry gate, queue and shirt color.
export function outfit(id){let x=Math.imul(id+13,0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return (x^(x>>>16))>>>0;}
export function person(view,a){const g=new T.Group(),n=outfit(a.id),supplier=a.type==='supplier';const B=(x,y,z,w,h,d,c)=>view.box(g,x,y,z,w,h,d,c);const shirts=['#c27b42','#608d88','#ece0bf','#b85850','#7e82a0','#5a7462','#cbac59','#b48d9f','#727d83','#ded6bd'];const skins=['#d3a179','#b9805d','#e4bc96','#9b6c50'];const c=shirts[n%shirts.length],skin=skins[(n>>>5)%4],hair=['#2b2925','#52402e','#76624a','#a49c86'][(n>>>9)%4],style=(n>>>12)%6;
 const h=.93+((n>>>18)%23)/100;const body=new T.Group();body.scale.set(.93+((n>>>21)%15)/100,h,1);g.add(body);const old=g;const box=(...args)=>view.box(body,...args);
 box(0,.46,0,.4,.5,.27,c);if(style===1){for(let i=0;i<3;i++)box(0,.54+i*.12,.143,.4,.035,.015,'#e9ddbf');}if(style===2){box(-.17,.5,.15,.12,.47,.04,'#454f48');box(.17,.5,.15,.12,.47,.04,'#454f48');}if(style===3)box(0,.96,.08,.33,.08,.26,c);
 box(0,.98,0,.28,.3,.27,skin);box(0,1.23,-.025,.31,.1,.29,hair);if(style===4){box(0,1.04,-.15,.32,.23,.1,hair);box(.17,1.13,-.12,.12,.13,.14,hair);}if(style===5){view.cylinder(body,0,1.27,0,.23,.05,'#c8b183');view.cylinder(body,0,1.32,0,.14,.1,'#c8b183');}else if(n%4===0){box(0,1.3,0,.32,.05,.3,c);box(0,1.28,.2,.29,.04,.15,c);}
 for(let x of [-.07,.07])box(x,1.12,.142,.025,.025,.01,'#332e29');
 const pants=['#333d48','#6f654f','#878875','#485c68'][(n>>>7)%4];if(style===4){box(0,.24,0,.48,.25,.31, pants);}for(let x of [-.11,.11]){box(x,.06,0,.14,style===4?.22:.4,.17,style===0?skin:pants);if(style===0)box(x,.27,0,.18,.19,.22,pants);box(x,0,.05,.17,.09,.28,n%3?'#dfd9c9':'#353831');}
 if(supplier){box(0,.48,.15,.34,.45,.025,'#caa856');B(0,.12,.5,.75,.16,.9,'#596e7e');B(0,.28,.5,.65,.48,.72,'#9b6f4b');}else if(n%3===0){box(0,.55,-.23,.32,.36,.16,'#876e4a');box(-.13,.72,.16,.035,.2,.025,'#876e4a');}else if(n%3===1){box(.3,.3,.05,.2,.28,.18,'#b39167');}else{view.cylinder(body,.3,.63,.12,.065,.2,'#d5bd87');box(.3,.83,.12,.015,.12,.015,'#b8543d');}
 view.bake(g);
 const poses={};for(const kind of ['idle','goldfish','balloons']){const pose=new T.Group();g.add(pose);poses[kind]=pose;pose.visible=kind==='idle';const arm=(x,y,z,w,ht,d,col)=>view.box(pose,x,y,z,w,ht,d,col);
 if(kind==='idle'){for(let x of [-.26,.26])arm(x,.5,0,.1,.42,.13,skin);}
 else if(kind==='goldfish'){arm(.24,.73,.28,.11,.1,.64,skin);arm(-.24,.67,.16,.11,.1,.4,skin);arm(.24,.7,.78,.025,.025,.72,'#c7a777');const net=new T.Mesh(new T.RingGeometry(.12,.16,16),new T.MeshBasicMaterial({color:'#f3e5bd',side:T.DoubleSide}));net.rotation.x=-Math.PI/2;net.position.set(.24,.71,1.16);pose.add(net);const paper=new T.Mesh(new T.CircleGeometry(.12,16),new T.MeshBasicMaterial({color:'#e4e5cf',transparent:true,opacity:.55,side:T.DoubleSide}));paper.rotation.x=-Math.PI/2;paper.position.copy(net.position);pose.add(paper);}
 else{arm(-.2,.97,.3,.12,.12,.55,skin);arm(.2,.97,.3,.12,.12,.55,skin);arm(0,1.02,.53,.1,.1,.72,'#58665d');arm(0,.91,.35,.1,.2,.13,'#8d6944');}
 }
 let marker=new T.Mesh(new T.RingGeometry(.28,.34,16),new T.MeshBasicMaterial({color:'#e6c474',side:T.DoubleSide,transparent:true,opacity:.65}));marker.rotation.x=-Math.PI/2;marker.position.y=.035;marker.visible=false;g.add(marker);g.userData={type:'agent',id:a.id,marker,poses};g.traverse(o=>{if(o!==g)o.userData={type:'agent',id:a.id};});return g;
}
