// Chimera · Laboratorio de criadero: pruebas controladas + catálogo, exportación e importación.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PRUEBAS } from '../criadero/validacion.js';
import * as K from '../criadero/catalogo.js';
import * as M from '../criadero/motor.js';
import * as X from '../criadero/exportar.js';
import * as C from '../criadero/carreras.js';
import { validarEscenario, simular } from '../lab/motor.js';
import { repetir, diferencias } from '../criadero/comparar.js';

for (const [id, nombre, f] of PRUEBAS) test(`${id} · ${nombre}`, f);

test('catálogo: 24 especies, 8/8/5/3, seis familias, presets válidos', () => {
  const E = Object.values(K.ESPECIES), n = (r) => E.filter((e) => e.rareza === r).length;
  assert.deepEqual([E.length, n('comun'), n('poco'), n('rara'), n('excepcional')], [24, 8, 8, 5, 3]);
  assert.equal(new Set(E.map((e) => e.familia)).size, 6);
  for (const p of K.PRESETS) assert.deepEqual(K.validarConfig(K.configDe(p.id)), [], p.id);
});
test('configuración inválida: se rechaza con mensaje', () => {
  for (const [k, v] of [['mutacion', NaN], ['asistidaBloqueo', 30], ['alterMax', 30], ['sesionesSemana', 2.5], ['objetivo', 'x'], ['naturalActiva', 1], ['semanasInactivas', 'a']]) { const c = K.configBase(); c.p[k] = v; assert.ok(K.validarConfig(c).length, k); }
});
test('acción inválida: no cambia el estado ni el registro', () => {
  const s = M.crear(K.configBase()), antes = JSON.stringify(s);
  for (const a of [{ tipo: 'nada' }, { tipo: 'toString' }, { tipo: 'cruzar', fuentes: ['B1', 'B1'] }, { tipo: 'cruzar', fuentes: ['B1', 'B99'] }, { tipo: 'adquirir', especie: 'colosar' }, { tipo: 'muestra', especie: 'galbo' }, { tipo: 'campamento', bestia: 'B1', foco: 'general', dias: 30 }, { tipo: 'avanzar', dias: -1 }, { tipo: 'correr', programa: 'fuerza', duracion: NaN, formacion: ['B1', 'B2', 'B3', 'B4'] }]) assert.throws(() => M.hacer(s, a), undefined, JSON.stringify(a));
  assert.equal(JSON.stringify(s), antes);
});
test('CSV: semanal, individuos por semana y cruces con las mismas columnas en cada fila', () => {
  const s = M.simular(Object.assign(K.configDe('CRIANZA'), {}), { seguimiento: true });
  for (const [t, n] of [[X.csvSemanal(s), 53], [X.csvIndividuos(s), s.individuos.length], [X.csvCruces(s), s.cruces.length]]) {
    const L = t.trim().split('\r\n'); assert.equal(L.length, n + 1); const cols = L[0].split(',').length; for (const l of L) assert.equal(l.replace(/"[^"]*"/g, 'x').split(',').length, cols);
    assert.ok(!/NaN|undefined|Infinity|\[object/.test(t));
  }
  assert.ok(!/NaN|undefined/.test(X.reporte(s)));
});
test('importar: configuración con campos ajenos, simulador anterior y archivos que no son', () => {
  const c = K.configBase(); c.p.sobra = 1; delete c.p.techo; const r = X.importar(X.exportarConfig(c)); assert.equal(r.tipo, 'config'); assert.equal(r.config.p.techo, 100); assert.equal(r.avisos.length, 2);
  const v = X.importar({ seed: 9, config: { sessionsPerWeek: 4, risk: 0.2, colorFondo: 'x', vida: 70 } }); assert.deepEqual([v.config.semilla, v.config.p.sesionesSemana, v.config.p.riesgoAsistida, v.config.p.vidaUnica], [9, 4, 20, 70]); assert.deepEqual(v.ajenos, ['config.colorFondo']);
  for (const x of [null, [], {}, { a: 1 }, { format: 'chimera-racelab-resultado-v1' }]) assert.throws(() => X.importar(x));
  const s = M.simular(Object.assign(K.configBase(), {})); const j = JSON.parse(JSON.stringify(X.exportarJSON(s))); j.individuos[0].potencial.fuerza = 99; assert.equal(X.importar(j).exacto, false);
});
test('Race Lab: la formación es un escenario válido y su resultado se puede leer', () => {
  const s = M.crear(K.configBase());
  for (const c of C.CIRCUITOS) { assert.deepEqual(validarEscenario(C.escenarioCon(c.id, s.bestias)), []); assert.ok(C.correrEn(c.id, s.bestias).tiempo_s > 0); }
  const r = C.leerResultado(simular(C.escenarioCon('F01-FUERZA', s.bestias), { traza: false }).resultado); assert.equal(r.programa, 'fuerza'); assert.ok(r.minutos > 5);
});
test('comparación: una sola diferencia y resúmenes completos', async () => {
  const a = K.configBase(), b = K.clonar(a); a.p.semanas = b.p.semanas = 8; b.p.vidaUnica = 35; assert.deepEqual(diferencias(a, b).map((x) => x.clave), ['vidaUnica']);
  const r = [await repetir(a, 3), await repetir(b, 3)]; assert.equal(r[0].series.nivel.length, 9); assert.ok(!/NaN|undefined/.test(X.reporteComparacion(r) + X.csvComparacion(r)));
});
