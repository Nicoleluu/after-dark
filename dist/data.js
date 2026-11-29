export const SOURCES = [
 {id:'length',title:'Taiwan Tourism Administration — Raohe Night Market',url:'https://www.taiwan.net.tw/m1.aspx?id=r177&sno=0001090',facts:'Approximate total market length: 600 m. Our study segment is a chosen 180 m subset, not a surveyed parcel.'},
 {id:'width',title:'Songshan District official chronology',url:'https://www-ws.gov.taipei/Download.ashx?icon=.pdf&n=MTA3MDgwN%2BWkp%2BS6i%2BiomC5wZGY%3D&u=LzAwMS9VcGxvYWQvMzI0L3JlbGZpbGUvMC8xMDc5Ny82MTExMDE3NTEzMjcxLnBkZg%3D%3D',facts:'Historical record: Raohe Street widened to 12 m in 1975. Used as a reference width, not a present-day survey.'},
 {id:'stalls',title:'Taipei Department of Health — Raohe vendor directory',url:'https://foodtracer.health.gov.taipei/UniPages/CustPageView?fid=8cd4e2c6-ee6a-486b-b827-27dad0f85b3e&market_id=TPD1&mid=ae7e0dd6-468a-4acd-83eb-9e708c9e6073',facts:'Named vendor sample determines stall identities and food goals. Categories and English labels are our translations; this is not a complete vendor census.'},
 {id:'hours',title:'Taipei Travel — Raohe Street Tourist Night Market',url:'https://www.travel.taipei/en/attraction/details/1691/',facts:'Published market hours: 17:00–00:00. The simulation starts at 19:00 within that period.'}
];
const VENDOR_SAMPLE = [
 ['Pepper buns','福州世祖胡椒餅','savory','#ff5345','BUNS'],
 ['Herbal ribs','十全藥燉排骨','savory','#ffbb38','RIBS'],
 ['Grass jelly','八一古早味仙草豆花','sweet','#ae88ff','JELLY'],
 ['Papaya milk','西哥木瓜牛奶','drink','#3ee4c5','MILK'],
 ['Sweet potato balls','QQ王子地瓜球','sweet','#ff8640','QQ BALLS'],
 ['Fresh juice','就是Juice','drink','#b5ed4c','JUICE'],
 ['Grilled squid','加賀魷魚大王','savory','#fa4b98','SQUID'],
 ['Almond dessert','杏花村','sweet','#79c9ff','ALMOND'],
 ['Tempura rolls','基隆廟口天婦羅蝦捲','savory','#ffd347','ROLLS'],
 ['Dragon beard candy','龍鬚糖','sweet','#f284da','CANDY'],
 ['Fresh fruit','無名水果攤','drink','#66d897','FRUIT'],
 ['Scallop grill','干貝燒','savory','#fe724f','GRILL']
].map((v,id)=>({id,name:v[0],original:v[1],category:v[2],color:v[3],sign:v[4],source:'stalls'}));
export const STREET_LENGTH=180, STREET_WIDTH=12;
// Extra stands repeat the documented food sample, not claims of additional real vendors.
export const VENDORS=Array.from({length:36},(_,id)=>({...VENDOR_SAMPLE[id%12],id,sampleId:id%12,name:VENDOR_SAMPLE[id%12].name+(id>=12?' · '+(Math.floor(id/12)+1):''),color:['#ba392d','#d8ab42','#65815d','#c66a39','#ba4033','#728258'][id%6]}));
// Two designed food stands extend the sourced sample; they are not verified businesses.
Object.assign(VENDORS[12],{name:'Stinky tofu',original:'現炸臭豆腐',category:'savory',sign:'TOFU',kind:'tofu',source:null});
Object.assign(VENDORS[13],{name:'Bubble tea',original:'手搖珍珠奶茶',category:'drink',sign:'TEA',kind:'tea',source:null});

