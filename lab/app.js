// Chimera · Race Lab L0.1 — interfaz. La física vive en motor.js; aquí solo se configura, ejecuta y muestra.
import * as M from './motor.js';
import { SensorCadencia, SensorPulso, SensorVelocidad } from './sensores.js';
import { Camara } from './camara.js';
import * as G from './grabaciones.js';
import { grafico } from './graficos.js';

const $ = (id) => document.getElementById(id);
const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (v, d = 3) => (v == null || !Number.isFinite(v) ? '—' : v.toLocaleString('es', { minimumFractionDigits: d, maximumFractionDigits: d }));
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const CLAVE = 'chimera.lab.escenarios.v1';
const PRESETS = Object.keys(M.CURVE_PRESETS);
const sinMeta = (e) => { const o = M.clone(e); for (const k of M.META) delete o[k]; return JSON.stringify(o); };

function aviso(msg, mal = false) {
  const a = $('aviso'); a.textContent = msg; a.hidden = !msg; a.classList.toggle('mal', mal);
  if (msg && !mal) setTimeout(() => { if (a.textContent === msg) a.hidden = true; }, 6000);
}
function descargar(nombre, texto, tipo = 'application/json') {
  const url = URL.createObjectURL(new Blob([texto], { type: tipo }));
  const a = document.createElement('a'); a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
const leerArchivo = (f) => new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => mal(r.error); r.readAsText(f); });
const sello = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');

/* ================= Estado ================= */
let plantillas = new Map();
let escenarios = [];
let selId = null;
let ultimo = null; // {resultados:[...], comparacion, fuente}
const crudoCurvas = new Map(); // texto de curvas con formato inválido, por ruta

// Escenario para la primera prueba con la bici (LIVE-01/02/03, REPLAY-01). Esfuerzo bajo, ~8 min.
const seg = (id, duration_s, grade_pct, o = {}) => ({ id, duration_s, grade_pct, driveFactor: 1, rolling_mps2: 0.18, rpm: 75, referenceRpm: 100, posture: 'seated', level: 1, standingAllowed: false, ...o });
const PRUEBA_BICI = {
  id: 'PRUEBA-BICI', nombre: 'Prueba en la bici (8 min, suave)', plantilla: 'PRUEBA-BICI', modelVersion: M.MODEL_VERSION, params: { ...M.DEFAULT_PARAMS }, initialSpeed_mps: 0,
  beasts: [1, 2, 3, 4].map((i) => ({ id: 'B' + i, preset: 'neutral', speed: 0.5, traction: 0.5, curve: M.clone(M.CURVE_PRESETS.neutral) })),
  segments: [
    seg('calentar', 120, 0),
    seg('subida', 120, 8, { level: 2, rpm: 60, posture: 'standing', standingAllowed: true }),
    seg('llano', 60, 0, { level: 2 }),
    seg('bajada', 60, -6),
    seg('calma', 120, 0),
  ],
};
const guardar = () => localStorage.setItem(CLAVE, JSON.stringify(escenarios));
const buscar = (id) => escenarios.find((e) => e.id === id);
const actual = () => buscar(selId);
function idUnico(base) { let id = base, n = 2; while (buscar(id)) id = `${base}-${n++}`; return id; }

async function cargar() {
  const fx = await (await fetch('lab/fixtures/arcade-lab-0.1.json')).json();
  plantillas.set(PRUEBA_BICI.id, PRUEBA_BICI);
  for (const c of fx.casos) plantillas.set(c.id, { ...c.scenario, plantilla: c.id });
  try { escenarios = JSON.parse(localStorage.getItem(CLAVE)) || []; } catch (e) { escenarios = []; }
  // plantillas nuevas se agregan una sola vez (si el usuario las borra, no reaparecen)
  let vistas = []; try { vistas = JSON.parse(localStorage.getItem(CLAVE + '.vistas')) || []; } catch (e) {}
  if (!vistas.length && escenarios.length) vistas = escenarios.map((e) => e.plantilla).filter(Boolean);
  for (const [id, e] of plantillas) if (!vistas.includes(id)) { if (!buscar(e.id)) escenarios.push(M.clone(e)); vistas.push(id); }
  localStorage.setItem(CLAVE + '.vistas', JSON.stringify(vistas)); guardar();
  selId = escenarios[0]?.id;
}

/* ================= Pestañas ================= */
function irA(tab) {
  document.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
  document.querySelectorAll('.tab').forEach((s) => s.classList.toggle('on', s.id === 'tab-' + tab));
  if (tab === 'comparar') renderComparar();
  if (tab === 'vivo') { llenarSelect($('selVivoA'), $('selVivoA').value || selId); llenarSelect($('selVivoB'), $('selVivoB').value, true); renderGrabaciones(); }
  if (tab === 'resultados' && ultimo) requestAnimationFrame(dibujarGraficos);
}
document.querySelectorAll('.tabs button').forEach((b) => (b.onclick = () => irA(b.dataset.tab)));

/* ================= Lista de escenarios ================= */
function renderLista() {
  const grupos = new Map();
  for (const e of escenarios) {
    const g = e.plantilla ? e.plantilla.split('-')[0] : 'Míos';
    if (!grupos.has(g)) grupos.set(g, []);
    grupos.get(g).push(e);
  }
  const nombres = { 'PRUEBA': 'Prueba en la bici', T01: 'T01 · Terreno', T02: 'T02 · Escalada', T03: 'T03 · Pendientes', T04: 'T04 · Inercia', T05: 'T05 · Curvas' };
  $('listaEsc').innerHTML = [...grupos].map(([g, es]) => `<div class="grupo">${h(nombres[g] || g)}</div>` +
    es.map((e) => `<div class="item ${e.id === selId ? 'sel' : ''}" data-id="${h(e.id)}"><span>${h(e.id)}</span><small>${h(e.nombre || '')}</small></div>`).join('')).join('');
}
$('listaEsc').onclick = (ev) => { const it = ev.target.closest('.item'); if (!it) return; selId = it.dataset.id; renderLista(); renderEditor(); };

$('bNuevo').onclick = () => {
  const base = M.clone(plantillas.get('T01-A'));
  delete base.plantilla;
  base.id = idUnico('nuevo'); base.nombre = 'Nuevo escenario';
  escenarios.push(base); guardar(); selId = base.id; renderLista(); renderEditor();
};
$('bImportEsc').onclick = () => $('fImportEsc').click();
$('fImportEsc').onchange = async (ev) => {
  const f = ev.target.files[0]; ev.target.value = ''; if (!f) return;
  try {
    const data = JSON.parse(await leerArchivo(f));
    // admite un escenario, una lista, o un resultado exportado (toma su input)
    let lista = Array.isArray(data) ? data : data.escenarios || (data.resultados ? data.resultados.map((r) => r.input) : data.input ? [data.input] : [data]);
    const errores = [];
    for (const e of lista) {
      const err = M.validarEscenario(e);
      if (err.length) { errores.push(`${e?.id || '¿sin id?'}: ${err.map((x) => x.ruta + ' ' + x.mensaje).join('; ')}`); continue; }
      const nuevo = M.clone(e); if (buscar(nuevo.id)) nuevo.id = idUnico(nuevo.id);
      escenarios.push(nuevo); selId = nuevo.id;
    }
    guardar(); renderLista(); renderEditor();
    aviso(errores.length ? `No se importaron ${errores.length}: ${errores.join(' | ')}` : `Importado: ${lista.length} escenario(s).`, errores.length > 0);
  } catch (e) { aviso('No se pudo leer el archivo: ' + e.message, true); }
};

