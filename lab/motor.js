// Chimera · Race Lab — motor de simulación
// Módulo puro (sin DOM): funciona igual en el navegador y en Node (tests).
// arcade-lab-0.1: fórmulas del Development Brief 0.2, sección 05 (modelo original, intacto).
// arcade-lab-0.2: extensiones experimentales del brief L0.2 (nivel requerido, efectividad técnica,
//   referencia de pie, hipótesis de curvas y agilidad). Con sus valores de control reproduce 0.1.

export const MODEL_VERSION_01 = 'arcade-lab-0.1';
export const MODEL_VERSION = 'arcade-lab-0.2';
export const MODEL_VERSIONS = [MODEL_VERSION_01, MODEL_VERSION];
export const es02 = (esc) => esc?.modelVersion === MODEL_VERSION;
export const RESULT_FORMAT = 'chimera-racelab-resultado-v1';

export const DEFAULT_PARAMS = Object.freeze({
  dt_s: 0.1,
  maxSpeed_mps: 12,
  basePropulsion_mps2: 1.7,
  gradeCoef_mps2_per_pct: 0.065,
  drag_per_m: 0.04,
  climbBonusMax: 0.4,
  massFactor: 1,
  // Extensión 22-dic (aprobada por Mafer): cadencia de referencia cuando está de pie en un tramo que lo permite.
  // Opcional: si falta, se usa la referencia del tramo (comportamiento original de los fixtures).
  standingReferenceRpm: 65,
});
export const PARAMS_OPCIONALES = ['standingReferenceRpm'];

// Rangos válidos de cada parámetro (min/max inclusivos, gt = estrictamente mayor que)
export const PARAM_RULES = Object.freeze({
  dt_s: { min: 0.02, max: 1, unidad: 's' },
  maxSpeed_mps: { gt: 0, unidad: 'm/s' },
  basePropulsion_mps2: { min: 0, unidad: 'm/s²' },
  gradeCoef_mps2_per_pct: { min: 0, unidad: 'm/s² por %' },
  drag_per_m: { min: 0, unidad: '1/m' },
  climbBonusMax: { min: 0, max: 1, unidad: '' },
  massFactor: { gt: 0, unidad: '' },
  standingReferenceRpm: { gt: 0, unidad: 'rpm' },
});

// Parámetros nuevos de arcade-lab-0.2. Todos experimentales y editables (brief L0.2, bloques B, C, D, E).
export const DEFAULT_PARAMS_02 = Object.freeze({
  ...DEFAULT_PARAMS,
  climbBonusMax: 0.6,
  standingReferenceRpm: 65,
  standingRefScope: 'siempre', // 'siempre': de pie usa su referencia en cualquier tramo · 'permitido': solo donde de pie está permitido (regla 0.1)
  curveReference: 'postura', // B03 · 'postura': las curvas de las bestias usan la cadencia relativa a la postura · 'tramo': usan la referencia del tramo
  levelN1: 0.85, levelN2: 1, levelN3: 1.15, levelN4: 1.3, // C02 · factor de propulsión por nivel requerido (todos 1 = control)
  levelRamp_s: 3, // C04 · segundos para pasar del factor del nivel anterior al nuevo
  techPenaltyBaja: 0.15, techPenaltyMedia: 0.35, techPenaltyAlta: 0.55, // D01 · pérdida máxima por postura incorrecta
  techTolerance_s: 2, // D02 · tolerancia al cambiar la postura requerida (al entrar y al anticiparse)
  techHold_s: 1.5, // D02 · si la cámara pierde la postura, se mantiene la última conocida este tiempo
  techOnset_s: 0.5, // D02 · segundos para que la pérdida llegue a su máximo
  techRecovery_s: 1, // D02 · segundos para recuperar el 100 % al corregir la postura
  climbMaxRatio: 0, // variante 24-dic (Mafer): en subida, velocidad estable máxima = esta fracción de la del mismo esfuerzo en llano (0 = apagada)
  climbCapFullGrade_pct: 4, // pendiente desde la que rige el tope completo; por debajo se reduce gradualmente desde 100 %
  climbRefLevel: 1, // nivel del llano de referencia (N1 = rodar cómodo en llano)
  climbKnee: 0.6, // fracción del tope desde la que empieza a frenar suavemente
  agilityMitigation: 0, // E03 · hipótesis opcional: fracción de la pérdida técnica que la agilidad media del equipo evita (0 = apagada)
});
export const PARAM_RULES_02 = Object.freeze({
  standingRefScope: { opciones: ['siempre', 'permitido'], unidad: '' },
  curveReference: { opciones: ['postura', 'tramo'], unidad: '' },
  levelN1: { min: 0, unidad: '×' }, levelN2: { min: 0, unidad: '×' }, levelN3: { min: 0, unidad: '×' }, levelN4: { min: 0, unidad: '×' },
  levelRamp_s: { min: 0, max: 30, unidad: 's' },
  techPenaltyBaja: { min: 0, max: 1, unidad: '' }, techPenaltyMedia: { min: 0, max: 1, unidad: '' }, techPenaltyAlta: { min: 0, max: 1, unidad: '' },
  techTolerance_s: { min: 0, max: 10, unidad: 's' }, techHold_s: { min: 0, max: 10, unidad: 's' },
  techOnset_s: { min: 0, max: 10, unidad: 's' }, techRecovery_s: { min: 0, max: 10, unidad: 's' },
  agilityMitigation: { min: 0, max: 1, unidad: '' },
  climbMaxRatio: { min: 0, max: 1, unidad: '' }, climbCapFullGrade_pct: { gt: 0, max: 30, unidad: '%' }, climbKnee: { min: 0, max: 0.99, unidad: '' }, climbRefLevel: { min: 1, max: 4, unidad: '' },
});
export const PARAMS_OPCIONALES_02 = ['climbMaxRatio', 'climbCapFullGrade_pct', 'climbKnee', 'climbRefLevel'];
export const POSTURAS_REQ = ['free', 'seated', 'standing'];
export const DIFICULTADES = ['regular', 'baja', 'media', 'alta'];
export const OBSTACULOS = ['recta', 'curva', 'ondulaciones', 'raices', 'rocas', 'colina', 'bajada'];
export const paramsPorDefecto = (esc) => (es02(esc) ? DEFAULT_PARAMS_02 : DEFAULT_PARAMS);
export const reglasParams = (esc) => (es02(esc) ? { ...PARAM_RULES, ...PARAM_RULES_02 } : PARAM_RULES);
/** De pie permitido: en 0.2 lo decide la postura requerida si existe (sentada = no permitido). */
export const dePiePermitido = (seg) => (seg.requiredPosture ? seg.requiredPosture !== 'seated' : !!seg.standingAllowed);

