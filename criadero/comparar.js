// Chimera · Laboratorio de criadero — muchas semillas y comparación A/B (módulo puro).
import { clonar, PARAMS } from './catalogo.js';
import { simular } from './motor.js';
import { media } from './genetica.js';

/** Métricas que se comparan. f toma la foto semanal; obj es el objetivo de crianza del escenario. */
const o = (x, k) => (k === 'global' ? (Object.values(x).some((v) => v == null) ? null : media(Object.values(x))) : x[k]);
export const METRICAS = {
  plantel: { nombre: 'Nota de las mejores maduras (perfil objetivo)', f: (x, k) => o(x.plantel, k) },
  todos: { nombre: 'Nota de las mejores maduras (media de los cuatro perfiles)', f: (x) => o(x.plantel, 'global') },
  top: { nombre: 'Nota de la mejor formación disponible (perfil objetivo)', f: (x, k) => o(x.top, k) },
  supera: { nombre: 'Categoría que supera (perfil objetivo)', f: (x, k) => o(x.supera, k) },
  futuro: { nombre: 'Potencial de las cuatro mejores (perfil objetivo)', f: (x) => x.futuro },
  madurez: { nombre: 'Madurez del juego (0–1)', f: (x) => x.madurez, dec: 2 },
  mejorNivel: { nombre: 'Nivel de la mejor bestia', f: (x) => x.mejorNivel },
  sobre70: { nombre: 'Bestias de nivel 70 o más', f: (x) => x.sobre70 },
  legendarias: { nombre: 'Legendarias desbloqueadas (0–1)', f: (x) => x.legendarias, dec: 2 },
  nivel: { nombre: 'Nivel medio de las activas', f: (x) => x.nivel },
  potencial: { nombre: 'Potencial medio de las activas', f: (x) => x.potencial },
  disponibles: { nombre: 'Bestias disponibles', f: (x) => x.estados.disponible },
  activas: { nombre: 'Bestias activas', f: (x) => x.vivas },
  total: { nombre: 'Población total', f: (x) => x.total },
  omitidas: { nombre: 'Sesiones omitidas', f: (x) => x.omitidas },
  ganadas: { nombre: 'Competiciones ganadas', f: (x) => x.ganadas },
  F: { nombre: 'Parentesco medio', f: (x) => x.F, dec: 3 },
  estabilidad: { nombre: 'Estabilidad media', f: (x) => x.estabilidad },
  especies: { nombre: 'Especies en la ascendencia', f: (x) => x.especies },
  vidaTop: { nombre: 'Vida que le queda a la mejor formación (0–1)', f: (x) => x.vidaTop, dec: 2 },
  generacion: { nombre: 'Generación más alta', f: (x) => x.generacion },
};
const cuant = (xs, q) => xs[Math.min(xs.length - 1, Math.floor(xs.length * q))];
/** Corre un escenario con n semillas seguidas. alAvanzar(i, n) permite mostrar progreso. */
export async function repetir(config, n = 10, alAvanzar = null) {
  const corridas = [];
  for (let i = 0; i < n; i++) { const c = clonar(config); c.semilla = config.semilla + i; const s = simular(c); corridas.push({ semilla: c.semilla, semanas: s.semanas }); if (alAvanzar) await alAvanzar(i + 1, n); }
  return resumir(config, corridas);
}
export function resumir(config, corridas) {
  const T = corridas[0].semanas.length, series = {}, obj = config.p.objetivo;
  for (const [k, m] of Object.entries(METRICAS)) series[k] = Array.from({ length: T }, (_, t) => {
    const v = corridas.map((c) => m.f(c.semanas[t], obj)).filter((x) => x != null).sort((a, b) => a - b);
    return v.length ? { media: media(v), p10: cuant(v, 0.1), p90: cuant(v, 0.9), n: v.length } : { media: null, p10: null, p90: null, n: 0 };
  });
  return { config: clonar(config), semillas: corridas.map((c) => c.semilla), series, finales: corridas.map((c) => ({ semilla: c.semilla, ...Object.fromEntries(Object.entries(METRICAS).map(([k, m]) => [k, m.f(c.semanas[T - 1], obj)])) })) };
}
/** Diferencias de parámetros entre dos configuraciones. */
export function diferencias(a, b) {
  const d = PARAMS.filter((p) => a.p[p.clave] !== b.p[p.clave]).map((p) => ({ clave: p.clave, nombre: `${p.grupo}: ${p.nombre.toLowerCase()}`, a: a.p[p.clave], b: b.p[p.clave] }));
  for (const [k, t] of [['especies', 'Catálogo de especies'], ['compat', 'Matriz de compatibilidad'], ['programas', 'Programas'], ['perfiles', 'Perfiles de carrera'], ['categorias', 'Categorías']]) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) d.push({ clave: k, nombre: t, a: 'distinto', b: 'distinto' });
  return d;
}
