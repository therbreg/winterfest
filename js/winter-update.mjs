import {CURRENT_ASSETS} from './current-procurement-plan.mjs';
import {groundsAssets} from './grounds-plan.mjs';

export const WINTER_VERSION='2026-12-13-project-v1';
export const WORKSHOP_NOTE='12.–13.12.2026: Runensteine fertig; 244 Wimpel zugeschnitten und genäht, Aufspannen offen; sechs Banner vorbereitet; Holzschilder/Wegweiser lasiert; Questschild zusammengeschraubt. Mühlebrett benötigt Feinarbeit; Opfersteine und Fotopranger offen. Tedox vom 10.12.: 164,60 €; Helferverpflegung: 56 €; zusammen 220,60 €. Sonntag keine Zusatzkosten, keine Pizza; weiteres Material aus Helferbestand.';
const row=(area,item,planned,note,extra={})=>({area,item,planned,actual:0,type:'Kaufen',status:'Geplant',budgetClass:'core',note,...extra});
export const RECEIPTS=[
 ['baldachin_kauf',600,/baldachin.*6|6.*baldachin/i],
 ['grounds_motorsenses',364.24,/motorsensen|freischneider|toom/i],
 ['laternen',86,/laternen|led.*kerzen/i],
 ['zauberflaschen',45,/alchemistenflaschen|zauberflaschen|glasflaschen/i],
 ['kruege',43,/tonkrüge|tonkruege/i],
 ['tedox_20261210',164.60,/tedox/i],
 ['workshop_food_202612',56,/helferverpflegung.*bastel|bastel.*verpflegung/i],
 ['tonkonvolut',105,/tonkonvolut|ton.*konvolut/i],
 ['tonbecher',50,/zusätzliche.*tonbecher|tonbecher/i]
];
export const CRAFTS=[
 ['runensteine','Runensteine','Fertiggestellt','done'],
 ['opfersteine','Opfersteine','Noch anzufertigen','open'],
 ['wimpel','244 Wimpel','Zugeschnitten und genäht, Aufspannen auf Juteschnur offen','progress'],
 ['banner','Sechs Banner','Vorbereitet; Bemalung und Aufhängung offen','progress'],
 ['holzschilder','Holzschilder und Wegweiser','Lasiert; Trocknung und Beschriftung ausstehend','progress'],
 ['questschild','Questschild','Zusammengeschraubt; Beschriftung ausstehend','progress'],
 ['muehlebrett','Mühlebrett','Schlitze fein nacharbeiten','progress'],
 ['fotopranger','Fotopranger','Geplant; Materialbeschaffung teilweise offen','open'],
 ...['Wappenschilde','Holzamulette','Hauptquest-Siegel','Rabenwappen-Schablone','Regeltafel','Questpergamente','Schicksalskarten','Silberlinge','Brettspiel Fuchs und Gänse','Eingangskulisse','Waldgeistschrein','Ritualplatz und Monolithen','Pavillonverkleidung','Alchemistenstation'].map((name,i)=>['offen_'+i,name,'Keine neue Fertigstellungsbestätigung; bestehenden Abschluss prüfen','open'])
];
const overlap='Tedox und Helferbestand decken Material bereits teilweise ab. Alter Pauschalbetrag entfällt bis zur Inventur; tatsächlicher zusätzlicher Fehlbedarf noch unkalkuliert, nicht als kostenlos bestätigt.';
export const WINTER_ASSETS={
 tedox_20261210:row('Deko','Tedox-Einkauf 10.12.2026',164.60,'Sammelrechnung: Stoffe, Juteschnur, Holzmaterial, Lasur, Farben, Werkzeug und weitere Materialien. Keine erfundene Einzelpreisaufteilung.',{actual:164.60,status:'Gekauft'}),
 workshop_food_202612:row('Verpflegung','Helferverpflegung Bastelwochenende',56,'12.–13.12.2026; Sonntag keine zusätzlichen Kosten, keine Pizza. Mit Tedox insgesamt 220,60 €.',{actual:56,status:'Erledigt',type:'Verbrauch'}),
 tonkonvolut:row('Geschirr','Zusätzliches Tonkonvolut',105,'Bezahlt; noch bei einem Helfer. Übergabe und Transport voraussichtlich 2027; Menge und Zustand bei Übergabe inventarisieren.',{actual:105,status:'Gekauft',next:'Übergabe und bruchsicheren Transport 2027 abstimmen'}),
 tonbecher:row('Geschirr','Zusätzliche Tonbecher',50,'Bezahlt; genaue Stückzahl und Lagerort noch inventarisieren. Tongeschirr gesamt: 43 + 105 + 50 = 198 €.',{actual:50,status:'Gekauft'}),
 grounds_machines:row('Gelände & Grünschnitt','Erster Grünschnitt · AS 901, zwei volle Tage',300,'Schwamborn Angebot Nr. 2026012655 vom 15.09.2026: historisch 150 € brutto/Tag. 300 € ist Planwert, kein aktuelles Angebot. Keine Freischneider-Miete.',{type:'Mieten',status:'Zu reservieren',next:'Neues Angebot einholen und AS 901 für Januar/Februar 2027 reservieren'}),
 grounds_fuel:row('Gelände & Grünschnitt','Erster Grünschnitt · Kraftstoff und Transport',50,'Gemeinsames Planbudget; vorhandenen Anhänger, Kanister und bestätigten Transport berücksichtigen.',{type:'Verbrauch'}),
 grounds_transport:row('Gelände & Grünschnitt','Grünschnitt · vorhandener Transport',0,'Transportkosten sind im gemeinsamen Kraftstoff-/Transportbudget von 50 € enthalten.',{type:'Vorhanden',status:'Geklärt'}),
 grounds_food:row('Gelände & Grünschnitt','Erster Grünschnitt · Helferverpflegung',100,'Januar oder Februar 2027; genauer Termin offen.',{type:'Verbrauch'}),
 grounds_shopping:row('Gelände & Grünschnitt','Grünschnitt · Restmaterial prüfen',0,'Öl, Fäden, Handschuhe und Geräte bereits gekauft. Keine zusätzliche Materialpauschale im 450-€-Plan; etwaigen Fehlbedarf erst nach Inventur beziffern.',{type:'Entscheidung',status:'Offene Entscheidung'}),
 grounds_care:row('Gelände & Grünschnitt','Zweiter Grünschnitt · Kraftstoff und Verbrauchsmaterial',15,'Donnerstag 27.05.2027 mit vorhandenen Freischneidern; danach Lageraufbau. Verpflegung ausschließlich im Mai-Budget von 180 €.',{type:'Verbrauch',due:'2027-05-27'}),
 may_helper_food:row('Verpflegung','Helferverpflegung Mai · sechs Personen, bis drei Tage',180,'6 × 3 × 10 €: Frühstück, Mittagessen, Getränke, Snacks. Einschließlich zweitem Grünschnitt; keine zusätzliche Verpflegungsbuchung.',{type:'Verbrauch',due:'2027-05-27'}),
 fotopranger:row('Deko','Fotopranger · Eigenbau',65,'Paletten 20 €, zwei massive Stützen 20 €, Aussteifung 10 €, Beschläge 10 €, Schrauben 5 €. Zwei Ausschnittbretter, Lasur und Farbe vorhanden. Kostenloses Holz bevorzugen; bestätigte Einsparungen später abziehen. Standfest, jederzeit selbstständig zu öffnen, ohne funktionierende Verriegelung.',{type:'DIY',status:'Zu basteln'}),
 hybrid_larp:row('Programm','Hybrid-LARP-System',100,'Planbudget für das System. Druckmaterial darin enthalten; Fehlbedarf und Abgrenzung zu vorhandenen Questmaterialien prüfen.',{type:'DIY'}),
 musik_nebel:row('Technik','Musik und Nebel',200,'Planbudget; Bestand, konkreten Umfang und Fehlteile noch prüfen.'),
 second_canopy:row('Zelt & Pavillon','Zweiter Baldachin (optional)',0,'Optional; Preis noch offen. Vorhandener Baldachin und Pavillon bleiben Grundlage.',{status:'Optional',budgetClass:'optional'}),
 grounds_sanitary:row('Toilette','Sanitärlösung · Entscheidung offen',500,'Bestehenden vorläufigen Ansatz von 500 € beibehalten; Lösung und tatsächlicher Angebotspreis noch offen. Kein bestätigter Mietauftrag.',{type:'Entscheidung',status:'Offene Entscheidung'}),
 ...Object.fromEntries(['banner_wimpel','beschilderung','reparaturkoffer','eingangstor'].map(key=>[key,{...CURRENT_ASSETS[key],planned:0,note:overlap,status:'Offene Entscheidung'}])),
 druckmaterial:{...CURRENT_ASSETS.druckmaterial,planned:0,note:'Im Hybrid-LARP-Planbudget von 100 € enthalten; kein zweiter pauschaler Druckposten.',status:'Geplant'},
 ...Object.fromEntries(CRAFTS.filter(([id])=>!['fotopranger'].includes(id)).map(([id,name,note,status])=>['craft_'+id,row('Deko & Programm',name,0,note+' · Material zuerst aus Tedox und vorhandenem Bestand; Zusatzbedarf noch prüfen.',{type:'DIY',status:status==='done'?'Erledigt':'Zu basteln'})]))
};

