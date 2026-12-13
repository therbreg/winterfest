import test from 'node:test';
import assert from 'node:assert/strict';
import {currentItems,purchasePatch,readiness} from '../js/festival.mjs';
import {buildProjectPlan} from '../js/project-plan.mjs';
import {taskViews} from '../js/task-links.mjs';
import {taskModel} from '../js/hub-model.mjs';

test('Monthly tasks keep saved completions, unique IDs and matching sections',()=>{
 const state={winter_wimpel:{done:true,work:{spent:15},responsible:'Test'}};
 const rows=taskModel(buildProjectPlan(state),state);
 const byId=new Map(rows.map(t=>[t.key,t]));
 assert.equal(rows.length,byId.size);
 assert.equal(byId.get('winter_wimpel').work.spent,15);
 assert.equal(byId.get('winter_wimpel').done,true);
 assert.equal(byId.get('seat_collect').due,'2027-05-28');
 assert.equal(readiness.length,17);
 assert.equal(byId.get('milestone_build_complete').sections.at(-1).items.length,17);
 for(const t of rows){
  assert.ok(taskViews(t).length,t.key);
  if(t.key.startsWith('ritual_'))assert.equal(t.prio,'prio-3');
  if(t.prio!=='prio-3')for(const dep of t.dependencies||[])assert.notEqual(byId.get(dep)?.prio,'prio-3');
 }
});
test('Only the outdated automatic purchase is reopened, subsequent purchases are retained',()=>{
 const row={bought:true,boughtBy:'Bestandsabgleich',boughtAt:1797199309633};
 assert.equal(currentItems({drinks_hypocras:row}).drinks_hypocras.bought,false);
 assert.equal(row.bought,true);
 assert.equal(currentItems({drinks_hypocras:{...row,boughtBy:'Gastgeber'}}).drinks_hypocras.bought,true);
 const patch=purchasePatch('hyp_buy',{done:true},{drinks_hypocras:row,other:{item:'Trinkhorn Trophäe'}},'Gastgeber',42);
 assert.equal(patch['shopping/drinks_hypocras/bought'],true);
 assert.equal(patch['tasks/hyp_buy/done'],true);
 assert.equal(patch['shopping/other/bought'],undefined);
});
