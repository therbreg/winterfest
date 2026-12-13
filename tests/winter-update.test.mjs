import test from 'node:test';
import assert from 'node:assert/strict';
import {winterPatch,ensureWinterUpdate,WINTER_VERSION,applyWinterTasks} from '../js/winter-update.mjs';
import {EVENT_PHASES} from '../js/event-plan.mjs';
import {integrateGrounds} from '../js/grounds-plan.mjs';
import {auditProject} from '../js/winter-audit.mjs';
const apply=(data,patch)=>{for(const [path,value]of Object.entries(patch)){const [collection,key]=path.split('/');(data[collection]??={})[key]=value;}return data;};
test('Receipts are booked once, clay totals 198 and repeat migration is a no-op',()=>{
 const d=apply({},winterPatch({},1));
 assert.equal(auditProject(d).summary.actual,1513.84);
 assert.equal(['kruege','tonkonvolut','tonbecher'].reduce((sum,k)=>sum+d.assets[k].actual,0),198);
 assert.equal(d.assets.tedox_20261210.actual+d.assets.workshop_food_202612.actual,220.60);
 assert.deepEqual(winterPatch(d),{});
});
test('Reuses existing receipt links and standalone ledger receipt without duplicates',()=>{
 const d={assets:{clay:{item:'Tonkonvolut',actual:105,budgetKey:'original',owner:'Helfer'}},budget:{original:{title:'Tonkonvolut',actual:105,paidBy:'Tim',ts:3},tedoxBill:{title:'Tedox 10.12.2026',actual:164.60}},tasks:{}};
 apply(d,winterPatch(d,10));
 assert.equal(d.assets.tonkonvolut,undefined);assert.equal(d.assets.clay.owner,'Helfer');
 assert.equal(d.assets.tedox_20261210.budgetKey,'tedoxBill');
 assert.equal(d.budget.original.paidBy,'Tim');assert.equal(d.budget.original.ts,3);
 assert.equal(auditProject(d).summary.actual,1513.84);
});
test('Existing additional expenses survive; ambiguous LEDs are flagged, not deleted',()=>{
 const d={assets:{laternen:{item:'Laternen und LED-Kerzen',actual:86,planned:86,budgetKey:'lantern'},ledkerzen:{item:'LED-Kerzen',actual:20}},budget:{lantern:{title:'Laternen',actual:86,planned:86},extra:{title:'Weitere bestätigte Ausgabe',actual:12}}};
 apply(d,winterPatch(d,10));
 const a=auditProject(d);assert.equal(a.summary.actual,1545.84);
 assert.equal(d.assets.ledkerzen.actual,20);assert.equal(d.assets.ledger_extra.actual,12);
 assert.match(a.issues.join(' '),/Doppelbuchung/);
 assert.ok(!a.issues.some(i=>i.includes('Inventar/Kostenbuch abweichend')));
});
test('Cancelling rentals retains paid amounts and never restores previously retired stock',()=>{
 const d={assets:{oa_bankett:{item:'Mietsets',actual:20,planned:125,budgetKey:'rental'},holzbesteck:{item:'Besteck',archived:true,actual:0}},budget:{rental:{title:'Mietsets',actual:20,planned:125}}};
 apply(d,winterPatch(d));assert.equal(d.assets.oa_bankett.actual,20);assert.equal(d.assets.oa_bankett.planned,20);assert.equal(d.assets.oa_bankett.archived,false);assert.equal(d.assets.holzbesteck.archived,true);
});
test('Migration preserves manual completion including later craft and rental confirmations',()=>{
 const d={tasks:{grounds_machines:{done:true,status:'done',responsible:'Tim'},winter_offen_0:{done:true,status:'done',by:'Anna',at:10},winter_banner:{done:true,status:'done'}}};
 apply(d,winterPatch(d));assert.equal(d.tasks.winter_offen_0.done,true);assert.equal(d.tasks.winter_offen_0.by,'Anna');
 assert.equal(d.tasks.winter_banner.done,true);assert.equal(d.tasks.winter_banner.status,'done');
 assert.equal(d.tasks.winter_runensteine.done,true);assert.equal(d.tasks.grounds_machines.done,true);assert.equal(d.tasks.grounds_machines.responsible,'Tim');
});
test('Version marker is only written after all records succeed; retry creates no receipt duplicate',async()=>{
 const d={},calls=[];let fail=true;
 const io={db:{},dbPath:p=>p,ref:(_,p)=>p,get:async()=>({val:()=>d}),update:async(p,v)=>{calls.push(p);if(p==='assets.tonkonvolut'.replace('.', '/')&&fail){fail=false;throw Error('offline');}if(p==='assetMeta')d.assetMeta={...d.assetMeta,...v};else apply(d,{[p]:v});}};
 await assert.rejects(ensureWinterUpdate(io),/offline/);assert.notEqual(d.assetMeta?.winterUpdateVersion,WINTER_VERSION);
 await ensureWinterUpdate(io);assert.equal(calls.at(-1),'assetMeta');assert.equal(d.assetMeta.winterUpdateVersion,WINTER_VERSION);assert.equal(auditProject(d).summary.actual,1513.84);
});
test('Effective tasks have unique ids, correct dates, no rental dependencies and all craft statuses',()=>{
 const phases=structuredClone(EVENT_PHASES);integrateGrounds(phases);applyWinterTasks(phases);
 const tasks=phases.flatMap(p=>p.categories.flatMap(c=>c.tasks));
 assert.equal(new Set(tasks.map(t=>t.id)).size,tasks.length);
 assert.equal(tasks.find(t=>t.id==='grounds_second_cut').timing,'27.05.2027');
 assert.equal(tasks.find(t=>t.id==='milestone_site_ready').due,'2027-05-27');
 assert.equal(tasks.find(t=>t.id==='event_no_build').due,'2027-05-29');
 assert.ok(!tasks.some(t=>t.id==='reserve_other_ages'));
 assert.ok(tasks.some(t=>t.id==='winter_clay_transport'));
});
