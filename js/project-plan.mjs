import {finishPlan} from './festival.mjs';
import {calendarPlan,updateSchedule} from './calendar.mjs';
import {followUps} from './task-links.mjs';
// Authoritative monthly view. Stable ids connect every revision to Firebase history.
import {EVENT_PHASES} from './event-plan.mjs';
import {integrateGrounds} from './grounds-plan.mjs';
import {applyWinterTasks} from './winter-update.mjs';
import {integrateFood} from './food-plan.mjs';

export const MONTHS=[
 ['phase1','Dezember: Basteln & Klärung','Dezember 2026','2026-12-31'],
 ['phase2','Unabhängig bauen & beschaffen','Januar 2027','2027-01-31'],
 ['phase3','Grünschnitt, Vermessung & Bestand','Januar / Februar 2027',''],
 ['phase4','Lageplan & Kulissenbau','Februar / März 2027','2027-03-31'],
 ['phase5','Fertigstellen & testen','April 2027','2027-04-30'],
 ['phase6','Packen, Beschaffen & Absichern','1.–26. Mai 2027','2027-05-23'],
 ['phase7','Grünschnitt & Aufbau','27.–28. Mai 2027','2027-05-28'],
 ['phase8','Veranstaltung & Abschluss','29. Mai; Abbau ab 30. Mai 2027','2027-05-29']
];
const extra=(id,text,phase,due,dependencies=[],budgetKeys=[])=>({id,text,phase,due,dependencies,budgetKeys,prio:'prio-1',planStatus:'offen'});
const additions=[
 extra('crew_poll','Im Januar Freunde nach freien Terminen fragen und den ersten Grünschnitt für Januar oder Februar festlegen','phase3','2027-01-10'),
 extra('table_linen','Naturfarbenen Stoff oder Leinen für Tischdecken und Reserve ausmessen und kaufen. Extra Schabrackenstoff für zweiten Pavillon prüfen','phase3','2027-01-31',[],['table_linen']),
 extra('guest_deadline','Rückmeldeschluss · Zusagen, Übernachtungen, Frühstück und Unverträglichkeiten erfassen','phase5','2027-04-15',['send_invitations_rsvp']),
 extra('food_needs','Fruktose und Gluten individuell mit den Gästen klären und passende Alternativen für alle Mahlzeiten abstimmen','phase5','2027-04-25',['guest_deadline']),
 extra('food_breakfast_plan','Frühstück für etwa zehn Übernachtungsgäste planen und Einkauf ergänzen','phase5','2027-04-30',['coord_count','food_needs']),
 extra('food_breakfast','Sonntagsfrühstück für Übernachtungsgäste vorbereiten, ausgeben und aufräumen','phase8','2027-05-30',['food_breakfast_plan']),
 extra('food_grill','Kleine Grillstation neben dem Schmortopf betreuen und Grillaufsicht sicherstellen','phase8','2027-05-29',['review_kitchen_setup']),
 extra('dixi_finish','Vorhandene Kabine nach Entleerung und Reinigung optisch herrichten','phase7','2027-05-28',['sanitary_delivery_check']),

 extra('review_wood_inventory','Holz, Latten, Seile, Beschläge und Tedox-Restmaterial inventarisieren','phase2','2027-01-10',[],['eingangstor','pfosten','kulissen_seile','reparaturkoffer']),
 extra('review_free_material','Kostenlose Holz- und Materialquellen abfragen; nur geeignete, bestätigte Bestände einplanen','phase2','2027-01-20',['review_wood_inventory']),
 extra('review_pillory_design','Fotopranger konstruieren: standfest, selbstständig zu öffnen, ohne Verriegelung','phase2','2027-01-20',['review_wood_inventory'],['fotopranger']),
 extra('review_schabracken_measure','Vorhandenen 3 × 6 m Pavillon und seine Befestigungspunkte vermessen','phase2','2027-01-15',[],['schabracken']),
 extra('review_schabracken_cutplan','Zuschnittplan für Schabracken einschließlich Säumen und Befestigung erstellen','phase2','2027-01-20',['review_schabracken_measure'],['schabracken']),
 extra('review_schabracken_buy','Vorläufig drei Packungen IKEA DITTE natur 905.858.32 beschaffen und vorwaschen','phase2','2027-01-31',['review_schabracken_cutplan'],['schabracken']),
 extra('review_schabracken_test','Schabracken am vorhandenen Pavillon probeweise montieren und Befestigung prüfen','phase3','2027-02-28',['winter_offen_12'],['schabracken']),
 extra('review_sanitary_ownership','Tankzustand, Kabine und Zugang prüfen','phase3','',['grounds_first_cut'],['grounds_sanitary']),
 extra('review_access_survey','Zufahrtsbreite, Durchfahrtshöhe, Boden, Dixi-Abstand, Höhen, Rangieren, Materialtransport und Rettungszufahrt erfassen','phase3','',['grounds_first_cut']),
 extra('review_access_decision','Nach Vermessung über notwendige Erschließung entscheiden: Schotter, Fahrplatten oder Kabinenverlegung nur bei belegtem Bedarf','phase4','2027-03-15',['review_access_survey','grounds_measure'],['access_decision']),
 extra('review_anchor_design','Verankerung und Aussteifung aller Kulissen nach Lageplan und Bodenprüfung planen','phase4','2027-03-20',['plan2_lageplan_final','review_access_survey'],['pfosten','kulissen_seile','reparaturkoffer']),
 extra('review_stability_test','Standfestigkeit, Verbindungen und Verankerung von Pranger, Tor und Kulissen beim Probeaufbau prüfen','phase5','2027-04-25',['winter_fotopranger','entrance_build','review_anchor_design']),
 extra('review_games_test','Sämtliche Spielsysteme und Wettkämpfe einschließlich Mühle, Fuchs und Gänse, Bogen und Axtwurf testen','phase5','2027-04-25',['winter_muehlebrett','winter_offen_8']),
 extra('review_sanitary_booking','Professionelle Dixi-Entleerung vor dem Fest terminieren; Zugang und Leistungsumfang bestätigen','phase6','2027-05-20',['grounds_sanitary'],['grounds_sanitary']),
 extra('review_weather_safety','Wetterkonzept, Rettungswege, Materialtransport und Sicherheitsplan abschließend prüfen','phase6','2027-05-23',['plan2_lageplan_final','review_access_decision']),
 extra('review_kitchen_setup','Küche, Feuerstelle und Kochmaterial fertig aufbauen und kontrollieren','phase7','2027-05-28',['grounds_second_cut','food_equipment_buy']),
 extra('review_sanitary_after','Ab 30.05.: erneuten Entleerungsbedarf prüfen und gegebenenfalls Entsorgung beauftragen','phase8','2027-05-31',[],['sanitary_reserve']),
 extra('review_cost_close','Nach Abbau Belege, Erstattungen und endgültige Projektkosten abschließen','phase8','2027-06-07',['review_sanitary_after'])
];
const assignments={};
const assign=(phase,ids,due,fields={})=>ids.split(' ').filter(Boolean).forEach(id=>assignments[id]={phase,...(due!==undefined?{due}:{}),...fields});
assign('phase1','winter_runensteine winter_opfersteine winter_wimpel winter_holzschilder winter_questschild winter_muehlebrett toilet_trailer_terms deko_sep_prototyp','2026-12-31');
assign('phase2','winter_fotopranger winter_banner winter_offen_0 winter_offen_3 winter_offen_6 larp_rules_freeze larp_design_freeze friends_loans grounds_machines grounds_tools grounds_shopping grounds_ppe grounds_transport','2027-01-31');
assign('phase3','grounds_first_cut grounds_saturday grounds_sunday grounds_monday grounds_review grounds_measure grounds_photos grounds_model grounds_thursday grounds_friday grounds_food grounds_dixi milestone_site_exposed entrance_measure','');
assign('phase3','winter_offen_12','2027-02-20');
assign('phase4','layout_basisversorgung sanitary_requirements deko_winter_layout ritual_location grounds_layout grounds_sanitary reserve_toilet_trailer plan2_lageplan_final feb_strombedarf seating_commit plan2_helferrollen deko_material_plan entrance_design','2027-03-15');
assign('phase4','entrance_build winter_offen_9 winter_offen_10 winter_offen_13 winter_offen_1 winter_offen_2 winter_offen_4 winter_offen_5 winter_offen_7 winter_offen_8 winter_clay_transport larp_production food_inventory food_equipment_plan send_invitations_rsvp test_drink_dispensers add_consumables_to_list','2027-03-31');
assign('phase5','clay_oven_go_no_go','2027-04-05');
assign('phase5','winter_offen_11 ritual_project plan2_erste_hilfe plan2_loeschmittel optional_decor_go_no_go prepare_boundaries buy_fire_supplies cooling_storage_plan organize_water finalize_drink_amounts finalize_potion_ingredients','2027-04-24');
assign('phase5','food_quantities optional_decor_go_no_go','2027-04-30');
assign('phase6','food_fresh_buy plan2_getraenke_einkauf update_setup_map','2027-05-26');
assign('phase6','sanitary_delivery_check','2027-05-23');
assign('phase7','grounds_second_cut milestone_site_ready plan2_wetterschutz_aufbauen heavy_build_logistics plan2_strom_verlegen','2027-05-27');
assign('phase7','setup_separate_drink_stations setup_tableware setup_hygiene_waste','2027-05-28');
assign('phase8','plan2_abbau_muell plan2_abbau_material plan2_abbau_endkontrolle','2027-05-30');
assign('phase8','return_rentals','2027-05-31');
const detail={
 deko_sep_prototyp:{text:'Ergebnisse des Bastelwochenendes und vorhandene Muster von Bannern, Wimpeln und Stoff dokumentieren; laufende Produktion fortführen'},
 add_consumables_to_list:{text:'Nach Kücheninventur nur fehlende Servietten, Küchenrolle und Müllbeutel beschaffen; vorhandenes Geschirr nutzen, kein pauschaler Einwegbesteckkauf'},
 toilet_trailer_terms:{text:'QUIXX24 und alternativ KLEE kontaktieren: Fremdtank-Entleerung, Zufahrt, maximale Schlauchentfernung und Angebot abfragen',dependencies:[],note:'Kontaktdaten und Quellen im Sanitärbereich. Planwerte sind keine Angebote; noch keine Kontaktaufnahme bestätigt.'},
 now_dixie_zustand:{text:'Vorhandene mobile Toilettenkabine: bisherigen Zustandscheck dokumentieren; Detailprüfung für Nutzung und Entleerung folgt'},
 reserve_toilet_trailer:{text:'Entleerungsangebot mit Zugang, Leistungsumfang und Sanitärbudget abgleichen',dependencies:['toilet_trailer_terms','review_sanitary_ownership','review_access_survey'],note:'Keinen Toilettenwagen und keine zweite Kabine als feste Beschaffung bestellen.'},
 sanitary_requirements:{text:'Entleerbarkeit, Kapazität, Handwaschen, Licht und Rettungszugang für vorhandenes Dixi planen',dependencies:['review_sanitary_ownership','review_access_survey']},
 grounds_sanitary:{text:'Vorhandenes Dixi als Hauptlösung bestätigen; nur bei Nichteignung Mietfallback kalkulieren',dependencies:['reserve_toilet_trailer'],note:'Hauptlösung 300 € vorläufig, Fallback nicht gleichzeitig im Kernbudget.'},
 sanitary_delivery_check:{text:'Abschlusskontrolle der Kabine nach Entleerung, Reinigung und Einrichtung der Handwaschstation',dependencies:['review_sanitary_booking','coord_wash'],budgetKeys:['grounds_dixi','sanitary_handwash'],note:'Vorhandene Kabine; keine Liefer- oder Abholaufgabe.'},
 grounds_dixi:{text:'Vorhandene Kabine für Arbeitseinsatz reinigen; bei Bedarf fachgerechte Entleerung abstimmen',dependencies:['toilet_trailer_terms'],note:'Keine Eigenentsorgung. Bestätigte Ergebnisse des bisherigen Arbeitseinsatzes bleiben erhalten.'},
 grounds_measure:{dependencies:['grounds_first_cut']},grounds_photos:{dependencies:['grounds_first_cut']},
 grounds_model:{dependencies:['grounds_measure','grounds_photos'],timing:'Nach Vermessung und Fotos · Januar/Februar'},
 grounds_layout:{dependencies:['grounds_model','grounds_measure']},
 plan2_lageplan_final:{text:'Finalen Lageplan spätestens 14 Tage nach Vermessung erstellen; Ziel möglichst Mitte März',dependencies:['grounds_measure','grounds_photos','review_access_survey'],timing:'14 Tage nach Vermessung; Ziel 15.03.2027',note:'Der 15.03. ist ein Zieltermin. Sobald die Vermessung als erledigt datiert ist, wird die Frist daraus berechnet.'},
 entrance_measure:{dependencies:['grounds_first_cut']},
 layout_basisversorgung:{dependencies:['grounds_measure','review_access_survey']},
 deko_winter_layout:{dependencies:['grounds_measure']},ritual_location:{dependencies:['grounds_measure']},
 deko_material_plan:{text:'Geländespezifische Holz-, Seil- und Pfostenmengen nach Vermessung festlegen; Bestand und 260-€-Rahmen abgleichen',dependencies:['grounds_measure','plan2_lageplan_final','review_wood_inventory','review_free_material'],budgetKeys:['eingangstor','pfosten','kulissen_seile','reparaturkoffer','fotopranger']},
 entrance_design:{dependencies:['grounds_measure','plan2_lageplan_final']},
 entrance_build:{text:'Eingangstor und weitere Kulissen im März nach freigegebenem Lage- und Verankerungsplan bauen',dependencies:['entrance_design','review_anchor_design']},
 winter_fotopranger:{text:'Fotopranger im Januar bauen; unabhängig vom Grünschnitt',dependencies:['review_pillory_design']},
 winter_offen_12:{text:'Schabracken zuschneiden, säumen und Befestigungen herstellen; Januar/Februar unabhängig vom Grünschnitt',dependencies:['review_schabracken_buy'],budgetKeys:['schabracken'],note:'IKEA DITTE natur 905.858.32; drei Packungen vorläufig, Zuschnitt nach Pavillonmaß.'},
 winter_offen_9:{dependencies:['entrance_design','review_anchor_design']},
 winter_offen_10:{text:'Waldgeistschrein im März vorbereiten',dependencies:['ritual_location']},
 winter_offen_11:{text:'Monolithen und Altar im April fertigstellen und Standfestigkeit prüfen',dependencies:['ritual_location','review_anchor_design']},
 ritual_project:{text:'Ritualelemente: Vorbereitung im März, Fertigstellung und Prüfung im April',dependencies:['winter_offen_11']},
 winter_clay_transport:{timing:'März 2027',dependencies:[]},
 food_inventory:{text:'Kücheninventur einschließlich übernommenem Tongeschirr abschließen; vorhandenes Equipment berücksichtigen',dependencies:['winter_clay_transport']},
 food_equipment_plan:{text:'Nur tatsächliche Küchenfehlteile, Kauf-/Leihbedarf und Kühltransport festlegen',dependencies:['food_inventory']},
 food_stew_test:{due:'2027-02-28',dependencies:[]},food_fire_test:{phase:'phase5',due:'2027-04-10',dependencies:['food_stew_test']},food_equipment_buy:{dependencies:['food_equipment_plan']},
 food_quantities:{text:'Menü, Mengen und Vorbereitungsplan Ende April finalisieren; im Mai mit Rückmeldungen abgleichen',dependencies:['food_menu_freeze']},
 food_day_morning:{text:'Kühlware transportieren, fertige Küche und Feuerstelle kontrollieren, Markttafel bestücken; keine Bauarbeiten'},
 setup_tableware:{dependencies:['winter_clay_transport','food_inventory']},
 plan2_event_dixie:{text:'Vorhandenes Dixi morgens kontrollieren: sauber, erreichbar, Handwaschen, Papier und Beleuchtung',dependencies:['sanitary_delivery_check']},
 feb_strombedarf:{dependencies:['plan2_lageplan_final']},
 heavy_build_logistics:{dependencies:['grounds_second_cut']},plan2_wetterschutz_aufbauen:{dependencies:['grounds_second_cut']},
 milestone_site_ready:{dependencies:['grounds_second_cut']},
 milestone_build_complete:{due:'2027-05-28',dependencies:['plan2_sicherheitscheck_aufbau']},
 milestone_production_complete:{due:'2027-05-09'},milestone_concept_freeze:{due:'2027-03-31'}
};

