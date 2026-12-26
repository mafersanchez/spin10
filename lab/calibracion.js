// Chimera · Race Lab L0.2.1 — calibración personal (módulo puro, sin DOM).
// Protocolo editable CAL-01…CAL-08 y análisis robusto de cada bloque. Los resultados alimentan el perfil del
// jugador (jugador.js). Nada aquí depende de la velocidad virtual del trineo: todo sale de cadencia, pulso y postura
// (el brief pide evitar la dependencia circular con el modelo).

export const FORMATO_CALIBRACION = 'chimera-calibracion-v1';
export const FORMATO_PROTOCOLO = 'chimera-protocolo-cal-v1';

/** Tipos de bloque. `mide` indica qué análisis se aplica; `recuperacion` = bloque de descanso sin medición. */
export const TIPOS = {
  calentar: { nombre: 'Calentamiento', mide: null },
  recuperar: { nombre: 'Recuperación', mide: null },
  enfriar: { nombre: 'Enfriamiento', mide: null },
  'cal01-sentada': { nombre: 'CAL-01 · Cadencia natural sentada', mide: 'natural' },
  'cal01-pie': { nombre: 'CAL-01 · Cadencia natural de pie', mide: 'natural' },
  cal02: { nombre: 'CAL-02 · Aceleración', mide: 'aceleracion' },
  cal03: { nombre: 'CAL-03 · Velocidad sentada', mide: 'velocidad' },
  cal04: { nombre: 'CAL-04 · Velocidad de pie', mide: 'velocidad' },
  cal05: { nombre: 'CAL-05 · Fuerza sostenida', mide: 'fuerza' },
  cal06: { nombre: 'CAL-06 · Pérdida por fatiga (repite CAL-02)', mide: 'aceleracion' },
  cal07: { nombre: 'CAL-07 · Recuperación', mide: 'recuperacion' },
  cal08: { nombre: 'CAL-08 · Reacción técnica', mide: 'reaccion' },
};

/** Criterios de validez por defecto (editables por bloque en `validez`). */
export const VALIDEZ = { minDuracionPct: 80, minValidasPct: 75, maxSinSenal_s: 5, minConfianzaCamara: 0.6, minPosturaPct: 60 };

/**
 * Protocolo por defecto (~21 min). Editable desde el laboratorio: orden, activo, nivel, postura, duración,
 * descarte inicial, avisos y validez. `pregunta` = al terminar se pregunta si respetó el nivel (siempre sentada).
 */
