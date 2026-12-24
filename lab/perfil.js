// Chimera · Race Lab — prueba inicial y perfil personal (módulo puro).
// Criterio de Mafer (24-dic): los parámetros deben ser relativos a cada persona. Esta prueba mide su punto de
// partida y el perfil resultante ajusta las referencias, la tolerancia y el nivel máximo de cualquier escenario.
import { clone, MODEL_VERSION, factores, factorNivel } from './motor.js';

export const FORMATO_PERFIL = 'chimera-racelab-perfil-v1';

/**
 * Fases de la prueba (~9 min). medir: qué se calcula con las muestras de la fase (se descartan los primeros
 * descarte_s segundos para dar tiempo a estabilizarse). La escalera puede terminar antes con "no aguanto".
 */
export const PROTOCOLO = [
  { id: 'calentar', dur_s: 60, nivel: 1, postura: 'seated', texto: 'Calentamiento. Sentada, nivel 1, ritmo suave.' },
  { id: 'sentada', dur_s: 120, nivel: 2, postura: 'seated', medir: 'cadSentada', descarte_s: 30, texto: 'Nivel 2, sentada. Pedalea a tu ritmo cómodo, el que podrías mantener mucho rato.' },
  { id: 'de-pie', dur_s: 60, nivel: 2, postura: 'standing', medir: 'cadPie', descarte_s: 15, texto: 'Sigue en nivel 2 y ponte de pie. Pedalea a tu ritmo cómodo de pie.' },
  { id: 'n1', dur_s: 45, nivel: 1, postura: 'seated', escalera: true, descarte_s: 15, texto: 'Siéntate. Escalera de niveles: nivel 1, 45 segundos.' },
  { id: 'n2', dur_s: 45, nivel: 2, postura: 'seated', escalera: true, descarte_s: 15, texto: 'Sube a nivel 2. Si no puedes sostenerlo, pulsa "No aguanto este nivel".' },
  { id: 'n3', dur_s: 45, nivel: 3, postura: 'seated', escalera: true, descarte_s: 15, texto: 'Sube a nivel 3. Si no puedes sostenerlo, pulsa "No aguanto este nivel".' },
  { id: 'n4', dur_s: 45, nivel: 4, postura: 'seated', escalera: true, descarte_s: 15, texto: 'Sube a nivel 4. Si no puedes sostenerlo, pulsa "No aguanto este nivel".' },
  { id: 'reaccion', dur_s: 60, nivel: 1, postura: 'seated', medir: 'reaccion', texto: 'Baja a nivel 1. Ahora cambia de postura cada vez que te lo pida, en cuanto lo oigas.' },
  { id: 'enfriar', dur_s: 60, nivel: 1, postura: 'seated', texto: 'Enfriamiento. Nivel 1, sentada, suave.' },
];
// Avisos de cambio de postura en la fase de reacción (segundos desde su inicio).
export const AVISOS_REACCION = [{ t: 6, a: 'standing' }, { t: 20, a: 'seated' }, { t: 34, a: 'standing' }, { t: 48, a: 'seated' }];

const mediana = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const round = (x, d = 1) => (x == null ? null : Math.round(x * 10 ** d) / 10 ** d);

/**
 * Calcula el perfil a partir de las muestras de la prueba.
 * muestras: [{t_s, fase, rpm, rpmEstado, postura}] · eventos: [{t_s, tipo:'no-aguanto'|'aviso-postura', fase, a?}]
 */
