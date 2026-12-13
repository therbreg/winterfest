import {revisedDates} from './calendar.mjs';
export const views = {assets:'Ausstattung',shopping:'Einkauf',budget:'Kosten',tentleads:'Zeltanfragen',food:'Verpflegung',grounds:'Grünschnitt',helpers:'Helfer',timeline:'Ablauf'};

// Stable IDs only. Categories already referenced by customTasks retain their indices.
export const followUps = [
 ['receipts',1,'31','LED-Belege über 20 € und 86 € auf Überschneidung prüfen','budget'],
 ['glass',1,'31','Fünf Flaschenpositionen mit den beiden Bestellungen und dem Beleg über 45 € abgleichen','shopping','zauberflaschen'],
 ['costs',2,'31','Unkalkulierte Posten einzeln prüfen, Tedox-Bestand abziehen und Restbedarf beziffern','budget'],
 ['rsvp',4,'15','Rückmeldefrist, Übernachtungsbedarf und Abfrage von Unverträglichkeiten für die Einladung festlegen','food'],
 ['camp',4,'31','Campingbedarf erfassen und Übernachtungsplätze im Lageplan zuweisen','grounds'],
 ['tools',4,'31','Grillwerkzeug inventarisieren und nur Fehlteile in die Küchenliste übernehmen','food shopping','grillwerkzeug'],
 ['sisal',4,'15','Sisalseil für Pavillon und Geländedeko reservieren','assets','sisal'],
 ['alchemy',4,'31','Bauzustand der Alchemistenstation prüfen, Fehlendes fertigstellen und Abschluss bestätigen','assets','craft_offen_13'],
 ['boxes',5,'15','Lagerboxen nach Größe und Anzahl prüfen und fehlende Größen ergänzen','shopping','lagerboxen'],
 ['grill',5,'10','Grillaufbau mit vorhandenem Rost testen','food','grillrost'],
 ['lamps',5,'30','Jeder Laterne eine LED-Kerze zuordnen und Beleuchtung testen','assets','ledkerzen'],
 ['guests',5,'20','Fehlenden Rückmeldungen nachgehen und Ernährungsbedürfnisse bestätigen','food'],
 ['count',5,'29','Gästezahl für Küche, Getränke und Sitzplätze bestätigen','food'],
 ['met',5,'30','Metsorten und Mengen nach Gästezahl bestimmen','food shopping','met'],
 ['spirits',5,'30','Über optionale Spirituosen entscheiden und gegebenenfalls Auswahl und Mengen festlegen','food shopping','spirit'],
 ['travel',6,'09','Anfahrt, Parkplätze und Übernachtungsmöglichkeiten an Gäste kommunizieren','grounds'],
 ['cars',6,'15','Fahrzeugzuordnung und Transportkapazitäten bestätigen','helpers assets'],
 ['loans',6,'20','Leihmaterial mit Rückgabeort, Frist und Zuständigen dokumentieren','helpers assets'],
 ['welcome',6,'20','Empfang besetzen und Begrüßung vorbereiten','helpers timeline'],
 ['moderation',6,'20','Moderation und Übergänge zwischen den Programmpunkten vorbereiten','helpers timeline'],
 ['awards',6,'20','Siegerehrung vorbereiten und Zuständigkeit festlegen','helpers timeline'],
 ['rain',6,'20','Schlechtwetterablauf festlegen und an Beteiligte kommunizieren','grounds helpers timeline'],
 ['brief',6,'23','Ablauf und Einsatzzeiten mit allen Helfern durchsprechen','helpers timeline'],
 ['meals',6,'23','Helferverpflegung für die Aufbautage im Mai organisieren','helpers food shopping'],
 ['wash',6,'23','Handwaschstation, Seife, Papier und Beleuchtung vorbereiten','grounds food shopping','sanitary_handwash'],
 ['pavilion',7,'28','Pavillon mit Schabracken, Stoff, Seilen und Bannern verkleiden','helpers assets','pavillon'],
 ['arrival',8,'29','Gäste empfangen und Tagesablauf vorstellen','helpers timeline'],
 ['ceremony',8,'29','Siegerehrung, Ritual und Auktion moderieren','helpers timeline'],
 ['tavern',8,'29','Tavernenabend eröffnen und Übergabe an das Abendteam koordinieren','helpers timeline'],
 ['dishes',8,'30','Tongeschirr reinigen, zählen und bruchsicher einlagern','food helpers assets'],
 ['stock',8,'31','Übrige Materialien inventarisieren und Lagerorte dokumentieren','assets']
].map(([id,n,day,text,areas,asset])=>({
 id:'coord_'+id,phase:'phase'+n,text,prio:'prio-2',due:(n===1?'2026-12':n===2?'2027-01':n===4?'2027-03':n===5?'2027-04':'2027-05')+'-'+day,
 areas:areas.split(' '),budgetKeys:asset?[asset]:[]
}));

