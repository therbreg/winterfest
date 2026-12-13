import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewPatch,REVIEW_VERSION,REVIEW_ASSETS,MATERIAL_KEYS,SANITARY_KEYS,OPEN_COST_BASELINE} from '../js/project-review.mjs';
import {buildProjectPlan,layoutDeadline} from '../js/project-plan.mjs';
import {budgetSummary} from '../js/hub-model.mjs';
import {ensureGroundsPlan} from '../js/grounds-plan.mjs';
import {ensureCurrentProcurementPlan} from '../js/current-procurement-plan.mjs';
const apply=(data,patch)=>{for(const [path,value]of Object.entries(patch)){const [collection,key]=path.split('/');(data[collection]??={})[key]=value;}return data;};
test('Review preserves receipts, completion, ownership, comments and custom task identities',()=>{
 const task={done:true,status:'done',by:'Helfer',at:10,due:'2026-12-13',responsible:'Helfer',comments:{a:{text:'fertig'}},checklist:{a:true}};
 const data={assets:{eingangstor:{actual:70,budgetKey:'wood',owner:'Helfer'},oa_chair:{actual:12,budgetKey:'chair'}},budget:{wood:{actual:70,paidBy:'Helfer'},chair:{actual:12}},tasks:{winter_banner:task,custom_note:{...task,done:false,status:'doing'}},customTasks:{note:{text:'Dixi reinigen',phaseId:'phase2',checklist:{a:true}}}};
 const out=apply(structuredClone(data),reviewPatch(data,20));
 assert.deepEqual(out.tasks.winter_banner,task);
 for(const field of ['status','by','at','responsible','comments','checklist'])assert.deepEqual(out.tasks.custom_note[field],data.tasks.custom_note[field]);
 assert.deepEqual(out.customTasks.note.checklist,{a:true});assert.equal(out.customTasks.note.phaseId,'phase6');
 assert.equal(out.assets.eingangstor.actual,70);assert.equal(out.assets.eingangstor.owner,'Helfer');assert.equal(out.budget.wood.paidBy,'Helfer');assert.equal(out.assets.oa_chair.actual,12);
 assert.deepEqual(reviewPatch(out),{});assert.equal(out.assetMeta.projectReviewVersion,REVIEW_VERSION);
});
test('Consolidated budgets count main sanitary solution once and exclude rental fallback',()=>{
 const out=apply({},reviewPatch({},20));
 assert.equal(MATERIAL_KEYS.reduce((s,k)=>s+out.assets[k].planned,0),260);
 assert.equal(SANITARY_KEYS.reduce((s,k)=>s+out.assets[k].planned,0),300);
 assert.equal(out.assets.schabracken.planned,40);assert.equal(budgetSummary(out.assets).planned,600);
 assert.equal(out.budget.plan_sanitary_fallback.archived,true);assert.equal(OPEN_COST_BASELINE.length,26);
 assert.ok(Object.values(REVIEW_ASSETS).every(a=>a.note.length<=700));
});
test('Modern projects block every exported legacy procurement migration',async()=>{
 const io={get:async()=>({val:()=>({projectReviewVersion:REVIEW_VERSION})}),ref:(_,p)=>p,db:{},dbPath:p=>p,update:async()=>assert.fail('legacy write')};
 await ensureGroundsPlan(io);await ensureCurrentProcurementPlan(io);
});
test('Monthly tasks retain unique identities and chronological, resolvable dependencies',()=>{
 const all=buildProjectPlan().flatMap(p=>p.categories.flatMap(c=>c.tasks.map(t=>({...t,phase:p.id}))));
 const byId=new Map(all.map(t=>[t.id,t]));assert.equal(byId.size,all.length);
 for(const t of all)for(const id of t.dependencies||[]){assert.ok(byId.has(id),`${t.id}: ${id}`);if(t.due&&byId.get(id).due)assert.ok(byId.get(id).due<=t.due,`${t.id} precedes ${id}`);}
 assert.equal(byId.get('winter_runensteine').phase,'phase1');assert.equal(byId.get('winter_fotopranger').phase,'phase2');
 assert.equal(byId.get('grounds_second_cut').due,'2027-05-27');assert.equal(byId.get('grounds_first_cut').due,'');
 assert.equal(byId.get('food_fire_test').phase,'phase5');assert.equal(byId.get('plan2_abbau_material').due,'2027-05-30');
 assert.ok(!byId.get('winter_offen_12').dependencies.includes('grounds_first_cut'));
});
test('Layout deadline follows actual survey date, including late survey, and respects explicit manual override',()=>{
 assert.equal(layoutDeadline({}),'2027-03-15');
 assert.equal(layoutDeadline({grounds_measure:{done:true,at:Date.parse('2027-02-20T12:00Z')}}),'2027-03-06');
 assert.equal(layoutDeadline({grounds_measure:{done:true,at:Date.parse('2027-03-20T12:00Z')}}),'2027-04-03');
 assert.equal(layoutDeadline({plan2_lageplan_final:{due:'2027-03-10',updatedBy:'Helfer'}}),'2027-03-10');
});