export function calcularPerfil(muestras, eventos = []) {
  const ini = {};
  for (const m of muestras) if (ini[m.fase] == null) ini[m.fase] = m.t_s;
  const rpmFase = (id, descarte = 0, postura = null) => muestras
    .filter((m) => m.fase === id && m.t_s - ini[id] >= descarte && m.rpmEstado === 'valida' && m.rpm > 0 && (!postura || m.postura === postura))
    .map((m) => m.rpm);
  const fase = (id) => PROTOCOLO.find((f) => f.id === id);
  const cadSentada = mediana(rpmFase('sentada', fase('sentada').descarte_s));
  let cadPie = mediana(rpmFase('de-pie', fase('de-pie').descarte_s, 'standing'));
  if (cadPie == null) cadPie = mediana(rpmFase('de-pie', fase('de-pie').descarte_s)); // sin cámara: toda la fase
  // Escalera: nivel sostenido = el último completado sin pulsar "no aguanto"
  const corte = eventos.find((e) => e.tipo === 'no-aguanto');
  const escalera = PROTOCOLO.filter((f) => f.escalera).map((f) => {
    const hecho = muestras.filter((m) => m.fase === f.id);
    const dur = hecho.length ? hecho[hecho.length - 1].t_s - ini[f.id] : 0;
    const cortado = corte?.fase === f.id;
    return { nivel: f.nivel, dur_s: round(dur), completo: !cortado && dur >= f.dur_s - 1, rpm: round(mediana(rpmFase(f.id, f.descarte_s))) };
  });
  let nivelMax = 0;
  for (const e of escalera) { if (e.completo) nivelMax = e.nivel; else break; }
  // Reacción: desde cada aviso hasta la primera muestra con la postura pedida
  const avisos = eventos.filter((e) => e.tipo === 'aviso-postura');
  const reacciones = avisos.map((av) => {
    const m = muestras.find((x) => x.t_s >= av.t_s && x.postura === av.a);
    return m ? round(m.t_s - av.t_s, 2) : null;
  });
  const okR = reacciones.filter((x) => x != null);
  return {
    format: FORMATO_PERFIL, creado: new Date().toISOString(),
    cadSentada: round(cadSentada), cadPie: round(cadPie), nivelMax, escalera,
    reacciones, reaccionMediana_s: round(mediana(okR), 2), reaccionMax_s: okR.length ? Math.max(...okR) : null,
    avisos: { sinCadencia: cadSentada == null, sinPostura: !okR.length },
    derivados: derivarParametros({ cadSentada, cadPie, reaccionMax_s: okR.length ? Math.max(...okR) : null }),
  };
}

/**
 * Parámetros personales:
 *  · referencia sentada = cadencia cómoda ÷ 0,8 (así su ritmo cómodo da r = 0,8, como en el diseño original)
 *  · referencia de pie = referencia sentada × (cadencia de pie ÷ cadencia sentada)
 *  · tolerancia técnica = su reacción más lenta + 0,5 s, entre 1 y 5 s
 */
export function derivarParametros({ cadSentada, cadPie, reaccionMax_s }) {
  const ref = cadSentada > 0 ? Math.round(cadSentada / 0.8) : null;
  return {
    referenceRpm: ref,
    standingReferenceRpm: ref && cadPie > 0 ? Math.round((ref * cadPie) / cadSentada) : null,
    techTolerance_s: reaccionMax_s != null ? Math.min(5, Math.max(1, Math.ceil((reaccionMax_s + 0.5) * 2) / 2)) : null,
  };
}

/**
 * Copia de un escenario ajustada al perfil: referencias y tolerancia personales, y ningún tramo por encima del
 * nivel máximo sostenido (si es 0, todo queda en N1). Si el escenario es 0.1, la copia sigue en 0.1 (solo referencias).
 */
export const SOSTENIDO_X = 2;

// Tiempo aproximado de un tramo a tu cadencia cómoda (velocidad estable, sin inercia)
function duracionEstimada(e, s, perfil) {
  if (s.duration_s != null) return s.duration_s;
  const p = e.params, pie = s.posture === 'standing';
  const rpm = (pie ? perfil.cadPie : perfil.cadSentada) || s.rpm || 75;
  const ctx = e.modelVersion === MODEL_VERSION ? { v02: true, L: factorNivel(p, s, null, 0), E: 1 } : {};
  const f = factores(p, e.beasts, s, rpm, pie ? 'standing' : 'seated', ctx);
  const net = f.prop - s.rolling_mps2 - p.gradeCoef_mps2_per_pct * s.grade_pct;
  const v = net > 0 && p.drag_per_m > 0 ? Math.sqrt(net / p.drag_per_m) : 0.5;
  return s.length_m / Math.max(v, 0.5);
}