const label=r=>[r.item,r.title,r.text].filter(Boolean).join(' ');
const num=v=>Number.isFinite(Number(v))?Number(v):0;
const paid=r=>num(r?.actual)>0;
const append=(a,b,max=700)=>[a,b].filter(Boolean).filter((v,i,all)=>all.indexOf(v)===i).join(' · ').slice(0,max);
const cancelled=r=>/^oa_|other.?ages/i.test(r.key||'')||/other.?ages/i.test([r.area,r.category,r.source].join(' '));

// Pure, reviewable reconciliation. No data is deleted; existing ledger links win.
export function winterPatch(data,now=Date.now()){
 if(data.assetMeta?.projectReviewVersion||data.assetMeta?.winterUpdateVersion===WINTER_VERSION)return {};
 const assets=structuredClone(data.assets||{}),budget=structuredClone(data.budget||{}),shopping=structuredClone(data.shopping||{});
 const patch={},issues=[],specs={...groundsAssets,...CURRENT_ASSETS,...WINTER_ASSETS};
 const put=(collection,key,value)=>{patch[`${collection}/${key}`]=value;};
 for(const [canonical,spec] of Object.entries(specs)){
  if(canonical.startsWith('oa_'))continue;
  const receipt=RECEIPTS.find(([id])=>id===canonical);
  const candidates=receipt?Object.entries(assets).filter(([key,a])=>key===canonical||receipt[2].test(label(a))):[];
  if(candidates.length>1){issues.push(`${spec.item}: mehrere mögliche Bestandsbuchungen (${candidates.map(([key])=>key).join(', ')}); vor weiterer Buchung manuell abgleichen.`);continue;}
  const key=candidates[0]?.[0]||canonical,old=assets[key]||{};
  if(old.archived&&!WINTER_ASSETS[canonical]&&!receipt)continue;
  const matches=Object.entries(budget).filter(([,b])=>receipt?receipt[2].test(label(b)):label(b)===spec.item);
  if(!old.budgetKey&&matches.length>1){issues.push(`${spec.item}: mehrere mögliche Kostenbuchungen; keine neue Buchung angelegt.`);continue;}
  const bk=old.budgetKey||matches[0]?.[0]||`plan_${key}`,ob=budget[bk]||{};
  if(matches.some(([id])=>id!==bk))issues.push(`${spec.item}: weitere Kostenbuchung vorhanden; Belege prüfen.`);
  if(paid(old)&&paid(ob)&&num(old.actual)!==num(ob.actual))issues.push(`${spec.item}: Ist-Abweichung zwischen Inventar (${old.actual}) und Kostenbuch (${ob.actual}); höheren Wert vorsorglich erhalten.`);
  let actual=Math.max(num(old.actual),num(ob.actual),num(spec.actual));
  if(receipt&&actual>receipt[1])issues.push(`${spec.item}: gespeicherter Ist-Wert ${actual} € über Angabe ${receipt[1]} €; bestätigte weitere Ausgaben nicht reduziert.`);
  const {budgetClass,...fields}=spec;
  const updated={...old,...fields,actual,planned:Math.max(num(spec.planned),actual),budgetKey:bk,archived:false,note:spec.note||old.note||'',updatedAt:now,updatedBy:'Projektstand 13.12.2026'};
  // Paid canonical purchases must never become unpaid or be archived by old seeds.
  if(receipt)updated.status=spec.status==='Erledigt'?'Erledigt':'Gekauft';
  else if(!WINTER_ASSETS[canonical]&&old.status)updated.status=old.status;
  assets[key]=updated;put('assets',key,updated);
  budget[bk]={...ob,title:spec.item,category:spec.area,planned:updated.planned,actual,budgetClass:budgetClass||'core',archived:false,note:String(spec.note||ob.note||'').slice(0,300),by:ob.by||'System',ts:ob.ts||now};
  put('budget',bk,budget[bk]);
  if(old.shoppingKey&&shopping[old.shoppingKey])put('shopping',old.shoppingKey,{...shopping[old.shoppingKey],item:spec.item,budgetKey:bk,bought:receipt?true:shopping[old.shoppingKey].bought,archived:false,note:String(spec.note||'').slice(0,300)});
 }
 // Remove future rental assumptions, retaining every actual expense visibly.
 for(const [key,a] of Object.entries(assets))if(cancelled({...a,key})){
  const b=budget[a.budgetKey]||{},actual=Math.max(num(a.actual),num(b.actual));
  put('assets',key,{...a,planned:actual,actual,status:actual?'Erledigt':'Verworfen',archived:!actual,note:append('Other-Ages-Mietausstattung entfällt. Vorhandene Ist-Ausgaben bleiben erhalten.',a.note)});
  if(a.budgetKey)put('budget',a.budgetKey,{...b,planned:actual,actual,archived:!actual});
  if(a.shoppingKey&&shopping[a.shoppingKey])put('shopping',a.shoppingKey,{...shopping[a.shoppingKey],archived:true});
 }
 for(const [key,b] of Object.entries(budget))if(cancelled({...b,key}))put('budget',key,{...b,planned:num(b.actual),archived:!paid(b)});
 // Old standalone wine/water assumptions are covered by the shared drinks plan.
 for(const key of ['soft','wein'])if(assets[key]){
  const a=assets[key],actual=num(a.actual);
  assets[key]={...a,planned:actual,status:actual?'Gekauft':'Vorhanden',note:'Im gemeinsamen Getränkebudget enthalten; kein zusätzlicher Planbetrag.',archived:!actual};
  put('assets',key,assets[key]);
  if(a.budgetKey&&budget[a.budgetKey])put('budget',a.budgetKey,{...budget[a.budgetKey],planned:actual,archived:!actual});
 }
 if(assets.ledkerzen&&paid(assets.ledkerzen))issues.push('LED-Kerzen: zusätzliche 20 € bereits gespeichert; mögliche Überschneidung mit dem gemeinsamen Laternen-/LED-Kauf von 86 €. Bis zur Belegklärung erhalten.');
 // Link all other inventory costs so every view uses the same ledger.
 for(const [key,a] of Object.entries(assets))if(!a.budgetKey&&(!a.archived||paid(a))&&(num(a.planned)>0||paid(a))){
  const bk=`plan_${key}`;
  put('assets',key,{...a,planned:Math.max(num(a.planned),num(a.actual)),budgetKey:bk});assets[key]={...a,planned:Math.max(num(a.planned),num(a.actual)),budgetKey:bk};
  const b={...(budget[bk]||{}),title:a.item,category:a.area||'Sonstiges',planned:Math.max(num(a.planned),num(a.actual)),actual:num(a.actual),note:String(a.note||'').slice(0,300),archived:false,budgetClass:a.status==='Optional'?'optional':'core',by:budget[bk]?.by||'System',ts:budget[bk]?.ts||now};
  budget[bk]=b;put('budget',bk,b);
 }
 // Include standalone confirmed ledger expenses in the common asset projection.
 const linked=new Set(Object.values(assets).map(a=>a.budgetKey).filter(Boolean));
 for(const [key,b] of Object.entries(budget))if(!linked.has(key)&&paid(b)){
  const possible=Object.values(assets).some(a=>label(a)===label(b)&&num(a.actual)===num(b.actual));
  if(possible){issues.push(`${b.title}: unverbundene Kostenbuchung mit gleichem Titel/Betrag; mögliche Doppelbuchung prüfen.`);continue;}
  put('budget',key,{...b,planned:Math.max(num(b.planned),num(b.actual)),archived:false});
  put('assets',`ledger_${key}`,{...(assets[`ledger_${key}`]||{}),item:b.title||'Weitere bestätigte Ausgabe',area:b.category||'Sonstiges',type:'Kaufen',status:'Gekauft',planned:Math.max(num(b.planned),num(b.actual)),actual:num(b.actual),budgetKey:key,note:b.note||'Bestätigte weitere Ausgabe aus dem Kostenbuch.',archived:false});
 }
 // Existing custom task ids, owners, checklists and completion evidence survive.
 for(const [id,name,note,status] of CRAFTS){
  const candidates=Object.entries(data.customTasks||{}).filter(([,t])=>String(t.text||'').toLocaleLowerCase('de').includes(name.toLocaleLowerCase('de')));
  const key=candidates[0]?.[0],taskKey=key?`custom_${key}`:`winter_${id}`,old=data.tasks?.[taskKey]||{};
  const confirmed=old.done===true||old.status==='done'||candidates[0]?.[1]?.done===true;
  const explicit=!id.startsWith('offen_'),done=confirmed||(explicit&&status==='done');
  put('tasks',taskKey,{...old,status:done?'done':explicit?status:'open',done,note:append(note,old.note,700),...(done?{by:old.by||'Projektstand',at:old.at||now}:{}),updatedAt:now,updatedBy:'Projektstand 13.12.2026'});
  if(key)put('tasks',`winter_${id}`,{...(data.tasks?.[`winter_${id}`]||{}),deleted:true});
  const ak='craft_'+id;
  if(assets[ak]&&done)put('assets',ak,{...assets[ak],status:'Erledigt'});
 }
 for(const id of ['other_ages_terms','reserve_other_ages','confirm_other_ages_transport','collect_other_ages','check_banquet_cases','decide_jute'])put('tasks',id,{...(data.tasks?.[id]||{}),deleted:true});
 put('tasks','grounds_machines',{...(data.tasks?.grounds_machines||{}),done:data.tasks?.grounds_machines?.done||false,status:data.tasks?.grounds_machines?.status||'open',note:'Neues Angebot für Januar/Februar 2027 einholen und AS 901 für zwei volle Tage reservieren. Alter Reservierungsabschluss gilt nicht für den neuen Termin.'});
 for(const [id,due,note] of [['grounds_first_cut','','Januar oder Februar 2027; genauer Termin offen.'],['grounds_second_cut','2027-05-27','Feinschnitt, danach Lageraufbau.'],['milestone_site_exposed','','Januar/Februar 2027; Termin offen.'],['milestone_site_ready','2027-05-27','Nach zweitem Grünschnitt Flächen kontrollieren.']])put('tasks',id,{...(data.tasks?.[id]||{}),due,note});
 put('pins','winter_workshop_20261213',{...(data.pins?.winter_workshop_20261213||{}),title:'Projektchronik · Bastelwochenende 12.–13.12.2026',category:'Info',text:WORKSHOP_NOTE,by:'Projektstand',ts:Date.parse('2026-12-13T18:00:00+01:00')});
 for(const [key,decision] of Object.entries(data.decisions||{}))if(/toilettenlösung final|sanitärlösung final/i.test(decision.title||''))put('decisions',key,{...decision,title:'Sanitärlösung weiterhin offen',text:'Stand 13.12.2026: Die endgültige Sanitärlösung ist noch offen. Vorhandenes Dixi und mögliche Mietlösung prüfen; Angebot, Handwaschen, Bereitstellung und Rückgabe klären. Der bestehende 500-€-Ansatz ist vorläufig, keine Buchung.',updatedAt:now,updatedBy:'Projektstand 13.12.2026'});
 put('pins','winter_review_20261213',{...(data.pins?.winter_review_20261213||{}),title:'Kostenabgleich · Stand 13.12.2026',category:'Info',text:issues.length?issues.join('\n'):'Neun bekannte Ausgaben: 1.513,84 €. Tongeschirr: 198 €. Tedox nicht zusätzlich auf Einzelmaterial verteilen. Weitere bestätigte Ausgaben bleiben erhalten. Unkalkulierte Fehlteile und Sanitärangebot separat prüfen.',by:'Projektstand',ts:now});
 put('assetMeta','winterUpdateVersion',WINTER_VERSION);
 return patch;
}

