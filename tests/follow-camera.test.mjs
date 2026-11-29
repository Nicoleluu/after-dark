import test from 'node:test';
import assert from 'node:assert/strict';
import {gazePoint,smoothHeading} from '../dist/follow-camera.js';
const a={x:.5,z:.5,target:0,phase:'heading',path:[1,181,361]};
const stalls=[{x:4,z:7,w:2,d:3}];
test('route lookahead follows a corner for three metres',()=>assert.deepEqual(gazePoint(a,stalls),{x:1.5,z:2.5,y:1.5}));
test('waiting and activities look toward the venue',()=>{for(const phase of ['queued','using','unloading'])assert.deepEqual(gazePoint({...a,phase},stalls),{x:5,z:8.5,y:1.05});});
test('stationary agents retain their heading',()=>assert.equal(gazePoint({...a,path:[],target:null},stalls),null));
test('turns take shortest arc and cap angular speed',()=>{const yaw=smoothHeading(Math.PI-.01,-Math.PI+.01,.1);assert.ok(yaw>Math.PI-.01);assert.ok(Math.abs(smoothHeading(0,Math.PI,.1))<=.12);assert.equal(smoothHeading(1,2,0),1);});

import {activityEye} from '../dist/follow-camera.js';
import {defaultConfig} from '../dist/data.js';
test('activity camera stays outside both stall fronts',()=>{for(const z of [1,7]){const s={x:4,z,w:3,d:3};const p=activityEye({phase:'using'},s,{x:5,z:z+1});assert.ok(z<6?p.z>s.z+s.d:p.z<s.z);assert.equal(p.x,5);}});
test('goldfish activity looks down at its pool',()=>{const c=defaultConfig(),s=c.stalls[16],g=gazePoint({phase:'using',target:16,x:s.x+1,z:s.z+s.d+.35,path:[]},c.stalls);assert.equal(g.y,.58);assert.equal(g.x,s.x+1);});
