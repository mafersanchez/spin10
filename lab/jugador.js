// Chimera · Race Lab L0.2.1 — perfil del jugador (módulo puro, sin DOM).
// Separación de sistemas (brief §4.2):
//   · Jugador: línea base de esfuerzo y dificultad personal (este módulo). Solo cambia referencias, tolerancias y
//     duraciones de lo que el circuito exige. Nunca suma velocidad virtual.
//   · Bestias: características competitivas (motor.js, equipo del escenario). No se tocan aquí.
//   · Circuito: nivel, postura, superficie, pendiente y conducción requeridos (escenario). El perfil solo puede
//     acortar o rebajar lo exigente que no tiene evidencia de poder sostener.
import { clone, MODEL_VERSION, factores, factorNivel } from './motor.js';
import { mediana, round, TIPOS } from './calibracion.js';
import { simularPolitica } from './motor.js';
import { politicaPostura } from './experimentos.js';

export const FORMATO_PERFIL_JUGADOR = 'chimera-perfil-jugador-v1';

/** Atributos del jugador y su fuente principal. `de(cal, perfil)` devuelve {valor, confianza, n, detalle} o null. */
export const ATRIBUTOS = [
  { id: 'cadSentada', nombre: 'Cadencia natural sentada', unidad: 'rpm', fuente: 'CAL-01', de: (c) => metrica(c, 'cal01-sentada', 'cadencia') },
  { id: 'cadPie', nombre: 'Cadencia natural de pie', unidad: 'rpm', fuente: 'CAL-01', de: (c) => metrica(c, 'cal01-pie', 'cadencia') },
  { id: 'aceleracion', nombre: 'Aceleración del pedaleo', unidad: 'rpm/s', fuente: 'CAL-02', de: (c) => metrica(c, 'cal02', 'tasa_rpm_s') },
  { id: 'velSentada', nombre: 'Velocidad sentada (cadencia alta sostenible)', unidad: 'rpm', fuente: 'CAL-03', de: (c) => metrica(c, 'cal03', 'sostenida') },
  { id: 'velPie', nombre: 'Velocidad de pie (cadencia alta sostenible)', unidad: 'rpm', fuente: 'CAL-04', de: (c) => metrica(c, 'cal04', 'sostenida') },
  { id: 'fuerzaRel', nombre: 'Fuerza sostenida relativa (cadencia en N4 ÷ natural sentada)', unidad: '×', fuente: 'CAL-05',
    de: (c, cadNat) => { const f = metrica(c, 'cal05', 'sostenida'); return f && cadNat ? { ...f, valor: round(f.valor / cadNat, 3), detalle: { rpm: f.valor, perdida_pct: c.bloques.cal05.metricas.perdida_pct, esfuerzo: c.bloques.cal05.esfuerzo, postura: c.bloques.cal05.posturaReal } } : null; } },
  { id: 'fatiga', nombre: 'Resistencia a la fatiga (pérdida de cadencia máx. tras N4)', unidad: '% pérdida', fuente: 'CAL-02 vs CAL-06',
    de: (c) => (c.fatiga?.comparable && c.fatiga.perdida_pct != null ? { valor: c.fatiga.perdida_pct, confianza: c.fatiga.inmediato ? 'media' : 'baja', n: 1, detalle: { inmediato: c.fatiga.inmediato } } : null) },
  { id: 'recuperacion', nombre: 'Recuperación (bajada de pulso en 60 s)', unidad: 'lpm', fuente: 'CAL-07', de: (c) => metrica(c, 'cal07', 'caida60_lpm') },
  { id: 'reaccion', nombre: 'Reacción técnica (transición de postura)', unidad: 's', fuente: 'CAL-08',
    de: (c) => { const b = c.bloques.cal08; if (!b || b.estado !== 'valido' || b.metricas.transicionMediana_s == null) return null;
      return { valor: b.metricas.transicionMediana_s, n: b.metricas.detectados, confianza: b.metricas.camaraFiable && b.metricas.detectados >= 3 ? 'alta' : 'baja', detalle: { tolerancia_s: b.metricas.tolerancia_s, consistencia_s: b.metricas.consistencia_s, reaccion_s: b.metricas.reaccionMediana_s } }; } },
  { id: 'toleranciaNivel', nombre: 'Tolerancia al esfuerzo por nivel (segundos sostenidos con evidencia)', unidad: 's', fuente: 'Calibración y sesiones', de: (c) => toleranciaDeCalibracion(c) },
];
const ATR = Object.fromEntries(ATRIBUTOS.map((a) => [a.id, a]));