export const PROTOCOLO_DEFECTO = {
  format: FORMATO_PROTOCOLO, id: 'cal-l021', version: 2, nombre: 'Calibración L0.2.1', avisoAnticipado_s: 5,
  bloques: [
    { id: 'calentar', tipo: 'calentar', nivel: 1, postura: 'seated', dur_s: 120, texto: 'Calentamiento. Sentada, nivel 1, ritmo suave.' },
    { id: 'cal01-sentada', tipo: 'cal01-sentada', nivel: 2, postura: 'seated', dur_s: 120, descarte_s: 30, pregunta: true, texto: 'Nivel 2, sentada. Pedalea a tu ritmo cómodo, el que podrías mantener mucho rato.' },
    { id: 'cal01-pie', tipo: 'cal01-pie', nivel: 2, postura: 'standing', dur_s: 60, descarte_s: 15, pregunta: true, texto: 'Sigue en nivel 2 y ponte de pie. Tu ritmo cómodo de pie.' },
    { id: 'rec-1', tipo: 'recuperar', nivel: 1, postura: 'seated', dur_s: 60, texto: 'Siéntate. Nivel 1, recupera.' },
    { id: 'cal02', tipo: 'cal02', nivel: 2, postura: 'seated', dur_s: 60, descarte_s: 0, pregunta: true, texto: 'Nivel 2, sentada. Empieza a tu ritmo cómodo y sube el ritmo poco a poco hasta uno alto que controles. Sin llegar al máximo.' },
    { id: 'rec-2', tipo: 'recuperar', nivel: 1, postura: 'seated', dur_s: 90, texto: 'Nivel 1, recupera.' },
    { id: 'cal03', tipo: 'cal03', nivel: 3, postura: 'seated', dur_s: 30, descarte_s: 5, pregunta: true, texto: 'Nivel 3, sentada. Ritmo alto que puedas sostener 30 segundos.' },
    { id: 'rec-3', tipo: 'recuperar', nivel: 1, postura: 'seated', dur_s: 90, texto: 'Nivel 1, recupera.' },
    { id: 'cal04', tipo: 'cal04', nivel: 3, postura: 'standing', dur_s: 30, descarte_s: 5, pregunta: true, texto: 'Nivel 3, de pie. Ritmo alto que puedas sostener 30 segundos.' },
    { id: 'rec-4', tipo: 'recuperar', nivel: 1, postura: 'seated', dur_s: 120, texto: 'Siéntate. Nivel 1, recupera bien antes del bloque de fuerza.' },
    { id: 'cal05', tipo: 'cal05', nivel: 4, postura: 'standing', posturaLibre: true, dur_s: 45, descarte_s: 5, pregunta: true, esfuerzo: true, texto: 'Nivel 4, de pie. Ritmo que puedas sostener los 45 segundos. Si necesitas, baja el nivel: no pasa nada.' }, // de pie por defecto (Mafer 26-dic: N4 sentada solo en esfuerzos muy cortos)
    { id: 'cal06', tipo: 'cal06', nivel: 2, postura: 'seated', dur_s: 60, descarte_s: 0, pregunta: true, repiteDe: 'cal02', inmediato: true, texto: 'Baja a nivel 2, sentada. Igual que antes: desde tu ritmo cómodo, sube poco a poco hasta uno alto que controles.' },
    { id: 'cal07', tipo: 'cal07', nivel: 1, postura: 'seated', dur_s: 120, texto: 'Nivel 1, sentada. Pedalea suave y recupera.' },
    { id: 'cal08', tipo: 'cal08', nivel: 1, postura: 'seated', dur_s: 60, avisos: [{ t: 6, a: 'standing' }, { t: 20, a: 'seated' }, { t: 34, a: 'standing' }, { t: 48, a: 'seated' }], texto: 'Nivel 1. Cambia de postura cada vez que te lo pida, en cuanto lo oigas.' },
    { id: 'enfriar', tipo: 'enfriar', nivel: 1, postura: 'seated', dur_s: 120, texto: 'Enfriamiento. Nivel 1, sentada, suave.' },
  ],
};

const clone = (o) => JSON.parse(JSON.stringify(o));
export const mediana = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const media = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
const desv = (a) => { const m = media(a); return a.length > 1 ? Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)) : 0; };
export const round = (x, d = 1) => (x == null || !Number.isFinite(x) ? null : Math.round(x * 10 ** d) / 10 ** d);
const cuantil = (a, q) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), i = (s.length - 1) * q, lo = Math.floor(i); return s[lo] + (s[Math.min(lo + 1, s.length - 1)] - s[lo]) * (i - lo); };

/** Valida un protocolo editado. Devuelve lista de errores (vacía = válido). */
export function validarProtocolo(p) {
  const E = [];
  if (!p || !Array.isArray(p.bloques) || !p.bloques.length) return ['El protocolo no tiene bloques.'];
  const ids = new Set();
  for (const b of p.bloques) {
    if (!b.id || ids.has(b.id)) E.push(`Bloque con id vacío o repetido (${b.id}).`); ids.add(b.id);
    if (!TIPOS[b.tipo]) E.push(`${b.id}: tipo desconocido ${b.tipo}.`);
    if (![1, 2, 3, 4].includes(b.nivel)) E.push(`${b.id}: nivel debe ser 1–4.`);
    if (!['seated', 'standing'].includes(b.postura)) E.push(`${b.id}: postura debe ser sentada o de pie.`);
    if (!(b.dur_s > 0 && b.dur_s <= 1800)) E.push(`${b.id}: duración entre 1 y 1800 s.`);
    if (b.descarte_s != null && !(b.descarte_s >= 0 && b.descarte_s < b.dur_s)) E.push(`${b.id}: descarte debe ser menor que la duración.`);
    if (b.repiteDe && !p.bloques.some((x) => x.id === b.repiteDe)) E.push(`${b.id}: repite un bloque que no existe (${b.repiteDe}).`);
  }
  return E;
}