export function buildProjectPlan(state={}){
 const seed=structuredClone(EVENT_PHASES);integrateGrounds(seed);applyWinterTasks(seed);integrateFood(seed);
 const result=MONTHS.map(([id,title,subtitle])=>({id,title,subtitle,label:id.replace('phase','Phase '),categories:[],timeline:seed.find(p=>p.id===id)?.timeline||[]}));
 const defaultMap={phase1:'phase1',phase2:'phase1',phase3:'phase2',phase4:'phase4',phase5:'phase5',phase6:'phase6',phase7:'phase7',phase8:'phase8'};
 const add=(task,origin)=>{
  const override={...assignments[task.id],...detail[task.id]};
  const phaseId=override.phase||task.phase||defaultMap[origin]||'phase2';
  const phase=result.find(p=>p.id===phaseId),month=MONTHS.find(p=>p[0]===phaseId);
  const item={...task,...override,due:override.due??task.due??month[3]};delete item.phase;
  if(phaseId==='phase3'&&!item.timing&&!item.due)item.timing='Januar/Februar 2027; Termin nach Grünschnitt abstimmen';
  if(task.id==='grounds_first_cut')item.timing='Januar/Februar 2027; genauer Termin offen';
  if(!assignments[task.id]&&!detail[task.id]?.due&&item.due&&item.due<'2026-12-01')item.due=month[3];
  const title=phaseId==='phase8'?(item.due>'2027-05-29'?'Abbau & Abschluss ab 30.05.':'Veranstaltung · 29.05.'):phaseId==='phase6'&&item.due>'2027-05-23'?'Letzte Beschaffungen · 24.–26.05.':phaseId==='phase7'?item.due==='2027-05-27'?'Donnerstag · Schnitt und Hauptaufbau':'Freitag · Fertigstellen und prüfen':item.area||item.tag||'Projektaufgaben';
  let category=phase.categories.find(c=>c.title===title);if(!category){category={title,tasks:[]};phase.categories.push(category);}category.tasks.push(item);
 };
 for(const p of seed)for(const c of p.categories)for(const task of c.tasks)add(task,p.id);
 for(const task of additions)add(task);
 for(const phase of result){
  phase.categories.push({title:'➕ Freie Zusatzaufgaben',tasks:[]});
  const tasks=followUps.filter(t=>t.phase===phase.id).map(t=>({...t,dependencies:[]}));
  if(tasks.length)phase.categories.push({title:'Organisation & Abstimmung',tasks});
 }
 // Dependency aliases refer to retained tasks, never to removed food or rental tasks.
 const alias={apr_kuecheninventur:'food_inventory',apr_mengenplanung:'food_quantities',plan2_essenskonzept:'food_menu_freeze'};
 for(const task of result.flatMap(p=>p.categories.flatMap(c=>c.tasks)))task.dependencies=[...new Set((task.dependencies||[]).map(id=>alias[id]||id))];
 updateSchedule(result.flatMap(p=>p.categories.flatMap(c=>c.tasks)));
 finishPlan(result);
 return calendarPlan(result,state);
}

export function layoutDeadline(state={}){
 const manual=state.plan2_lageplan_final;
 const limit=manual?.due&&manual.due<'2027-03-15'?manual.due:'2027-03-15';
 const measure=state.grounds_measure;
 if(!(measure?.done||measure?.status==='done')||!Number.isFinite(Number(measure.at))||!Number(measure.at))return limit;
 const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(Number(measure.at)));
 const due=new Date(Date.parse(date+'T12:00:00Z')+14*86400000).toISOString().slice(0,10);
 return due<limit?due:limit;
}
