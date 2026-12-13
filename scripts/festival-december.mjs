import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual as same} from 'node:util';
import {buildProjectPlan} from '../js/project-plan.mjs';
import {customPhase,revisedDates} from '../js/calendar.mjs';
import {doneTask} from '../js/hub-model.mjs';
// One-time migration. Only process the verified snapshot. Never log event data.
const before=JSON.parse(fs.readFileSync(0,'utf8'));
const stable=v=>JSON.stringify(v,(_,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).sort(([a],[b])=>a<b?-1:a>b?1:0)):x);
const digest=createHash('sha256').update(stable(before)).digest('hex');
if(digest!=='c8a23f66993ec7c32e23beebdc0b17ad74948123dbb517e756fcd51a3d6d7b73')throw Error('Snapshot changed. Review before updating.');

const data=structuredClone(before),changes={};
const now=Date.now();
function set(path,value){
 if(value && typeof value==="object" && path.split("/").length===2)value={by:"Festplanung",ts:now,...value};
 const keys=path.split('/'),field=keys.pop();
 let row=data;
 for(const key of keys)row=row[key]??={};
 if(same(row[field],value))return;
 row[field]=value;
 changes[path]=value;
}
function fields(path,obj){for(const [k,v] of Object.entries(obj))set(path+'/'+k,v)}
function asset(id,values){
 const a=data.assets[id];
 const {item,note,planned}=values;
 fields('assets/'+id,values);
 if(a.budgetKey&&data.budget[a.budgetKey])fields('budget/'+a.budgetKey,{...(item?{title:item}:{}),...(note?{note}:{}),...(planned!=null?{planned}:{})});
 if(a.shoppingKey&&data.shopping[a.shoppingKey])fields('shopping/'+a.shoppingKey,{...(item?{item}:{}),...(note?{note}:{})});
}
for(const [id,due] of Object.entries(revisedDates)){
 const t=data.tasks[id];
 if(t&&!t.deleted&&!doneTask(t))set('tasks/'+id+'/due',due);
}
const mower='Schwamborn · 80 € für einen halben Tag, 126 € für einen ganzen Tag. Nach der Terminumfrage im Januar vor dem ersten Schnitt buchen und Rückgabe abstimmen.';
asset('grounds_machines',{item:'Erster Grünschnitt · AS 901, ein ganzer Tag',planned:126,rangeMin:126,rangeMax:126,qty:'1 Miettag',note:mower,next:'Gruppentermin im Januar abstimmen, dann vor dem Einsatz reservieren'});
set('shopping/plan_grounds_machines/qty','1 Miettag');
set('tasks/grounds_machines/note',mower);
set('assets/grounds_transport/next','Fahrer und Rückgabezeit nach Terminwahl bestätigen, nur einen Miettag einplanen');
const sanitary='Zustimmung liegt vor. Eine Kabine für bis zu 30 Personen eingeplant. Tank, Kabine und Zugang prüfen, Entleerungspreis anfragen. Vor dem Fest abpumpen, reinigen und herrichten. 300 € vorläufig, davon 150 € Entleerung, 25 € Reinigung, 25 € Handwaschen und 100 € Reserve.';
asset('grounds_sanitary',{note:sanitary,next:'Tank und Kabine prüfen, Erreichbarkeit und Preis klären, Entleerung vor dem Fest beauftragen'});
const sanitaryKey=Object.keys(data.decisions).find(k=>data.decisions[k].category==='Toilette');
fields('decisions/'+sanitaryKey,{title:'Sanitär · vorhandenes Dixi',text:sanitary});
set('pins/review_sanitary_contacts/text',data.pins.review_sanitary_contacts.text.replace('Kapazität und Gesamtkosten','und Gesamtkosten').replace('Noch keine Kontaktaufnahme oder Buchung bestätigt.','Preis und Rückmeldung stehen aus.'));
for(const id of ['potion_deco_small','potion_deco_medium','potion_deco_large','potion_glass_100ml','potion_glass_200ml']){
 fields('shopping/'+id,{bought:true,boughtAt:now,boughtBy:'Bestandsabgleich',note:(data.shopping[id].note||'')+' · Im Flaschenkauf über insgesamt 45 € enthalten.'});
}
for(const id of ['plan_getraenke_gesamt','plan_food_drinks'])set('shopping/'+id+'/archived',true);
set('assets/getraenke_gesamt/shoppingKey',null);
 delete data.assets.getraenke_gesamt.shoppingKey;
