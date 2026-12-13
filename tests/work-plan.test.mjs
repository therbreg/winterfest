import test from 'node:test';
import assert from 'node:assert/strict';
import {workload,bunting,effort} from '../js/work-plan.mjs';
test('Work distinguishes estimates, actual zero, missing and completed tasks',()=>{
 const w=workload([{key:'winter_wimpel',phaseId:'a',due:'2026-12-14'},{key:'new'},{key:'winter_banner',done:true}],'2026-12-14',7);
 assert.equal(w.spent,15);
 assert.equal(w.left,4);
 assert.equal(w.phases.get('a').hours,4);
 assert.equal(w.missing,1);
 assert.equal(w.shortage.hours,3);
 assert.equal(effort({key:'winter_wimpel',work:{spent:0}}).left,19);
});
test('Only additional bunting requires a purchase',()=>{
 const b=bunting({extra:30,offers:[{length:3.66,price:5.8},{price:3.75},{length:2.6}]});
 assert.equal(b.base,240);
 assert.equal(b.cord,108);
 assert.equal(b.attach,4);
 assert.equal(b.newFlags,68);
 assert.equal(b.extraFlags,72);
 assert.equal(b.extraHours.toFixed(2),'5.38');
 assert.equal(b.offers[0].packs,9);
 assert.equal(b.offers[0].cost.toFixed(2),'52.20');
 assert.deepEqual(b.offers.slice(1),[null,null]);
 assert.equal(bunting().extraHours,0);
});
