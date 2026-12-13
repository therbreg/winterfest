import test from 'node:test';
import assert from 'node:assert/strict';
import {buildProjectPlan} from '../js/project-plan.mjs';
import {taskModel,doneTask} from '../js/hub-model.mjs';
import {taskViews,shoppingReview,followUps,pastCompletions} from '../js/task-links.mjs';
const plan=buildProjectPlan();

test('Shared tasks use saved state without mutating records or restoring deleted tasks',()=>{
 const data={
  grounds_ppe:{due:'2027-01-31'},
  coord_grill:{status:'done',by:'M',at:34,checklist:{a:true},responsible:'J',due:'2027-04-04'},
  winter_offen_13:{deleted:true},
  custom_x:{linkedViews:'food,assets',helperKey:'role',status:'blocked'}
 };
 const copy=structuredClone(data);
 const rows=taskModel(plan,data,{x:{text:'Test',phaseId:'phase3'}});
 const get=id=>rows.find(t=>t.key===id);
 assert.equal(get('winter_offen_13'),undefined);
 assert.ok(doneTask(get('grounds_ppe')));
 assert.ok(doneTask(get('coord_grill')));
 assert.equal(get('coord_grill').due,'2027-04-04');
 assert.deepEqual(taskViews(get('custom_x')),['food','assets','helpers']);
 assert.deepEqual(data,copy);
 const reopened=taskModel(plan,{grounds_ppe:{status:'open'}});
 assert.equal(doneTask(reopened.find(t=>t.key==='grounds_ppe')),false);
});

test('Preparation precedes cutting and all new tasks have stable identities',()=>{
 const rows=taskModel(plan);
 assert.equal(new Set(rows.map(t=>t.key)).size,rows.length);
 for(const t of followUps)assert.ok(rows.some(r=>r.key===t.id));
 for(const key of ['grounds_thursday','grounds_friday'])
  assert.match(rows.find(t=>t.key===key).timing,/vor dem Grünschnitt/);
 for(const key of ['winter_clay_transport','review_kitchen_setup','grounds_food','setup_tableware','organize_water']){
  const links=taskViews(rows.find(t=>t.key===key));
  for(const view of ['food','assets'])assert.ok(links.includes(view),key+' '+view);
 }
 assert.ok(!taskViews(rows.find(t=>t.key==='grounds_measure')).includes('food'));
});

test('Possible duplicates are review items until explicitly resolved',()=>{
 const shopping={plan_zauberflaschen:{bought:true}};
 assert.ok(shoppingReview('potion_glass_100ml',shopping,{}));
 assert.equal(shoppingReview('potion_labels',shopping,{}),'');
 assert.equal(shoppingReview('potion_glass_100ml',{...shopping,potion_glass_100ml:{reviewed:true}},{}),'');
 assert.ok(shoppingReview('plan_grillwerkzeug',{}, {grillwerkzeug:{status:'Vorhanden'}}));
});

test('History excludes deleted records and current completions',()=>{
 const records={old:{done:true},active:{status:'done'},deleted:{deleted:true,done:true},pending:{status:'open'}};
 assert.deepEqual(pastCompletions(records,new Set(['active'])),[['old',records.old]]);
});
