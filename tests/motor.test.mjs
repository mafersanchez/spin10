// Pruebas del motor arcade-lab-0.1. Ejecutar: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { simular, simularGrabacion, validarEscenario, comparar, trazaCSV, tramosCSV, redondear6, vueltasADuracion, clone, Carrera } from '../lab/motor.js';

const FX = JSON.parse(fs.readFileSync(new URL('../lab/fixtures/arcade-lab-0.1.json', import.meta.url)));
const caso = (id) => FX.casos.find((c) => c.id === id).scenario;
const run = (esc) => { const r = simular(esc); assert.ok(r.ok, JSON.stringify(r.errores)); return r.resultado; };
const S = (id) => run(caso(id)).summary;
const near = (obs, exp, tol, msg) => assert.ok(Math.abs(obs - exp) <= tol + 1e-12, `${msg}: observado ${obs}, esperado ${exp} ±${tol}`);

test('Fixtures T01–T05: valores de referencia dentro de tolerancia', () => {
  const T = FX.tolerancias;
  for (const c of FX.casos) {
    const s = S(c.id);
    near(s.distance_m, c.expected.distance_m, T.distance_m, `${c.id} distancia`);
    near(s.endSpeed_mps, c.expected.endSpeed_mps, T.speed_mps, `${c.id} velocidad final`);
    near(s.revolutions, c.expected.revolutions, T.revolutions, `${c.id} vueltas`);
    near(s.time_s, c.expected.time_s, T.time_s, `${c.id} tiempo`);
  }
});

test('T01 terreno: A > B; SEQ/REV conservan inercia y el orden cambia el total', () => {
  assert.ok(S('T01-A').distance_m > S('T01-B').distance_m);
  const seq = run(caso('T01-SEQ')), rev = run(caso('T01-REV'));
  assert.equal(seq.summary.revolutions.toFixed(6), '50.000000');
  near(seq.summary.time_s, 40, 1e-6, 'SEQ tiempo');
  // inercia: el 2.º tramo arranca con la velocidad final del 1.º
  assert.equal(seq.segments[1].startSpeed_mps, seq.segments[0].endSpeed_mps);
  assert.ok(seq.segments[1].startSpeed_mps > 0);
  assert.notEqual(seq.summary.distance_m.toFixed(3), rev.summary.distance_m.toFixed(3));
});

test('T02 escalada: de pie solo ayuda en ascenso compatible y con propulsión', () => {
  assert.ok(S('T02-standing').distance_m > S('T01-B').distance_m);
  near(S('T02-flat-standing').distance_m, S('T01-A').distance_m, 1e-9, 'llanura de pie = sentada');
  near(S('T02-zero-stand').distance_m, S('T02-zero-sit').distance_m, 1e-9, 'sin pedalear, de pie = sentada');
  const r = run(caso('T02-standing'));
  near(r.segments[0].postureMultiplier, 1 + 0.4 * 0.5 * 0.5, 1e-6, 'multiplicador');
});

test('T03 pendiente: la distancia baja estrictamente con 0, 5, 10, 15 %', () => {
  const d = ['T01-A', 'T03-G5', 'T01-B', 'T03-G15'].map((id) => S(id).distance_m);
  for (let i = 1; i < d.length; i++) assert.ok(d[i] < d[i - 1], `${d[i]} < ${d[i - 1]}`);
});

test('T04 inercia: descenso > llano > ascenso, sin detención instantánea, valores acotados', () => {
  const [dn, fl, up] = ['T04-G-10', 'T04-G0', 'T04-G10'].map((id) => run(caso(id)));
  assert.ok(dn.summary.distance_m > fl.summary.distance_m && fl.summary.distance_m > up.summary.distance_m);
  for (const r of [dn, fl, up]) {
    assert.ok(r.trace[0].speed_mps > 0, 'no se detiene en el primer paso');
    for (const p of r.trace) assert.ok(p.speed_mps >= 0 && p.speed_mps <= 12);
  }
});

test('T05 curvas: titán > velocista a 55; velocista > titán a 100; 100 = 110 por saturación', () => {
  assert.ok(S('T05-titan-55').distance_m > S('T05-velocista-55').distance_m);
  assert.ok(S('T05-velocista-100').distance_m > S('T05-titan-100').distance_m);
  for (const c of ['titan', 'errante', 'velocista']) {
    near(S(`T05-${c}-100`).distance_m, S(`T05-${c}-110`).distance_m, 1e-9, `${c} saturación`);
    assert.ok(S(`T05-${c}-110`).revolutions > S(`T05-${c}-100`).revolutions);
  }
});