/** Bloques que se ejecutan (los marcados `activo: false` se saltan). */
export const bloquesActivos = (p) => p.bloques.filter((b) => b.activo !== false);

/**
 * Limpieza de cadencia: solo muestras válidas > 0; se marcan como sospechosas las que se apartan más de
 * `saltoPct` de la mediana móvil de ±2 s (saltos ocasionales del sensor). Devuelve {limpias, sospechosas}.
 */
export function limpiarCadencia(muestras, saltoPct = 25) {
  const val = muestras.filter((m) => m.rpmEstado === 'valida' && m.rpm > 0);
  const limpias = [], sospechosas = [];
  for (let i = 0; i < val.length; i++) {
    const t = val[i].t_s, vecinos = [];
    for (let j = i; j >= 0 && t - val[j].t_s <= 2; j--) vecinos.push(val[j].rpm);
    for (let j = i + 1; j < val.length && val[j].t_s - t <= 2; j++) vecinos.push(val[j].rpm);
    const med = mediana(vecinos);
    if (vecinos.length >= 3 && Math.abs(val[i].rpm - med) > (med * saltoPct) / 100) sospechosas.push(val[i]); else limpias.push(val[i]);
  }
  return { limpias, sospechosas };
}

/** Serie de medianas por ventana (s). Base de los máximos robustos: nunca se toma una sola muestra. */
export function medianasMoviles(muestras, ventana_s = 3, paso_s = 1) {
  if (!muestras.length) return [];
  const out = [], t0 = muestras[0].t_s, t1 = muestras[muestras.length - 1].t_s;
  for (let t = t0 + ventana_s; t <= t1 + 1e-9; t += paso_s) {
    const v = muestras.filter((m) => m.t_s > t - ventana_s && m.t_s <= t).map((m) => m.rpm);
    if (v.length >= 3) out.push({ t_s: round(t - t0, 2), rpm: mediana(v) });
  }
  return out;
}

/** Huecos de señal: tiempo total sin muestra válida durante más de 1 s seguidos. */
function tiempoSinSenal(muestras, t0, t1) {
  const v = muestras.filter((m) => m.rpmEstado === 'valida' && m.rpm > 0).map((m) => m.t_s);
  let sin = 0, prev = t0;
  for (const t of [...v, t1]) { if (t - prev > 1) sin += t - prev; prev = t; }
  return round(sin, 1);
}

/** Pendiente por mínimos cuadrados (rpm/s). */
function pendiente(serie) {
  if (serie.length < 3) return null;
  const mx = media(serie.map((p) => p.t_s)), my = media(serie.map((p) => p.rpm));
  let num = 0, den = 0;
  for (const p of serie) { num += (p.t_s - mx) * (p.rpm - my); den += (p.t_s - mx) ** 2; }
  return den ? num / den : null;
}

/**
 * Analiza un intento de bloque.
 * intento: {bloque, t0_s, t1_s, muestras:[{t_s, rpm, rpmEstado, hr, postura, posturaConfianza}], eventos, motivoFin, respetoNivel, esfuerzo, inmediato}
 * ctx: {cadSentada} (referencia medida en este mismo protocolo, para CAL-02/06)
 */
