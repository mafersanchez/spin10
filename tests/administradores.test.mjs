import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../criadero/catalogo.js';
import * as M from '../criadero/motor.js';
import * as X from '../criadero/exportar.js';
import { diario } from '../criadero/diario.js';
import { medir } from './estrategias-criadero.mjs';

const N = 10, med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
test('ningún administrador gana en todo: cada uno cumple lo que promete su tarjeta', () => {
  const R = Object.fromEntries(Object.keys(K.ADMINISTRADORES).map((id) => { const x = Array.from({ length: N }, (_, i) => { const c = K.conAdministrador(K.configDe('PROGRESION'), id); c.semilla = i + 1; c.p.semanas = 52; const s = M.simular(c); return { ...medir(s), fuertes: s.semanas[52].sobre70 }; }); return [id, Object.fromEntries(Object.keys(x[0]).map((k) => [k, med(x.map((y) => y[k]))]))]; }));
  const { equilibrado: e, competitivo: c, cantera: t, linaje: l } = R, otros = (id, k) => Object.keys(R).filter((x) => x !== id).map((x) => R[x][k]);
  assert.ok(e.m52 >= Math.max(...otros('equilibrado', 'm52')) - 0.5, 'equilibrado: nivel final');
  assert.ok(c.leg < e.leg && c.leg < t.leg && c.caida > e.caida, `competitivo: legendarias ${c.leg}, caída ${c.caida}`);
  assert.ok(t.caida < 1 && t.fuertes > Math.max(...otros('cantera', 'fuertes')) && t.leg > Math.max(...otros('cantera', 'leg')), 'cantera: profundidad y lentitud');
  assert.ok(l.crias > 90 && l.m52 < e.m52, 'linaje: familia propia');
  for (const x of Object.values(R)) assert.ok(x.m52 >= 88, 'todos deben llevar a buen final');
});
test('diario: cuenta la carrera, la mejora de cada bestia y las decisiones, sin contar las cuatro iniciales', () => {
  const s = M.crear(K.configDe('PROGRESION')); let desde = s.eventos.filter((e) => e.via === 'inicio').length; const antes = new Map(s.bestias.map((b) => [b.id, M.nivel(b)]));
  M.hacer(s, { tipo: 'avanzar', dias: M.diasHastaCarrera(s), auto: true }); const d = diario(s, desde);
  assert.equal(d.carreras.length, 1); assert.equal(d.carreras[0].corrieron.length, 4);
  for (const x of d.carreras[0].corrieron) if (antes.has(x.id)) assert.ok(Math.abs(x.nivel - antes.get(x.id) - x.mejora) < 1e-6, x.nombre);
  assert.ok(d.frases.every((f) => !/undefined|NaN/.test(f.texto)));
  for (let i = 0; i < 100; i++) { const n = s.carreras.length + s.omitidas; desde = s.eventos.length; M.hacer(s, { tipo: 'avanzar', dias: M.diasHastaCarrera(s), auto: true }); assert.equal(s.carreras.length + s.omitidas, n + 1); assert.ok(diario(s, desde).frases.every((f) => f.texto && !/undefined|NaN/.test(f.texto))); }
});
test('una corrida guardada en la 0.6 con el escenario objetivo queda a cargo del equilibrado', () => {
  const c = K.configDe('PROGRESION'); c.p.premioAuto = false; assert.equal(K.administradorDe(X.migrar(c, 'criadero-lab-0.6').config.p), 'equilibrado');
});
