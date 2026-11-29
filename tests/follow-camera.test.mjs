import test from 'node:test';
import assert from 'node:assert/strict';
import {gazePoint,smoothHeading} from '../dist/follow-camera.js';
const a={x:.5,z:.5,target:0,phase:'heading',path:[1,181,361]};
const stalls=[{x:4,z:7,w:2,d:3}];
test('route lookahead follows a corner for three metres',()=>assert.deepEqual(gazePoint(a,stalls),{x:1.5,z:2.5,y:1.5}));
test('waiting and activities look toward the venue',()=>{for(const phase of ['queued','using','seated','unloading'])assert.deepEqual(gazePoint({...a,phase},stalls),{x:5,z:8.5,y:1.05});});
test('stationary agents retain their heading',()=>assert.equal(gazePoint({...a,path:[],target:null},stalls),null));
test('turns take shortest arc and cap angular speed',()=>{const yaw=smoothHeading(Math.PI-.01,-Math.PI+.01,.1);assert.ok(yaw>Math.PI-.01);assert.ok(Math.abs(smoothHeading(0,Math.PI,.1))<=.12);assert.equal(smoothHeading(1,2,0),1);});