export function analizarBloque(intento, ctx = {}) {
  const b = intento.bloque, tipo = TIPOS[b.tipo], val = { ...VALIDEZ, ...(b.validez || {}) };
  const dur = round(intento.t1_s - intento.t0_s, 1), desc = b.descarte_s || 0;
  const todas = intento.muestras.map((m) => ({ ...m, t_s: m.t_s - intento.t0_s }));
  // Señal y postura se evalúan por separado: estar en otra postura no es pérdida de señal.
  const tras = todas.filter((m) => m.t_s >= desc);
  const conCam = tras.filter((m) => m.postura === 'seated' || m.postura === 'standing');
  const enPostura = conCam.filter((m) => m.postura === b.postura).length;
  const posturaPct = conCam.length ? round((enPostura / conCam.length) * 100, 0) : null;
  const libre = b.posturaLibre ?? b.tipo === 'cal05'; // CAL-05: postura configurable; se registra la real
  const posturaReal = conCam.length ? (conCam.filter((m) => m.postura === 'standing').length > conCam.length / 2 ? 'standing' : 'seated') : b.postura;
  const medibles = tras.filter((m) => libre || b.tipo === 'cal08' || m.postura == null || m.postura === 'indeterminate' || m.postura === b.postura);
  const { limpias, sospechosas } = limpiarCadencia(medibles);
  const validasTodas = limpiarCadencia(tras).limpias.length;
  const validasPct = tras.length ? round((validasTodas / tras.length) * 100, 0) : 0;
  const sinSenal_s = tiempoSinSenal(todas, 0, dur);
  const r = { id: b.id, tipo: b.tipo, nombre: tipo?.nombre || b.tipo, nivel: b.nivel, postura: b.postura, dur_plan_s: b.dur_s, dur_s: dur,
    motivoFin: intento.motivoFin || 'completo', respetoNivel: intento.respetoNivel ?? null, esfuerzo: intento.esfuerzo ?? null,
    muestras: todas.length, validasPct, sospechosas: sospechosas.length, sinSenal_s, posturaPct, posturaReal, posturaLibre: libre, metricas: {}, serie: [] };
  // Estado: omitido · incompleto · señal · no-respetado · válido (en ese orden de prioridad)
  if (intento.motivoFin === 'omitido') r.estado = 'omitido';
  else if (dur < (b.dur_s * val.minDuracionPct) / 100) r.estado = 'incompleto';
  else if (tipo.mide && tipo.mide !== 'reaccion' && (validasPct < val.minValidasPct || sinSenal_s > val.maxSinSenal_s)) r.estado = 'senal';
  else if (tipo.mide && tipo.mide !== 'reaccion' && !libre && posturaPct != null && posturaPct < val.minPosturaPct) r.estado = 'postura';
  else if (intento.respetoNivel === false) r.estado = 'no-respetado';
  else r.estado = 'valido';
  r.serie = medianasMoviles(limpias.map((m) => ({ ...m })), 3, 1).map((p) => ({ ...p, t_s: round(p.t_s + desc, 1) }));
  const hrs = todas.filter((m) => m.hr > 0);
  if (hrs.length) r.hr = { inicio: hrs[0].hr, fin: hrs[hrs.length - 1].hr, max: Math.max(...hrs.map((m) => m.hr)), serie: porSegundo(hrs, 'hr') };
  const rpm = limpias.map((m) => m.rpm);
  if (!tipo.mide || (!rpm.length && tipo.mide !== 'reaccion')) return r;
  const mm = medianasMoviles(limpias, 3, 1);
  const tercio = (k) => { const a = limpias.filter((m) => m.t_s >= desc + ((dur - desc) * k) / 3 && m.t_s < desc + ((dur - desc) * (k + 1)) / 3).map((m) => m.rpm); return mediana(a); };
  const base = {
    mediana: round(mediana(rpm)), media: round(media(rpm)),
    maxRobusto: round(mm.length ? cuantil(mm.map((p) => p.rpm), 0.9) : null), // p90 de medianas de 3 s, nunca una muestra suelta
    cv_pct: round(mm.length > 2 ? (desv(mm.map((p) => p.rpm)) / media(mm.map((p) => p.rpm))) * 100 : null),
    primerTercio: round(tercio(0)), ultimoTercio: round(tercio(2)),
  };
  base.deriva_pct = base.primerTercio && base.ultimoTercio ? round(((base.ultimoTercio - base.primerTercio) / base.primerTercio) * 100) : null;
  if (tipo.mide === 'natural') r.metricas = { cadencia: base.mediana, cv_pct: base.cv_pct, deriva_pct: base.deriva_pct };
  else if (tipo.mide === 'velocidad') r.metricas = { sostenida: base.ultimoTercio ?? base.mediana, maxRobusto: base.maxRobusto, mediana: base.mediana, cv_pct: base.cv_pct, deriva_pct: base.deriva_pct };
  else if (tipo.mide === 'fuerza') r.metricas = { sostenida: base.mediana, perdida_pct: base.deriva_pct == null ? null : round(-base.deriva_pct), completado_s: dur, maxRobusto: base.maxRobusto, cv_pct: base.cv_pct };
  else if (tipo.mide === 'aceleracion') {
    const ref = ctx.cadSentada || null, ini = mm[0]?.rpm ?? null;
    const tA = (pct) => { if (!ref) return null; const p = mm.find((q) => q.rpm >= (ref * pct) / 100); return p ? p.t_s : null; };
    const primeros20 = mm.filter((p) => p.t_s <= 20);
    const pico = mm.reduce((a, p) => (a && a.rpm >= p.rpm ? a : p), null);
    const sostenida = pico ? mediana(mm.filter((p) => p.t_s >= pico.t_s - 5 && p.t_s <= dur).map((p) => p.rpm)) : null;
    r.metricas = {
      inicio: round(ini), tasa_rpm_s: round(pendiente(primeros20), 2), tasaGlobal_rpm_s: round(pendiente(mm), 2),
      t_al_110_s: tA(110), t_al_120_s: tA(120), maxRobusto: base.maxRobusto, media: base.media, sostenida: round(sostenida),
      cv_pct: base.cv_pct, referencia: ref, inmediato: intento.inmediato ?? null,
    };
  } else if (tipo.mide === 'recuperacion') {
    r.metricas = { cadencia: base.mediana };
    if (hrs.length) {
      const h0 = hrs[0].hr, at = (s) => { const m = hrs.find((x) => x.t_s >= s); return m ? m.hr : null; };
      const h60 = at(60), umbral = h0 - 0.5 * (h0 - Math.min(...hrs.map((m) => m.hr)));
      const mitad = hrs.find((m) => m.hr <= umbral);
      r.metricas = { ...r.metricas, hrInicio: h0, hr60: h60, caida60_lpm: h60 == null ? null : h0 - h60, hrFin: hrs[hrs.length - 1].hr, tMitad_s: mitad ? round(mitad.t_s, 0) : null };
    }
  } else if (tipo.mide === 'reaccion') r.metricas = analizarReaccion(todas, (intento.eventos || []).map((e) => ({ ...e, t_s: e.t_s - intento.t0_s })), val.minConfianzaCamara);
  return r;
}