/* ================= Editor ================= */
const num = (ruta, v, extra = '') => `<input type="number" step="any" data-ruta="${ruta}" data-t="n" value="${v ?? ''}" ${extra}>`;
const curvaTxt = (c) => c.map(([x, y]) => `${x}:${y}`).join('  ');
function curvaSVG(c) {
  if (!Array.isArray(c) || c.some((p) => !Array.isArray(p))) return '';
  const pts = c.map(([x, y]) => `${(x * 86 + 2).toFixed(1)},${(42 - y * 38).toFixed(1)}`).join(' ');
  return `<svg class="curva" viewBox="0 0 90 44"><polyline points="${pts}" fill="none" stroke="#355b44" stroke-width="2"/></svg>`;
}
const vueltasTramo = (s) => (s.rpm * s.duration_s) / 60;

function renderEditor() {
  const e = actual();
  const ed = $('editor');
  if (!e) { ed.innerHTML = '<p class="nota">Elige o crea un escenario.</p>'; return; }
  const seg = e.segments.map((s, i) => {
    const r = `segments[${i}]`, porV = s.turns != null;
    return `<tr data-fila="${r}">
      <td>${i + 1}</td>
      <td><input data-ruta="${r}.id" data-t="s" value="${h(s.id)}" size="8"></td>
      <td><select data-ruta="${r}.modo" data-t="modo"><option value="t" ${porV ? '' : 'selected'}>Tiempo</option><option value="v" ${porV ? 'selected' : ''}>Vueltas</option></select></td>
      <td>${num(r + '.duration_s', s.duration_s, porV ? 'disabled' : '')}</td>
      <td>${porV ? num(r + '.turns', s.turns) : `<span class="nota">${fmt(vueltasTramo(s), 2)}</span>`}</td>
      <td>${num(r + '.grade_pct', s.grade_pct)}</td>
      <td>${num(r + '.driveFactor', s.driveFactor)}</td>
      <td>${num(r + '.rolling_mps2', s.rolling_mps2)}</td>
      <td>${num(r + '.rpm', s.rpm)}</td>
      <td>${num(r + '.referenceRpm', s.referenceRpm)}</td>
      <td><select data-ruta="${r}.level" data-t="i">${[1, 2, 3, 4].map((n) => `<option ${s.level === n ? 'selected' : ''}>${n}</option>`).join('')}</select></td>
      <td><select data-ruta="${r}.posture" data-t="s"><option value="seated" ${s.posture === 'seated' ? 'selected' : ''}>Sentada</option><option value="standing" ${s.posture === 'standing' ? 'selected' : ''}>De pie</option></select></td>
      <td><input type="checkbox" data-ruta="${r}.standingAllowed" data-t="b" ${s.standingAllowed ? 'checked' : ''}></td>
      <td><button class="mini" data-acc="subir" data-i="${i}" title="Subir">↑</button> <button class="mini" data-acc="bajar" data-i="${i}" title="Bajar">↓</button> <button class="mini" data-acc="quitarTramo" data-i="${i}" title="Quitar">✕</button></td>
    </tr><tr class="errfila" data-err="${r}"><td colspan="14"></td></tr>`;
  }).join('');
  const total = e.segments.reduce((a, s) => a + (s.duration_s || 0), 0), vt = e.segments.reduce((a, s) => a + (vueltasTramo(s) || 0), 0);
  const bes = e.beasts.map((b, i) => {
    const r = `beasts[${i}]`, txt = crudoCurvas.get(`${e.id}|${r}`) ?? (Array.isArray(b.curve) ? curvaTxt(b.curve) : '');
    return `<tr data-fila="${r}">
      <td><input data-ruta="${r}.id" data-t="s" value="${h(b.id)}" size="5"></td>
      <td><select data-ruta="${r}.preset" data-t="preset">${[...PRESETS, 'personalizada'].map((p) => `<option ${(b.preset || 'personalizada') === p ? 'selected' : ''}>${p}</option>`).join('')}</select></td>
      <td>${num(r + '.speed', b.speed)}</td><td>${num(r + '.traction', b.traction)}</td>
      <td><input data-ruta="${r}.curve" data-t="curva" value="${h(txt)}" size="34" title="Puntos x:y separados por espacios. x de 0 a 1 creciente; y de 0 a 1; empieza en 0:0 y termina en x=1."></td>
      <td>${curvaSVG(b.curve)}</td>
      <td><button class="mini" data-acc="quitarBestia" data-i="${i}" title="Quitar">✕</button></td>
    </tr><tr class="errfila" data-err="${r}"><td colspan="7"></td></tr>`;
  }).join('');
  const par = Object.entries(M.PARAM_RULES).map(([k, r]) => {
    const rango = [r.min !== undefined ? `≥ ${r.min}` : '', r.gt !== undefined ? `> ${r.gt}` : '', r.max !== undefined ? `≤ ${r.max}` : ''].filter(Boolean).join(', ');
    return `<tr class="${e.params[k] !== M.DEFAULT_PARAMS[k] ? 'cambio' : ''}"><td><code>${k}</code></td><td>${num('params.' + k, e.params[k])}</td><td class="num">${M.DEFAULT_PARAMS[k]}</td><td>${h(r.unidad)}</td><td>${rango}</td><td><button class="mini" data-acc="resetParam" data-k="${k}">Por defecto</button></td></tr>`;
  }).join('');
  ed.innerHTML = `
    <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center">
      <h2>${h(e.nombre || e.id)}</h2>
      <div class="botones" style="margin:0">
        <button class="go" data-acc="ejecutar">Ejecutar</button>
        <button data-acc="usarA">Usar como A</button><button data-acc="usarB">Usar como B</button>
        <button data-acc="clonar">Clonar</button><button data-acc="exportar">Exportar JSON</button>
        ${e.plantilla && plantillas.has(e.plantilla) ? '<button data-acc="restablecer">Restablecer plantilla</button>' : ''}
        <button data-acc="eliminar">Eliminar</button>
      </div>
    </div>
    <div class="errlist" data-err="general"></div>
    <h3>General</h3>
    <div class="campos">
      <label>Identificador<input data-ruta="id" data-t="s" value="${h(e.id)}"></label>
      <label>Nombre<input class="ancho" data-ruta="nombre" data-t="s" value="${h(e.nombre || '')}"></label>
      <label>Velocidad inicial (m/s) ${num('initialSpeed_mps', e.initialSpeed_mps ?? 0)}<span class="nota">= ${fmt((e.initialSpeed_mps ?? 0) * 3.6, 1)} km/h</span></label>
      <label>Versión del modelo<input value="${h(e.modelVersion)}" disabled></label>
    </div>
    <h3>Tramos</h3>
    <div class="tabla"><table><thead><tr><th>#</th><th>Id</th><th>Medir por</th><th>Duración (s)</th><th>Vueltas</th><th>Pendiente (%)</th><th title="driveFactor: fracción de la propulsión que la superficie deja aprovechar">Agarre superficie (0–1)</th><th>Rodadura (m/s²)</th><th>Cadencia (rpm)</th><th>Referencia (rpm)</th><th>Nivel</th><th>Postura</th><th>De pie permitido</th><th></th></tr></thead><tbody>${seg}</tbody></table></div>
    <p class="resumen">${e.segments.length} tramos · ${fmt(total, 1)} s (${mmss(total)}) · ${fmt(vt, 2)} vueltas sintéticas. El nivel se registra: no cambia la fuerza en L0.1. La referencia no es una prescripción de cadencia.</p>
    <div class="botones"><button data-acc="agregarTramo">Agregar tramo</button></div>
    <h3>Equipo · ${e.beasts.length} bestias (4–6, sin coordinación)</h3>
    <div class="tabla"><table><thead><tr><th>Id</th><th>Curva preset</th><th>Velocidad (0–1)</th><th>Tracción (0–1)</th><th>Curva de respuesta (r:respuesta)</th><th></th><th></th></tr></thead><tbody>${bes}</tbody></table></div>
    <div class="errlist" data-err="beasts"></div>
    <div class="botones"><button data-acc="agregarBestia">Agregar bestia</button></div>
    <h3>Modelo</h3>
    <div class="tabla"><table><thead><tr><th>Parámetro</th><th>Valor</th><th class="num">Por defecto</th><th>Unidad</th><th>Rango</th><th></th></tr></thead><tbody>${par}</tbody></table></div>
    <div class="errlist" data-err="params"></div>
    <div class="botones"><button data-acc="resetParams">Restablecer todos los parámetros</button></div>`;
  mostrarErrores();
}