export const LIMITS = Object.freeze({ maxDuration_s: 3600, maxSteps: 200000, minBeasts: 4, maxBeasts: 6 });

export const CURVE_PRESETS = Object.freeze({
  neutral: [[0, 0], [0.25, 1], [1, 1]],
  titan: [[0, 0], [0.4, 0.9], [0.55, 1], [0.75, 0.7], [1, 0.3]],
  errante: [[0, 0], [0.4, 0.45], [0.65, 0.9], [0.8, 1], [1, 0.85]],
  velocista: [[0, 0], [0.4, 0.25], [0.6, 0.55], [0.8, 0.9], [1, 1]],
});

const EPS = 1e-9;
/** Meta del recorrido: 'tiempo' (tramos por duración, por defecto) o 'distancia' (tramos por metros). */
export const esDistancia = (esc) => esc?.meta === 'distancia';
export const longitudTotal = (esc) => (esc.segments || []).reduce((a, s) => a + (s.length_m || 0), 0);
export const CURVAS = ['izquierda', 'derecha'];
export const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const fin = (x) => typeof x === 'number' && Number.isFinite(x);
export const clone = (o) => JSON.parse(JSON.stringify(o));

/** Duración de un tramo definido por vueltas a RPM constante (s). */
export function vueltasADuracion(turns, rpm) {
  if (!(rpm > 0)) throw new Error('Con 0 rpm la duración debe darse en segundos, no en vueltas.');
  return (turns * 60) / rpm;
}

