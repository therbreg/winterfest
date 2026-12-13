import {workload,bunting,effort} from './work-plan.mjs';
import {berlinDate} from './hub-model.mjs';
const fmt=n=>n.toLocaleString('de-DE',{maximumFractionDigits:2});
const money=n=>n.toLocaleString('de-DE',{style:'currency',currency:'EUR'});
const h=n=>n==null?'–':fmt(n)+' h';
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const date=s=>s?s.split('-').reverse().join('.'):'Ohne Frist';
let refresh;
export function renderWork(tasks,phases){refresh?.(tasks,phases)}
export function initWork(container,app){
 const root=document.createElement('section');
 root.className='orga-view work';root.dataset.view='work';root.id='workView';
 root.innerHTML=`
 <div class="codex-page-heading"><p class="folio-label">Organisation · 11</p><h2>Arbeitszeitplanung</h2>
 <p>Eine Stunde zu dritt sind drei Personenstunden. Alle Zeiten in der Übersicht zählen die Arbeit des gesamten Teams.</p></div>
 <div class="work-controls"><label>Umfang<select id="workScope"><option value="craft">Bastelprojekte ohne Extras</option><option value="optional">Optionale Aufgaben</option><option value="all">Alle Aufgaben</option><option value="planned">Aufgaben mit Zeitangaben</option></select></label>
 <label>Teamstunden pro Woche<input type="number" id="workWeek" min="0" max="1000" step="any" value="8"></label>
 <button type="button" class="codex-quiet" id="jumpFlags">Wimpel · Kaufen oder nähen? ↓</button></div>
 <div id="workSummary" aria-live="polite"></div>
 <section class="work-box" id="workEditor">
 <h3>Zeit einer Aufgabe planen</h3>
 <form id="workForm"><label>Aufgabe<select id="workSelect"></select></label>
 <p id="workDetails"></p>
 <div class="work-controls"><label>Gesamtplan in h<input name="plan" type="number" min="0" step="any" max="10000"></label>
 <label>Schon geleistet in h<input name="spent" type="number" min="0" step="any" max="10000"></label>
 <label>Personen für den Rest<input name="people" type="number" min="1" max="100" step="1"></label></div>
 <p id="workPreview"></p>
 <div class="work-actions"><button type="submit" class="work-save">Zeit speichern</button><button type="button" id="workCancel">Verwerfen</button><button type="button" id="workTask" data-go="tasks">Zur Aufgabe ↗</button></div>
 <p id="workMessage" role="status"></p></form>
 <small>Gespeicherte Zeiten gelten für alle im Festplan. Leere Felder verwenden wieder den Vorschlag, sonst bleiben sie offen. Den Aufgabenstatus änderst du unter „Aufgaben“.</small></section>
 <section class="work-box"><h3>Aufwand je Aufgabe</h3>
 <div class="work-controls"><label>Suche<input type="search" id="workQuery" placeholder="z. B. Banner"></label>
 <label>Anzeige<select id="workFilter"><option value="open">Offen</option><option value="missing">Schätzung fehlt oder prüfen</option><option value="done">Erledigt</option><option value="all">Alle</option></select></label></div>
 <div id="workList"></div></section>
 <section id="flagCompare" class="work-box"><p class="folio-label">Material und Zeit</p><h3>Wimpel · Kaufen oder nähen?</h3>
 <p>244 Dreiecke à 22 × 30 cm sind genäht. Zwei Personen haben zugeschnitten, eine hat genäht. Fünf Stunden zu dritt ergeben 15 Personenstunden. Das Aufspannen auf Juteschnur steht noch aus.</p>
 <div class="work-controls"><label>Lücke in cm<input type="number" id="flagGap" value="20" min="0" max="200" step="any"></label>
 <label>Minuten je 10 aufspannen<input type="number" id="flagMinutes" value="10" min="0" max="300" step="any"></label>
 <label>Zusätzliche Kette in m<input type="number" id="flagExtra" value="0" min="0" max="1000" step="any"></label></div>
 <div id="flagBase"></div><h4>Angebote für die Zusatzstrecke</h4>
 <p>Kein Zukauf vorgesehen. Deine Preisangaben, ohne Versand. Nutzbare Länge aller Ketten je Kaufpaket eintragen. Prüfe, wie viel davon nur Schnur ist.</p>
 <div id="flagOffers"></div><div id="flagVerdict" aria-live="polite"></div>
 <small>Nur eine Vergleichsrechnung. Sie ändert weder Einkaufs- und Zeitplan noch Budget. Für die Zusatzstrecke ist die benötigte Länge inklusive deiner Reserve einzutragen. Das Aufhängen vor Ort kommt bei beiden Varianten hinzu.</small></section>`;
 container.append(root);
 const q=id=>root.querySelector('#'+id),form=q('workForm'),select=q('workSelect');
 let tasks=[],phases=[],selected='winter_wimpel',dirty=false,original='',busy=false;
 const target=()=>tasks.find(t=>t.key===selected);
 function preview(){
  const t=target();if(!t)return;
  const work=Object.fromEntries([...new FormData(form)].filter(([,v])=>v!=='').map(([k,v])=>[k,Number(v)]));
  const e=effort({...t,work});
  q('workPreview').textContent=e.done?'Erledigt · kein Restaufwand':e.review?'Plan ausgeschöpft. Bitte Gesamtplan oder Status prüfen.':e.left==null?'Gesamtzeit noch offen.':'Noch '+h(e.left)+(e.people?' · ca. '+h(e.left/e.people)+' je Person bei gleichmäßiger Verteilung.':'');
  return work;
 }
 function load(){
  const t=target();
  form.hidden=!t;if(!t)return;
  select.value=selected;
  const e=effort(t);
  original=JSON.stringify(t.work||{});
  for(const field of ['plan','spent','people'])form.elements[field].value=e[field]??'';
  q('workTask').dataset.record=selected;
  q('workDetails').textContent=[date(t.due),t.responsible||'Zuständigkeit offen',e.proposed?'Zeitvorschlag':'',selected==='winter_wimpel'?'15 h geleistet + 4 h geschätzt fürs Aufspannen. Aufhängen getrennt planen.':''].filter(Boolean).join(' · ');
  dirty=false;preview();
 }
 function choose(key){
  if(busy||dirty&&!confirm('Ungespeicherte Änderungen verwerfen?')){select.value=selected;return}
  selected=key;load();q('workMessage').textContent='';
 }
 select.onchange=()=>choose(select.value);
 form.oninput=e=>{if(e.target!==select){dirty=true;preview();q('workMessage').textContent='Noch nicht gespeichert.'}};
 q('workCancel').onclick=()=>{load();q('workMessage').textContent=''};
 form.onsubmit=async e=>{
  e.preventDefault();if(busy)return;
  const t=target();if(!t||JSON.stringify(t.work||{})!==original){q('workMessage').textContent='Die Aufgabe hat sich geändert. Mit „Verwerfen“ den aktuellen Stand laden.';return}
  const work=preview();
  busy=true;
  for(const input of form.elements)input.disabled=true;
  q('workMessage').textContent='Speichert …';
  try{
   await app.saveWork(selected,Object.keys(work).length?work:null);
   dirty=false;load();q('workMessage').textContent='Gespeichert.';
  }catch{q('workMessage').textContent='Speichern fehlgeschlagen. Eingaben prüfen und erneut versuchen.'}
  finally{busy=false;for(const input of form.elements)input.disabled=false;preview()}
 };
 function paint(){
  const weekly=q('workWeek').valueAsNumber,scope=q('workScope').value;
  const subset=tasks.filter(t=>{const e=effort(t);return scope==='optional'?t.prio==='prio-3':scope==='all'||(scope==='craft'?e.craft&&t.prio!=='prio-3':e.plan!=null||e.spent!=null)});
  const w=workload(subset,berlinDate(),weekly);
  const max=Math.max(1,...Array.from(w.phases.values(),p=>p.hours));
  const cards=[['Gesamtplan',h(w.plan)],['Geleistet',h(w.spent)],['Rest geschätzt',h(w.left)],['Noch zu prüfen',w.missing]];
  q('workSummary').innerHTML='<div class="work-totals">'+cards.map(([k,v])=>'<div>'+k+'<strong>'+v+'</strong></div>').join('')+'</div>'+
   '<p>'+w.proposed+' offene Aufgaben mit unverbindlichen Vorschlägen. Fehlende Zeiten sind in den Summen nicht enthalten. Erledigte Aufgaben haben keinen Restaufwand.</p>'+
   '<div class="work-bars">'+phases.map(p=>{
    const f=w.phases.get(p.id);
    return f?'<div><span>'+esc(p.subtitle)+'</span><i><b style="width:'+100*f.hours/max+'%"></b></i><strong>'+h(f.hours)+(f.unknown?' · '+f.unknown+' offen':'')+'</strong></div>':'';
   }).join('')+'</div><p class="work-hint">'+(!q('workWeek').value||!q('workWeek').validity.valid?'Bitte Wochenstunden prüfen.':w.shortage?'Bis '+date(w.shortage.due)+' fehlen rechnerisch '+h(w.shortage.hours)+' im Team.':'Der bezifferte Aufwand passt rechnerisch bis zu den Fristen.')+' '+w.undated+' offene Aufgaben ohne Termin. Die Kapazitätsrechnung nimmt eine gleichmäßige Verteilung ab heute an.</p>';
  const filter=q('workFilter').value,term=q('workQuery').value.toLowerCase();
  const shown=w.rows.filter(r=>(filter==='all'||(filter==='open'?!r.done:filter==='done'?r.done:!r.done&&(r.left==null||r.review)))&&(r.text+' '+(r.responsible||'')).toLowerCase().includes(term));
  q('workList').innerHTML=shown.map(r=>'<button type="button" data-edit="'+esc(r.key)+'"><span>'+esc(r.text)+'<small>'+esc([date(r.due),r.responsible,r.proposed?'Vorschlag':'',r.people?r.people+' Pers.':'',r.review?'Plan prüfen':''].filter(Boolean).join(' · '))+'</small></span><span>'+h(r.left)+' Rest<small>'+h(r.spent)+' geleistet · '+h(r.plan)+' Plan</small></span></button>').join('')||'<p>Keine passenden Aufgaben.</p>';
 }
 q('workList').onclick=e=>{const b=e.target.closest('[data-edit]');if(b){choose(b.dataset.edit);q('workEditor').scrollIntoView({block:'start'})}};
 for(const id of ['workScope','workFilter','workQuery','workWeek'])q(id).oninput=paint;
 q('jumpFlags').onclick=()=>q('flagCompare').scrollIntoView({block:'start'});
 refresh=(rows,plan)=>{
  tasks=rows;phases=plan;
  if(!dirty&&!busy){
   if(!target())selected=tasks[0]?.key;
   select.replaceChildren(...tasks.map(t=>new Option(t.text,t.key)));load();
  }
  paint();
 };
 setupOffers(q);
}

