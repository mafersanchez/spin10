// Chimera · Laboratorio de criadero — pruebas controladas (módulo puro: las corren la página y `npm test`).
import * as K from './catalogo.js';
import * as M from './motor.js';
import * as G from './genetica.js';
import * as X from './exportar.js';
const { ATRIBUTOS } = K;
const exige = (ok, m) => { if (!ok) throw new Error(m); };
const cerca = (a, b, m) => exige(Math.abs(a - b) < 1e-6, `${m}: ${a} en vez de ${b}`);
const falla = (f, m) => { let ok = false; try { f(); } catch (e) { ok = true; } exige(ok, m); };
/** Laboratorio quieto: sin azar de fallos ni reproducción natural. */
const quieto = (p = {}) => { const c = K.configBase({ p: { naturalActiva: false, riesgoAsistida: 0, riesgoNatural: 0, compatEspecie: 100, compatFamilia: 100, estabVariacion: 0, ...p } }); for (const k in c.compat) c.compat[k] = 1; for (const e of Object.values(c.especies)) e.estabilidad = 100; return c; };
const dias = (s, n, auto = false) => M.hacer(s, { tipo: 'avanzar', dias: n, auto });
const pareja = (s) => ({ tipo: 'cruzar', fuentes: [s.bestias[0].id, s.bestias[1].id] });
const siempre = { modoEstabilidad: 'umbrales' }; // estabilidad ≥ 90 → viabilidad 100 %