/**
 * Reglas de adaptación (brief §5). Editables y sujetas a aprobación: ninguna se considera definitiva.
 */
export const REGLAS_DEFECTO = {
  ventana: 5, // observaciones válidas más recientes que se miran por atributo
  minObservaciones: 3, // mínimo para mover un valor
  umbral_pct: 3, // diferencia mínima, en la misma dirección en todas, para considerar tendencia
  maxCambio_pct: 5, // tope de cambio por actualización
  atipico_z: 3.5, // z robusto (mediana/MAD) para marcar observación atípica
  minValidas_pct: 75, // calidad de señal mínima de una observación
  minDurNatural_s: 60, // un tramo N2 debe durar al menos esto para contar como cadencia natural
  maxCrecimientoTolerancia_pct: 50, // la tolerancia por nivel crece como mucho esto por actualización
  extensionDuracion: 1, // multiplicador sobre la tolerancia observada al acortar tramos (1 = solo lo demostrado; hipótesis)
  bajadaSostenida_pct: 15, // si la cadencia cae más que esto del primer al último tercio, el tramo no prueba que se sostuvo
};

function metrica(c, bloque, k) {
  const b = c.bloques[bloque];
  if (!b || b.estado !== 'valido' || b.metricas[k] == null) return null;
  return { valor: b.metricas[k], n: Math.round(b.muestras * (b.validasPct / 100)), confianza: confianzaBloque(b), detalle: { cv_pct: b.metricas.cv_pct ?? null, validasPct: b.validasPct, sospechosas: b.sospechosas } };
}
export function confianzaBloque(b) {
  if (!b || b.estado !== 'valido') return 'sin-datos';
  const cv = b.metricas.cv_pct;
  if (b.validasPct >= 90 && b.sospechosas <= Math.max(3, b.muestras * 0.02) && (cv == null || cv <= 8) && b.respetoNivel === true) return 'alta';
  if (b.validasPct >= 75) return 'media';
  return 'baja';
}
function toleranciaDeCalibracion(c) {
  const t = { seated: {}, standing: {} }; let n = 0;
  for (const b of Object.values(c.bloques)) {
    if (!b || !TIPOS[b.tipo]?.mide || b.tipo === 'cal08' || b.estado !== 'valido' || b.nivel < 2) continue;
    if (b.respetoNivel !== true) continue; // solo cuenta lo que confirmó haber hecho en el nivel pedido
    const s = Math.round(b.dur_s);
    const post = b.posturaLibre ? b.posturaReal : b.postura;
    t[post][b.nivel] = Math.max(t[post][b.nivel] || 0, s); n++;
  }
  return n ? { valor: t, n, confianza: 'baja', detalle: {} } : null;
}

const hoy = () => new Date().toISOString();
const vigentes = (p) => Object.fromEntries(Object.entries(p.atributos).map(([k, a]) => [k, clone(a.vigente)]));

/** Perfil vacío. */
export function nuevoPerfil(nombre = 'Jugador', id = null) {
  const f = hoy();
  return { format: FORMATO_PERFIL_JUGADOR, id: id || 'pj-' + Math.random().toString(36).slice(2, 8), nombre, creado: f, actualizado: f, version: 0,
    atributos: {}, calibraciones: [], observaciones: [], versiones: [], reglas: clone(REGLAS_DEFECTO) };
}

function nuevaVersion(p, motivo, cambios) {
  p.version += 1; p.actualizado = hoy();
  p.versiones.push({ version: p.version, fecha: p.actualizado, motivo, cambios, vigentes: vigentes(p) });
  return p;
}

/**
 * Aplica una calibración analizada (completa o parcial) al perfil y crea una versión nueva.
 * Solo se actualizan los atributos con dato válido; los demás quedan como estaban (o pendientes). PP02, PP08.
 */
