// Pruebas de aceptación L0.2.1 (PP01–PP12) con calibraciones y carreras sintéticas.
// Ninguna de estas pruebas sustituye la calibración real en bicicleta.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../lab/motor.js';
import * as P from '../lab/plantillas.js';
import * as C from '../lab/calibracion.js';
import * as J from '../lab/jugador.js';

const PROTO = C.protocoloDefecto();
const calibrar = (persona = {}, op = {}) => C.analizarCalibracion(C.simularCalibracion(PROTO, persona, op));

test('protocolo por defecto: válido, CAL-01 a CAL-08 en orden y editable', () => {
  assert.deepEqual(C.validarProtocolo(PROTO), []);
  const tipos = PROTO.bloques.map((b) => b.tipo).filter((t) => /^cal\d/.test(t));
  assert.deepEqual(tipos, ['cal01-sentada', 'cal01-pie', 'cal02', 'cal03', 'cal04', 'cal05', 'cal06', 'cal07', 'cal08']);
  const p = C.protocoloDefecto(); p.bloques[0].nivel = 7; p.bloques[1].id = p.bloques[2].id;
  assert.equal(C.validarProtocolo(p).length, 2);
  const q = C.protocoloDefecto(); q.bloques.find((b) => b.id === 'cal04').activo = false;
  assert.ok(!C.bloquesActivos(q).some((b) => b.id === 'cal04'));
});

test('PP01 calibración completa: perfil con datos válidos e identificables', () => {
  const cal = calibrar();
  assert.equal(cal.completa, true);
  assert.deepEqual(cal.pendientes, []);
  const { perfil } = J.aplicarCalibracion(null, cal);
  for (const a of J.ATRIBUTOS) {
    const x = perfil.atributos[a.id];
    assert.ok(x, `falta ${a.id}`);
    for (const k of ['inicial', 'vigente', 'unidad', 'fecha', 'n', 'fuente', 'confianza', 'historial']) assert.ok(k in x, `${a.id}.${k}`);
  }
  assert.equal(perfil.atributos.cadSentada.vigente, 80);
  assert.ok(Math.abs(perfil.atributos.cadPie.vigente - 55) < 1);
  assert.equal(perfil.version, 1);
  assert.equal(perfil.versiones[0].motivo.startsWith('calibración completa'), true);
});

test('PP02 calibración parcial: conserva lo válido y no inventa lo que falta', () => {
  const cal = calibrar({}, { omitir: ['cal04', 'cal07'], detener: { cal05: 12 } });
  assert.equal(cal.completa, false);
  assert.equal(cal.bloques.cal04.estado, 'omitido');
  assert.equal(cal.bloques.cal05.estado, 'incompleto');
  const { perfil } = J.aplicarCalibracion(null, cal);
  assert.ok(perfil.atributos.cadSentada && perfil.atributos.velSentada);
  assert.equal(perfil.atributos.velPie, undefined);
  assert.equal(perfil.atributos.recuperacion, undefined);
  assert.equal(perfil.atributos.fuerzaRel, undefined);
  const pend = J.pendientes(perfil).map((x) => x.id);
  assert.ok(pend.includes('velPie') && pend.includes('fuerzaRel') && pend.includes('recuperacion'));
});

test('PP03 fatiga: compara CAL-02 y CAL-06 en las mismas condiciones y marca si fue inmediata', () => {
  const cal = calibrar({ perdidaFatiga_pct: 10 });
  assert.equal(cal.fatiga.comparable, true);
  assert.equal(cal.fatiga.inmediato, true);
  assert.ok(Math.abs(cal.fatiga.perdida_pct - 10) < 2, `pérdida ${cal.fatiga.perdida_pct}`);
  assert.ok(cal.fatiga.despues.maxRobusto < cal.fatiga.antes.maxRobusto);
  const tarde = calibrar({ perdidaFatiga_pct: 10 }, { inmediato: false });
  assert.equal(tarde.fatiga.inmediato, false);
  assert.equal(J.aplicarCalibracion(null, tarde).perfil.atributos.fatiga.confianza, 'baja');
});

