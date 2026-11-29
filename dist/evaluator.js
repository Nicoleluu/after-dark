import {evaluate} from './sim.js';
onmessage=e=>{const {id,config}=e.data;try{postMessage({id,metrics:evaluate(config)});}catch(error){postMessage({id,error:error.message});}};
