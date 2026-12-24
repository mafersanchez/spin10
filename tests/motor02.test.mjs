// Pruebas de arcade-lab-0.2 (brief L0.2). Las de 0.1 siguen en motor.test.mjs sin cambios.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../lab/motor.js';
import * as P from '../lab/plantillas.js';
import * as X from '../lab/experimentos.js';

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} vs ${b} ±${tol}`);
const run = (e) => { const r = M.simular(e); assert.ok(r.ok, JSON.stringify(r.errores)); return r.resultado; };
const conP = (e, p) => ({ ...M.clone(e), params: { ...e.params, ...p } });
const CONTROL = { standingRefScope: 'permitido', curveReference: 'postura', levelN1: 1, levelN2: 1, levelN3: 1, levelN4: 1, techPenaltyBaja: 0, techPenaltyMedia: 0, techPenaltyAlta: 0 };

test('Las plantillas 0.2 son válidas y RECORRIDO-PRUEBA sigue en 0.1', () => {
  assert.equal(P.RECORRIDO.modelVersion, M.MODEL_VERSION_01);
  for (const e of P.PLANTILLAS_02) { assert.equal(e.modelVersion, M.MODEL_VERSION); assert.deepEqual(M.validarEscenario(e), [], e.id); }
});

test('Conversión neutra 0.1 → 0.2: mismo resultado exacto', () => {
  const a = run(P.RECORRIDO), b = run(P.a02Neutro(P.RECORRIDO));
  assert.equal(a.summary.distance_m, b.summary.distance_m);
  assert.equal(a.summary.time_s, b.summary.time_s);
  const g = { id: 'x', muestras: Array.from({ length: 3000 }, (_, k) => ({ t_ms: k * 120, rpm: 70 + 10 * Math.sin(k / 30), rpmEstado: 'valida', postura: k % 400 < 150 ? 'standing' : 'seated', pausa: false })) };
  const ga = M.simularGrabacion(P.RECORRIDO, g).resultado, gb = M.simularGrabacion(P.a02Neutro(P.RECORRIDO), g).resultado;
  assert.equal(ga.summary.distance_m, gb.summary.distance_m);
});

test('C02: configuración de control = niveles sin efecto; hipótesis: N4 > N1 con la misma entrada', () => {
  const seg = (n) => P.tramo('s', 'tierra', { dur: 60, level: n, rpm: 75 });
  const d = (n, p = {}) => run(conP({ ...P.NIVELES_C04, segments: [seg(n)] }, p)).summary.distance_m;
  near(d(1, CONTROL), d(4, CONTROL), 1e-9, 'control');
  assert.ok(d(4) > d(3) && d(3) > d(2) && d(2) > d(1));
});

test('C04: los cambios de nivel no producen saltos de velocidad', () => {
  const r = run(P.NIVELES_C04);
  for (let k = 1; k < r.trace.length; k++) assert.ok(Math.abs(r.trace[k].speed_mps - r.trace[k - 1].speed_mps) < 0.15, `paso ${k}`);
  // con rampa, el factor de nivel cambia gradualmente
  const b = r.trace.filter((p) => p.segment_id === 'b-N4');
  assert.ok(b[0].level_factor < 1.05 && b[b.length - 1].level_factor === 1.3);
});

test('D01: postura incorrecta reduce la propulsión según la dificultad; libre e indeterminada no penalizan', () => {
  const base = { ...P.TECNICO_D03, segments: [P.tramo('r', 'tierra', { dur: 30, req: 'standing', diff: 'alta', posture: 'standing', rpm: 53 })] };
  const ok = run(base), mal = run({ ...base, segments: [{ ...base.segments[0], posture: 'seated', rpm: 53 }] });
  assert.ok(mal.summary.distance_m < ok.summary.distance_m);
  const fin = mal.trace[mal.trace.length - 1];
  near(fin.tech_effectiveness, 0.45, 1e-9, 'pérdida alta 55 %');
  assert.equal(fin.tech_status, 'incorrecta');
  near(mal.segments[0].postureMultiplier, 1, 1e-12, 'bono de escalada independiente');
  const libre = run({ ...base, segments: [{ ...base.segments[0], requiredPosture: 'free', posture: 'seated' }] });
  assert.equal(libre.trace.every((p) => p.tech_effectiveness === 1), true);
  // indeterminada en vivo: tras techHold_s se trata como incertidumbre, sin pérdida
  const pol = () => ({ rpm: 60, postura: 'indeterminate' });
  const ind = M.simularPolitica(base, pol).resultado;
  assert.ok(ind.trace.every((p) => p.tech_effectiveness === 1));
  assert.ok(ind.summary.tech.indeterminate_s > 25);
});

test('D02: una transición dentro de la tolerancia no penaliza; fuera de ella sí, y se recupera al corregir', () => {
  const e = P.TECNICO_D03;
  const a = M.simularPolitica(e, X.politicaPostura('respetar')).resultado;
  const b = M.simularPolitica(e, X.politicaPostura('tardia', { retraso_s: 1.5 })).resultado; // tolerancia 2 s
  const c = M.simularPolitica(e, X.politicaPostura('tardia', { retraso_s: 3.5 })).resultado;
  assert.equal(b.summary.tech.wrong_s, 0);
  assert.ok(c.summary.tech.wrong_s > 0 && c.summary.distance_m < a.summary.distance_m);
  const t6 = c.trace.filter((p) => p.segment_id === 't6-rocas');
  assert.equal(t6[t6.length - 1].tech_effectiveness, 1, 'recuperada al final del tramo');
  assert.equal(a.summary.tech.correctPct, 100);
});

test('D04: con cadencia natural, respetar las posturas gana a quedarse siempre sentada o de pie', () => {
  const d = (est) => M.simularPolitica(P.TECNICO_D03, X.politicaPostura(est, { rpm: { seated: 80, standing: 53 } })).resultado.summary.distance_m;
  const resp = d('respetar');
  assert.ok(resp > d('sentada') * 1.05);
  assert.ok(resp > d('de-pie') * 1.03);
});

test('B03: la hipótesis de curvas solo cambia la lectura de la curva, no la propulsión base', () => {
  const seg = P.tramo('s', 'tierra', { dur: 10, level: 2 });
  const p1 = { ...P.RECORRIDO_02.params, curveReference: 'postura' }, p2 = { ...p1, curveReference: 'tramo' };
  const f1 = M.factores(p1, P.EQUIPOS.titan(), seg, 53, 'standing', { v02: true }), f2 = M.factores(p2, P.EQUIPOS.titan(), seg, 53, 'standing', { v02: true });
  assert.equal(f1.r, f2.r); near(f1.rCurva, 53 / 65, 1e-12, 'H1'); near(f2.rCurva, 0.53, 1e-12, 'H2');
  // sentada no hay diferencia
  assert.equal(M.factores(p1, P.EQUIPOS.titan(), seg, 80, 'seated', { v02: true }).prop, M.factores(p2, P.EQUIPOS.titan(), seg, 80, 'seated', { v02: true }).prop);
});

test('E03: la agilidad solo reduce la pérdida técnica cuando la hipótesis está activa', () => {
  const pol = () => X.politicaPostura('tardia', { retraso_s: 3.5 });
  const d = (ag, mit) => M.simularPolitica({ ...conP(P.TECNICO_D03, { agilityMitigation: mit }), beasts: P.equipo('neutral', 4, { agility: ag }) }, pol()).resultado.summary.distance_m;
  assert.equal(d(0.2, 0), d(0.8, 0));
  assert.ok(d(0.8, 0.5) > d(0.2, 0.5));
});

test('A02/A03: corte de señal y pausa congelan física y reloj, sin saltos; el corte queda registrado', () => {
  const pol = (tipo) => (c, t) => ({ rpm: 80, postura: 'seated', ...(t >= 30 && t < 40 && tipo === 's' ? { rpm: null, rpmEstado: 'desconectada' } : {}), ...(t >= 30 && t < 50 && tipo === 'p' ? { pausa: true } : {}) });
  const base = M.simularPolitica(P.RECORRIDO_02, pol(null)).resultado;
  const s = M.simularPolitica(P.RECORRIDO_02, pol('s')).resultado, p = M.simularPolitica(P.RECORRIDO_02, pol('p')).resultado;
  near(s.summary.distance_m, base.summary.distance_m, 1e-9, 'señal'); near(p.summary.distance_m, base.summary.distance_m, 1e-9, 'pausa');
  near(s.summary.contingencia_s, 10, 1e-6, 'contingencia'); near(p.summary.pausa_s, 20, 1e-6, 'pausa');
  assert.equal(s.contingencias.length, 1); near(s.contingencias[0].duracion_s, 10, 1e-6, 'duración'); assert.equal(s.contingencias[0].estado, 'desconectada');
  near(s.summary.wall_s - s.summary.time_s, 10, 0.11, 'reloj de carrera congelado');
});

test('Reproducción 0.2 = en vivo 0.2 (misma traza)', () => {
  const vivo = M.simularPolitica(P.F04_TECNICO, X.politicaPostura('tardia', { retraso_s: 2.5 })).resultado;
  const g = { id: 'g', muestras: [] };
  const c = new M.Carrera(P.F04_TECNICO); const pol = X.politicaPostura('tardia', { retraso_s: 2.5 });
  for (let k = 0; !c.terminada; k++) { const m = { t_ms: k * 100, rpmEstado: 'valida', pausa: false, nivel: c.tramo.level, ...pol(c, k * 0.1) }; g.muestras.push(m); c.agregar(m); c.avanzar(); }
  const rep = M.simularGrabacion(P.F04_TECNICO, g).resultado;
  assert.equal(JSON.stringify(rep.trace), JSON.stringify(vivo.trace));
  assert.equal(rep.summary.distance_m, vivo.summary.distance_m);
});

test('Validación de campos nuevos', () => {
  const e = M.clone(P.TECNICO_D03);
  e.segments[0].requiredPosture = 'acostada'; e.segments[1].difficulty = 'extrema'; e.params.curveReference = 'otra'; e.params.techPenaltyAlta = 2;
  const rutas = M.validarEscenario(e).map((x) => x.ruta);
  for (const r of ['segments[0].requiredPosture', 'segments[1].difficulty', 'params.curveReference', 'params.techPenaltyAlta']) assert.ok(rutas.includes(r), r);
});

test('Comparación causal por tramo con grabación: sin cambio de configuración, Δ = 0', () => {
  const g = { id: 'g', muestras: Array.from({ length: 6000 }, (_, k) => ({ t_ms: k * 100, rpm: 75, rpmEstado: 'valida', postura: 'seated', pausa: false })) };
  const r = X.compararPorTramo(P.RECORRIDO, P.RECORRIDO, g);
  for (const t of r.tramos) near(t.deltaTime_s, 0, 0.101, t.id);
});

test('variante de subida: apagada no cambia nada; al 0,9 la subida intensa se acerca al 90 % del llano en N1', async () => {

  const e = P.RECORRIDO_02, p0 = e.params;
  const fl = P.tramo('f', 'tierra', { len: 300, grade: 0, level: 1 });
  const vf = X.velocidadEstable(p0, e.beasts, fl, 0.8 * fl.referenceRpm, 'seated', { v02: true, L: p0.levelN1, E: 1 });
  const sub = P.tramo('s', 'tierra', { len: 300, grade: 6, level: 4 });
  const ctx = { v02: true, L: M.factorNivel(p0, sub, null, 0), E: 1 };
  const sin = X.velocidadEstable({ ...p0, climbMaxRatio: 0 }, e.beasts, sub, 80, 'standing', ctx);
  const con = X.velocidadEstable({ ...p0, climbMaxRatio: 0.9 }, e.beasts, sub, 80, 'standing', ctx);
  assert.ok(sin / vf > 1.05);
  assert.ok(con / vf <= 0.9 + 1e-9 && con / vf > 0.88);
  const suave = X.velocidadEstable({ ...p0, climbMaxRatio: 0.9 }, e.beasts, sub, 15, 'standing', ctx);
  assert.equal(suave, X.velocidadEstable({ ...p0, climbMaxRatio: 0 }, e.beasts, sub, 15, 'standing', ctx));
});