function rutaAPath(r) { return r.replace(/\[(\d+)\]/g, '.$1').split('.').map((k) => (/^\d+$/.test(k) ? +k : k)); }
function set(obj, path, v) { let o = obj; for (let i = 0; i < path.length - 1; i++) o = o[path[i]]; o[path[path.length - 1]] = v; }
function get(obj, path) { return path.reduce((o, k) => (o == null ? o : o[k]), obj); }
function parseNum(s) { if (s === '' || s == null) return NaN; return Number(String(s).replace(',', '.')); }
function parseCurva(txt) {
  const partes = txt.trim().split(/\s+/).filter(Boolean);
  const pts = partes.map((p) => p.split(':').map(parseNum));
  if (pts.length < 2 || pts.some((p) => p.length !== 2 || p.some((x) => !Number.isFinite(x)))) return null;
  return pts;
}

function erroresUI(e) {
  const E = M.validarEscenario(e);
  if (escenarios.filter((x) => x.id === e.id).length > 1) E.push({ ruta: 'id', mensaje: 'Ya existe otro escenario con este identificador.' });
  for (const k of crudoCurvas.keys()) if (k.startsWith(e.id + '|')) E.push({ ruta: k.split('|')[1] + '.curve', mensaje: 'Formato de curva inválido: usa puntos x:y separados por espacios, p. ej. 0:0 0.25:1 1:1.' });
  e.segments.forEach((s, i) => { if (s.turns != null && !(s.rpm > 0)) E.push({ ruta: `segments[${i}].turns`, mensaje: 'Con 0 rpm la duración debe darse en segundos.' }); });
  return E;
}
function mostrarErrores() {
  const e = actual(); if (!e) return [];
  const E = erroresUI(e), ed = $('editor');
  ed.querySelectorAll('.err').forEach((x) => { x.classList.remove('err'); x.removeAttribute('title'); });
  ed.querySelectorAll('[data-err]').forEach((x) => { (x.querySelector('td') || x).textContent = ''; });
  for (const er of E) {
    const inp = ed.querySelector(`[data-ruta="${CSS.escape(er.ruta)}"]`);
    if (inp) { inp.classList.add('err'); inp.title = er.mensaje; }
    const m = er.ruta.match(/^(segments|beasts)\[\d+\]/);
    const cont = m ? ed.querySelector(`[data-err="${CSS.escape(m[0])}"]`) : ed.querySelector(`[data-err="${er.ruta.startsWith('params') ? 'params' : er.ruta.startsWith('beasts') ? 'beasts' : 'general'}"]`);
    if (cont) { const c = cont.querySelector('td') || cont; c.textContent += (c.textContent ? ' · ' : '') + `${er.ruta}: ${er.mensaje}`; }
  }
  return E;
}

$('editor').addEventListener('change', (ev) => {
  const el = ev.target, ruta = el.dataset.ruta; if (!ruta) return;
  const e = actual(), t = el.dataset.t, path = rutaAPath(ruta);
  let full = false;
  if (t === 'n') set(e, path, parseNum(el.value));
  else if (t === 'i') set(e, path, parseInt(el.value, 10));
  else if (t === 'b') set(e, path, el.checked);
  else if (t === 's') {
    if (ruta === 'id') { const viejo = e.id; e.id = el.value.trim(); for (const k of [...crudoCurvas.keys()]) if (k.startsWith(viejo + '|')) { crudoCurvas.set(e.id + k.slice(viejo.length), crudoCurvas.get(k)); crudoCurvas.delete(k); } selId = e.id; renderLista(); }
    else { set(e, path, el.value); if (ruta === 'nombre') { renderLista(); $('editor').querySelector('h2').textContent = el.value || e.id; } }
  } else if (t === 'modo') {
    const s = get(e, path.slice(0, -1));
    if (el.value === 'v') s.turns = +(vueltasTramo(s).toFixed(3)); else delete s.turns;
    full = true;
  } else if (t === 'preset') {
    const b = get(e, path.slice(0, -1));
    b.preset = el.value; if (el.value !== 'personalizada') { b.curve = M.clone(M.CURVE_PRESETS[el.value]); crudoCurvas.delete(`${e.id}|${ruta.replace('.preset', '')}`); }
    full = true;
  } else if (t === 'curva') {
    const b = get(e, path.slice(0, -1)), c = parseCurva(el.value), k = `${e.id}|${ruta.replace('.curve', '')}`;
    if (c) { b.curve = c; crudoCurvas.delete(k); const p = PRESETS.find((p) => JSON.stringify(M.CURVE_PRESETS[p]) === JSON.stringify(c)); b.preset = p || 'personalizada'; }
    else crudoCurvas.set(k, el.value);
    full = true;
  }
  // tramos por vueltas: la duración se deriva de vueltas y cadencia
  const m = ruta.match(/^segments\[(\d+)\]\.(turns|rpm)$/);
  if (m) { const s = e.segments[+m[1]]; if (s.turns != null && s.rpm > 0) { s.duration_s = M.vueltasADuracion(s.turns, s.rpm); full = true; } else if (s.turns == null) full = true; }
  if (ruta.startsWith('params.') || ruta === 'initialSpeed_mps') full = true;
  guardar();
  if (full) renderEditor(); else mostrarErrores();
  avisarCambioTrasEjecutar();
});