test('PP04 perfiles diferentes: cada uno tiene sus propias referencias', () => {
  const a = J.aplicarCalibracion(null, calibrar({ cadSentada: 70, cadPie: 50 })).perfil;
  const b = J.aplicarCalibracion(null, calibrar({ cadSentada: 92, cadPie: 68 })).perfil;
  const ra = J.referencias(a), rb = J.referencias(b);
  assert.equal(ra.referenceRpm, Math.round(70 / 0.8));
  assert.equal(rb.referenceRpm, Math.round(92 / 0.8));
  assert.ok(Math.abs(rb.standingReferenceRpm - 68 / 0.8) <= 1);
  const ea = J.aplicarPerfil(P.RECORRIDO_02, a).escenario, eb = J.aplicarPerfil(P.RECORRIDO_02, b).escenario;
  assert.notEqual(ea.segments[0].referenceRpm, eb.segments[0].referenceRpm);
  assert.equal(P.RECORRIDO_02.segments[0].referenceRpm, 100); // el original (modo absoluto) no cambia
});

// Carrera sintética grabada: tramo N2 sentada de 120 s y N3 sentada de `n3_s` con la cadencia indicada.
function carrera(id, fecha, cad, { n3_s = 40, respeto = 'si', caida = 0, senal = 1 } = {}) {
  const esc = { segments: [{ id: 'n2', level: 2, requiredPosture: 'seated', posture: 'seated' }, { id: 'n3', level: 3, requiredPosture: 'seated', posture: 'seated' }] };
  const muestras = [], dur = [120, n3_s];
  let t = 0; const eventos = [];
  dur.forEach((d, i) => {
    eventos.push({ t_ms: t, tipo: 'tramo', tramo: esc.segments[i].id });
    for (let k = 0; k < d * 10; k++) {
      const frac = k / (d * 10), ok = (k % 100) / 100 < senal;
      muestras.push({ t_ms: t + k * 100, rpm: ok ? (i === 0 ? cad : cad - 8) * (i === 1 ? 1 - caida * frac : 1) : null, rpmEstado: ok ? 'valida' : 'obsoleta', postura: 'seated', pausa: false });
    }
    t += d * 1000;
  });
  return { obs: J.observarCarrera({ id, creada: fecha, demo: false, muestras, eventos }, esc, { respeto }) };
}

test('PP05 mejora progresiva: detecta una tendencia consistente en sesiones comparables', () => {
  let p = J.aplicarCalibracion(null, calibrar()).perfil; // cadSentada 80
  const v0 = p.version;
  for (let i = 0; i < 3; i++) p = J.actualizarPerfil(p, carrera('s' + i, `2026-12-2${7 + i}T10:00:00Z`, 85).obs).perfil;
  assert.equal(p.atributos.cadSentada.vigente, 84); // +5 % como mucho por actualización
  assert.equal(p.atributos.cadSentada.historial.filter((h) => h.fuente.startsWith('sesiones')).length, 1);
  assert.equal(p.atributos.cadSentada.historial.at(-1).fuente, 'sesiones (3)');
  assert.ok(p.version > v0);
  // N3 sentada: 30 s en la calibración; tres carreras con 40 s seguidos sostenidos la suben a 40 (repetida, ≤ +50 %)
  assert.equal(p.atributos.toleranciaNivel.vigente.seated[3], 40);
});

