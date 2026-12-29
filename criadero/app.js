// Chimera · Laboratorio de criadero — interfaz. Las reglas viven en motor.js y genetica.js.
import * as K from './catalogo.js';
import * as M from './motor.js';
import * as G from './genetica.js';
import * as X from './exportar.js';
import * as C from './carreras.js';
import { METRICAS, repetir, diferencias } from './comparar.js';
import { consejos, queHaceLaRutina } from './asistente.js';
import { validar } from './validacion.js';
import { lineas, apiladas, barras } from './graficas.js';

const { ATRIBUTOS } = K, $ = (id) => document.getElementById(id);
const h = (x) => String(x ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const n = (x, d = 0) => (x == null || !Number.isFinite(x) ? '—' : x.toLocaleString('es-EC', { minimumFractionDigits: d, maximumFractionDigits: d }));
const pct = (x, d = 0) => (x == null ? '—' : n(x * 100, d) + ' %');
const COL = ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s4)', 'var(--s5)'];
const CLAVE = 'chimera.criadero.corrida.v1', CLAVE_ESC = 'chimera.criadero.escenarios.v1', CLAVE_LAB = 'chimera.lab.escenarios.v1';
function aviso(t, mal = false) { const a = $('aviso'); a.textContent = t; a.hidden = !t; a.classList.toggle('mal', mal); clearTimeout(aviso.t); if (t && !mal) aviso.t = setTimeout(() => (a.hidden = true), 7000); }
function descargar(nombre, texto, tipo) { const u = URL.createObjectURL(new Blob([texto], { type: tipo })), a = document.createElement('a'); a.href = u; a.download = nombre; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 3000); }
const sello = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const guardarLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { aviso('No se pudo guardar en este dispositivo. Exporta la corrida para no perderla.', true); return false; } };
const archivo = (f) => f.text().then((t) => { try { return JSON.parse(t); } catch (e) { throw new Error('El archivo no es un JSON válido.'); } });
const pausa = () => new Promise((r) => setTimeout(r, 0));

/* ================= Estado ================= */
let s, borrador, tab = 'criadero', selId = null, real = false, corriendo = false, parar = false;
const filtro = { estado: 'activas', especie: '', familia: '', pureza: '', origen: '' };
let ultimaCarrera = null, circuito = 'F01-FUERZA', tiempoLab = null, comp = null, pruebas = null;
// los escenarios propios de la versión anterior se adaptan; no se descartan
let propios = leer(CLAVE_ESC, []).map((c) => (Object.hasOwn(c?.p || {}, 'campCoste') ? X.migrar(c, 'criadero-lab-0.1').config : c)).filter((c) => !K.validarConfig(c).length);
const cfgDe = (v) => (v === 'actual' ? K.clonar(s.config) : propios.find((c) => 'p:' + c.id === v) ? K.clonar(propios.find((c) => 'p:' + c.id === v)) : K.configDe(v));
const opEsc = (sel, actual = true) => (actual ? `<option value="actual" ${sel === 'actual' ? 'selected' : ''}>Corrida actual: ${h(s.config.nombre)}</option>` : '') + `<optgroup label="Listos">${K.PRESETS.map((p) => `<option value="${p.id}" ${sel === p.id ? 'selected' : ''}>${h(p.nombre)}</option>`).join('')}</optgroup>` + (propios.length ? `<optgroup label="Míos">${propios.map((p) => `<option value="p:${h(p.id)}" ${sel === 'p:' + p.id ? 'selected' : ''}>${h(p.nombre)}</option>`).join('')}</optgroup>` : '');
const guardar = () => guardarLS(CLAVE, { modelo: K.MODELO, configInicial: s.configInicial, acciones: s.acciones });
function nueva(config) { s = M.crear(config); borrador = K.clonar(s.config); selId = s.bestias[0].id; ultimaCarrera = null; tiempoLab = null; formSel = null; fuentes = ['', '']; guardar(); }
let avisoInicial = '';
function cargar() {
  const g = leer(CLAVE, null);
  try { if (g?.modelo === K.MODELO && !K.validarConfig(g.configInicial).length) { s = M.reproducir(g.configInicial, g.acciones); borrador = K.clonar(s.config); selId = s.bestias[0].id; return; } } catch (e) { console.warn(e); }
  // corrida de otra versión: las reglas cambiaron, así que se conservan las condiciones y se empieza de cero
  try { if (g?.configInicial && g.modelo !== K.MODELO) { const c = X.migrar(X.condicionesDe(g.configInicial, g.acciones), g.modelo).config; if (!K.validarConfig(c).length) { nueva(c); avisoInicial = 'El laboratorio cambió de versión. Conservé tus condiciones y la corrida empieza de nuevo en el día 0.'; return; } } } catch (e) { console.warn(e); }
  nueva(K.configDe('CRIANZA'));
}
/** Ejecuta una acción registrada, guarda y repinta. */
function hacer(a, ok) { try { const r = M.hacer(s, a); guardar(); pintar(); if (ok) aviso(typeof ok === 'function' ? ok(r) : ok); return r; } catch (e) { aviso(e.message, true); return null; } }

/* ================= Reloj ================= */
function pintarReloj() {
  const r = M.resumen(s), x = (t, v) => `<div><small>${t}</small><b>${v}</b></div>`;
  $('cifras').innerHTML = x('Hoy', `Semana ${M.semanaDe(s.dia)}, día ${(s.dia % 7) + 1}`) + x('Día total', s.dia) + x('Disponibles', `${r.estados.disponible} de ${r.vivas}`) + x('Gestaciones', r.gestaciones) + (s.recursos >= 0.05 ? x('Puntos por asignar', n(s.recursos, 1)) : '') + x('Sesiones', r.sesiones) + (r.omitidas ? x('Omitidas', r.omitidas) : '');
}
const auto = () => $('chkAuto').checked;
$('bDia').onclick = () => hacer({ tipo: 'avanzar', dias: 1, auto: auto() });
$('bSemana').onclick = () => hacer({ tipo: 'avanzar', dias: 7, auto: auto() });
$('bSemanas').onclick = async () => {
  const k = Number($('nSem').value); if (!Number.isInteger(k) || k < 1 || k > 260) return aviso('Escribe de 1 a 260 semanas.', true);
  corriendo = true; parar = false; bloquear(true); let i = 0;
  try { for (; i < k && !parar; i++) { M.hacer(s, { tipo: 'avanzar', dias: 7, auto: auto() }); pintarReloj(); await pausa(); } aviso(parar ? `En pausa tras ${i} semanas.` : `Avanzaron ${k} semanas.`); } catch (e) { aviso(e.message, true); }
  corriendo = false; bloquear(false); guardar(); pintar();
};
$('bPausa').onclick = () => { parar = true; };
function bloquear(x) { $('bPausa').hidden = !x; $('bSemanas').hidden = x; document.querySelectorAll('.mandos button:not(#bPausa),.tabs button').forEach((b) => (b.disabled = x)); document.querySelector('main').inert = x; }
$('bReiniciar').onclick = () => { if (s.dia > 0 && !confirm('¿Reiniciar la corrida? Vuelve al día 0 con las mismas condiciones. Lo que no hayas exportado se pierde.')) return; nueva(s.configInicial); pintar(); aviso('Corrida reiniciada desde el día 0.'); };
$('bCarrera').onclick = () => {
  const prog = M.sesionDelDia(s.config, s.dia)?.programa || Object.keys(s.config.programas)[s.carreras.length % 4], f = M.elegirFormacion(s, prog);
  if (f.length < 4) return aviso(`Hay ${f.length} bestias disponibles y hacen falta 4. La carrera no se puede hacer.`, true);
  const r = hacer({ tipo: 'correr', programa: prog, duracion: s.config.p.duracionEstandar, competicion: true, formacion: f.map((b) => b.id), ejecucion: s.config.p.ejecucion }, (r) => textoCarrera(r)); if (r) { ultimaCarrera = r; pintar(); }
};
const textoCarrera = (r) => `${K.PROGRAMAS[r.programa].nombre}: nota ${n(r.nota, 1)}` + (r.competicion ? `; la categoría ${r.categoria} pedía ${n(r.exige)}. ${r.gana ? 'Superada.' : 'No superada.'}` : ', programa libre.');

/* ================= Pestañas ================= */
const VISTAS = { escenario: vEscenario, criadero: vCriadero, carrera: vCarrera, cria: vCria, entrenar: vEntrenar, acceso: vAcceso, analitica: vAnalitica, comparar: vComparar, archivos: vArchivos };
function pintar() { pintarReloj(); VISTAS[tab](); }
document.querySelectorAll('.tabs button').forEach((b) => (b.onclick = () => { tab = b.dataset.tab; document.querySelectorAll('.tabs button').forEach((x) => x.classList.toggle('on', x === b)); document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('on', x.id === 'tab-' + tab)); $('globo').hidden = true; pintar(); }));
const irA = (t) => document.querySelector(`.tabs button[data-tab=${t}]`).click();