$('editor').addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-acc]'); if (!b) return;
  const e = actual(), i = +b.dataset.i;
  const nuevaBestia = () => { const base = e.beasts[e.beasts.length - 1] || { speed: 0.5, traction: 0.5, preset: 'neutral', curve: M.CURVE_PRESETS.neutral }; let n = e.beasts.length + 1, id; do id = 'B' + n++; while (e.beasts.some((x) => x.id === id)); return { ...M.clone(base), id }; };
  switch (b.dataset.acc) {
    case 'ejecutar': return ejecutar(e);
    case 'usarA': case 'usarB': irA('comparar'); $(b.dataset.acc === 'usarA' ? 'selA' : 'selB').value = e.id; return renderDifsPrevias();
    case 'clonar': { const c = M.clone(e); c.id = idUnico(e.id + '-copia'); c.nombre = (e.nombre || e.id) + ' (copia)'; escenarios.splice(escenarios.indexOf(e) + 1, 0, c); selId = c.id; break; }
    case 'exportar': return descargar(`escenario-${e.id}.json`, JSON.stringify(e, null, 2));
    case 'restablecer': { if (!confirm(`¿Restablecer ${e.id} a los valores de la plantilla ${e.plantilla}? Se pierden tus cambios.`)) return; const pid = e.plantilla; Object.keys(e).forEach((k) => delete e[k]); Object.assign(e, M.clone(plantillas.get(pid))); for (const k of [...crudoCurvas.keys()]) if (k.startsWith(pid + '|')) crudoCurvas.delete(k); selId = e.id; break; }
    case 'eliminar': if (!confirm(`¿Eliminar el escenario ${e.id}?`)) return; escenarios.splice(escenarios.indexOf(e), 1); selId = escenarios[0]?.id; break;
    case 'agregarTramo': { const u = e.segments[e.segments.length - 1]; let n = e.segments.length + 1, id; do id = 's' + n++; while (e.segments.some((x) => x.id === id)); e.segments.push({ ...M.clone(u), id }); break; }
    case 'quitarTramo': e.segments.splice(i, 1); break;
    case 'subir': if (i > 0) [e.segments[i - 1], e.segments[i]] = [e.segments[i], e.segments[i - 1]]; break;
    case 'bajar': if (i < e.segments.length - 1) [e.segments[i + 1], e.segments[i]] = [e.segments[i], e.segments[i + 1]]; break;
    case 'agregarBestia': e.beasts.push(nuevaBestia()); break;
    case 'quitarBestia': e.beasts.splice(i, 1); break;
    case 'resetParam': e.params[b.dataset.k] = M.DEFAULT_PARAMS[b.dataset.k]; break;
    case 'resetParams': e.params = { ...M.DEFAULT_PARAMS }; break;
  }
  guardar(); renderLista(); renderEditor(); avisarCambioTrasEjecutar();
});

/* ================= Ejecutar ================= */
function ejecutar(e) {
  const E = mostrarErrores();
  if (E.length) { aviso(`No se ejecutó: el escenario tiene ${E.length} error(es). Revisa los campos marcados.`, true); return; }
  const r = M.simular(e);
  if (!r.ok) { aviso('No se ejecutó: ' + r.errores.map((x) => x.mensaje).join('; '), true); return; }
  ultimo = { resultados: [r.resultado], comparacion: null, fuente: 'Sintética' };
  renderResultados(); irA('resultados');
}

/* ================= Comparar ================= */
function llenarSelect(sel, valor, opcional = false) {
  sel.innerHTML = (opcional ? '<option value="">— ninguno —</option>' : '') + escenarios.map((e) => `<option value="${h(e.id)}">${h(e.id)} · ${h(e.nombre || '')}</option>`).join('');
  if (valor !== undefined && (valor === '' ? opcional : buscar(valor))) sel.value = valor;
}
async function renderComparar() {
  const a = $('selA').value || selId, b = $('selB').value || escenarios.find((e) => e.id !== a)?.id;
  llenarSelect($('selA'), a); llenarSelect($('selB'), b);
  const f = $('selFuente').value;
  const grabs = await G.listarGrabaciones().catch(() => []);
  $('selFuente').innerHTML = '<option value="sintetica">Sintética (cadencia y postura de cada tramo)</option>' +
    grabs.map((g) => `<option value="${h(g.id)}">Grabación ${h(g.creada.slice(0, 16).replace('T', ' '))} · ${mmss(g.duracion_s || 0)}${g.demo ? ' · demo' : ''}</option>`).join('');
  if ([...$('selFuente').options].some((o) => o.value === f)) $('selFuente').value = f;
  renderDifsPrevias();
}
function renderDifsPrevias() {
  const a = buscar($('selA').value), b = buscar($('selB').value);
  if (!a || !b) { $('difsPrevias').innerHTML = ''; return; }
  const d = M.diferencias(a, b).filter((x) => !M.META.includes(x.ruta));
  const nota = $('selFuente').value !== 'sintetica' ? '<p class="nota">Con una grabación como fuente, la cadencia, la postura y el nivel salen de la grabación: los valores de rpm y postura de los tramos no se usan.</p>' : '';
  $('difsPrevias').innerHTML = `<h3>Qué cambia de A a B</h3>${nota}` + (d.length ? `<ul class="difs">${d.map((x) => `<li>${h(x.ruta)}: ${h(JSON.stringify(x.a))} → ${h(JSON.stringify(x.b))}</li>`).join('')}</ul>` : '<p class="nota">A y B tienen la misma configuración.</p>');
}
['selA', 'selB', 'selFuente'].forEach((id) => ($(id).onchange = renderDifsPrevias));
$('bDuplicar').onclick = () => {
  const a = buscar($('selA').value); if (!a) return;
  const c = M.clone(a); c.id = idUnico(a.id + '-B'); c.nombre = (a.nombre || a.id) + ' (B)';
  escenarios.splice(escenarios.indexOf(a) + 1, 0, c); guardar();
  selId = c.id; renderLista(); renderEditor(); llenarSelect($('selB'), c.id);
  aviso(`Creado ${c.id} como copia exacta de ${a.id}. Cambia lo que quieras comparar y vuelve a Comparar.`);
  irA('escenarios');
};
$('bComparar').onclick = async () => {
  const a = buscar($('selA').value), b = buscar($('selB').value), fuente = $('selFuente').value;
  if (!a || !b) return aviso('Elige A y B.', true);
  for (const e of [a, b]) { const E = erroresUI(e); if (E.length) return aviso(`${e.id} tiene errores: ${E.map((x) => x.ruta + ' ' + x.mensaje).join('; ')}`, true); }
  let ra, rb, etiqueta;
  if (fuente === 'sintetica') { ra = M.simular(a); rb = M.simular(b); etiqueta = 'Sintética'; }
  else {
    const g = await G.leerGrabacion(fuente);
    if (!g) return aviso('No se encontró la grabación.', true);
    ra = M.simularGrabacion(a, g); rb = M.simularGrabacion(b, g); etiqueta = `Grabación ${g.creada.slice(0, 16).replace('T', ' ')}${g.demo ? ' (demo)' : ''} · ${g.id}`;
  }
  if (!ra.ok || !rb.ok) return aviso('No se pudo ejecutar: ' + [...(ra.errores || []), ...(rb.errores || [])].map((x) => x.mensaje).join('; '), true);
  ultimo = { resultados: [ra.resultado, rb.resultado], comparacion: M.comparar(ra.resultado, rb.resultado), fuente: etiqueta };
  renderResultados(); irA('resultados');
};

