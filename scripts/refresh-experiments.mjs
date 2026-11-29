import fs from 'node:fs';
import {defaultConfig,layoutWidth} from '../dist/data.js';
import {evaluate} from '../dist/sim.js';
const definitions=[
 ['Baseline','A balanced night: 180 visitors, 3 m walkway and original venue capacity.',c=>{}],
 ['More walking space','Widen the walkway from 3 to 5 m; keep demand and service unchanged.',c=>layoutWidth(c,5)],
 ['Busy, slow service','Stress scenario: 300 visitors and 0.5× visit pace. Multiple variables change; this is not a single-factor causal comparison.',c=>{c.crowd=300;c.service=.5;}],
 ['Faster visits','Double the global visit pace. This scales the entire activity duration, including play and dining.',c=>c.service=2],
 ['Folded queues','Fold all venue queues into rows. The same cohort and capacities isolate queue-placement effects.',c=>c.stalls.forEach(s=>s.queueStyle='folded')],
 ['Game night','Increase play interest from 1× to 8×. Relative weights determine seeded goals, not demographic percentages.',c=>c.mix.play=8],
 ['Fewer play stations','Keep demand unchanged; use one station at each game venue to expose capacity limits.',c=>c.stalls.filter(s=>[14,15,16,19,26,27,28,31].includes(s.id)).forEach(s=>s.capacity=1)]
];
const results=definitions.map(([name,description,edit])=>{const config=defaultConfig();edit(config);const metrics=evaluate(config);console.log(name+': '+metrics.finished+'/'+config.crowd+' visitors, '+metrics.deliveries+'/42 deliveries, '+metrics.waiting?.toFixed(2)+' min wait');return {name,description,modelVersion:9,config,metrics};});
fs.writeFileSync(new URL('../dist/experiments.json',import.meta.url),JSON.stringify(results,null,2)+'\n');