export const ACTIVITY_GROUPS=['food','play','shopping','services'];
const extras=[
 ['Basketball toss','投籃高手','play','basketball',5.8,3.4,2,60,'HOOPS'],
 ['Balloon shooting','射氣球','play','balloons',5.4,3.2,2,75,'BALLOONS'],
 ['Goldfish scooping','撈金魚','play','goldfish',4.8,3.2,3,90,'GOLDFISH'],
 ['Bird fortune','鳥卦','services','bird',2.8,2.5,1,120,'FORTUNE'],
 ['Clothing stall','流行服飾','shopping','clothes',5.8,3.2,3,80,'CLOTHES'],
 ['Pinball arcade','彈珠台','play','pinball',4.8,3.2,3,90,'PINBALL'],
 ['Ear piercing','耳洞工作室','services','piercing',3.2,2.8,1,150,'PIERCING']
];
for(const v of VENDORS)Object.assign(v,{w:3.4,d:3,capacity:1,duration:24,seats:0,group:'food'});
for(let i=0;i<7;i++)for(const offset of [14,26]){const [name,original,group,kind,w,d,capacity,duration,sign]=extras[i];Object.assign(VENDORS[offset+i],{name:name+(offset===26?' · 2':''),original,group,category:group,kind,w,d,capacity,duration,sign,source:null});}
for(const id of [1,12,25])Object.assign(VENDORS[id],{w:6.8,d:3.3,seats:4,capacity:4,duration:120});
for(const id of [3,5,13,21])Object.assign(VENDORS[id],{w:2.8,d:2.6});
// Six active fixed shops sit outside the 12 m road boundary, along its north edge.
for(let i=0;i<6;i++){const kind=['clothes','tea','piercing'][i%3],group=kind==='tea'?'food':kind==='clothes'?'shopping':'services';VENDORS.push({id:36+i,name:['Clothing shop','Tea shop','Piercing studio'][i%3]+' · '+(Math.floor(i/3)+1),original:['服飾店','茶行','耳洞工作室'][i%3],category:kind==='tea'?'drink':group,group,kind,shop:true,building:1+i*5,source:null,color:['#547363','#ac4b37','#a58b57'][i%3],w:5.4,d:1.4,capacity:kind==='piercing'?1:3,duration:kind==='piercing'?150:60,seats:0,sign:['CLOTHES','TEA','STUDIO'][i%3]});}
export const clone = x=>JSON.parse(JSON.stringify(x));
export const footprint=s=>({w:s.w??VENDORS[s.id].w,d:s.d??VENDORS[s.id].d});
export function defaultConfig(){const c={crowd:180,width:3,service:1,seed:42,mix:{food:3,play:1,shopping:1,services:1},stalls:VENDORS.map((v,i)=>({id:i,x:v.shop?3+v.building*6-v.w/2:5+Math.floor(i/2)*9.4,z:v.shop?-v.d:i%2?7.5:1.5,w:v.w,d:v.d,seats:v.seats,capacity:v.capacity,service:1,queueStyle:'east',aroma:v.group==='food'?7:0,fixed:!!v.shop}))};return layoutWidth(c,3);}
export function layoutWidth(c,w){c.width=w;for(const s of c.stalls)if(!s.fixed)s.z=s.z<6?6-w/2-footprint(s).d:6+w/2;return c;}
export function validateLayout(c){
 for(const s of c.stalls){const {w,d}=footprint(s);if(!Number.isFinite(w)||!Number.isFinite(d)||w<=0||d<=0)return false;
 if(s.fixed){const v=VENDORS[s.id];if(!v.shop||s.x!==3+v.building*6-v.w/2||s.z!==-v.d||w!==v.w||d!==v.d)return false;continue;}
 if(s.x<2||s.x+w>STREET_LENGTH-2||s.z<0||s.z+d>12)return false;
 if(!(s.z+d<=6-c.width/2+.01||s.z>=6+c.width/2-.01))return false;
 for(const b of c.stalls){if(b.id===s.id||b.fixed)continue;const t=footprint(b);if(s.x<b.x+t.w+.25&&s.x+w+.25>b.x&&s.z<b.z+t.d+.25&&s.z+d+.25>b.z)return false;}}
 return true;
}

export function capacityLimit(s){return VENDORS[s.id].seats||VENDORS[s.id].capacity;}

export const VISITOR_PRESETS={
 balanced:{name:'Balanced',mix:{food:3,play:1,shopping:1,services:1}},
 food:{name:'Food lovers',mix:{food:8,play:1,shopping:1,services:1}},
 play:{name:'Game night',mix:{food:2,play:8,shopping:1,services:1}},
 shopping:{name:'Shopping crowd',mix:{food:2,play:1,shopping:8,services:2}}
};
export function visitorPreset(mix){return Object.keys(VISITOR_PRESETS).find(key=>ACTIVITY_GROUPS.every(k=>mix?.[k]===VISITOR_PRESETS[key].mix[k]))||'custom';}
// Only position edits are eligible for preserving the live cohort.
export function positionOnly(a,b){const strip=c=>({...c,width:0,stalls:c.stalls.map(({x,z,...s})=>s)});return JSON.stringify(strip(a))===JSON.stringify(strip(b));}
export function planSwap(config,id){
 const next=clone(config),s=next.stalls[id];if(!s||s.fixed)return {error:'Fixed storefronts cannot move.'};
 const north=s.z<6,opposite=next.stalls.filter(b=>!b.fixed&&b.id!==id&&(b.z<6)!==north&&s.x<b.x+b.w+.25&&s.x+s.w+.25>b.x);
 if(opposite.length>1)return {error:'More than one stall occupies the opposite space. Move along the street first.'};
 const other=opposite[0],oldX=s.x;
 s.z=north?6+next.width/2:6-next.width/2-s.d;
 if(other){s.x=other.x;other.x=oldX;other.z=north?6-next.width/2-other.d:6+next.width/2;}
 if(!validateLayout(next))return {error:'These footprints do not fit in both spaces. Move along the street first.'};
 return {config:next,otherId:other?.id,label:other?'Exchange with '+VENDORS[other.id].name:'Move to the opposite side'};
}