test('PP06 sesión atípica: una sola sesión excepcional no cambia el perfil', () => {
  let p = J.aplicarCalibracion(null, calibrar()).perfil;
  const r = J.actualizarPerfil(p, carrera('top', '2026-12-27T10:00:00Z', 98).obs);
  assert.equal(r.perfil.atributos.cadSentada.vigente, 80);
  assert.equal(r.cambios.length, 0);
  // dos normales + una atípica: sigue sin tendencia
  p = r.perfil;
  for (const [i, c] of [[1, 80.5], [2, 79.5]]) p = J.actualizarPerfil(p, carrera('n' + i, `2026-12-2${7 + i}T10:00:00Z`, c).obs).perfil;
  assert.equal(p.atributos.cadSentada.vigente, 80);
});

test('PP07 datos anómalos: saltos del sensor y sesiones sin respetar el nivel o con mala señal se excluyen', () => {
  const cal = calibrar({ saltos: 0.05 });
  assert.ok(cal.bloques['cal01-sentada'].sospechosas > 10);
  assert.ok(Math.abs(cal.bloques['cal01-sentada'].metricas.cadencia - 80) < 1); // la mediana no se ve afectada
  assert.ok(cal.bloques.cal03.metricas.maxRobusto < 95); // el máximo nunca sale de una sola muestra (saltos ×1,8)
  const cortada = calibrar({}, { sinSenal: { cal03: [5, 20] } });
  assert.equal(cortada.bloques.cal03.estado, 'senal');
  const nr = calibrar({}, { noRespeto: ['cal05'] });
  assert.equal(nr.bloques.cal05.estado, 'no-respetado');
  assert.equal(J.aplicarCalibracion(null, nr).perfil.atributos.fuerzaRel, undefined);
  const o1 = carrera('x', '2026-12-27T10:00:00Z', 85, { respeto: 'a-ratos' }).obs;
  assert.ok(o1.every((o) => !o.valida && o.motivo === 'no respetó el nivel requerido'));
  const o2 = carrera('y', '2026-12-27T10:00:00Z', 85, { senal: 0.5 }).obs;
  assert.ok(o2.every((o) => !o.valida && o.motivo === 'señal insuficiente'));
});

test('PP08 recalibración: actualiza atributos y conserva versiones anteriores', () => {
  const p1 = J.aplicarCalibracion(null, calibrar()).perfil;
  const p2 = J.aplicarCalibracion(p1, calibrar({ cadSentada: 84 }, { id: 'cal-2', creada: '2027-01-10T12:00:00.000Z', omitir: ['cal04'] })).perfil;
  assert.equal(p2.version, 2);
  assert.equal(p2.atributos.cadSentada.inicial, 80);
  assert.equal(p2.atributos.cadSentada.vigente, 84);
  assert.equal(p2.atributos.cadSentada.historial.length, 2);
  assert.ok(Math.abs(p2.atributos.velPie.vigente - 62) < 1); // no se repitió: queda el de antes
  assert.equal(J.perfilEnVersion(p2, 1).atributos.cadSentada.vigente, 80);
  assert.equal(p2.versiones.length, 2);
});

test('PP09 carrera en curso: el escenario lleva el perfil congelado y una actualización posterior no lo cambia', () => {
  const p1 = J.aplicarCalibracion(null, calibrar()).perfil;
  const esc = J.aplicarPerfil(P.RECORRIDO_02, p1).escenario;
  const congelado = JSON.stringify(esc);
  let p = p1;
  for (let i = 0; i < 3; i++) p = J.actualizarPerfil(p, carrera('s' + i, `2026-12-2${7 + i}T10:00:00Z`, 86).obs).perfil;
  assert.ok(p.version > p1.version);
  assert.equal(JSON.stringify(esc), congelado);
  assert.equal(esc.perfil.version, p1.version);
});

