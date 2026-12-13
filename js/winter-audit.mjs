import {MATERIAL_KEYS,SANITARY_KEYS,OPEN_COST_BASELINE} from './project-review.mjs';
import {activeAssets, optionalAssets, budgetSummary, taskModel, doneTask} from './hub-model.mjs';
import {RECEIPTS,WORKSHOP_NOTE} from './winter-update.mjs';
const euro=n=>Number(n||0).toLocaleString('de-DE',{style:'currency',currency:'EUR'});
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=v=>Number(v)||0;
export function auditProject(data,phases=[]){
 const rows=activeAssets(data.assets),summary=budgetSummary(data.assets);
 const tasks=taskModel(phases,data.tasks,data.customTasks).filter(t=>!doneTask(t));
 const issues=[];
 for(const [id,,pattern] of RECEIPTS){
  const found=rows.filter(a=>a.key===id||pattern.test(a.item||''));
  if(found.length>1)issues.push(`Mögliche Doppelbuchung: ${found.map(a=>a.item).join(' / ')}`);
  if(!found.length)issues.push(`Bekannte Ausgabe noch nicht eindeutig zugeordnet: ${id}`);
 }
 const links=new Set(rows.map(r=>r.budgetKey));
 for(const [key,b] of Object.entries(data.budget||{})){
  if(!b.includedIn&&number(b.actual)>0&&!links.has(key))issues.push(`Nicht zugeordnete Ist-Buchung: ${b.title} (${euro(b.actual)}). Vor Summierung Beleg abgleichen.`);
 }
 for(const a of rows){const b=data.budget?.[a.budgetKey];if(b&&(number(b.actual)!==number(a.actual)||number(b.planned)!==number(a.planned)))issues.push(`Inventar/Kostenbuch abweichend: ${a.item}`);}
 const memo=data.pins?.winter_review_20261213?.text;
 if(memo&&!memo.startsWith('Neun bekannte'))issues.push(memo);
 return {rows,summary,tasks,issues,actuals:rows.filter(r=>number(r.actual)>0),remaining:rows.filter(r=>number(r.planned)>number(r.actual)),options:optionalAssets(data.assets),unpriced:rows.filter(r=>!['Erledigt','Gekauft','Vorhanden','Geklärt'].includes(r.status)&&number(r.planned)===0&&!/enthalten|kein zweiter/i.test(r.note||''))};
}
export function renderWinterAudit(anchor,data,phases){
 let panel=document.getElementById('winterAudit');
 if(!panel){panel=document.createElement('article');panel.id='winterAudit';panel.className='mini-card';anchor.before(panel);}
 const a=auditProject(data,phases);
 const table=(headers,rows)=>`<div style="overflow-x:auto"><table><thead><tr>${headers.map(h=>`<th style="text-align:left;padding:.5rem">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(v=>`<td style="padding:.5rem;vertical-align:top">${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
 const section=(title,body)=>`<details><summary>${esc(title)}</summary>${body}</details>`;
 panel.innerHTML=`<div><span class="doc-cat">Projektprüfung · Stand 13.12.2026</span><h3>Ist-Ausgaben, Restbudget und Projektprognose</h3>
 <p>Erfasste Ist-Ausgaben: <strong>${euro(a.summary.actual)}</strong> · verbleibende bezifferte Planbudgets: <strong>${euro(a.summary.remaining)}</strong> · vorläufige Endkosten: <strong>${euro(a.summary.actual+a.summary.remaining)}</strong>.</p>
 <p>Die Prognose enthält bestehende vorläufige Ansätze, insbesondere 300 € für das vorhandene Dixi. Sie ist keine vollständige Endkostenzusage: unkalkulierte Fehlteile und freizugebende Optionen kommen gegebenenfalls hinzu. Die neun rekonstruierten Ausgaben betragen 1.513,84 €; zusätzliche bestätigte Buchungen bleiben enthalten. Bezahlt-von und Erstattungen werden nicht aus Kaufbeträgen abgeleitet.</p>
 <p class="budget-caution"><strong>Puffer nur vorläufig: ${euro(a.summary.buffer)}</strong> · ${a.unpriced.length} Kernposten ohne konkreten Preis. Dieser Betrag ist nicht als frei verfügbares Budget anzusehen.</p>
 ${section('Kulissenbau · gemeinsamer Materialrahmen 260 €',table(['Position','Gesamtansatz','Hinweis'],MATERIAL_KEYS.map(key=>{const r=data.assets?.[key]||{};return [r.item,euro(r.planned),r.note]})))}
 ${section('Sanitär · vorhandene Kabine, 300 € vorläufig',table(['Position','Planwert','Hinweis'],SANITARY_KEYS.map(key=>{const r=data.assets?.[key]||{};return [r.item,euro(r.planned),r.note]}))+`<p>Mietlösung nur als Fallback statt der Hauptlösung; keine parallele Addition. <a href="https://www.quixx24.de/abwasserentsorgung-und-faekalienentsorgung/">QUIXX24</a>: Projektkontakt 02241 3223361, quixx24@ksgruppe.com; Website nennt abweichend 02241 1460070 – vor Anfrage prüfen. <a href="https://www.klee-entsorgung.de/">KLEE Bornheim</a>: 02227 9267394. Noch keine Anfrage oder Reservierung bestätigt.</p>`)}
 ${section('Ausgangsprüfung · die bisherigen 26 Posten mit offenen Kosten',table(['Position','Aktueller Ansatz','Einordnung'],OPEN_COST_BASELINE.filter(key=>!data.assets?.[key]?.archived).map(key=>{const r=data.assets?.[key]||{};return [r.item||key,number(r.planned)?euro(r.planned):'nicht einzeln beziffert',r.note]})))}
 ${section('Schabracken · Beschaffung und Produktion',`<p><a href="https://www.ikea.com/de/de/p/ditte-stoffbahn-natur-90585832/">IKEA DITTE natur 905.858.32</a>, 150 × 300 cm; vorläufig 3 × 9,99 € = 29,97 € plus ca. 10 € Näh-/Befestigungsmaterial, gerundet 40 €. Januar/Februar, unabhängig vom Grünschnitt: Vermessen, Zuschnittplan, Beschaffung und Vorwaschen, Nähen, Probeaufbau.</p>`)}
 ${section('Sämtliche erfassten Ist-Ausgaben',table(['Position','Ist','Bestand / Hinweis'],a.actuals.map(r=>[r.item,euro(r.actual),r.note])))}
 ${section('Verbleibende Planbudgets',table(['Position','Gesamtansatz','Bereits ausgegeben','Noch geplant'],a.remaining.map(r=>[r.item,euro(r.planned),euro(r.actual),euro(number(r.planned)-number(r.actual))])))}
 ${section('Optionen und nicht konkret kalkulierte Positionen',`<p>Vorhandenes Dixi bevorzugt: 300 € vorläufig, kein Angebot. Mietfallback wird nicht zusätzlich summiert. Kostenlosen Holzbestand nach dem Grünschnitt neu prüfen; Einsparungen erst nach Bestätigung abziehen. AS 901 für einen Tag zu 126 € eingeplant. Vorhandenes Küchenequipment und Tongeschirr vor Zukauf inventarisieren.</p>`+table(['Position','Ansatz','Unsicherheit'],[...a.unpriced,...a.options].map(r=>[r.item,number(r.planned)?euro(r.planned):'noch offen / nicht zusätzlich beziffert',r.note])))}
 ${section('Doppelbuchungen und Überschneidungen',`<p>Tedox umfasst Stoffe, Juteschnur, Holz, Lasur, Farben, Werkzeug und weitere Materialien. Wimpel/Banner und Beschilderung werden zuerst gegen Tedox geprüft. Kanthölzer, Pfosten, Seile, Verbinder und Pranger sind im konsolidierten 260-€-Rahmen enthalten; alte Holz-/Befestigungspauschalen nicht zusätzlich rechnen. Questbrettmaterial ebenfalls zuerst gegen Bestand prüfen. Hybrid-LARP enthält Druckmaterial. Küchenverbrauchsmaterial (20 €) und allgemeines Verbrauchsmaterial (25 €) bleiben konservativ angesetzt; Überschneidung noch beziffern. Zweiter Grünschnitt enthält keine separate Helferverpflegung.</p>`+(a.issues.length?`<ul>${a.issues.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`:'<p>Im geladenen Datenbestand keine zusätzliche eindeutige Doppelbuchung erkannt. Gleiche Beträge allein sind kein Beleg für eine Doppelbuchung.</p>'))}
 ${section('Offene Aufgaben und Meilensteine',table(['Aufgabe','Status','Termin'],a.tasks.map(t=>[t.text,t.status||'offen',t.due||t.timing||'noch offen'])))}
 ${section('Aktualisierter Inventarstatus',table(['Position','Status','Menge','Nächster Schritt / Lagerung'],a.rows.map(r=>[r.item,r.status,r.qty||'nicht genauer angegeben',r.next||r.note])))}
 ${section('Projektchronik · Bastelwochenende',`<p>${esc(WORKSHOP_NOTE)}</p>`)}
 </div>`;
}