test('Repetición exacta y entrada no mutada', () => {
  const esc = caso('T01-SEQ'), antes = JSON.stringify(esc);
  const a = simular(esc).resultado, b = simular(esc).resultado;
  assert.deepEqual(a, b);
  assert.equal(JSON.stringify(esc), antes);
});

test('Todos los pasos son válidos', () => {
  for (const c of FX.casos) {
    const r = run(c.scenario); let x = 0;
    for (const p of r.trace) {
      for (const [k, v] of Object.entries(p)) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${c.id} ${k}`);
      assert.ok(p.speed_mps >= 0 && p.speed_mps <= r.input.params.maxSpeed_mps);
      assert.ok(p.distance_m >= x); x = p.distance_m;
      near(p.revolutions, r.trace.filter((q) => q.time_s <= p.time_s + 1e-9).reduce((s, q) => s + (q.rpm * q.dt_s) / 60, 0), 1e-9, 'vueltas');
    }
  }
});

test('Subpaso parcial: 0,25 s con dt 0,1 = 0,1 + 0,1 + 0,05', () => {
  const esc = clone(caso('T01-A')); esc.segments[0].duration_s = 0.25;
  const dts = run(esc).trace.map((p) => +p.dt_s.toFixed(9));
  assert.deepEqual(dts, [0.1, 0.1, 0.05]);
});

test('Validación: rechaza entradas inválidas', () => {
  const base = caso('T01-A');
  const mal = (f) => { const e = clone(base); f(e); return validarEscenario(e); };
  assert.equal(validarEscenario(base).length, 0);
  assert.ok(mal((e) => { e.beasts[0].curve = [[0, 0], [0.6, 1], [0.4, 1], [1, 1]]; }).length, 'curva no ordenada');
  assert.ok(mal((e) => { e.beasts[1].id = 'B1'; }).length, 'id duplicado');
  assert.ok(mal((e) => { e.beasts.pop(); }).length, '3 bestias');
  assert.ok(mal((e) => { e.beasts.push({ ...e.beasts[0], id: 'B5' }, { ...e.beasts[0], id: 'B6' }, { ...e.beasts[0], id: 'B7' }); }).length, '7 bestias');
  assert.ok(mal((e) => { e.segments[0].referenceRpm = 0; }).length, 'referenceRpm=0');
  assert.ok(mal((e) => { e.segments[0].duration_s = 0; }).length, 'duración 0');
  assert.ok(mal((e) => { e.segments[0].posture = 'standing'; }).length, 'de pie no permitido');
  assert.ok(mal((e) => { e.params.drag_per_m = Infinity; }).length, 'no finito');
  assert.ok(mal((e) => { e.params.dt_s = NaN; }).length, 'NaN');
  assert.ok(mal((e) => { e.segments.push({ ...e.segments[0] }); }).length, 'tramo repetido');
  assert.ok(mal((e) => { e.beasts[0].curve = [[0, 0.2], [1, 1]]; }).length, 'y(0) ≠ 0');
  assert.ok(mal((e) => { e.segments[0].duration_s = 4000; }).length, 'duración > 3600');
  assert.equal(simular(mal((e) => e) && (() => { const e = clone(base); e.segments[0].referenceRpm = 0; return e; })()).ok, false);
});

test('Comparación A/B: diferencias y deltas', () => {
  const a = run(caso('T01-A'));
  const eb = clone(caso('T01-A')); eb.id = 'T01-A-copia'; eb.segments[0].grade_pct = 10;
  const b = run(eb);
  const c = comparar(a, b);
  assert.deepEqual(c.diferencias.map((d) => d.ruta), ['segments[0].grade_pct']);
  const d = c.resumen.find((x) => x.campo === 'distance_m');
  near(d.delta, 49.594 - 87.478, 0.04, 'delta distancia');
  assert.ok(c.tramos[0].comparable);
});

test('Exportación: CSV legible y JSON redondeado a 6 decimales', () => {
  const r = run(caso('T01-SEQ'));
  const csv = trazaCSV(r).trim().split('\n');
  assert.equal(csv.length, 1 + r.trace.length);
  assert.ok(csv[0].startsWith('scenario_id,segment_id,time_s,dt_s'));
  assert.ok(!csv.slice(1).some((l) => /NaN|Infinity/.test(l)));
  const t = tramosCSV(r).trim().split('\n');
  assert.equal(t.length, 3);
  const j = redondear6(r);
  near(j.summary.distance_m, r.summary.distance_m, 1e-6, 'redondeo');
  // importar el escenario exportado da el mismo resultado
  const re = run(JSON.parse(JSON.stringify(j.input)));
  assert.equal(re.summary.distance_m, r.summary.distance_m);
});

test('Vueltas a duración', () => {
  assert.equal(vueltasADuracion(25, 75), 20);
  assert.throws(() => vueltasADuracion(25, 0));
});

/* ---------- En vivo / reproducción ---------- */
const muestra = (t_ms, o = {}) => ({ t_ms, rpm: 75, rpmEstado: 'valida', postura: 'seated', nivel: 2, pausa: false, ...o });
const grabacionCte = (dur_s, o = {}) => ({ id: 'g', muestras: Array.from({ length: Math.round(dur_s * 10) + 1 }, (_, i) => muestra(i * 100, typeof o === 'function' ? o(i * 100) : o)) });

test('REPLAY: grabación constante reproduce el resultado sintético', () => {
  for (const id of ['T01-A', 'T01-SEQ', 'T02-standing']) {
    const esc = caso(id);
    const post = esc.segments[0].posture;
    const g = grabacionCte(esc.segments.reduce((s, x) => s + x.duration_s, 0), { postura: post });
    const r = simularGrabacion(esc, g).resultado;
    assert.ok(r.summary.completed, id);
    near(r.summary.distance_m, S(id).distance_m, 1e-6, id);
  }
});

test('REPLAY: misma grabación → mismo resultado; en vivo incremental = reproducción', () => {
  const esc = caso('T01-SEQ');
  const g = grabacionCte(45, (t) => ({ rpm: 60 + 30 * Math.sin(t / 3000), postura: t > 25000 && t < 32000 ? 'standing' : 'seated' }));
  const a = simularGrabacion(esc, g).resultado, b = simularGrabacion(esc, g).resultado;
  assert.deepEqual(a, b);
  const c = new Carrera(esc);
  for (const m of g.muestras) { c.agregar(m); c.avanzar(); }
  assert.deepEqual(c.resultado({ fuente: 'grabacion', grabacionId: 'g' }), a);
});

test('LIVE-02: bono de pie solo con de pie válido en tramo compatible', () => {
  const esc = caso('T02-standing');
  const g = grabacionCte(20, (t) => ({ postura: t < 5000 ? 'seated' : t < 10000 ? 'standing' : t < 15000 ? 'indeterminate' : 'standing' }));
  const r = simularGrabacion(esc, g).resultado;
  const M = (t) => r.trace.find((p) => Math.abs(p.wall_s - t) < 1e-6).posture_multiplier;
  assert.equal(M(2), 1); assert.ok(M(7) > 1); assert.equal(M(12), 1); assert.ok(M(17) > 1);
  // tramo no compatible: sin bono y queda marcado
  const g2 = grabacionCte(20, { postura: 'standing' });
  const r2 = simularGrabacion(caso('T01-B'), g2).resultado;
  assert.ok(r2.trace.every((p) => p.posture_multiplier === 1 && p.standing_not_allowed));
  near(r2.segments[0].standingNotAllowed_s, 20, 1e-6, 'tiempo de pie no permitido');
});

test('LIVE-03: cero observado = inercia; sin señal = contingencia; pausa = congelación', () => {
  const esc = clone(caso('T04-G0')); esc.segments[0].duration_s = 10;
  // cero válido: igual que el sintético de inercia
  const cero = simularGrabacion(esc, grabacionCte(10, { rpm: 0 })).resultado;
  near(cero.summary.distance_m, 23.916, 0.02, 'inercia');
  // 3 s sin señal en medio: la carrera no avanza en ese tiempo ni pierde velocidad
  const g = grabacionCte(13, (t) => (t >= 4000 && t < 7000 ? { rpm: null, rpmEstado: 'obsoleta' } : { rpm: 0 }));
  const c = simularGrabacion(esc, g).resultado;
  near(c.summary.distance_m, 23.916, 0.02, 'contingencia no inventa datos');
  near(c.summary.contingencia_s, 3, 1e-6, 'tiempo de contingencia');
  assert.ok(c.transiciones.some((x) => x.a === 'contingencia') && c.transiciones.some((x) => x.de === 'contingencia' && x.a === 'activa'));
  // pausa
  const p = simularGrabacion(esc, grabacionCte(15, (t) => (t >= 2000 && t < 7000 ? { rpm: 0, pausa: true } : { rpm: 0 }))).resultado;
  near(p.summary.distance_m, 23.916, 0.02, 'pausa congela');
  near(p.summary.pausa_s, 5, 1e-6, 'tiempo de pausa');
});

test('REPLAY-02: misma grabación con dos configuraciones', () => {
  const ea = caso('T01-SEQ'), eb = clone(ea); eb.id = 'B'; eb.params.climbBonusMax = 0.8;
  const g = grabacionCte(40, (t) => ({ postura: t > 20000 ? 'standing' : 'seated' }));
  eb.segments[1].standingAllowed = true;
  const a = simularGrabacion(ea, g).resultado, b = simularGrabacion(eb, g).resultado;
  assert.ok(b.summary.distance_m > a.summary.distance_m);
  const c = comparar(a, b);
  assert.deepEqual(c.diferencias.map((d) => d.ruta).sort(), ['params.climbBonusMax', 'segments[1].standingAllowed']);
});

/* ---------- Meta por distancia y terrenos (extensión del 21-dic) ---------- */
import { TERRENOS } from '../lab/terrenos.js';
const recorrido = (terr, o = {}) => ({ ...clone(caso('T01-A')), id: 'D-' + terr, meta: 'distancia',
  segments: [{ ...clone(caso('T01-A').segments[0]), id: 'tramo', duration_s: undefined, length_m: 200, terrain: terr, driveFactor: TERRENOS[terr].driveFactor, rolling_mps2: TERRENOS[terr].rolling_mps2, ...o }] });

test('Distancia: la meta en metros termina al cruzarla; arena tarda más que tierra', () => {
  const t = run(recorrido('tierra')), a = run(recorrido('arena'));
  assert.ok(t.summary.completed && a.summary.completed);
  assert.ok(t.summary.distance_m >= 200 && t.summary.distance_m < 201.3);
  assert.ok(a.summary.time_s > t.summary.time_s * 1.2, `${a.summary.time_s} vs ${t.summary.time_s}`);
  assert.ok(validarEscenario({ ...recorrido('tierra'), segments: [{ ...recorrido('tierra').segments[0], length_m: 0 }] }).length);
  assert.ok(validarEscenario({ ...recorrido('tierra'), segments: [{ ...recorrido('tierra').segments[0], turn: 'arriba' }] }).length);
});

test('Distancia: sin pedalear no se llega (tope 3600 s) y en vivo coincide con el sintético', () => {
  const r = run(recorrido('tierra', { rpm: 0 }));
  assert.equal(r.summary.completed, false);
  const esc = recorrido('arena');
  const s = run(esc).summary;
  const g = grabacionCte(Math.ceil(s.time_s) + 2, {});
  const v = simularGrabacion(esc, g).resultado.summary;
  assert.ok(v.completed);
  near(v.distance_m, s.distance_m, 1e-6, 'distancia en vivo');
  near(v.time_s, s.time_s, 1e-6, 'tiempo en vivo');
});

test('Cadencia mínima para avanzar: llano bajo, 20 % en hierba imposible sentada', async () => {
  const { rpmMinimaParaAvanzar } = await import('../lab/motor.js');
  const e = caso('T01-A'), P = e.params, B = e.beasts;
  const llano = rpmMinimaParaAvanzar(P, B, e.segments[0]);
  assert.ok(llano > 0 && llano < 20, String(llano));
  const hierba20 = { ...e.segments[0], grade_pct: 20, driveFactor: 0.9, rolling_mps2: 0.28, standingAllowed: true };
  assert.equal(rpmMinimaParaAvanzar(P, B, hierba20, 'seated'), null);
  const dePie = rpmMinimaParaAvanzar(P, B, hierba20, 'standing');
  assert.ok(dePie > 80 && dePie < 95, String(dePie));
  assert.equal(rpmMinimaParaAvanzar(P, B, { ...e.segments[0], grade_pct: -6 }), 0);
});

test('Referencia de pie (22-dic): de pie a 58 rpm rinde más que sentada a 80 en subida; sin efecto si no se permite', async () => {
  const { factores, DEFAULT_PARAMS } = await import('../lab/motor.js');
  const e = caso('T01-A'), P = { ...e.params, standingReferenceRpm: 65 }, B = e.beasts;
  const sub = { ...e.segments[0], grade_pct: 10, standingAllowed: true };
  assert.ok(factores(P, B, sub, 58, 'standing').prop > factores(P, B, sub, 80, 'seated').prop);
  const noPerm = { ...sub, standingAllowed: false };
  assert.equal(factores(P, B, noPerm, 58, 'standing').prop, factores(P, B, noPerm, 58, 'seated').prop);
  assert.equal(DEFAULT_PARAMS.standingReferenceRpm, 65);
  assert.equal(validarEscenario({ ...clone(e), params: { ...e.params, standingReferenceRpm: 0 } }).length, 1);
});
