import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../lab/motor.js';
import * as P from '../lab/plantillas.js';
import { PROTOCOLO, AVISOS_REACCION, calcularPerfil, aplicarPerfil, derivarParametros } from '../lab/perfil.js';

// Simula una prueba: sentada 80, de pie 55, aguanta hasta N3 y pulsa "no aguanto" a los 20 s de N4; reacción 1,5 s.
function prueba({ cortarEn = 'n4', cortarA = 20 } = {}) {
  const muestras = [], eventos = []; let t = 0;
  for (const f of PROTOCOLO) {
    const t0 = t; let postura = 'seated', cambio = null; const pend = f.id === 'reaccion' ? [...AVISOS_REACCION] : [];
    while (t < t0 + f.dur_s - 1e-9) {
      if (f.escalera && f.id === cortarEn && t - t0 >= cortarA) { eventos.push({ t_s: t, tipo: 'no-aguanto', fase: f.id }); break; }
      if (pend.length && t - t0 >= pend[0].t) { const a = pend.shift(); eventos.push({ t_s: t, tipo: 'aviso-postura', fase: f.id, a: a.a }); cambio = { a: a.a, en: t + 1.5 }; }
      if (cambio && t >= cambio.en) postura = cambio.a;
      if (f.id === 'de-pie') postura = t - t0 > 3 ? 'standing' : 'seated';
      const rpm = f.id === 'de-pie' ? 55 : f.escalera ? 80 - (f.nivel - 1) * 5 : 80;
      muestras.push({ t_s: +t.toFixed(2), fase: f.id, rpm, rpmEstado: 'valida', postura });
      t += 0.1;
    }
    if (f.escalera && f.id === cortarEn) break;
  }
  return { muestras, eventos };
}

test('Perfil: cadencias, nivel sostenido, reacción y parámetros derivados', () => {
  const { muestras, eventos } = prueba();
  const p = calcularPerfil(muestras, eventos);
  assert.equal(p.cadSentada, 80); assert.equal(p.cadPie, 55); assert.equal(p.nivelMax, 3);
  assert.equal(p.escalera.find((e) => e.nivel === 4).completo, false);
  assert.deepEqual(p.derivados, { referenceRpm: 100, standingReferenceRpm: 69, techTolerance_s: null });
});

test('Reacción medida cuando se completa la prueba', () => {
  const { muestras, eventos } = prueba({ cortarEn: 'ninguna' });
  const p = calcularPerfil(muestras, eventos);
  assert.equal(p.nivelMax, 4);
  assert.equal(p.reacciones.length, 4);
  assert.ok(p.reaccionMax_s >= 1.5 && p.reaccionMax_s < 1.7);
  assert.equal(p.derivados.techTolerance_s, 2);
});

test('derivarParametros: referencias relativas a la persona', () => {
  assert.deepEqual(derivarParametros({ cadSentada: 70, cadPie: 50, reaccionMax_s: 3.2 }), { referenceRpm: 88, standingReferenceRpm: 63, techTolerance_s: 4 });
});

test('aplicarPerfil: referencias, tolerancia y tope de nivel; el escenario sigue siendo válido', () => {
  const perfil = { creado: 'x', cadSentada: 70, cadPie: 50, nivelMax: 2, derivados: { referenceRpm: 88, standingReferenceRpm: 63, techTolerance_s: 3 } };
  const { escenario: e, cambios } = aplicarPerfil(P.F01_FUERZA, perfil);
  assert.deepEqual(M.validarEscenario(e), []);
  assert.ok(e.segments.every((s) => s.referenceRpm === 88 && s.level <= 2));
  assert.equal(e.params.standingReferenceRpm, 63); assert.equal(e.params.techTolerance_s, 3);
  assert.ok(cambios.some((c) => c.includes('bajados a N2')));
  assert.equal(P.F01_FUERZA.segments.some((s) => s.level > 2), true, 'la plantilla original no cambia');
});

test('aplicarPerfil: duraciones relativas (barro + subida-3a seguidos se parten) y subida al 90 %', async () => {

  const perfil = { creado: 'x', cadSentada: 78, cadPie: 55, nivelMax: 3, escalera: [{ nivel: 3, dur_s: 45 }], derivados: { referenceRpm: 98 } };
  const { escenario, cambios } = aplicarPerfil(P.F01_FUERZA, perfil);
  const ids = escenario.segments.map((s) => s.id);
  assert.ok(ids.includes('subida-3a-b'));
  assert.equal(escenario.segments.find((s) => s.id === 'subida-3a-b').level, 2);
  const total = (e) => e.segments.reduce((a, s) => a + s.length_m, 0);
  assert.equal(total(escenario), total(P.F01_FUERZA));
  assert.equal(escenario.params.climbMaxRatio, 0.9);
  assert.ok(cambios.some((c) => c.includes('90 s seguidos')));
  assert.equal(P.F01_FUERZA.params.climbMaxRatio ?? 0, 0);
});
