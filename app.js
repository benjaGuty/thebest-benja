
/* The Best - Benja (single-file JS app) */
const STORAGE_KEY = 'thebest_benja_v1';
const STATS_KEY = 'thebest_benja_stats_v1';
const NAME = 'Benja';

const DEFAULT = {
  sections: [
    { id:'rutina', title:'Rutina diaria', items:[
      {id:'despertar', text:'Tomar un vaso de agua al despertar', done:false},
      {id:'desayuno', text:'Desayuno con proteína', done:false},
      {id:'repaso', text:'Repaso 30-60 min (estudio)', done:false},
      {id:'preparar_u', text:'Prepararme y salir a la U', done:false}
    ]},
    { id:'ejercicio', title:'Ejercicio', items:[
      {id:'entreno', text:'Entrenamiento 45-60 min', done:false},
      {id:'cardio', text:'Cardio / trote (según día)', done:false},
      {id:'estiramiento', text:'Estiramientos + plancha', done:false}
    ]},
    { id:'alimentacion', title:'Alimentación', items:[
      {id:'almuerzo', text:'Comer almuerzo equilibrado', done:false},
      {id:'agua', text:'Beber 2-3 L de agua', done:false},
      {id:'cena', text:'Cena liviana 2h antes de dormir', done:false}
    ]},
    { id:'estudio', title:'Universidad / Estudio', items:[
      {id:'preparar_clase', text:'Revisar apuntes del día', done:false},
      {id:'pomodoro', text:'Bloque de estudio (25/5)', done:false}
    ]},
    { id:'tiempo', title:'Tiempo libre', items:[
      {id:'play', text:'Jugar eFootball (máx 1h)', done:false},
      {id:'leer', text:'Leer 10-20 min antes de dormir', done:false}
    ]}
  ],
  motivationIndex:0
};