function porSegundo(m, k) {
  const out = []; let s = -1;
  for (const x of m) { const t = Math.floor(x.t_s); if (t !== s) { out.push({ t_s: t, [k]: x[k] }); s = t; } }
  return out;
}

/**
 * CAL-08: reacción = aviso → primera detección de la postura pedida; transición = aviso → postura pedida estable
 * 1 s seguido; consistencia = desviación de las transiciones. Confianza media de cámara durante el bloque.
 */
const contraria = (p) => (p === 'standing' ? 'seated' : 'standing');
export function analizarReaccion(muestras, eventos, minConf = 0.6) {
  const avisos = eventos.filter((e) => e.tipo === 'aviso-postura');
  const det = avisos.map((av) => {
    const sig = muestras.filter((m) => m.t_s >= av.t_s);
    const p = sig.find((m) => m.postura === av.a);
    let estable = null;
    for (let i = 0; i < sig.length && !estable; i++) {
      if (sig[i].postura !== av.a) continue;
      // la cámara pierde confianza mientras te levantas: 'indeterminada' no rompe la estabilidad, solo la postura contraria
      let j = i; while (j < sig.length && sig[j].postura !== contraria(av.a)) { if (sig[j].t_s - sig[i].t_s >= 1) { estable = sig[i]; break; } j++; }
    }
    return { a: av.a, reaccion_s: p ? round(p.t_s - av.t_s, 2) : null, transicion_s: estable ? round(estable.t_s - av.t_s, 2) : null };
  });
  const conf = muestras.map((m) => m.posturaConfianza).filter((c) => c != null);
  const tr = det.map((d) => d.transicion_s).filter((x) => x != null), re = det.map((d) => d.reaccion_s).filter((x) => x != null);
  const confMedia = conf.length ? round(media(conf), 2) : null;
  return {
    avisos: det, detectados: re.length, reaccionMediana_s: round(mediana(re), 2), transicionMediana_s: round(mediana(tr), 2),
    transicionMax_s: tr.length ? Math.max(...tr) : null, consistencia_s: tr.length > 1 ? round(desv(tr), 2) : null,
    confianzaCamara: confMedia, camaraFiable: confMedia != null && confMedia >= minConf,
    tolerancia_s: tr.length ? Math.min(5, Math.max(1, Math.ceil((Math.max(...tr) + 0.5) * 2) / 2)) : null,
  };
}

