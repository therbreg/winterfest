// Stable keys keep comments, time entries, manual dates and completion history.
const revised={
 deko_winter_layout:'Eingang, Tor, Banner, Wimpel, Licht, Hauptbereich und Spielflächen am Gelände planen. Ritualplatz optional',
 winter_wimpel:'244 genähte Wimpel auf Juteschnur aufspannen. Bestand belassen, keine weiteren nähen oder kaufen',
 deko_april_production:'Vorhandene Wimpelketten, Banner und Schilder prüfen und nach Aufbauort verpacken',
 deko_material_plan:'Nach Vermessung Pfosten und Seile für Dekoration und Markierungsfelder getrennt zählen, Bestand abziehen und Fehlbedarf beschaffen',
 seating_commit:'Eine Garnitur vorhanden. Drei weitere zuerst im Freundeskreis anfragen, sonst extern leihen. Preis, Abholung am Freitag und Rückgabe bestätigen',
 plan2_wetterschutz_aufbauen:'Donnerstag Baldachin und Pavillon aufstellen, abspannen und Sitzflächen freihalten',
 heavy_build_logistics:'Donnerstag vorgefertigte Teile montieren sowie Lager und Küche einrichten. Leihgarnituren folgen Freitag',
 plan2_helferrollen:'Nach dem ersten Grünschnitt die 17 Helferrollen besetzen, Einsatzzeiten eintragen und Verantwortliche mit Aufgaben verknüpfen',
 winter_offen_0:'5–8 Wappenschilde à 40 × 60 cm aus Sperrholz herstellen, bemalen und Befestigung vorbereiten. Querleisten nur bei Bedarf',
 winter_offen_1:'Holzamulette für Quest 33 prüfen und nur benötigte Stücke herstellen',
 winter_offen_2:'Drei Holzsiegel mit den Teilen des finalen Questhinweises herstellen, möglichst aus Verschnitt',
 winter_offen_3:'Rabenwappen-Schablone aus vorhandener Pappe schneiden',
 winter_offen_4:'Regeln auf Papier am Questbrett befestigen, zusätzliches Brett nur bei Bedarf',
 winter_offen_5:'Questpergamente aus Papier mit Kaffee oder Tee altern',
 winter_offen_6:'Druckangebot für 30 Schicksalskarten einholen und Druckdatei vorbereiten',
 winter_offen_7:'Spielerzahl und Wiederholungen prüfen, Silberlinge kalkulieren und beschaffen. Richtwert 250 für 25 Personen',
 winter_offen_8:'Fuchs und Gänse aus Restholz bauen, bei Bedarf Sperrholz besorgen',
 winter_offen_9:'Eingangskulisse nach Vermessung fertigstellen und Montage prüfen',
 winter_offen_10:'Waldgeistschrein für die Quest mit kleiner Holzschüssel und Trommelsteinen vorbereiten',
 larp_production:'Sidequests und Questobjekte fertigstellen, gedruckte Karten und Silberlinge auf Vollständigkeit prüfen',
 music_scope:'Playlist für Empfang, Festessen und Tavernenabend vorbereiten. Keine Live-Musik',
 music_tech_test:'Playlist offline testen, Musikboxen, Strom, Beleuchtung und acht Laternen prüfen',
 ritual_location:'Optional eine freie Fläche für ein einfaches Ritual vormerken, keine zusätzlichen Kosten einplanen',
 winter_offen_11:'Optional Monolithen aus Schaumstoff und Altar nur bei freier Zeit und vorhandenem Material umsetzen',
 ritual_project:'Optional kurz vor dem Fest entscheiden, ob ein einfaches Ritual mit kleinem Platz machbar ist. Sonst beides weglassen',
 ritual_pack:'Optional jetzt entscheiden, ob Ritual und Platz machbar sind. Nur vorhandenes Material einpacken',
 ritual_event_build:'Optional einfachen Ritualplatz mit vorhandenem Material einrichten',
 coord_ceremony:'Siegerehrung mit Methorn und Auktion der übrigen Questgegenstände moderieren. Ritual nur falls freigegeben',
 event_dramaturgy:'Ablauf mit Uhrzeiten für Spiele, Quests, Essen, Siegerehrung, Auktion und Playlist festlegen. Ritual optional',
 coord_awards:'Methorn für die Siegerehrung bereitlegen, Übergabe und Zuständigkeit festlegen',
 coord_rain:'Bei anhaltendem Schlechtwetter verschieben. Zeitpunkt für Entscheidung und Benachrichtigung festlegen. Ersatztermin erst bei Verschiebung suchen',
 coord_travel:'Gästen Anreise, Parken, Heimfahrt und Camping mit eigener Ausrüstung mitteilen',
 send_invitations_rsvp:'Einladungen versenden · Rückmeldung bis 15. April, Samstag Ende offen, eigene Campingausrüstung mitbringen. Bei anhaltendem Schlechtwetter verschieben, neuer Termin folgt dann',
 food_breakfast_plan:'Für etwa zehn Übernachtungsgäste Brötchen, Aufschnitt, Kaffee und Tee kalkulieren, Einkauf und Brötchenabholung organisieren',
 food_breakfast:'Sonntag Brötchen, Aufschnitt, Kaffee und Tee vorbereiten, ausgeben und aufräumen',
 food_quantities:'Zutaten und Mengen aller Gerichte inklusive Frühstück anhand bestätigter Gästezahl in einer Einkaufsliste zusammenführen',
 coord_dishes:'Geschirr teils vor Ort mit biologisch abbaubarem Spülmittel spülen, Rest mit nach Hause nehmen. Tongeschirr reinigen, zählen und bruchsicher einlagern',
 coord_brief:'Detaillierten Ablauf mit Uhrzeiten, Kontakten und Zuständigkeiten an alle Helfer verteilen und besprechen',
 coord_tavern:'Tavernenabend eröffnen, Getränkenachschub und Nachtdienst an das Abendteam übergeben',
 coord_camp:'Campingbedarf bestätigen und etwa zehn Plätze im Lageplan zuweisen. Gäste bringen eigene Ausrüstung mit',
 return_rentals:'Leihmaterial und drei Garnituren zum vereinbarten Termin zurückgeben und Rückgabe bestätigen',
 plan2_event_punkteliste:'Teilnehmerlisten, Wertungsbögen und Stifte auslegen, Wertung und Moderation durchführen'
};
const extra=[
 ['cord_check',2,'12-20','Juteschnur ausmessen und mit der Aufteilung der 244 Wimpel einschließlich Befestigungsenden abgleichen','assets',2],
 ['shield_stock',3,'01-15','Sperrholz für 5–8 Wappenschilde prüfen und fehlendes Material kaufen','assets shopping budget',2],
 ['team_chat',3,'01-10','Kommunikationsgruppe für Helfer einrichten oder vorhandene Gruppe bestätigen','helpers'],
 ['seat_request',3,'01-31','Drei Garnituren im Freundeskreis anfragen, bei Fehlbestand externe Angebote einholen','assets shopping helpers budget'],
 ['cards_order',4,'02-15','30 Schicksalskarten extern drucken lassen und Lieferung prüfen','shopping assets timeline budget',2],
 ['linen_make',4,'03-31','Vier Tischdecken aus Naturstoff mit roten Akzenten nach Tischmaßen zuschneiden und fertigstellen','assets',2],
 ['parking',4,'03-15','Parkplatzaufteilung vor Ort festlegen und im Lageplan eintragen','grounds helpers'],
 ['horn_buy',5,'04-15','Ein Methorn als Preis für die Siegerehrung kaufen','shopping budget assets timeline',2],
 ['horn_engrave',6,'05-09','Methorn bei ausreichendem Budget gravieren lassen','timeline budget assets',3],
 ['auction_items',5,'04-30','Einmalig genutzte Quest- und Festgegenstände für die Auktion auswählen. Keine Leihgaben oder neuen Käufe','timeline helpers',2],
 ['quest_sets',5,'04-25','Questmaterial nach Quest sortieren, Unterlagen und Lösungen für den Questmeister erstellen','timeline helpers assets',2],
 ['dish_plan',5,'04-30','Spülplatz, biologisch abbaubares Spülmittel, Abwasserentsorgung und Rücktransport des übrigen Geschirrs organisieren','food shopping helpers grounds'],
 ['leftovers',6,'05-20','Behälter und Zuständigkeit für übrige Lebensmittel und Rücktransport festlegen','food helpers'],
 ['night_team',6,'05-20','Getränkenachschub, Nachtverantwortung und Heimfahrtkoordination besetzen','helpers timeline food'],
 ['contacts',6,'05-20','Notfallkontakte, genaue Adresse, Zufahrt und Grundstückskontakt für Helfer zusammenstellen','helpers grounds'],
 ['hyp_buy',6,'05-07','4 Liter Hypokras à 8,50 € kaufen · 34 € im bestehenden Getränkerahmen','food shopping budget assets'],
 ['score_print',6,'05-23','Teilnehmerlisten und Wertungsbögen drucken und Stifte einpacken','timeline helpers assets'],
 ['weather_call',6,'05-26','Wetterentscheidung treffen und Gäste sowie Helfer informieren. Bei Verschiebung neuen Termin suchen','helpers grounds timeline'],
 ['seat_collect',7,'05-28','Freitag drei Leihgarnituren abholen und mit eigener Garnitur vier Tische samt Bänken und Tischdecken aufstellen','helpers assets'],
 ['camp_ready',7,'05-28','Campingfläche für gemeldete Übernachtungsgäste vorbereiten','grounds helpers'],
 ['signs_set',7,'05-28','Wegweiser für Parkplatz, Eingang, Toilette und Campingplatz aufstellen','grounds assets'],
 ['night_light',7,'05-28','Beleuchtung bei Dunkelheit auf allen Wegen und am Dixi prüfen','grounds assets helpers'],
 ['handover_assign',6,'05-23','Geländeübergabe mit Eigentümer vereinbaren und zuständige Person benennen','helpers grounds'],
 ['handover',8,'05-30','Gelände nach der Endkontrolle gemeinsam mit dem Eigentümer übergeben','helpers grounds']
];
export const readiness=['Gelände vollständig vorbereitet','Baldachin und Pavillon aufgebaut','Sitzplätze für alle Gäste vorhanden','Küche einsatzbereit','Lebensmittel vollständig','Getränke vollständig','Trinkwasser verfügbar','Sanitärbereich betriebsbereit','Strom und Licht geprüft','Vorgesehene Dekoration fertig','Programmmaterial vollständig','Questmaterial vollständig','Campingbereich vorbereitet','Helfer eingewiesen','Sicherheits- und Notfallorganisation überprüft','Wetterentscheidung bestätigt','Keine zwingenden Beschaffungen mehr offen'];
const optional=/^(ritual_|winter_offen_11$|fog_test$|clay_oven|optional_decor|horn_engrave|coord_spirits$)/;
export function finishPlan(phases){
 for(const [id,p,date,text,views,priority=1] of extra){
  const phase=phases.find(x=>x.id==='phase'+p);
  const title=p===7?'Freitag · Fertigstellen und prüfen':'Umsetzung und Übergaben';
  let group=phase.categories.find(c=>c.title===title);
  if(!group){group={title,tasks:[]};phase.categories.push(group)}
  group.tasks.push({id,text,due:(p===2?'2026-':'2027-')+date,areas:views.split(' '),prio:'prio-'+priority,dependencies:[]});
 }
 for(const phase of phases)for(const slot of phase.timeline||[])if(slot.text?.includes('Ritual/Auktion'))slot.text='Siegerehrung mit Methorn und Auktion · Ritual optional';
 const tasks=phases.flatMap(p=>p.categories.flatMap(c=>c.tasks));
 for(const t of tasks){
  if(revised[t.id]){t.text=revised[t.id];delete t.note;}
  if(optional.test(t.id))t.prio='prio-3';
  else t.dependencies=(t.dependencies||[]).filter(k=>!optional.test(k));
  if(t.id==='milestone_build_complete'){
   t.text='Festbereitschaft am Freitagabend gemeinsam kontrollieren und bestätigen';
   t.prio='prio-1';t.timing='Freitagabend';t.hint='Alle 17 Punkte prüfen. Nicht benötigte Punkte nach Prüfung abhaken.';
   t.sections=[...(t.sections||[]),{title:'Freitagabend · Abschlusskontrolle',items:readiness.map((text,i)=>({id:'ready_'+i,text}))}];
   t.areas=['assets','food','grounds','helpers','timeline','shopping'];
  }
  if(t.id==='milestone_concept_freeze')t.areas=['timeline'];
  if(t.id==='ritual_project'){t.dependencies=[];t.text='Optional einfache Ritualidee vormerken. Erst beim Packen nach Aufwand entscheiden, Platz und Ritual dürfen entfallen';}
  if(t.id==='send_invitations_rsvp')t.areas=['helpers','food'];
  if(t.id==='seating_commit')t.areas=['helpers','shopping','assets','budget'];
  if(t.id==='winter_wimpel')t.areas=['assets'];
  if(t.id==='plan2_helferrollen')t.dependencies.push('grounds_first_cut');
 }
}