// helpers
function load(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(raw) return JSON.parse(raw);
  }catch(e){}
  return DEFAULT;
}
function save(data){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
function loadStats(){ try{ const r=localStorage.getItem(STATS_KEY); if(r) return JSON.parse(r); }catch(e){} return {}; }
function saveStats(s){ localStorage.setItem(STATS_KEY, JSON.stringify(s)); }

// UI helpers
function el(tag, cls, txt){ const d=document.createElement(tag); if(cls) d.className=cls; if(txt||txt===0) d.textContent=txt; return d; }

const MOTS = [
  'Modo fuego 🔥 Benja!',
  'Nada te detiene 💪',
  'Hoy lo vas a lograr ✨',
  'Sigue a tu ritmo 🌿',
  'Un paso a la vez — constancia.'
];

let state = load();
let stats = loadStats();

function todayKey(){ return new Date().toISOString().slice(0,10); }
function calcTodayDone(sections){
  let total=0;
  sections.forEach(s=> s.items.forEach(i=> { if(i.done) total++; }));
  return total;
}

// render
function render(){
  const root = document.getElementById('app');
  root.innerHTML = '';
  const container = el('div','container');
  // header
  const header = el('div','header');
  const brand = el('div','brand');
  const logo = el('div','logo'); logo.textContent = 'TB';
  const titleWrap = el('div');
  const title = el('div','title', 'The Best');
  const subtitle = el('div','subtitle', `Buenos días, ${NAME} 😎`);
  titleWrap.appendChild(title); titleWrap.appendChild(subtitle);
  brand.appendChild(logo); brand.appendChild(titleWrap);
  header.appendChild(brand);

  const controls = el('div','controls');
  const notifBtn = el('button','btn','Activar notifs');
  notifBtn.onclick = requestNotif;
  const remBtn = el('button','btn','Recordatorio 1h');
  remBtn.onclick = ()=> scheduleReminder(60,'Hora de entrenar 🔥');
  controls.appendChild(notifBtn); controls.appendChild(remBtn);
  header.appendChild(controls);

  container.appendChild(header);

  // main
  const main = el('div','main');
  const left = el('div','card');
  // motivation
  const motWrap = el('div','motivation');
  const motText = el('div','mot-text', MOTS[state.motivationIndex || 0]);
  motWrap.appendChild(motText);
  left.appendChild(motWrap);

  // grid sections
  const grid = el('div','grid');
  state.sections.forEach(section => {
    const sec = el('div','section');
    const h = el('h3',null, section.title);
    sec.appendChild(h);
    const small = el('div','small', `${section.items.filter(i=>i.done).length}/${section.items.length} completados`);
    sec.appendChild(small);

    section.items.forEach(item=>{
      const it = el('div','item');
      const cb = document.createElement('input'); cb.type='checkbox'; cb.checked = !!item.done;
      cb.onchange = ()=> { item.done = cb.checked; save(state); updateStats(); render(); };
      const txt = el('div','text', item.text); if(item.done) txt.classList.add('done');
      const del = el('button','btn','Borrar'); del.onclick = ()=> { section.items = section.items.filter(x=> x.id !== item.id); save(state); render(); };
      it.appendChild(cb); it.appendChild(txt); it.appendChild(del);
      sec.appendChild(it);
    });

    // add row
    const addRow = el('div','add-row');
    const input = document.createElement('input'); input.className='input'; input.placeholder='Nueva tarea...';
    const addBtn = el('button','btn','Agregar');
    addBtn.onclick = ()=> { const v = input.value.trim(); if(!v) return; section.items.unshift({id:Date.now().toString(), text:v, done:false}); save(state); render(); };
    addRow.appendChild(input); addRow.appendChild(addBtn);
    sec.appendChild(addRow);

    grid.appendChild(sec);
  });

  left.appendChild(grid);

  // footer
  const footer = el('div','footer','Hecho para Benja • The Best — Guarda automático y recordatorios.');
  left.appendChild(footer);

  // right column
  const right = el('div','card');
  const statsWrap = el('div');
  const todayDone = calcTodayDone(state.sections);
  const statTitle = el('div','small',`Progreso hoy: ${todayDone} checks`);
  statsWrap.appendChild(statTitle);
  const prog = el('div','progress-bar');
  const progInner = el('div','progress'); progInner.style.width = Math.min(100, Math.round((todayDone/15)*100))+'%';
  prog.appendChild(progInner);
  statsWrap.appendChild(prog);

  // quick actions
  const actions = el('div','float-actions');
  const exportBtn = el('button','btn','Exportar datos');
  exportBtn.onclick = exportData;
  const importLabel = el('label','btn'); importLabel.textContent = 'Importar datos';
  const fileInput = document.createElement('input'); fileInput.type='file'; fileInput.accept='application/json'; fileInput.style.display='none';
  fileInput.onchange = importData;
  importLabel.appendChild(fileInput);

  const resetStatsBtn = el('button','btn','Reset stats (no borra checks)'); resetStatsBtn.onclick = ()=> { stats = {}; saveStats(stats); alert('Stats reseteadas'); render(); };

  actions.appendChild(exportBtn); actions.appendChild(importLabel); actions.appendChild(resetStatsBtn);

  right.appendChild(statsWrap); right.appendChild(actions);

  main.appendChild(left); main.appendChild(right);

  container.appendChild(main);
  root.appendChild(container);
}

// stats update and persistence
function updateStats(){
  const key = todayKey();
  const total = calcTodayDone(state.sections);
  stats[key] = { done: total };
  saveStats(stats);
}

function requestNotif(){
  if(!('Notification' in window)) return alert('Tu navegador no soporta notificaciones.');
  Notification.requestPermission().then(p=>{ if(p==='granted') alert('Notifs habilitadas!'); else alert('Permiso no otorgado.'); });
}
function scheduleReminder(mins=60, text='Recordatorio The Best!'){
  if(Notification.permission !== 'granted') return alert('Activa notifs primero.');
  setTimeout(()=> new Notification(text), mins*60*1000);
  alert('Recordatorio programado en '+mins+' min');
}

function exportData(){
  const payload = { state, stats };
  const blob = new Blob([JSON.stringify(payload, null,2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'thebest_benja_export.json'; a.click();
}

function importData(ev){
  const file = ev.target.files?.[0]; if(!file) return;
  const reader = new FileReader();
  reader.onload = ()=> {
    try{
      const obj = JSON.parse(reader.result);
      if(obj.state) state = obj.state;
      if(obj.stats) stats = obj.stats;
      save(state); saveStats(stats); render(); alert('Importado correctamente.');
    }catch(e){ alert('Archivo inválido'); }
  };
  reader.readAsText(file);
}

// persistence and service worker registration
function init(){
  state = load();
  stats = loadStats();
  render();
  // register sw if available
  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('service-worker.js').catch(()=>{});
  }
  // rotate motivation text every 6 sec
  setInterval(()=>{ state.motivationIndex = (state.motivationIndex+1) % MOTS.length; save(state); render(); }, 6000);
}

init();