/**
 * Analiza una calibración completa o parcial. intentos: lista en orden de ejecución (puede haber varios intentos
 * de un bloque si se repitió; vale el último no omitido). Devuelve la calibración lista para guardar.
 */
export function analizarCalibracion(cal) {
  const ultimo = {};
  for (const it of cal.intentos) if (it.motivoFin !== 'omitido' || !ultimo[it.bloque.id]) ultimo[it.bloque.id] = it;
  const res = {}, orden = cal.intentos.map((i) => i.bloque.id).filter((id, k, a) => a.indexOf(id) === k);
  // CAL-01 sentada primero: es la referencia de CAL-02/06
  const c01 = ultimo['cal01-sentada'] ? analizarBloque(ultimo['cal01-sentada']) : null;
  const cadSentada = c01?.estado === 'valido' ? c01.metricas.cadencia : null;
  for (const id of orden) res[id] = id === 'cal01-sentada' ? c01 : analizarBloque(ultimo[id], { cadSentada });
  const intentosPorBloque = {};
  for (const it of cal.intentos) intentosPorBloque[it.bloque.id] = (intentosPorBloque[it.bloque.id] || 0) + 1;
  for (const id of orden) res[id].intentos = intentosPorBloque[id];
  const fatiga = compararFatiga(res.cal02, res.cal06);
  const plan = (cal.protocolo?.bloques || []).filter((b) => b.activo !== false && TIPOS[b.tipo]?.mide).map((b) => b.id);
  const hechos = plan.filter((id) => res[id] && res[id].estado !== 'omitido');
  return {
    format: FORMATO_CALIBRACION, id: cal.id, creada: cal.creada, demo: !!cal.demo, protocolo: cal.protocolo?.id,
    completa: plan.length > 0 && plan.every((id) => res[id]?.estado === 'valido'), interrumpida: !!cal.interrumpida,
    bloques: res, fatiga, pendientes: plan.filter((id) => res[id]?.estado !== 'valido'), hechos,
  };
}

/** CAL-02 vs CAL-06: pérdida de rendimiento acumulada (no es una medida fisiológica de fatiga). */
export function compararFatiga(a, b) {
  if (!a || !b) return null;
  const ok = a.estado === 'valido' && b.estado === 'valido';
  const d = (k) => (a.metricas[k] != null && b.metricas[k] != null ? round(((b.metricas[k] - a.metricas[k]) / a.metricas[k]) * 100) : null);
  return {
    comparable: ok, inmediato: b.metricas.inmediato !== false,
    antes: { maxRobusto: a.metricas.maxRobusto, media: a.metricas.media, tasa_rpm_s: a.metricas.tasa_rpm_s, t_al_110_s: a.metricas.t_al_110_s, sostenida: a.metricas.sostenida, hrMax: a.hr?.max ?? null },
    despues: { maxRobusto: b.metricas.maxRobusto, media: b.metricas.media, tasa_rpm_s: b.metricas.tasa_rpm_s, t_al_110_s: b.metricas.t_al_110_s, sostenida: b.metricas.sostenida, hrMax: b.hr?.max ?? null },
    cambio_pct: { maxRobusto: d('maxRobusto'), media: d('media'), tasa: d('tasa_rpm_s'), sostenida: d('sostenida') },
    perdida_pct: d('maxRobusto') == null ? null : round(-d('maxRobusto')),
  };
}

export const protocoloDefecto = () => clone(PROTOCOLO_DEFECTO);

/** Actualiza un protocolo guardado de una versión anterior del laboratorio (v1: CAL-05 sentada → de pie). */
export function migrarProtocolo(p) {
  if (!p || p.id !== PROTOCOLO_DEFECTO.id || (p.version || 1) >= PROTOCOLO_DEFECTO.version) return p;
  const q = clone(p), b = q.bloques.find((x) => x.id === 'cal05'), d = PROTOCOLO_DEFECTO.bloques.find((x) => x.id === 'cal05');
  if (b && b.postura === 'seated') { b.postura = d.postura; b.texto = d.texto; }
  q.version = PROTOCOLO_DEFECTO.version;
  return q;
}

