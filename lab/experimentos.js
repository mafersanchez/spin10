// Chimera · Race Lab — herramientas experimentales de L0.2 (módulo puro: interfaz y pruebas).
import * as M from './motor.js';

/* ---------------- Políticas sintéticas para simularPolitica ---------------- */
const req = (seg) => seg.requiredPosture || 'free';

/**
 * Estrategias de postura (D04). rpm: {seated, standing} o función (postura, c, t) → rpm.
 *  'sentada' · 'de-pie' · 'respetar' · 'tardia' (cambia retraso_s después de entrar al tramo).
 * Con postura libre: sentada, salvo que suba ≥ subidaDePie % (se pone de pie).
 */
export function politicaPostura(estrategia, { rpm = { seated: 80, standing: 53 }, retraso_s = 3, subidaDePie = 6 } = {}) {
  let actual = 'seated';
  const deseada = (seg) => { const r = req(seg); return r === 'free' ? (seg.grade_pct >= subidaDePie ? 'standing' : 'seated') : r; };
  return (c, t) => {
    const seg = c.tramo;
    if (estrategia === 'sentada') actual = 'seated';
    else if (estrategia === 'de-pie') actual = 'standing';
    else if (estrategia === 'respetar') actual = deseada(seg);
    else if (estrategia === 'tardia') { if (c.tEnTramo >= retraso_s - 1e-9) actual = deseada(seg); }
    const r = typeof rpm === 'function' ? rpm(actual, c, t) : rpm[actual];
    return { rpm: r, postura: actual };
  };
}

/** Fuentes de cadencia real a partir de una grabación: series separadas de sentada y de pie (rpm válidas > 0). */
export function seriesDeGrabacion(g) {
  const s = { seated: [], standing: [] };
  for (const m of g.muestras) if (m.rpmEstado === 'valida' && m.rpm > 0 && s[m.postura]) s[m.postura].push(m.rpm);
  return s;
}
/**
 * rpm(postura, c, t): toma de cada serie el valor de la misma posición temporal (t ÷ dt), así dos estrategias
 * que en el instante t están en la misma postura reciben la misma cadencia real.
 */
export function rpmDeSeries(series, dt = 0.1) {
  return (postura, c, t) => { const a = series[postura]; if (!a.length) return 0; return a[Math.round(t / dt) % a.length]; };
}

/* ---------------- Comparación causal por tramo con una grabación ---------------- */
/**
 * Para cada tramo de la carrera base (escA + grabación), corre la variante escB SOLO en ese tramo,
 * con la misma velocidad de entrada y las muestras de la grabación desde el mismo instante.
 * Así el efecto de la regla no se mezcla con haber entrado al tramo en otro momento (brief L0.2, entregables).
 */
export function compararPorTramo(escA, escB, g) {
  const base = M.simularGrabacion(escA, g);
  if (!base.ok) return base;
  const R = base.resultado, filas = [];
  const dt = escA.params.dt_s;
  R.segments.forEach((sa, i) => {
    if (sa.incompleto) return;
    const filasA = R.trace.filter((p) => p.segment_id === sa.id);
    if (!filasA.length) return;
    const w0 = filasA[0].wall_s - filasA[0].dt_s;
    const segB = escB.segments.find((s) => s.id === sa.id);
    if (!segB) { filas.push({ id: sa.id, comparable: false }); return; }
    const idx = escB.segments.indexOf(segB);
    const solo = { ...M.clone(escB), initialSpeed_mps: Math.min(sa.startSpeed_mps, escB.params.maxSpeed_mps), segments: [M.clone(segB)] };
    // conserva el contexto del tramo anterior (rampa de nivel y tolerancia técnica) poniéndolo como tramo previo de 0 m/s
    const c = new M.Carrera(solo, { traza: false });
    if (idx > 0) c.input.segments.unshift({ ...M.clone(escB.segments[idx - 1]), id: '__prev__' }), c.iSeg = 1, c.acum = c._nuevoAcum();
    const mu = g.muestras.filter((m) => m.t_ms / 1000 >= w0 - 1e-9);
    for (const m of mu) { c.agregar({ ...m, t_ms: m.t_ms - Math.round(w0 * 1000) }); }
    c.avanzar();
    const rb = c.resultado({ fuente: 'grabacion-tramo' }).segments.find((s) => s.id === sa.id);
    filas.push({ id: sa.id, comparable: !!rb && !rb.incompleto, a: sa, b: rb, deltaTime_s: rb ? rb.time_s - sa.time_s : null, deltaDist_m: rb ? rb.distance_m - sa.distance_m : null });
  });
  return { ok: true, base: R, tramos: filas, dt };
}