/* ================= Piezas ================= */
const est = (b) => { const e = M.estado(s, b); return `<span class="est ${e}">${M.ESTADOS[e]}</span>`; };
const vida = (b) => `<span class="vida" title="${n(M.vidaRestante(b))} de ${n(b.vida)} de carga"><i style="width:${(100 * M.vidaRestante(b)) / b.vida}%"></i></span>`;
const rango = (b, k) => (real ? n(b.potencial[k], 1) : `${n(b.visible[k][0])}–${n(b.visible[k][1])}`);
const potTxt = (b) => (real ? n(M.nivelPotencial(b), 1) : `${n(G.media(ATRIBUTOS.map((k) => b.visible[k][0])))}–${n(G.media(ATRIBUTOS.map((k) => b.visible[k][1])))}`);
function barrasAtr(b) { return `<div class="atr">${ATRIBUTOS.map((k) => `<span>${K.NOMBRE_ATR[k]}</span><div class="barra"><i style="width:${b.actual[k]}%"></i>${real ? `<b style="left:${b.potencial[k]}%"></b>` : `<u style="left:${b.visible[k][0]}%;width:${b.visible[k][1] - b.visible[k][0]}%"></u>`}</div><span>${n(b.actual[k])} de ${rango(b, k)}</span>`).join('')}</div>`; }
const nom = (id) => { const x = M.fuente(s, id); return x ? h(x.nombre) : h(id); };
const chkReal = () => `<label class="chk"><input type="checkbox" data-real ${real ? 'checked' : ''}> Ver valores reales (diagnóstico)</label>`;
document.addEventListener('change', (e) => { if (e.target.matches('[data-real]')) { real = e.target.checked; pintar(); } });
const EV = {
  adquisicion: (e) => `Llegó ${nom(e.bestia)} (${s.config.especies[e.especie]?.nombre ?? ''})`, cruce: (e) => `Cruce ${e.modo === 'natural' ? 'natural' : 'asistido'}: ${e.fuentes.map(nom).join(' y ')}`, nacimiento: (e) => `Nació ${nom(e.bestia)}`, fallo: (e) => `${e.cruce} terminó sin cría: ${e.causa === 'inviable' ? 'no fue viable' : 'pérdida por riesgo'}`, retraso: (e) => `${e.cruce} se retrasa ${e.dias} días`,
  madurez: (e) => `${nom(e.bestia)} ya es madura`, liberacion: (e) => `${nom(e.bestia)} vuelve a estar libre`, retiro: (e) => `${nom(e.bestia)} se retira${e.causa === 'voluntario' ? ' por decisión' : ''}`, carrera: (e) => `${K.PROGRAMAS[e.programa].nombre}, ${e.competicion ? (e.gana ? 'competición superada' : 'competición no superada') : 'programa libre'}`, omitida: (e) => `Sesión omitida: solo ${e.disponibles} disponibles`,
  campamento: (e) => `${nom(e.bestia)} va a campamento ${e.dias} días`, regreso: (e) => `${nom(e.bestia)} vuelve del campamento con +${n(e.ganancia, 1)}`, muestra: (e) => `Se compró la muestra ${e.muestra}`, asignacion: (e) => `${nom(e.bestia)}: +${n(e.puntos, 1)} en ${K.NOMBRE_ATR[e.atributo].toLowerCase()}`, parametro: (e) => `Cambió "${K.PARAM[e.clave].nombre}"`,
};
const eventos = (k = 40) => `<div class="lista-ev">${[...s.eventos].slice(-k).reverse().map((e) => `<div><span>Día ${e.dia}</span>${EV[e.tipo](e)}</div>`).join('')}</div>`;

/* ================= Asistente ================= */
function asistente() {
  const L = consejos(s), T = { hacer: 'Puedes hacerlo hoy', aviso: 'Atención', espera: 'En espera' };
  return `<div class="panel asistente"><h2>Qué puedes hacer ahora</h2><ul>${L.map((c, i) => `<li class="${c.tipo}"><div><span class="est">${T[c.tipo]}</span> <b>${h(c.texto)}</b><p>${h(c.detalle)}</p></div>${c.boton ? `<button data-consejo="${i}">${h(c.boton)}</button>` : ''}</li>`).join('')}</ul>
  <p class="nota">${auto() ? `La rutina automática está encendida: al avanzar ${h(queHaceLaRutina(s))}. Si quieres decidirlo tú, apágala arriba.` : 'La rutina automática está apagada: al avanzar solo pasan los días. Las carreras, los cruces y los campamentos los decides tú.'} El regalo y las compras programadas llegan siempre.</p></div>`;
}
$('chkAuto').addEventListener('change', () => pintar());
$('tab-criadero').addEventListener('click', (e) => {
  const i = e.target.dataset?.consejo; if (i == null) return; const a = consejos(s)[i]?.accion; if (!a) return;
  if (a.hacer) return hacer(a.hacer, `${M.bestia(s, a.hacer.bestia).nombre} va a campamento ${a.hacer.dias} días.`);
  if (a.programa) { formOp = { ...formOp, programa: a.programa, politica: 'mejores', competicion: true, categoria: 0 }; formSel = null; } if (a.fuentes) fuentes = a.fuentes; if (a.bestia) ent.bestia = a.bestia; irA(a.ir); scrollTo(0, 0);
});

/* ================= Criadero ================= */
function filtrar(f = filtro) {
  return s.bestias.filter((b) => { const e = M.estado(s, b); return (f.estado === 'todas' || (f.estado === 'activas' ? e !== 'retirada' : f.estado === 'nodisponibles' ? e !== 'disponible' && e !== 'retirada' : e === f.estado)) && (!f.especie || b.asc[f.especie]) && (!f.familia || Object.keys(b.asc).some((x) => s.config.especies[x].familia === f.familia)) && (!f.pureza || (f.pureza === 'pura') === G.esPuro(b.asc)) && (!f.origen || b.origen === f.origen); });
}
const opc = (o, v) => Object.entries(o).map(([k, t]) => `<option value="${h(k)}" ${k === v ? 'selected' : ''}>${h(t)}</option>`).join('');
const filtrosHTML = () => `<div class="filtros">
  <label>Estado<select data-f="estado">${opc({ activas: 'Activas', ...M.ESTADOS, nodisponibles: 'Activas no disponibles', todas: 'Todas' }, filtro.estado)}</select></label>
  <label>Familia<select data-f="familia">${opc({ '': 'Todas', ...K.FAMILIAS }, filtro.familia)}</select></label>
  <label>Especie<select data-f="especie">${opc({ '': 'Todas', ...Object.fromEntries([...new Set(s.bestias.flatMap((b) => Object.keys(b.asc)))].map((e) => [e, s.config.especies[e].nombre])) }, filtro.especie)}</select></label>
  <label>Pureza<select data-f="pureza">${opc({ '': 'Todas', pura: 'Puras', hibrida: 'Híbridas' }, filtro.pureza)}</select></label>
  <label>Origen<select data-f="origen">${opc({ '': 'Todos', adquirida: 'Adquiridas', nacida: 'Nacidas aquí' }, filtro.origen)}</select></label></div>`;