export function aplicarCalibracion(perfilBase, cal) {
  const p = perfilBase ? clone(perfilBase) : nuevoPerfil();
  const cadNat = ATR.cadSentada.de(cal)?.valor ?? p.atributos.cadSentada?.vigente ?? null;
  const cambios = [];
  for (const a of ATRIBUTOS) {
    const m = a.de(cal, cadNat);
    if (!m) continue;
    let valor = m.valor;
    if (a.id === 'toleranciaNivel' && p.atributos.toleranciaNivel) valor = fusionarTolerancia(p.atributos.toleranciaNivel.vigente, valor); // la evidencia se acumula
    const prev = p.atributos[a.id];
    const ent = { fecha: cal.creada, valor: clone(valor), fuente: `calibración ${cal.id}`, n: m.n, confianza: m.confianza, detalle: m.detalle };
    if (!prev) p.atributos[a.id] = { inicial: clone(valor), vigente: clone(valor), unidad: a.unidad, fecha: cal.creada, n: m.n, fuente: a.fuente, confianza: m.confianza, historial: [ent] };
    else { prev.vigente = clone(valor); prev.fecha = cal.creada; prev.n = m.n; prev.confianza = m.confianza; prev.historial.push(ent); prev.recalibrado = cal.creada; }
    cambios.push({ atributo: a.id, antes: prev ? prev.historial[prev.historial.length - 2]?.valor ?? null : null, despues: valor });
  }
  p.calibraciones.push({ id: cal.id, fecha: cal.creada, completa: cal.completa, demo: cal.demo, pendientes: cal.pendientes, fatiga: cal.fatiga });
  if (!cambios.length) return { perfil: p, cambios };
  return { perfil: nuevaVersion(p, `${cal.completa ? 'calibración completa' : 'calibración parcial'} ${cal.id}`, cambios), cambios };
}

function fusionarTolerancia(a, b) {
  const out = clone(a || { seated: {}, standing: {} });
  for (const post of ['seated', 'standing']) for (const [lv, s] of Object.entries(b?.[post] || {})) out[post][lv] = Math.max(out[post][lv] || 0, s);
  return out;
}

/** Atributos sin evidencia suficiente (no se inventan: brief PP02). */
export function pendientes(p) {
  return ATRIBUTOS.filter((a) => !p?.atributos[a.id]).map((a) => ({ id: a.id, nombre: a.nombre, fuente: a.fuente }))
    .concat(p?.atributos.toleranciaNivel ? [2, 3, 4].flatMap((lv) => ['seated', 'standing'].filter((post) => !p.atributos.toleranciaNivel.vigente[post]?.[lv]).map((post) => ({ id: `toleranciaNivel.${post}.N${lv}`, nombre: `Tolerancia N${lv} ${post === 'seated' ? 'sentada' : 'de pie'}`, fuente: 'sesiones' }))) : []);
}

/** Referencias personales derivadas del perfil vigente (independientes por postura: brief CAL-01). */
export function referencias(p) {
  const a = p?.atributos || {};
  const cs = a.cadSentada?.vigente, cp = a.cadPie?.vigente;
  return {
    referenceRpm: cs > 0 ? Math.round(cs / 0.8) : null, // su ritmo cómodo da r = 0,8, como en el diseño original
    standingReferenceRpm: cp > 0 ? Math.round(cp / 0.8) : null,
    techTolerance_s: a.reaccion?.historial?.at(-1)?.detalle?.tolerancia_s ?? (a.reaccion ? Math.min(5, Math.max(1, Math.ceil((a.reaccion.vigente * 1.5 + 0.5) * 2) / 2)) : null),
    tolerancia: a.toleranciaNivel?.vigente || null,
  };
}

// Tiempo aproximado de un tramo a la cadencia natural del jugador (velocidad estable, sin inercia).
function duracionEstimada(e, s, p) {
  if (s.duration_s != null) return s.duration_s;
  const P = e.params, pie = s.posture === 'standing' || s.requiredPosture === 'standing';
  const rpm = (pie ? p.atributos.cadPie?.vigente : p.atributos.cadSentada?.vigente) || s.rpm || 75;
  const ctx = e.modelVersion === MODEL_VERSION ? { v02: true, L: factorNivel(P, s, null, 0), E: 1 } : {};
  const f = factores(P, e.beasts, s, rpm, pie ? 'standing' : 'seated', ctx);
  const net = f.prop - s.rolling_mps2 - P.gradeCoef_mps2_per_pct * s.grade_pct;
  const v = net > 0 && P.drag_per_m > 0 ? Math.sqrt(net / P.drag_per_m) : 0.5;
  return s.length_m / Math.max(v, 0.5);
}

