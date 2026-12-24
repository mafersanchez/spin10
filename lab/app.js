// Chimera · Race Lab L0.2 — interfaz. La física vive en motor.js; aquí solo se configura, ejecuta y muestra.
import * as M from './motor.js';
import { SensorCadencia, SensorPulso, SensorVelocidad } from './sensores.js';
import { Camara } from './camara.js';
import * as G from './grabaciones.js';
import { grafico } from './graficos.js';
import { TERRENOS, terrenoDe, COLOR_OTRO } from './terrenos.js';
import * as PL from './plantillas.js';
import * as X from './experimentos.js';
import * as PF from './perfil.js';

const $ = (id) => document.getElementById(id);
const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (v, d = 3) => (v == null || !Number.isFinite(v) ? '—' : v.toLocaleString('es', { minimumFractionDigits: d, maximumFractionDigits: d }));
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const CLAVE = 'chimera.lab.escenarios.v1';
const PRESETS = Object.keys(M.CURVE_PRESETS);
const PARAM_AYUDA = {
  standingReferenceRpm: 'cadencia de referencia de pie', standingRefScope: 'dónde cuenta la referencia de pie', curveReference: 'B03: cadencia con que se leen las curvas de especie',
  levelN1: 'C02: factor de propulsión en N1', levelRamp_s: 'C04: transición entre niveles', techPenaltyBaja: 'D01: pérdida por postura incorrecta, dificultad baja',
  techPenaltyMedia: 'D01: dificultad media', techPenaltyAlta: 'D01: dificultad alta', techTolerance_s: 'D02: tolerancia al cambiar de postura',
  techHold_s: 'D02: retener la última postura si la cámara duda', techOnset_s: 'D02: tiempo hasta la pérdida máxima', techRecovery_s: 'D02: tiempo para recuperar el 100 %',
  agilityMitigation: 'E03 (hipótesis): parte de la pérdida que evita la agilidad',
  climbMaxRatio: 'variante: en subida, velocidad a la que se acerca con mucha intensidad, como fracción de tu velocidad cómoda en llano en N1 (0 = apagada)', climbRefLevel: 'nivel del llano de referencia', climbKnee: 'desde qué fracción de ese tope empieza a frenar', climbCapFullGrade_pct: 'pendiente desde la que rige el tope completo',
};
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

const guardar = () => localStorage.setItem(CLAVE, JSON.stringify(escenarios));
const buscar = (id) => escenarios.find((e) => e.id === id);
const actual = () => buscar(selId);
function idUnico(base) { let id = base, n = 2; while (buscar(id)) id = `${base}-${n++}`; return id; }

async function cargar() {
  const fx = await (await fetch('lab/fixtures/arcade-lab-0.1.json')).json();
  plantillas.set(PL.RECORRIDO.id, PL.RECORRIDO);
  for (const e of PL.PLANTILLAS_02) plantillas.set(e.id, e);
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
  if (tab === 'comparar') { renderComparar(); renderMatrizSel(); }
  if (tab === 'vivo') { llenarSelect($('selVivoA'), $('selVivoA').value || selId); llenarSelect($('selVivoB'), $('selVivoB').value, true); renderGrabaciones(); }
  if (tab === 'resultados' && ultimo) requestAnimationFrame(dibujarGraficos);
}
document.querySelectorAll('.tabs button').forEach((b) => (b.onclick = () => irA(b.dataset.tab)));

/* ================= Lista de escenarios ================= */
function renderLista() {
  const grupos = new Map();
  for (const e of escenarios) {
    const g0 = e.plantilla ? e.plantilla.split('-')[0] : 'Míos', g = /^F0\d$/.test(g0) ? 'F01' : g0;
    if (!grupos.has(g)) grupos.set(g, []);
    grupos.get(g).push(e);
  }
  const nombres = { RECORRIDO: 'Recorridos de prueba', TECNICO: 'L0.2 · Técnica', NIVELES: 'L0.2 · Niveles', F01: 'L0.2 · Modalidades', F02: 'L0.2 · Modalidades', F03: 'L0.2 · Modalidades', F04: 'L0.2 · Modalidades', PRUEBA: 'Prueba en la bici', T01: 'T01 · Terreno', T02: 'T02 · Escalada', T03: 'T03 · Pendientes', T04: 'T04 · Inercia', T05: 'T05 · Curvas' };
  $('listaEsc').innerHTML = [...grupos].map(([g, es]) => `<div class="grupo">${h(nombres[g] || g)}</div>` +
    es.map((e) => `<div class="item ${e.id === selId ? 'sel' : ''}" data-id="${h(e.id)}"><span>${h(e.id)}</span><small>${h(e.nombre || '')}</small></div>`).join('')).join('');
}
$('listaEsc').onclick = (ev) => { const it = ev.target.closest('.item'); if (!it) return; selId = it.dataset.id; renderLista(); renderEditor(); };

