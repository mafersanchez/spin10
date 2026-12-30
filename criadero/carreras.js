// Chimera · Laboratorio de criadero — puente opcional con el Race Lab (módulo puro). No cambia su física.
import { CURVE_PRESETS, RESULT_FORMAT, interpolarCurva, simular, clone } from '../lab/motor.js';
import { PLANTILLAS_02 } from '../lab/plantillas.js';

export const CIRCUITOS = PLANTILLAS_02.filter((p) => /^F0\d/.test(p.id)).map((p) => ({ id: p.id, nombre: p.nombre.replace(/ \(.*/, ''), esc: p }));
const PROGRAMA = { F01: 'fuerza', F02: 'velocidad', F03: 'resistencia', F04: 'dinamismo' };
/** Atributos del criadero que el modelo de carreras actual todavía no lee. */
export const SIN_EFECTO = ['aceleracion', 'energia', 'resistencia', 'recuperacion'];
/** Genes de cadencia iguales = curva del Race Lab; distintos = promedio de las dos. */
export function curvaDe(par) {
  const [a, b] = par.map((k) => CURVE_PRESETS[k]); if (par[0] === par[1]) return clone(a);
  return [...new Set([...a, ...b].map((p) => p[0]))].sort((x, y) => x - y).map((x) => [x, +((interpolarCurva(a, x) + interpolarCurva(b, x)) / 2).toFixed(4)]);
}
const r4 = (x) => +(x / 100).toFixed(4);
export const aRaceLab = (b, campo = 'actual') => ({ id: b.id, preset: b.genoma.cadencia[0], speed: r4(b[campo].velocidad), traction: r4(b[campo].fuerza), agility: r4(b[campo].agilidad), curve: curvaDe(b.genoma.cadencia) });
export function escenarioCon(circuito, bestias, { id, nombre } = {}) {
  const e = clone(CIRCUITOS.find((c) => c.id === circuito).esc); delete e.plantilla; e.beasts = bestias.map((b) => aRaceLab(b)); if (id) e.id = id; if (nombre) e.nombre = nombre; return e;
}
export function correrEn(circuito, bestias) {
  const r = simular(escenarioCon(circuito, bestias), { traza: false }); if (!r.ok) throw new Error(r.errores.map((e) => e.mensaje).join(' '));
  const x = r.resultado.summary; return { circuito, programa: PROGRAMA[circuito.slice(0, 3)], tiempo_s: x.time_s, distancia_m: x.distance_m, completa: x.completed };
}
/** Lee un resultado exportado del Race Lab (uno o el primero de varios) para registrarlo como carrera. */
export function leerResultado(d) {
  const r = d?.resultados?.[0] ?? d?.resultado ?? d, x = r?.summary;
  if (r?.format !== RESULT_FORMAT || !(x?.time_s > 0)) throw new Error('El archivo no es un resultado del laboratorio de carreras.');
  return { escenario: String(x.scenarioId ?? ''), programa: PROGRAMA[String(x.scenarioId).slice(0, 3)] ?? null, minutos: x.time_s / 60, tiempo_s: x.time_s, distancia_m: x.distance_m, postura: x.tech?.correctPct ?? null };
}