/**
 * Copia de un escenario con el perfil aplicado (modo relativo). El original queda igual (modo absoluto).
 *  · referencias sentada y de pie propias; tolerancia de postura propia;
 *  · tramos exigentes (N2+) limitados a la tolerancia demostrada en ese nivel y postura × extensionDuracion,
 *    contando los tramos seguidos como un solo esfuerzo; lo que sobra baja un nivel. Si un nivel no tiene evidencia,
 *    se usa el nivel más alto que sí la tenga (no se supone nada). Sustituye la regla 45 s → 90 s de L0.2;
 *  · la variante de subida al 90 % (relativa porque depende de la referencia personal).
 * Devuelve {escenario, cambios, pendientes}.
 */
export function aplicarPerfil(esc, p, opciones = {}) {
  const e = clone(esc), cambios = [], faltan = [], R = referencias(p), reglas = { ...REGLAS_DEFECTO, ...(p.reglas || {}), ...opciones };
  if (R.referenceRpm) { for (const s of e.segments) s.referenceRpm = R.referenceRpm; cambios.push(`referencia sentada ${R.referenceRpm} rpm`); } else faltan.push('cadencia natural sentada');
  if (e.modelVersion === MODEL_VERSION) {
    if (R.standingReferenceRpm) { e.params.standingReferenceRpm = R.standingReferenceRpm; cambios.push(`referencia de pie ${R.standingReferenceRpm} rpm`); } else faltan.push('cadencia natural de pie');
    if (R.techTolerance_s) { e.params.techTolerance_s = R.techTolerance_s; cambios.push(`tolerancia de postura ${R.techTolerance_s} s`); } else faltan.push('reacción técnica');
    if (!(e.params.climbMaxRatio > 0) && opciones.subida !== false) { e.params.climbMaxRatio = 0.9; cambios.push('subidas: con intensidad muy alta te acercas al 90 % de tu velocidad en llano (variante)'); }
  }
  if (R.tolerancia && opciones.duraciones !== false) {
    const tol = (post, lv) => {
      if (lv <= 1) return Infinity;
      // monótona: si sostuvo un nivel más alto ese tiempo, el más bajo también
      const t = R.tolerancia[post] || {}, m = Math.max(0, ...[lv, 2, 3, 4].filter((l) => l >= lv).map((l) => t[l] || 0));
      return m ? m * reglas.extensionDuracion : null;
    };
    const nivelConEvidencia = (post, lv) => { for (let l = lv; l >= 1; l--) if (tol(post, l) != null) return l; return 1; };
    const nuevos = [], notas = [];
    let acum = 0, clave = null;
    for (const s0 of e.segments) {
      const post = s0.requiredPosture === 'standing' || (s0.requiredPosture !== 'seated' && s0.posture === 'standing') ? 'standing' : 'seated';
      let s = s0;
      const lvOk = nivelConEvidencia(post, s.level);
      if (lvOk < s.level) { notas.push(`${s.id}: N${s.level} sin evidencia ${post === 'seated' ? 'sentada' : 'de pie'} → N${lvOk}`); s = { ...s, level: lvOk }; }
      const k = post + s.level;
      if (k !== clave) { acum = 0; clave = k; }
      const lim = tol(post, s.level);
      if (!Number.isFinite(lim)) { nuevos.push(s); continue; }
      const t = duracionEstimada(e, s, p), queda = lim - acum;
      if (t <= queda + 3) { acum += t; nuevos.push(s); continue; }
      if (queda >= 10) {
        const f = queda / t, a = { ...s }, b = { ...s, id: s.id + '-b', level: s.level - 1 };
        if (s.length_m != null) { a.length_m = Math.round(s.length_m * f); b.length_m = s.length_m - a.length_m; } else { a.duration_s = Math.round(queda); b.duration_s = s.duration_s - a.duration_s; }
        nuevos.push(a, b); notas.push(`${s.id}: ${Math.round(queda)} s en N${s.level}, el resto en N${s.level - 1}`);
      } else { nuevos.push({ ...s, level: s.level - 1 }); notas.push(acum > 0 ? `${s.id}: N${s.level} → N${s.level - 1} (ya iban ${Math.round(acum)} s seguidos)` : `${s.id}: N${s.level} → N${s.level - 1} (evidencia en N${s.level}: ${Math.round(lim)} s)`); }
      acum = 0; clave = post + (s.level - 1);
    }
    e.segments = nuevos;
    if (notas.length) cambios.push(`duraciones según tu evidencia (× ${reglas.extensionDuracion}): ${notas.join('; ')}`);
  } else if (!R.tolerancia) faltan.push('tolerancia por nivel');
  e.perfil = { id: p.id, nombre: p.nombre, version: p.version, referencias: R, modo: 'relativo' };
  return { escenario: e, cambios, pendientes: faltan };
}

