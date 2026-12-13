import {taskViews,views} from './task-links.mjs';
import {doneTask} from './hub-model.mjs';

export function renderPanel(anchor,view,tasks,helpers={},toggle){
 if(!anchor)return;
 let panel=anchor.parentElement.querySelector('.linked-tasks');
 if(!panel){
  panel=document.createElement('details');
  panel.className='linked-tasks';
  panel.innerHTML='<summary></summary><input type="search" placeholder="Aufgaben durchsuchen" aria-label="Aufgaben durchsuchen"><div class="linked-list"></div>';
  anchor.after(panel);
 }
 const rows=tasks.filter(t=>taskViews(t).includes(view)).sort((a,b)=>
   Number(doneTask(a))-Number(doneTask(b))||(a.due||'z').localeCompare(b.due||'z'));
 const complete=rows.filter(doneTask).length;
 panel.querySelector('summary').textContent=(view==='food'?'Produktions- und Beschaffungszeitplan':'Aufgaben · '+views[view])+' · '+(rows.length-complete)+' offen · '+complete+' erledigt';
 const list=panel.lastElementChild;
 const fragment=document.createDocumentFragment();
 for(const t of rows){
  const row=document.createElement('div');
  row.className='linked-row';
  const done=doneTask(t);
  if(toggle){
   const check=document.createElement('input');
   check.type='checkbox';
   check.checked=done;
   check.setAttribute('aria-label','Erledigt · '+t.text);
   check.onchange=()=>{check.checked=done;toggle(t.key)};
   row.append(check);
  }
  const link=document.createElement(toggle?'button':'a');
  if(toggle){
   link.type='button';
   link.dataset.go='tasks';
   link.dataset.record=t.key;
  }else link.href='index.html?view=tasks&task='+encodeURIComponent(t.key)+location.hash;
  const title=document.createElement('strong');
  title.textContent=t.text;
  const meta=document.createElement('small');
  const role=helpers[t.helperKey];
  const status=done?'Erledigt':t.status==='blocked'?'Blockiert':t.status==='progress'?'In Arbeit':'Offen';
  meta.textContent=[t.prio==='prio-3'?'Optional':t.prio==='prio-1'?'Muss':'Soll',status,t.due?t.due.split('-').reverse().join('.'):t.timing,t.responsible,
   role&&[role.role,role.person,role.time,role.done?'Zusage bestätigt':'Zusage offen'].filter(Boolean).join(' · ')].filter(Boolean).join(' · ');
  link.append(title,meta);
  row.append(link);
  fragment.append(row);
 }
 const search=panel.querySelector('input[type=search]');
 search.oninput=()=>{
  const term=search.value.toLocaleLowerCase('de').trim();
  for(const row of list.children)row.hidden=!row.textContent.toLocaleLowerCase('de').includes(term);
 };
 list.replaceChildren(fragment);
 search.oninput();
}
