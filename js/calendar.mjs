export const calendar=[
 ['Aug–Sep','Planung','August – September 2026'],
 ['Okt–Dez','Bestand','Oktober – Dezember 2026'],
 ['Jan','Entscheiden','Januar 2027'],
 ['Feb–Mär','Tests','Februar – März 2027'],
 ['Apr','Gesamtprobe','April 2027'],
 ['Mai','Finalisieren','1.–26. Mai 2027'],
 ['27.–28.5.','Aufbau','27.–28. Mai 2027'],
 ['29.5.','Eventtag','29. Mai 2027 · Abschluss ab 30. Mai']
];
export function phaseFor(date){
 if(!date)return '';
 const i=['2026-09-30','2026-12-31','2027-01-31','2027-03-31','2027-04-30','2027-05-26','2027-05-28'].findIndex(end=>date<=end);
 return 'phase'+(i<0?8:i+1);
}
export function completionDate(t){
 if(!(t?.done||t?.status==='done')||!Number(t.at))return '';
 return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin'}).format(new Date(Number(t.at)));
}
export function customPhase(t,s){
 return phaseFor(completionDate(s)||s?.due||t.due)||t.phaseId;
}
export function calendarPlan(seed,state){
 const phases=calendar.map(([short,title,subtitle],i)=>({id:'phase'+(i+1),label:'Phase '+(i+1),short,title,subtitle,categories:[],timeline:seed[i].timeline}));
 for(const phase of seed)for(const category of phase.categories)for(const t of category.tasks){
  const s=state[t.id]||{};
  const id=phaseFor(completionDate(s)||s.due||t.due)||(t.id==='review_free_material'||t.id==='grounds_machines'?'phase3':phase.id);
  const target=phases.find(p=>p.id===id);
  let group=target.categories.find(c=>c.title===category.title);
  if(!group){group={title:category.title,tasks:[]};target.categories.push(group);}
  group.tasks.push(t);
 }
 for(const p of phases)p.categories.unshift({title:'➕ Freie Zusatzaufgaben',tasks:[]});
 return phases;
}
export const revisedDates={
 coord_rsvp:'2027-03-10',send_invitations_rsvp:'2027-03-15',coord_count:'2027-04-25',coord_camp:'2027-04-30',
 winter_clay_transport:'2027-03-10',food_inventory:'2027-03-17',food_equipment_plan:'2027-03-24',food_equipment_buy:'2027-03-31',
 finalize_drink_amounts:'2027-04-30',finalize_potion_ingredients:'2027-04-30',grounds_machines:'',review_free_material:''
};
const descriptions={
 coord_rsvp:'Einladung vorbereiten · Camping, Frühstück, Unverträglichkeiten und Rückmeldung bis 15. April abfragen',
 send_invitations_rsvp:'Einladungen versenden · Rückmeldung bis 15. April, Samstag Ende offen, bei anhaltend schlechtem Wetter Verschiebung',
 coord_camp:'Campingbedarf bestätigen und etwa zehn Übernachtungsplätze im Lageplan zuweisen',
 coord_rain:'Bei anhaltend schlechtem Wetter verschieben · Entscheidungszeitpunkt und Information der Gäste vorbereiten',
 review_wood_inventory:'Restmaterial, Latten, Seile und Beschläge für unabhängige Arbeiten prüfen. Kostenloses Holz ist teilweise verbraucht.',
 review_free_material:'Nach dem Grünschnitt kostenlosen Holzbestand neu zählen und Fehlmengen festhalten',
 review_sanitary_ownership:'Kabine, Tank und Erreichbarkeit für die Entleerung prüfen. Zustimmung liegt vor, eine Kabine ist für bis zu 30 Personen eingeplant.',
 sanitary_requirements:'Entleerbarkeit, Handwaschen, Licht und Zugang für die vorhandene Kabine planen',
 grounds_machines:'Nach der Gruppenumfrage und vor dem Schnitt den AS 901 bei Schwamborn für einen ganzen Tag reservieren · 126 €',
 grounds_monday:'AS 901 zum vereinbarten Zeitpunkt zurückgeben · Montag nur nach Bestätigung',
 food_equipment_buy:'Nur fehlendes Koch- und Serviermaterial bestellen. Drei Kühlboxen sind vorhanden.',
 food_dry_buy:'Einkaufsliste abschließen, haltbare Zutaten und Verbrauchsmaterial für Fest, Grill und Frühstück beschaffen und Küchenhilfe benennen',
 food_sides_test:'Pasteten, Aufstriche, Saucen und Gyngerbrede testen und Portionsmengen prüfen',
 food_menu_freeze:'Menü mit Grillstation, Frühstück, passenden Alternativen und alkoholfreiem Gewürzgetränk festlegen',
 food_quantities:'Mengen für Fest und Frühstück anhand der bestätigten Gästezahl festlegen',
 plan2_lageplan_final:'Lageplan innerhalb von 14 Tagen nach der Vermessung fertigstellen, spätestens am 15. März',
 review_kitchen_setup:'Küche, Feuerstelle und kleine Grillstation aufbauen und kontrollieren',
 heavy_build_logistics:'Vorgefertigte Teile montieren, Lager, Sitzplätze und Küche einrichten. Keine großen Bauarbeiten mehr.'
};
const links={
 grounds_machines:['crew_poll'],grounds_first_cut:['grounds_machines'],review_free_material:['grounds_first_cut'],
 send_invitations_rsvp:['coord_rsvp'],coord_guests:['guest_deadline'],coord_count:['coord_guests'],coord_camp:['coord_count'],
 food_quantities:['coord_count'],finalize_drink_amounts:['coord_count']
};
export function updateSchedule(tasks){
 for(const t of tasks){
  if(t.id in revisedDates)t.due=revisedDates[t.id];
  if(descriptions[t.id])t.text=descriptions[t.id];
  t.dependencies=[...new Set([...(t.dependencies||[]),...(links[t.id]||[])])];
  if(t.id==='grounds_machines')Object.assign(t,{timing:'Nach der Januar-Umfrage, vor dem Einsatz',hint:'Schwamborn · 80 € halbtags, 126 € ganztags',sections:[{title:'Ein Miettag',items:[{id:'winter_offer',text:'Preis für einen ganzen Tag und Rückgabezeit bestätigen'},{id:'winter_reserve',text:'AS 901 vor dem Grünschnitt reservieren und Kraftstoffbedarf klären'}]}]});
  if(t.id==='review_free_material')t.timing='Nach dem ersten Grünschnitt im Januar oder Februar';
 }
}