document.addEventListener('change', (e) => { if (e.target.dataset?.f) { filtro[e.target.dataset.f] = e.target.value; pintar(); } });
function detalle(b) {
  if (!b) return '<p class="vacio">Elige una bestia de la lista.</p>';
  const hijos = s.bestias.filter((x) => x.padres?.includes(b.id)), pr = M.procesoDe(s, b.id), camp = M.campamentoDe(s, b), r = b.registro, p = s.config.p;
  const kv = (t, v) => `<div class="kv"><span>${t}</span><b>${v}</b></div>`;
  return `<h2>${h(b.nombre)}</h2><p class="nota">${b.id} · ${h(M.nombreAsc(s, b.asc))} · ${K.FAMILIAS[M.familiaDe(s, b)] || 'Familias mixtas'}</p><p>${est(b)}${pr ? ` <small>Gestación ${pr.id} hasta el día ${pr.fin}</small>` : ''}${camp ? ` <small>Vuelve el día ${camp.fin}</small>` : ''}${M.estado(s, b) === 'juvenil' ? ` <small>Madura el día ${b.madura}</small>` : ''}</p>
  ${barrasAtr(b)}<p class="nota">Verde: desarrollo actual. ${real ? 'Línea: potencial real.' : 'Ámbar: rango estimado del potencial.'}</p>
  ${kv('Nivel actual', n(M.nivel(b), 1))}${kv('Potencial medio', potTxt(b))}${kv('Presupuesto avanzado usado', `${n(b.avanzadoUsado, 1)} de ${n(M.presupuesto(p, b), 1)}`)}${kv('Vida deportiva', `${n(M.vidaRestante(b), 1)} de ${n(b.vida)}`)}${kv('Experiencia', `${n(b.experiencia, 1)} (+${n((M.bonoExp(p, b) - 1) * 100, 1)} %)`)}${kv('Estabilidad genética', n(b.estabilidad))}${kv('Cadencia', b.genoma.cadencia.map((x) => K.CADENCIAS[x].split(' ')[0]).filter((x, i, a) => a.indexOf(x) === i).join(' / '))}${kv('Terreno afín', G.visible('terreno', b.genoma.terreno))}${kv('Generación', b.gen)}${kv('Progenitores', b.padres ? b.padres.map(nom).join(' y ') : 'Adquirida')}${b.padres ? kv('Parentesco de sus progenitores', n(b.F, 3)) : ''}${kv('Descendencia', hijos.length ? hijos.map((x) => h(x.nombre)).join(', ') : 'Ninguna')}
  ${real && r ? `<h3>Cómo salió su potencial</h3><div class="tabla"><table><thead><tr><th>Paso</th>${ATRIBUTOS.map((k) => `<th class="num">${K.CORTO_ATR[k]}</th>`).join('')}</tr></thead><tbody>${Object.entries({ herencia: 'Herencia', mutacion: 'Mutación', parentesco: 'Parentesco y riesgo', alteracion: 'Alteración', limites: 'Límites' }).map(([q, t]) => `<tr><td>${t}</td>${ATRIBUTOS.map((k) => `<td class="num">${n(r.pasos[q][k], 1)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="nota">${r.mutaciones.length} mutaciones. ${r.parentescoDanio ? 'Sufrió daño por parentesco.' : ''} ${r.alteracion ? `Alteración en ${K.NOMBRE_ATR[r.alteracion.atributo].toLowerCase()}${r.alteracion.danio ? ' con daño' : ' sin daño'}.` : ''}</p>` : ''}
  <div class="botones"><button data-criar="${b.id}">Elegir para criar</button><button data-retirar="${b.id}" ${M.estado(s, b) !== 'disponible' ? 'disabled' : ''}>Retirar</button></div>`;
}
let orden = 'nivel';
function vCriadero() {
  const val = { nivel: M.nivel, potencial: (b) => (real ? M.nivelPotencial(b) : G.media(Object.values(M.estimado(b)))), vida: (b) => M.vidaRestante(b) / b.vida, reciente: (b) => b.n }[orden], xs = filtrar().sort((a, b) => val(b) - val(a));
  $('tab-criadero').innerHTML = `${asistente()}<div class="dos"><div class="panel"><h2>Inventario</h2>${filtrosHTML()}<div class="filtros"><label>Ordenar por<select id="selOrden">${opc({ nivel: 'Nivel actual', potencial: 'Potencial', vida: 'Vida restante', reciente: 'Más recientes' }, orden)}</select></label>${chkReal()}</div>
  <p class="resumen">${xs.length} de ${s.bestias.length} bestias</p>${xs.length ? `<div class="tabla"><table><thead><tr><th>Bestia</th><th>Estado</th><th class="num">Nivel</th><th class="num">Potencial</th><th>Vida</th><th class="num">Gen.</th>${ATRIBUTOS.map((k) => `<th class="num" title="${K.NOMBRE_ATR[k]}">${K.CORTO_ATR[k]}</th>`).join('')}</tr></thead><tbody>${xs.map((b) => `<tr class="fila ${b.id === selId ? 'sel' : ''}" data-id="${b.id}" tabindex="0"><td><b>${h(b.nombre)}</b><br><small>${h(M.nombreAsc(s, b.asc))}</small></td><td>${est(b)}</td><td class="num">${n(M.nivel(b), 1)}</td><td class="num">${potTxt(b)}</td><td>${vida(b)}</td><td class="num">${b.gen}</td>${ATRIBUTOS.map((k) => `<td class="num">${n(b.actual[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="vacio">Ninguna bestia cumple esos filtros.</p>'}
  <h3>Últimos eventos</h3>${eventos()}</div><div class="panel">${detalle(M.bestia(s, selId))}</div></div>`;
  $('selOrden').onchange = (e) => { orden = e.target.value; vCriadero(); };
}
const abrir = (tr) => { selId = tr.dataset.id; const y = document.querySelector('#tab-criadero .tabla')?.scrollLeft; vCriadero(); if (y) document.querySelector('#tab-criadero .tabla').scrollLeft = y; };
$('tab-criadero').addEventListener('click', (e) => { const tr = e.target.closest('tr.fila'), c = e.target.closest('[data-criar]'), r = e.target.closest('[data-retirar]'); if (tr) abrir(tr); if (c) { fuentes = [c.dataset.criar, fuentes[1] === c.dataset.criar ? '' : fuentes[1]]; irA('cria'); } if (r && confirm('¿Retirar esta bestia? No volverá a correr, pero podrá criar.')) hacer({ tipo: 'retirar', bestia: r.dataset.retirar }, 'Bestia retirada.'); });
$('tab-criadero').addEventListener('keydown', (e) => { const tr = e.target.closest?.('tr.fila'); if (tr && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abrir(tr); } });

/* ================= Carrera ================= */
let formSel = null, formOp = { programa: 'fuerza', duracion: 30, competicion: true, categoria: 0, ejecucion: 100, politica: 'mejores' }, labImp = null;
function vCarrera() {
  const d = M.disponibles(s), noHoy = s.bestias.filter((b) => b.retiro == null && M.noDisponible(s, b)), ids = new Set(d.map((b) => b.id)); formSel = formSel ? formSel.filter((i) => ids.has(i)) : M.elegirFormacion(s, formOp.programa, formOp.politica).map((b) => b.id);
  const orden = [...d].sort((a, b) => M.puntos(s, b, formOp.programa) - M.puntos(s, a, formOp.programa)), eq = formSel.map((i) => M.bestia(s, i)), ok = eq.length >= 4 && eq.length <= 6, nota = eq.length ? G.media(eq.map((b) => M.puntos(s, b, formOp.programa))) * (0.7 + 0.3 * Math.min(1, formOp.ejecucion / 100)) : null;
  $('tab-carrera').innerHTML = `<div class="dos"><div class="panel"><h2>Formación</h2><div class="filtros"><label>Programa<select data-fo="programa">${opc(Object.fromEntries(Object.entries(K.PROGRAMAS).map(([k, x]) => [k, x.nombre])), formOp.programa)}</select></label><label>Recomendar<select data-fo="politica">${opc(K.PARAM.politicaFormacion.opciones, formOp.politica)}</select></label><button id="bRecomendar">Usar recomendación</button></div>
  <p class="nota">Elige de 4 a 6 disponibles. La recomendación es solo una sugerencia. La nota de cada una es para ${K.PROGRAMAS[formOp.programa].nombre.toLowerCase()}.</p>
  ${d.length ? `<div class="elige">${orden.map((b) => `<label><input type="checkbox" data-eq="${b.id}" ${formSel.includes(b.id) ? 'checked' : ''}><span><b>${h(b.nombre)}</b> · ${n(M.puntos(s, b, formOp.programa), 1)}<small>${h(M.nombreAsc(s, b.asc))}</small>${vida(b)}</span></label>`).join('')}</div>` : '<p class="vacio">No hay bestias disponibles. Avanza unos días para que se liberen o maduren.</p>'}${noHoy.length ? `<h3>Hoy no pueden correr</h3><ul class="motivos">${noHoy.map((b) => `<li><b>${h(b.nombre)}</b> ${h(M.noDisponible(s, b))}.</li>`).join('')}</ul>` : ''}</div>
  <div class="panel"><h2>Sesión</h2><div class="params" style="grid-template-columns:1fr 1fr">
   <label class="campo">Tipo<select data-fo="competicion">${opc({ si: 'Competición', no: 'Programa libre' }, formOp.competicion ? 'si' : 'no')}</select></label>
   <label class="campo">Categoría<select data-fo="categoria" ${formOp.competicion ? '' : 'disabled'}><option value="0" ${formOp.categoria === 0 ? 'selected' : ''}>La más alta que supera${nota == null ? '' : ` (${M.categoriaQueSupera(s, nota) || 1})`}</option>${s.config.categorias.map((x, i) => `<option value="${i + 1}" ${formOp.categoria === i + 1 ? 'selected' : ''}>${i + 1} (nota ${n(x)})</option>`).join('')}</select></label>
   <label class="campo">Duración (min)<input type="number" data-fo="duracion" min="5" max="240" value="${formOp.duracion}"></label>
   <label class="campo">Ejecución (%)<input type="number" data-fo="ejecucion" min="0" max="100" value="${formOp.ejecucion}"></label></div>
   <p style="margin:16px 0 4px">Nota de la formación</p><span class="grande">${n(nota, 1)}</span> <span class="nota">${eq.length} elegidas</span>
   <div class="botones"><button class="go" id="bCorrer" ${ok ? '' : 'disabled'}>Correr sin avanzar días</button></div>${ok ? '' : `<p class="nota">Faltan o sobran bestias: elige de 4 a 6.</p>`}
   ${ultimaCarrera ? `<div class="res"><h3 style="margin-top:0">Última carrera</h3><p>${h(textoCarrera(ultimaCarrera))}</p><p class="nota">Desgaste: ${n(ultimaCarrera.carga, 1)} por bestia. Desarrollo: ${Object.entries(ultimaCarrera.ganancia).map(([i, g]) => `${nom(i)} +${n(g, 1)}`).join(', ')}.${Object.keys(ultimaCarrera.reparto || {}).length ? ` Puntos de entrenamiento repartidos solos: ${Object.entries(ultimaCarrera.reparto).map(([i, g]) => `${nom(i)} +${n(g, 1)}`).join(', ')}.` : ''}</p></div>` : ''}
   <div class="res"><h3 style="margin-top:0">Laboratorio de carreras</h3><p class="nota">Opcional. Corre esta formación en un circuito del Race Lab. Ese modelo hoy solo lee velocidad, fuerza y cadencia; los otros atributos todavía no cambian el tiempo.</p>
   <label class="campo">Circuito<select id="selCirc">${opc(Object.fromEntries(C.CIRCUITOS.map((c) => [c.id, c.nombre])), circuito)}</select></label>
   <div class="botones"><button id="bLab" ${ok ? '' : 'disabled'}>Calcular tiempo</button><button id="bLabEnviar" ${ok ? '' : 'disabled'}>Enviar equipo al Race Lab</button></div>${tiempoLab ? `<p><b>${tiempoLab.completa ? `${Math.floor(tiempoLab.tiempo_s / 60)} min ${n(tiempoLab.tiempo_s % 60)} s` : 'No llega a la meta'}</b> en ${h(C.CIRCUITOS.find((c) => c.id === tiempoLab.circuito).nombre)}</p>` : ''}
   <div class="botones"><button id="bLabImp">Importar resultado del Race Lab</button><input type="file" id="fLab" accept=".json" hidden></div>${labImp ? `<p class="nota">Leído: ${h(labImp.escenario)}, ${n(labImp.minutos, 1)} min. Se usa como programa y duración de la próxima carrera.</p>` : ''}</div></div></div>`;
  $('bRecomendar').onclick = () => { formSel = null; vCarrera(); };
  $('bCorrer').onclick = () => { const r = hacer({ tipo: 'correr', programa: formOp.programa, duracion: formOp.duracion, competicion: formOp.competicion, categoria: formOp.categoria, ejecucion: formOp.ejecucion, formacion: formSel, ...(labImp ? { racelab: labImp } : {}) }, textoCarrera); if (r) { ultimaCarrera = r; labImp = null; vCarrera(); } };
  $('selCirc').onchange = (e) => { circuito = e.target.value; tiempoLab = null; vCarrera(); };
  $('bLab').onclick = () => { try { tiempoLab = C.correrEn(circuito, eq); vCarrera(); } catch (e) { aviso(e.message, true); } };
  $('bLabEnviar').onclick = () => { const L = leer(CLAVE_LAB, []), e = C.escenarioCon(circuito, eq, { id: `CRIADERO-${circuito}-${sello()}`, nombre: `Equipo del criadero, día ${s.dia}` }); L.push(e); if (guardarLS(CLAVE_LAB, L)) aviso(`Enviado. Ábrelo en lab.html, en Escenarios, como ${e.id}.`); };
  $('bLabImp').onclick = () => $('fLab').click();
  $('fLab').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; try { labImp = C.leerResultado(await archivo(f)); if (labImp.programa) formOp.programa = labImp.programa; formOp.duracion = Math.max(5, Math.round(labImp.minutos)); vCarrera(); } catch (x) { aviso(x.message, true); } };
}
$('tab-carrera').addEventListener('change', (e) => {
  const k = e.target.dataset.fo, q = e.target.dataset.eq;
  if (q) { formSel = e.target.checked ? [...formSel, q] : formSel.filter((x) => x !== q); tiempoLab = null; vCarrera(); }
  if (k) { const v = e.target.value; if (k === 'duracion' || k === 'ejecucion') { const x = Number(v), [a, b] = k === 'duracion' ? [5, 240] : [0, 100]; formOp[k] = Number.isFinite(x) && v !== '' ? Math.min(b, Math.max(a, x)) : formOp[k]; } else formOp[k] = k === 'competicion' ? v === 'si' : k === 'categoria' ? Number(v) : v; if (k === 'programa' || k === 'politica') formSel = null; vCarrera(); }
});

/* ================= Reproducción ================= */
let fuentes = ['', ''], alter = { on: false, atributo: 'fuerza', mejora: 15 };
function vCria() {
  const p = s.config.p, todas = [...s.bestias, ...s.muestras.filter((m) => m.estado !== 'consumida')], opF = (v) => `<option value="">Elige…</option>` + todas.map((x) => { const m = M.noPuedeCriar(s, x); return `<option value="${x.id}" ${x.id === v ? 'selected' : ''} ${m ? 'disabled' : ''}>${h(x.nombre)} · ${h(M.nombreAsc(s, x.asc))}${M.bestia(s, x.id)?.retiro != null ? ' (retirada)' : ''}${m ? ` (${h(m.replace(x.nombre + ' ', '').replace(/\.$/, ''))})` : ''}</option>`; }).join('');
  const [a, b] = fuentes.map((i) => M.fuente(s, i)), listo = a && b && a.id !== b.id, m = listo ? M.motivoCruce(s, a, b) : null, usaA = alter.on && p.infraAlteracion, pr = listo && G.compatibilidad(s.config, a, b) > 0 ? M.pronostico(s, a, b, usaA ? { atributo: alter.atributo, mejora: Math.min(alter.mejora, p.alterMax) } : null) : null;
  const act = s.cruces.filter((c) => c.estado === 'gestacion'), fin = s.cruces.filter((c) => c.estado === 'terminado').slice(-15).reverse(), RES = { nacimiento: 'Nació', inviable: 'No fue viable', perdida: 'Pérdida' }, RI = { no: 'Sin riesgo', perdida: 'Con pérdida', retraso: 'Con retraso', danio: 'Con daño', 'sin-consecuencia': 'Sin consecuencias' };
  const [si, no] = [todas.filter((x) => !M.noPuedeCriar(s, x)), todas.filter((x) => M.noPuedeCriar(s, x))], quien = `<p>${si.length ? `<b>Listas (${si.length}):</b> ${si.map((x) => h(x.nombre)).join(', ')}.` : 'Ninguna está lista hoy.'}</p>${no.length ? `<p style="margin-bottom:4px"><b>Todavía no (${no.length}):</b></p><ul class="motivos">${no.map((x) => `<li>${h(M.noPuedeCriar(s, x))}</li>`).join('')}</ul>` : ''}`;
  $('tab-cria').innerHTML = `<div class="mitad"><div class="panel"><h2>Cruce asistido</h2><div class="params" style="grid-template-columns:1fr"><label class="campo">Primera fuente<select data-fu="0">${opF(fuentes[0])}</select></label><label class="campo">Segunda fuente<select data-fu="1">${opF(fuentes[1])}</select></label></div>
  <label class="chk"><input type="checkbox" id="chkAlter" ${usaA ? 'checked' : ''} ${p.infraAlteracion ? '' : 'disabled'}> Alteración dirigida ${p.infraAlteracion ? '' : '(falta la infraestructura; se activa en Acceso genético)'}</label>
  ${usaA ? `<div class="filtros"><label>Atributo<select id="selAA">${opc(K.NOMBRE_ATR, alter.atributo)}</select></label><label>Mejora (hasta ${n(p.alterMax)} %)<input type="number" id="nAM" min="0" max="${p.alterMax}" value="${Math.min(alter.mejora, p.alterMax)}"></label></div>` : ''}
  <p class="nota">Dura ${p.asistidaDuracion} días y bloquea ${p.asistidaBloqueo} días a cada progenitor vivo. Plazas en uso: ${act.filter((c) => c.modo === 'asistida').length} de ${p.asistidaPlazas}.</p>
  ${m ? `<p class="mal">${h(m)}</p>` : ''}${fuentes[0] && fuentes[0] === fuentes[1] ? '<p class="mal">Elige dos fuentes distintas.</p>' : ''}<div class="botones"><button class="go" id="bCruzar" ${listo && !m ? '' : 'disabled'}>Iniciar cruce</button></div>
  ${pr ? `<div class="res"><h3 style="margin-top:0">Qué puede salir</h3><div class="kpis"><div class="kpi"><small>Probabilidad de cría</small><b>${pct(pr.exito)}</b><div class="d">sin contar el riesgo de gestación</div></div><div class="kpi"><small>Compatibilidad</small><b>${pct(pr.compatibilidad)}</b></div><div class="kpi"><small>Parentesco</small><b>${n(pr.F, 2)}</b><div class="d">daño probable: ${pct(pr.danioParentesco)}</div></div><div class="kpi"><small>Supera a ambos en algo</small><b>${pct(pr.supera)}</b></div></div>
   <div class="tabla"><table><thead><tr><th>Atributo</th><th class="num">${h(a.nombre)}</th><th class="num">${h(b.nombre)}</th><th class="num">Cría: rango probable</th></tr></thead><tbody>${ATRIBUTOS.map((k) => `<tr><td>${K.NOMBRE_ATR[k]}</td><td class="num">${a.visible ? rango(a, k) : real ? n(a.potencial[k], 1) : 'muestra'}</td><td class="num">${b.visible ? rango(b, k) : real ? n(b.potencial[k], 1) : 'muestra'}</td><td class="num">${n(pr.atr[k].p10)}–${n(pr.atr[k].p90)}</td></tr>`).join('')}<tr><td>Estabilidad</td><td class="num">${n(a.estabilidad)}</td><td class="num">${n(b.estabilidad)}</td><td class="num">${n(pr.estabilidad.p10)}–${n(pr.estabilidad.p90)}</td></tr></tbody></table></div><p class="nota">Ocho de cada diez crías caen en ese rango. Ascendencia: ${h(M.nombreAsc(s, pr.asc))}.</p></div>` : listo ? '' : '<p class="vacio">Elige dos fuentes para ver el pronóstico.</p>'}</div>
  <div class="panel"><h2>Quién puede criar hoy</h2>${quien}<h2 style="margin-top:22px">Gestaciones</h2>${chkReal()}${act.length ? `<div class="tabla"><table><thead><tr><th>Cruce</th><th>Modo</th><th>Fuentes</th><th>Bloqueo hasta</th><th>Termina</th></tr></thead><tbody>${act.map((c) => `<tr><td>${c.id}</td><td>${c.modo === 'natural' ? 'Natural' : 'Asistida'}</td><td>${c.fuentes.map(nom).join(' y ')}</td><td>${c.bloqueadas.length ? (s.dia < c.liberacion ? `Día ${c.liberacion}: ${c.bloqueadas.map(nom).join(', ')}` : 'Ya libres') : 'Ninguno'}</td><td>Día ${c.fin}</td></tr>`).join('')}</tbody></table></div>` : '<p class="vacio">No hay gestaciones en curso.</p>'}
  <p class="nota">La reproducción natural ocurre sola: ${p.naturalActiva ? `tras ${p.naturalPermanencia} días seguidos en base sin correr, cada pareja compatible tiene ${n(p.naturalProb, 1)} % al día.` : 'está apagada en este escenario.'}</p>
  <h3>Terminadas</h3>${fin.length ? `<div class="tabla"><table><thead><tr><th>Cruce</th><th>Fuentes</th><th>Resultado</th><th>Riesgo</th><th class="num">Parentesco</th></tr></thead><tbody>${fin.map((c) => `<tr><td>${c.id}</td><td>${c.fuentes.map(nom).join(' y ')}</td><td>${RES[c.resultado]}${c.cria ? ' ' + nom(c.cria) : ''}</td><td>${RI[c.riesgo]}</td><td class="num">${n(c.F, 2)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="vacio">Todavía ninguna.</p>'}</div></div>`;
  $('chkAlter').onchange = (e) => { alter.on = e.target.checked; vCria(); }; if ($('selAA')) { $('selAA').onchange = (e) => { alter.atributo = e.target.value; vCria(); }; $('nAM').onchange = (e) => { alter.mejora = G.clamp(Number(e.target.value) || 0, 0, p.alterMax); vCria(); }; }
  $('bCruzar').onclick = () => { const c = hacer({ tipo: 'cruzar', fuentes: [...fuentes], ...(usaA ? { alter: { atributo: alter.atributo, mejora: Math.min(alter.mejora, p.alterMax) } } : {}) }, (c) => `Cruce iniciado. Termina el día ${c.fin}.`); if (c) { fuentes = ['', '']; vCria(); } };
}
$('tab-cria').addEventListener('change', (e) => { if (e.target.dataset.fu) { fuentes[+e.target.dataset.fu] = e.target.value; vCria(); } });

/* ================= Entrenamiento ================= */
let ent = { bestia: '', atributo: 'fuerza', puntos: 5, foco: 'general', dias: null };
function vEntrenar() {
  const p = s.config.p, xs = s.bestias.filter((b) => b.retiro == null).sort((a, b) => M.nivelPotencial(b) - M.nivelPotencial(a)); if (!xs.some((b) => b.id === ent.bestia)) ent.bestia = xs.some((b) => b.id === selId) ? selId : xs[0]?.id ?? ''; ent.dias ??= p.campDias;
  const b = M.bestia(s, ent.bestia), act = s.campamentos.filter((c) => !c.hecho), hechos = s.campamentos.filter((c) => c.hecho).slice(-10).reverse(), mg = b ? M.margen(p, b, ent.atributo) : 0, motivo = M.noPuedeCampamento(s, b), solo = p.politicaRecursos !== 'ninguno', ult = [...s.carreras].reverse().find((r) => Object.keys(r.reparto).length);
  const manual = `<div class="filtros"><label>Atributo<select id="eA">${opc(K.NOMBRE_ATR, ent.atributo)}</select></label><label>Puntos<input type="number" id="eP" min="0.1" step="0.5" value="${ent.puntos}"></label><button id="bAsignar" ${b && s.recursos > 0 && mg > 0 ? '' : 'disabled'}>Asignar</button></div><p class="nota">${b && M.cabe(p, b) < 0.05 ? `${h(b.nombre)} ya llegó a su máximo y no admite más puntos.` : `Puede subir ${n(mg, 1)} puntos más en ${K.NOMBRE_ATR[ent.atributo].toLowerCase()}.`}</p>`;
  $('tab-entrenar').innerHTML = `<div class="mitad"><div class="panel"><h2>Entrenamiento</h2><label class="campo">Bestia<select id="eB">${xs.map((x) => `<option value="${x.id}" ${x.id === ent.bestia ? 'selected' : ''}>${h(x.nombre)} · nivel ${n(M.nivel(x))} · ${M.ESTADOS[M.estado(s, x)]}</option>`).join('')}</select></label>${b ? barrasAtr(b) : ''}
  ${b ? `<p class="nota">Todas llegan gratis al ${n(p.umbralGeneral)} % de su potencial. Desde ahí cada una se especializa con un cupo propio: ${b.nombre} usó ${n(b.avanzadoUsado, 1)} de ${n(M.presupuesto(p, b), 1)}.</p>` : ''}
  <h3>Puntos de entrenamiento</h3><p>Los ganas al correr y solo sirven para mejorar a tus bestias. Cada carrera estándar da ${n(p.recursosSesion, 1)}, además de lo que mejora cada una por haber corrido.</p>
  <label class="campo">Quién los reparte<select id="eR">${opc(K.PARAM.politicaRecursos.opciones, p.politicaRecursos)}</select></label>
  ${solo ? `<p class="nota">${ult ? `Último reparto, día ${ult.dia}: ${Object.entries(ult.reparto).map(([i, g]) => `${nom(i)} +${n(g, 1)}`).join(', ')}.` : 'Se reparten al terminar cada carrera.'}</p>` : `<p><b>${n(s.recursos, 1)}</b> por asignar</p>`}${!solo || s.recursos >= 0.05 ? manual : ''}
  <h3>Enviar a campamento</h3><p>Es gratis y no gasta tus puntos. La bestia no corre ni cría mientras está fuera.${p.campJuvenil ? ' Las juveniles también pueden ir.' : ''}</p><div class="filtros"><label>Foco<select id="eF">${opc({ general: 'General', ...K.NOMBRE_ATR }, ent.foco)}</select></label><label>Días (7 a 21)<input type="number" id="eD" min="7" max="21" value="${ent.dias}"></label><button id="bCamp" ${motivo ? 'disabled' : ''}>Enviar</button></div>${motivo ? `<p class="mal">${h(motivo)}</p>` : ''}<p class="nota">Mejora hasta ${n(p.campGanancia * ent.dias, 1)} puntos en total. No da experiencia.</p></div>
  <div class="panel"><h2>Campamentos</h2>${chkReal()}<p>${act.length} de ${p.campPlazas} plazas en uso</p>${act.length ? `<div class="tabla"><table><thead><tr><th>Bestia</th><th>Foco</th><th>Vuelve</th></tr></thead><tbody>${act.map((c) => `<tr><td>${nom(c.bestia)}</td><td>${K.NOMBRE_ATR[c.foco] || 'General'}</td><td>Día ${c.fin}</td></tr>`).join('')}</tbody></table></div>` : '<p class="vacio">Nadie está en campamento.</p>'}<h3>Terminados</h3>${hechos.length ? `<div class="tabla"><table><thead><tr><th>Bestia</th><th>Foco</th><th>Días</th><th class="num">Ganancia</th></tr></thead><tbody>${hechos.map((c) => `<tr><td>${nom(c.bestia)}</td><td>${K.NOMBRE_ATR[c.foco] || 'General'}</td><td>${c.fin - c.inicio}</td><td class="num">+${n(c.ganancia, 1)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="vacio">Todavía ninguno.</p>'}</div></div>`;
  $('eB').onchange = (e) => { ent.bestia = e.target.value; vEntrenar(); }; $('eR').onchange = (e) => hacer({ tipo: 'parametro', clave: 'politicaRecursos', valor: e.target.value }, 'Reparto cambiado para las próximas carreras.'); if ($('eA')) { $('eA').onchange = (e) => { ent.atributo = e.target.value; vEntrenar(); }; $('eP').onchange = (e) => { ent.puntos = Math.max(0.1, Number(e.target.value) || 1); }; } $('eF').onchange = (e) => { ent.foco = e.target.value; }; $('eD').onchange = (e) => { ent.dias = G.clamp(Math.round(Number(e.target.value)) || 14, 7, 21); vEntrenar(); };
  if ($('bAsignar')) $('bAsignar').onclick = () => hacer({ tipo: 'asignar', bestia: ent.bestia, atributo: ent.atributo, puntos: ent.puntos }, (g) => `+${n(g, 1)} en ${K.NOMBRE_ATR[ent.atributo].toLowerCase()}.`);
  $('bCamp').onclick = () => hacer({ tipo: 'campamento', bestia: ent.bestia, foco: ent.foco, dias: ent.dias }, 'En campamento.');
}

/* ================= Acceso genético ================= */
function vAcceso() {
  const p = s.config.p, L = ['mercadoRaras', 'mercadoExcepcionales', 'infraCrianza', 'infraInvestigacion', 'infraAlteracion', 'infraCompat'], E = Object.values(s.config.especies);
  $('tab-acceso').innerHTML = `<div class="panel"><h2>Desbloqueos</h2><p class="nota">Acciones de laboratorio, sin economía. Quedan registradas en la corrida.</p><div class="elige">${L.map((k) => `<label><input type="checkbox" data-inf="${k}" ${p[k] ? 'checked' : ''}><span>${K.PARAM[k].nombre}<small>${K.PARAM[k].ayuda}</small></span></label>`).join('')}</div></div>
  <div class="panel"><h2>Catálogo provisional</h2><p class="nota">24 especies de referencia. Rango = potencial natural mínimo y máximo de la especie. Coste nominal acumulado: ${n(s.costeNominal, 1)}.</p><div class="tabla"><table><thead><tr><th>Especie</th><th>Familia</th><th>Rareza</th>${ATRIBUTOS.map((k) => `<th class="num" title="${K.NOMBRE_ATR[k]}">${K.CORTO_ATR[k]}</th>`).join('')}<th class="num">Vida</th><th></th></tr></thead><tbody>${E.map((e) => { const a = M.motivoAdquirir(s, e.id, 'ejemplar'), m = M.motivoAdquirir(s, e.id, 'muestra'); return `<tr><td><b>${h(e.nombre)}</b><br><small>${h(e.anatomia)}</small></td><td>${K.FAMILIAS[e.familia]}</td><td>${K.RAREZAS[e.rareza]}</td>${ATRIBUTOS.map((k) => `<td class="num">${n(e.rangos[k][0])}–${n(e.rangos[k][1])}</td>`).join('')}<td class="num">${n(e.vida)}</td><td><button class="mini" data-adq="${h(e.id)}" ${a ? `disabled title="${h(a)}"` : ''}>Ejemplar</button> <button class="mini" data-mue="${h(e.id)}" ${m ? `disabled title="${h(m)}"` : ''}>Muestra</button></td></tr>`; }).join('')}</tbody></table></div></div>
  <div class="panel"><h2>Muestras</h2><p class="nota">Un solo uso. ${p.consumoMuestra === 'nacimiento' ? 'Se gasta cuando nace la cría; si el cruce falla, vuelve a estar disponible.' : 'Se gasta al iniciar el cruce, aunque falle.'}</p>${s.muestras.length ? `<div class="tabla"><table><thead><tr><th>Muestra</th><th>Donante</th><th>Especie</th><th>Estabilidad</th><th>Estado</th></tr></thead><tbody>${s.muestras.map((m) => `<tr><td>${m.id}</td><td>${m.donante}</td><td>${h(M.nombreAsc(s, m.asc))}</td><td>${n(m.estabilidad)}</td><td>${m.estado}</td></tr>`).join('')}</tbody></table></div>` : `<p class="vacio">No hay muestras. ${p.infraInvestigacion ? 'Cómpralas en el catálogo.' : 'Activa la investigación genética para comprarlas.'}</p>`}</div>`;
}
$('tab-acceso').addEventListener('change', (e) => { const k = e.target.dataset.inf; if (k) hacer({ tipo: 'parametro', clave: k, valor: e.target.checked }, `${K.PARAM[k].nombre}: ${e.target.checked ? 'activado' : 'desactivado'}.`); });
$('tab-acceso').addEventListener('click', (e) => { const a = e.target.dataset?.adq, m = e.target.dataset?.mue; if (a) hacer({ tipo: 'adquirir', especie: a }, (b) => `Llegó ${b.nombre}.`); if (m) hacer({ tipo: 'muestra', especie: m }, (x) => `Muestra ${x.id} guardada.`); });

/* ================= Analítica ================= */
function vAnalitica() {
  const W = s.semanas, r = M.resumen(s), xs = filtrar(), P = Object.entries(s.config.perfiles), hist = M.TRAMOS.map(() => 0); for (const b of xs) hist[M.tramoDe(M.nivel(b))]++;
  const cta = {}; for (const b of xs) for (const [e, w] of Object.entries(b.asc)) cta[e] = (cta[e] || 0) + w; const k = (t, v, d = '') => `<div class="kpi"><small>${t}</small><b>${v}</b>${d ? `<div class="d">${d}</div>` : ''}</div>`;
  const ter = s.cruces.filter((c) => c.estado === 'terminado'), alt = s.bestias.filter((b) => b.registro?.alteracion), mut = s.bestias.reduce((a, b) => a + (b.registro?.mutaciones.length || 0), 0), dan = s.bestias.filter((b) => b.registro?.parentescoDanio).length;
  const mejora = s.bestias.filter((b) => b.padres).map((b) => M.nivelPotencial(b) - G.media(b.padres.map((i) => G.media(ATRIBUTOS.map((q) => M.fuente(s, i).potencial[q])))));
  $('tab-analitica').innerHTML = `<div class="panel"><h2>${h(s.config.nombre)}</h2><p class="nota">Una sola corrida, semilla ${s.config.semilla}. Para sacar conclusiones compara varias semillas en Comparar A/B.</p><div class="kpis">${k('Población', r.total, `${r.adquiridas} adquiridas, ${r.nacidas} nacidas`)}${k('Puras e híbridas', `${r.puras} y ${r.hibridas}`, `${r.especies} especies en la ascendencia`)}${k('Nivel medio', n(r.nivel, 1), `potencial ${n(r.potencial, 1)}`)}${k('Asistidas con cría', `${r.asistidasOk} de ${r.asistidas}`)}${k('Naturales con cría', `${r.naturalesOk} de ${r.naturales}`)}${k('Sesiones omitidas', r.omitidas, `${r.sesiones} hechas`)}</div></div>
  <div class="panel" style="margin-top:14px"><div class="grafs"><div id="g1"></div><div id="g2"></div><div id="g3"></div><div id="g4"></div></div></div>
  <div class="panel" style="margin-top:14px"><h2>Mejor formación contra banca</h2><div class="tabla"><table><thead><tr><th>Perfil</th><th class="num">Mejores ${s.config.p.formacion}</th><th class="num">Siguientes ${s.config.p.formacion}</th><th class="num">Reservas listas</th><th class="num">Categoría que supera</th></tr></thead><tbody>${P.map(([q, x]) => `<tr><td>${h(x.nombre)}</td><td class="num">${n(r.top[q], 1)}</td><td class="num">${n(r.banca[q], 1)}</td><td class="num">${r.reservas[q]}</td><td class="num">${r.top[q] == null ? '—' : r.categoria[q] || 'Ninguna'}</td></tr>`).join('')}</tbody></table></div><p class="nota">Solo cuentan las disponibles. Reserva lista: su nota llega al 90 % de la última titular.</p></div>
  <div class="panel" style="margin-top:14px"><h2>Distribución de hoy</h2>${filtrosHTML()}<p class="nota">Los filtros cambian estas gráficas y promedios (${xs.length} bestias), no los totales de arriba.</p><div class="grafs"><div id="g5"></div><div id="g6"></div><div id="g7"></div><div id="g8"></div></div></div>
  <div class="panel" style="margin-top:14px"><h2>Genética y operación</h2><div class="kpis">${k('Mejora media por cría', mejora.length ? (G.media(mejora) >= 0 ? '+' : '−') + n(Math.abs(G.media(mejora)), 2) : '—', 'potencial frente a sus progenitores')}${k('Generación más alta', r.generacion)}${k('Mutaciones', mut)}${k('Daños por parentesco', dan, `parentesco medio ${n(r.F, 3)}`)}${k('Alteraciones', alt.length, `${alt.filter((b) => b.registro.alteracion.danio).length} con daño`)}${k('Estabilidad media', n(r.estabilidad))}${k('Días de bloqueo', r.diasBloqueo)}${k('Uso de plazas', pct(r.usoAsistida), `asistida; natural ${pct(r.usoNatural)}, campamento ${pct(r.usoCampamento)}`)}${k('Exceso de población', r.exceso, `sobre ${s.config.p.capacidadCriadero}`)}${k('Fallos', ter.filter((c) => c.resultado !== 'nacimiento').length, `${ter.filter((c) => c.resultado === 'inviable').length} inviables, ${ter.filter((c) => c.resultado === 'perdida').length} pérdidas`)}</div></div>
  <div class="panel" style="margin-top:14px"><details><summary>Tabla por semana</summary><div class="tabla"><table><thead><tr><th class="num">Semana</th>${Object.values(M.ESTADOS).map((t) => `<th class="num">${t}</th>`).join('')}<th class="num">Gestaciones</th><th class="num">Nivel</th><th class="num">Potencial</th>${P.map(([, x]) => `<th class="num">${h(x.nombre)}</th>`).join('')}<th class="num">Omitidas</th></tr></thead><tbody>${W.map((w) => `<tr><td class="num">${w.semana}</td>${Object.keys(M.ESTADOS).map((q) => `<td class="num">${w.estados[q]}</td>`).join('')}<td class="num">${w.gestaciones}</td><td class="num">${n(w.nivel, 1)}</td><td class="num">${n(w.potencial, 1)}</td>${P.map(([q]) => `<td class="num">${n(w.top[q], 1)}</td>`).join('')}<td class="num">${w.omitidas}</td></tr>`).join('')}</tbody></table></div></details></div>`;
  apiladas($('g1'), { titulo: 'Población por estado', nota: 'Cada bestia cuenta una vez. Las gestaciones van aparte.', series: Object.entries(M.ESTADOS).map(([q, t], i) => ({ nombre: t, color: COL[i], v: W.map((w) => w.estados[q]) })) });
  lineas($('g2'), { titulo: 'Nota de las mejores maduras', nota: 'Las mejores maduras de cada perfil, contando las bloqueadas por cría.', series: P.map(([q, x], i) => ({ nombre: x.nombre, color: COL[i], v: W.map((w) => w.plantel[q]) })) });
  lineas($('g3'), { titulo: 'Desarrollo y potencial', nota: 'Promedio de las activas.', series: [{ nombre: 'Nivel actual', color: COL[0], v: W.map((w) => w.nivel) }, { nombre: 'Potencial', color: COL[1], v: W.map((w) => w.potencial) }] });
  apiladas($('g4'), { titulo: 'Puras e híbridas', nota: 'Incluye retiradas.', series: [{ nombre: 'Puras', color: COL[0], v: W.map((w) => w.puras) }, { nombre: 'Híbridas', color: COL[1], v: W.map((w) => w.hibridas) }] });
  barras($('g5'), { titulo: 'Bestias por nivel actual', filas: M.TRAMOS.map((t, i) => ({ nombre: t === 'fuera' ? 'Fuera de escala' : t, v: hist[i] })) });
  barras($('g6'), { titulo: 'Especies en la ascendencia', nota: 'Un híbrido reparte su unidad entre sus especies.', filas: Object.entries(cta).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([e, v]) => ({ nombre: s.config.especies[e].nombre, v })), dec: 1 });
  barras($('g7'), { titulo: 'Media actual por atributo', filas: ATRIBUTOS.map((q) => ({ nombre: K.NOMBRE_ATR[q], v: G.media(xs.map((b) => b.actual[q])) })), dec: 1, max: 100 });
  barras($('g8'), { titulo: 'Media de potencial por atributo', filas: ATRIBUTOS.map((q) => ({ nombre: K.NOMBRE_ATR[q], v: G.media(xs.map((b) => b.potencial[q])) })), dec: 1, max: 100, color: 'var(--s2)' });
}

/* ================= Comparar ================= */
let cmp = { a: 'EXPLORATORIO', b: 'CRIANZA', semillas: 10, semanas: 26, metrica: 'plantel' };
function vComparar() {
  const A = cfgDe(cmp.a), B = cfgDe(cmp.b), d = diferencias(A, B).filter((x) => x.clave !== 'semanas'), v = (x) => (typeof x === 'boolean' ? (x ? 'sí' : 'no') : x === '' ? 'vacío' : x), nomV = (c, x) => K.PARAM[c]?.opciones?.[x] ?? v(x);
  $('tab-comparar').innerHTML = `<div class="panel"><h2>Comparar dos escenarios</h2><div class="filtros"><label>A<select data-cm="a">${opEsc(cmp.a)}</select></label><label>B<select data-cm="b">${opEsc(cmp.b)}</select></label><label>Semanas<input type="number" data-cm="semanas" min="1" max="260" value="${cmp.semanas}"></label><label>Semillas por escenario<input type="number" data-cm="semillas" min="2" max="60" value="${cmp.semillas}"></label><button class="go" id="bCmp">Comparar</button><span id="prog"></span></div>
  <p class="nota">Las dos usan las mismas semillas y la rutina automática. Para cambiar un solo factor, guarda una copia en Escenario y elígela aquí.</p>${d.length ? `<div class="tabla"><table><thead><tr><th>Lo que cambia</th><th>A</th><th>B</th></tr></thead><tbody>${d.map((x) => `<tr><td>${h(x.nombre)}</td><td>${h(nomV(x.clave, x.a))}</td><td>${h(nomV(x.clave, x.b))}</td></tr>`).join('')}</tbody></table></div>${d.length > 1 ? `<p class="nota">Cambian ${d.length} factores a la vez: la diferencia no se puede atribuir a uno solo.</p>` : ''}` : '<p class="nota">A y B son iguales.</p>'}</div>${comp ? '<div class="panel" id="cmpRes" style="margin-top:14px"></div>' : ''}`;
  $('bCmp').onclick = async () => {
    const L = [A, B].map((c) => { c.p.semanas = cmp.semanas; return c; }), out = []; bloquear(true); $('bPausa').hidden = true; let ult = performance.now();
    try { for (const [i, c] of L.entries()) out.push(await repetir(c, cmp.semillas, async (k, t) => { if (performance.now() - ult > 60 || k === t) { $('prog').innerHTML = `<progress max="${2 * t}" value="${i * t + k}"></progress>`; await pausa(); ult = performance.now(); } })); comp = out; } catch (e) { aviso(e.message, true); }
    bloquear(false); vComparar(); $('cmpRes')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  if (comp) pintarComp();
}
function pintarComp() {
  const T = comp[0].series.nivel.length - 1, fila = (k, m) => { const [a, b] = comp.map((r) => r.series[k][T]), d = m.dec ?? 1, c = (x) => (x.n ? `${n(x.media, d)} <small>(${n(x.p10, d)}–${n(x.p90, d)})${x.n < comp[0].semillas.length ? ` en ${x.n} de ${comp[0].semillas.length} corridas` : ''}</small>` : '—'), dif = a.n && b.n ? b.media - a.media : null; return `<tr><td>${m.nombre}</td><td>${c(a)}</td><td>${c(b)}</td><td class="num">${dif == null ? '—' : (dif > 0 ? '+' : dif < 0 ? '−' : '') + n(Math.abs(dif), d)}</td></tr>`; };
  $('cmpRes').innerHTML = `<h2>Resultado tras ${T} semanas</h2><p class="nota">A: ${h(comp[0].config.nombre)}. B: ${h(comp[1].config.nombre)}. Media de ${comp[0].semillas.length} semillas; entre paréntesis, 8 de cada 10 corridas.</p><div class="botones"><button data-ce="md">Descargar reporte</button><button data-ce="csv">Descargar CSV</button><button data-ce="json">Descargar JSON</button></div><div class="filtros" style="margin-top:14px"><label>Métrica de la gráfica<select id="selMet">${opc(Object.fromEntries(Object.entries(METRICAS).map(([k, m]) => [k, m.nombre])), cmp.metrica)}</select></label></div><div id="gc"></div><div class="tabla" style="margin-top:12px"><table><thead><tr><th>Métrica</th><th>A</th><th>B</th><th class="num">B − A</th></tr></thead><tbody>${Object.entries(METRICAS).map(([k, m]) => fila(k, m)).join('')}</tbody></table></div>`;
  const g = () => lineas($('gc'), { titulo: METRICAS[cmp.metrica].nombre, nota: 'Línea: media. Banda: 8 de cada 10 corridas.', dec: METRICAS[cmp.metrica].dec ?? 1, series: comp.map((r, i) => ({ nombre: `${'AB'[i]} · ${r.config.nombre}`, color: COL[i], v: r.series[cmp.metrica].map((x) => x.media), lo: r.series[cmp.metrica].map((x) => x.p10), hi: r.series[cmp.metrica].map((x) => x.p90) })) }); g();
  $('selMet').onchange = (e) => { cmp.metrica = e.target.value; g(); };
}
$('tab-comparar').addEventListener('change', (e) => { const k = e.target.dataset.cm; if (!k) return; if (k === 'a' || k === 'b') cmp[k] = e.target.value; else { const [a, b] = k === 'semanas' ? [1, 260] : [2, 60]; cmp[k] = G.clamp(Math.round(Number(e.target.value)) || a, a, b); } vComparar(); });
$('tab-comparar').addEventListener('click', (e) => { const t = e.target.dataset?.ce; if (t === 'md') descargar(`criadero-comparacion-${sello()}.md`, X.reporteComparacion(comp), 'text/markdown'); if (t === 'csv') descargar(`criadero-comparacion-${sello()}.csv`, X.csvComparacion(comp), 'text/csv'); if (t === 'json') descargar(`criadero-comparacion-${sello()}.json`, JSON.stringify({ format: 'chimera-criadero-comparacion-v1', modelo: K.MODELO, generado: new Date().toISOString(), escenarios: comp }), 'application/json'); });

/* ================= Escenario ================= */
let abiertos = new Set(['Calendario']), espSel = 'tarno', baseSel = '', notaImp = '';
const ORIG = { acuerdo: 'Acuerdo', referencia: 'Referencia', propuesta: 'Propuesta' };
function vEscenario() {
  const c = borrador, err = K.validarConfig(c), E = new Map(err.map((e) => [e.ruta, e.mensaje])), campo = (d) => {
    const v = c.p[d.clave], q = `data-p="${d.clave}" id="p-${d.clave}"`, i = d.opciones ? `<select ${q}>${opc(d.opciones, v)}</select>` : d.booleano ? `<input type="checkbox" ${q} ${v ? 'checked' : ''}>` : d.texto ? `<input type="text" ${q} value="${h(v)}">` : `<input type="number" ${q} min="${d.min}" max="${d.max}" step="${d.entero ? 1 : 'any'}" value="${v ?? ''}" class="${E.has(d.clave) ? 'err' : ''}">`;
    return `<div class="param ${v !== d.def ? 'mod' : ''}"><label for="p-${d.clave}">${d.nombre}<span class="origen ${d.origen}">${ORIG[d.origen]}</span></label><div class="v">${i}<span class="nota">${d.unidad || ''}</span></div>${d.ayuda ? `<small>${d.ayuda}</small>` : ''}${E.has(d.clave) ? `<small class="mal">${h(E.get(d.clave))}</small>` : ''}</div>`; };
  const F = Object.keys(K.FAMILIAS), sp = c.especies[espSel] || Object.values(c.especies)[0], cam = diferencias(s.config, c);
  const pesos = (t, ref) => `<div class="tabla"><table class="matriz-c"><thead><tr><th></th>${ATRIBUTOS.map((k) => `<th>${K.CORTO_ATR[k]}</th>`).join('')}${t === 'programas' ? '<th>Intensidad</th>' : ''}</tr></thead><tbody>${Object.keys(ref).map((q) => `<tr><td>${ref[q].nombre}</td>${ATRIBUTOS.map((k) => `<td><input type="number" step="0.05" min="0" aria-label="${ref[q].nombre}, ${K.NOMBRE_ATR[k]}" data-w="${t}|${q}|${k}" value="${c[t][q].peso[k] ?? ''}" placeholder="–"></td>`).join('')}${t === 'programas' ? `<td><input type="number" step="0.1" min="0.1" data-int="${q}" value="${c.programas[q].intensidad}"></td>` : ''}</tr>`).join('')}</tbody></table></div>`;
  $('tab-escenario').innerHTML = `<div class="panel"><h2>Condiciones del experimento</h2><div class="filtros"><label>Partir de<select id="selBase"><option value="">Elige un escenario…</option>${opEsc(baseSel, false)}</select></label><label>Nombre<input type="text" id="cNombre" value="${h(c.nombre)}" maxlength="80"></label><label>Semilla<input type="number" id="cSem" min="0" step="1" value="${c.semilla}"></label></div>${c.descripcion ? `<p class="nota">${h(c.descripcion)}</p>` : ''}
  <p>${err.length ? `<span class="mal">Hay ${err.length} valores por corregir: ${h(err.slice(0, 3).map((e) => e.mensaje).join(' '))}</span>` : cam.length || c.semilla !== s.config.semilla ? `Cambios sin aplicar: ${h(cam.map((x) => x.nombre).join(', ') || 'semilla')}.` : 'Sin cambios respecto a la corrida actual.'}</p>
  <div class="botones"><button class="go" id="bAplicar" ${err.length ? 'disabled' : ''}>Aplicar y empezar de cero</button><button id="bEnCurso" ${err.length || !cam.length || cam.some((x) => !K.PARAM[x.clave]) || c.semilla !== s.config.semilla ? 'disabled' : ''}>Aplicar sin reiniciar</button><button id="bGuardarEsc" ${err.length ? 'disabled' : ''}>Guardar como mío</button>${baseSel.startsWith('p:') ? '<button id="bBorrarEsc">Eliminar de los míos</button>' : ''}<button id="bDefecto">Valores por defecto</button><button id="bExpCfg" ${err.length ? 'disabled' : ''}>Exportar escenario</button><button id="bImpCfg">Importar</button><input type="file" id="fCfg" accept=".json" hidden></div>${notaImp}
  <p class="nota"><span class="origen acuerdo">Acuerdo</span> regla del GDD. <span class="origen">Referencia</span> valor de prueba que dan los documentos. <span class="origen propuesta">Propuesta</span> lo puso el desarrollo porque está abierto. La marca ámbar señala lo que difiere del valor por defecto.</p>
  ${K.GRUPOS.map((g) => `<details class="gr" data-g="${g}" ${abiertos.has(g) ? 'open' : ''}><summary>${g}</summary><div class="params">${K.PARAMS.filter((d) => d.grupo === g).map(campo).join('')}</div></details>`).join('')}
  <details class="gr" data-g="Matriz" ${abiertos.has('Matriz') ? 'open' : ''}><summary>Compatibilidad entre familias (%)</summary><div class="tabla"><table class="matriz-c"><thead><tr><th></th>${F.map((f) => `<th>${K.FAMILIAS[f]}</th>`).join('')}</tr></thead><tbody>${F.map((a, i) => `<tr><td>${K.FAMILIAS[a]}</td>${F.map((b, j) => (i === j ? `<td>${n(c.p.compatFamilia)}</td>` : j > i ? `<td><input type="number" min="0" max="100" aria-label="${K.FAMILIAS[a]} con ${K.FAMILIAS[b]}" data-co="${K.claveFam(a, b)}" value="${Math.round(c.compat[K.claveFam(a, b)] * 100)}"></td>` : `<td>${n(c.compat[K.claveFam(a, b)] * 100)}</td>`)).join('')}</tr>`).join('')}</tbody></table></div></details>
  <details class="gr" data-g="Programas" ${abiertos.has('Programas') ? 'open' : ''}><summary>Desarrollo que da cada programa</summary>${pesos('programas', K.PROGRAMAS)}<p class="nota">Vacío = usa "Peso de los demás atributos".</p></details>
  <details class="gr" data-g="Perfiles" ${abiertos.has('Perfiles') ? 'open' : ''}><summary>Perfiles de carrera y categorías</summary>${pesos('perfiles', K.PERFILES)}<div class="filtros" style="margin-top:12px">${c.categorias.map((x, i) => `<label>Categoría ${i + 1}<input type="number" data-cat="${i}" value="${x}"></label>`).join('')}</div></details>
  <details class="gr" data-g="Especies" ${abiertos.has('Especies') ? 'open' : ''}><summary>Catálogo de especies</summary><div class="filtros"><label>Especie<select id="selEsp">${opc(Object.fromEntries(Object.values(c.especies).map((e) => [e.id, `${e.nombre} · ${K.RAREZAS[e.rareza]}`])), sp.id)}</select></label><label>Rareza<select data-es="rareza">${opc(K.RAREZAS, sp.rareza)}</select></label><label>Vida (carga)<input type="number" data-es="vida" value="${sp.vida}"></label><label>Maduración (días)<input type="number" data-es="maduracion" value="${sp.maduracion}"></label><label>Estabilidad<input type="number" data-es="estabilidad" value="${sp.estabilidad}"></label></div><div class="tabla"><table class="matriz-c"><thead><tr><th>Potencial</th>${ATRIBUTOS.map((k) => `<th>${K.CORTO_ATR[k]}</th>`).join('')}</tr></thead><tbody>${['Mínimo', 'Máximo'].map((t, i) => `<tr><td>${t}</td>${ATRIBUTOS.map((k) => `<td><input type="number" min="0" max="100" aria-label="${t} de ${K.NOMBRE_ATR[k]}" data-ra="${k}|${i}" value="${sp.rangos[k][i]}"></td>`).join('')}</tr>`).join('')}</tbody></table></div></details></div>`;
  $('selBase').onchange = (e) => { if (!e.target.value) return; baseSel = e.target.value; borrador = cfgDe(baseSel); notaImp = ''; vEscenario(); };
  $('cNombre').onchange = (e) => { c.nombre = e.target.value.trim() || 'Sin nombre'; vEscenario(); }; $('cSem').onchange = (e) => { c.semilla = e.target.value === '' ? NaN : Number(e.target.value); vEscenario(); };
  $('bAplicar').onclick = () => { if (s.dia > 0 && !confirm('Esto empieza una corrida nueva desde el día 0. ¿Seguir?')) return; if (cam.length && K.PRESETS.some((p) => p.nombre === c.nombre) && diferencias(K.configDe(K.PRESETS.find((p) => p.nombre === c.nombre).id), c).length) c.nombre += ' (modificado)'; nueva(c); notaImp = ''; pintar(); aviso('Corrida nueva en el día 0.'); };
  $('bEnCurso').onclick = () => {
    // el orden importa: se prueba cada cambio y los que dependen de otro se reintentan
    let q = cam.map((x) => x.clave), av = true; while (q.length && av) { av = false; for (const k of [...q]) try { M.hacer(s, { tipo: 'parametro', clave: k, valor: c.p[k] }); q = q.filter((x) => x !== k); av = true; } catch (e) { /* se reintenta */ } }
    guardar(); borrador = K.clonar(s.config); pintar(); aviso(q.length ? 'Algunos cambios no se pudieron aplicar en curso. Aplícalos empezando de cero.' : 'Cambios aplicados desde hoy.', q.length > 0); };
  $('bGuardarEsc').onclick = () => { const x = K.clonar(c); if (K.PRESETS.some((p) => p.nombre === x.nombre)) x.nombre += ' (copia)'; let id = 'MIO-' + x.nombre.toUpperCase().normalize('NFD').replace(/[^A-Z0-9]+/g, '-').slice(0, 40); x.id = id; const i = propios.findIndex((p) => p.id === id); if (i >= 0) { if (!confirm(`Ya tienes "${propios[i].nombre}". ¿Reemplazarlo?`)) return; propios[i] = x; } else propios.push(x); if (guardarLS(CLAVE_ESC, propios)) { borrador = K.clonar(x); baseSel = 'p:' + id; vEscenario(); aviso(`Guardado como "${x.nombre}". Ya puedes compararlo.`); } };
  if ($('bBorrarEsc')) $('bBorrarEsc').onclick = () => { const x = propios.find((p) => 'p:' + p.id === baseSel); if (!x || !confirm(`¿Eliminar "${x.nombre}"?`)) return; propios = propios.filter((p) => p !== x); guardarLS(CLAVE_ESC, propios); for (const k of ['a', 'b']) if (cmp[k] === baseSel) cmp[k] = 'actual'; baseSel = ''; vEscenario(); };
  $('bDefecto').onclick = () => { borrador = K.configBase(); baseSel = ''; vEscenario(); };
  $('bExpCfg').onclick = () => descargar(`criadero-escenario-${c.id}-${sello()}.json`, JSON.stringify(X.exportarConfig(c), null, 1), 'application/json');
  $('bImpCfg').onclick = () => $('fCfg').click(); $('fCfg').onchange = (e) => importar(e.target.files[0]);
  $('selEsp').onchange = (e) => { espSel = e.target.value; vEscenario(); };
  document.querySelectorAll('details.gr').forEach((d) => (d.ontoggle = () => (d.open ? abiertos.add(d.dataset.g) : abiertos.delete(d.dataset.g))));
}
$('tab-escenario').addEventListener('change', (e) => {
  const t = e.target, D = t.dataset, c = borrador, num = t.value === '' ? NaN : Number(t.value), sp = c.especies[espSel] || Object.values(c.especies)[0];
  if (D.p) { const d = K.PARAM[D.p]; c.p[D.p] = d.booleano ? t.checked : d.opciones || d.texto ? t.value : num; } else if (D.co) c.compat[D.co] = num / 100; else if (D.w) { const [a, q, k] = D.w.split('|'); if (t.value === '') delete c[a][q].peso[k]; else c[a][q].peso[k] = num; } else if (D.int) c.programas[D.int].intensidad = num; else if (D.cat) c.categorias[+D.cat] = num; else if (D.es) sp[D.es] = D.es === 'rareza' ? t.value : num; else if (D.ra) { const [k, i] = D.ra.split('|'); sp.rangos[k][+i] = num; } else return;
  const y = scrollY, foco = t.id; vEscenario(); scrollTo(0, y); if (foco) $(foco)?.focus({ preventScroll: true });
});
async function importar(f) {
  if (!f) return;
  try {
    const r = X.importar(await archivo(f));
    if (r.tipo === 'resultado') { if (s.dia > 0 && !confirm('Esto reemplaza la corrida actual por la del archivo. ¿Seguir?')) return; s = r.s; borrador = K.clonar(s.config); selId = s.bestias[0].id; formSel = null; fuentes = ['', '']; ultimaCarrera = null; tiempoLab = null; guardar(); pintar(); return aviso(r.exacto ? 'Corrida importada. Se volvió a calcular y da exactamente lo mismo.' : 'Se importó y recalculó, pero no coincide con los datos del archivo: puede estar editado.', !r.exacto); }
    borrador = r.config; baseSel = ''; notaImp = `<div class="panel" style="margin:14px 0"><b>Importado en el borrador. Revisa y aplica.</b><ul>${r.avisos.map((a) => `<li>${h(a)}</li>`).join('')}</ul>${r.usados?.length ? `<p>Reconocidos: ${h(r.usados.join('; '))}</p>` : ''}${r.ajenos?.length ? `<p>No compatibles: ${h(r.ajenos.join('; '))}</p>` : ''}</div>`; irA('escenario');
  } catch (e) { aviso(e.message, true); }
}

/* ================= Archivos y pruebas ================= */
const EXP = {
  reporte: ['Reporte para diseñadores', 'Texto con condiciones, evolución y mejores bestias (.md)', () => ['md', X.reporte(s), 'text/markdown']],
  json: ['Corrida completa', 'Semilla, parámetros, acciones, individuos, eventos y serie semanal. Se puede volver a importar (.json)', () => ['json', JSON.stringify(X.exportarJSON(s)), 'application/json']],
  semanal: ['Serie semanal', 'Una fila por semana (.csv)', () => ['csv', X.csvSemanal(s), 'text/csv']],
  individuos: ['Individuos por semana', 'Una fila por bestia y semana, con sus siete atributos (.csv)', () => ['csv', X.csvIndividuos(s), 'text/csv']],
  cruces: ['Cruces', 'Cada cruce con su riesgo, resultado y valores intermedios (.csv)', () => ['csv', X.csvCruces(s), 'text/csv']],
};
function vArchivos() {
  $('tab-archivos').innerHTML = `<div class="mitad"><div class="panel"><h2>Exportar la corrida</h2><p class="nota">${h(s.config.nombre)}, semilla ${s.config.semilla}, día ${s.dia}. Las comparaciones se exportan desde Comparar A/B.</p>${Object.entries(EXP).map(([k, [t, d]]) => `<div class="kv" style="align-items:center;gap:12px"><span><b>${t}</b><br><small class="nota">${d}</small></span><button data-exp="${k}">Descargar</button></div>`).join('')}<h3>Importar</h3><p class="nota">Una corrida, un escenario o un JSON del simulador anterior.</p><button id="bImpT">Elegir archivo</button><input type="file" id="fImpT" accept=".json" hidden></div>
  <div class="panel"><h2>Pruebas controladas</h2><p class="nota">Comprueban las reglas acordadas en este mismo navegador. No tocan tu corrida.</p><button id="bVal">Ejecutar pruebas</button>${pruebas ? `<p>${pruebas.every((p) => p.ok) ? `<span class="ok">${pruebas.length} de ${pruebas.length} pasan</span>` : `<span class="mal">Fallan ${pruebas.filter((p) => !p.ok).length} de ${pruebas.length}</span>`}</p><div class="tabla"><table><tbody>${pruebas.map((p) => `<tr><td>${p.id}</td><td style="white-space:normal">${h(p.nombre)}${p.error ? `<br><small class="mal">${h(p.error)}</small>` : ''}</td><td class="${p.ok ? 'ok' : 'mal'}">${p.ok ? 'Pasa' : 'Falla'}</td></tr>`).join('')}</tbody></table></div>` : ''}</div></div>`;
  $('bImpT').onclick = () => $('fImpT').click(); $('fImpT').onchange = (e) => importar(e.target.files[0]);
  $('bVal').onclick = async () => { $('bVal').disabled = true; $('bVal').textContent = 'Ejecutando…'; await pausa(); await pausa(); pruebas = validar(); vArchivos(); };
}
$('tab-archivos').addEventListener('click', (e) => { const k = e.target.dataset?.exp; if (!k) return; const [ext, txt, tipo] = EXP[k][2](); descargar(`criadero-${k}-${s.config.id}-s${s.config.semilla}-d${s.dia}-${sello()}.${ext}`, txt, tipo); });

cargar(); $('nSem').value = 12; pintar(); if (avisoInicial) { aviso(avisoInicial, true); $('aviso').classList.remove('mal'); }