/* ================= Resultados ================= */
function avisarCambioTrasEjecutar() {
  if (!ultimo) return;
  const el = document.getElementById('resCambio'); if (!el) return;
  const cambiados = ultimo.resultados.filter((r) => { const e = buscar(r.input.id); return !e || sinMeta(e) !== sinMeta(r.input); }).map((r) => r.input.id);
  el.hidden = !cambiados.length;
  el.textContent = `Atención: ${cambiados.join(', ')} cambió desde esta ejecución. Estos resultados corresponden a la configuración anterior; vuelve a ejecutar para actualizarlos.`;
}
function renderResultados() {
  const { resultados: R, comparacion: C, fuente } = ultimo;
  const [A, B] = R;
  const kms = (v) => fmt(v * 3.6, 1);
  const filasKPI = [
    ['distance_m', 'Distancia', 'm', 3], ['endSpeed_mps', 'Velocidad final', 'm/s', 3], ['peakSpeed_mps', 'Velocidad pico', 'm/s', 3],
    ['meanSpeed_mps', 'Velocidad media', 'm/s', 3], ['revolutions', 'Vueltas', '', 3], ['time_s', 'Tiempo de carrera', 's', 3],
  ];
  const kpi = filasKPI.map(([k, n, u, d]) => {
    const c = C?.resumen.find((x) => x.campo === k);
    return `<div class="kpi"><small>${n}${u ? ` (${u})` : ''}</small><b style="color:var(--A)">${fmt(A.summary[k], d)}</b>${B ? ` <b style="color:var(--B);font-size:18px">/ ${fmt(B.summary[k], d)}</b>` : ''}
      ${u === 'm/s' ? `<div class="d">${kms(A.summary[k])}${B ? ' / ' + kms(B.summary[k]) : ''} km/h</div>` : ''}
      ${c ? `<div class="d">Δ B−A <span class="${c.delta >= 0 ? 'pos' : 'neg'}">${c.delta >= 0 ? '+' : ''}${fmt(c.delta, d)}</span>${c.deltaPct != null ? ` (${c.deltaPct >= 0 ? '+' : ''}${fmt(c.deltaPct, 1)} %)` : ''}</div>` : ''}</div>`;
  }).join('');
  const vivo = A.fuente !== 'sintetica' ? R.map((r, i) => `<p class="resumen"><b style="color:var(--${i ? 'B' : 'A'})">${h(r.input.id)}</b>: ${r.summary.completed ? 'carrera completa' : `<b>incompleta</b> (${fmt(r.summary.time_s, 1)} de ${fmt(r.summary.plannedTime_s, 1)} s)`} · activa ${fmt(r.summary.activa_s, 1)} s · pausa ${fmt(r.summary.pausa_s, 1)} s · sin señal ${fmt(r.summary.contingencia_s, 1)} s${r.segments.some((s) => s.standingNotAllowed_s) ? ` · de pie en tramo no permitido ${fmt(r.segments.reduce((a, s) => a + (s.standingNotAllowed_s || 0), 0), 1)} s (sin bono)` : ''}</p>`).join('') : '';
  const tablaTramos = (r, i) => `<h3 style="color:var(--${i ? 'B' : 'A'})">Por tramo · ${h(r.input.id)}</h3><div class="tabla"><table><thead><tr><th>Tramo</th><th class="num">Tiempo (s)</th><th class="num">Distancia (m)</th><th class="num">V inicio (m/s)</th><th class="num">V final (m/s)</th><th class="num">V media (m/s)</th><th class="num">Vueltas</th><th class="num">Propulsión (m/s²)</th><th class="num">Mult. postura</th><th class="num">Pendiente (%)</th><th class="num">Término pendiente (m/s²)</th><th class="num">rpm</th>${C ? '<th class="num">Δ distancia B−A</th>' : ''}</tr></thead><tbody>${r.segments.map((s) => {
    const ct = C?.tramos.find((t) => t.id === s.id);
    const dd = ct?.comparable ? ct.campos.find((x) => x.campo === 'distance_m') : null;
    return `<tr><td>${h(s.id)}${s.incompleto ? ' (incompleto)' : ''}</td><td class="num">${fmt(s.time_s)}</td><td class="num">${fmt(s.distance_m)}</td><td class="num">${fmt(s.startSpeed_mps)}</td><td class="num">${fmt(s.endSpeed_mps)}</td><td class="num">${fmt(s.meanSpeed_mps)}</td><td class="num">${fmt(s.revolutions)}</td><td class="num">${fmt(s.propulsion_mps2, 4)}</td><td class="num">${fmt(s.postureMultiplier, 4)}</td><td class="num">${fmt(s.grade_pct, 1)}</td><td class="num">${fmt(r.input.params.gradeCoef_mps2_per_pct * s.grade_pct, 3)}</td><td class="num">${fmt(s.rpm, 1)}</td>${C ? `<td class="num">${dd ? (dd.delta >= 0 ? '+' : '') + fmt(dd.delta) : ct ? '<span class="neg">no comparable</span>' : '—'}</td>` : ''}</tr>`;
  }).join('')}</tbody></table></div>`;
  const avisosTramos = C ? C.tramos.filter((t) => !t.comparable).map((t) => `<p class="errlist">${h(t.aviso)}</p>`).join('') : '';
  $('resultados').innerHTML = `
    <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center">
      <h2>Resultados · <span style="color:var(--A)">A ${h(A.input.id)}</span>${B ? ` vs <span style="color:var(--B)">B ${h(B.input.id)}</span>` : ''}</h2>
      <div class="botones" style="margin:0"><button data-exp="json">Exportar JSON</button><button data-exp="traza">CSV de trazas</button><button data-exp="tramos">CSV por tramo</button>${A.grabacion ? '<button data-exp="grab">Exportar grabación</button>' : ''}</div>
    </div>
    <p class="resumen">Fuente: ${h(fuente)} · modelo ${h(A.modelVersion)} · datos experimentales, unidades virtuales.</p>
    <div id="resCambio" class="aviso" hidden></div>
    ${ultimo.nota ? `<p class="resumen">${h(ultimo.nota)}</p>` : ''}
    ${C ? `<h3>Qué cambió de A a B</h3>${C.diferencias.length ? `<ul class="difs">${C.diferencias.map((x) => `<li>${h(x.ruta)}: ${h(JSON.stringify(x.a))} → ${h(JSON.stringify(x.b))}</li>`).join('')}</ul>` : '<p class="nota">Misma configuración.</p>'}` : ''}
    ${vivo}
    <div class="kpis">${kpi}</div>
    <div class="graficos"><canvas id="gDist"></canvas><canvas id="gVel"></canvas><canvas id="gAcc"></canvas><canvas id="gProp"></canvas></div>
    ${avisosTramos}
    ${R.map(tablaTramos).join('')}`;
  avisarCambioTrasEjecutar();
  requestAnimationFrame(dibujarGraficos);
}
function dibujarGraficos() {
  if (!ultimo || !$('gDist') || !$('gDist').clientWidth) return;
  const R = ultimo.resultados;
  const ser = (campo, k = 1) => R.map((r, i) => ({ nombre: (i ? 'B ' : 'A ') + r.input.id, color: i ? '#C08B4E' : '#355b44', guiones: i ? [6, 4] : [], puntos: [[0, campo === 'speed_mps' ? (r.input.initialSpeed_mps ?? 0) * k : 0], ...r.trace.map((p) => [p.time_s, p[campo] * k])] }));
  grafico($('gDist'), ser('distance_m'), { titulo: 'Distancia', unidad: 'm' });
  grafico($('gVel'), ser('speed_mps', 3.6), { titulo: 'Velocidad', unidad: 'km/h' });
  grafico($('gAcc'), ser('accel_effective_mps2').map((s) => ({ ...s, puntos: s.puntos.slice(1) })), { titulo: 'Aceleración efectiva', unidad: 'm/s²' });
  grafico($('gProp'), [...ser('propulsion_mps2').map((s) => ({ ...s, puntos: s.puntos.slice(1), nombre: 'Prop. ' + s.nombre })),
    ...R.slice(0, 1).map((r) => ({ nombre: 'Pendiente A', color: '#5E9D9C', puntos: r.trace.map((p) => [p.time_s, p.slope_term_mps2]) })),
    ...R.slice(0, 1).map((r) => ({ nombre: 'Arrastre A', color: '#9EB18B', puntos: r.trace.map((p) => [p.time_s, p.drag_term_mps2]) }))], { titulo: 'Propulsión y resistencias', unidad: 'm/s²' });
}
window.addEventListener('resize', () => requestAnimationFrame(dibujarGraficos));
$('resultados').addEventListener('click', async (ev) => {
  const b = ev.target.closest('[data-exp]'); if (!b || !ultimo) return;
  const R = ultimo.resultados, nombre = R.map((r) => r.input.id).join('_vs_');
  if (b.dataset.exp === 'json') descargar(`resultado-${nombre}-${sello()}.json`, JSON.stringify(M.redondear6({ format: 'chimera-racelab-exportacion-v1', modelVersion: M.MODEL_VERSION, experimental: true, fuente: ultimo.fuente, exportado: new Date().toISOString(), escenarios: R.map((r) => r.input), resultados: R, comparacion: ultimo.comparacion }), null, 1));
  if (b.dataset.exp === 'traza') descargar(`trazas-${nombre}-${sello()}.csv`, M.trazaCSV(...R), 'text/csv');
  if (b.dataset.exp === 'tramos') descargar(`tramos-${nombre}-${sello()}.csv`, M.tramosCSV(...R), 'text/csv');
  if (b.dataset.exp === 'grab') { const g = await G.leerGrabacion(R[0].grabacion); if (g) descargar(`grabacion-${g.id}.json`, JSON.stringify(g)); }
});

