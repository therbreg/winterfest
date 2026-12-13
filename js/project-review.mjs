import {ensureWinterUpdate} from './winter-update.mjs';
import {buildProjectPlan} from './project-plan.mjs';
export const REVIEW_VERSION='2026-12-13-review-v2';
export const MATERIAL_KEYS=['eingangstor','pfosten','kulissen_seile','reparaturkoffer','fotopranger'];
export const SANITARY_KEYS=['grounds_sanitary','grounds_dixi','sanitary_handwash','sanitary_reserve'];
export const OPEN_COST_BASELINE=['absperrung','banner_wimpel','beschilderung','craft_banner','craft_holzschilder','craft_muehlebrett','craft_offen_0','craft_offen_1','craft_offen_10','craft_offen_11','craft_offen_12','craft_offen_13','craft_offen_2','craft_offen_3','craft_offen_4','craft_offen_5','craft_offen_6','craft_offen_7','craft_offen_8','craft_offen_9','craft_opfersteine','craft_questschild','craft_wimpel','eingangstor','grounds_shopping','reparaturkoffer'];
const spec=(area,item,planned,note,extra={})=>({area,item,planned,note,type:'Kaufen',status:'Geplant',...extra});
export const REVIEW_ASSETS={
 eingangstor:spec('Kulissenbau · Material','Kanthölzer und Latten · Kulissenbau',60,'Teil des gemeinsamen 260-€-Rahmens. Ersetzt Eingangstor-Holzpauschale; vorhandenes und kostenloses Holz zuerst. Geländemengen erst nach Vermessung. Prangerholz separat in dessen 65 €.'),
 pfosten:spec('Kulissenbau · Material','Pfosten · Kulissenbau und Abgrenzung',45,'Bestehende 45 € im 260-€-Rahmen weitergeführt. Keine zweite Pfostenpauschale; Mengen und Verankerung nach Vermessung.'),
 kulissen_seile:spec('Kulissenbau · Material','Dickere Seile und Befestigungsseile',60,'Teil des 260-€-Rahmens. Vorhandenes Sisal und Tedox-Juteschnur berücksichtigen; geeignete tragende Befestigung gesondert prüfen. Bedarf nach Vermessung.'),
 reparaturkoffer:spec('Kulissenbau · Material','Schrauben, Beschläge und Verbinder · Kulissenbau',30,'Teil des 260-€-Rahmens; ersetzt alte Befestigungspauschalen. Tedox und Bestand zuerst. Keine erneute Kalkulation der bereits im Prangerbudget enthaltenen Beschläge/Schrauben.'),
 fotopranger:spec('Kulissenbau · Material','Fotopranger · Eigenbau',65,'Im 260-€-Rahmen enthalten: Paletten 20 €, Stützen 20 €, Aussteifung 10 €, Beschläge 10 €, Schrauben 5 €. Ausschnittbretter, Lasur und Farbe vorhanden. Kostenloses Holz bevorzugen. Standfest, selbstständig zu öffnen, ohne Verriegelung. Bau vor Grünschnitt möglich.',{type:'DIY',status:'Zu basteln'}),
 schabracken:spec('Pavillon','Schabracken · 3 × 6 m Pavillon',40,'IKEA DITTE natur 905.858.32, 150 × 300 cm: vorläufig 3 × 9,99 € = 29,97 €; ca. 10 € Näh-/Befestigungsmaterial, gerundet 40 €. Nach Pavillonmaß zuschneiden, Stoff vorwaschen. Zusätzliche Versandkosten ggf. prüfen. Januar/Februar unabhängig vom Grünschnitt.',{type:'DIY',status:'Zu basteln',source:'IKEA · DITTE 905.858.32',qty:'Vorläufig 3 Packungen',next:'Pavillon vermessen, Zuschnittplan, Beschaffung, Vorwaschen, Nähen, Probeaufbau'}),
 grounds_sanitary:spec('Toilette','Vorhandenes Dixi · professionelle Tankentleerung',150,'Vorläufiger Planwert, kein Angebot. Hauptlösung: vorhandene Kabine. QUIXX24 bzw. KLEE nach Fremdtank, Zufahrt, Schlauchdistanz und Gesamtpreis fragen. Zusammen mit Reinigung 25 €, Handwaschen 25 € und Reserve 100 € insgesamt 300 €.',{type:'Entscheidung',status:'Offene Entscheidung',next:'Eigentum, Tankzustand, Kapazität und Erreichbarkeit prüfen; Angebot einholen',source:'QUIXX24 / alternativ KLEE'}),
 grounds_dixi:spec('Toilette','Vorhandenes Dixi · Reinigung und Desinfektion',25,'Teil der 300-€-Hauptlösung, vorläufig und kein Angebot. Materialbestand zuerst prüfen; keine zusätzliche Reinigungspauschale in Grünschnitt oder Kulissen.',{type:'Verbrauch',status:'Zu kaufen',next:'Nach fachgerechter Entleerung reinigen und desinfizieren'}),
 sanitary_handwash:spec('Toilette','Handwaschstation und Verbrauchsmaterial',25,'Teil der 300-€-Hauptlösung, vorläufig. Seife, Papier und Handwaschstation; vorhandene Kanister berücksichtigen. Keine Doppelbeschaffung über allgemeines Verbrauchs- oder Wasserbudget.',{type:'Verbrauch'}),
 sanitary_reserve:spec('Toilette','Reserve · weitere Entleerung oder Mehraufwand',100,'Teil der 300-€-Hauptlösung; nur vorläufige Reserve, keine Bestellung oder Rechnung. Zusätzliche Entleerung nach dem Fest nach Bedarf.',{type:'Entscheidung'}),
 sanitary_fallback:spec('Toilette','Sanitär-Mietlösung · ausschließlich Fallback',500,'Historischer Platzhalter, kein aktuelles Angebot. Nur statt der Hauptlösung aktivieren, wenn vorhandene Kabine ungeeignet ist. Nicht gleichzeitig als notwendige Kosten summieren.',{type:'Mieten',status:'Fallback'}),
 access_decision:spec('Gelände & Grünschnitt','Erschließung · offene Bedarfsentscheidung',0,'Kein fester Schotterweg eingeplant. Erst nach Grünschnitt und Vermessung entscheiden, ob Schotter, Fahrplatten oder Kabinenverlegung nötig sind. Bedarf und Kosten unbeziffert.',{type:'Entscheidung',status:'Offene Entscheidung'}),
 craft_offen_12:spec('Deko & Programm','Pavillonverkleidung / Schabracken',0,'Kosten im zentralen Schabrackenbudget von 40 € enthalten; kein zweiter Stoff-/Nähposten.',{type:'DIY',status:'Zu basteln'})
};
const n=v=>Number(v)||0;
export function reviewPatch(data,now=Date.now()){
 if(data.assetMeta?.projectReviewVersion===REVIEW_VERSION)return {};
 const patch={},assets=data.assets||{},budget=data.budget||{},shopping=data.shopping||{};
 const put=(c,k,v)=>{patch[`${c}/${k}`]=v;};
 for(const [key,s]of Object.entries(REVIEW_ASSETS)){
  const old=assets[key]||{},bk=old.budgetKey||`plan_${key}`,b=budget[bk]||{};
  const actual=Math.max(n(old.actual),n(b.actual));
  const status=['Gekauft','Erledigt','Vorhanden'].includes(old.status)&&!old.archived?old.status:s.status;
  const asset={...old,...s,status,actual,planned:Math.max(s.planned,actual),archived:false,budgetKey:bk,updatedAt:now,updatedBy:'Projektprüfung 13.12.2026'};
  put('assets',key,asset);
  put('budget',bk,{...b,title:s.item,category:s.area,planned:asset.planned,actual,archived:s.status==='Fallback',budgetClass:'core',note:s.note.slice(0,300),by:b.by||'Projektprüfung',ts:b.ts||now});
  if(old.shoppingKey&&shopping[old.shoppingKey])put('shopping',old.shoppingKey,{...shopping[old.shoppingKey],item:s.item,category:s.area,note:s.note.slice(0,300),archived:s.status==='Fallback',budgetKey:bk});
 }
 // No completion fields are changed by this migration, including custom tasks.
 const plan=buildProjectPlan();
 for(const phase of plan)for(const category of phase.categories)for(const task of category.tasks){
  const old=data.tasks?.[task.id]||{};
  if(old.done||old.status==='done'||old.deleted)continue;
  put('tasks',task.id,{...old,due:task.due||'',updatedAt:now,updatedBy:'Projektprüfung 13.12.2026'});
 }
 for(const [key,t]of Object.entries(data.customTasks||{})){
  const state=data.tasks?.[`custom_${key}`]||{};if(state.done||state.status==='done'||state.deleted)continue;
  let phaseId=t.phaseId,text=t.text,due=state.due||'';
  if(/dixi|toilett|abpump/i.test(text)){phaseId='phase6';due='2027-05-23';text=/abpump/i.test(text)?'Fachgerechte Entleerung der vorhandenen Kabine organisieren; Angebot und Zugang vorher klären':'Vorhandene Kabine nach Entleerung reinigen und für das Fest vorbereiten';}
  else if(/Befestigungssystem|Gesamtkonzept Pavillon/i.test(text)){phaseId='phase2';due='2027-01-31';}
  else if(/potion_glass_(drink_plan|buy_filling|labels)/.test(key)){phaseId='phase4';due='2027-03-31';}
  else if(/potion_glass_(clean|deco_fill)/.test(key)){phaseId='phase5';due='2027-04-30';}
  else if(/potion_glass_drink_prep/.test(key)){phaseId='phase6';due='2027-05-23';}
  else if(/potion_glass_(fill_drinks|station)/.test(key)){phaseId='phase7';due='2027-05-28';}
  if(phaseId!==t.phaseId||text!==t.text||due!==state.due){put('customTasks',key,{...t,text,phaseId,categoryIndex:plan.find(p=>p.id===phaseId)?.categories.length-1||0});put('tasks',`custom_${key}`,{...state,due});}
 }
 // Retire any surviving Other-Ages plan without touching sunk expenditure or history.
 for(const [key,a]of Object.entries(assets))if(key.startsWith('oa_')){
  const b=budget[a.budgetKey]||{},actual=Math.max(n(a.actual),n(b.actual));
  put('assets',key,{...a,planned:actual,actual,archived:!actual,status:actual?'Erledigt':'Verworfen'});
  if(a.budgetKey)put('budget',a.budgetKey,{...b,planned:actual,actual,archived:!actual});
  if(a.shoppingKey&&shopping[a.shoppingKey])put('shopping',a.shoppingKey,{...shopping[a.shoppingKey],archived:true});
 }
 const sanitary='Bevorzugt vorhandene mobile Toilettenkabine: Eigentum, Zustand, Kapazität, Zufahrt und professionelle Entleerung prüfen. 300 € vorläufig: Entleerung 150 €, Reinigung 25 €, Handwaschen 25 €, Reserve 100 €. Keine Angebote. Mietlösung nur als Alternative, nicht gleichzeitig notwendige Kosten.';
 const decision=Object.entries(data.decisions||{}).find(([,v])=>/Sanitär|Toilettenlösung/i.test(v.title||''))?.[0]||'review_sanitary';
 put('decisions',decision,{...(data.decisions?.[decision]||{}),title:'Sanitär · vorhandenes Dixi bevorzugt',text:sanitary,category:'Toilette',by:data.decisions?.[decision]?.by||'Projektprüfung',ts:data.decisions?.[decision]?.ts||now,updatedAt:now,updatedBy:'Projektprüfung 13.12.2026'});
 put('pins','review_sanitary_contacts',{title:'Sanitär · Kontakte und Angebotsprüfung',category:'Info',by:'Projektprüfung',ts:now,text:'QUIXX24: laut Projektangabe 02241 3223361, quixx24@ksgruppe.com. Die Website nennt derzeit 02241 1460070; Kontaktdaten vor Anfrage abgleichen. https://www.quixx24.de/abwasserentsorgung-und-faekalienentsorgung/ · Alternative KLEE Bornheim: 02227 9267394, https://www.klee-entsorgung.de/ · Zufahrt, Schlauchentfernung, Tankart/-zustand, Kapazität und Gesamtkosten anfragen. Noch keine Kontaktaufnahme oder Buchung bestätigt.'});
 put('pins','review_budget',{title:'Budgetpuffer nur vorläufig',category:'Info',by:'Projektprüfung',ts:now,text:'Kulissenrahmen 260 € konsolidiert bestehende Pfosten-/Prangerposten. Sanitär 300 € ersetzt 500 €; Fallback separat. Schabracken 40 €. Nicht kalkulierte Bedarfe können den Puffer reduzieren. Separate LED-Kerzen 20 € bleiben als mögliche Doppelbuchung zu den 86 € Laternen/LED erhalten.'});
 put('assetMeta','projectReviewVersion',REVIEW_VERSION);
 return patch;
}
export async function ensureProjectReview(io){
 const {get,ref,update,db,dbPath}=io;
 await ensureWinterUpdate(io);
 const data=(await get(ref(db,dbPath('')))).val()||{};
 const patch=reviewPatch(data);
 // Atomic update: failed validation cannot leave a half-applied revision.
 if(Object.keys(patch).length)await update(ref(db,dbPath('')),patch);
 return patch;
}