export async function ensureWinterUpdate({get,ref,update,db,dbPath}){
 const data=(await get(ref(db,dbPath('')))).val()||{};
 const patch=winterPatch(data);
 // Per-record writes match the existing Firebase rules; marker is committed last.
 for(const [path,value] of Object.entries(patch)){
  if(path==='assetMeta/winterUpdateVersion')continue;
  await update(ref(db,dbPath(path)),value);
 }
 if(Object.keys(patch).length)await update(ref(db,dbPath('assetMeta')),{winterUpdateVersion:WINTER_VERSION});
 return patch;
}

export function applyWinterTasks(phases){
 const all=()=>phases.flatMap(p=>p.categories.flatMap(c=>c.tasks));
 const removed=new Set(['other_ages_terms','reserve_other_ages','confirm_other_ages_transport','collect_other_ages','check_banquet_cases','decide_jute']);
 for(const p of phases)for(const c of p.categories)c.tasks=c.tasks.filter(t=>!removed.has(t.id));
 const update=(id,fields)=>Object.assign(all().find(t=>t.id===id)||{},fields);
 const exposure=all().find(t=>t.id==='milestone_site_exposed');
 for(const phase of phases)for(const category of phase.categories)category.tasks=category.tasks.filter(t=>t.id!=='milestone_site_exposed');
 if(exposure)phases.find(p=>p.id==='phase3').categories[0].tasks.unshift({...exposure,timing:'Januar / Februar 2027 · Termin offen'});
 const additions=CRAFTS.map(([id,name,note,status])=>({id:'winter_'+id,text:`${name}: ${note}`,prio:'prio-2',area:'Deko & Programm',status,done:status==='done',planStatus:status==='done'?'fertig':'offen',budgetKeys:[id==='fotopranger'?'fotopranger':'tedox_20261210']}));
 additions.push({id:'winter_clay_transport',text:'Tonkonvolut beim Helfer übernehmen, Stückzahlen prüfen und bruchsicher transportieren',prio:'prio-2',timing:'Voraussichtlich 2027; Termin abstimmen',area:'Logistik',budgetKeys:['tonkonvolut'],note:'Kauf bereits bezahlt: 105 €. Übergabe und Transport noch offen.'});
 phases.find(p=>p.id==='phase3').categories.push({title:'Bastelwochenende · Stand 13.12.2026',tasks:additions});
 update('setup_tableware',{text:'Eigenes Tongeschirr, Bretter und vorhandenes Serviermaterial verteilen; Fehlmengen nach Inventur klären',budgetKey:'tonkonvolut',budgetKeys:['kruege','tonkonvolut','tonbecher'],dependencies:['winter_clay_transport','apr_kuecheninventur']});
 update('return_rentals',{text:'Nach dem Fest Leihmaterial und gegebenenfalls bestätigte Mieten kontrollieren und zurückgeben',budgetKey:'',budgetKeys:[],dependencies:['setup_tableware']});
 update('may_material_packen',{budgetKey:'',budgetKeys:['tonkonvolut'],note:'Eigenes Geschirr und Küchenequipment berücksichtigen; keine Other-Ages-Abholung.'});
 const pack=all().find(t=>t.id==='may_material_packen');
 if(pack?.sections)for(const section of pack.sections)for(const item of section.items){if(item.id==='pack_banquet')item.text='Eigenes Tongeschirr (198 €), vorhandene Schüsseln, Sitzplätze nach Inventur';if(item.id==='pack_serving')item.text='Vorhandene Akazien-/Holzbretter, Holz-Einwegbesteck und vorhandene Stoffe';}
 update('heavy_build_logistics',{text:'Donnerstag nach dem Grünschnitt: Lageraufbau, Sitzplätze, Küche, Tor und große Konstruktionen aufbauen',due:'2027-05-27'});
 update('plan2_sicherheitscheck_aufbau',{text:'Freitag: Aufbau fertigstellen, Technik und alle Stationen prüfen; Mängelbeseitigung und Zeitreserve',due:'2027-05-28'});
 update('event_no_build',{text:'Samstagmorgen Abschlusskontrolle und letzte Veranstaltungsvorbereitungen; keine regulären Bauarbeiten',due:'2027-05-29'});
 update('milestone_site_ready',{text:'MEILENSTEIN · Site Ready 27.05. nach zweitem Grünschnitt: Flächen und Wege kontrolliert',due:'2027-05-27'});
 for(const id of ['toilet_trailer_terms','reserve_toilet_trailer','sanitary_delivery_check'])update(id,{text:id==='toilet_trailer_terms'?'Sanitärangebote und Lösungen vergleichen':id==='reserve_toilet_trailer'?'Sanitärlösung entscheiden und gewählte Lösung reservieren':'Gewählte Sanitärlösung, Bereitstellung, Handwaschen und Abholung bestätigen'});
 update('deko_april_production',{note:'244 Wimpel genäht, Aufspannen offen, sechs Banner vorbereitet, Schilder lasiert; Restarbeiten durchführen. Tedox und Helferbestand zuerst nutzen.'});
 update('grounds_machines',{text:'Neues Schwamborn-Angebot einholen und AS 901 reservieren',timing:'Vor dem ersten Grünschnitt Januar/Februar 2027',hint:'Angebot 2026012655 vom 15.09.2026 nur historische Referenz',sections:[{title:'Angebot und Reservierung',items:[{id:'winter_offer',text:'Aktuellen Preis für zwei volle Tage bestätigen lassen (historisch 150 € brutto/Tag)'},{id:'winter_reserve',text:'Termin im Januar/Februar abstimmen und AS 901 reservieren; keine Freischneider mieten'}]}]});
 for(const task of all()){
  if(task.budgetKeys)task.budgetKeys=task.budgetKeys.filter(key=>!key.startsWith('oa_'));
  if(task.dependencies)task.dependencies=task.dependencies.filter(key=>!removed.has(key));
 }
}