function setupOffers(q){
 const titles=['Jute · 2er-Angebot, 24 Wimpel laut Anzeige','3,66 m · 20 Wimpel','Polyester · Herbstfarben, 15,5 × 12,7 cm'];
 q('flagOffers').innerHTML=titles.map((title,i)=>`<article><strong>${title}</strong><div class="work-controls"><label>Meter je Paket<input type="number" min=".01" max="1000" step="any" id="len${i}" value="${['',3.66,2.6][i]}" placeholder="Länge fehlt"></label><label>€ je Paket<input type="number" min=".01" max="10000" step="any" id="eur${i}" value="${[3.75,5.8,''][i]}" placeholder="Preis fehlt"></label></div><p id="quote${i}"></p></article>`).join('');
 function calculate(){
  const value=id=>q(id).validity.valid?q(id).valueAsNumber:NaN;
  const offers=titles.map((_,i)=>({length:value('len'+i),price:value('eur'+i)}));
  const gap=value('flagGap'),minutes=value('flagMinutes'),extra=value('flagExtra');
  const valid=[gap,minutes,extra].every(Number.isFinite);
  const b=valid?bunting({extra,gap,minutes,offers}):null;
  q('flagBase').textContent=b?'Für 90 m rund um den Aufenthalt mit 10 % Zuschlag brauchst du 6 × '+b.perChain+' Wimpel und ca. '+fmt(b.cord)+' m Schnur inklusive 70 cm pro Ende. '+(b.baseNew?b.baseNew+' Stück fehlen.':(244-b.base)+' Stück bleiben übrig.')+' Aufspannen ca. '+h(b.attach)+'.':'Bitte Strecke, Zeit und Lücke prüfen.';
  offers.forEach((offer,i)=>{
   const x=b?.offers[i];
   q('quote'+i).textContent=!b?'':x?money(x.perMetre)+'/m · '+x.packs+' Pakete · '+fmt(x.metres)+' m · '+money(x.cost):offer.length?'Preis ergänzen · '+Math.ceil(extra/offer.length)+' Pakete':'Nutzbare Länge ergänzen';
  });
  const prices=b?.offers.filter(Boolean).map(x=>x.cost)||[];
  q('flagVerdict').textContent=!b?'':extra===0?'Ohne Zusatzstrecke ist kein weiterer Kauf für die Erweiterung nötig.':'Für '+fmt(extra)+' m zusätzlich wären '+b.extraFlags+' Wimpel erforderlich. Nach Abzug der Reserve noch '+(b.newFlags-b.baseNew)+' Stück nähen. Zusatzaufwand inklusive Aufspannen ca. '+h(b.extraHours)+'. '+(prices.length?'Günstigstes vollständig erfasstes Angebot '+money(Math.min(...prices))+(b.extraHours?' · '+money(Math.min(...prices)/b.extraHours)+' je eingesparter Personenstunde vor Abzug eigener Materialkosten.':'.'):'');
 }
 q('flagCompare').oninput=calculate;calculate();
}