/* ================= Sensores y cámara ================= */
const cad = new SensorCadencia(), hr = new SensorPulso(), vel = new SensorVelocidad();
const cam = new Camara($('vid'), $('cv'));
const SENS = { cad, hr, vel };
document.querySelectorAll('[data-sensor]').forEach((b) => (b.onclick = async () => {
  try { await SENS[b.dataset.sensor].conectar(); } catch (e) { if (e.name !== 'NotFoundError') aviso('No se pudo conectar (' + e.message + '). Revisa que el sensor no esté tomado por otra app (Wahoo, Garmin Connect) y que esté despierto.', true); }
}));
$('bCam').onclick = async () => {
  try {
    $('camInfo').textContent = 'Cargando modelo de postura…';
    await cam.encender($('selCam').value);
    $('camVacio').style.display = 'none'; $('bCam').textContent = 'Cámara encendida'; $('bCam').classList.add('on'); $('bCalib').disabled = false;
    document.querySelector('.stage').classList.toggle('trasera', $('selCam').value === 'environment');
  } catch (e) { aviso('No se pudo abrir la cámara: ' + e.message + '. Revisa el permiso de cámara de Chrome para este sitio.', true); }
};
$('selCam').onchange = () => { if (cam.encendida) $('bCam').onclick(); };

let ac = null;
function beep(f = 880, ms = 140) { try { ac = ac || new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.value = 0.15; o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + ms / 1000); } catch (e) {} }
function say(t) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'es-ES'; u.rate = 1.05; speechSynthesis.speak(u); } catch (e) {} }
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

$('bCalib').onclick = async () => {
  $('bCalib').disabled = true;
  const fase = async (nombre, frase, s) => {
    say(frase); await espera(2500); beep(); cam.empezarFase(nombre);
    for (let i = s; i > 0; i--) { $('camInfo').textContent = `Calibrando ${nombre}: ${i} s`; await espera(1000); }
  };
  try {
    await fase('sentada', 'Calibración. Siéntate y pedalea normal, mirando al frente.', 15);
    await fase('de pie', 'Ahora ponte de pie y pedalea.', 15);
    const c = cam.terminarCalibracion(); beep(660, 300);
    say('Listo. Puedes sentarte.');
    $('camInfo').textContent = `Calibrada con ${c.usadas.join(' + ')} (separación ${c.separacion}).${c.centroCabeza == null ? ' No se vio bien la cabeza: el giro no estará disponible.' : ''}`;
  } catch (e) { aviso(e.message, true); $('camInfo').textContent = ''; }
  $('bCalib').disabled = false;
};

const ESTADO_TXT = { valida: 'válida', obsoleta: 'sin datos recientes', desconectada: 'desconectada', conectando: 'conectando…', ausente: 'no conectada' };
const POST_TXT = { seated: 'Sentada', standing: 'De pie', indeterminate: 'Indeterminada' };
const GIRO_TXT = { izquierda: '← Izquierda', derecha: 'Derecha →', neutro: 'Neutro', indeterminado: '—' };

