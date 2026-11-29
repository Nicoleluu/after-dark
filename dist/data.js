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
export const clone = x=>JSON.parse(JSON.stringify(x));
export function defaultConfig(){return {crowd:180,width:3,service:1,seed:42,stalls:VENDORS.map((v,i)=>({id:i,x:5+Math.floor(i/2)*9.4,z:i%2?7.5:1.5,service:1,aroma:7}))};}
export function layoutWidth(c,w){c.width=w; for(const s of c.stalls)s.z=s.z<6?6-w/2-3:6+w/2; return c;}
export function validateLayout(c){
 for(const s of c.stalls){if(s.x<2||s.x+3.4>STREET_LENGTH-2||s.z<0||s.z+3>12)return false;
 for(const b of c.stalls)if(b.id!==s.id&&s.x<b.x+3.7&&s.x+3.7>b.x&&s.z<b.z+3.3&&s.z+3.3>b.z)return false;}
 return c.stalls.every(s=>s.z+3<=6-c.width/2+.01||s.z>=6+c.width/2-.01);
}