export function taskViews(t){
 if(t.linkedViews) return [...new Set([...t.linkedViews.split(',').filter(v=>views[v]),...(t.helperKey?['helpers']:[])])];
 const id=t.key||t.id;
 const labels=[t.area,t.tag,t.text?.replace(/unabhängig vom Grünschnitt/gi,"")].join(' ');
 const set=new Set(t.areas||[]);
 if(['grounds_food','winter_clay_transport','coord_meals'].includes(id))set.add('helpers');
 if(['grounds_food','winter_clay_transport','food_equipment_buy','cooling_storage_plan','organize_water','review_kitchen_setup','buy_fire_supplies','setup_tableware','setup_hygiene_waste','review_free_material','review_wood_inventory'].includes(id))set.add('assets');
 if(['crew_poll','food_breakfast','food_grill'].includes(id))set.add('helpers');
 if(['crew_poll','review_free_material','dixi_finish'].includes(id))set.add('grounds');
 if(['table_linen','dixi_finish'].includes(id))set.add('assets');
 if(['food_needs','food_breakfast_plan','guest_deadline'].includes(id))set.add('food');
 if(t.helperKey)set.add('helpers');
 if(/kabine|Toilette|Entleerung|Dixi/i.test(labels)){set.add('grounds');set.add('assets');}
 if(/deko_|music_|fog_test|rampe_sichern|milestone_build_complete/.test(id)||/Befestigungssystem/i.test(labels))set.add('assets');
 if(/larp_|music_|milestone_build_complete/.test(id))set.add('timeline');
 if(/^food_|grounds_food|winter_clay_transport|review_kitchen_setup|buy_fire_supplies|cooling_storage_plan|organize_water|setup_tableware|setup_hygiene_waste|drink|trinkwasser|getraenke/.test(id)||/Küche|Verpflegung|Getränk|\bEssen|Kühl|Geschirr|Lebensmittel/i.test(labels))set.add('food');
 if(/^grounds_|review_(access|anchor|sanitary)|sanitary|toilet|reserve_toilet|milestone_site|entrance_measure|lageplan/.test(id)||/Grünschnitt|Gelände|Zufahrt|Dixi|Lageplan|Vermessung/i.test(labels))set.add('grounds');
 if(/helfer|aufsicht|transport|abbau|aufbau|fahrer|rückgabe|besetz|einsatzzeit/i.test(id+' '+labels))set.add('helpers');
 if(t.phaseId==='phase8'&&t.due<='2027-05-29'||/event_|larp_event|dramaturg|ritual|wettkampf|ablauf|questfinale/i.test(id+' '+labels))set.add('timeline');
 if(/budget|kosten|erstattung|beleg|kalkul|angebot/i.test(labels)||t.budgetKeys?.length||t.budgetKey)set.add('budget');
 if(/zelt|baldachin/i.test(labels))set.add('tentleads');
 if(/beschaff|einkauf|kaufen|bestell|besorg|materialbedarf|verbrauchsmaterial|reservier|miete|angebot|fehlteil/i.test(labels))set.add('shopping');
 if([...set].some(v=>['budget','shopping','tentleads'].includes(v))||/^(winter_|custom_potion_|review_|grounds_|entrance_|setup_)|equipment/.test(id)||/ausstattung|strom|material|inventur|deko|beleuchtung|technik|packen|geschirr|kühl|werkzeug|schilder|verleih|transport|aufbau|pavillon|feuer|wasser|sitz|sanitär/i.test(labels))set.add('assets');
 return [...set];
}

export function shoppingReview(key,shopping,assets){
 if(shopping[key]?.reviewed)return '';
 if(shopping[key]?.item==='Holzpfähle'&&shopping[key]?.note?.includes('80 Stück'))return '80 Stück sind eine alte Schätzung. Erst nach Grünschnitt und Vermessung den Bedarf mit dem Pfostenbestand abgleichen.';
 if(/^potion_(deco_(large|medium|small)|glass_(100|200)ml)$/.test(key)&&
    (shopping.plan_zauberflaschen?.bought||assets.zauberflaschen?.status==='Gekauft'))
   return 'Flaschen bereits als Sammelkauf erfasst. Vor einem weiteren Kauf Stückzahlen abgleichen.';
 if(key==='plan_grillwerkzeug'&&assets.grillwerkzeug?.status==='Vorhanden')
   return 'Bestand vorhanden. Fehlteile über das Küchenequipment prüfen.';
 return '';
}

export function customDisplay(row){
 if(row.text!=='Fachgerechte Entleerung der vorhandenen Kabine organisieren; Angebot und Zugang vorher klären')return row;
 return {...row,text:'Durchführung der beauftragten Entleerung vor Ort begleiten und bestätigen',note:'Ursprünglicher Eintrag: '+row.text};
}

export function withPlanDefaults(phases,data){
 const result={...data};
 for(const phase of phases)for(const category of phase.categories)for(const t of category.tasks){
  const row=data[t.id]||{};
  // Legacy auto-generated dates must not mask a newer schedule. Keep user overrides.
  if(t.id in revisedDates && row.updatedBy==='Projektprüfung 13.12.2026' && !row.done && row.status!=='done' && !row.deleted && row.due!==t.due){
   result[t.id]={...row};
   delete result[t.id].due;
  }
  if(t.done && row.done==null && !row.status)result[t.id]={...row,done:true,status:'done'};
 }
 return result;
}

export function pastCompletions(tasks,activeKeys){
 return Object.entries(tasks)
  .filter(([key,t])=>t && !t.deleted && !activeKeys.has(key) && (t.done===true||t.status==='done'))
  .sort(([,a],[,b])=>(b.at||0)-(a.at||0));
}