/* ---- Lectura unificada de entradas (real o simulador) ---- */
let demo = false, demoCorteHasta = 0;
$('chkDemo').onchange = (e) => { demo = e.target.checked; $('bCorte').hidden = !demo; };
$('bCorte').onclick = () => { demoCorteHasta = performance.now() + 5000; };
function demoRpm(seg, t) {
  if (!seg || seg.rpm === 0) return 0;
  return Math.max(0, seg.rpm + 4 * Math.sin(t / 2.3) + 2 * Math.sin(t / 0.7));
}
function leerEntradas(now, seg, tSesion) {
  if (demo) {
    const corte = now < demoCorteHasta;
    return { rpm: corte ? null : +demoRpm(seg, tSesion).toFixed(2), rpmEstado: corte ? 'obsoleta' : 'valida', vueltasSensor: null, hr: Math.round(120 + 20 * Math.sin(tSesion / 60)), hrEstado: 'valida', kmh: null, velEstado: 'ausente',
      postura: seg?.posture || 'seated', posturaConfianza: 1, giro: 'neutro', giroValor: 0 };
  }
  const rpm = cad.rpm(now);
  const eCad = !cad.dispositivo ? 'ausente' : cad.estado === 'valida' && rpm == null ? 'obsoleta' : cad.estado === 'conectando' ? 'desconectada' : cad.estado;
  const l = cam.encendida ? cam.lectura(now) : { postura: 'indeterminate', posturaConfianza: null, giro: 'indeterminado', giroValor: null };
  return {
    rpm: rpm == null ? null : Math.round(rpm * 100) / 100, rpmEstado: eCad, vueltasSensor: cad.dispositivo ? cad.vueltas : null,
    hr: hr.lpm(), hrEstado: !hr.dispositivo ? 'ausente' : hr.estado, kmh: vel.kmh(now) == null ? null : Math.round(vel.kmh(now) * 10) / 10, velEstado: !vel.dispositivo ? 'ausente' : vel.estado,
    postura: l.postura, posturaConfianza: l.posturaConfianza == null ? null : Math.round(l.posturaConfianza * 100) / 100, giro: l.giro, giroValor: l.giroValor == null ? null : Math.round(l.giroValor * 1000) / 1000,
  };
}
function pintarSensores(x) {
  const st = (el, e) => { el.textContent = ESTADO_TXT[e] || e; el.className = 'st-' + e; };
  $('vRpm').textContent = x.rpm == null ? '—' : Math.round(x.rpm); st($('eCad'), x.rpmEstado);
  $('vVueltas').textContent = x.vueltasSensor != null ? `${x.vueltasSensor} vueltas del sensor` : '';
  $('vHr').textContent = x.hr ?? '—'; st($('eHr'), x.hrEstado);
  $('vVel').textContent = x.kmh == null ? '—' : fmt(x.kmh, 1);
  if (x.velEstado !== 'ausente') st($('eVel'), x.velEstado);
  $('vPost').textContent = POST_TXT[x.postura];
  $('vConf').textContent = x.posturaConfianza == null ? '—' : Math.round(x.posturaConfianza * 100) + ' %';
  $('vGiro').textContent = GIRO_TXT[x.giro] + (x.giroValor != null && !demo ? ` (${Math.round(x.giroValor * 100)} %)` : '');
  $('vVol').style.left = `calc(${50 + Math.max(-1, Math.min(1, x.giroValor ?? 0)) * 46}% - 7px)`;
  if (cam.encendida && !sesion && !$('camInfo').textContent.startsWith('Calibrando')) {
    const l = cam.lectura();
    $('camInfo').textContent = `${Math.round(l.fps)} cuadros/s · ${l.persona ? 'persona detectada' : 'no se ve a nadie'} · ${l.calibrada ? 'calibrada' : 'falta calibrar'}`;
  }
}

/* ================= Sesión en vivo ================= */
let sesion = null, wake = null;
async function keepAwake() { try { wake = await navigator.wakeLock.request('screen'); } catch (e) {} }
document.addEventListener('visibilitychange', () => { if (sesion && document.visibilityState === 'visible') keepAwake(); });

$('bIniciar').onclick = () => {
  const a = buscar($('selVivoA').value), b = $('selVivoB').value ? buscar($('selVivoB').value) : null;
  if (!a) return aviso('Elige el escenario A.', true);
  const carreras = [];
  try { for (const e of [a, b].filter(Boolean)) carreras.push(new M.Carrera(e)); }
  catch (e) { return aviso('El escenario tiene errores: ' + (e.errores || []).map((x) => x.ruta + ' ' + x.mensaje).join('; '), true); }
  if (!demo && !cad.dispositivo) { if (!confirm('La cadencia no está conectada: la carrera quedará detenida (sin señal) hasta que la conectes. ¿Iniciar igual?')) return; }
  if (!demo && (!cam.encendida || !cam.calib)) aviso('Sin cámara calibrada la postura queda indeterminada: no habrá bono de escalada.');
  const t0 = performance.now();
  sesion = {
    t0, carreras, nivelManual: null, pausa: false, ultimoTramo: -1, prev: {},
    g: {
      format: G.FORMATO_GRABACION, id: 'g-' + sello() + '-' + Math.random().toString(36).slice(2, 6), creada: new Date().toISOString(),
      demo, modelVersion: M.MODEL_VERSION, muestraHz: 10, duracion_s: 0,
      dispositivo: { userAgent: navigator.userAgent, pantalla: `${screen.width}x${screen.height}` },
      sensores: { cadencia: cad.nombreDispositivo || null, pulso: hr.nombreDispositivo || null, velocidad: vel.nombreDispositivo || null },
      perfilCamara: cam.calib ? M.clone(cam.calib) : null,
      escenarios: [a, b].filter(Boolean).map((e) => M.clone(e)),
      notas: 'Señales derivadas; sin imagen ni vídeo. t_ms = tiempo monotónico desde el inicio.',
      muestras: [], eventos: [],
    },
  };
  $('vivoConfig').hidden = true; $('vivoRun').hidden = false; $('lvBbox').hidden = !b; $('bPausa').textContent = 'Pausar';
  keepAwake(); beep(); say('Registro iniciado.');
  sesion.timer = setInterval(tick, 100);
};
function evento(t_ms, tipo, detalle) { sesion.g.eventos.push({ t_ms, tipo, ...detalle }); }
function tick() {
  const s = sesion; if (!s) return;
  const now = performance.now(), t_ms = Math.round(now - s.t0);
  const A = s.carreras[0], seg = A.terminada ? null : A.tramo;
  const x = leerEntradas(now, seg, t_ms / 1000);
  if (A.iSeg !== s.ultimoTramo) { s.ultimoTramo = A.iSeg; s.nivelManual = null; if (seg) { anunciarTramo(A); evento(t_ms, 'tramo', { tramo: seg.id }); } }
  const nivel = s.nivelManual ?? seg?.level ?? null;
  const m = { t_ms, rpm: x.rpm, rpmEstado: x.rpmEstado, vueltasSensor: x.vueltasSensor, nivel, postura: x.postura, posturaConfianza: x.posturaConfianza, giro: x.giro, giroValor: x.giroValor, hr: x.hr, hrEstado: x.hrEstado, kmhRueda: x.kmh, pausa: s.pausa };
  for (const [k, v] of [['rpmEstado', x.rpmEstado], ['postura', x.postura], ['nivel', nivel], ['pausa', s.pausa], ['hrEstado', x.hrEstado]]) {
    if (s.prev[k] !== v) { if (k in s.prev) evento(t_ms, 'cambio', { campo: k, de: s.prev[k], a: v }); s.prev[k] = v; }
  }
  s.g.muestras.push(m);
  for (const c of s.carreras) { c.agregar(m); c.avanzar(); }
  pintarSensores(x); pintarVivo(x);
  if (s.carreras.every((c) => c.terminada)) { say('Fin del escenario.'); finalizar(); }
}
function anunciarTramo(c) {
  const t = c.tramo; beep(); say(`Tramo ${t.id}. Pendiente ${t.grade_pct} por ciento.${t.standingAllowed ? ' De pie permitido.' : ''}`);
}
function pintarVivo(x) {
  const s = sesion, A = s.carreras[0], t = A.terminada ? null : A.tramo, sig = A.input.segments[A.iSeg + 1];
  const modo = s.pausa ? 'pausa' : x.rpmEstado !== 'valida' || x.rpm == null ? 'contingencia' : 'activa';
  const mEl = $('vivoModo'); mEl.className = 'modo ' + modo;
  mEl.textContent = modo === 'pausa' ? 'En pausa: reloj y física congelados' : modo === 'contingencia' ? `Sin señal de cadencia (${ESTADO_TXT[x.rpmEstado]}): la carrera está detenida hasta que vuelva la señal` : x.rpm === 0 ? 'Activa · sin pedaleo: el trineo sigue por inercia' : 'Activa';
  $('lvTramo').textContent = t ? `${A.iSeg + 1}/${A.input.segments.length} · ${t.id}` : 'Fin';
  $('lvPend').textContent = t ? `${t.grade_pct} %` : '—';
  $('lvPost').textContent = t ? (t.standingAllowed ? 'De pie permitido' : 'Sentada') : '—';
  $('lvSig').textContent = sig ? `${sig.id} · ${sig.grade_pct} %` : '—';
  const tr = A.st.t; $('lvT').textContent = mmss(tr); $('lvTp').textContent = `/ ${mmss(A.total)}`;
  $('lvRpm').textContent = x.rpm == null ? '—' : Math.round(x.rpm);
  $('lvV').textContent = fmt(A.st.v * 3.6, 1); $('lvX').textContent = fmt(A.st.x, 1);
  if (s.carreras[1]) $('lvXB').textContent = fmt(s.carreras[1].st.x, 1);
  const nivel = s.nivelManual ?? t?.level;
  document.querySelectorAll('[data-nivel]').forEach((b) => b.classList.toggle('on', +b.dataset.nivel === nivel));
}
document.querySelectorAll('[data-nivel]').forEach((b) => (b.onclick = () => { if (sesion) sesion.nivelManual = +b.dataset.nivel; }));
$('bPausa').onclick = () => { if (!sesion) return; sesion.pausa = !sesion.pausa; $('bPausa').textContent = sesion.pausa ? 'Reanudar' : 'Pausar'; say(sesion.pausa ? 'Pausa' : 'Seguimos'); };
$('bDescartar').onclick = () => { if (sesion && confirm('¿Descartar este registro sin guardarlo?')) cerrarSesion(); };
$('bFin').onclick = () => finalizar();
function cerrarSesion() {
  clearInterval(sesion?.timer); sesion = null; try { wake?.release(); } catch (e) {}
  $('vivoConfig').hidden = false; $('vivoRun').hidden = true;
}
async function finalizar() {
  const s = sesion; if (!s) return;
  clearInterval(s.timer);
  const ultima = s.g.muestras[s.g.muestras.length - 1];
  s.g.duracion_s = ultima ? ultima.t_ms / 1000 : 0;
  evento(ultima?.t_ms ?? 0, 'fin', {});
  const R = s.carreras.map((c) => ({ ...c.resultado({ fuente: 'en-vivo' }), grabacion: s.g.id }));
  cerrarSesion();
  try { await G.guardarGrabacion(s.g); } catch (e) { aviso('No se pudo guardar la grabación: ' + e.message + '. Expórtala desde Resultados antes de cerrar.', true); }
  // REPLAY-01: reproducir la grabación con el mismo escenario debe dar lo mismo
  const rep = M.simularGrabacion(s.g.escenarios[0], s.g);
  const igual = rep.ok && JSON.stringify(rep.resultado.summary) === JSON.stringify(R[0].summary) && JSON.stringify(rep.resultado.trace) === JSON.stringify(R[0].trace);
  ultimo = { resultados: R, comparacion: R[1] ? M.comparar(R[0], R[1]) : null, fuente: `En vivo${s.g.demo ? ' (simulador)' : ''} · grabación ${s.g.id}`,
    nota: igual ? 'Verificación de reproducción: la grabación guardada, reproducida con el mismo escenario, da exactamente el mismo resultado.' : 'Atención: la reproducción de la grabación no coincide con el resultado en vivo. Exporta la grabación y las trazas para revisarlo.' };
  renderResultados(); irA('resultados'); renderGrabaciones();
}