$('bNuevo').onclick = () => {
  const base = M.clone(plantillas.get('TECNICO-D03'));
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
function minTxt(e, s) {
  try {
    if (M.validarEscenario({ ...e, segments: [{ ...s, posture: 'seated' }] }, { permitirDePieNoPermitido: true }).some((x) => !x.ruta.startsWith('segments[0].id'))) return '';
    const ctx = { v02: M.es02(e) };
    const sent = M.rpmMinimaParaAvanzar(e.params, e.beasts, s, 'seated', ctx);
    if (sent === 0) return 'sin pedalear';
    const pie = (ctx.v02 ? M.dePiePermitido(s) : s.standingAllowed) ? M.rpmMinimaParaAvanzar(e.params, e.beasts, s, 'standing', ctx) : null;
    if (sent != null) return `${Math.ceil(sent)} rpm` + (pie != null && Math.ceil(pie) < Math.ceil(sent) ? ` · de pie ${Math.ceil(pie)}` : '');
    if (pie != null) return `<span class="neg">solo de pie, ${Math.ceil(pie)} rpm</span>`;
    return '<span class="neg">imposible</span>';
  } catch (er) { return ''; }
}

function renderEditor() {
  const e = actual();
  const ed = $('editor');
  if (!e) { ed.innerHTML = '<p class="nota">Elige o crea un escenario.</p>'; return; }
  const porD = M.esDistancia(e), v02 = M.es02(e);
  const POSTREQ = { free: 'Libre', seated: 'Sentada', standing: 'De pie' };
  let acum = 0;
  const seg = e.segments.map((s, i) => {
    const inicio = acum; acum += porD ? s.length_m || 0 : s.duration_s || 0;
    const sigNivel = e.segments[i + 1]?.level;
    const r = `segments[${i}]`, porV = s.turns != null, ter = terrenoDe(s);
    const largo = porD ? `<td>${num(r + '.length_m', s.length_m)}</td>` : `<td><select data-ruta="${r}.modo" data-t="modo"><option value="t" ${porV ? '' : 'selected'}>Tiempo</option><option value="v" ${porV ? 'selected' : ''}>Vueltas</option></select></td>
      <td>${num(r + '.duration_s', s.duration_s, porV ? 'disabled' : '')}</td>
      <td>${porV ? num(r + '.turns', s.turns) : `<span class="nota">${fmt(vueltasTramo(s), 2)}</span>`}</td>`;
    return `<tr data-fila="${r}">
      <td>${i + 1}</td>
      <td><input data-ruta="${r}.id" data-t="s" value="${h(s.id)}" size="8"></td>
      ${largo}
      <td><select data-ruta="${r}.terrain" data-t="terreno">${Object.entries(TERRENOS).map(([k, t]) => `<option value="${k}" ${ter === k ? 'selected' : ''}>${h(t.nombre)}</option>`).join('')}<option value="" ${ter ? '' : 'selected'}>Personalizado</option></select></td>
      <td><select data-ruta="${r}.turn" data-t="giro"><option value="">—</option>${M.CURVAS.map((c) => `<option ${s.turn === c ? 'selected' : ''}>${c}</option>`).join('')}</select></td>
      <td>${num(r + '.grade_pct', s.grade_pct)}</td>
      <td>${num(r + '.driveFactor', s.driveFactor)}</td>
      <td>${num(r + '.rolling_mps2', s.rolling_mps2)}</td>
      <td>${num(r + '.rpm', s.rpm)}</td>
      <td>${num(r + '.referenceRpm', s.referenceRpm)}</td>
      <td><select data-ruta="${r}.level" data-t="i">${[1, 2, 3, 4].map((n) => `<option ${s.level === n ? 'selected' : ''}>${n}</option>`).join('')}</select></td>
      ${v02 ? `<td class="nota">${porD ? fmt(inicio, 0) + ' m' : mmss(inicio)}</td><td class="nota">${sigNivel ? (sigNivel === s.level ? '=' : 'N' + sigNivel) : 'meta'}</td>
      <td><select data-ruta="${r}.requiredPosture" data-t="postreq">${Object.entries(POSTREQ).map(([k, n]) => `<option value="${k}" ${(s.requiredPosture || 'free') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></td>
      <td><select data-ruta="${r}.difficulty" data-t="s">${M.DIFICULTADES.map((d) => `<option ${(s.difficulty || 'regular') === d ? 'selected' : ''}>${d}</option>`).join('')}</select></td>
      <td><select data-ruta="${r}.obstacle" data-t="s">${M.OBSTACULOS.map((o) => `<option ${(s.obstacle || 'recta') === o ? 'selected' : ''}>${o}</option>`).join('')}</select></td>` : ''}
      <td><select data-ruta="${r}.posture" data-t="s"><option value="seated" ${s.posture === 'seated' ? 'selected' : ''}>Sentada</option><option value="standing" ${s.posture === 'standing' ? 'selected' : ''}>De pie</option></select></td>
      ${v02 ? '' : `<td><input type="checkbox" data-ruta="${r}.standingAllowed" data-t="b" ${s.standingAllowed ? 'checked' : ''}></td>`}
      <td class="nota">${minTxt(e, s)}</td>
      <td><button class="mini" data-acc="subir" data-i="${i}" title="Subir">↑</button> <button class="mini" data-acc="bajar" data-i="${i}" title="Bajar">↓</button> <button class="mini" data-acc="quitarTramo" data-i="${i}" title="Quitar">✕</button></td>
    </tr><tr class="errfila" data-err="${r}"><td colspan="22"></td></tr>`;
  }).join('');
  const total = e.segments.reduce((a, s) => a + (s.duration_s || 0), 0), vt = e.segments.reduce((a, s) => a + (vueltasTramo(s) || 0), 0);
  const plan = porD ? M.simular(e, { traza: false }) : null;
  const resumenTramos = porD ? `${e.segments.length} tramos · ${fmt(M.longitudTotal(e), 0)} m${plan?.ok ? ` · a la cadencia de cada tramo tomaría ${mmss(plan.resultado.summary.time_s)}` : ''}. Terminas al llegar a la meta: el tiempo depende de tu pedaleo.` : `${e.segments.length} tramos · ${fmt(total, 1)} s (${mmss(total)}) · ${fmt(vt, 2)} vueltas sintéticas.`;
  const bes = e.beasts.map((b, i) => {
    const r = `beasts[${i}]`, txt = crudoCurvas.get(`${e.id}|${r}`) ?? (Array.isArray(b.curve) ? curvaTxt(b.curve) : '');
    return `<tr data-fila="${r}">
      <td><input data-ruta="${r}.id" data-t="s" value="${h(b.id)}" size="5"></td>
      <td><select data-ruta="${r}.preset" data-t="preset">${[...PRESETS, 'personalizada'].map((p) => `<option ${(b.preset || 'personalizada') === p ? 'selected' : ''}>${p}</option>`).join('')}</select></td>
      <td>${num(r + '.speed', b.speed)}</td><td>${num(r + '.traction', b.traction)}</td>${v02 ? `<td>${num(r + '.agility', b.agility, 'placeholder="0,5"')}</td>` : ''}
      <td><input data-ruta="${r}.curve" data-t="curva" value="${h(txt)}" size="34" title="Puntos x:y separados por espacios. x de 0 a 1 creciente; y de 0 a 1; empieza en 0:0 y termina en x=1."></td>
      <td>${curvaSVG(b.curve)}</td>
      <td><button class="mini" data-acc="quitarBestia" data-i="${i}" title="Quitar">✕</button></td>
    </tr><tr class="errfila" data-err="${r}"><td colspan="7"></td></tr>`;
  }).join('');
  const DEF = M.paramsPorDefecto(e);
  const par = Object.entries(M.reglasParams(e)).map(([k, r]) => {
    const rango = r.opciones ? r.opciones.join(' / ') : [r.min !== undefined ? `≥ ${r.min}` : '', r.gt !== undefined ? `> ${r.gt}` : '', r.max !== undefined ? `≤ ${r.max}` : ''].filter(Boolean).join(', ');
    const campo = r.opciones ? `<select data-ruta="params.${k}" data-t="s">${r.opciones.map((o) => `<option ${e.params[k] === o ? 'selected' : ''}>${o}</option>`).join('')}</select>` : num('params.' + k, e.params[k]);
    return `<tr class="${e.params[k] !== DEF[k] ? 'cambio' : ''} ${k in M.PARAM_RULES_02 ? 'v02' : ''}"><td><code>${k}</code>${PARAM_AYUDA[k] ? `<br><small class="nota">${PARAM_AYUDA[k]}</small>` : ''}${M.PARAMS_OPCIONALES.includes(k) && !v02 ? '<br><small class="nota">vacío = usar la referencia del tramo</small>' : ''}</td><td>${campo}</td><td class="num">${DEF[k]}</td><td>${h(r.unidad)}</td><td>${rango}</td><td><button class="mini" data-acc="resetParam" data-k="${k}">Por defecto</button></td></tr>`;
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
      <label>Meta<select data-ruta="meta" data-t="meta"><option value="tiempo" ${porD ? '' : 'selected'}>Tiempo (tramos en segundos)</option><option value="distancia" ${porD ? 'selected' : ''}>Distancia (tramos en metros)</option></select></label>
      <label>Nombre<input class="ancho" data-ruta="nombre" data-t="s" value="${h(e.nombre || '')}"></label>
      <label>Velocidad inicial (m/s) ${num('initialSpeed_mps', e.initialSpeed_mps ?? 0)}<span class="nota">= ${fmt((e.initialSpeed_mps ?? 0) * 3.6, 1)} km/h</span></label>
      <label>Versión del modelo<input value="${h(e.modelVersion)}" disabled></label>
      ${v02 ? '' : '<button class="mini" data-acc="a02" title="Crea una copia en arcade-lab-0.2 con niveles y técnica en control: da el mismo resultado hasta que cambies algo">Copiar a modelo 0.2</button>'}
    </div>
    <h3>Tramos</h3>
    <div class="tabla"><table><thead><tr><th>#</th><th>Id</th>${porD ? '<th>Largo (m)</th>' : '<th>Medir por</th><th>Duración (s)</th><th>Vueltas</th>'}<th>Terreno</th><th>Curva</th><th>Pendiente (%)</th><th title="driveFactor: fracción de la propulsión que la superficie deja aprovechar">Agarre superficie (0–1)</th><th>Rodadura (m/s²)</th><th>Cadencia (rpm)</th><th>Referencia (rpm)</th><th>Nivel</th>${v02 ? `<th>Inicio</th><th>Sig. nivel</th><th>Postura requerida</th><th>Dificultad técnica</th><th>Obstáculo</th><th title="Postura de la jugadora en la simulación sintética">Postura (sintética)</th>` : '<th>Postura</th><th>De pie permitido</th>'}<th title="Cadencia con la que el trineo puede arrancar desde parado en este tramo, con este equipo">Mín. para avanzar</th><th></th></tr></thead><tbody>${seg}</tbody></table></div>
    <p class="resumen">${resumenTramos} ${v02 ? 'El nivel requerido participa en la propulsión según levelN1–N4 (todos 1 = control). La postura requerida activa la efectividad técnica según la dificultad; libre = sin requisito.' : 'El nivel se registra: no cambia la fuerza en arcade-lab-0.1.'} La referencia y la cadencia mínima no son prescripciones de entrenamiento.</p>
    <div class="botones"><button data-acc="agregarTramo">Agregar tramo</button></div>
    <h3>Equipo · ${e.beasts.length} bestias (4–6, sin coordinación)</h3>
    <div class="tabla"><table><thead><tr><th>Id</th><th>Curva preset</th><th>Velocidad (0–1)</th><th>Tracción (0–1)</th>${v02 ? '<th title="Solo cuenta con la hipótesis E03 (agilityMitigation > 0). Vacío = 0,5">Agilidad (0–1)</th>' : ''}<th>Curva de respuesta (r:respuesta)</th><th></th><th></th></tr></thead><tbody>${bes}</tbody></table></div>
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
  if (t === 'n' && el.value === '' && M.PARAMS_OPCIONALES.includes(path[1])) delete e.params[path[1]];
  else if (t === 'n') set(e, path, parseNum(el.value));
  else if (t === 'i') set(e, path, parseInt(el.value, 10));
  else if (t === 'b') set(e, path, el.checked);
  else if (t === 's') {
    if (ruta === 'id') { const viejo = e.id; e.id = el.value.trim(); for (const k of [...crudoCurvas.keys()]) if (k.startsWith(viejo + '|')) { crudoCurvas.set(e.id + k.slice(viejo.length), crudoCurvas.get(k)); crudoCurvas.delete(k); } selId = e.id; renderLista(); }
    else { set(e, path, el.value); if (ruta === 'nombre') { renderLista(); $('editor').querySelector('h2').textContent = el.value || e.id; } }
  } else if (t === 'meta') {
    if (el.value === 'distancia') {
      const r = M.simular({ ...e, meta: 'tiempo' }, { traza: false });
      e.segments.forEach((s, i) => { s.length_m = Math.max(10, Math.round(r.ok ? r.resultado.segments[i].distance_m : (s.duration_s || 60) * 4)); });
      e.meta = 'distancia';
    } else { delete e.meta; e.segments.forEach((s) => { if (!(s.duration_s > 0)) s.duration_s = 60; }); }
    full = true;
  } else if (t === 'terreno') {
    const s = get(e, path.slice(0, -1));
    if (el.value) { s.terrain = el.value; s.driveFactor = TERRENOS[el.value].driveFactor; s.rolling_mps2 = TERRENOS[el.value].rolling_mps2; } else delete s.terrain;
    full = true;
  } else if (t === 'postreq') {
    const s = get(e, path.slice(0, -1));
    s.requiredPosture = el.value; s.standingAllowed = el.value !== 'seated';
    if (el.value !== 'free') s.posture = el.value;
    full = true;
  } else if (t === 'giro') {
    const s = get(e, path.slice(0, -1));
    if (el.value) s.turn = el.value; else delete s.turn;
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
  if (ruta.startsWith('params.') || ruta === 'initialSpeed_mps' || /\.(level|difficulty|agility)$/.test(ruta)) full = true;
  if (/^beasts\[\d+\]\.agility$/.test(ruta) && el.value === '') delete get(e, path.slice(0, -1)).agility;
  const mt = ruta.match(/^segments\[(\d+)\]\.(driveFactor|rolling_mps2)$/);
  if (mt) { const s = e.segments[+mt[1]]; delete s.terrain; const k = terrenoDe(s); if (k) s.terrain = k; full = true; }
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
    case 'resetParam': e.params[b.dataset.k] = M.paramsPorDefecto(e)[b.dataset.k]; break;
    case 'resetParams': e.params = { ...M.paramsPorDefecto(e) }; break;
    case 'a02': { const c = PL.a02Neutro(e); c.id = idUnico(e.id + '-02'); c.nombre = (e.nombre || e.id) + ' (0.2)'; delete c.plantilla; escenarios.splice(escenarios.indexOf(e) + 1, 0, c); selId = c.id; break; }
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
  ultimo = { resultados: [ra.resultado, rb.resultado], comparacion: M.comparar(ra.resultado, rb.resultado), fuente: etiqueta, muestrasInfo: fuente === 'sintetica' ? null : infoGrab(await G.leerGrabacion(fuente), ra.resultado) };
  renderResultados(); irA('resultados');
};

/* ================= Matriz de configuraciones (A04, B01, B03, C02, D01, D02) ================= */
const infoGrab = (g, r) => { const n = g.muestras.length, d = n ? g.muestras[n - 1].t_ms / 1000 : 0; return `Grabación: ${n} muestras en ${mmss(d)} (${fmt(n > 1 ? (n - 1) / d : 0, 1)} por segundo efectivas; nominal ${g.muestraHz || 10}). La física avanza en pasos de ${r.input.params.dt_s} s sobre el reloj de pared y usa la última muestra disponible: ${fmt(r.summary.wall_s ?? d, 1)} s de reloj, ${fmt(r.summary.activa_s ?? 0, 1)} s activos, ${fmt(r.summary.pausa_s ?? 0, 1)} s en pausa, ${fmt(r.summary.contingencia_s ?? 0, 1)} s sin señal.`; };
async function renderMatrizSel() {
  const b = $('selMatBase').value || selId;
  llenarSelect($('selMatBase'), b);
  const f = $('selMatFuente').value;
  const grabs = await G.listarGrabaciones().catch(() => []);
  $('selMatFuente').innerHTML = '<option value="sintetica">Sintética</option>' + grabs.map((g) => `<option value="${h(g.id)}">Grabación ${h(g.creada.slice(0, 16).replace('T', ' '))} · ${mmss(g.duracion_s || 0)}${g.demo ? ' · demo' : ''}</option>`).join('');
  if ([...$('selMatFuente').options].some((o) => o.value === f)) $('selMatFuente').value = f;
  if (!$('selMatVar').options.length) $('selMatVar').innerHTML = Object.entries(PL.VARIANTES).map(([k, v]) => `<option value="${k}">${h(v.nombre)}</option>`).join('');
}
$('bMatriz').onclick = async () => {
  const base = buscar($('selMatBase').value), fuente = $('selMatFuente').value, set = PL.VARIANTES[$('selMatVar').value];
  if (!base) return aviso('Elige el escenario base.', true);
  const E = erroresUI(base); if (E.length) return aviso(`${base.id} tiene errores: ${E.map((x) => x.ruta + ' ' + x.mensaje).join('; ')}`, true);
  const g = fuente === 'sintetica' ? null : await G.leerGrabacion(fuente);
  if (fuente !== 'sintetica' && !g) return aviso('No se encontró la grabación.', true);
  const escs = set.configs.map((c) => PL.aplicarConfig(base, c));
  const R = escs.map((e) => (g ? M.simularGrabacion(e, g, { traza: false }) : M.simular(e, { traza: false })));
  const malo = R.find((r) => !r.ok); if (malo) return aviso('No se pudo ejecutar: ' + malo.errores.map((x) => x.ruta + ' ' + x.mensaje).join('; '), true);
  const res = R.map((r) => r.resultado), ref = res[0], porD = M.esDistancia(base);
  const medida = (r) => (porD ? r.summary.time_s : r.summary.distance_m);
  const camb = (e) => Object.entries(e.params).filter(([k, v]) => v !== escs[0].params[k]).map(([k, v]) => `${k} ${escs[0].params[k]} → ${v}`).join(', ') || 'referencia';
  const filas = res.map((r, i) => `<tr><td>${h(set.configs[i].nombre)}<br><small class="nota">${h(camb(escs[i]))}</small></td><td class="num">${fmt(medida(r), 1)}</td><td class="num">${i ? `${medida(r) - medida(ref) >= 0 ? '+' : ''}${fmt(medida(r) - medida(ref), 1)}` : '—'}</td><td class="num">${fmt(r.summary.meanSpeed_mps * 3.6, 1)}</td>${r.summary.tech ? `<td class="num">${r.summary.tech.correctPct == null ? '—' : fmt(r.summary.tech.correctPct, 0) + ' %'}</td><td class="num">${fmt(r.summary.tech.meanLoss * 100, 1)} %</td>` : '<td>—</td><td>—</td>'}</tr>`).join('');
  const ids = base.segments.map((x) => x.id);
  const porTramo = `<h3>Por tramo · recorrido completo (${porD ? 'segundos' : 'metros'})</h3><div class="tabla"><table><thead><tr><th>Tramo</th>${set.configs.map((c) => `<th class="num">${h(c.nombre)}</th>`).join('')}</tr></thead><tbody>${ids.map((id) => `<tr><td>${h(id)}</td>${res.map((r) => { const sg = r.segments.find((x) => x.id === id); return `<td class="num">${sg ? fmt(porD ? sg.time_s : sg.distance_m, 1) : '—'}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
  let causal = '';
  if (g && porD) {
    const C = escs.slice(1).map((e) => X.compararPorTramo(escs[0], e, g));
    causal = `<h3>Por tramo · efecto aislado (misma entrada y misma velocidad inicial; Δ segundos frente a ${h(set.configs[0].nombre)})</h3><div class="tabla"><table><thead><tr><th>Tramo</th><th class="num">${h(set.configs[0].nombre)} (s)</th>${set.configs.slice(1).map((c) => `<th class="num">Δ ${h(c.nombre)}</th>`).join('')}</tr></thead><tbody>${C[0]?.tramos.map((t, j) => `<tr><td>${h(t.id)}</td><td class="num">${fmt(t.a?.time_s, 1)}</td>${C.map((c) => { const x = c.tramos[j]; return `<td class="num">${x?.comparable ? `${x.deltaTime_s >= 0 ? '+' : ''}${fmt(x.deltaTime_s, 1)}` : '—'}</td>`; }).join('')}</tr>`).join('') ?? ''}</tbody></table></div>`;
  }
  $('matriz').innerHTML = `<p class="resumen">Fuente: ${g ? h(`grabación ${g.id}`) : 'sintética'} · base ${h(base.id)}${base.modelVersion !== M.MODEL_VERSION ? ' (convertida a 0.2 sin cambiar resultados; solo cambian los parámetros de cada fila)' : ''}.${g ? ' ' + h(infoGrab(g, ref)) : ''}</p>
    <div class="tabla"><table><thead><tr><th>Configuración</th><th class="num">${porD ? 'Tiempo (s)' : 'Distancia (m)'}</th><th class="num">Δ vs primera</th><th class="num">V media (km/h)</th><th class="num">Postura correcta</th><th class="num">Pérdida técnica</th></tr></thead><tbody>${filas}</tbody></table></div>
    ${porTramo}${causal}
    <div class="botones"><button id="bMatJSON">Exportar matriz JSON</button></div>`;
  $('bMatJSON').onclick = () => descargar(`matriz-${base.id}-${$('selMatVar').value}-${sello()}.json`, JSON.stringify(M.redondear6({ format: 'chimera-racelab-matriz-v1', fuente: g ? g.id : 'sintetica', base: base.id, variantes: set, resultados: res.map(({ trace, ...r }) => r) }), null, 1));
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
  const vivo = A.fuente !== 'sintetica' ? R.map((r, i) => `<p class="resumen"><b style="color:var(--${i ? 'B' : 'A'})">${h(r.input.id)}</b>: ${r.summary.completed ? 'carrera completa' : `<b>incompleta</b> (${r.summary.plannedDistance_m ? `${fmt(r.summary.distance_m, 0)} de ${fmt(r.summary.plannedDistance_m, 0)} m` : `${fmt(r.summary.time_s, 1)} de ${fmt(r.summary.plannedTime_s, 1)} s`})`} · activa ${fmt(r.summary.activa_s, 1)} s · pausa ${fmt(r.summary.pausa_s, 1)} s · sin señal ${fmt(r.summary.contingencia_s, 1)} s${r.segments.some((s) => s.standingNotAllowed_s) ? ` · de pie en tramo no permitido ${fmt(r.segments.reduce((a, s) => a + (s.standingNotAllowed_s || 0), 0), 1)} s (sin bono)` : ''}</p>`).join('') : '';
  const tec = R.filter((r) => r.summary.tech).map((r, i) => {
    const t = r.summary.tech;
    const obst = Object.entries(t.porObstaculo).map(([k, o]) => `${h(k)} ${fmt(o.correctPct, 0)} %`).join(' · ');
    return `<h3 style="color:var(--${i ? 'B' : 'A'})">Desempeño técnico · ${h(r.input.id)}</h3><div class="kpis">
      <div class="kpi"><small>Postura correcta</small><b>${fmt(t.correctPct, 0)} %</b><div class="d">de ${fmt(t.requiredTime_s, 0)} s con postura requerida</div></div>
      <div class="kpi"><small>Transiciones a tiempo</small><b>${t.transitionsOk} / ${t.transitions}</b><div class="d">reacción media ${t.meanReaction_s == null ? '—' : fmt(t.meanReaction_s, 1) + ' s'}</div></div>
      <div class="kpi"><small>Fuera de postura</small><b>${fmt(t.wrong_s, 1)} s</b><div class="d">indeterminada ${fmt(t.indeterminate_s, 1)} s</div></div>
      <div class="kpi"><small>Pérdida técnica media</small><b>${fmt(t.meanLoss * 100, 1)} %</b><div class="d">afectó ${fmt(t.affectedTime_s, 1)} s y ${fmt(t.affectedDistance_m, 0)} m</div></div>
    </div>${obst ? `<p class="resumen">Cumplimiento por obstáculo: ${obst}</p>` : ''}`;
  }).join('');
  const cortes = R.filter((r) => r.contingencias?.length).map((r) => `<p class="resumen"><b>${h(r.input.id)}</b> · pérdidas de señal de cadencia: ${r.contingencias.map((c) => `${fmt(c.duracion_s, 1)} s a los ${mmss(c.wall_s)} (${h(c.estado || '')}, a ${fmt(c.v_mps * 3.6, 1)} km/h)`).join(' · ')}</p>`).join('');
  const muestrasInfo = ultimo.muestrasInfo ? `<p class="resumen">${h(ultimo.muestrasInfo)}</p>` : '';
  const tablaTramos = (r, i) => `<h3 style="color:var(--${i ? 'B' : 'A'})">Por tramo · ${h(r.input.id)}</h3><div class="tabla"><table><thead><tr><th>Tramo</th><th class="num">Tiempo (s)</th><th class="num">Distancia (m)</th><th class="num">V inicio (m/s)</th><th class="num">V final (m/s)</th><th class="num">V media (m/s)</th><th class="num">Vueltas</th><th class="num">Propulsión (m/s²)</th><th class="num" title="Bono de escalada por estar de pie">Bono escalada</th>${r.summary.tech ? '<th class="num">Factor nivel</th><th class="num">Efectividad técnica</th><th>Postura requerida</th><th class="num">Correcta</th>' : ''}<th class="num">Pendiente (%)</th><th class="num">Término pendiente (m/s²)</th><th class="num">rpm</th>${C ? '<th class="num">Δ distancia B−A</th>' : ''}</tr></thead><tbody>${r.segments.map((s) => {
    const ct = C?.tramos.find((t) => t.id === s.id);
    const dd = ct?.comparable ? ct.campos.find((x) => x.campo === 'distance_m') : null;
    return `<tr><td>${h(s.id)}${s.incompleto ? ' (incompleto)' : ''}</td><td class="num">${fmt(s.time_s)}</td><td class="num">${fmt(s.distance_m)}</td><td class="num">${fmt(s.startSpeed_mps)}</td><td class="num">${fmt(s.endSpeed_mps)}</td><td class="num">${fmt(s.meanSpeed_mps)}</td><td class="num">${fmt(s.revolutions)}</td><td class="num">${fmt(s.propulsion_mps2, 4)}</td><td class="num">${fmt(s.postureMultiplier, 4)}</td>${r.summary.tech ? `<td class="num">${fmt(s.levelFactor, 3)}</td><td class="num">${fmt(s.techEffectiveness, 3)}</td><td>${h({ free: 'libre', seated: 'sentada', standing: 'de pie' }[s.requiredPosture] || '')}${s.difficulty && s.requiredPosture !== 'free' ? ` · ${h(s.difficulty)}` : ''}</td><td class="num">${s.tech?.correctPct == null ? '—' : fmt(s.tech.correctPct, 0) + ' %'}</td>` : ''}<td class="num">${fmt(s.grade_pct, 1)}</td><td class="num">${fmt(r.input.params.gradeCoef_mps2_per_pct * s.grade_pct, 3)}</td><td class="num">${fmt(s.rpm, 1)}</td>${C ? `<td class="num">${dd ? (dd.delta >= 0 ? '+' : '') + fmt(dd.delta) : ct ? '<span class="neg">no comparable</span>' : '—'}</td>` : ''}</tr>`;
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
    ${vivo}${muestrasInfo}${cortes}
    <div class="kpis">${kpi}</div>
    ${tec}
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
const GIRO_TXT = { izquierda: '← Izquierda', derecha: 'Derecha →', neutro: 'Neutro', indeterminado: '—', 'no-aplica': 'De pie: no se mide' };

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
      postura: seg?.posture || 'seated', posturaConfianza: 1, giro: seg?.turn || 'neutro', giroValor: seg?.turn === 'izquierda' ? -0.6 : seg?.turn === 'derecha' ? 0.6 : 0 };
  }
  const rpm = cad.rpm(now);
  const eCad = !cad.dispositivo ? 'ausente' : cad.estado === 'valida' && rpm == null ? 'obsoleta' : cad.estado === 'conectando' ? 'desconectada' : cad.estado;
  const l = cam.encendida ? cam.lectura(now) : { postura: 'indeterminate', posturaConfianza: null, giro: 'indeterminado', giroValor: null };
  return {
    rpm: rpm == null ? null : Math.round(rpm * 100) / 100, rpmEstado: eCad, vueltasSensor: cad.dispositivo ? cad.vueltas : null,
    hr: hr.lpm(), hrEstado: !hr.dispositivo ? 'ausente' : hr.estado, kmh: vel.kmh(now) == null ? null : Math.round(vel.kmh(now) * 10) / 10, velEstado: !vel.dispositivo ? 'ausente' : vel.estado,
    postura: l.postura, posturaConfianza: l.posturaConfianza == null ? null : Math.round(l.posturaConfianza * 100) / 100, // el giro solo se mide sentada: de pie la conducción es automática y el balanceo de la cabeza no es giro
    giro: l.postura === 'standing' ? 'no-aplica' : l.giro, giroValor: l.postura === 'standing' || l.giroValor == null ? null : Math.round(l.giroValor * 1000) / 1000,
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
    t0, carreras, pausa: false, ultimoTramo: -1, prev: {}, avisado: -1, anticipa: Math.max(0, +$('numAnticipa').value || 0), pausaHasta: 0,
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
  sesion.perfil = construirPerfil(carreras[0].input);
  $('tab-vivo').classList.add('corriendo'); $('carrera').hidden = false; $('lvBbox').hidden = !b; $('bPausa').textContent = 'Pausar';
  window.scrollTo(0, 0);
  keepAwake(); beep(); say('Registro iniciado.');
  sesion.timer = setInterval(tick, 100);
};
function evento(t_ms, tipo, detalle) { sesion.g.eventos.push({ t_ms, tipo, ...detalle }); }
function tick() {
  const s = sesion; if (!s) return;
  const now = performance.now(), t_ms = Math.round(now - s.t0);
  const A = s.carreras[0], seg = A.terminada ? null : A.tramo;
  const x = leerEntradas(now, seg, t_ms / 1000);
  if (s.pausaHasta && now >= s.pausaHasta) { s.pausaHasta = 0; s.pausa = false; $('bPausa').textContent = 'Pausar'; say('Seguimos'); evento(t_ms, 'prueba', { prueba: 'A03', fase: 'fin-pausa' }); }
  if (A.iSeg !== s.ultimoTramo) { s.ultimoTramo = A.iSeg; if (seg) { anunciarTramo(A, s.avisado === A.iSeg); evento(t_ms, 'tramo', { tramo: seg.id }); } }
  // C01/D02: aviso anticipado del próximo cambio de nivel o de postura requerida
  const sig = A.terminada ? null : A.input.segments[A.iSeg + 1];
  if (sig && s.avisado < A.iSeg + 1 && s.anticipa > 0 && !s.pausa) {
    const tSig = segundosHastaSiguiente(A);
    if (tSig != null && tSig <= s.anticipa) { s.avisado = A.iSeg + 1; const txt = textoCambio(A, A.iSeg + 1); if (txt) { beep(990, 90); say(`En ${Math.max(1, Math.round(tSig))} segundos: ${txt}`); evento(t_ms, 'aviso', { tramo: sig.id, en_s: Math.round(tSig * 10) / 10, texto: txt }); } }
  }
  const nivel = seg?.level ?? null;
  const m = { t_ms, rpm: x.rpm, rpmEstado: x.rpmEstado, vueltasSensor: x.vueltasSensor, nivel, postura: x.postura, posturaConfianza: x.posturaConfianza, giro: x.giro, giroValor: x.giroValor, hr: x.hr, hrEstado: x.hrEstado, kmhRueda: x.kmh, pausa: s.pausa };
  for (const [k, v] of [['rpmEstado', x.rpmEstado], ['postura', x.postura], ['nivel', nivel], ['pausa', s.pausa], ['hrEstado', x.hrEstado]]) {
    if (s.prev[k] !== v) { if (k in s.prev) evento(t_ms, 'cambio', { campo: k, de: s.prev[k], a: v }); s.prev[k] = v; }
  }
  s.g.muestras.push(m);
  for (const c of s.carreras) { c.agregar(m); c.avanzar(); }
  pintarSensores(x); pintarVivo(x);
  if (s.carreras.every((c) => c.terminada)) { say('Fin del escenario.'); finalizar(); }
}
/* ---- Vista de carrera ---- */
const nombreTerreno = (seg) => { const k = terrenoDe(seg); return k ? TERRENOS[k].nombre : 'Terreno personalizado'; };
const colorTerreno = (seg) => { const k = terrenoDe(seg); return k ? TERRENOS[k].color : COLOR_OTRO; };
const relieve = (g) => (g > 0 ? `Subida ${g} %` : g < 0 ? `Bajada ${-g} %` : 'Llano');
function construirPerfil(esc) {
  const porD = M.esDistancia(esc);
  let ancho = esc.segments.map((s) => s.length_m);
  if (!porD) { // por tiempo: el relieve usa la distancia que daría la cadencia de cada tramo
    const r = M.simular({ ...esc, segments: esc.segments.map((s) => ({ ...s, posture: s.standingAllowed ? s.posture : 'seated' })) }, { traza: false });
    ancho = esc.segments.map((s, i) => (r.ok ? r.resultado.segments[i].distance_m : s.duration_s * 4));
  }
  let x = 0, y = 0;
  const tramos = esc.segments.map((seg, i) => {
    const w = porD ? seg.length_m : seg.duration_s, dy = (ancho[i] * seg.grade_pct) / 100;
    const t = { seg, x0: x, x1: x + w, y0: y, y1: y + dy };
    x += w; y += dy; return t;
  });
  return { porD, tramos, total: x };
}
function dibujarPerfil(pos) {
  const c = $('cPerfil'), p = sesion?.perfil; if (!c || !p || !c.clientWidth) return;
  const dpr = window.devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight;
  if (c.width !== W * dpr) { c.width = W * dpr; c.height = H * dpr; }
  const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const ys = p.tramos.flatMap((t) => [t.y0, t.y1]), y0 = Math.min(...ys), y1 = Math.max(...ys), rango = Math.max(1, y1 - y0);
  const ML = 8, MR = 8, MT = 30, MB = 22, base = H - MB;
  const X = (v) => ML + (v / p.total) * (W - ML - MR), Y = (v) => MT + 10 + (1 - (v - y0) / rango) * (base - MT - 30);
  for (const t of p.tramos) {
    g.fillStyle = colorTerreno(t.seg);
    g.beginPath(); g.moveTo(X(t.x0), base); g.lineTo(X(t.x0), Y(t.y0)); g.lineTo(X(t.x1), Y(t.y1)); g.lineTo(X(t.x1), base); g.closePath(); g.fill();
    g.strokeStyle = '#ffffffaa'; g.beginPath(); g.moveTo(X(t.x1), base); g.lineTo(X(t.x1), Y(t.y1)); g.stroke();
    const mid = (X(t.x0) + X(t.x1)) / 2, w = X(t.x1) - X(t.x0);
    g.fillStyle = '#24372d'; g.font = '11px system-ui,sans-serif'; g.textAlign = 'center';
    if (w > 54) g.fillText(nombreTerreno(t.seg).split(' ')[0], mid, base + 14);
    if (t.seg.turn) { g.font = 'bold 18px system-ui,sans-serif'; g.fillStyle = '#5E9D9C'; g.fillText(t.seg.turn === 'izquierda' ? '↰' : '↱', mid, MT - 8); }
  }
  g.strokeStyle = '#24372d'; g.lineWidth = 2.5; g.beginPath();
  p.tramos.forEach((t, i) => { if (!i) g.moveTo(X(t.x0), Y(t.y0)); g.lineTo(X(t.x1), Y(t.y1)); }); g.stroke();
  // lo que falta, más claro
  const px = X(Math.min(pos, p.total));
  g.fillStyle = '#ffffff73'; g.fillRect(px, 0, W - MR - px, base);
  // marcador
  const t = p.tramos.find((t) => pos <= t.x1) || p.tramos[p.tramos.length - 1];
  const fr = t.x1 > t.x0 ? (Math.min(pos, t.x1) - t.x0) / (t.x1 - t.x0) : 0, py = Y(t.y0 + fr * (t.y1 - t.y0));
  g.strokeStyle = '#C08B4E'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, base); g.lineTo(px, py); g.stroke();
  g.fillStyle = '#C08B4E'; g.beginPath(); g.arc(px, py, 9, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.stroke();
  g.textAlign = 'left';
}
function vEstable(P, beasts, seg, rpm, postura, ctx = {}) {
  const f = M.factores(P, beasts, seg, rpm, postura, ctx);
  const net = f.prop - seg.rolling_mps2 - P.gradeCoef_mps2_per_pct * seg.grade_pct;
  if (!(P.drag_per_m > 0)) return null;
  return net > 0 ? Math.min(P.maxSpeed_mps, Math.sqrt(net / P.drag_per_m)) : 0;
}
function pideNivel(c, i) {
  const t = c.input.segments[i], prev = c.input.segments[i - 1];
  const verbo = !prev || prev.level === t.level ? 'Nivel' : t.level > prev.level ? 'Sube a nivel' : 'Baja a nivel';
  if (c.v02) { const req = t.requiredPosture || 'free'; return { verbo, txt: `${verbo} ${t.level} · ${req === 'free' ? 'postura libre' : REQ_TXT[req]}${req !== 'free' && t.difficulty && t.difficulty !== 'regular' ? ` (técnica ${t.difficulty})` : ''}${t.obstacle && t.obstacle !== 'recta' ? ` · ${t.obstacle}` : ''}` }; }
  return { verbo, txt: `${verbo} ${t.level}${t.standingAllowed ? ' · de pie permitido' : ' · sentada'}` };
}
const REQ_TXT = { free: 'postura libre', seated: 'sentada', standing: 'de pie' };
/** Segundos estimados hasta el siguiente tramo (por distancia: con la velocidad actual). */
function segundosHastaSiguiente(c) {
  const f = c.faltaTramo;
  if (!c.porDistancia) return f;
  return c.st.v > 0.3 ? f / c.st.v : null;
}
/** Qué cambia al entrar al tramo i (nivel y postura requerida), en palabras. */
function textoCambio(c, i) {
  const t = c.input.segments[i], prev = c.input.segments[i - 1], partes = [];
  if (c.v02 && (t.requiredPosture || 'free') !== (prev?.requiredPosture || 'free') && t.requiredPosture !== 'free') partes.push(t.requiredPosture === 'standing' ? 'de pie' : 'siéntate');
  if (prev && t.level !== prev.level) partes.push(`${t.level > prev.level ? 'sube' : 'baja'} a nivel ${t.level}`);
  if (t.turn) partes.push(`curva a la ${t.turn}`);
  return partes.join(', ');
}
function anunciarTramo(c, yaAvisado = false) {
  const t = c.tramo, n = pideNivel(c, c.iSeg);
  beep();
  if (c.v02) {
    const req = t.requiredPosture || 'free';
    const obst = t.obstacle && t.obstacle !== 'recta' ? `${t.obstacle}. ` : '';
    say(yaAvisado ? `${obst}${req !== 'free' ? REQ_TXT[req] + '. ' : ''}Nivel ${t.level}.` : `${nombreTerreno(t)}. ${obst}${relieve(t.grade_pct).replace('%', 'por ciento')}. ${n.verbo} ${t.level}. ${req !== 'free' ? REQ_TXT[req] + '.' : ''}${t.turn ? ` Curva a la ${t.turn}.` : ''}`);
    return;
  }
  say(`${nombreTerreno(t)}. ${relieve(t.grade_pct).replace('%', 'por ciento')}. ${n.verbo} ${t.level}.${t.standingAllowed ? ' Puedes ponerte de pie.' : ''}${t.turn ? ` Curva a la ${t.turn}.` : ''}`);
}
function pintarVivo(x) {
  const s = sesion, A = s.carreras[0], t = A.terminada ? null : A.tramo, i = A.iSeg, sig = A.input.segments[i + 1], P = A.P;
  const modo = s.pausa ? 'pausa' : x.rpmEstado !== 'valida' || x.rpm == null ? 'contingencia' : 'activa';
  const mEl = $('vivoModo'); mEl.className = 'modo ' + modo;
  mEl.textContent = modo === 'pausa' ? 'En pausa: reloj y física congelados' : modo === 'contingencia' ? `Sin señal de cadencia (${ESTADO_TXT[x.rpmEstado]}): la carrera está detenida hasta que vuelva la señal` : x.rpm === 0 ? 'Sin pedaleo: el trineo sigue por inercia' : 'En carrera';
  if (modo === 'activa' && t && x.rpm > 0 && A.st.v < 0.05) {
    const postura = x.postura === 'standing' ? 'standing' : 'seated';
    const f = M.factores(A.P, A.input.beasts, t, x.rpm, postura);
    if (f.prop <= t.rolling_mps2 + A.P.gradeCoef_mps2_per_pct * t.grade_pct) {
      const ctx = { v02: A.v02 }, permitido = A.v02 ? M.dePiePermitido(t) : t.standingAllowed;
      const sent = M.rpmMinimaParaAvanzar(A.P, A.input.beasts, t, 'seated', ctx), pie = permitido ? M.rpmMinimaParaAvanzar(A.P, A.input.beasts, t, 'standing', ctx) : null;
      mEl.className = 'modo contingencia';
      const como = sent != null ? `Necesitas ${Math.ceil(sent)} rpm sentada${pie != null ? ` o ${Math.ceil(pie)} rpm de pie` : ''}.` : pie != null ? `Sentada no se puede; de pie necesitas ${Math.ceil(pie)} rpm.` : 'Con este equipo no se puede subir ni de pie.';
      mEl.textContent = `Atascado: esta pendiente es demasiado fuerte para tu cadencia. ${como}`;
    }
  }
  const porD = A.porDistancia, pos = porD ? A.st.x : A.st.t, total = porD ? A.totalDist : A.total;
  // banner
  const ban = $('cBanner');
  if (t) {
    const col = colorTerreno(t); ban.style.background = col; ban.classList.toggle('oscuro', terrenoDe(t) === 'barro');
    $('cTramoN').textContent = `Tramo ${i + 1} de ${A.input.segments.length} · ${t.id}`;
    $('cTerreno').textContent = `${nombreTerreno(t)} · ${relieve(t.grade_pct)}`;
    $('cPide').textContent = pideNivel(A, i).txt;
    const rpm = x.rpm ?? 0, postura = x.postura === 'standing' ? 'standing' : 'seated';
    // mismo esfuerzo (cadencia, postura y nivel) en tierra plana; antes se comparaba con sentada, lo que daba más de 100 % de pie
    const ref = { ...t, grade_pct: 0, driveFactor: 1, rolling_mps2: 0.18, terrain: 'tierra' };
    const ctxV = A.v02 ? { v02: true, L: M.factorNivel(P, t, null, 0), E: 1 } : {};
    const va = vEstable(P, A.input.beasts, t, rpm, postura, ctxV), vr = vEstable(P, A.input.beasts, ref, rpm, postura, ctxV);
    $('cRend').textContent = rpm > 0 && va != null && vr > 0 ? Math.round((va / vr) * 100) + ' %' : '—';
    $('cRendTxt').textContent = rpm > 0 ? 'de lo que avanzarías en tierra plana con esta cadencia' : 'pedalea para ver cuánto rinde este terreno';
    const f = M.factores(P, A.input.beasts, t, rpm, postura, { v02: A.v02 });
    $('lvPostP').textContent = f.M > 1 ? `bono de escalada ×${fmt(f.M, 2)}` : x.postura === 'standing' && !(A.v02 ? M.dePiePermitido(t) : t.standingAllowed) ? 'aquí de pie no da bono' : '';
    // D01: efectividad técnica
    const req = A.v02 ? t.requiredPosture || 'free' : 'free', ult = A.trace?.[A.trace.length - 1];
    $('cTec').hidden = !A.v02;
    if (A.v02) {
      const E = ult?.segment_id === t.id ? ult.tech_effectiveness : 1, est = ult?.segment_id === t.id ? ult.tech_status : null;
      $('cTecReq').textContent = req === 'free' ? 'Postura libre' : `${REQ_TXT[req][0].toUpperCase() + REQ_TXT[req].slice(1)}${t.difficulty && t.difficulty !== 'regular' ? ' · ' + t.difficulty : ''}`;
      $('cTecE').textContent = Math.round(E * 100) + ' %';
      $('cTec').classList.toggle('mal', est === 'incorrecta');
      $('cTecMsg').textContent = { incorrecta: `Postura incorrecta: ${req === 'standing' ? 'ponte de pie' : 'siéntate'} para recuperar la tracción.`, tolerancia: 'Cambiando de postura (tolerancia).', anticipada: 'Bien: ya tienes la postura del próximo tramo.', indeterminada: 'La cámara no distingue tu postura: no se penaliza.', correcta: req === 'free' ? '' : 'Postura correcta.', libre: '' }[est] ?? '';
    }
  } else { $('cTerreno').textContent = 'Meta'; $('cPide').textContent = ''; $('cRend').textContent = '—'; }
  // perfil y progreso
  dibujarPerfil(pos);
  const pct = total ? Math.min(100, (pos / total) * 100) : 0;
  $('cBar').style.width = pct + '%';
  $('cProg').textContent = porD ? `${fmt(A.st.x, 0)} / ${fmt(total, 0)} m · ${Math.floor(pct)} %` : `${mmss(A.st.t)} / ${mmss(total)} · ${fmt(A.st.x, 0)} m`;
  const finTramo = porD ? A.acum.x0 + (t?.length_m ?? 0) : A.acum.t0 + (t?.duration_s ?? 0);
  const falta = finTramo - pos;
  const tSig = t && sig ? segundosHastaSiguiente(A) : null, cambio = sig ? textoCambio(A, i + 1) : '';
  const ant = cambio && tSig != null && tSig <= s.anticipa ? `<span class="ant">${h(cambio)} en ${Math.max(0, Math.ceil(tSig))} s</span>` : '';
  $('cSig').innerHTML = !t ? '' : sig ? `${ant}En <b>${porD ? fmt(Math.max(0, falta), 0) + ' m' : mmss(Math.max(0, falta))}</b>: ${h(nombreTerreno(sig))} · ${h(relieve(sig.grade_pct))} · ${h(pideNivel(A, i + 1).txt)}${sig.turn ? ` · curva a la ${sig.turn}` : ''}` : `<b>Última parte</b>: faltan ${porD ? fmt(Math.max(0, falta), 0) + ' m' : mmss(Math.max(0, falta))} para la meta`;
  // métricas
  $('lvV').textContent = fmt(A.st.v * 3.6, 1);
  $('lvRpm').textContent = x.rpm == null ? '—' : Math.round(x.rpm);
  $('lvT').textContent = mmss(A.st.t); $('lvTp').textContent = porD ? '' : `/ ${mmss(A.total)}`;
  $('lvRestLab').textContent = 'Faltan'; $('lvRest').textContent = porD ? fmt(Math.max(0, total - A.st.x), 0) : mmss(Math.max(0, total - A.st.t)); $('lvRestU').textContent = porD ? 'm' : '';
  $('lvPostD').textContent = POST_TXT[x.postura];
  if (s.carreras[1]) $('lvXB').textContent = fmt(s.carreras[1].st.x, 1);
  // curvas (solo visual)
  const proxima = sig?.turn && (porD ? falta < 60 : falta < 10);
  const curva = t?.turn || (proxima ? sig.turn : null);
  $('cCurva').hidden = !curva;
  if (curva) {
    const dePie = x.postura === 'standing';
    $('cCurvaTxt').textContent = t?.turn ? (dePie ? `Curva a la ${t.turn}: de pie, conducción automática` : `Curva a la ${t.turn}: gira la cabeza ${t.turn === 'izquierda' ? '←' : '→'}`) : `Curva a la ${curva} en ${porD ? fmt(falta, 0) + ' m' : mmss(falta)}`;
    const obj = curva === 'izquierda' ? 0 : 2;
    document.querySelectorAll('.carriles span').forEach((sp, k) => sp.classList.toggle('obj', k === obj));
    const gv = Math.max(-1, Math.min(1, x.giroValor ?? 0));
    $('cCabeza').style.left = `calc(${50 + gv * 33}% - 12px)`;
  }
  $('cSens').textContent = `Cadencia ${ESTADO_TXT[x.rpmEstado]} · pulso ${x.hr ?? '—'} · cámara ${demo ? 'simulada' : cam.encendida ? (cam.calib ? 'calibrada' : 'sin calibrar') : 'apagada'}`;
}
$('bCorte10').onclick = () => {
  if (!sesion) return;
  const t_ms = Math.round(performance.now() - sesion.t0);
  if (demo) { demoCorteHasta = performance.now() + 10000; evento(t_ms, 'prueba', { prueba: 'A02', modo: 'simulador', duracion_s: 10 }); say('Corte de cadencia de prueba, diez segundos.'); return; }
  if (!cad.cortar(10000)) return aviso('No hay sensor de cadencia conectado para cortar.', true);
  evento(t_ms, 'prueba', { prueba: 'A02', modo: 'bluetooth', duracion_s: 10 }); say('Corte de cadencia de prueba. Sigue pedaleando.');
};
$('bPausa20').onclick = () => {
  if (!sesion || sesion.pausa) return;
  sesion.pausa = true; sesion.pausaHasta = performance.now() + 20000; $('bPausa').textContent = 'Reanudar';
  evento(Math.round(performance.now() - sesion.t0), 'prueba', { prueba: 'A03', fase: 'inicio-pausa', duracion_s: 20 }); say('Pausa de prueba, veinte segundos.');
};
$('bPausa').onclick = () => { if (!sesion) return; sesion.pausa = !sesion.pausa; sesion.pausaHasta = 0; $('bPausa').textContent = sesion.pausa ? 'Reanudar' : 'Pausar'; say(sesion.pausa ? 'Pausa' : 'Seguimos'); };
$('bDescartar').onclick = () => { if (sesion && confirm('¿Descartar este registro sin guardarlo?')) cerrarSesion(); };
$('bFin').onclick = () => finalizar();
function cerrarSesion() {
  clearInterval(sesion?.timer); sesion = null; try { wake?.release(); } catch (e) {}
  $('tab-vivo').classList.remove('corriendo'); $('carrera').hidden = true;
}
async function finalizar() {
  const s = sesion; if (!s) return;
  clearInterval(s.timer);
  const ultima = s.g.muestras[s.g.muestras.length - 1];
  s.g.duracion_s = ultima ? ultima.t_ms / 1000 : 0;
  s.g.muestraHzEfectiva = s.g.duracion_s > 0 ? Math.round(((s.g.muestras.length - 1) / s.g.duracion_s) * 100) / 100 : null;
  evento(ultima?.t_ms ?? 0, 'fin', {});
  const R = s.carreras.map((c) => ({ ...c.resultado({ fuente: 'en-vivo' }), grabacion: s.g.id }));
  cerrarSesion();
  try { await G.guardarGrabacion(s.g); } catch (e) { aviso('No se pudo guardar la grabación: ' + e.message + '. Expórtala desde Resultados antes de cerrar.', true); }
  // REPLAY-01: reproducir la grabación con el mismo escenario debe dar lo mismo
  const rep = M.simularGrabacion(s.g.escenarios[0], s.g);
  const igual = rep.ok && JSON.stringify(rep.resultado.summary) === JSON.stringify(R[0].summary) && JSON.stringify(rep.resultado.trace) === JSON.stringify(R[0].trace);
  ultimo = { resultados: R, comparacion: R[1] ? M.comparar(R[0], R[1]) : null, fuente: `En vivo${s.g.demo ? ' (simulador)' : ''} · grabación ${s.g.id}`,
    muestrasInfo: infoGrab(s.g, R[0]),
    nota: igual ? 'Verificación de reproducción: la grabación guardada, reproducida con el mismo escenario, da exactamente el mismo resultado.' : 'Atención: la reproducción de la grabación no coincide con el resultado en vivo. Exporta la grabación y las trazas para revisarlo.' };
  renderResultados(); irA('resultados'); renderGrabaciones();
}

/* ================= Prueba inicial y perfil personal ================= */
const CLAVE_PERFIL = 'chimera.lab.perfil';
let pi = null;
const leerPerfil = () => { try { return JSON.parse(localStorage.getItem(CLAVE_PERFIL)); } catch (e) { return null; } };
function renderPerfil() {
  const p = leerPerfil(), el = $('perfilCard'); if (!el) return;
  if (!p) { el.innerHTML = '<p class="nota">Aún no hay perfil.</p>'; return; }
  const d = p.derivados, esc = p.escalera.map((e) => `N${e.nivel} ${e.completo ? '✓' : `✗ (${fmt(e.dur_s, 0)} s)`}${e.rpm ? ` ${fmt(e.rpm, 0)} rpm` : ''}`).join(' · ');
  el.innerHTML = `<div class="perfil-card"><b>Tu perfil · ${h(p.creado.slice(0, 16).replace('T', ' '))}${p.demo ? ' (simulador)' : ''}</b>
    <table><tbody>
    <tr><td>Cadencia cómoda sentada</td><td class="num">${fmt(p.cadSentada, 0)} rpm</td><td>→ referencia sentada <b>${d.referenceRpm ?? '—'}</b> rpm</td></tr>
    <tr><td>Cadencia cómoda de pie</td><td class="num">${fmt(p.cadPie, 0)} rpm</td><td>→ referencia de pie <b>${d.standingReferenceRpm ?? '—'}</b> rpm</td></tr>
    <tr><td>Nivel sostenido 45 s</td><td class="num">N${p.nivelMax || '—'}</td><td>${h(esc)}</td></tr>
    <tr><td>Reacción al cambiar de postura</td><td class="num">${p.reaccionMediana_s == null ? '—' : fmt(p.reaccionMediana_s, 1) + ' s'}</td><td>→ tolerancia <b>${d.techTolerance_s ?? '—'}</b> s (más lenta ${p.reaccionMax_s == null ? '—' : fmt(p.reaccionMax_s, 1) + ' s'})</td></tr>
    </tbody></table>
    ${p.avisos.sinCadencia ? '<p class="errlist">No hubo cadencia válida: el perfil no sirve para las referencias.</p>' : ''}${p.avisos.sinPostura ? '<p class="nota">No se midió la reacción (sin cámara o sin cambios detectados): la tolerancia queda como estaba.</p>' : ''}
    <div class="botones"><label>Ajustar escenario <select id="selPerfilEsc"></select></label><button id="bAplicarPerfil">Crear copia ajustada a mi perfil</button><button id="bExpPerfil">Exportar perfil</button></div></div>`;
  llenarSelect($('selPerfilEsc'), selId);
  $('bExpPerfil').onclick = () => descargar(`perfil-${sello()}.json`, JSON.stringify(p, null, 1));
  $('bAplicarPerfil').onclick = () => {
    const e = buscar($('selPerfilEsc').value); if (!e) return;
    const { escenario: c, cambios } = PF.aplicarPerfil(e, p);
    c.id = idUnico(e.id + '-perfil'); c.nombre = (e.nombre || e.id) + ' (mi perfil)'; delete c.plantilla;
    escenarios.splice(escenarios.indexOf(e) + 1, 0, c); guardar(); renderLista(); llenarSelect($('selVivoA'), c.id);
    aviso(`Creado ${c.id}: ${cambios.join('; ') || 'sin cambios'}.`);
  };
}
function piFase(i) {
  const f = PF.PROTOCOLO[i];
  pi.i = i; pi.tF = pi.t; pi.avisos = f.id === 'reaccion' ? [...PF.AVISOS_REACCION] : []; pi.objetivo = f.postura;
  $('piPaso').textContent = `Paso ${i + 1} de ${PF.PROTOCOLO.length}`;
  $('piTitulo').textContent = { calentar: 'Calentamiento', sentada: 'Ritmo cómodo sentada', 'de-pie': 'Ritmo cómodo de pie', n1: 'Escalera · nivel 1', n2: 'Escalera · nivel 2', n3: 'Escalera · nivel 3', n4: 'Escalera · nivel 4', reaccion: 'Reacción de postura', enfriar: 'Enfriamiento' }[f.id];
  $('piTexto').textContent = f.texto; $('piNivel').textContent = 'N' + f.nivel;
  $('piNoAguanto').hidden = !f.escalera;
  beep(); say(f.texto);
}
function piTick() {
  const now = performance.now(); pi.t = (now - pi.t0) / 1000;
  let f = PF.PROTOCOLO[pi.i];
  if (pi.t - pi.tF >= f.dur_s) { if (pi.i + 1 >= PF.PROTOCOLO.length) return piFin(); piFase(pi.i + 1); f = PF.PROTOCOLO[pi.i]; }
  if (pi.avisos.length && pi.t - pi.tF >= pi.avisos[0].t) {
    const a = pi.avisos.shift(); pi.objetivo = a.a; pi.cambioDemo = pi.t + 1.2 + Math.random();
    pi.eventos.push({ t_s: +pi.t.toFixed(2), tipo: 'aviso-postura', fase: f.id, a: a.a }); beep(990, 90); say(a.a === 'standing' ? 'De pie' : 'Siéntate');
  }
  const postDemo = f.id === 'reaccion' ? (pi.t >= (pi.cambioDemo || 0) ? pi.objetivo : pi.objetivo === 'standing' ? 'seated' : 'standing') : f.postura;
  const x = leerEntradas(now, { rpm: f.id === 'de-pie' ? 55 : 80 - (f.nivel - 1) * 4, posture: postDemo }, pi.t);
  pi.muestras.push({ t_s: +pi.t.toFixed(2), fase: f.id, rpm: x.rpm, rpmEstado: x.rpmEstado, postura: x.postura });
  $('piTiempo').textContent = mmss(Math.max(0, f.dur_s - (pi.t - pi.tF)));
  $('piRpm').textContent = x.rpm == null ? '—' : Math.round(x.rpm); $('piPost').textContent = POST_TXT[x.postura];
  const total = PF.PROTOCOLO.reduce((a, q) => a + q.dur_s, 0), hecho = PF.PROTOCOLO.slice(0, pi.i).reduce((a, q) => a + q.dur_s, 0) + (pi.t - pi.tF);
  $('piBar').style.width = Math.min(100, (hecho / total) * 100) + '%';
}
function piFin() {
  clearInterval(pi.timer);
  const p = { ...PF.calcularPerfil(pi.muestras, pi.eventos), demo };
  localStorage.setItem(CLAVE_PERFIL, JSON.stringify(p));
  try { const hist = JSON.parse(localStorage.getItem(CLAVE_PERFIL + '.historial')) || []; hist.push(p); localStorage.setItem(CLAVE_PERFIL + '.historial', JSON.stringify(hist.slice(-20))); } catch (e) {}
  pi = null; $('pruebaIni').hidden = true; try { wake?.release(); } catch (e) {}
  say('Prueba terminada. Tu perfil está listo.'); renderPerfil();
  $('perfilCard').scrollIntoView({ behavior: 'smooth' });
}
$('bPerfil').onclick = () => {
  if (sesion || pi) return;
  if (!demo && !cad.dispositivo) return aviso('Conecta primero el sensor de cadencia (o activa el simulador).', true);
  if (!demo && (!cam.encendida || !cam.calib)) aviso('Sin cámara calibrada no se medirá la postura ni la reacción; las cadencias sí.');
  pi = { t0: performance.now(), t: 0, muestras: [], eventos: [] };
  $('pruebaIni').hidden = false; window.scrollTo(0, 0); keepAwake();
  piFase(0); pi.timer = setInterval(piTick, 100);
};
$('piNoAguanto').onclick = () => {
  if (!pi) return; const f = PF.PROTOCOLO[pi.i]; if (!f.escalera) return;
  pi.eventos.push({ t_s: +pi.t.toFixed(2), tipo: 'no-aguanto', fase: f.id });
  say('Bien. Baja a nivel 1.');
  piFase(PF.PROTOCOLO.findIndex((q) => q.id === 'reaccion'));
};
$('piCancelar').onclick = () => { if (!pi || !confirm('¿Cancelar la prueba inicial? No se guarda nada.')) return; clearInterval(pi.timer); pi = null; $('pruebaIni').hidden = true; };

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
setInterval(() => { if (!sesion && !pi) pintarSensores(leerEntradas(performance.now(), buscar($('selVivoA').value)?.segments[0], performance.now() / 1000)); }, 250);

/* ================= Inicio ================= */
await cargar();
renderLista(); renderEditor(); renderPerfil();
if (!navigator.bluetooth) document.querySelectorAll('[data-sensor]').forEach((b) => { b.disabled = true; b.title = 'Este navegador no tiene Web Bluetooth'; });
window.__lab = { M, PF, escenarios: () => escenarios, ultimo: () => ultimo }; // para pruebas automatizadas