/**
 * Calibración sintética (para pruebas automatizadas, evidencia y el simulador del laboratorio).
 * persona: {cadSentada, cadPie, picoN2, velSentada, velPie, fuerzaN4, perdidaFatiga_pct, hr0, reaccion_s, ruido, saltos}
 * opciones: {hz, omitir:[ids], detener:{id: s}, sinSenal:{id: [desde, hasta]}, noRespeto:[ids], inmediato, seed}
 */
export function simularCalibracion(protocolo, persona = {}, opciones = {}) {
  const P = { cadSentada: 80, cadPie: 55, picoN2: 100, velSentada: 88, velPie: 62, fuerzaN4: 62, perdidaFatiga_pct: 6, hr0: 95, reaccion_s: 1.5, ruido: 1.5, saltos: 0.01, ...persona };
  const hz = opciones.hz || 10, dt = 1 / hz;
  let seed = opciones.seed ?? 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const intentos = []; let t = 0, hr = P.hr0, postura = 'seated';
  for (const b of bloquesActivos(protocolo)) {
    if (opciones.omitir?.includes(b.id)) { intentos.push({ bloque: clone(b), t0_s: t, t1_s: t, muestras: [], eventos: [], motivoFin: 'omitido' }); continue; }
    const durReal = opciones.detener?.[b.id] ?? b.dur_s, m = [], ev = [], t0 = t;
    const avisos = (b.avisos || []).map((a) => ({ ...a }));
    let objetivo = b.postura, cambioEn = null;
    if (b.tipo !== 'cal08') postura = b.postura;
    for (let k = 0; k * dt < durReal - 1e-9; k++) {
      const tb = k * dt;
      if (avisos.length && tb >= avisos[0].t) { const a = avisos.shift(); objetivo = a.a; cambioEn = tb + P.reaccion_s; ev.push({ t_s: +(t0 + tb).toFixed(2), tipo: 'aviso-postura', a: a.a }); }
      if (b.tipo === 'cal08' && cambioEn != null && tb >= cambioEn) { postura = objetivo; cambioEn = null; }
      let rpm;
      const nat = postura === 'standing' ? P.cadPie : P.cadSentada;
      if (b.tipo === 'cal02' || b.tipo === 'cal06') {
        const pico = P.picoN2 * (b.tipo === 'cal06' ? 1 - P.perdidaFatiga_pct / 100 : 1);
        rpm = P.cadSentada + (pico - P.cadSentada) * Math.min(1, tb / 35);
      } else if (b.tipo === 'cal03') rpm = P.velSentada;
      else if (b.tipo === 'cal04') rpm = P.velPie;
      else if (b.tipo === 'cal05') rpm = P.fuerzaN4 * (1 - 0.1 * (tb / b.dur_s));
      else rpm = nat - (b.nivel === 1 ? 5 : 0);
      rpm += (rnd() - 0.5) * 2 * P.ruido;
      if (rnd() < P.saltos) rpm *= 1.8; // salto del sensor
      const objHr = 90 + (b.nivel - 1) * 18 + (rpm - 70) * 0.3;
      hr += (objHr - hr) * dt / (b.tipo === 'cal07' || b.tipo === 'recuperar' ? 25 : 15);
      const corte = opciones.sinSenal?.[b.id];
      const sin = corte && tb >= corte[0] && tb < corte[1];
      m.push({ t_s: +(t0 + tb).toFixed(2), rpm: sin ? null : +rpm.toFixed(2), rpmEstado: sin ? 'obsoleta' : 'valida', hr: Math.round(hr), postura, posturaConfianza: 0.95 });
    }
    t = t0 + durReal;
    intentos.push({ bloque: clone(b), t0_s: t0, t1_s: t, muestras: m, eventos: ev, motivoFin: durReal < b.dur_s ? 'detenido' : 'completo',
      respetoNivel: b.pregunta ? !opciones.noRespeto?.includes(b.id) : null, esfuerzo: b.esfuerzo ? 7 : null, inmediato: b.inmediato ? opciones.inmediato !== false : null });
  }
  return { id: opciones.id || 'cal-sim', creada: opciones.creada || '2026-12-26T12:00:00.000Z', demo: true, protocolo: clone(protocolo), intentos, interrumpida: !!opciones.interrumpida };
}