fields('shopping/drinks_hypocras',{item:'Hypocras · Kaufgetränk',note:'Ritterladen · vorhanden, keine eigene Rezeptur. Kein zweiter Einkauf.',bought:true,boughtAt:now,boughtBy:'Bestandsabgleich',budgetKey:'plan_food_drinks'});
set('assets/food_drinks/shoppingKey','drinks_hypocras');
asset('food_drinks',{note:'Kaufgetränk vorhanden. 40 € Planrahmen einschließlich alkoholfreier Alternative, tatsächlicher Kaufbetrag nicht bekannt.'});
set('shopping/drinks_hypocras/note','Ritterladen · Kaufgetränk vorhanden. Kein weiterer Kauf.');
fields('assets/essen_gesamt/foodPlan/decisions/6',{decided:true,answer:'Kaufgetränk vorhanden'});
fields('assets/essen_gesamt/foodPlan/decisions/9',{decided:true,answer:'Drei vorhandene Kühlboxen reichen aus.'});
asset('essen_gesamt',{note:'25 Personen inklusive Gastgeber und Helfer, höchstens 30. Veganer Schmortopf als Hauptgericht, kleine Grillstation und Frühstück für ca. zehn Personen. Zusatzkosten noch prüfen.'});
asset('kuehlung',{next:'Nur zusätzlichen Eisbedarf prüfen. Drei Kühlboxen reichen aus.'});
asset('regenregel',{note:'Bei anhaltend schlechtem Wetter wird das Fest verschoben.'});
for(const p of ['assets/craft_offen_12','budget/plan_craft_offen_12'])set(p+'/archived',true);
asset('schabracken',{item:'Pavillonverkleidung · Schabracken 3 × 6 m',note:data.assets.schabracken.note+' Zusatzstoff für einen zweiten Pavillon separat prüfen.'});
for(const p of ['assets/ledkerzen','budget/plan_ledkerzen'])fields(p,{archived:true,includedIn:'laternen'});
asset('laternen',{item:'LED-Laternen, Teelichter und LED-Kerzen',note:'Gekauft. Acht LED-Kerzen im Bestand. Die separate 20-€-Buchung bleibt archiviert und wird bis zur Belegklärung nicht zusätzlich zu den 86 € gezählt.'});
const led='LED-Belegabgleich · 86 € angesetzt. Die separate Buchung über 20 € ist archiviert, bis zur Klärung nicht zusätzlich gezählt.';
set('pins/winter_review_20261213/text',led);
set('pins/review_budget/text','Materialrahmen 260 €, Schabracken 40 €, Sanitär 300 € vorläufig. Erster Grünschnitt noch 276 €. Stoff, Grill und Frühstück auf Zusatzkosten prüfen. '+led);
fields('assets/spirit',{status:'Optional',budgetClass:'optional'});
set('budget/plan_spirit/budgetClass','optional');
const cloth={item:'Leinen oder naturfarbener Stoff für Tischdecken und Reserve',note:'Einige Meter, Menge nach Tischmaßen. Eventuell zusätzlicher Schabrackenstoff für den zweiten Pavillon. Kosten offen.'};
set('assets/table_linen',{...cloth,area:'Deko',status:'Zu kaufen',type:'Kaufen',planned:0,actual:0,shoppingKey:'plan_table_linen',budgetKey:'plan_table_linen',next:'Tische messen und Reststoff prüfen'});
set('shopping/plan_table_linen',{...cloth,category:'Deko',responsible:'',qty:'Nach Maß plus Reserve',bought:false,ts:now,budgetKey:'plan_table_linen'});
set('budget/plan_table_linen',{category:'Deko',paidBy:'',reimbursed:false,title:cloth.item,note:cloth.note,planned:0,actual:0,ts:now});
asset('eingangstor',{note:data.assets.eingangstor.note+' Kostenloses Holz teilweise verbraucht. Bestand nach dem Grünschnitt neu prüfen.'});
const roles=['Küchenleitung','Küchenhilfe und Essensausgabe','Getränkeversorgung','Begrüßung und Gästeempfang','Moderation','Wettkampfwertung','Questbetreuung','Musik und Technik','Erste Hilfe','Sanitärkontrolle','Transport und Materiallogistik','Reinigung und Müllentsorgung'];
for(const [i,role] of roles.entries()){
 if(Object.values(data.helpers).some(r=>r.role===role))continue;
 const category=['Küche','Küche','Getränke','Sonstiges','Sonstiges','Wettkampf','Sonstiges','Sonstiges','Sicherheit','Sonstiges','Fahrer','Abbau'][i];
 set('helpers/coord_role_'+i,{role,category,note:"",done:false,time:'',person:'',ts:now});
}
for(const [id,t] of Object.entries(data.helpers))if(t.person||t.done){
 fields('helpers/'+id,{previousAssignment:{person:t.person||'',done:!!t.done,time:t.time||''},person:'',done:false,note:[t.note,'Frühere Planung (noch keine aktuelle Einteilung): '+t.person].filter(Boolean).join(' · ')});
}
const guests='Wunschliste mit 25 Personen inklusive Gastgeber und Helfern, maximal 30. Einladung bis 15.03., Rückmeldung bis 15.04., Teilnehmerzahl bis 25.04., Camping und Verpflegungsmengen bis 30.04. Etwa zehn Übernachtungen mit Frühstück. Samstag Ende offen. Bei anhaltend schlechtem Wetter verschieben.';
set('decisions/coord_guests',{title:'Gäste, Camping und Wetter',text:guests,category:'Sonstiges',pinned:false,ts:now});
set('pins/coord_guests',{title:'Gäste und Rückmeldungen',text:guests,category:'Info',ts:now});
const plan=buildProjectPlan(data.tasks);
for(const [id,t] of Object.entries(data.customTasks)){
 const state=data.tasks['custom_'+id];
 if(doneTask(state||{})||state?.deleted)continue;
 const phaseId=customPhase(t,state),p=plan.find(p=>p.id===phaseId);
 fields('customTasks/'+id,{phaseId,categoryIndex:p.categories.findIndex(c=>c.title.includes('Freie Zusatzaufgaben'))});
}
for(const [k,t] of Object.entries(before.tasks)){
 if(doneTask(t)||t.deleted)assert.ok(same(data.tasks[k],t));
}
for(const c of ['assets','budget'])for(const [k,t] of Object.entries(before[c]))assert.equal(data[c][k].actual,t.actual);
process.stdout.write(JSON.stringify(changes));
