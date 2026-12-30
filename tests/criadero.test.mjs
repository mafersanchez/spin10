// Chimera · Laboratorio de criadero: pruebas controladas + catálogo, exportación e importación.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PRUEBAS } from '../criadero/validacion.js';
import * as K from '../criadero/catalogo.js';
import * as M from '../criadero/motor.js';
import * as X from '../criadero/exportar.js';
import * as C from '../criadero/carreras.js';
import { validarEscenario, simular } from '../lab/motor.js';
import { consejos } from '../criadero/asistente.js';
import { repetir, diferencias } from '../criadero/comparar.js';

for (const [id, nombre, f] of PRUEBAS) test(`${id} · ${nombre}`, f);

test('catálogo: 24 especies, 8/8/5/3, seis familias, presets válidos', () => {
  const E = Object.values(K.ESPECIES), n = (r) => E.filter((e) => e.rareza === r).length;
  assert.deepEqual([E.length, n('comun'), n('poco'), n('rara'), n('excepcional')], [24, 8, 8, 5, 3]);
  assert.equal(new Set(E.map((e) => e.familia)).size, 6);
  for (const p of K.PRESETS) assert.deepEqual(K.validarConfig(K.configDe(p.id)), [], p.id);
});
test('configuración inválida: se rechaza con mensaje', () => {
  for (const [k, v] of [['mutacion', NaN], ['asistidaBloqueo', 30], ['alterMax', 30], ['sesionesSemana', 7.5], ['objetivo', 'x'], ['naturalActiva', 1], ['semanasInactivas', 'a']]) { const c = K.configBase(); c.p[k] = v; assert.ok(K.validarConfig(c).length, k); }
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
test('asistente: carrera, cría, puntos, campamento y llegadas; y cada acción que propone es válida', () => {
  const c = K.configBase({ p: { regaloSemana: 2, politicaRecursos: 'ninguno', compatFamilia: 100 } }); for (const k in c.compat) c.compat[k] = 1;
  const s = M.crear(c), de = (id) => consejos(s).find((x) => x.id === id);
  assert.match(de('carrera').texto, /4 bestias disponibles/); assert.match(de('cria').texto, /4 bestias listas para criar/); assert.match(de('cria').detalle, /te quedan 2 para correr/); assert.match(de('llegada').texto, /regalo llega el día 7/);
  M.hacer(s, { tipo: 'correr', programa: 'fuerza', duracion: 30, competicion: true, formacion: s.bestias.map((b) => b.id) }); assert.match(de('puntos').texto, /acumulado 4 puntos/);
  M.hacer(s, { tipo: 'cruzar', fuentes: de('cria').accion.fuentes }); assert.match(de('carrera').texto, /no puedes correr/); assert.match(de('carrera').detalle, /día 2/);
  for (let i = 0; i < 200; i++) { M.hacer(s, { tipo: 'avanzar', dias: 1, auto: i % 3 > 0 }); for (const x of consejos(s)) { assert.ok(!/undefined|NaN|null|Infinity/.test(x.texto + x.detalle), x.texto + x.detalle); if (x.accion?.hacer) M.hacer(s, x.accion.hacer); if (x.accion?.fuentes) assert.equal(M.motivoCruce(s, ...x.accion.fuentes.map((f) => M.bestia(s, f))), null); } }
  assert.ok(s.campamentos.length > 0);
});
test('versión anterior: se conservan las condiciones elegidas y se actualizan los valores por defecto', () => {
  const v = K.configBase(); Object.assign(v.p, { categoria: 2, politicaRecursos: 'mejor', campGanancia: 0.6, campCoste: 0.5, vidaUnica: 70 }); delete v.p.campJuvenil; v.categorias = [30, 40, 50, 60, 70, 80];
  const r = X.migrar(X.condicionesDe(v, [{ tipo: 'parametro', clave: 'regaloSemana', valor: 2 }]), 'criadero-lab-0.1').config;
  assert.deepEqual(K.validarConfig(r), []); assert.deepEqual([r.p.categoria, r.p.politicaRecursos, r.p.campGanancia, r.p.vidaUnica, r.p.regaloSemana, r.categorias[0], r.p.campCoste], [0, 'formacion', 0.8, 70, 2, 20, undefined]);
  const w = K.configBase(); Object.assign(w.p, { sesionesSemana: 3, umbralGeneral: 85, gananciaSesion: 1.4 }); delete w.p.premioRetiro; const q = X.migrar(w, 'criadero-lab-0.2').config; assert.deepEqual(K.validarConfig(q), []); assert.deepEqual([q.p.sesionesSemana, q.p.umbralGeneral, q.p.gananciaSesion, q.p.premioRetiro], [3.5, 85, 1.6, 30]);
  const z = K.configDe('PROGRESION'); Object.assign(z.p, { umbralGeneral: 90, campGanancia: 1.5, topeAdquisicion: 88, mejoraAdquisicion: 45, mejoraCria: 65 }); const t = X.migrar(z, 'criadero-lab-0.3.1').config;
  assert.deepEqual([t.p.umbralGeneral, t.p.campGanancia, t.p.topeAdquisicion, t.p.mejoraAdquisicion, t.p.mejoraCria], [95, 0.8, 94, 30, 65]);
  const y = K.configDe('PROGRESION'); Object.assign(y.p, { gananciaSesion: 0.8, campGanancia: 3 }); const u = X.migrar(y, 'criadero-lab-0.4').config; assert.deepEqual([u.p.gananciaSesion, u.p.campGanancia], [1.6, 3]);
});
test('madurez: las mejores bestias, tantas como lleva una formación, frente al techo de la escala', () => {
  const s = M.crear(K.configDe('PROGRESION')), n = s.config.p.formacion, v = s.bestias.map(M.nivel).sort((a, b) => b - a).slice(0, n);
  assert.ok(Math.abs(M.madurez(s) - v.reduce((a, x) => a + x, 0) / n / M.techoEscala(s.config.p)) < 1e-9); assert.ok(M.madurez(s) < 0.5); assert.ok(Math.abs(M.techoEscala(s.config.p) - 91.43) < 0.01);
});