/** Interpolación lineal por tramos (incluye extremos; sin splines). */
export function interpolarCurva(curve, x) {
  if (x <= curve[0][0]) return curve[0][1];
  for (let i = 1; i < curve.length; i++) {
    const [x0, y0] = curve[i - 1], [x1, y1] = curve[i];
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return curve[curve.length - 1][1];
}

/* ------------------------------------------------------------------ */
/* Validación                                                          */
/* ------------------------------------------------------------------ */

/** Devuelve una lista de errores {ruta, mensaje}. Lista vacía = escenario válido. */
export function validarEscenario(esc, { permitirDePieNoPermitido = false } = {}) {
  const E = [];
  const err = (ruta, mensaje) => E.push({ ruta, mensaje });
  if (!esc || typeof esc !== 'object') return [{ ruta: '', mensaje: 'El escenario no es un objeto.' }];
  if (typeof esc.id !== 'string' || !esc.id.trim()) err('id', 'El identificador no puede estar vacío.');
  if (esc.meta !== undefined && esc.meta !== 'tiempo' && esc.meta !== 'distancia') err('meta', 'La meta debe ser tiempo o distancia.');
  const porDist = esDistancia(esc);
  if (!MODEL_VERSIONS.includes(esc.modelVersion)) err('modelVersion', `La versión del modelo debe ser ${MODEL_VERSIONS.join(' o ')}.`);
  const v02 = es02(esc);

  const p = esc.params;
  if (!p || typeof p !== 'object') err('params', 'Faltan los parámetros del modelo.');
  else for (const [k, r] of Object.entries(reglasParams(esc))) {
    const v = p[k];
    if (v == null && (PARAMS_OPCIONALES.includes(k) || PARAMS_OPCIONALES_02.includes(k))) continue;
    if (r.opciones) { if (!r.opciones.includes(v)) err(`params.${k}`, `Debe ser ${r.opciones.join(' o ')}.`); continue; }
    if (!fin(v)) { err(`params.${k}`, 'Debe ser un número finito.'); continue; }
    if (r.min !== undefined && v < r.min) err(`params.${k}`, `Debe ser ≥ ${r.min}.`);
    if (r.max !== undefined && v > r.max) err(`params.${k}`, `Debe ser ≤ ${r.max}.`);
    if (r.gt !== undefined && !(v > r.gt)) err(`params.${k}`, `Debe ser mayor que ${r.gt}.`);
  }
  const vmax = p && fin(p.maxSpeed_mps) ? p.maxSpeed_mps : DEFAULT_PARAMS.maxSpeed_mps;
  const v0 = esc.initialSpeed_mps ?? 0;
  if (!fin(v0) || v0 < 0 || v0 > vmax) err('initialSpeed_mps', `Debe estar entre 0 y ${vmax} m/s.`);

  const B = esc.beasts;
  if (!Array.isArray(B)) err('beasts', 'Falta la lista de bestias.');
  else {
    if (B.length < LIMITS.minBeasts || B.length > LIMITS.maxBeasts)
      err('beasts', `El equipo debe tener entre ${LIMITS.minBeasts} y ${LIMITS.maxBeasts} bestias (tiene ${B.length}).`);
    const ids = new Set();
    B.forEach((b, i) => {
      const r = `beasts[${i}]`;
      if (!b || typeof b !== 'object') { err(r, 'Bestia inválida.'); return; }
      if (typeof b.id !== 'string' || !b.id.trim()) err(`${r}.id`, 'Identificador vacío.');
      else if (ids.has(b.id)) err(`${r}.id`, `Identificador repetido: ${b.id}.`);
      else ids.add(b.id);
      for (const k of ['speed', 'traction'])
        if (!fin(b[k]) || b[k] < 0 || b[k] > 1) err(`${r}.${k}`, 'Debe estar entre 0 y 1.');
      if (b.agility != null && (!fin(b.agility) || b.agility < 0 || b.agility > 1)) err(`${r}.agility`, 'Debe estar entre 0 y 1.');
      const c = b.curve;
      if (!Array.isArray(c) || c.length < 2) { err(`${r}.curve`, 'La curva necesita al menos 2 puntos.'); return; }
      let ok = true;
      c.forEach((pt, j) => {
        if (!Array.isArray(pt) || pt.length !== 2 || !fin(pt[0]) || !fin(pt[1])) { ok = false; err(`${r}.curve[${j}]`, 'Punto inválido: debe ser [x, y].'); return; }
        if (pt[0] < 0 || pt[0] > 1 || pt[1] < 0 || pt[1] > 1) { ok = false; err(`${r}.curve[${j}]`, 'x e y deben estar entre 0 y 1.'); }
        if (j > 0 && Array.isArray(c[j - 1]) && !(pt[0] > c[j - 1][0])) { ok = false; err(`${r}.curve[${j}]`, 'Los valores de x deben ser estrictamente crecientes.'); }
      });
      if (ok) {
        if (c[0][0] !== 0 || c[c.length - 1][0] !== 1) err(`${r}.curve`, 'La curva debe empezar en x=0 y terminar en x=1.');
        if (c[0][1] !== 0) err(`${r}.curve`, 'La respuesta en x=0 debe ser 0.');
      }
    });
  }

  const S = esc.segments;
  if (!Array.isArray(S) || !S.length) err('segments', 'Debe haber al menos un tramo.');
  else {
    const ids = new Set();
    let total = 0, pasos = 0;
    const dt = p && fin(p.dt_s) && p.dt_s > 0 ? p.dt_s : DEFAULT_PARAMS.dt_s;
    S.forEach((s, i) => {
      const r = `segments[${i}]`;
      if (!s || typeof s !== 'object') { err(r, 'Tramo inválido.'); return; }
      if (typeof s.id !== 'string' || !s.id.trim()) err(`${r}.id`, 'Identificador vacío.');
      else if (ids.has(s.id)) err(`${r}.id`, `Identificador repetido: ${s.id}.`);
      else ids.add(s.id);
      if (porDist) { if (!fin(s.length_m) || s.length_m <= 0) err(`${r}.length_m`, 'El largo debe ser mayor que 0 m.'); }
      else if (!fin(s.duration_s) || s.duration_s <= 0) err(`${r}.duration_s`, 'La duración debe ser mayor que 0.');
      else { total += s.duration_s; pasos += Math.ceil(s.duration_s / dt - EPS); }
      if (s.turn != null && !CURVAS.includes(s.turn)) err(`${r}.turn`, 'La curva debe ser izquierda, derecha o ninguna.');
      if (!fin(s.grade_pct) || s.grade_pct < -30 || s.grade_pct > 30) err(`${r}.grade_pct`, 'La pendiente debe estar entre -30 y 30 %.');
      if (!fin(s.driveFactor) || s.driveFactor < 0 || s.driveFactor > 1) err(`${r}.driveFactor`, 'Debe estar entre 0 y 1.');
      if (!fin(s.rolling_mps2) || s.rolling_mps2 < 0) err(`${r}.rolling_mps2`, 'Debe ser ≥ 0.');
      if (!fin(s.rpm) || s.rpm < 0) err(`${r}.rpm`, 'Debe ser ≥ 0.');
      if (!fin(s.referenceRpm) || s.referenceRpm <= 0) err(`${r}.referenceRpm`, 'Debe ser mayor que 0.');
      if (!Number.isInteger(s.level) || s.level < 1 || s.level > 4) err(`${r}.level`, 'El nivel debe ser un entero de 1 a 4.');
      if (s.posture !== 'seated' && s.posture !== 'standing') err(`${r}.posture`, 'La postura debe ser seated o standing.');
      if (typeof s.standingAllowed !== 'boolean') err(`${r}.standingAllowed`, 'Debe ser verdadero o falso.');
      if (s.requiredPosture != null && !POSTURAS_REQ.includes(s.requiredPosture)) err(`${r}.requiredPosture`, 'La postura requerida debe ser free, seated o standing.');
      if (s.difficulty != null && !DIFICULTADES.includes(s.difficulty)) err(`${r}.difficulty`, 'La dificultad técnica debe ser regular, baja, media o alta.');
      if (s.obstacle != null && typeof s.obstacle !== 'string') err(`${r}.obstacle`, 'El obstáculo debe ser un texto.');
      if (!v02 && !permitirDePieNoPermitido && s.posture === 'standing' && s.standingAllowed === false)
        err(`${r}.posture`, 'De pie no está permitido en este tramo.');
    });
    if (total > LIMITS.maxDuration_s) err('segments', `La duración total (${total} s) supera ${LIMITS.maxDuration_s} s.`);
    if (pasos > LIMITS.maxSteps) err('segments', `El total de pasos (${pasos}) supera ${LIMITS.maxSteps}.`);
  }
  return E;
}

/* ------------------------------------------------------------------ */
/* Física                                                              */
/* ------------------------------------------------------------------ */

const media = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
/** Agilidad media del equipo (E03). Una bestia sin agilidad cuenta como 0,5. */
export const agilidadMedia = (beasts) => media(beasts.map((b) => (fin(b.agility) ? b.agility : 0.5)));

/** Factor de nivel requerido (C02), con rampa desde el nivel del tramo anterior (C04). 0.1 → 1. */
export function factorNivel(params, seg, prev, tSeg) {
  const L = (n) => (fin(params[`levelN${n}`]) ? params[`levelN${n}`] : 1);
  const cur = L(seg.level);
  if (!prev || !(params.levelRamp_s > 0)) return cur;
  const ant = L(prev.level);
  return ant + (cur - ant) * clamp(tSeg / params.levelRamp_s, 0, 1);
}

/** Pérdida máxima por postura incorrecta según la dificultad técnica del tramo (D01), con la hipótesis de agilidad (E03). */
export function penalizacionTecnica(params, seg, beasts) {
  const base = { baja: params.techPenaltyBaja, media: params.techPenaltyMedia, alta: params.techPenaltyAlta }[seg.difficulty] ?? 0;
  if (!fin(base) || base <= 0) return 0;
  const mit = fin(params.agilityMitigation) ? params.agilityMitigation : 0;
  return base * (1 - mit * agilidadMedia(beasts));
}

/**
 * Factores de propulsión para un tramo, una cadencia y una postura.
 * ctx (solo 0.2): {v02, L: factor de nivel, E: efectividad técnica}.
 */
export function factores(params, beasts, seg, rpm, posture, ctx = {}) {
  const v02 = !!ctx.v02;
  const permitido = v02 ? dePiePermitido(seg) : seg.standingAllowed;
  const dePieValido = posture === 'standing' && permitido;
  const usaRefPie = posture === 'standing' && params.standingReferenceRpm > 0 && (v02 && params.standingRefScope === 'siempre' ? true : permitido);
  const ref = usaRefPie ? params.standingReferenceRpm : seg.referenceRpm;
  const r = clamp(rpm / ref, 0, 1);
  const rCurva = v02 && params.curveReference === 'tramo' ? clamp(rpm / seg.referenceRpm, 0, 1) : r;
  const w = clamp(seg.grade_pct / 20, 0, 1);
  let sum = 0, sumTr = 0;
  const contrib = beasts.map((b) => {
    const q = interpolarCurva(b.curve, rCurva);
    const trait = 0.7 + 0.6 * ((1 - w) * b.speed + w * b.traction);
    sum += q * trait; sumTr += b.traction;
    return { id: b.id, q, trait, response: q * trait };
  });
  const teamResponse = sum / beasts.length; // media: normaliza 4–6, sin coordinación
  const meanTraction = sumTr / beasts.length;
  const M = dePieValido ? 1 + params.climbBonusMax * w * meanTraction : 1;
  const L = v02 && fin(ctx.L) ? ctx.L : 1;
  const E = v02 && fin(ctx.E) ? ctx.E : 1;
  let prop = params.basePropulsion_mps2 * r * teamResponse * seg.driveFactor * M * L * E;
  // Variante de subida (24-dic): la velocidad estable en subida se acerca, sin pasarlo, a climbMaxRatio × la
  // velocidad de crucero de la persona en llano (sentada, cadencia cómoda = 0,8 × referenceRpm, nivel climbRefLevel = N1, mismo terreno).
  // Relativa al perfil porque referenceRpm sale de la prueba inicial. Rodilla suave: por debajo de climbKnee no cambia nada.
  let climbCap = null;
  if (v02 && params.climbMaxRatio > 0 && seg.grade_pct > 0 && params.drag_per_m > 0) {
    let sumF = 0;
    for (const b of beasts) sumF += interpolarCurva(b.curve, 0.8) * (0.7 + 0.6 * b.speed);
    const lRef = params['levelN' + (params.climbRefLevel || 1)] ?? 1;
    const netLlano = params.basePropulsion_mps2 * 0.8 * (sumF / beasts.length) * seg.driveFactor * lRef - seg.rolling_mps2;
    if (netLlano > 0) {
      const tope = 1 - (1 - params.climbMaxRatio) * clamp(seg.grade_pct / (params.climbCapFullGrade_pct || 4), 0, 1);
      const vCap = tope * Math.sqrt(netLlano / params.drag_per_m);
      const resist = seg.rolling_mps2 + params.gradeCoef_mps2_per_pct * seg.grade_pct;
      const vRaw = Math.sqrt(Math.max(0, prop - resist) / params.drag_per_m);
      const k = params.climbKnee ?? 0.6, vK = k * vCap;
      if (vRaw > vK) {
        const v = vK + (vCap - vK) * Math.tanh((vRaw - vK) / (vCap - vK));
        climbCap = { tope, vCap, vSinTope: vRaw, sinTope: prop };
        prop = resist + params.drag_per_m * v * v;
      }
    }
  }
  return { r, rCurva, ref, w, teamResponse, meanTraction, M, L, E, prop, contrib, climbCap };
}

/**
 * Efectividad técnica por postura (D01–D02). Máquina de estados por paso, igual en sintético, en vivo y reproducción.
 * Estados: libre · correcta · tolerancia (recién cambió el requisito) · anticipada (ya adoptó la del tramo siguiente)
 *          · indeterminada (la cámara no sabe: no se penaliza) · incorrecta.
 */
export class Tecnica {
  constructor(params, beasts) { this.P = params; this.beasts = beasts; this.E = 1; this.ultima = null; this.edad = Infinity; }
  /** Postura que cuenta tras aplicar la retención por pérdida breve de confianza. */
  postura(obs, h) {
    if (obs === 'seated' || obs === 'standing') { this.ultima = obs; this.edad = 0; return obs; }
    this.edad += h;
    return this.ultima && this.edad <= (this.P.techHold_s ?? 0) + EPS ? this.ultima : 'indeterminate';
  }
  paso({ seg, prev, sig, tSeg, tFalta, postura, h }) {
    const P = this.P, req = seg.requiredPosture || 'free', pen = penalizacionTecnica(P, seg, this.beasts);
    const tol = P.techTolerance_s ?? 0, cambio = !prev || (prev.requiredPosture || 'free') !== req;
    let estado, objetivo = 1;
    if (req === 'free') estado = 'libre';
    else if (postura === 'indeterminate') estado = 'indeterminada';
    else if (postura === req) estado = 'correcta';
    else if (cambio && tSeg < tol - EPS) estado = 'tolerancia';
    else if (sig && sig.requiredPosture && sig.requiredPosture !== req && postura === sig.requiredPosture && tFalta != null && tFalta <= tol + EPS) estado = 'anticipada';
    else { estado = 'incorrecta'; objetivo = 1 - pen; } // con pérdida 0 (dificultad regular) se registra pero no penaliza
    if (pen <= 0) this.E = 1;
    else if (objetivo < this.E) this.E = P.techOnset_s > 0 ? Math.max(objetivo, this.E - (h * pen) / P.techOnset_s) : objetivo;
    else if (objetivo > this.E) this.E = P.techRecovery_s > 0 ? Math.min(objetivo, this.E + (h * pen) / P.techRecovery_s) : objetivo;
    return { E: this.E, estado, req };
  }
}

/** Un paso de integración. Muta st {t,x,v,rev} y devuelve los términos del paso. */
function integrar(params, st, f, seg, rpm, dt) {
  const v = st.v;
  const slope = params.gradeCoef_mps2_per_pct * seg.grade_pct;
  const drag = params.drag_per_m * v * v;
  const aRaw = (f.prop - seg.rolling_mps2 - slope - drag) / params.massFactor;
  const vNext = clamp(v + aRaw * dt, 0, params.maxSpeed_mps);
  const aEff = (vNext - v) / dt;
  st.x += ((v + vNext) * dt) / 2;
  st.rev += (rpm * dt) / 60;
  st.v = vNext;
  st.t += dt;
  return { slope, drag, aRaw, aEff };
}

function filaTraza(escId, seg, st, dt, rpm, f, term, extra, contrib) {
  const row = {
    scenario_id: escId, segment_id: seg.id, time_s: st.t, dt_s: dt,
    grade_pct: seg.grade_pct, level: extra.level, posture: extra.posture,
    rpm, reference_rpm: seg.referenceRpm, r: f.r, w: f.w, team_response: f.teamResponse,
    posture_multiplier: f.M, propulsion_mps2: f.prop, rolling_mps2: seg.rolling_mps2,
    slope_term_mps2: term.slope, drag_term_mps2: term.drag,
    accel_raw_mps2: term.aRaw, accel_effective_mps2: term.aEff,
    speed_mps: st.v, distance_m: st.x, revolutions: st.rev,
  };
  if (extra.tec) Object.assign(row, { applied_reference_rpm: f.ref, level_factor: f.L, required_posture: extra.tec.req, tech_status: extra.tec.estado, tech_effectiveness: f.E });
  if (extra.live) Object.assign(row, extra.live);
  if (contrib) for (const c of f.contrib) row[`beast_${c.id}_response`] = c.response;
  return row;
}

function nuevoAcumTramo(seg, st) {
  return { seg, t0: st.t, x0: st.x, v0: st.v, rev0: st.rev, tAct: 0, sProp: 0, sM: 0, sRpm: 0, sL: 0, sE: 0, dePieNoPermitido: 0,
    tec: { tReq: 0, correcta: 0, incorrecta: 0, tolerancia: 0, anticipada: 0, indeterminada: 0, libre: 0, perdida: 0, tAfect: 0, dAfect: 0, reaccion: null, sinReaccion: false } };
}
function acumular(a, f, rpm, h, st, vAntes, tec) {
  a.tAct += h; a.sProp += f.prop * h; a.sM += f.M * h; a.sRpm += rpm * h; a.sL += f.L * h; a.sE += f.E * h;
  if (!tec) return;
  const T = a.tec;
  T[tec.estado] += h;
  if (tec.req !== 'free') T.tReq += h;
  T.perdida += (1 - f.E) * h;
  if (f.E < 1 - 1e-9) { T.tAfect += h; T.dAfect += ((vAntes + st.v) * h) / 2; }
  if (T.reaccion == null && tec.estado === 'correcta') T.reaccion = Math.max(0, st.t - a.t0 - h);
}
function cerrarTramo(a, st, v02, prev) {
  const time = st.t - a.t0, dist = st.x - a.x0;
  const k = a.tAct > 0 ? 1 / a.tAct : 0;
  const out = {
    id: a.seg.id, startTime_s: a.t0, endTime_s: st.t, time_s: time, distance_m: dist,
    startSpeed_mps: a.v0, endSpeed_mps: st.v, revolutions: st.rev - a.rev0,
    meanSpeed_mps: time > 0 ? dist / time : 0,
    propulsion_mps2: a.sProp * k, postureMultiplier: a.tAct > 0 ? a.sM * k : 1,
    grade_pct: a.seg.grade_pct, rpm: a.sRpm * k, level: a.seg.level,
    ...(a.dePieNoPermitido ? { standingNotAllowed_s: a.dePieNoPermitido } : {}),
  };
  if (v02) {
    const T = a.tec, req = a.seg.requiredPosture || 'free';
    const cambio = req !== 'free' && (!prev || (prev.requiredPosture || 'free') !== req);
    Object.assign(out, {
      levelFactor: a.tAct > 0 ? a.sL * k : 1, techEffectiveness: a.tAct > 0 ? a.sE * k : 1,
      requiredPosture: req, difficulty: a.seg.difficulty || 'regular', obstacle: a.seg.obstacle || null, terrain: a.seg.terrain || null,
      tech: {
        requiredTime_s: T.tReq, correct_s: T.correcta, wrong_s: T.incorrecta, grace_s: T.tolerancia + T.anticipada, indeterminate_s: T.indeterminada,
        correctPct: T.tReq > 0 ? ((T.correcta + T.tolerancia + T.anticipada) / T.tReq) * 100 : null,
        meanLoss: a.tAct > 0 ? T.perdida * k : 0, affectedTime_s: T.tAfect, affectedDistance_m: T.dAfect,
        transition: cambio, reaction_s: cambio ? T.reaccion : null,
        transitionOk: cambio ? T.reaccion != null && T.reaccion <= 1e-9 + (a.tolerancia ?? 0) : null,
      },
    });
  }
  return out;
}

/** Resumen del desempeño técnico de una carrera (D05). */
export function resumenTecnico(segments) {
  const S = segments.filter((s) => s.tech);
  if (!S.length) return null;
  const sum = (f) => S.reduce((a, s) => a + (f(s) || 0), 0);
  const req = sum((s) => s.tech.requiredTime_s), trans = S.filter((s) => s.tech.transition);
  const reac = trans.map((s) => s.tech.reaction_s).filter((x) => x != null);
  const porObst = {};
  for (const s of S.filter((s) => s.requiredPosture !== 'free')) {
    const k = s.obstacle || 'sin obstáculo', o = (porObst[k] ??= { requiredTime_s: 0, ok_s: 0 });
    o.requiredTime_s += s.tech.requiredTime_s; o.ok_s += s.tech.correct_s + s.tech.grace_s;
  }
  for (const o of Object.values(porObst)) o.correctPct = o.requiredTime_s > 0 ? (o.ok_s / o.requiredTime_s) * 100 : null;
  const tAct = sum((s) => s.time_s);
  return {
    requiredTime_s: req, correctPct: req > 0 ? (sum((s) => s.tech.correct_s + s.tech.grace_s) / req) * 100 : null,
    wrong_s: sum((s) => s.tech.wrong_s), indeterminate_s: sum((s) => s.tech.indeterminate_s),
    transitions: trans.length, transitionsOk: trans.filter((s) => s.tech.transitionOk).length,
    meanReaction_s: reac.length ? media(reac) : null, transitionsSinReaccion: trans.length - reac.length,
    meanLoss: tAct > 0 ? sum((s) => s.tech.meanLoss * s.time_s) / tAct : 0,
    affectedTime_s: sum((s) => s.tech.affectedTime_s), affectedDistance_m: sum((s) => s.tech.affectedDistance_m),
    porObstaculo: porObst,
  };
}

function resumen(esc, st, peak, extra = {}) {
  return {
    scenarioId: esc.id, modelVersion: esc.modelVersion, time_s: st.t, distance_m: st.x,
    revolutions: st.rev, endSpeed_mps: st.v, peakSpeed_mps: peak,
    meanSpeed_mps: st.t > 0 ? st.x / st.t : 0, ...extra,
  };
}

/**
 * Simulación sintética: cada tramo con su cadencia y postura configuradas.
 * Devuelve {ok:false, errores} o {ok:true, resultado}.
 */
export function simular(esc, { traza = true, contribuciones = false } = {}) {
  const errores = validarEscenario(esc);
  if (errores.length) return { ok: false, errores };
  const input = clone(esc);
  const P = input.params, v02 = es02(input);
  const st = { t: 0, x: 0, v: input.initialSpeed_mps ?? 0, rev: 0 };
  const tecnica = v02 ? new Tecnica(P, input.beasts) : null;
  let peak = st.v;
  const trace = [], segments = [];
  const S = input.segments;
  for (let i = 0; i < S.length; i++) {
    const seg = S[i], prev = S[i - 1], sig = S[i + 1];
    const a = nuevoAcumTramo(seg, st); a.tolerancia = P.techTolerance_s;
    const t0 = st.t;
    const f0 = v02 ? null : factores(P, input.beasts, seg, seg.rpm, seg.posture);
    const paso = (dt, tAntes) => {
      let f = f0, tec = null;
      if (v02) {
        const tSeg = tAntes - t0;
        const tFalta = esDistancia(input) ? (st.v > 0.05 ? (a.x0 + seg.length_m - st.x) / st.v : null) : seg.duration_s - tSeg;
        tec = tecnica.paso({ seg, prev, sig, tSeg, tFalta, postura: tecnica.postura(seg.posture, dt), h: dt });
        f = factores(P, input.beasts, seg, seg.rpm, seg.posture, { v02, L: factorNivel(P, seg, prev, tSeg), E: tec.E });
      }
      const vAntes = st.v;
      const term = integrar(P, st, f, seg, seg.rpm, dt);
      return { f, term, tec, vAntes };
    };
    const registrar = ({ f, term, tec, vAntes }, dt) => {
      peak = Math.max(peak, st.v);
      acumular(a, f, seg.rpm, dt, st, vAntes, tec);
      if (traza) trace.push(filaTraza(input.id, seg, st, dt, seg.rpm, f, term, { level: seg.level, posture: seg.posture, tec }, contribuciones));
    };
    if (esDistancia(input)) {
      // Meta en metros: se avanza con paso fijo hasta cruzar el final del tramo (sin dividir el último paso).
      const fin_m = a.x0 + seg.length_m;
      while (st.x < fin_m - EPS && st.t < LIMITS.maxDuration_s - EPS) {
        const dt = P.dt_s;
        registrar(paso(dt, st.t), dt);
      }
      segments.push(cerrarTramo(a, st, v02, prev));
      if (st.x < fin_m - EPS) break; // límite de 3600 s
      continue;
    }
    const n = Math.floor(seg.duration_s / P.dt_s + EPS);
    const resto = seg.duration_s - n * P.dt_s;
    const pasos = resto > EPS ? n + 1 : n;
    for (let k = 0; k < pasos; k++) {
      const dt = k < n ? P.dt_s : resto;
      const r = paso(dt, t0 + k * P.dt_s);
      if (k < n) st.t = t0 + (k + 1) * P.dt_s; // evitar deriva por suma
      else st.t = t0 + seg.duration_s;
      registrar(r, dt);
    }
    st.t = t0 + seg.duration_s;
    segments.push(cerrarTramo(a, st, v02, prev));
  }
  const extra = esDistancia(input) ? { completed: st.x >= longitudTotal(input) - EPS, plannedDistance_m: longitudTotal(input) } : {};
  if (v02) extra.tech = resumenTecnico(segments);
  return {
    ok: true,
    resultado: { format: RESULT_FORMAT, modelVersion: input.modelVersion, experimental: true, fuente: 'sintetica', input, summary: resumen(input, st, peak, extra), segments, trace },
  };
}

/* ------------------------------------------------------------------ */
/* En vivo y reproducción                                              */
/* ------------------------------------------------------------------ */
// El escenario define la línea de tiempo (duración de cada tramo) y el terreno.
// La cadencia y la postura vienen de las muestras. En 0.2 el nivel que cuenta es el requerido por el tramo
// (el jugador ajusta la bici; no hay sensor de resistencia): el nivel de la muestra solo se registra.
// Muestra: {t_ms, rpm, rpmEstado:'valida'|'obsoleta'|'desconectada'|'ausente', postura:'seated'|'standing'|'indeterminate',
//           nivel, pausa:boolean, ...contexto (pulso, giro, etc.; se registra, no afecta)}
// Reglas (brief §04): pausa explícita congela todo; cadencia no válida = contingencia, suspende el avance;
// cero válido = inercia; postura indeterminada = sin bono (en 0.2 se retiene la última postura techHold_s);
// de pie en tramo no permitido = sin bono, se marca.

export const MODOS = Object.freeze({ ACTIVA: 'activa', PAUSA: 'pausa', CONTINGENCIA: 'contingencia', FIN: 'fin' });

export class Carrera {
  constructor(esc, { traza = true, contribuciones = false } = {}) {
    const errores = validarEscenario(esc, { permitirDePieNoPermitido: true });
    if (errores.length) { const e = new Error('Escenario inválido'); e.errores = errores; throw e; }
    this.input = clone(esc);
    this.P = this.input.params;
    this.v02 = es02(this.input);
    this.tecnica = this.v02 ? new Tecnica(this.P, this.input.beasts) : null;
    this.st = { t: 0, x: 0, v: this.input.initialSpeed_mps ?? 0, rev: 0 };
    this.peak = this.st.v;
    this.k = 0; // índice del paso de reloj de pared (k*dt)
    this.muestras = [];
    this.iM = -1; // última muestra aplicada
    this.iSeg = 0;
    this.acum = this._nuevoAcum();
    this.segments = [];
    this.trace = traza ? [] : null;
    this.contribuciones = contribuciones;
    this.porDistancia = esDistancia(this.input);
    this.total = this.porDistancia ? null : this.input.segments.reduce((s, x) => s + x.duration_s, 0);
    this.totalDist = this.porDistancia ? longitudTotal(this.input) : null;
    this.tiempos = { activa_s: 0, pausa_s: 0, contingencia_s: 0 };
    this.transiciones = []; // cambios de modo {wall_s, de, a}
    this.contingencias = []; // eventos de pérdida de señal {wall_s, race_s, duracion_s, estado, v_mps, x_m}
    this.modo = null;
    this.terminada = false;
  }
  _nuevoAcum() { const a = nuevoAcumTramo(this.input.segments[this.iSeg], this.st); a.tolerancia = this.P.techTolerance_s; return a; }
  get tramo() { return this.input.segments[Math.min(this.iSeg, this.input.segments.length - 1)]; }
  get wall_s() { return this.k * this.P.dt_s; }
  /** Tiempo de carrera transcurrido en el tramo actual. */
  get tEnTramo() { return this.st.t - this.acum.t0; }
  /** Lo que falta del tramo actual: metros (por distancia) o segundos (por tiempo). */
  get faltaTramo() { const s = this.tramo; return this.porDistancia ? this.acum.x0 + s.length_m - this.st.x : this.acum.t0 + s.duration_s - this.st.t; }

  /** Agrega una muestra (t_ms creciente). */
  agregar(m) {
    const last = this.muestras[this.muestras.length - 1];
    if (last && m.t_ms < last.t_ms) throw new Error('Las muestras deben llegar en orden temporal.');
    this.muestras.push(m);
  }

  /** Avanza todos los pasos cuyo inicio ya tiene muestra (t ≤ última muestra). */
  avanzar() {
    if (!this.muestras.length) return;
    const tFin = this.muestras[this.muestras.length - 1].t_ms / 1000;
    const dt = this.P.dt_s;
    while (!this.terminada && this.k * dt <= tFin + EPS) {
      const tw = this.k * dt;
      while (this.iM + 1 < this.muestras.length && this.muestras[this.iM + 1].t_ms / 1000 <= tw + EPS) this.iM++;
      const m = this.muestras[Math.max(0, this.iM)];
      if (this.iM < 0) { this.k++; continue; } // aún no hay muestra para este instante
      this._paso(m, dt);
      this.k++;
    }
  }

  _cambioModo(modo) {
    if (modo === this.modo) return;
    const ultima = this.contingencias[this.contingencias.length - 1];
    if (this.modo === MODOS.CONTINGENCIA && ultima && ultima.duracion_s == null) ultima.duracion_s = this.wall_s - ultima.wall_s;
    if (modo === MODOS.CONTINGENCIA) this.contingencias.push({ wall_s: this.wall_s, race_s: this.st.t, v_mps: this.st.v, x_m: this.st.x, duracion_s: null });
    this.transiciones.push({ wall_s: this.wall_s, race_s: this.st.t, de: this.modo, a: modo }); this.modo = modo;
  }

  _paso(m, dt) {
    const P = this.P;
    const liveBase = (modo, extra = {}) => ({
      wall_s: this.wall_s + dt, mode: modo, rpm_observed: m.rpm ?? null, rpm_status: m.rpmEstado,
      posture_observed: m.postura, turn: m.giro ?? null, ...extra,
    });
    if (m.pausa) { this._cambioModo(MODOS.PAUSA); this.tiempos.pausa_s += dt; return; }
    if (m.rpmEstado !== 'valida' || !fin(m.rpm)) {
      this._cambioModo(MODOS.CONTINGENCIA); this.tiempos.contingencia_s += dt;
      const c = this.contingencias[this.contingencias.length - 1]; if (c && !c.estado) c.estado = m.rpmEstado;
      return;
    }
    this._cambioModo(MODOS.ACTIVA);
    this.tiempos.activa_s += dt;
    // 0.2: la postura que cuenta retiene la última conocida si la cámara duda un momento
    const posturaTec = this.v02 ? this.tecnica.postura(m.postura, dt) : m.postura;
    let restante = dt;
    while (restante > EPS && !this.terminada) {
      const S = this.input.segments, seg = S[this.iSeg], prev = S[this.iSeg - 1], sig = S[this.iSeg + 1];
      const finTramo = this.porDistancia ? Infinity : this.acum.t0 + seg.duration_s;
      const h = Math.min(restante, finTramo - this.st.t);
      const postura = posturaTec === 'standing' ? 'standing' : 'seated'; // indeterminada => sin bono
      let f, tec = null;
      if (this.v02) {
        const tSeg = this.st.t - this.acum.t0;
        const tFalta = this.porDistancia ? (this.st.v > 0.05 ? (this.acum.x0 + seg.length_m - this.st.x) / this.st.v : null) : finTramo - this.st.t;
        tec = this.tecnica.paso({ seg, prev, sig, tSeg, tFalta, postura: posturaTec, h });
        f = factores(P, this.input.beasts, seg, m.rpm, postura, { v02: true, L: factorNivel(P, seg, prev, tSeg), E: tec.E });
      } else f = factores(P, this.input.beasts, seg, m.rpm, postura);
      const vAntes = this.st.v;
      const term = integrar(P, this.st, f, seg, m.rpm, h);
      this.peak = Math.max(this.peak, this.st.v);
      const a = this.acum;
      acumular(a, f, m.rpm, h, this.st, vAntes, tec);
      const noPermitido = m.postura === 'standing' && !(this.v02 ? dePiePermitido(seg) : seg.standingAllowed);
      if (noPermitido) a.dePieNoPermitido += h;
      if (this.trace) this.trace.push(filaTraza(this.input.id, seg, this.st, h, m.rpm, f, term,
        { level: this.v02 ? seg.level : m.nivel ?? seg.level, posture: m.postura, tec, live: liveBase(MODOS.ACTIVA, { race_s: this.st.t, standing_not_allowed: noPermitido }) }, this.contribuciones));
      restante -= h;
      const cruzaMeta = this.porDistancia && this.st.x >= this.acum.x0 + seg.length_m - EPS;
      if (this.porDistancia && !cruzaMeta && this.st.t >= LIMITS.maxDuration_s - EPS) { this.terminada = true; this._cambioModo(MODOS.FIN); break; }
      if (cruzaMeta || this.st.t >= finTramo - EPS) {
        if (!this.porDistancia) this.st.t = finTramo;
        this.segments.push(cerrarTramo(a, this.st, this.v02, prev));
        this.iSeg++;
        if (this.iSeg >= this.input.segments.length) { this.terminada = true; this._cambioModo(MODOS.FIN); break; }
        this.acum = this._nuevoAcum();
      }
    }
  }

  /** Resultado (parcial si la carrera no terminó). */
  resultado(extra = {}) {
    const segs = [...this.segments];
    if (!this.terminada && this.acum.tAct > 0) segs.push({ ...cerrarTramo(this.acum, this.st, this.v02, this.input.segments[this.iSeg - 1]), incompleto: true });
    const cont = this.contingencias.map((c) => ({ ...c, duracion_s: c.duracion_s ?? this.wall_s - c.wall_s }));
    return {
      format: RESULT_FORMAT, modelVersion: this.input.modelVersion, experimental: true, fuente: extra.fuente ?? 'en-vivo',
      input: clone(this.input),
      summary: resumen(this.input, this.st, this.peak, {
        completed: this.terminada && this.iSeg >= this.input.segments.length, plannedTime_s: this.total, plannedDistance_m: this.totalDist, ...this.tiempos,
        wall_s: this.wall_s, contingencyEvents: cont.length,
        ...(this.v02 ? { tech: resumenTecnico(segs) } : {}),
      }),
      segments: segs, trace: this.trace ?? [], transiciones: this.transiciones, contingencias: cont, ...extra,
    };
  }
}

/** Reproduce una grabación con un escenario. Mismo código que el modo en vivo. */
export function simularGrabacion(esc, grabacion, opts = {}) {
  let c;
  try { c = new Carrera(esc, opts); } catch (e) { return { ok: false, errores: e.errores ?? [{ ruta: '', mensaje: e.message }] }; }
  for (const m of grabacion.muestras) c.agregar(m);
  c.avanzar();
  return { ok: true, resultado: c.resultado({ fuente: 'grabacion', grabacionId: grabacion.id }) };
}

/**
 * Carrera en lazo cerrado con una política sintética: en cada paso la política mira la carrera
 * (tramo actual, tiempo en el tramo, lo que falta) y devuelve una muestra {rpm, rpmEstado?, postura?, pausa?}.
 * Sirve para estrategias de postura (D04), transiciones tardías, cortes de señal y pausas sintéticas.
 */
export function simularPolitica(esc, politica, { traza = true, maxWall_s = LIMITS.maxDuration_s * 2 } = {}) {
  let c;
  try { c = new Carrera(esc, { traza }); } catch (e) { return { ok: false, errores: e.errores ?? [{ ruta: '', mensaje: e.message }] }; }
  const dt = c.P.dt_s;
  for (let k = 0; !c.terminada && k * dt <= maxWall_s; k++) {
    const s = politica(c, k * dt) || {};
    c.agregar({ t_ms: Math.round(k * dt * 1000), rpmEstado: 'valida', postura: 'seated', pausa: false, nivel: c.tramo.level, ...s });
    c.avanzar();
  }
  return { ok: true, resultado: c.resultado({ fuente: 'politica' }) };
}

/* ------------------------------------------------------------------ */
/* Comparación y exportación                                           */
/* ------------------------------------------------------------------ */

/** Diferencias de configuración entre dos escenarios (rutas con valores distintos). */
export function diferencias(a, b, ruta = '') {
  if (a === b) return [];
  const obj = (x) => x && typeof x === 'object';
  if (!obj(a) || !obj(b) || Array.isArray(a) !== Array.isArray(b)) return [{ ruta: ruta || '(raíz)', a, b }];
  const out = [];
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) {
    const r = Array.isArray(a) ? `${ruta}[${k}]` : ruta ? `${ruta}.${k}` : k;
    out.push(...diferencias(a[k], b[k], r));
  }
  return out;
}

