// Reproduce the three controlled pairs; no live recycling or random events.
import {defaultConfig,layoutWidth,VENDORS,validateLayout} from '../dist/data.js';
import {evaluate} from '../dist/sim.js';
import {writeFileSync} from 'node:fs';
export function configuration(name,seed=42){const c=defaultConfig();c.seed=seed;if(name==='narrow')layoutWidth(c,2);if(name==='fast')c.service=2;if(name.startsWith('games'))c.mix={food:2,play:8,shopping:1,services:1};if(name==='games-one')for(const s of c.stalls)if(VENDORS[s.id].group==='play')s.capacity=1;if(!validateLayout(c))throw Error('Invalid layout');return c;}
const rows=[];for(const seed of [7,42,123])for(const name of ['narrow','base','fast','games-one','games']){const config=configuration(name,seed);rows.push({seed,name,config,metrics:evaluate(config)});console.log('Evaluated',seed,name);}
writeFileSync(new URL('../dist/final-experiment-results.json',import.meta.url),JSON.stringify({horizonSeconds:1800,seeds:[7,42,123],rows},null,2));