/* ------------------------------------------------------------------ */
/* Observación pasiva y adaptación (brief §5)                          */
/* ------------------------------------------------------------------ */

/**
 * Observaciones de una carrera grabada. Solo se aceptan condiciones equivalentes a la calibración:
 *  · cadencia natural sentada: tramo N2 sentada de al menos minDurNatural_s;
 *  · cadencia natural de pie: tramo N2 de pie de al menos 30 s;
 *  · tolerancia por nivel: tiempo seguido en N2–N4 por postura en que la cadencia no se cayó.
 * Velocidad, aceleración, fuerza, fatiga y recuperación NO se observan en carrera (las condiciones no son
 * equivalentes); se actualizan repitiendo su prueba. opciones: {respeto:'si'|'a-ratos'|'no', completa, fecha}
 */
export function observarCarrera(grab, esc, opciones = {}, reglas = REGLAS_DEFECTO) {
  const fecha = opciones.fecha || grab.creada, obs = [];
  const excl = opciones.respeto !== 'si' ? 'no respetó el nivel requerido' : opciones.completa === false ? 'carrera incompleta' : grab.demo ? 'simulador' : null;
  const tramos = (grab.eventos || []).filter((x) => x.tipo === 'tramo');
  const fin = grab.muestras.length ? grab.muestras[grab.muestras.length - 1].t_ms : 0;
  const bloques = [];
  tramos.forEach((tr, i) => {
    const s = esc.segments.find((x) => x.id === tr.tramo); if (!s) return;
    const t1 = i + 1 < tramos.length ? tramos[i + 1].t_ms : fin;
    const post = s.requiredPosture === 'standing' ? 'standing' : s.requiredPosture === 'seated' ? 'seated' : s.posture;
    const m = grab.muestras.filter((x) => x.t_ms >= tr.t_ms && x.t_ms < t1 && !x.pausa);
    const ult = bloques[bloques.length - 1];
    if (ult && ult.nivel === s.level && ult.postura === post) { ult.m.push(...m); ult.tramos.push(s.id); ult.t1 = t1; }
    else bloques.push({ nivel: s.level, postura: post, m, tramos: [s.id], t0: tr.t_ms, t1 });
  });
  for (const b of bloques) {
    const dur = (b.t1 - b.t0) / 1000;
    const ok = b.m.filter((x) => x.rpmEstado === 'valida' && x.rpm > 0 && (x.postura === b.postura || x.postura === 'indeterminate' || x.postura == null));
    const validas = b.m.length ? (ok.length / b.m.length) * 100 : 0;
    const tercio = (k) => mediana(ok.filter((x) => x.t_ms >= b.t0 + ((b.t1 - b.t0) * k) / 3 && x.t_ms < b.t0 + ((b.t1 - b.t0) * (k + 1)) / 3).map((x) => x.rpm));
    const p1 = tercio(0), p3 = tercio(2);
    const base = { fecha, sesion: grab.id, nivel: b.nivel, postura: b.postura, tramos: b.tramos, dur_s: round(dur, 0), validasPct: round(validas, 0) };
    const motivo = excl || (validas < reglas.minValidas_pct ? 'señal insuficiente' : null);
    if (b.nivel === 2 && dur >= (b.postura === 'seated' ? reglas.minDurNatural_s : 30)) {
      const desc = b.t0 + 15000, v = mediana(ok.filter((x) => x.t_ms >= desc).map((x) => x.rpm));
      if (v) obs.push({ ...base, atributo: b.postura === 'seated' ? 'cadSentada' : 'cadPie', valor: round(v), valida: !motivo, motivo });
    }
    if (b.nivel >= 2 && dur >= 20) {
      const sostuvo = p1 && p3 && p3 >= p1 * (1 - reglas.bajadaSostenida_pct / 100);
      obs.push({ ...base, atributo: 'toleranciaNivel', valor: round(dur, 0), valida: !motivo && !!sostuvo, motivo: motivo || (sostuvo ? null : 'la cadencia se cayó') });
    }
  }
  return obs;
}