export const PRUEBAS = [
  ['T01', 'Asistida: 7 días y 2 de bloqueo', () => {
    const s = M.crear(quieto(siempre)), c = M.hacer(s, pareja(s)); exige(M.estado(s, s.bestias[0]) === 'bloqueada' && M.estado(s, s.bestias[1]) === 'bloqueada', 'ambas deben bloquearse');
    dias(s, 1); exige(M.estado(s, s.bestias[0]) === 'bloqueada', 'sigue bloqueada el día 1'); dias(s, 1); exige(M.estado(s, s.bestias[0]) === 'disponible' && c.estado === 'gestacion', 'libre el día 2 con la gestación en curso');
    dias(s, 4); exige(s.bestias.length === 4, 'no nace antes'); dias(s, 1); exige(s.bestias.length === 5 && s.dia === 7, 'nace el día 7'); dias(s, 20); exige(s.bestias.length === 5, 'nace una sola vez'); }],
  ['T02', 'Natural: 7 días en base, 14 de duración, un progenitor bloqueado 7', () => {
    const s = M.crear(quieto({ ...siempre, naturalActiva: true, naturalProb: 100, naturalPlazas: 1 })); dias(s, 6); exige(!s.cruces.length, 'no antes de 7 días'); dias(s, 1); const c = s.cruces[0]; exige(c?.modo === 'natural' && c.inicio === 7 && c.fin === 21 && c.bloqueadas.length === 1, 'inicio 7, fin 21, un bloqueo');
    dias(s, 6); exige(M.estado(s, M.bestia(s, c.bloqueadas[0])) === 'bloqueada', 'bloqueada hasta el 13'); dias(s, 1); exige(M.estado(s, M.bestia(s, c.bloqueadas[0])) === 'disponible' && c.estado === 'gestacion', 'libre el 14'); dias(s, 6); exige(s.bestias.length === 4, 'no nace antes del 21'); dias(s, 1); exige(s.bestias.length === 5, 'nace el 21'); }],
  ['T03', 'Correr reinicia la permanencia en base', () => {
    const s = M.crear(quieto({ naturalActiva: true, naturalProb: 100, naturalPlazas: 1 })); dias(s, 5); M.hacer(s, { tipo: 'correr', programa: 'fuerza', duracion: 30, competicion: false, formacion: s.bestias.map((b) => b.id) }); dias(s, 6); exige(!s.cruces.length, 'no hay cruce el día 11'); dias(s, 1); exige(s.cruces.length === 1, 'sí el día 12'); }],
  ['T04', 'Una bloqueada, juvenil o en campamento no corre', () => {
    const s = M.crear(quieto({ ...siempre, poblacionInicial: 6 })); const ids = s.bestias.map((b) => b.id), corre = (f) => M.hacer(s, { tipo: 'correr', programa: 'velocidad', duracion: 30, competicion: true, formacion: f });
    corre(ids.slice(2)); M.hacer(s, pareja(s)); falla(() => corre(ids.slice(0, 4)), 'corrió una bloqueada'); M.hacer(s, { tipo: 'campamento', bestia: ids[2], foco: 'general', dias: 7 }); falla(() => corre(ids.slice(2)), 'corrió una en campamento');
    dias(s, 7); exige(M.estado(s, s.bestias[6]) === 'juvenil', 'la cría es juvenil'); falla(() => corre([...ids.slice(0, 3), s.bestias[6].id]), 'corrió una juvenil'); falla(() => corre(ids.slice(0, 3)), 'corrieron tres'); }],
  ['T05', 'Retiro solo por carga; retirada puede criar', () => {
    const s = M.crear(quieto({ ...siempre, vidaUnica: 3 })), ids = s.bestias.map((b) => b.id); dias(s, 700); exige(s.bestias.every((b) => b.carga === 0 && b.retiro == null), 'el calendario no desgasta');
    for (let i = 0; i < 3; i++) M.hacer(s, { tipo: 'correr', programa: 'velocidad', duracion: 30, competicion: true, formacion: ids }); exige(s.bestias.every((b) => M.estado(s, b) === 'retirada' && b.carga === 3), 'retiradas al llegar a 3'); falla(() => M.hacer(s, { tipo: 'correr', programa: 'velocidad', duracion: 30, competicion: true, formacion: ids }), 'corrió una retirada'); M.hacer(s, pareja(s)); dias(s, 7); exige(s.bestias.length === 5, 'las retiradas crían'); }],
  ['T06', 'Entrenar nunca pasa del potencial ni del presupuesto avanzado', () => {
    const s = M.crear(quieto()), b = s.bestias[0], p = s.config.p; for (let i = 0; i < 400; i++) for (const k of ATRIBUTOS) M.desarrollar(p, b, k, 5);
    exige(ATRIBUTOS.every((k) => b.actual[k] <= b.potencial[k] + 1e-9), 'pasó el potencial'); cerca(b.avanzadoUsado, M.presupuesto(p, b), 'presupuesto'); exige(M.nivel(b) < M.nivelPotencial(b) - 1, 'debía quedar especializada');
    const antes = { ...b.actual }; M.desarrollar(p, b, 'fuerza', 50); exige(ATRIBUTOS.every((k) => b.actual[k] >= antes[k]), 'especializar quitó puntos'); }],
  ['T07', 'Alteración: ejemplo del GDD (80 +15 % = 92; 70 −10 % = 63; 75 −20 % = 60)', () => {
    cerca(80 * 1.15, 92, 'fuerza'); const c = quieto({ mutacion: 0, dispersion: 0, variedadInterna: 0, alterDanioProb: 100, alterAtributos: 6, alterDanioMin: 10, alterDanioMax: 10, correlacion: 0, margenEspecie: 40, infraAlteracion: true });
    const g = { comp: Object.fromEntries(ATRIBUTOS.map((k) => [k, Array.from({ length: G.PARES }, () => (k === 'fuerza' ? [80, 80] : [70, 70]))])), cadencia: ['titan', 'titan'], terreno: ['tierra', 'tierra'], cubierta: ['lisa', 'lisa'], cresta: ['curva', 'curva'] };
    const f = { genoma: g, asc: { tarno: 1 }, estabilidad: 100 }, r = G.concebir(c, f, f, 0, { rng: (k) => G.azar(1, k), alter: { atributo: 'fuerza', mejora: 15 } }); cerca(r.potencial.fuerza, 92, 'fuerza'); for (const k of ATRIBUTOS.slice(1)) cerca(r.potencial[k], 63, k); exige(g.comp.fuerza[0][0] === 80, 'cambió al progenitor'); cerca(G.potencialDe(r.genoma).fuerza, 92, 'la alteración se hereda'); }],
  ['T08', 'Alteración sostenida no escala sin límite', () => {
    const c = quieto({ alterDanioProb: 0, mutacion: 5 }); const rg = (n) => (k) => G.azar(n, k), g = G.genomaDeEspecie(c.especies.tarno, c.p, G.azar(1, 'g')); let f = { genoma: g, asc: { tarno: 1 }, estabilidad: 100, potencial: G.potencialDe(g) }; const t = G.techos(c, f.asc);
    for (let i = 0; i < 200; i++) { f = G.concebir(c, f, f, 0, { rng: rg(i), alter: { atributo: ATRIBUTOS[i % 7], mejora: 15 } }); exige(ATRIBUTOS.every((k) => f.potencial[k] >= 0 && f.potencial[k] <= t[k] + 1e-9 && t[k] <= 100), 'pasó el techo'); } }],
  ['T09', 'Una cría puede superar a sus dos progenitores', () => {
    const s = M.crear(quieto()), n = M.pronostico(s, s.bestias[0], s.bestias[1]); exige(n.supera > 0.05 && n.supera <= 1, `supera en ${n.supera}`); for (const k of ATRIBUTOS) exige(n.atr[k].p10 <= n.atr[k].media && n.atr[k].media <= n.atr[k].p90, 'rangos'); }],
  ['T10', 'No se hereda lo entrenado', () => {
    const f = (entrena) => { const s = M.crear(quieto(siempre)); if (entrena) for (const b of s.bestias) for (const k of ATRIBUTOS) M.desarrollar(s.config.p, b, k, 100); M.hacer(s, pareja(s)); dias(s, 7); return s.bestias[4]; }; const a = f(false), b = f(true); exige(JSON.stringify(a.potencial) === JSON.stringify(b.potencial) && JSON.stringify(a.actual) === JSON.stringify(b.actual), 'la cría cambió'); exige(a.experiencia === 0 && a.carga === 0, 'heredó experiencia o desgaste'); }],
  ['T11', 'Parentesco: hermanos 0,25; más riesgo de daño, sin prohibir', () => {
    const s = M.crear(quieto({ ...siempre, cooldown: 0, asistidaPlazas: 3 })); M.hacer(s, pareja(s)); dias(s, 7); M.hacer(s, pareja(s)); dias(s, 40); const [x, y] = s.bestias.slice(4); cerca(M.parentescoEn(s, x, y), 0.25, 'hermanos'); cerca(M.parentescoEn(s, s.bestias[0], x), 0.25, 'madre e hija'); cerca(M.parentescoEn(s, s.bestias[2], x), 0, 'sin relación');
    exige(M.motivoCruce(s, x, y) === null, 'no debe prohibirse'); cerca(M.pronostico(s, x, y).danioParentesco, 0.5, 'probabilidad'); }],
  ['T12', 'Muestras: un solo uso; en fallo vuelve o se gasta según la regla', () => {
    for (const [modo, tras] of [['nacimiento', 'disponible'], ['intento', 'consumida']]) { const s = M.crear(quieto({ ...siempre, infraInvestigacion: true, consumoMuestra: modo, riesgoAsistida: 100, riesgoPerdida: 100, riesgoRetardo: 0, riesgoDanio: 0 })), m = M.hacer(s, { tipo: 'muestra', especie: 'galbo' }); M.hacer(s, { tipo: 'cruzar', fuentes: [s.bestias[0].id, m.id] }); exige(m.estado !== 'disponible', 'reservada'); falla(() => M.hacer(s, { tipo: 'cruzar', fuentes: [s.bestias[1].id, m.id] }), 'se usó dos veces'); dias(s, 7); exige(m.estado === tras, `${modo}: ${m.estado}`); exige(s.bestias.length === 4, 'pérdida'); }
    const s = M.crear(quieto({ ...siempre, infraInvestigacion: true })), m = M.hacer(s, { tipo: 'muestra', especie: 'galbo' }), m2 = M.hacer(s, { tipo: 'muestra', especie: 'galbo' }); falla(() => M.hacer(s, { tipo: 'cruzar', fuentes: [m.id, m2.id] }), 'dos muestras'); M.hacer(s, { tipo: 'cruzar', fuentes: [s.bestias[0].id, m.id] }); dias(s, 7); exige(s.bestias.length === 5 && m.estado === 'consumida', 'consumida al nacer'); }],
  ['T13', 'Compatibilidad 0 % impide, 100 % permite', () => {
    const c = quieto(siempre); for (const k in c.compat) c.compat[k] = 0; const s = M.crear({ ...c, p: { ...c.p, poblacionInicial: 8 } }), a = s.bestias[0], b = s.bestias.find((x) => M.familiaDe(s, x) !== M.familiaDe(s, a)); exige(M.motivoCruce(s, a, b) != null, 'debía impedirse'); c.p.infraCompat = true; exige(G.compatibilidad(c, a, b) === 0, 'la infraestructura no crea compatibilidad'); const d = M.crear(quieto(siempre)); cerca(M.probabilidadCria(d, d.bestias[0], d.bestias[1]), 1, 'éxito'); }],
  ['T14', 'Riesgo 15 % no es pérdida de 15 %', () => {
    let riesgo = 0, perdida = 0; const N = 3000, c = quieto({ ...siempre, riesgoAsistida: 15 }); const base = M.crear(c); for (let i = 0; i < N; i++) { const s = { ...base, config: { ...c, semilla: i }, bestias: K.clonar(base.bestias), cruces: [], eventos: [], acciones: [], semanas: [], individuos: [] }; M.hacer(s, pareja(s)); dias(s, 7); const x = s.cruces[0]; if (x.riesgo !== 'no') riesgo++; if (x.resultado === 'perdida') perdida++; } exige(Math.abs(riesgo / N - 0.15) < 0.025, `riesgo ${riesgo / N}`); exige(Math.abs(perdida / N - 0.045) < 0.015, `pérdida ${perdida / N}`); }],
  ['T15', 'Con menos de 4 disponibles la sesión se omite sin dar nada', () => {
    const s = M.crear(quieto({ vidaUnica: 1 })); dias(s, 7, true); const n = s.carreras.length, r = s.recursos; dias(s, 14, true); exige(s.omitidas > 0 && s.carreras.length === n && s.recursos === r && s.bestias.length === 4, 'omitió sin crear bestias ni recursos'); }],
  ['T16', 'Simular carrera no avanza días; pausa no desgasta', () => {
    const s = M.crear(quieto()); M.hacer(s, { tipo: 'correr', programa: 'fuerza', duracion: 30, competicion: true, formacion: s.bestias.map((b) => b.id) }); exige(s.dia === 0 && s.semanas.length === 1, 'avanzó'); const c = quieto({ semanasInactivas: '1,2' }), t = M.crear(c); dias(t, 13, true); exige(!t.carreras.length && t.omitidas === 0, 'semana inactiva'); }],
  ['T17', 'Reproducible: exportar, importar y repetir da lo mismo', () => {
    const c = K.configDe('ALTERACION'); c.semilla = 42; const s = M.crear(c); dias(s, 60, true); M.hacer(s, { tipo: 'adquirir', especie: 'galbo' }); M.hacer(s, { tipo: 'parametro', clave: 'mutacion', valor: 5 }); dias(s, 5); dias(s, 40, true); const r = X.importar(JSON.parse(JSON.stringify(X.exportarJSON(s)))); exige(r.tipo === 'resultado' && r.exacto, 'no reprodujo el resultado'); }],
  ['T18', 'Un año en modo extremo sin NaN, negativos ni pasar de 100', () => {
    const c = K.configDe('ALTERACION'); Object.assign(c.p, { semanas: 40, mutacion: 100, mutacionTam: 50, dispersion: 20, margenEspecie: 40, naturalProb: 100, sesionesSemana: 7, riesgoDias: 60 }); const s = M.simular(c);
    for (const b of s.bestias) { for (const k of ATRIBUTOS) exige(b.potencial[k] >= 0 && b.potencial[k] <= 100 && b.actual[k] >= 0 && b.actual[k] <= b.potencial[k] + 1e-9, `${b.id} ${k}`); exige(b.estabilidad >= 0 && b.estabilidad <= 100 && b.carga <= b.vida && b.F >= 0 && b.F <= 1, b.id); }
    exige(s.recursos >= -1e-9, 'recursos'); for (const w of s.semanas) exige(Object.values(w.estados).reduce((a, x) => a + x, 0) === w.total, 'los estados no suman la población'); }],
  ['T19', 'Mismo factor, misma suerte: subir la vida no cambia los genes', () => {
    const f = (v) => { const s = M.crear(quieto({ ...siempre, vidaUnica: v })); M.hacer(s, pareja(s)); dias(s, 7); return JSON.stringify(s.bestias[4].potencial); }; exige(f(35) === f(120), 'cambió la herencia'); }],
  ['T20', 'Regalo y compras llegan con y sin rutina automática, y también si se programan tarde', () => {
    for (const auto of [true, false]) { const s = M.crear(quieto({ regaloSemana: 2, compraCada: 3, politicaFormacion: 'rotar' })); dias(s, 40, auto); const v = s.eventos.filter((e) => e.tipo === 'adquisicion' && e.via !== 'inicio').map((e) => e.dia + e.via).join(); exige(v === '7regalo,14compra,35compra', `${auto}: ${v}`); }
    const s = M.crear(quieto()); dias(s, 12); M.hacer(s, { tipo: 'parametro', clave: 'regaloSemana', valor: 2 }); exige(M.proximasLlegadas(s)[0].dia === 13, 'anuncio'); dias(s, 20); exige(s.bestias.length === 5 && s.bestias[4].nacio === 13, 'un solo regalo, el día 13'); }],
  ['T21', 'Campamento: gratis, abierto a juveniles y con motivo cuando no se puede', () => {
    const s = M.crear(quieto(siempre)); M.hacer(s, pareja(s)); dias(s, 7); const b = s.bestias[4], antes = M.nivel(b); s.recursos = 3; M.hacer(s, { tipo: 'campamento', bestia: b.id, foco: 'general', dias: 7 }); exige(s.recursos === 3, 'gastó puntos'); exige(M.estado(s, b) === 'campamento' && /hasta el día 14/.test(M.noPuedeCampamento(s, b)), 'motivo');
    dias(s, 7); exige(M.nivel(b) > antes + 0.5, 'no mejoró'); s.config.p.campJuvenil = false; exige(M.estado(s, b) !== 'juvenil' || /madura el día/.test(M.noPuedeCampamento(s, b)), 'juvenil sin permiso'); }],
  ['T22', 'Los puntos se reparten solos entre las que corrieron, también en una carrera suelta', () => {
    const s = M.crear(quieto({ poblacionInicial: 6 })), f = s.bestias.slice(0, 4).map((b) => b.id), corre = () => M.hacer(s, { tipo: 'correr', programa: 'fuerza', duracion: 30, competicion: true, formacion: f }), r = corre(); exige(s.recursos < 1e-9, 'quedaron puntos'); exige(Object.keys(r.reparto).sort().join() === [...f].sort().join(), 'a quién'); cerca(Object.values(r.reparto).reduce((a, x) => a + x, 0), s.config.p.recursosSesion, 'total');
    M.hacer(s, { tipo: 'parametro', clave: 'politicaRecursos', valor: 'ninguno' }); corre(); cerca(s.recursos, s.config.p.recursosSesion, 'manual: se acumulan'); }],
  ['T23', 'Las cuatro primeras bestias superan la categoría 1 en cualquier perfil', () => {
    for (let i = 1; i <= 40; i++) { const c = K.configBase({ semilla: i }), s = M.crear(c); for (const k of Object.keys(c.perfiles)) { const x = M.categoriaQueSupera(s, G.media(s.bestias.map((b) => M.puntos(s, b, k)))); exige(x >= 1 && x <= 2, `semilla ${i}, ${k}: ${x}`); } } }],
  ['T24', 'Cada adquirida supera a todas las anteriores, en potencial y en nivel al llegar', () => {
    const s = M.crear(quieto({ regaloSemana: 1, compraCada: 1, politicaFormacion: 'rotar' })); dias(s, 200); const xs = s.bestias.slice(4); let mp = Math.max(...s.bestias.slice(0, 4).map(M.nivelPotencial)), ma = mp / 2; exige(xs.length > 20, 'pocas'); for (const b of xs) { exige((M.nivelPotencial(b) > mp || mp >= M.techoEscala(s.config.p) - 1e-6) && M.nivel(b) > ma - 1e-6, `${b.id}: ${M.nivelPotencial(b)} tras ${mp}`); mp = M.nivelPotencial(b); ma = M.nivel(b); } exige(mp <= s.config.p.topeAdquisicion + 3, `tope ${mp}`); }],
  ['T25', 'Retiro: 30 puntos para la bestia elegida, una sola vez y solo si corrió', () => {
    const s = M.crear(quieto({ vidaUnica: 2 })), ids = s.bestias.map((b) => b.id), x = M.hacer(s, { tipo: 'adquirir', especie: 'tarno' }), y = M.hacer(s, { tipo: 'adquirir', especie: 'galbo' }); M.hacer(s, { tipo: 'retirar', bestia: y.id }); exige(!s.premios.length, 'pagó a una que no corrió'); for (let i = 0; i < 2; i++) M.hacer(s, { tipo: 'correr', programa: 'velocidad', duracion: 30, competicion: true, formacion: ids }); exige(s.premios.length === 4, `premios ${s.premios.length}`);
    const antes = M.nivel(x); cerca(M.hacer(s, { tipo: 'premio', bestia: x.id }), 30, 'puntos'); cerca((M.nivel(x) - antes) * 7, 30, 'en la bestia'); exige(s.premios.length === 3, 'se gasta uno'); let dado = 30; while (M.cabe(s.config.p, x) >= 0.05 && s.premios.length) dado += M.hacer(s, { tipo: 'premio', bestia: x.id }); cerca(dado + s.premios.reduce((a, q) => a + q.puntos, 0), 120, 'lo que no cabe no se pierde'); falla(() => M.hacer(s, { tipo: 'premio', bestia: ids[0] }), 'a una retirada'); }],
  ['T26', 'Legendarias: cerradas hasta superar una carrera de nota 70', () => {
    const s = M.crear(quieto()), f = s.bestias.map((b) => b.id), corre = () => M.hacer(s, { tipo: 'correr', programa: 'fuerza', duracion: 30, competicion: true, formacion: f }); corre(); falla(() => M.hacer(s, { tipo: 'adquirir', especie: 'colosar' }), 'abierta al inicio'); for (const b of s.bestias) for (const k of ATRIBUTOS) b.actual[k] = b.potencial[k] = 72; corre(); exige(s.legendarias, 'no se abrió'); const x = M.hacer(s, { tipo: 'adquirir', especie: 'colosar' }); exige(M.nivelPotencial(x) > 60, 'potencial'); }],
  ['T27', 'Media de 3,5 sesiones por semana: tres y cuatro alternadas', () => {
    const c = quieto({ sesionesSemana: 3.5 }), v = [0, 1, 2, 3].map((w) => [0, 1, 2, 3, 4, 5, 6].filter((d) => M.sesionDelDia(c, w * 7 + d)).length).join(); exige(v === '3,4,3,4', v); }],
  ['T28', 'Metas de progresión con el escenario objetivo', () => {
    let mejor = 0, abre = 0, mad = 0, lleno = []; const N = 6; for (let i = 1; i <= N; i++) { const c = K.configDe('PROGRESION'); c.semilla = i; Object.assign(c.p, { semanas: 52, premioAuto: true }); const s = M.simular(c); mejor += s.semanas[26].mejorNivel / N; mad += s.semanas[52].madurez / N; if (s.legendarias) abre++;
      const f = M.crear(quieto({ vidaUnica: 500 })), ini = f.bestias.map((b) => b.id); for (let w = 1; w <= 20; w++) { dias(f, 7, true); if (f.bestias.filter((b) => ini.includes(b.id)).every((b) => M.cabe(f.config.p, b) < 0.03 * 7 * M.nivelPotencial(b))) { lleno.push(w); break; } } }
    exige(mejor >= 70, `mejor bestia en la semana 26: ${mejor}`); exige(mad >= 0.9, `madurez en la semana 52: ${mad}`); exige(abre >= N / 2, `legendarias en ${abre} de ${N}`); exige(lleno.every((w) => w >= 7 && w <= 11) && lleno.length === N, `desarrollo completo corriendo siempre, en las semanas ${lleno}`); }],
  ['T29', 'Correr desarrolla al menos el triple que el campamento, partiendo de lo mismo', () => {
    let co = 0, ca = 0; for (let i = 1; i <= 3; i++) { const c = quieto({ campPlazas: 4 }); c.semilla = i; const x = M.crear(c), y = M.crear(c), n0 = x.bestias.map(M.nivel); dias(x, 14, true); for (const b of y.bestias) M.hacer(y, { tipo: 'campamento', bestia: b.id, foco: 'general', dias: 14 }); dias(y, 15); x.bestias.forEach((b, j) => { co += M.nivel(b) - n0[j]; }); y.bestias.forEach((b, j) => { ca += M.nivel(b) - n0[j]; }); }
    exige(ca > 0 && co >= 3 * ca, `corriendo ${co}, campamento ${ca}`); }],
  ['T30', 'Campamento: devuelve vida gastada hasta su tope y da el bono a las juveniles', () => {
    const c = quieto({ campPlazas: 4, campVidaTope: 30 }), s = M.crear(c), b = s.bestias[0], v = b.vida; b.carga = v * 0.6; const camp = (d) => { M.hacer(s, { tipo: 'campamento', bestia: b.id, foco: 'general', dias: d }); dias(s, d); };
    camp(14); exige(Math.abs(b.carga - v * 0.4) < 1e-6, `devolvió ${v * 0.6 - b.carga}`); camp(14); exige(Math.abs(b.carga - v * 0.3) < 1e-6, 'pasó del tope'); camp(7); exige(Math.abs(b.carga - v * 0.3) < 1e-6, 'el tope no es de toda la carrera');
    const n = s.bestias[1]; M.hacer(s, { tipo: 'campamento', bestia: n.id, foco: 'general', dias: 7 }); dias(s, 7); exige(n.carga === 0, 'vida sin gastar');
    exige(Math.abs(M.campamentoRinde(s, b, 7, true) / M.campamentoRinde(s, b, 7, false) - 2) < 1e-9, 'bono'); }],
  ['T31', 'La compra sigue la política elegida y todas mejoran igual', () => {
    const una = (pol) => { const s = M.crear(quieto({ compraCada: 1, politicaCompra: pol })); dias(s, 7); return [s.config.especies[Object.keys(s.bestias[4].asc)[0]], s]; };
    const abiertas = (s) => { const t = new Set(s.bestias.slice(0, 4).flatMap((b) => Object.keys(b.asc))); return Object.values(s.config.especies).filter((e) => ['comun', 'poco'].includes(e.rareza) && !t.has(e.id)); };
    const [l, s] = una('longeva'); exige(l.vida === Math.max(...abiertas(s).map((e) => e.vida)), 'longeva'); const [o] = una('objetivo'); exige(G.media(o.rangos.fuerza) >= 50, `objetivo: ${o.nombre}`); una('estable'); }],
];
export function validar(alTerminar) { return PRUEBAS.map(([id, nombre, f]) => { let r; try { f(); r = { id, nombre, ok: true }; } catch (e) { r = { id, nombre, ok: false, error: e.message }; } alTerminar?.(r); return r; }); }
