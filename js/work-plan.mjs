import {doneTask, daysUntil} from './hub-model.mjs';

// Provisional person-hours and team sizes, not recorded work or confirmed assignments.
const estimates={
 cord_check:[0.5,1],shield_stock:[1,1],cards_order:[1,1],linen_make:[4,1],quest_sets:[4,2],
 review_schabracken_measure:[1,2],review_schabracken_cutplan:[1,1],review_schabracken_buy:[1,1],review_schabracken_test:[2,2],
 deko_winter_layout:[2,1],deko_material_plan:[2,1],larp_production:[4,2],winter_offen_9:[2,2],deko_april_production:[2,2],coord_pavilion:[3,2],
 custom_potion_glass_clean:[1,1],custom_potion_glass_deco_fill:[2,1],custom_potion_glass_drink_plan:[1,1],
 custom_potion_glass_drink_prep:[0.5,1],custom_potion_glass_fill_drinks:[1,2],custom_potion_glass_station:[1,1],
 custom_potion_glass_buy_filling:[1,1],custom_potion_glass_labels:[2,1],
 winter_wimpel:[19,1],winter_banner:[6,2],winter_opfersteine:[2,1],
 winter_holzschilder:[3,1],winter_questschild:[1,1],winter_muehlebrett:[2,1],
 winter_fotopranger:[10,2],winter_offen_0:[8,2],winter_offen_1:[1,1],
 winter_offen_2:[2,1],winter_offen_3:[1,1],winter_offen_4:[1,1],
 winter_offen_5:[2,1],winter_offen_6:[3,1],winter_offen_7:[1,1],
 winter_offen_8:[3,1],winter_offen_10:[2,1],winter_offen_12:[6,2],
 coord_alchemy:[3,1],table_linen:[3,1],entrance_build:[12,3]
};
export function effort(t){
 const seed=estimates[t.key], saved=t.work||{};
 const spent=saved.spent??(t.key==='winter_wimpel'?15:null);
 const plan=saved.plan??seed?.[0]??null;
 const people=saved.people??seed?.[1]??null;
 const done=doneTask(t),left=done?0:plan==null?null:Math.max(0,plan-(spent??0));
 return {plan,spent,people,left,done,review:!done&&left===0,
  proposed:saved.plan==null&&!!seed,
  craft:!!seed||/^winter_(?!clay)|^deko_|^review_schabracken|^custom_potion_|^larp_production|^coord_pavilion/.test(t.key)||/bastel|nähen|bemalen|zuschnitt/i.test(t.text||'')};
}
export function workload(tasks,today,weekly){
 const rows=tasks.map(t=>({...t,...effort(t)})).sort((a,b)=>(a.due||'z').localeCompare(b.due||'z'));
 const sum=field=>rows.reduce((s,t)=>s+(t[field]??0),0);
 const phases=new Map();
 let cumulative=0,shortage;
 for(const t of rows){
  if(t.done)continue;
  const phase=t.phaseId||'';
  const p=phases.get(phase)||{hours:0,unknown:0};
  if(t.left==null||t.review)p.unknown++;
  p.hours+=t.left??0;
  phases.set(phase,p);
  if(!t.due||!t.left)continue;
  cumulative+=t.left;
  const available=Math.max(0,daysUntil(t.due,today)+1)*weekly/7;
  if(!shortage&&cumulative>available+1e-8)shortage={due:t.due,hours:cumulative-available};
  if(shortage?.due===t.due)shortage.hours=cumulative-available;
 }
 return {rows,phases,shortage,spent:sum('spent'),left:sum('left'),plan:sum('plan'),
  proposed:rows.filter(r=>r.proposed&&!r.done).length,
  missing:rows.filter(r=>!r.done&&(r.left==null||r.review)).length,
  undated:rows.filter(r=>!r.done&&!r.due).length};
}
export function bunting({extra=0,gap=20,minutes=10,offers=[]}={}){
 const pitch=22+gap;
 const perChain=Math.ceil((1650+gap)/pitch-1e-9);
 const base=6*perChain;
 const extraFlags=extra>0?Math.ceil((extra*100+gap)/pitch-1e-9):0;
 const newFlags=Math.max(0,base+extraFlags-244);
 const baseNew=Math.max(0,base-244);
 const attach=base*minutes/600;
 const extraHours=(newFlags-baseNew)*15/244+extraFlags*minutes/600;
 return {base,perChain,baseNew,attach,extraFlags,newFlags,extraHours,
  chainLength:(perChain*pitch-gap)/100,cord:6*((perChain*pitch-gap)/100+1.4),
  offers:offers.map(({length,price})=>{
   if(!(length>0)||!(price>0))return null;
   const packs=Math.ceil(extra/length-1e-9);
   return {packs,metres:packs*length,cost:packs*price,perMetre:price/length};
  })};
}