test('PP10 reproducción: grabación + misma versión de perfil reproduce el resultado original', () => {
  const p2 = J.aplicarCalibracion(J.aplicarCalibracion(null, calibrar()).perfil, calibrar({ cadSentada: 86 }, { id: 'c2' })).perfil;
  const enCarrera = J.aplicarPerfil(P.RECORRIDO_02, J.perfilEnVersion(p2, 1)).escenario;
  const muestras = []; for (let k = 0; k < 3000; k++) muestras.push({ t_ms: k * 100, rpm: 78 + (k % 7), rpmEstado: 'valida', postura: k > 1500 ? 'standing' : 'seated', pausa: false, nivel: 2 });
  const g = { muestras };
  const a = M.simularGrabacion(enCarrera, g).resultado.summary;
  const b = M.simularGrabacion(J.aplicarPerfil(P.RECORRIDO_02, J.perfilEnVersion(p2, 1)).escenario, g).resultado.summary;
  assert.equal(a.distance_m, b.distance_m);
  const c = M.simularGrabacion(J.aplicarPerfil(P.RECORRIDO_02, p2).escenario, g).resultado.summary;
  assert.notEqual(a.distance_m, c.distance_m); // con la versión nueva cambia: por eso se guarda la versión
});

test('PP11 interrupción: lo válido antes del corte se conserva y un bloque repetido usa el último intento', () => {
  const sim = C.simularCalibracion(PROTO, {}, { interrumpida: true });
  const corte = sim.intentos.findIndex((i) => i.bloque.id === 'cal03');
  sim.intentos = sim.intentos.slice(0, corte + 1);
  // repetición de CAL-01 sentada: el primer intento se detuvo
  const rep = C.simularCalibracion(PROTO, { cadSentada: 82 }, { id: 'r' }).intentos.find((i) => i.bloque.id === 'cal01-sentada');
  const primero = { ...sim.intentos[1], motivoFin: 'detenido', t1_s: sim.intentos[1].t0_s + 20, muestras: sim.intentos[1].muestras.slice(0, 200) };
  sim.intentos.splice(1, 1, primero, rep);
  const cal = C.analizarCalibracion(sim);
  assert.equal(cal.interrumpida, true);
  assert.equal(cal.bloques['cal01-sentada'].intentos, 2);
  assert.ok(Math.abs(cal.bloques['cal01-sentada'].metricas.cadencia - 82) < 1);
  assert.equal(cal.bloques.cal03.estado, 'valido');
  assert.ok(cal.pendientes.includes('cal05') && cal.pendientes.includes('cal08'));
  const { perfil } = J.aplicarCalibracion(null, cal);
  assert.ok(perfil.atributos.velSentada && !perfil.atributos.reaccion);
});

test('PP12 equidad relativa: más capacidad absoluta no da por sí sola ventaja competitiva', () => {
  const base = { cadSentada: 70, cadPie: 50 }, fuerte = { cadSentada: 95, cadPie: 70 };
  const pa = J.aplicarCalibracion(null, calibrar(base)).perfil, pb = J.aplicarCalibracion(null, calibrar(fuerte)).perfil;
  pb.atributos.toleranciaNivel = JSON.parse(JSON.stringify(pa.atributos.toleranciaNivel)); // misma evidencia de duración
  const esc = P.RECORRIDO_02;
  const rel = J.compararPerfiles(esc, [{ nombre: 'A', perfil: pa }, { nombre: 'B', perfil: pb }], { intensidad: 1 });
  assert.ok(Math.abs(rel[0].tiempo_s - rel[1].tiempo_s) / rel[0].tiempo_s < 0.01, `relativo ${rel[0].tiempo_s} vs ${rel[1].tiempo_s}`);
  const abs = J.compararPerfiles(esc, [{ nombre: 'A', perfil: null, cadencias: { seated: 70, standing: 50 } }, { nombre: 'B', perfil: null, cadencias: { seated: 95, standing: 70 } }]);
  assert.ok(abs[1].tiempo_s < abs[0].tiempo_s * 0.9, 'en modo absoluto el más fuerte gana con holgura');
});

