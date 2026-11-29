import test from 'node:test';import assert from 'node:assert/strict';
import {defaultConfig,layoutWidth,validateLayout,clone} from '../dist/data.js';
import {Simulation,evaluate,pathfind,cell,makeGrid,euclidean,W,H} from '../dist/sim.js';
test('default and width extremes preserve fixed bounds and clear center',()=>{for(const width of [2,3,5]){let c=layoutWidth(defaultConfig(),width);assert.ok(validateLayout(c));const g=makeGrid(c);for(let x=0;x<W;x++)assert.equal(g[cell(x,6)],0);}});
test('invalid collision and blocked center are rejected',()=>{let c=defaultConfig();c.stalls[1]={...c.stalls[1],x:c.stalls[0].x,z:c.stalls[0].z};assert.equal(validateLayout(c),false);c=defaultConfig();c.stalls[0].z=5;assert.equal(validateLayout(c),false);});
test('known-map planning cannot route through unobserved cells',()=>{let g=new Uint8Array(W*H),k=new Uint8Array(W*H);k[0]=1;k[1]=1;assert.deepEqual(pathfind(g,0,1,k),[1]);assert.equal(pathfind(g,0,2,k),null);});
test('obstacles produce distinct route and Euclidean distance',()=>{let g=new Uint8Array(W*H);g[cell(1,0)]=1;let p=pathfind(g,cell(0,0),cell(2,0));assert.equal(p.length,4);assert.equal(euclidean({x:0,z:0},{x:2,z:0}),2);});
test('baseline completes both agent goals and is reproducible',()=>{let c=defaultConfig(),a=evaluate(c),b=evaluate(c);assert.deepEqual(a,b);assert.ok(a.finished>0);assert.ok(a.deliveries>0);assert.ok(a.waiting>0);assert.ok(a.deliveryTime>0);});
test('changing service speed changes measured waiting',()=>{let slow=defaultConfig(),fast=defaultConfig();slow.service=.5;fast.service=2;assert.ok(evaluate(slow).waiting>evaluate(fast).waiting);});
test('agents start without a global map and acquire reusable landmarks',()=>{let s=new Simulation(defaultConfig());assert.equal(s.agents[0].memory.length,0);for(let i=0;i<150;i++)s.step(.5);let a=s.agents[0];assert.ok(a.memory.length>0);assert.ok(a.known.filter(Boolean).length<W*H);assert.ok(a.landmarks.length>0);assert.ok(a.replans>1);});
test('completion rates keep the full cohort denominator',()=>{let c=defaultConfig();c.crowd=108;c.service=.5;let m=evaluate(c,30);assert.equal(m.shopping,m.finished/108);assert.equal(m.delivery,m.deliveries/c.stalls.length);assert.ok(m.shopping<1);});

test("expanded street contains 36 valid stands over 180 metres",()=>{let c=defaultConfig();assert.equal(W,180);assert.equal(c.stalls.length,36);assert.ok(Math.max(...c.stalls.map(s=>s.x))>150);assert.ok(validateLayout(c));});
