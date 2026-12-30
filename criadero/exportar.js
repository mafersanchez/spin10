// Chimera · Laboratorio de criadero — exportación e importación (módulo puro).
import * as K from './catalogo.js';
import * as M from './motor.js';
import * as G from './genetica.js';
import { METRICAS, diferencias } from './comparar.js';
const { ATRIBUTOS } = K;
export const FORMATO_CONFIG = 'chimera-criadero-config-v1';

const celda = (v) => { if (v == null) return ''; let t = typeof v === 'number' ? String(+v.toFixed(4)) : String(v); if (typeof v === 'string' && /^[=+\-@\t]/.test(t)) t = "'" + t; return /[",;\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
/** CSV con coma, punto decimal y BOM (Excel lo abre en UTF-8). */
export const csv = (filas) => { if (!filas.length) return '\ufeff'; const c = Object.keys(filas[0]); return '\ufeff' + [c.join(','), ...filas.map((f) => c.map((k) => celda(f[k])).join(','))].join('\r\n') + '\r\n'; };
const cond = (s) => ({ escenario: s.config.id, semilla: s.config.semilla, modelo: s.modelo });

export function exportarJSON(s) {
  return { format: M.FORMATO, modelo: s.modelo, generado: new Date().toISOString(), experimental: true, semilla: s.configInicial.semilla, configInicial: s.configInicial, config: s.config, estadoInicial: M.crear(s.configInicial).bestias, acciones: s.acciones,
    dia: s.dia, resumen: M.resumen(s), individuos: s.bestias, muestras: s.muestras, cruces: s.cruces, campamentos: s.campamentos, carreras: s.carreras, eventos: s.eventos, serieSemanal: s.semanas, individuosPorSemana: s.individuos };
}
export const exportarConfig = (c) => ({ format: FORMATO_CONFIG, modelo: K.MODELO, config: c });

const plano = (x, pre = '') => Object.entries(x).reduce((o, [k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.assign(o, plano(v, pre + k + '_')) : Array.isArray(v) ? Object.assign(o, Object.fromEntries(v.map((y, i) => [pre + k + '_' + (k === 'hist' ? M.TRAMOS[i] : i), y]))) : Object.assign(o, { [pre + k]: v })), {});
export const csvSemanal = (s) => csv(s.semanas.map((w) => ({ ...cond(s), ...plano(w) })));
export function csvIndividuos(s) {
  const m = new Map(s.bestias.map((b) => [b.id, b]));
  return csv(s.individuos.map((f) => {
    const b = m.get(f.id);
    return { ...cond(s), semana: f.semana, id: f.id, nombre: b.nombre, ascendencia: M.nombreAsc(s, b.asc), familia: M.familiaDe(s, b), pureza: G.esPuro(b.asc) ? 'pura' : 'híbrida', origen: b.origen, generacion: b.gen, padre_1: b.padres?.[0] ?? '', padre_2: b.padres?.[1] ?? '', parentesco_F: b.F, estado: f.estado, nivel_actual: f.nivel, nivel_potencial: M.nivelPotencial(b),
      ...Object.fromEntries(ATRIBUTOS.map((k, i) => ['actual_' + k, f.actual[i]])), ...Object.fromEntries(ATRIBUTOS.map((k) => ['potencial_' + k, b.potencial[k]])), estabilidad: b.estabilidad, experiencia: f.experiencia, carga: f.carga, vida: b.vida, nacio_dia: b.nacio, madura_dia: b.madura };
  }));
}
export function csvCruces(s) {
  return csv(s.cruces.map((c) => {
    const b = c.cria && M.bestia(s, c.cria), r = b?.registro, n = (k) => (r ? G.media(Object.values(r.pasos[k])) : null);
    return { ...cond(s), id: c.id, modo: c.modo, fuente_1: c.fuentes[0], fuente_2: c.fuentes[1], dia_inicio: c.inicio, dia_fin: c.finReal ?? '', parentesco_F: c.F, compatibilidad: c.compatibilidad, viabilidad: c.viabilidad, riesgo: c.riesgo ?? '', estado: c.estado, resultado: c.resultado ?? '', cria: c.cria ?? '',
      potencial_herencia: n('herencia'), potencial_mutacion: n('mutacion'), potencial_parentesco_y_riesgo: n('parentesco'), potencial_alteracion: n('alteracion'), potencial_final: n('limites'), estabilidad: b?.estabilidad ?? null, mutaciones: r?.mutaciones.length ?? null, danio_por_parentesco: r ? (r.parentescoDanio ? 'sí' : 'no') : '', alteracion_atributo: c.alter?.atributo ?? '', alteracion_antes: r?.alteracion?.efecto.antes ?? null, alteracion_despues: r?.alteracion?.efecto.despues ?? null, alteracion_danio: r?.alteracion ? (r.alteracion.danio ? 'sí' : 'no') : '' };
  }));
}
export function csvComparacion(rs) {
  const out = [];
  for (const r of rs) for (let t = 0; t < r.series.nivel.length; t++) { const f = { escenario: r.config.id, semillas: `${r.semillas[0]}-${r.semillas.at(-1)}`, corridas: r.semillas.length, modelo: K.MODELO, semana: t }; for (const k of Object.keys(METRICAS)) { const x = r.series[k][t]; f[k + '_media'] = x.media; f[k + '_p10'] = x.p10; f[k + '_p90'] = x.p90; f[k + '_n'] = x.n; } out.push(f); }
  return csv(out);
}

const n1 = (x, d = 1) => (x == null ? '—' : x.toFixed(d).replace('.', ','));
const cambios = (c) => { const b = K.configBase(), d = diferencias(b, c).filter((x) => x.clave !== 'semanas'); return d.length ? d.map((x) => `- ${x.nombre}: ${typeof x.b === 'boolean' ? (x.b ? 'sí' : 'no') : (K.PARAM[x.clave]?.opciones?.[x.b] ?? (x.b === '' ? '(vacío)' : x.b))} (por defecto: ${typeof x.a === 'boolean' ? (x.a ? 'sí' : 'no') : (K.PARAM[x.clave]?.opciones?.[x.a] ?? (x.a === '' ? '(vacío)' : x.a))})`).join('\n') : '- Ninguno: todo por defecto.'; };
/** Reporte en Markdown de la corrida actual, para pasarlo a los diseñadores. */
export function reporte(s) {
  const r = M.resumen(s), P = s.config.perfiles, tasa = (a, b) => (b ? `${a} de ${b} (${Math.round((100 * a) / b)} %)` : 'ninguno'), hitos = [...new Set([0, 6, 12, 26, 52, s.semanas.length - 1])].filter((w) => w < s.semanas.length).sort((a, b) => a - b);
  const mej = [...s.bestias].sort((a, b) => M.nivelPotencial(b) - M.nivelPotencial(a)).slice(0, 8);
  return `# Laboratorio de criadero · ${s.config.nombre}

Modelo ${s.modelo} · semilla ${s.config.semilla} · día ${s.dia} (semana ${n1(s.dia / 7)}). Cifras experimentales de una sola corrida: para conclusiones, comparar varias semillas.

## Condiciones que cambian respecto a los valores por defecto
${cambios(s.config)}

## Estado
- Población: ${r.total} (${r.adquiridas} adquiridas, ${r.nacidas} nacidas; ${r.puras} puras, ${r.hibridas} híbridas).
- Estados: ${Object.entries(M.ESTADOS).map(([k, t]) => `${t.toLowerCase()} ${r.estados[k]}`).join(', ')}. Gestaciones activas: ${r.gestaciones}.
- Nivel medio de las activas: ${n1(r.nivel)}; potencial medio: ${n1(r.potencial)}. Generación más alta: ${r.generacion}.
- Crianza asistida: ${tasa(r.asistidasOk, r.asistidas)} con nacimiento. Natural: ${tasa(r.naturalesOk, r.naturales)}.
- Sesiones: ${r.sesiones} (${r.competiciones} competiciones, ${r.ganadas} ganadas); omitidas por falta de bestias: ${r.omitidas}.

## Evolución
| Semana | Activas | Disponibles | Nivel | Potencial | ${Object.values(P).map((x) => 'Nota ' + x.nombre.toLowerCase()).join(' | ')} | Omitidas |
|---|---|---|---|---|${Object.keys(P).map(() => '---|').join('')}---|
${hitos.map((w) => { const x = s.semanas[w]; return `| ${w} | ${x.vivas} | ${x.estados.disponible} | ${n1(x.nivel)} | ${n1(x.potencial)} | ${Object.keys(P).map((k) => n1(x.top[k])).join(' | ')} | ${x.omitidas} |`; }).join('\n')}

La nota es la media de la mejor formación disponible en cada perfil. "—" significa que había menos de cuatro bestias disponibles.

## Bestias con mayor potencial (valor real, diagnóstico)
| Id | Nombre | Ascendencia | Gen. | Nivel | Potencial | ${ATRIBUTOS.map((k) => K.CORTO_ATR[k]).join(' | ')} | Estado |
|---|---|---|---|---|---|${ATRIBUTOS.map(() => '---|').join('')}---|
${mej.map((b) => `| ${b.id} | ${b.nombre.replace(/\|/g, '/')} | ${M.nombreAsc(s, b.asc)} | ${b.gen} | ${n1(M.nivel(b))} | ${n1(M.nivelPotencial(b))} | ${ATRIBUTOS.map((k) => n1(b.potencial[k], 0)).join(' | ')} | ${M.ESTADOS[M.estado(s, b)]} |`).join('\n')}
`;
}
export function reporteComparacion(rs) {
  const T = Math.min(...rs.map((r) => r.series.nivel.length)) - 1, hitos = [...new Set([6, 12, 26, 52, T])].filter((w) => w <= T).sort((a, b) => a - b);
  return `# Laboratorio de criadero · Comparación

Modelo ${K.MODELO}. Medias de ${rs[0].semillas.length} semillas por escenario; entre paréntesis, percentiles 10 y 90. Datos experimentales.

${rs.map((r, i) => `## ${'ABCDEFGH'[i]} · ${r.config.nombre}\nSemillas ${r.semillas[0]} a ${r.semillas.at(-1)}. Cambios respecto a los valores por defecto:\n${cambios(r.config)}`).join('\n\n')}

${Object.entries(METRICAS).map(([k, m]) => `## ${m.nombre}\n| Semana | ${rs.map((r, i) => 'ABCDEFGH'[i] + ' · ' + r.config.nombre.replace(/\|/g, '/')).join(' | ')} |\n|---|${rs.map(() => '---|').join('')}\n${hitos.map((w) => `| ${w} | ${rs.map((r) => { const x = r.series[k][w], d = m.dec ?? 1; return x.n ? `${n1(x.media, d)} (${n1(x.p10, d)}–${n1(x.p90, d)})${x.n < r.semillas.length ? ` [${x.n} de ${r.semillas.length} corridas]` : ''}` : '—'; }).join(' | ')} |`).join('\n')}`).join('\n\n')}
`;
}

/* ---------------- Importar ---------------- */
// El formato del simulador exploratorio v0.1 no se recibió: se reconocen nombres probables y se informa el resto.
const ALIAS = { semanas: ['weeks', 'horizonte', 'horizon', 'duracionsemanas', 'semanastotales'], sesionesSemana: ['sessionsperweek', 'sesionesporsemana', 'carrerassemana', 'carrerasporsemana', 'racesperweek'], duracionLarga: ['longsession', 'sesionlarga', 'duracionlargamin'], duracionEstandar: ['standardsession', 'sesionestandar', 'duracionmin'], largaCada: ['longevery', 'sesionlargacada', 'largacadasemanas'], poblacionInicial: ['initialpopulation', 'bestiasiniciales', 'initialbeasts', 'inicial'], regaloSemana: ['giftweek', 'semanaregalo'], compraCada: ['purchaseevery', 'buyevery', 'compracadasemanas', 'intervalocompra'], asistidaDuracion: ['assistedduration', 'assisteddays', 'diasasistida', 'duracionasistida'], asistidaBloqueo: ['assistedblock', 'assistedlock', 'bloqueoasistida'], asistidaPlazas: ['assistedslots', 'plazasasistida', 'plazasasistidas'], naturalDuracion: ['naturalduration', 'naturaldays', 'diasnatural', 'duracionnatural'], naturalBloqueo: ['naturalblock', 'naturallock', 'bloqueonatural'], naturalPermanencia: ['naturalstay', 'permanencia', 'diasenbase'], naturalPlazas: ['naturalslots', 'plazasnatural', 'plazasnaturales'], naturalProb: ['naturalprobability', 'probabilidadnatural', 'probnatural'], riesgoAsistida: ['assistedrisk', 'riesgo', 'risk', 'probabilidadriesgo'], riesgoNatural: ['naturalrisk'], vidaUnica: ['vida', 'lifespan', 'vidadeportiva', 'careerload', 'cargamaxima'], mutacion: ['mutation', 'mutationrate', 'probabilidadmutacion'], formacion: ['teamsize', 'formationsize', 'tamanoformacion'] };
const limpio = (k) => k.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const PORC = new Set(['naturalProb', 'riesgoAsistida', 'riesgoNatural', 'mutacion']);
function importarV01(d) {
  const mapa = new Map(); for (const p of K.PARAMS) mapa.set(limpio(p.clave), p.clave); for (const [k, xs] of Object.entries(ALIAS)) for (const x of xs) mapa.set(x, k);
  const c = K.configBase({ id: 'IMPORTADO', nombre: 'Importado del simulador anterior' }), usados = [], ajenos = [];
  const ver = (o, pre, prof) => { for (const [k, v] of Object.entries(o)) {
    if (v && typeof v === 'object' && !Array.isArray(v)) { if (prof < 4) ver(v, pre + k + '.', prof + 1); else ajenos.push(pre + k); continue; }
    if (/^(semilla|seed)$/.test(limpio(k)) && Number.isInteger(v) && v >= 0) { c.semilla = v; usados.push(`${pre}${k} → semilla`); continue; }
    const clave = mapa.get(limpio(k)), def = clave && K.PARAM[clave]; if (!def || typeof v !== typeof def.def) { ajenos.push(pre + k); continue; }
    const val = PORC.has(clave) && typeof v === 'number' && v > 0 && v < 1 ? v * 100 : v, prev = c.p[clave]; c.p[clave] = val;
    if (K.validarConfig(c).some((e) => e.ruta === clave)) { c.p[clave] = prev; ajenos.push(`${pre}${k} (valor fuera de rango)`); } else usados.push(`${pre}${k} → ${def.nombre}${val !== v ? ` (${v} leído como ${val} %)` : ''}`);
  } };
  ver(d, '', 0); return { config: c, usados, ajenos };
}
const ANTES_04 = { gananciaSesion: 0.8, campGanancia: 2.5 };
const ANTES_03 = { gananciaSesion: 0.8, umbralGeneral: 90, campGanancia: 1.5, topeAdquisicion: 88 };
const ANTES_02 = { campGanancia: 1.5, sesionesSemana: 3, umbralGeneral: 70, gananciaSesion: 1.4 };
const ANTES = { 'criadero-lab-0.1': { p: { ...ANTES_02, categoria: 2, politicaRecursos: 'mejor', campGanancia: 0.6 }, categorias: [30, 40, 50, 60, 70, 80] }, 'criadero-lab-0.2': { p: ANTES_02, categorias: null }, 'criadero-lab-0.3': { p: { ...ANTES_03, premioRetiro: 8 }, categorias: null }, 'criadero-lab-0.3.1': { p: ANTES_03, categorias: null }, 'criadero-lab-0.4': { p: ANTES_04, categorias: null } };
/** Valores que traía el escenario PROGRESION en la 0.3 y la 0.3.1: si nadie los tocó, pasan a los de ahora. */
const PROGRESION_03 = { mejoraAdquisicion: 45, mejoraCria: 50 };
/** Pasa una configuración de otra versión a la actual: completa lo que falta, quita lo que ya no existe y cambia los valores por defecto que cambiaron (no los que eligió la persona). */
export function migrar(c, modelo = K.MODELO) {
  const base = K.configBase(), avisos = [], p = { ...base.p }, v = ANTES[modelo], x = { ...base, ...c, id: String(c?.id || 'IMPORTADO'), nombre: String(c?.nombre || c?.id || 'Importado'), descripcion: String(c?.descripcion || ''), p };
  for (const [k, y] of Object.entries(c?.p || {})) if (!Object.hasOwn(K.PARAM, k)) avisos.push(`Parámetro desconocido: ${k}`); else if (!(v && Object.hasOwn(v.p, k) && v.p[k] === y)) p[k] = y;
  // hasta la 0.6 la persona repartía los puntos de retiro en este escenario; ahora lo hace el administrador
  if (x.id === 'PROGRESION' && /^criadero-lab-0\.[3-6]/.test(modelo) && p.premioAuto === false) p.premioAuto = true;
  if (x.id === 'PROGRESION' && ['criadero-lab-0.3', 'criadero-lab-0.3.1'].includes(modelo)) { const n = K.configDe('PROGRESION').p; for (const [k, y] of Object.entries(PROGRESION_03)) if (p[k] === y) p[k] = n[k]; }
  for (const y of K.PARAMS) if (!Object.hasOwn(c?.p || {}, y.clave)) avisos.push(`Falta "${y.nombre}": se usa ${y.def === '' ? 'vacío' : y.def === true ? 'sí' : y.def === false ? 'no' : y.def}`);
  if (v && JSON.stringify(x.categorias) === JSON.stringify(v.categorias)) x.categorias = [...base.categorias];
  return { config: x, avisos };
}
/** Condiciones vigentes de una corrida guardada: las iniciales más los parámetros que se cambiaron en curso. */
export function condicionesDe(configInicial, acciones = []) {
  const c = K.clonar(configInicial); for (const a of acciones) if (a?.tipo === 'parametro') c.p[a.clave] = a.valor; return c;
}
/**
 * Lee un JSON exportado. Devuelve {tipo:'resultado', s, exacto} | {tipo:'config', config, avisos, usados?, ajenos?}.
 * Un resultado no se copia: se vuelve a correr desde su semilla y sus acciones, y se comprueba que dé lo mismo.
 */
export function importar(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('El archivo no es un JSON del laboratorio.');
  const revisar = (c) => { const e = K.validarConfig(c); if (e.length) throw new Error('Configuración inválida: ' + e.slice(0, 4).map((x) => x.mensaje).join(' ')); return c; };
  const completar = (c) => { const r = migrar(c, d.modelo); revisar(r.config); return r; };
  if (d.format === M.FORMATO) {
    if (d.modelo !== K.MODELO) { const r = completar(d.configInicial || d.config); r.avisos.unshift(`El archivo es del modelo ${d.modelo}: solo se importó su configuración.`); return { tipo: 'config', ...r }; }
    if (!Array.isArray(d.acciones)) throw new Error('El archivo no trae la lista de acciones.');
    const s = M.reproducir(revisar(d.configInicial), d.acciones), exacto = JSON.stringify(s.bestias) === JSON.stringify(d.individuos) && s.dia === d.dia && JSON.stringify(s.semanas) === JSON.stringify(d.serieSemanal);
    return { tipo: 'resultado', s, exacto };
  }
  if (d.format === FORMATO_CONFIG) return { tipo: 'config', ...completar(d.config) };
  if (typeof d.format === 'string' && d.format.startsWith('chimera-racelab')) throw new Error('Este es un resultado del laboratorio de carreras: se importa en la pestaña Carrera.');
  const r = importarV01(d); if (!r.usados.length) throw new Error('No reconocí ningún parámetro en ese archivo.');
  revisar(r.config);
  return { tipo: 'config', config: r.config, avisos: ['El motor anterior era escalar: los parámetros coinciden, pero los resultados no son equivalentes.', 'Los siete atributos por especie salen del catálogo de este laboratorio.'], usados: r.usados, ajenos: r.ajenos };
}