test('duraciones relativas: sin la regla 45 → 90 s; solo lo demostrado (y monótono por nivel)', () => {
  const p = J.aplicarCalibracion(null, calibrar()).perfil; // N3 sentada 30 s, N4 sentada 45 s → N3 vale 45
  const { escenario, cambios } = J.aplicarPerfil(P.F01_FUERZA, p);
  assert.ok(cambios.some((c) => c.includes('duraciones según tu evidencia')));
  assert.ok(escenario.segments.some((s) => s.id.endsWith('-b')));
  const sinDur = J.aplicarPerfil(P.F01_FUERZA, p, { duraciones: false }).escenario;
  assert.equal(sinDur.segments.length, P.F01_FUERZA.segments.length);
  assert.equal(J.aplicarPerfil(P.F01_FUERZA, p).escenario.segments.reduce((a, s) => a + s.length_m, 0), P.F01_FUERZA.segments.reduce((a, s) => a + s.length_m, 0));
});

test('perfil L0.2 se importa como perfil de jugador', () => {
  const p = J.desdePerfilL02({ creado: '2026-12-24T19:00:00Z', cadSentada: 78, cadPie: 54, reaccionMediana_s: 1.7, nivelMax: 3, escalera: [{ nivel: 2, dur_s: 45, completo: true }, { nivel: 3, dur_s: 45, completo: true }] });
  assert.deepEqual(J.validarPerfil(p), []);
  assert.equal(J.referencias(p).referenceRpm, 98);
  assert.equal(p.atributos.toleranciaNivel.vigente.seated[3], 45);
});

test('postura: estar en otra postura no es pérdida de señal; CAL-05 acepta la postura real', () => {
  const sim = C.simularCalibracion(PROTO, {});
  for (const it of sim.intentos) if (it.bloque.id === 'cal05' || it.bloque.id === 'cal04') for (const m of it.muestras) m.postura = it.bloque.id === 'cal05' ? 'standing' : 'seated';
  const cal = C.analizarCalibracion(sim);
  assert.equal(cal.bloques.cal05.estado, 'valido');
  assert.equal(cal.bloques.cal05.posturaReal, 'standing');
  assert.equal(cal.bloques.cal04.estado, 'postura');
  assert.equal(J.aplicarCalibracion(null, cal).perfil.atributos.toleranciaNivel.vigente.standing[4], 45);
});

test('reacción: la postura indeterminada mientras te levantas no alarga la transición', () => {
  const m = [], ev = [{ t_s: 0, tipo: 'aviso-postura', a: 'standing' }];
  const seq = [[0, 'seated'], [2, 'standing'], [2.6, 'indeterminate'], [3.2, 'standing']];
  for (let t = 0; t < 6; t += 0.1) m.push({ t_s: t, postura: seq.filter((s) => s[0] <= t + 1e-9).at(-1)[1], posturaConfianza: 0.9 });
  const r = C.analizarReaccion(m, ev);
  assert.equal(r.avisos[0].transicion_s, 2);
  assert.equal(r.tolerancia_s, 2.5);
});

test('N4 sentada: CAL-05 es de pie por defecto y ningún circuito ajustado pide N4 sentada sin evidencia', () => {
  assert.equal(PROTO.bloques.find((b) => b.id === 'cal05').postura, 'standing');
  const viejo = C.protocoloDefecto(); delete viejo.version; viejo.bloques.find((b) => b.id === 'cal05').postura = 'seated';
  assert.equal(C.migrarProtocolo(viejo).bloques.find((b) => b.id === 'cal05').postura, 'standing');
  const p = J.aplicarCalibracion(null, calibrar()).perfil;
  assert.equal(p.atributos.toleranciaNivel.vigente.seated[4], undefined);
  for (const e of [...P.PLANTILLAS_02, P.RECORRIDO]) {
    const { escenario } = J.aplicarPerfil(e, p);
    for (const s of escenario.segments) {
      const sentada = s.requiredPosture === 'seated' || (s.requiredPosture !== 'standing' && s.posture !== 'standing');
      assert.ok(!(sentada && s.level === 4), `${e.id}/${s.id} pide N4 sentada`);
    }
  }
});
