// Terrenos con nombre para el laboratorio. PROPUESTA PROVISIONAL DE INGENIERÍA (21-dic):
// el GDD nombra los terrenos pero no da valores. Cada terreno solo fija agarre (driveFactor)
// y rodadura (rolling_mps2) del contrato arcade-lab-0.1; la pendiente va aparte.
// Pendiente de aprobación por dirección creativa. Con 75 rpm y el equipo neutral, la velocidad
// estable en llano queda aprox.: tierra 18,8 km/h · hierba 16,8 · hielo 14,9 · arena 12,8 · nieve 10,5 · barro 9,7.
export const TERRENOS = Object.freeze({
  tierra: { nombre: 'Tierra firme', driveFactor: 1, rolling_mps2: 0.18, color: '#b89668' },
  hierba: { nombre: 'Hierba', driveFactor: 0.9, rolling_mps2: 0.28, color: '#8fae6f' },
  hielo: { nombre: 'Hielo', driveFactor: 0.6, rolling_mps2: 0.08, color: '#a9d3dc' },
  arena: { nombre: 'Arena', driveFactor: 0.75, rolling_mps2: 0.45, color: '#e0c27c' },
  nieve: { nombre: 'Nieve profunda', driveFactor: 0.7, rolling_mps2: 0.55, color: '#eef1f3' },
  barro: { nombre: 'Barro', driveFactor: 0.7, rolling_mps2: 0.6, color: '#7d6046' },
});
export const COLOR_OTRO = '#c9cfc4';
/** Terreno de un tramo: el declarado o el que coincide por valores. */
export function terrenoDe(seg) {
  if (seg.terrain && TERRENOS[seg.terrain]) return seg.terrain;
  return Object.keys(TERRENOS).find((k) => TERRENOS[k].driveFactor === seg.driveFactor && TERRENOS[k].rolling_mps2 === seg.rolling_mps2) || null;
}
