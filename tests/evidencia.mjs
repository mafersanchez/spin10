// Genera la evidencia de T01–T05 para el reporte de entrega:
//   node tests/evidencia.mjs  →  docs/race-lab/evidencia/
import fs from 'node:fs';
import { simular, redondear6, trazaCSV, tramosCSV, MODEL_VERSION_01 as MODEL_VERSION } from '../lab/motor.js';

const FX = JSON.parse(fs.readFileSync(new URL('../lab/fixtures/arcade-lab-0.1.json', import.meta.url)));
const dir = new URL('../docs/race-lab/evidencia/', import.meta.url);
fs.mkdirSync(dir, { recursive: true });
const T = FX.tolerancias;
const R = [], filas = [];
for (const c of FX.casos) {
  const r = simular(c.scenario).resultado; R.push(r);
  for (const [campo, tol] of [['distance_m', T.distance_m], ['endSpeed_mps', T.speed_mps], ['revolutions', T.revolutions], ['time_s', T.time_s]]) {
    const obs = r.summary[campo], esp = c.expected[campo], ok = Math.abs(obs - esp) <= tol + 1e-12;
    filas.push(`| ${c.id} | ${campo} | ${esp} | ${obs.toFixed(6)} | ±${tol} | ${ok ? 'aprobado' : '**FALLIDO**'} |`);
  }
}
fs.writeFileSync(new URL('T01-T05-resultados.json', dir), JSON.stringify(redondear6({ format: 'chimera-racelab-exportacion-v1', modelVersion: MODEL_VERSION, experimental: true, generado: new Date().toISOString(), nota: 'Trazas por paso en T01-T05-trazas.csv', resultados: R.map(({ trace, ...r }) => r) }), null, 1));
fs.writeFileSync(new URL('T01-T05-trazas.csv', dir), trazaCSV(...R));
fs.writeFileSync(new URL('T01-T05-tramos.csv', dir), tramosCSV(...R));
fs.writeFileSync(new URL('T01-T05-tabla.md', dir), `# T01–T05 · esperado vs observado (${MODEL_VERSION})\n\n| Caso | Campo | Esperado | Observado | Tolerancia | Estado |\n|---|---|---|---|---|---|\n${filas.join('\n')}\n`);
const fallos = filas.filter((f) => f.includes('FALLIDO')).length;
console.log(`${filas.length} comprobaciones, ${fallos} fallidas. Evidencia en docs/race-lab/evidencia/`);
process.exit(fallos ? 1 : 0);