// Campos descriptivos que no cambian la simulación
export const META = ['id', 'nombre', 'plantilla', 'descripcion'];
const CAMPOS_RESUMEN = ['time_s', 'distance_m', 'revolutions', 'endSpeed_mps', 'peakSpeed_mps', 'meanSpeed_mps'];
const CAMPOS_TRAMO = ['time_s', 'distance_m', 'startSpeed_mps', 'endSpeed_mps', 'revolutions', 'meanSpeed_mps', 'propulsion_mps2', 'postureMultiplier', 'levelFactor', 'techEffectiveness'];
const delta = (campo, a, b) => ({ campo, a, b, delta: b - a, deltaPct: a !== 0 ? ((b - a) / Math.abs(a)) * 100 : null });

export function comparar(ra, rb) {
  const diffs = diferencias(ra.input, rb.input).filter((d) => !META.includes(d.ruta));
  const resumenAB = CAMPOS_RESUMEN.map((c) => delta(c, ra.summary[c], rb.summary[c]));
  const idsB = new Map(rb.segments.map((s) => [s.id, s]));
  const tramos = ra.segments.map((sa) => {
    const sb = idsB.get(sa.id);
    if (!sb) return { id: sa.id, comparable: false, aviso: `El tramo ${sa.id} no existe en B.` };
    return { id: sa.id, comparable: true, campos: CAMPOS_TRAMO.filter((c) => sa[c] != null && sb[c] != null).map((c) => delta(c, sa[c], sb[c])) };
  });
  for (const sb of rb.segments) if (!ra.segments.some((s) => s.id === sb.id)) tramos.push({ id: sb.id, comparable: false, aviso: `El tramo ${sb.id} no existe en A.` });
  return { diferencias: diffs, resumen: resumenAB, tramos };
}