/**
 * Actualiza el perfil con las observaciones acumuladas. Mueve un valor solo con tendencia consistente (PP05) y
 * nunca por una sesión atípica, incompleta, con mala señal o sin respetar el nivel (PP06, PP07). Crea versión nueva
 * si algo cambió. Las observaciones nuevas se añaden al perfil (con su marca de válida/atípica).
 */
export function actualizarPerfil(perfilBase, nuevas = []) {
  const p = clone(perfilBase), R = { ...REGLAS_DEFECTO, ...(p.reglas || {}) }, cambios = [];
  p.observaciones.push(...clone(nuevas));
  for (const id of ['cadSentada', 'cadPie']) {
    const a = p.atributos[id]; if (!a) continue;
    const desde = a.recalibrado || '';
    const val = p.observaciones.filter((o) => o.atributo === id && o.valida && o.fecha >= desde && !o.usada);
    if (!val.length) continue;
    // atípicas: z robusto contra la mediana de la ventana (incluye el valor vigente como ancla)
    const ventana = val.slice(-R.ventana), vals = ventana.map((o) => o.valor).concat([a.vigente]);
    const med = mediana(vals), mad = mediana(vals.map((v) => Math.abs(v - med))) || med * 0.02;
    for (const o of ventana) { o.z = round((0.6745 * (o.valor - med)) / mad, 2); o.atipica = Math.abs(o.z) > R.atipico_z; }
    const buenas = ventana.filter((o) => !o.atipica);
    if (buenas.length < R.minObservaciones) continue;
    const ult = buenas.slice(-R.minObservaciones), dif = ult.map((o) => ((o.valor - a.vigente) / a.vigente) * 100);
    const consistente = dif.every((d) => d >= R.umbral_pct) || dif.every((d) => d <= -R.umbral_pct);
    if (!consistente) continue;
    const objetivo = mediana(ult.map((o) => o.valor)), tope = (a.vigente * R.maxCambio_pct) / 100;
    const nuevo = round(a.vigente + Math.max(-tope, Math.min(tope, objetivo - a.vigente)));
    cambios.push({ atributo: id, antes: a.vigente, despues: nuevo, evidencia: ult.map((o) => o.sesion) });
    a.vigente = nuevo; a.fecha = hoy(); a.n += ult.length; a.confianza = 'alta';
    a.historial.push({ fecha: a.fecha, valor: nuevo, fuente: `sesiones (${ult.length})`, n: ult.length, confianza: 'alta', detalle: { evidencia: ult.map((o) => o.sesion), objetivo } });
    for (const o of ult) o.usada = true;
  }
  // Tolerancia por nivel: crece con evidencia repetida (segunda mejor de la ventana), con tope de crecimiento.
  const tolA = p.atributos.toleranciaNivel;
  if (tolA) {
    const t = clone(tolA.vigente), antes = clone(tolA.vigente); let cambio = false;
    for (const post of ['seated', 'standing']) for (const lv of [2, 3, 4]) {
      const ev = p.observaciones.filter((o) => o.atributo === 'toleranciaNivel' && o.valida && o.postura === post && o.nivel === lv).slice(-R.ventana).map((o) => o.valor).sort((x, y) => y - x);
      if (ev.length < 2) continue;
      const segunda = ev[1], act = Math.max(0, ...[lv, 2, 3, 4].filter((l) => l >= lv).map((l) => t[post]?.[l] || 0)); // monótona
      if (segunda <= act) continue;
      const nuevo = act ? Math.min(segunda, Math.round(act * (1 + R.maxCrecimientoTolerancia_pct / 100))) : segunda;
      (t[post] ||= {})[lv] = nuevo; cambio = true;
    }
    if (cambio) {
      tolA.vigente = t; tolA.fecha = hoy();
      tolA.historial.push({ fecha: tolA.fecha, valor: clone(t), fuente: 'sesiones', n: null, confianza: 'media' });
      cambios.push({ atributo: 'toleranciaNivel', antes, despues: t });
    }
  }
  if (!cambios.length) { p.actualizado = hoy(); return { perfil: p, cambios }; }
  return { perfil: nuevaVersion(p, 'evidencia de sesiones', cambios), cambios };
}