/* ---------------- Calidad de señales de una grabación (A05) ---------------- */
const pct = (xs, p) => { if (!xs.length) return null; const a = [...xs].sort((x, y) => x - y); return a[Math.floor(p * (a.length - 1))]; };
export function analizarGrabacion(g, resultado = null) {
  const m = g.muestras, n = m.length;
  const dur = n ? m[n - 1].t_ms / 1000 : 0;
  const inter = []; for (let i = 1; i < n; i++) inter.push(m[i].t_ms - m[i - 1].t_ms);
  // Rachas de un estado: [{valor, desde_s, dur_s}]
  const rachas = (f) => { const out = []; let cur = null; for (const x of m) { const v = f(x); if (!cur || cur.valor !== v) { if (cur) cur.dur_s = x.t_ms / 1000 - cur.desde_s; cur = { valor: v, desde_s: x.t_ms / 1000 }; out.push(cur); } } if (cur) cur.dur_s = dur - cur.desde_s; return out; };
  const post = rachas((x) => x.postura);
  const indet = post.filter((r) => r.valor === 'indeterminate');
  // Transiciones sentada↔de pie: tiempo entre la última muestra determinada de una postura y la primera de la otra.
  const trans = []; let ult = null;
  for (const r of post) { if (r.valor === 'indeterminate') continue; if (ult && ult.valor !== r.valor) trans.push({ de: ult.valor, a: r.valor, en_s: r.desde_s, hueco_s: r.desde_s - (ult.desde_s + ult.dur_s) }); ult = r; }
  // Cambios rápidos de ida y vuelta (de pie → sentada → de pie en < 2 s): parpadeo real de clasificación
  let rebotes = 0; for (let i = 2; i < post.length; i++) if (post[i].valor === post[i - 2].valor && post[i - 1].dur_s < 1 && post[i].valor !== 'indeterminate') rebotes++;
  const cad = rachas((x) => (x.rpmEstado === 'valida' ? (x.rpm > 0 ? 'pedaleo' : 'cero') : 'sin-senal'));
  const giroDePie = m.filter((x) => x.postura === 'standing' && (x.giro === 'izquierda' || x.giro === 'derecha')).length;
  const rueda = rachas((x) => (x.kmhRueda == null ? 'sin-dato' : x.kmhRueda > 0 ? 'gira' : 'cero'));
  const sum = resultado?.summary;
  return {
    muestras: n, duracion_s: dur, hzNominal: g.muestraHz, hzEfectivo: dur > 0 ? (n - 1) / dur : null,
    intervalo_ms: { p10: pct(inter, 0.1), p50: pct(inter, 0.5), p90: pct(inter, 0.9), max: inter.length ? Math.max(...inter) : null },
    pasosFisica: sum ? Math.round(sum.wall_s / (g.escenarios?.[0]?.params?.dt_s || 0.1)) : null,
    tiempos: sum ? { pared_s: sum.wall_s, carrera_s: sum.time_s, activa_s: sum.activa_s, pausa_s: sum.pausa_s, contingencia_s: sum.contingencia_s } : null,
    postura: {
      indeterminadas: indet.length, indeterminada_s: indet.reduce((a, r) => a + r.dur_s, 0),
      indeterminadaMax_s: indet.length ? Math.max(...indet.map((r) => r.dur_s)) : 0,
      indeterminadaP90_s: pct(indet.map((r) => r.dur_s), 0.9),
      transiciones: trans.length, huecoTransicionP50_s: pct(trans.map((t) => t.hueco_s), 0.5), huecoTransicionMax_s: trans.length ? Math.max(...trans.map((t) => t.hueco_s)) : null,
      rebotes,
      confianza: { p10: pct(m.map((x) => x.posturaConfianza).filter((x) => x != null), 0.1), p50: pct(m.map((x) => x.posturaConfianza).filter((x) => x != null), 0.5) },
    },
    cadencia: {
      sinSenal: cad.filter((r) => r.valor === 'sin-senal').map((r) => ({ desde_s: r.desde_s, dur_s: r.dur_s })),
      ceros: cad.filter((r) => r.valor === 'cero').length, ceros_s: cad.filter((r) => r.valor === 'cero').reduce((a, r) => a + r.dur_s, 0),
    },
    giroDePie: { muestras: giroDePie, muestrasDePie: m.filter((x) => x.postura === 'standing').length },
    rueda: { cero_s: rueda.filter((r) => r.valor === 'cero').reduce((a, r) => a + r.dur_s, 0), cerosLargos: rueda.filter((r) => r.valor === 'cero' && r.dur_s > 10).map((r) => ({ desde_s: r.desde_s, dur_s: r.dur_s })) },
  };
}

/* ---------------- Física en régimen: velocidad estable, arranque y recuperación ---------------- */
export function velocidadEstable(P, beasts, seg, rpm, postura, ctx = {}) {
  const f = M.factores(P, beasts, seg, rpm, postura, ctx);
  const net = f.prop - seg.rolling_mps2 - P.gradeCoef_mps2_per_pct * seg.grade_pct;
  if (!(P.drag_per_m > 0)) return null;
  return net > 0 ? Math.min(P.maxSpeed_mps, Math.sqrt(net / P.drag_per_m)) : 0;
}
/** Corre un tramo aislado con cadencia y postura constantes y devuelve tiempos característicos. */
export function ensayoTramo(esc, { largo_m = 300, v0 = 0, maxT = 600 } = {}) {
  const e = { ...M.clone(esc), meta: 'distancia', initialSpeed_mps: v0, segments: esc.segments.map((s) => ({ ...s, length_m: largo_m })) };
  const r = M.simular(e);
  if (!r.ok) return { ok: false, errores: r.errores };
  const tr = r.resultado.trace, seg = e.segments[0];
  const vEst = velocidadEstable(e.params, e.beasts, seg, seg.rpm, seg.posture, M.es02(e) ? { v02: true, L: M.factorNivel(e.params, seg, null, 0), E: 1 } : {});
  const t90 = vEst > 0 ? tr.find((p) => p.speed_mps >= 0.9 * vEst)?.time_s ?? null : null;
  const parado = tr.filter((p) => p.speed_mps < 0.05).reduce((a, p) => a + p.dt_s, 0);
  return { ok: true, completo: r.resultado.summary.completed, tiempo_s: r.resultado.summary.time_s, vEstable_kmh: vEst * 3.6, t90_s: t90, detenido_s: parado };
}