/* ================= Biblioteca de grabaciones ================= */
async function renderGrabaciones() {
  let gs = [];
  try { gs = await G.listarGrabaciones(); } catch (e) { $('listaGrab').innerHTML = '<p class="errlist">No se puede abrir el almacenamiento local.</p>'; return; }
  $('listaGrab').innerHTML = gs.length ? `<div class="tabla"><table><thead><tr><th>Fecha</th><th class="num">Duración</th><th>Escenario</th><th class="num">Muestras</th><th></th></tr></thead><tbody>${gs.map((g) => `<tr><td>${h(g.creada.slice(0, 16).replace('T', ' '))}${g.demo ? ' <small>(demo)</small>' : ''}</td><td class="num">${mmss(g.duracion_s || 0)}</td><td>${h((g.escenarios || []).map((e) => e.id).join(', '))}</td><td class="num">${g.n}</td><td><button class="mini" data-g="rep" data-id="${h(g.id)}">Reproducir / comparar</button> <button class="mini" data-g="exp" data-id="${h(g.id)}">Exportar</button> <button class="mini" data-g="del" data-id="${h(g.id)}">Eliminar</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="nota">Aún no hay grabaciones. Inicia un registro o importa una.</p>';
}
$('listaGrab').onclick = async (ev) => {
  const b = ev.target.closest('[data-g]'); if (!b) return;
  const id = b.dataset.id, g = await G.leerGrabacion(id);
  if (b.dataset.g === 'exp') return descargar(`grabacion-${id}.json`, JSON.stringify(g));
  if (b.dataset.g === 'del') { if (confirm('¿Eliminar esta grabación?')) { await G.borrarGrabacion(id); renderGrabaciones(); } return; }
  // reproducir: si el escenario original ya no existe, se restaura desde la grabación
  for (const e of g.escenarios || []) if (!buscar(e.id)) { escenarios.push(M.clone(e)); guardar(); renderLista(); }
  irA('comparar'); await renderComparar();
  $('selFuente').value = id;
  if (g.escenarios?.[0]) $('selA').value = g.escenarios[0].id;
  if (g.escenarios?.[1]) $('selB').value = g.escenarios[1].id;
  renderDifsPrevias();
  aviso('Grabación seleccionada como fuente. Elige A y B (pueden diferir en parámetros o equipo) y ejecuta la comparación.');
};
$('bImportGrab').onclick = () => $('fImportGrab').click();
$('fImportGrab').onchange = async (ev) => {
  const f = ev.target.files[0]; ev.target.value = ''; if (!f) return;
  try {
    const g = JSON.parse(await leerArchivo(f)), E = G.validarGrabacion(g);
    if (E.length) return aviso('Grabación inválida: ' + E.join(' '), true);
    if (await G.leerGrabacion(g.id)) g.id += '-imp-' + Math.random().toString(36).slice(2, 5);
    await G.guardarGrabacion(g); renderGrabaciones(); aviso('Grabación importada.');
  } catch (e) { aviso('No se pudo importar: ' + e.message, true); }
};

/* ================= Refresco de sensores fuera de sesión ================= */
setInterval(() => { if (!sesion) pintarSensores(leerEntradas(performance.now(), buscar($('selVivoA').value)?.segments[0], performance.now() / 1000)); }, 250);

/* ================= Inicio ================= */
await cargar();
renderLista(); renderEditor();
if (!navigator.bluetooth) document.querySelectorAll('[data-sensor]').forEach((b) => { b.disabled = true; b.title = 'Este navegador no tiene Web Bluetooth'; });
window.__lab = { M, escenarios: () => escenarios, ultimo: () => ultimo }; // para pruebas automatizadas