export const historicTitles={
  "now_helfer_parkposition": "Parkposition für Helfer klären",
  "now_kauf_freigabe": "Kauf freigeben",
  "now_lageplan_abgleich": "Lageplan abgleichen",
  "oct_angebote_vergleichen": "Angebote vergleichen",
  "oct_lager_transport_bestaetigen": "Lagerung und Transport bestätigen",
  "plan2_gelaende_fotos": "Geländefotos",
  "plan2_planen_aufbauvariante": "Aufbauvariante der Planen",
  "plan2_toilettenmaterial": "Toilettenmaterial",
  "phase1_c0_t0": "Datum 29.05.2027 beim Grundstückseigentümer verbindlich anfragen und schriftlich bestätigen lassen",
  "phase1_c0_t1": "Aufbautag (27.05. oder 28.05.) und Abbautag (30.05.) ebenfalls reservieren",
  "phase1_c0_t2": "Fragen: Feuer erlaubt? Lautstärke-/Musikbeschränkungen? Übernachtung erlaubt? Verantwortung / Haftung?",
  "phase1_c0_t3": "Strom: Gibt es Anschluss oben und unten? Welche Leistung? Brauchen wir Aggregat?",
  "phase1_c0_t4": "Wasser: Wasseranschluss auf dem Gelände? Falls nicht, Planung Wasserkanister / Wassertank",
  "phase1_c0_t5": "Toilettenwagen: Zufahrt möglich? Standfläche rechts oben prüfen. Welche Mindesthöhe / -breite braucht die Zufahrt?",
  "phase1_c0_t6": "Parken klären: Wo parken 20–25 Leute? Shuttle nötig? Parkhinweis auf Einladung einplanen",
  "phase1_c0_t8": "Einfachen Lageplan skizzieren: Zonen markieren (Eingang, Rampe, Hauptfläche, Wettkampf, Küche, Toilette, Chill)",
  "phase1_c1_t0": "Toilettenwagen: 3 Angebote einholen (für Wochenende 28.–30.05.2027, ca. 20–25 Personen)",
  "phase1_c1_t1": "Gesamtbudget festlegen: Was kannst du maximal ausgeben? Was sollen ggf. Gäste via Spendenkasse beisteuern?",
  "phase1_c1_t2": "Budget in drei Kategorien aufteilen: Muss (Toilette, Essen, Getränke, Licht) / Sollte (Deko, Pavillons) / Luxus (Dinnie Handles, Extras)",
  "phase1_c2_t0": "Gästeliste erstellen: Wer kommt definitiv, wer wahrscheinlich? Realistisches Ziel: 20 Personen, max. 25–30",
  "phase1_c2_t2": "Freund mit Bogenbaukurs: Termin und Ablauf für den Eventtag konkret absprechen. Will er das übernehmen?",
  "phase2_c0_t2": "Strom-/Wasseranforderungen des Wagens klären und mit Geländesituation abgleichen",
  "phase2_c0_t3": "Toilettenpapier, Seife, Handtücher: Wer stellt was? Mit Vermieter klären",
  "phase2_c1_t0": "Inventur: Welche Pavillons sind vorhanden? Maße, Zustand, fehlende Heringe/Stangen prüfen",
  "phase2_c1_t3": "Stoffbahnen / Sonnensegel: Maße bestimmen, Bezugsquellen prüfen (Baumwollstoff, Juteoptik, Leinen – kein Kunststoff-Look)",
  "phase2_c2_t0": "Finale Wettkampfliste festlegen: Bogenschießen, Axtwerfen, Tauziehen, Metkrug halten, Sandsack Team-Carry. Nicht mehr als 5 Events",
  "phase2_c2_t6": "Punktesystem ausarbeiten: Punkte je Platzierung, Teampunkte, Sondertitel. Schriftlich fixieren"
};