/** Perfil tal como era en una versión (para reproducir resultados históricos: PP10). */
export function perfilEnVersion(p, version) {
  const v = p.versiones.find((x) => x.version === version); if (!v) return null;
  const q = clone(p); q.version = version;
  for (const [k, val] of Object.entries(v.vigentes)) if (q.atributos[k]) q.atributos[k].vigente = clone(val);
  for (const k of Object.keys(q.atributos)) if (!(k in v.vigentes)) delete q.atributos[k];
  return q;
}

/** Convierte un perfil de la prueba inicial L0.2 (formato chimera-racelab-perfil-v1) en perfil de jugador. */
export function desdePerfilL02(old, nombre = 'Jugador') {
  const p = nuevoPerfil(nombre), f = old.creado;
  const put = (id, valor, conf = 'media') => { if (valor == null) return; p.atributos[id] = { inicial: valor, vigente: valor, unidad: ATR[id].unidad, fecha: f, n: 1, fuente: 'prueba inicial L0.2', confianza: conf, historial: [{ fecha: f, valor, fuente: 'prueba inicial L0.2', n: 1, confianza: conf }] }; };
  put('cadSentada', old.cadSentada); put('cadPie', old.cadPie); put('reaccion', old.reaccionMediana_s, 'baja');
  if (old.nivelMax >= 2) { const t = { seated: {}, standing: {} }; for (const e of old.escalera || []) if (e.completo && e.nivel >= 2) t.seated[e.nivel] = Math.round(e.dur_s); put('toleranciaNivel', t, 'baja'); }
  return nuevaVersion(p, 'importado de la prueba inicial L0.2', []);
}

export function validarPerfil(p) {
  const E = [];
  if (!p || p.format !== FORMATO_PERFIL_JUGADOR) E.push('No es un perfil de jugador (formato).');
  else { if (!p.id) E.push('Falta id.'); if (typeof p.atributos !== 'object') E.push('Faltan atributos.'); if (!Array.isArray(p.versiones)) E.push('Faltan versiones.'); }
  return E;
}

/**
 * Comparador de perfiles (brief §6): corre el mismo escenario y el mismo equipo para varios perfiles, con una
 * entrada equivalente respecto de la referencia de cada uno (intensidad × su cadencia natural en cada postura).
 * perfil null = modelo con parámetros absolutos (sin perfil) y la cadencia indicada en `absoluto`.
 * entradas: [{nombre, perfil, cadencias?:{seated, standing}}] · opciones: {intensidad, estrategia, duraciones}
 */
export function compararPerfiles(esc, entradas, opciones = {}) {
  const k = opciones.intensidad ?? 1;
  return entradas.map((en) => {
    const cad = en.cadencias || { seated: en.perfil?.atributos.cadSentada?.vigente ?? 80, standing: en.perfil?.atributos.cadPie?.vigente ?? 55 };
    const ap = en.perfil ? aplicarPerfil(esc, en.perfil, { duraciones: opciones.duraciones }) : { escenario: clone(esc), cambios: [], pendientes: [] };
    const rpm = { seated: round(cad.seated * k, 1), standing: round(cad.standing * k, 1) };
    const r = simularPolitica(ap.escenario, politicaPostura(opciones.estrategia || 'respetar', { rpm }), { traza: false });
    const sm = r.ok ? r.resultado.summary : null;
    const ref = { seated: ap.escenario.segments[0].referenceRpm, standing: ap.escenario.params.standingReferenceRpm ?? null };
    return { nombre: en.nombre, modo: en.perfil ? 'relativo' : 'absoluto', perfilVersion: en.perfil?.version ?? null, rpm, ref,
      rRel: { seated: round(rpm.seated / ref.seated, 3), standing: ref.standing ? round(rpm.standing / ref.standing, 3) : null },
      tiempo_s: sm ? round(sm.time_s, 1) : null, distancia_m: sm ? round(sm.distance_m, 1) : null, tramos: ap.escenario.segments.length,
      cambios: ap.cambios, pendientes: ap.pendientes, errores: r.ok ? null : r.errores };
  });
}