/** Copia con números redondeados a 6 decimales (solo para exportar). */
export function redondear6(o) {
  return JSON.parse(JSON.stringify(o, (k, v) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v * 1e6) / 1e6 : v)));
}

const csvCelda = (v) => {
  if (v === null || v === undefined) return '';
  if (typeof v === 'number') return Number.isFinite(v) ? String(Math.round(v * 1e9) / 1e9) : '';
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export function aCSV(filas) {
  if (!filas.length) return '';
  const cols = [];
  for (const f of filas) for (const k of Object.keys(f)) if (!cols.includes(k)) cols.push(k);
  return [cols.join(','), ...filas.map((f) => cols.map((c) => csvCelda(f[c])).join(','))].join('\n') + '\n';
}
export const trazaCSV = (...resultados) => aCSV(resultados.flatMap((r) => r.trace));
export const tramosCSV = (...resultados) =>
  aCSV(resultados.flatMap((r) => r.segments.map(({ id, ...s }) => ({ scenario_id: r.summary.scenarioId, model_version: r.modelVersion, source: r.fuente, segment_id: id, ...s }))));

/**
 * Cadencia mínima (rpm) con la que el trineo puede arrancar desde parado en un tramo:
 * propulsión > rodadura + pendiente. Devuelve 0 si avanza sin pedalear (bajada), o null si
 * ni a la referencia alcanza. Recorre r en pasos de 0,005 porque las curvas pueden no ser crecientes.
 */
export function rpmMinimaParaAvanzar(params, beasts, seg, posture = 'seated', ctx = {}) {
  const resist = seg.rolling_mps2 + params.gradeCoef_mps2_per_pct * seg.grade_pct;
  if (resist <= 0) return 0;
  const c = ctx.v02 ? { L: factorNivel(params, seg, null, 0), E: 1, ...ctx } : ctx;
  const tope = Math.max(seg.referenceRpm, params.standingReferenceRpm || 0);
  for (let i = 1; i <= 200; i++) {
    const rpm = (i / 200) * tope;
    if (factores(params, beasts, seg, rpm, posture, c).prop > resist) return rpm;
  }
  return null;
}