// Only replace known legacy defaults in the view. Never migrate saved records on load.
export function currentItems(data){
 const rows={...data};
 for(const [key,row] of Object.entries(data)){
  const id=key.replace(/^plan_/,'');
  const task=id.replace(/^craft_/,'winter_');
  const note=row.note||'';
  if(row.item==='Holzpfähle'&&row.qty==='4'&&note.includes('80 Stück')&&!row.reviewed)rows[key]={...row,qty:'Nach Vermessung festlegen'};
  if(id==='food_drinks'&&note.startsWith('Kaufgetränk vorhanden. 40 €'))rows[key]={...row,note:'4 l Hypokras à 8,50 € = 34 €. Alkoholfreie Alternative im gemeinsamen Rahmen von 40 € berücksichtigen.'};
  if(id==='drinks_hypocras'&&row.boughtBy==='Bestandsabgleich'&&row.boughtAt===1797199309633)rows[key]={...row,bought:false};
  if(id==='drinks_hypocras'&&note==='Ritterladen · Kaufgetränk vorhanden. Kein weiterer Kauf.')rows[key]={...rows[key],note:'4 l Hypokras für 34 € · im Getränkerahmen enthalten'};
  if(id==='banner_wimpel'&&row.status==='Offene Entscheidung'&&note.startsWith('Tedox und Helferbestand'))rows[key]={...row,status:'Vorhanden',note:'Sechs Banner und 244 Wimpel in Arbeit. Kein weiterer Wimpelkauf.'};
  if(revised[task]&&/^(Keine neue Fertigstellungsbestätigung|Zugeschnitten; weitere Fertigung)/.test(note))rows[key]={...row,note:revised[task]};
  if(id==='craft_offen_11'&&row.status==='Zu basteln')rows[key]={...rows[key],status:'Optional',budgetClass:'optional'};
 }
 return rows;
}
export function purchaseTask(key,row){
 if(key==='drinks_hypocras')return 'hyp_buy';
 if(key==='-OvzwyKM2DOhDy7XAvaV'||row?.item==='Trinkhorn Trophäe')return 'horn_buy';
}
export function purchasePatch(task,fields,shopping,user,now){
 const patch={};
 for(const [field,value] of Object.entries(fields))patch['tasks/'+task+'/'+field]=value;
 for(const [key,row] of Object.entries(shopping)){
  if(row.archived||purchaseTask(key,row)!==task)continue;
  const path='shopping/'+key+'/';
  patch[path+'bought']=fields.done;
  patch[path+'boughtBy']=fields.done?user:null;
  patch[path+'boughtAt']=fields.done?now:null;
 }
 return patch;
}