export function aplicarPerfil(esc, perfil) {
  const e = clone(esc), d = perfil.derivados, cambios = [];
  if (d.referenceRpm) for (const s of e.segments) if (s.referenceRpm !== d.referenceRpm) { s.referenceRpm = d.referenceRpm; }
  if (d.referenceRpm) cambios.push(`referencia sentada ${d.referenceRpm} rpm en todos los tramos`);
  if (d.standingReferenceRpm) { e.params.standingReferenceRpm = d.standingReferenceRpm; cambios.push(`referencia de pie ${d.standingReferenceRpm} rpm`); }
  if (e.modelVersion === MODEL_VERSION && d.techTolerance_s) { e.params.techTolerance_s = d.techTolerance_s; cambios.push(`tolerancia de postura ${d.techTolerance_s} s`); }
  const tope = Math.max(1, perfil.nivelMax || 1);
  const bajados = e.segments.filter((s) => s.level > tope);
  for (const s of bajados) s.level = tope;
  if (bajados.length) cambios.push(`${bajados.length} tramos bajados a N${tope} (${bajados.map((s) => s.id).join(', ')})`);
  // Duraciones relativas: en el nivel más alto que aguantas sentada, un tramo no dura más de
  // SOSTENIDO_X × lo que aguantaste en la escalera; el resto del tramo pasa a un nivel menos.
  const esc_ = (perfil.escalera || []).find((x) => x.nivel === tope);
  const limite = Math.round(SOSTENIDO_X * (esc_?.dur_s || 45));
  // Se cuentan los tramos seguidos sentada en ese nivel (p. ej. barro + subida-3a) como un solo esfuerzo.
  const nuevos = [], partidos = [];
  let acum = 0;
  for (const s of e.segments) {
    const pie = s.requiredPosture === 'standing' || s.posture === 'standing';
    if (pie || s.level < tope || tope <= 1) { acum = 0; nuevos.push(s); continue; }
    const t = duracionEstimada(e, s, perfil), queda = limite - acum;
    if (t <= queda + 5) { acum += t; nuevos.push(s); continue; }
    if (queda >= 15) {
      const f = queda / t, a = { ...s }, b = { ...s, id: s.id + '-b', level: tope - 1 };
      if (s.length_m != null) { a.length_m = Math.round(s.length_m * f); b.length_m = s.length_m - a.length_m; }
      else { a.duration_s = Math.round(queda); b.duration_s = s.duration_s - a.duration_s; }
      nuevos.push(a, b); partidos.push(`${s.id} partido`);
    } else { nuevos.push({ ...s, level: tope - 1 }); partidos.push(`${s.id} a N${tope - 1}`); }
    acum = limite + 1;
  }
  e.segments = nuevos;
  if (partidos.length) cambios.push(`sentada en N${tope} como máximo ${limite} s seguidos (2 × lo que aguantaste en la escalera): ${partidos.join(', ')}`);
  // Subida relativa a tu crucero en llano (variante 24-dic)
  if (e.modelVersion === MODEL_VERSION && !(e.params.climbMaxRatio > 0)) { e.params.climbMaxRatio = 0.9; cambios.push('subidas: con intensidad muy alta te acercas al 90 % de tu velocidad en llano'); }
  e.perfil = { creado: perfil.creado, cadSentada: perfil.cadSentada, cadPie: perfil.cadPie, nivelMax: perfil.nivelMax };
  return { escenario: e, cambios };
}
